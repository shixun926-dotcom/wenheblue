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
 * token 一次性、5 分钟有效，存内存（单机部署足够；多实例可换 Redis）。
 */
@Service
public class SlideCaptchaService {

    private static final Duration TTL = Duration.ofMinutes(5);
    private static final int TOLERANCE_PX = 5;
    private static final int MIN_X = 30;
    private static final int MAX_X = 250;

    private final SecureRandom random = new SecureRandom();
    private final Map<String, Entry> store = new ConcurrentHashMap<>();

    private record Entry(int targetX, Instant expiresAt) {
    }

    public record Challenge(String token, int targetX) {
    }

    public Challenge issue() {
        String token = UUID.randomUUID().toString().replace("-", "");
        int target = MIN_X + random.nextInt(MAX_X - MIN_X + 1);
        store.put(token, new Entry(target, Instant.now().plus(TTL)));
        return new Challenge(token, target);
    }

    public void verify(String token, int x) {
        Entry entry = token == null ? null : store.remove(token);
        if (entry == null || Instant.now().isAfter(entry.expiresAt())) {
            throw new BizException("滑动验证已失效，请重新验证");
        }
        if (Math.abs(x - entry.targetX()) > TOLERANCE_PX) {
            throw new BizException("滑动验证未通过，请重试");
        }
    }

    /** 清理过期 token，避免内存无限增长。 */
    public int purgeExpired() {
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
