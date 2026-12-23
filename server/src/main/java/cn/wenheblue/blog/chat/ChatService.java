package cn.wenheblue.blog.chat;

import cn.wenheblue.blog.chat.domain.ChatConversation;
import cn.wenheblue.blog.chat.domain.ChatConversationMapper;
import cn.wenheblue.blog.chat.domain.ChatMember;
import cn.wenheblue.blog.chat.domain.ChatMemberMapper;
import cn.wenheblue.blog.chat.domain.ChatMessage;
import cn.wenheblue.blog.chat.domain.ChatMessageMapper;
import cn.wenheblue.blog.chat.domain.ChatWhitelist;
import cn.wenheblue.blog.chat.domain.ChatWhitelistMapper;
import cn.wenheblue.blog.chat.domain.ChatWsTicket;
import cn.wenheblue.blog.chat.domain.ChatWsTicketMapper;
import cn.wenheblue.blog.chat.dto.ChatViews;
import cn.wenheblue.blog.chat.event.ChatMessageCreatedEvent;
import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.domain.GameUser;
import cn.wenheblue.blog.domain.GameUserMapper;
import cn.wenheblue.blog.service.OssStorageService;
import cn.wenheblue.blog.service.RedisStateStore;
import cn.wenheblue.blog.service.SiteAuthService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/** 内部聊天核心服务：白名单、会话、消息、未读与 WebSocket 票据。 */
@Service
public class ChatService {

    private final ChatConversationMapper conversationMapper;
    private final ChatMemberMapper memberMapper;
    private final ChatMessageMapper messageMapper;
    private final ChatWhitelistMapper whitelistMapper;
    private final ChatWsTicketMapper ticketMapper;
    private final GameUserMapper userMapper;
    private final SiteAuthService auth;
    private final OssStorageService storage;
    private final BlogProperties properties;
    private final ApplicationEventPublisher publisher;
    private final RedisStateStore redis;

    public ChatService(ChatConversationMapper conversationMapper, ChatMemberMapper memberMapper,
                       ChatMessageMapper messageMapper, ChatWhitelistMapper whitelistMapper,
                       ChatWsTicketMapper ticketMapper, GameUserMapper userMapper, SiteAuthService auth,
                       OssStorageService storage, BlogProperties properties, ApplicationEventPublisher publisher,
                       RedisStateStore redis) {
        this.conversationMapper = conversationMapper;
        this.memberMapper = memberMapper;
        this.messageMapper = messageMapper;
        this.whitelistMapper = whitelistMapper;
        this.ticketMapper = ticketMapper;
        this.userMapper = userMapper;
        this.auth = auth;
        this.storage = storage;
        this.properties = properties;
        this.publisher = publisher;
        this.redis = redis;
    }

    /* ---------- 白名单与票据 ---------- */

    /**
     * 聊天准入判定。
     * 默认所有站点注册用户（非游客、有密码）均可使用聊天，实现与网站账号完全互通；
     * 需要收紧为内部白名单时，将 blog.chat.require-whitelist 设为 true。
     */
    public boolean isWhitelisted(String pid) {
        if (pid == null || pid.isBlank()) return false;
        if (whitelistMapper.selectById(pid) != null) return true;
        if (properties.getChat().isRequireWhitelist()) return false;
        GameUser user = userMapper.selectById(pid);
        return user != null && !user.isGuest()
                && user.getPasswordHash() != null && !user.getPasswordHash().isBlank();
    }

    private void requireWhitelisted(String pid) {
        if (!isWhitelisted(pid)) {
            throw new BizException("你的账号未开通内部聊天权限，请联系管理员");
        }
    }

    private void requireAdmin(String token) {
        String expected = properties.getChat().getAdminToken();
        if (expected == null || expected.isBlank() || !expected.equals(token == null ? "" : token)) {
            throw new BizException("管理令牌无效或未配置");
        }
    }

