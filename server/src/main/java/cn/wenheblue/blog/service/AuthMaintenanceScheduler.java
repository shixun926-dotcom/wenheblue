package cn.wenheblue.blog.service;

import cn.wenheblue.blog.domain.SiteSession;
import cn.wenheblue.blog.domain.SiteSessionMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/** 定时清理过期会话与限流计数，避免表随访问量无限增长。 */
@Component
public class AuthMaintenanceScheduler {

    private static final Logger log = LoggerFactory.getLogger(AuthMaintenanceScheduler.class);

    private final SiteSessionMapper sessionMapper;
    private final AuthRateLimiter limiter;

    public AuthMaintenanceScheduler(SiteSessionMapper sessionMapper, AuthRateLimiter limiter) {
        this.sessionMapper = sessionMapper;
        this.limiter = limiter;
    }

    @Scheduled(cron = "0 0 * * * *")
    public void purgeExpired() {
        int sessions = sessionMapper.delete(new LambdaQueryWrapper<SiteSession>()
                .lt(SiteSession::getExpiresAt, LocalDateTime.now()));
        int attempts = limiter.purgeExpired();
        if (sessions > 0 || attempts > 0) {
            log.info("auth cleanup: sessions={}, attempts={}", sessions, attempts);
        }
    }
}
