package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.domain.AuthAttemptMapper;
import cn.wenheblue.blog.domain.DownloadLog;
import cn.wenheblue.blog.domain.DownloadLogMapper;
import cn.wenheblue.blog.domain.DownloadResource;
import cn.wenheblue.blog.domain.DownloadResourceMapper;
import cn.wenheblue.blog.domain.VerificationCodeMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Duration;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class RedisEnabledServicesTest {

    private RedisStateStore redis() {
        RedisStateStore redis = mock(RedisStateStore.class);
        when(redis.enabled()).thenReturn(true);
        return redis;
    }

    @Test
    void slideCaptchaUsesRedisAndConsumesOnce() {
        RedisStateStore redis = redis();
        SlideCaptchaService service = new SlideCaptchaService(redis);
        SlideCaptchaService.Challenge challenge = service.issue();

        ArgumentCaptor<String> value = ArgumentCaptor.forClass(String.class);
        verify(redis).put(eq(RedisStateStore.key("captcha:slide:", challenge.token())),
                value.capture(), eq(Duration.ofMinutes(5)));
        when(redis.getAndDelete(RedisStateStore.key("captcha:slide:", challenge.token())))
                .thenReturn(value.getValue(), value.getValue(), null);

        assertDoesNotThrow(() -> service.verify(challenge.token(), challenge.targetX()));
        assertThrows(BizException.class, () -> service.verify(challenge.token(), challenge.targetX() + 50));
        assertThrows(BizException.class, () -> service.verify(challenge.token(), challenge.targetX()));
        assertEquals(0, service.purgeExpired());
    }

    @Test
    void verificationCodeUsesRedisCooldownAndOneTimeSuccess() {
        RedisStateStore redis = redis();
        VerificationCodeSender sender = mock(VerificationCodeSender.class);
        when(sender.supports(AccountNormalizer.Type.PHONE)).thenReturn(true);
        when(sender.send(eq("13800138000"), anyString())).thenReturn(true);
        VerificationCodeService service = new VerificationCodeService(
                mock(VerificationCodeMapper.class), List.of(sender), redis);

        String key = RedisStateStore.key("auth:code:", "13800138000");
        AccountNormalizer.Normalized account = AccountNormalizer.normalize("13800138000");
        service.send(account);

        ArgumentCaptor<String> value = ArgumentCaptor.forClass(String.class);
        verify(redis).put(eq(key), value.capture(), eq(Duration.ofMinutes(5)));
        String code = value.getValue().split(":")[0];

        when(redis.get(key)).thenReturn(value.getValue());
        assertThrows(BizException.class, () -> service.send(account));

        assertDoesNotThrow(() -> service.verify("13800138000", code));
        verify(redis).delete(key);

        assertThrows(BizException.class, () -> service.verify("13800138000", "000000"));
        verify(redis, times(1)).delete(key);
    }

    @Test
    void rateLimitersUseRedisWindows() {
        RedisStateStore redis = redis();
        BlogProperties properties = new BlogProperties();
        RateLimiter limiter = new RateLimiter(properties, redis);

        when(redis.allowSlidingWindow(anyString(), eq(properties.getComment().getIpLimit()),
                eq(Duration.ofMinutes(properties.getComment().getIpWindowMinutes())))).thenReturn(true);
        assertTrue(limiter.allowIp("1.2.3.4"));
        when(redis.allowSlidingWindow(anyString(), eq(properties.getComment().getSiteHourLimit()),
                eq(Duration.ofHours(24)))).thenReturn(false);
        assertFalse(limiter.allowSite());

        AuthRateLimiter authLimiter = new AuthRateLimiter(mock(AuthAttemptMapper.class), redis);
        when(redis.counter(RedisStateStore.key("rl:auth", "check:ip:1.2.3.4"))).thenReturn(10L);
        assertThrows(BizException.class, () -> authLimiter.requireCheckAllowed("1.2.3.4"));

        when(redis.counter(RedisStateStore.key("rl:auth", "login:ip:1.2.3.4"))).thenReturn(0L);
        assertDoesNotThrow(() -> authLimiter.requireLoginAllowed("1.2.3.4", "alice"));
        authLimiter.recordLoginFailure("1.2.3.4", "alice");
        verify(redis).incrementWithTtl(RedisStateStore.key("rl:auth", "login:ip:1.2.3.4"),
                Duration.ofMinutes(10));
        assertDoesNotThrow(() -> authLimiter.clearLoginFailures("1.2.3.4", "alice"));
        verify(redis).delete(RedisStateStore.key("rl:auth", "login:ip:1.2.3.4"));
        assertEquals(0, authLimiter.purgeExpired());
    }

    @Test
    void downloadTicketUsesRedisOnce() {
        RedisStateStore redis = redis();
        DownloadResourceMapper resourceMapper = mock(DownloadResourceMapper.class);
        DownloadLogMapper logMapper = mock(DownloadLogMapper.class);
        OssStorageService storage = mock(OssStorageService.class);
        DownloadResource resource = new DownloadResource();
        resource.setSlug("demo");
        resource.setUrl("https://example.com/a.zip");
        when(resourceMapper.selectById("demo")).thenReturn(resource);
        when(storage.signedUrl("https://example.com/a.zip", 300)).thenReturn("https://signed");

        DownloadService service = new DownloadService(resourceMapper, logMapper, storage, redis);
        DownloadService.DownloadTicket issued = service.createTicket("demo",
                new SiteAuthService.AuthUser("pid-1", "u", "u", null));

        ArgumentCaptor<String> value = ArgumentCaptor.forClass(String.class);
        verify(redis).put(eq(RedisStateStore.key("download:ticket:", issued.ticket())),
                value.capture(), eq(Duration.ofSeconds(300)));
        when(redis.getAndDelete(RedisStateStore.key("download:ticket:", issued.ticket())))
                .thenReturn(value.getValue(), null);

        assertEquals("https://signed", service.resolve(issued.ticket()));
        assertThrows(BizException.class, () -> service.resolve(issued.ticket()));
        verify(logMapper, times(1)).insert(any(DownloadLog.class));
    }
}
