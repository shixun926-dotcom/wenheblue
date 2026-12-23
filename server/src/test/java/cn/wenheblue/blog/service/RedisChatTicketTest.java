package cn.wenheblue.blog.service;

import cn.wenheblue.blog.chat.ChatService;
import cn.wenheblue.blog.chat.domain.ChatConversationMapper;
import cn.wenheblue.blog.chat.domain.ChatMemberMapper;
import cn.wenheblue.blog.chat.domain.ChatMessageMapper;
import cn.wenheblue.blog.chat.domain.ChatWhitelist;
import cn.wenheblue.blog.chat.domain.ChatWhitelistMapper;
import cn.wenheblue.blog.chat.domain.ChatWsTicketMapper;
import cn.wenheblue.blog.chat.dto.ChatViews;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.domain.GameUserMapper;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class RedisChatTicketTest {

    @Test
    void chatTicketUsesRedisOnce() {
        RedisStateStore redis = mock(RedisStateStore.class);
        when(redis.enabled()).thenReturn(true);
        ChatWhitelistMapper whitelistMapper = mock(ChatWhitelistMapper.class);
        ChatWhitelist whitelist = new ChatWhitelist();
        whitelist.setUserPid("pid-1");
        when(whitelistMapper.selectById("pid-1")).thenReturn(whitelist);
        SiteAuthService auth = mock(SiteAuthService.class);
        SiteAuthService.AuthUser user = new SiteAuthService.AuthUser("pid-1", "u", "u", null);
        when(auth.userByPid("pid-1")).thenReturn(user);

        BlogProperties properties = new BlogProperties();
        ChatService service = new ChatService(mock(ChatConversationMapper.class), mock(ChatMemberMapper.class),
                mock(ChatMessageMapper.class), whitelistMapper, mock(ChatWsTicketMapper.class),
                mock(GameUserMapper.class), auth, mock(OssStorageService.class), properties,
                mock(ApplicationEventPublisher.class), redis);

        ChatViews.Ticket issued = service.issueTicket(user);
        verify(redis).put(eq(RedisStateStore.key("chat:ticket", issued.ticket())),
                eq("pid-1"), eq(Duration.ofSeconds(properties.getChat().getTicketTtlSeconds())));
        when(redis.getAndDelete(RedisStateStore.key("chat:ticket", issued.ticket())))
                .thenReturn("pid-1", null);

        assertEquals(user, service.consumeTicket(issued.ticket()));
        assertNull(service.consumeTicket(issued.ticket()));
    }
}
