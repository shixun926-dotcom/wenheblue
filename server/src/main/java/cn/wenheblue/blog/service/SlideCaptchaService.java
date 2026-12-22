package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 滑动验证码（服务端版）。
 *
 * 前端加载时取 captchaToken + 目标 x 坐标；用户滑动后回传位移，服务端按误差阈值判定真人。
 * token 一次性、5 分钟有效；默认存内存，开启 blog.redis.enabled 后改存 Redis（TTL 自动过期）。
 */
@Service
public class SlideCaptchaService {

    private static final Duration TTL = Duration.ofMinutes(5);
    private static final int TOLERANCE_PX = 5;
    private static final int MIN_X = 30;
    private static final int MAX_X = 250;
    private static final String KEY_PREFIX = "captcha:slide:";

    private final SecureRandom random = new SecureRandom();
    private final Map<String, Entry> store = new ConcurrentHashMap<>();
    private final RedisStateStore redis;

    public SlideCaptchaService(RedisStateStore redis) {
        this.redis = redis;
    }

    private record Entry(int targetX, Instant expiresAt) {
    }

    public record Challenge(String token, int targetX) {
    }

    public Challenge issue() {
        String token = UUID.randomUUID().toString().replace("-", "");
        int target = MIN_X + random.nextInt(MAX_X - MIN_X + 1);
        if (redis.enabled()) {
            Instant expiresAt = Instant.now().plus(TTL);
            redis.put(RedisStateStore.key(KEY_PREFIX, token), target + ":" + expiresAt.toEpochMilli(), TTL);
        } else {
            store.put(token, new Entry(target, Instant.now().plus(TTL)));
        }
        return new Challenge(token, target);
    }

    public void verify(String token, int x) {
        if (redis.enabled()) {
            int targetX = consumeRedis(token);
            if (Math.abs(x - targetX) > TOLERANCE_PX) {
                throw new BizException("滑动验证未通过，请重试");
            }
            return;
        }
        Entry entry = token == null ? null : store.remove(token);
        if (entry == null || Instant.now().isAfter(entry.expiresAt())) {
            throw new BizException("滑动验证已失效，请重新验证");
        }
        if (Math.abs(x - entry.targetX()) > TOLERANCE_PX) {
            throw new BizException("滑动验证未通过，请重试");
        }
    }

    private int consumeRedis(String token) {
        String raw = token == null ? null : redis.getAndDelete(RedisStateStore.key(KEY_PREFIX, token));
        if (raw == null) {
            throw new BizException("滑动验证已失效，请重新验证");
        }
        String[] parts = raw.split(":");
        if (parts.length != 2) {
            throw new BizException("滑动验证已失效，请重新验证");
        }
        try {
            int targetX = Integer.parseInt(parts[0]);
            long expiresAt = Long.parseLong(parts[1]);
            if (Instant.now().toEpochMilli() > expiresAt) {
                throw new BizException("滑动验证已失效，请重新验证");
            }
            return targetX;
        } catch (NumberFormatException e) {
            throw new BizException("滑动验证已失效，请重新验证");
        }
    }

    /** 清理过期 token，避免内存无限增长；Redis 模式由 TTL 自动清理。 */
    public int purgeExpired() {
        if (redis.enabled()) return 0;
        Instant now = Instant.now();
        int removed = 0;
        for (Map.Entry<String, Entry> e : store.entrySet()) {
            if (now.isAfter(e.getValue().expiresAt()) && store.remove(e.getKey()) != null) {
                removed++;
            }
        }
        return removed;
    }
}
