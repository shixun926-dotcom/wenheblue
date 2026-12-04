package cn.wenheblue.blog.service;

import cn.wenheblue.blog.config.BlogProperties;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimiter {

    private final BlogProperties properties;
    private final Map<String, Deque<Long>> ipHits = new ConcurrentHashMap<>();
    private final Deque<Long> siteHits = new ArrayDeque<>();

    public RateLimiter(BlogProperties properties) {
        this.properties = properties;
    }

    public boolean allowIp(String ip) {
        BlogProperties.Comment cfg = properties.getComment();
        long windowStart = Instant.now().toEpochMilli() - cfg.getIpWindowMinutes() * 60_000L;
        Deque<Long> hits = ipHits.computeIfAbsent(ip, key -> new ArrayDeque<>());
        synchronized (hits) {
            while (!hits.isEmpty() && hits.peekFirst() < windowStart) {
                hits.pollFirst();
            }
            if (hits.size() >= cfg.getIpLimit()) {
                return false;
            }
            hits.addLast(Instant.now().toEpochMilli());
            return true;
        }
    }

    public boolean allowSite() {
        BlogProperties.Comment cfg = properties.getComment();
        long windowStart = Instant.now().toEpochMilli() - 24 * 3_600_000L;
        synchronized (siteHits) {
            while (!siteHits.isEmpty() && siteHits.peekFirst() < windowStart) {
                siteHits.pollFirst();
            }
            if (siteHits.size() >= cfg.getSiteHourLimit()) {
                return false;
            }
            siteHits.addLast(Instant.now().toEpochMilli());
            return true;
        }
    }
}
