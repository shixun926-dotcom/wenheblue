package cn.wenheblue.blog.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.data.redis.core.script.RedisScript;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * 短时状态存储：统一封装验证码、票据与限流计数的 Redis 操作。
 *
 * <p>由 blog.redis.enabled 控制；默认 false 时全部沿用原有 JVM 内存或数据库实现，
 * 不依赖 Redis 服务即可正常启动与运行。所有 key 统一加 wenhe: 前缀，且必须带 TTL。
 */
@Component
public class RedisStateStore {

    private static final Logger log = LoggerFactory.getLogger(RedisStateStore.class);

    /** 滑动窗口限流：清除窗口外记录 → 判断是否超限 → 原子写入本次命中并刷新 TTL。 */
    private static final RedisScript<Long> SLIDING_WINDOW = new DefaultRedisScript<>(
            "local key = KEYS[1]\n"
            + "local now = tonumber(ARGV[1])\n"
            + "local window = tonumber(ARGV[2])\n"
            + "local limit = tonumber(ARGV[3])\n"
            + "local member = ARGV[4]\n"
            + "redis.call('ZREMRANGEBYSCORE', key, 0, now - window)\n"
            + "local count = redis.call('ZCARD', key)\n"
            + "if count >= limit then return 0 end\n"
            + "redis.call('ZADD', key, now, member)\n"
            + "redis.call('PEXPIRE', key, window)\n"
            + "return 1", Long.class);

    /** 固定窗口计数：首次命中时设置 TTL，避免 key 永不过期。 */
    private static final RedisScript<Long> INCR_WITH_TTL = new DefaultRedisScript<>(
            "local n = redis.call('INCR', KEYS[1])\n"
            + "if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end\n"
            + "return n", Long.class);

    /** 原子取删：用 Lua 替代 GETDEL，兼容 Redis 6.0 及以下版本。 */
    private static final RedisScript<String> GET_AND_DELETE = new DefaultRedisScript<>(
            "local v = redis.call('GET', KEYS[1])\n"
            + "if v then redis.call('DEL', KEYS[1]) end\n"
            + "return v", String.class);

    private final StringRedisTemplate redis;
    private final boolean enabled;

    public RedisStateStore(ObjectProvider<StringRedisTemplate> redisProvider,
                           @Value("${blog.redis.enabled:false}") boolean enabled) {
        this.redis = enabled ? redisProvider.getIfAvailable() : null;
        this.enabled = enabled && this.redis != null;
        if (enabled && !this.enabled) {
            log.warn("blog.redis.enabled=true but StringRedisTemplate is unavailable; falling back to local store");
        }
    }

    public boolean enabled() {
        return enabled;
    }

    /** 统一 key 命名空间，避免与同实例上的其他应用冲突。 */
    public static String key(String namespace, String id) {
        return "wenhe:" + namespace + ":" + id;
    }

    public void put(String key, String value, Duration ttl) {
        redis.opsForValue().set(key, value, ttl);
    }

    public String get(String key) {
        return redis.opsForValue().get(key);
    }

    /** 原子读取并删除，用于一次性票据与验证码 token。 */
    public String getAndDelete(String key) {
        return redis.execute(GET_AND_DELETE, Collections.singletonList(key));
    }

    public void delete(String key) {
        redis.delete(key);
    }

    /** 滑动窗口限流，返回 true 表示放行。 */
    public boolean allowSlidingWindow(String key, int limit, Duration window) {
        long now = System.currentTimeMillis();
        String member = now + "-" + UUID.randomUUID();
        Long allowed = redis.execute(SLIDING_WINDOW, Collections.singletonList(key),
                String.valueOf(now), String.valueOf(window.toMillis()),
                String.valueOf(limit), member);
        return allowed != null && allowed == 1L;
    }

    /** 固定窗口自增，返回当前计数值。 */
    public long incrementWithTtl(String key, Duration ttl) {
        Long count = redis.execute(INCR_WITH_TTL, Collections.singletonList(key),
                String.valueOf(Math.max(1L, ttl.toSeconds())));
        return count == null ? 0L : count;
    }

    /** 读取固定窗口当前计数值。 */
    public long counter(String key) {
        String raw = get(key);
        if (raw == null) return 0L;
        try {
            return Long.parseLong(raw);
        } catch (NumberFormatException e) {
            return 0L;
        }
    }
}
