package cn.wenheblue.blog.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.data.redis.core.script.RedisScript;

import java.time.Duration;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class RedisStateStoreTest {

    @SuppressWarnings("unchecked")
    private StringRedisTemplate template() {
        StringRedisTemplate template = mock(StringRedisTemplate.class);
        ValueOperations<String, String> ops = mock(ValueOperations.class);
        when(template.opsForValue()).thenReturn(ops);
        return template;
    }

    @SuppressWarnings("unchecked")
    private RedisStateStore store(boolean enabled, StringRedisTemplate template) {
        ObjectProvider<StringRedisTemplate> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(template);
        return new RedisStateStore(provider, enabled);
    }

    @Test
    void disabledStoreDoesNotTouchRedis() {
        RedisStateStore store = store(false, null);
        assertFalse(store.enabled());
        assertEquals("wenhe:auth:code:abc", RedisStateStore.key("auth:code", "abc"));
    }

    @Test
    void putGetDeleteAndGetAndDeleteDelegateToValueOps() {
        StringRedisTemplate template = template();
        ValueOperations<String, String> ops = template.opsForValue();
        RedisStateStore store = store(true, template);

        assertTrue(store.enabled());
        store.put("k", "v", Duration.ofMinutes(5));
        verify(ops).set("k", "v", Duration.ofMinutes(5));

        when(ops.get("k")).thenReturn("7");
        assertEquals(7L, store.counter("k"));

        when(template.execute(any(RedisScript.class), eq(List.of("k")))).thenReturn("v");
        assertEquals("v", store.getAndDelete("k"));

        store.delete("k");
        verify(template).delete("k");
    }

    @Test
    void slidingWindowAndFixedWindowUseAtomicScripts() {
        StringRedisTemplate template = template();
        RedisStateStore store = store(true, template);

        when(template.execute(any(RedisScript.class), anyList(), any(), any(), any(), any())).thenReturn(1L);
        assertTrue(store.allowSlidingWindow("rl:comment:ip:1.2.3.4", 3, Duration.ofMinutes(5)));
        when(template.execute(any(RedisScript.class), anyList(), any(), any(), any(), any())).thenReturn(0L);
        assertFalse(store.allowSlidingWindow("rl:comment:ip:1.2.3.4", 3, Duration.ofMinutes(5)));
        verify(template, times(2)).execute(any(RedisScript.class),
                eq(List.of("rl:comment:ip:1.2.3.4")), any(), any(), any(), any());

        when(template.execute(any(RedisScript.class), anyList(), any())).thenReturn(1L);
        assertEquals(1L, store.incrementWithTtl("rl:auth:login:ip:1.2.3.4", Duration.ofMinutes(10)));
        verify(template).execute(any(RedisScript.class),
                eq(List.of("rl:auth:login:ip:1.2.3.4")), eq("600"));
    }
}