    public ChatViews.Ticket issueTicket(SiteAuthService.AuthUser user) {
        requireWhitelisted(user.pid());
        int ttl = Math.max(10, Math.min(properties.getChat().getTicketTtlSeconds(), 300));
        String ticket = UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "");
        if (redis.enabled()) {
            redis.put(RedisStateStore.key("chat:ticket", ticket), user.pid(), Duration.ofSeconds(ttl));
        } else {
            ticketMapper.delete(new LambdaQueryWrapper<ChatWsTicket>()
                    .lt(ChatWsTicket::getExpiresAt, LocalDateTime.now()));
            ChatWsTicket row = new ChatWsTicket();
            row.setTicket(ticket);
            row.setUserPid(user.pid());
            row.setCreatedAt(LocalDateTime.now());
            row.setExpiresAt(LocalDateTime.now().plusSeconds(ttl));
            ticketMapper.insert(row);
        }
        return new ChatViews.Ticket(ticket, ttl);
    }

    /** WebSocket 握手时一次性消费；失败返回 null，由 handler 主动关闭连接。 */
    public SiteAuthService.AuthUser consumeTicket(String ticket) {
        if (ticket == null || ticket.isBlank()) return null;
        String pid;
        if (redis.enabled()) {
            pid = redis.getAndDelete(RedisStateStore.key("chat:ticket", ticket.trim()));
            if (pid == null) return null;
        } else {
            ChatWsTicket row = ticketMapper.selectById(ticket.trim());
            if (row == null) return null;
            ticketMapper.deleteById(row.getTicket());
            if (row.getExpiresAt() == null || row.getExpiresAt().isBefore(LocalDateTime.now())) return null;
            pid = row.getUserPid();
        }
        if (!isWhitelisted(pid)) return null;
        return auth.userByPid(pid);
    }

    public void addWhitelist(String adminToken, String account) {
        requireAdmin(adminToken);
        String pid = auth.findPidByAccount(account);
        if (pid == null) throw new BizException("找不到该账号对应的站点用户");
        if (whitelistMapper.selectById(pid) != null) return;
        ChatWhitelist row = new ChatWhitelist();
        row.setUserPid(pid);
        row.setAddedBy("admin");
        row.setCreatedAt(LocalDateTime.now());
        whitelistMapper.insert(row);
    }

    public void removeWhitelist(String adminToken, String pid) {
        requireAdmin(adminToken);
        whitelistMapper.deleteById(pid);
    }

    public List<ChatViews.WhitelistView> listWhitelist(String adminToken) {
        requireAdmin(adminToken);
        return whitelistMapper.selectList(null).stream()
                .map(row -> {
                    SiteAuthService.AuthUser u = auth.userByPid(row.getUserPid());
                    return new ChatViews.WhitelistView(row.getUserPid(), u == null ? "已注销" : u.nickname(), row.getCreatedAt());
                })
                .toList();
    }

    /** 供 App 按账号或昵称搜索联系人；返回站点注册用户，不暴露游客账号。 */
    public List<ChatViews.WhitelistView> listContacts(SiteAuthService.AuthUser user, String query) {
        requireWhitelisted(user.pid());
        String q = query == null ? "" : query.trim();
        LambdaQueryWrapper<GameUser> wrapper = new LambdaQueryWrapper<GameUser>()
                .eq(GameUser::getIsGuest, 0)
                .isNotNull(GameUser::getPasswordHash)
                .ne(GameUser::getPasswordHash, "")
                .last("LIMIT 50");
        if (!q.isEmpty()) {
            wrapper.and(w -> w.like(GameUser::getUsername, q).or().like(GameUser::getName, q));
        }
        return userMapper.selectList(wrapper).stream()
                .map(u -> new ChatViews.WhitelistView(u.getPid(), u.getName(), u.getCreatedAt()))
                .toList();
    }

    /* ---------- 会话 ---------- */

    public List<ChatViews.ConversationView> listConversations(SiteAuthService.AuthUser user) {
        requireWhitelisted(user.pid());
        List<ChatMember> mine = memberMapper.selectList(new LambdaQueryWrapper<ChatMember>()
                .eq(ChatMember::getUserPid, user.pid()));
        if (mine.isEmpty()) return List.of();
        Map<Long, ChatMember> myByConv = mine.stream()
                .collect(Collectors.toMap(ChatMember::getConversationId, Function.identity(), (a, b) -> a));
        List<Long> ids = new ArrayList<>(myByConv.keySet());
        List<ChatViews.ConversationView> views = conversationMapper.selectBatchIds(ids).stream()
                .map(c -> conversationView(c, user.pid(), myByConv.get(c.getId())))
                .collect(Collectors.toCollection(ArrayList::new));
        views.sort((a, b) -> {
            if (a.lastMessageAt() == null && b.lastMessageAt() == null) return Long.compare(b.id(), a.id());
            if (a.lastMessageAt() == null) return 1;
            if (b.lastMessageAt() == null) return -1;
            return b.lastMessageAt().compareTo(a.lastMessageAt());
        });
        return views;
    }

    @Transactional
    public ChatViews.ConversationView createConversation(SiteAuthService.AuthUser user,
                                                          ChatViews.CreateConversationRequest request) {
        requireWhitelisted(user.pid());
        String type = request.type() == null ? "" : request.type().trim().toLowerCase(Locale.ROOT);
        List<String> pids = request.memberPids() == null ? List.of()
                : request.memberPids().stream()
                    .filter(p -> p != null && !p.isBlank())
                    .distinct()
                    .toList();

        ChatConversation conversation = new ChatConversation();
        conversation.setOwnerPid(user.pid());
        conversation.setCreatedAt(LocalDateTime.now());
        conversation.setUpdatedAt(LocalDateTime.now());

        if ("single".equals(type)) {
            if (pids.size() != 1) throw new BizException("单聊需要且只能选择一位成员");
            String other = pids.get(0);
            if (other.equals(user.pid())) throw new BizException("不能和自己单聊");
            requireWhitelisted(other);
            if (auth.userByPid(other) == null) throw new BizException("成员账号不存在");
            String pairKey = pairKey(user.pid(), other);
            ChatConversation existing = conversationMapper.selectOne(new LambdaQueryWrapper<ChatConversation>()
                    .eq(ChatConversation::getPairKey, pairKey));
            if (existing != null) {
                return conversationView(existing, user.pid(), findMember(existing.getId(), user.pid()));
            }
            conversation.setType("single");
            conversation.setPairKey(pairKey);
            insert(conversation);
            insertMember(conversation.getId(), user.pid(), "owner");
            insertMember(conversation.getId(), other, "member");
            return conversationView(conversation, user.pid(), findMember(conversation.getId(), user.pid()));
        }

        if ("group".equals(type)) {
            String name = request.name() == null ? "" : request.name().trim();
            if (name.isEmpty()) throw new BizException("群聊需要填写名称");
            List<String> others = pids.stream().filter(p -> !p.equals(user.pid())).toList();
            if (others.size() + 1 > properties.getChat().getMaxMembers()) {
                throw new BizException("群成员数量超出上限");
            }
            for (String pid : others) {
                requireWhitelisted(pid);
                if (auth.userByPid(pid) == null) throw new BizException("成员账号不存在：" + pid);
            }
            conversation.setType("group");
            conversation.setName(name);
            insert(conversation);
            insertMember(conversation.getId(), user.pid(), "owner");
            for (String pid : others) insertMember(conversation.getId(), pid, "member");
            return conversationView(conversation, user.pid(), findMember(conversation.getId(), user.pid()));
        }

        throw new BizException("不支持的会话类型");
    }

    private void insert(ChatConversation conversation) {
        conversationMapper.insert(conversation);
    }

    private void insertMember(Long conversationId, String pid, String role) {
        ChatMember member = new ChatMember();
        member.setConversationId(conversationId);
        member.setUserPid(pid);
        member.setRole(role);
        member.setLastReadMessageId(0L);
        member.setJoinedAt(LocalDateTime.now());
        memberMapper.insert(member);
    }

    private ChatMember findMember(Long conversationId, String pid) {
        if (conversationId == null) return null;
        return memberMapper.selectOne(new LambdaQueryWrapper<ChatMember>()
                .eq(ChatMember::getConversationId, conversationId)
                .eq(ChatMember::getUserPid, pid));
    }

    private ChatViews.ConversationView conversationView(ChatConversation conversation, String viewerPid,
                                                         ChatMember viewerMember) {
        List<ChatMember> members = memberMapper.selectList(new LambdaQueryWrapper<ChatMember>()
                .eq(ChatMember::getConversationId, conversation.getId()));
        List<ChatViews.MemberView> memberViews = new ArrayList<>();
        for (ChatMember member : members) {
            SiteAuthService.AuthUser u = auth.userByPid(member.getUserPid());
            if (u != null) {
                memberViews.add(new ChatViews.MemberView(u.pid(), u.nickname(), u.avatarUrl(), member.getRole()));
            }
        }
        String displayName = conversation.getName();
        String avatarUrl = null;
        if ("single".equals(conversation.getType())) {
            ChatViews.MemberView other = memberViews.stream()
                    .filter(m -> !m.pid().equals(viewerPid)).findFirst().orElse(null);
            if (other != null) {
                displayName = other.name();
                avatarUrl = other.avatarUrl();
            }
        }
        long unread = 0;
        if (viewerMember != null) {
            long lastRead = viewerMember.getLastReadMessageId() == null ? 0 : viewerMember.getLastReadMessageId();
            unread = messageMapper.selectCount(new LambdaQueryWrapper<ChatMessage>()
                    .eq(ChatMessage::getConversationId, conversation.getId())
                    .gt(ChatMessage::getId, lastRead));
        }
        return new ChatViews.ConversationView(conversation.getId(), conversation.getType(), conversation.getName(),
                displayName, avatarUrl, conversation.getLastMessage(), conversation.getLastMessageAt(),
                unread, memberViews);
    }

    private static String pairKey(String a, String b) {
        return a.compareTo(b) < 0 ? a + "|" + b : b + "|" + a;
    }

    /* ---------- 消息 ---------- */

    public ChatViews.MessagePage listMessages(SiteAuthService.AuthUser user, Long conversationId,
                                               Long beforeId, Integer size) {
        requireWhitelisted(user.pid());
        if (conversationId == null) throw new BizException("缺少会话 ID");
        if (findMember(conversationId, user.pid()) == null) throw new BizException("你不在该会话中");
        int limit = size == null ? properties.getChat().getHistoryLimit() : Math.max(1, Math.min(size, 100));
        LambdaQueryWrapper<ChatMessage> query = new LambdaQueryWrapper<ChatMessage>()
                .eq(ChatMessage::getConversationId, conversationId)
                .orderByDesc(ChatMessage::getId)
                .last("LIMIT " + (limit + 1));
        if (beforeId != null && beforeId > 0) query.lt(ChatMessage::getId, beforeId);
        List<ChatMessage> rows = messageMapper.selectList(query);
        boolean hasMore = rows.size() > limit;
        if (hasMore) rows = new ArrayList<>(rows.subList(0, limit));
        Collections.reverse(rows);
        return new ChatViews.MessagePage(rows.stream().map(this::toView).toList(), hasMore);
    }

    @Transactional
    public ChatViews.MessageView sendMessage(SiteAuthService.AuthUser user, ChatViews.SendMessageRequest request) {
        requireWhitelisted(user.pid());
        if (request.conversationId() == null) throw new BizException("缺少会话 ID");
        if (findMember(request.conversationId(), user.pid()) == null) throw new BizException("你不在该会话中");

        String kind = request.kind() == null ? "" : request.kind().trim().toLowerCase(Locale.ROOT);
        String content = request.content() == null ? "" : request.content().trim();
        String imageUrl = request.imageUrl() == null ? "" : request.imageUrl().trim();
        String clientMsgId = request.clientMsgId() == null ? "" : request.clientMsgId().trim();
        if (clientMsgId.isEmpty()) throw new BizException("缺少客户端消息 ID");

        if ("text".equals(kind)) {
            if (content.isEmpty()) throw new BizException("消息内容不能为空");
        } else if ("image".equals(kind)) {
            if (imageUrl.isEmpty() || !storage.isManagedChatImageUrl(imageUrl)) {
                throw new BizException("图片地址不合法");
            }
            content = content.length() > 200 ? content.substring(0, 200) : content;
        } else {
            throw new BizException("不支持的消息类型");
        }

        ChatMessage existing = messageMapper.selectOne(new LambdaQueryWrapper<ChatMessage>()
                .eq(ChatMessage::getConversationId, request.conversationId())
                .eq(ChatMessage::getClientMsgId, clientMsgId));
        if (existing != null) return toView(existing);

        ChatMessage message = new ChatMessage();
        message.setConversationId(request.conversationId());
        message.setSenderPid(user.pid());
        message.setSenderName(user.nickname());
        message.setSenderAvatar(user.avatarUrl());
        message.setKind(kind);
        message.setContent("image".equals(kind) ? "" : content);
        message.setImageUrl("image".equals(kind) ? imageUrl : null);
        message.setClientMsgId(clientMsgId);
        message.setCreatedAt(LocalDateTime.now());
        messageMapper.insert(message);

        ChatConversation conversation = conversationMapper.selectById(request.conversationId());
        if (conversation != null) {
            conversation.setLastMessage("image".equals(kind) ? "[图片]" : content);
            conversation.setLastMessageAt(message.getCreatedAt());
            conversation.setUpdatedAt(message.getCreatedAt());
            conversationMapper.updateById(conversation);
        }

        ChatViews.MessageView view = toView(message);
        Set<String> pids = new LinkedHashSet<>(memberMapper.selectList(new LambdaQueryWrapper<ChatMember>()
                .eq(ChatMember::getConversationId, request.conversationId())).stream()
                .map(ChatMember::getUserPid).toList());
        publisher.publishEvent(new ChatMessageCreatedEvent(view, pids));
        return view;
    }

    @Transactional
    public void markRead(SiteAuthService.AuthUser user, Long conversationId, Long messageId) {
        requireWhitelisted(user.pid());
        ChatMember member = findMember(conversationId, user.pid());
        if (member == null) throw new BizException("你不在该会话中");
        if (messageId == null) return;
        ChatMessage message = messageMapper.selectById(messageId);
        if (message == null || !message.getConversationId().equals(conversationId)) {
            throw new BizException("消息不属于该会话");
        }
        long current = member.getLastReadMessageId() == null ? 0 : member.getLastReadMessageId();
        if (messageId > current) {
            member.setLastReadMessageId(messageId);
            memberMapper.updateById(member);
        }
    }

    public String uploadImage(SiteAuthService.AuthUser user, MultipartFile file) {
        requireWhitelisted(user.pid());
        return storage.uploadChatImage(file);
    }

    private ChatViews.MessageView toView(ChatMessage message) {
        return new ChatViews.MessageView(message.getId(), message.getConversationId(), message.getSenderPid(),
                message.getSenderName(), message.getSenderAvatar(), message.getKind(), message.getContent(),
                message.getImageUrl(), message.getClientMsgId(), message.getCreatedAt());
    }
}
