package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.domain.AuthAttempt;
import cn.wenheblue.blog.domain.AuthAttemptMapper;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;

/**
 * 登录/注册限流。计数落库而非 JVM 内存，重启与多实例均不失效。
 *
 * 维度：IP（5 次/10 分钟）+ 账号（20 次/10 分钟）。账号阈值刻意高于 IP：
 * 单个攻击者连错 5 次只能锁住自己所在 IP，无法用 5 次失败锁住他人账号；
 * 分布式爆破则需要 20 个独立 IP 才会触发账号维度锁定。
 */
@Service
public class AuthRateLimiter {

    private static final int LOGIN_IP_LIMIT = 5;
    private static final int LOGIN_USER_LIMIT = 20;
    private static final Duration LOGIN_WINDOW = Duration.ofMinutes(10);
    private static final int REGISTER_IP_LIMIT = 10;
    private static final Duration REGISTER_WINDOW = Duration.ofHours(1);
    /** 账号探测限流：每 IP 每分钟 10 次，抑制批量枚举已注册账号。 */
    private static final int CHECK_IP_LIMIT = 10;
    private static final Duration CHECK_WINDOW = Duration.ofMinutes(1);

    private static final String KEY_NAMESPACE = "rl:auth";

    private final AuthAttemptMapper mapper;
    private final RedisStateStore redis;
    private final Object lock = new Object();

    public AuthRateLimiter(AuthAttemptMapper mapper, RedisStateStore redis) {
        this.mapper = mapper;
        this.redis = redis;
    }

    public void requireLoginAllowed(String ip, String username) {
        if (blocked(key("login:ip", ip), LOGIN_IP_LIMIT, LOGIN_WINDOW)
                || blocked(key("login:user", username), LOGIN_USER_LIMIT, LOGIN_WINDOW)) {
            throw new BizException("失败次数过多，请 10 分钟后再试");
        }
    }

    /** 独立事务：登录失败会抛异常回滚业务事务，计数必须单独提交才生效 */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordLoginFailure(String ip, String username) {
        hit(key("login:ip", ip), LOGIN_WINDOW);
        if (hasText(username)) hit(key("login:user", username), LOGIN_WINDOW);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void clearLoginFailures(String ip, String username) {
        reset(key("login:ip", ip));
        if (hasText(username)) reset(key("login:user", username));
    }

    public void requireRegisterAllowed(String ip) {
        if (blocked(key("register:ip", ip), REGISTER_IP_LIMIT, REGISTER_WINDOW)) {
            throw new BizException("注册过于频繁，请 1 小时后再试");
        }
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordRegister(String ip) {
        hit(key("register:ip", ip), REGISTER_WINDOW);
    }

    /** 账号探测：先判定是否超额，通过后记一次命中。 */
    public void requireCheckAllowed(String ip) {
        if (blocked(key("check:ip", ip), CHECK_IP_LIMIT, CHECK_WINDOW)) {
            throw new BizException("查询过于频繁，请稍后再试");
        }
        hit(key("check:ip", ip), CHECK_WINDOW);
    }

    /** 定时清理过期计数，防止表无限增长；Redis 模式由 TTL 自动过期。 */
    public int purgeExpired() {
        if (redis.enabled()) return 0;
        return mapper.delete(new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<AuthAttempt>()
                .lt(AuthAttempt::getWindowStart, LocalDateTime.now().minus(REGISTER_WINDOW)));
    }

    private boolean blocked(String key, int limit, Duration window) {
        if (!hasText(key.substring(key.indexOf(':') + 1))) return false;
        if (redis.enabled()) {
            return redis.counter(RedisStateStore.key(KEY_NAMESPACE, key)) >= limit;
        }
        AuthAttempt row = mapper.selectById(key);
        if (row == null || row.getWindowStart() == null) return false;
        return !row.getWindowStart().isBefore(LocalDateTime.now().minus(window))
                && row.getFailCount() != null && row.getFailCount() >= limit;
    }

    private void hit(String key, Duration window) {
        if (redis.enabled()) {
            redis.incrementWithTtl(RedisStateStore.key(KEY_NAMESPACE, key), window);
            return;
        }
        synchronized (lock) {
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime windowStart = now.minus(window);
            AuthAttempt row = mapper.selectById(key);
            if (row == null) {
                AuthAttempt fresh = new AuthAttempt();
                fresh.setAttemptKey(key);
                fresh.setWindowStart(now);
                fresh.setFailCount(1);
                try {
                    mapper.insert(fresh);
                } catch (DuplicateKeyException ignored) {
                    // 多实例并发建行：另一实例已完成本次计数，忽略即可
                }
            } else if (row.getWindowStart() == null || row.getWindowStart().isBefore(windowStart)) {
                row.setWindowStart(now);
                row.setFailCount(1);
                mapper.updateById(row);
            } else {
                row.setFailCount((row.getFailCount() == null ? 0 : row.getFailCount()) + 1);
                mapper.updateById(row);
            }
        }
    }

    private void reset(String key) {
        if (redis.enabled()) {
            redis.delete(RedisStateStore.key(KEY_NAMESPACE, key));
            return;
        }
        mapper.deleteById(key);
    }

    private static String key(String prefix, String value) {
        return prefix + ":" + (value == null ? "" : value);
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
