package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.chat.ChatService;
import cn.wenheblue.blog.chat.dto.ChatViews;
import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.service.SiteAuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/** 内部聊天 REST 接口。所有业务接口都需要站点登录 + 白名单。 */
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private static final String ADMIN_HEADER = "X-Chat-Admin-Token";

    private final ChatService chat;
    private final SiteAuthService auth;

    public ChatController(ChatService chat, SiteAuthService auth) {
        this.chat = chat;
        this.auth = auth;
    }

    /** 供 App 启动后判断是否展示聊天入口。 */
    @GetMapping("/access")
    public ApiResponse<Map<String, Boolean>> access(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(Map.of("enabled", chat.isWhitelisted(user.pid())));
    }

    /** 搜索可发起会话的白名单联系人。 */
    @GetMapping("/contacts")
    public ApiResponse<List<ChatViews.WhitelistView>> contacts(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(required = false) String q) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(chat.listContacts(user, q));
    }

    /** 换取 WebSocket 一次性票据。 */
    @PostMapping("/ws-ticket")
    public ApiResponse<ChatViews.Ticket> ticket(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(chat.issueTicket(user));
    }

    @GetMapping("/conversations")
    public ApiResponse<List<ChatViews.ConversationView>> conversations(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(chat.listConversations(user));
    }

    @PostMapping("/conversations")
    public ApiResponse<ChatViews.ConversationView> createConversation(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody ChatViews.CreateConversationRequest request) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(chat.createConversation(user, request));
    }

    @GetMapping("/messages")
    public ApiResponse<ChatViews.MessagePage> messages(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam Long conversationId,
            @RequestParam(required = false) Long beforeId,
            @RequestParam(required = false) Integer size) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(chat.listMessages(user, conversationId, beforeId, size));
    }

    @PostMapping("/messages")
    public ApiResponse<ChatViews.MessageView> send(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody ChatViews.SendMessageRequest request) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(chat.sendMessage(user, request));
    }

    @PostMapping("/read")
    public ApiResponse<Void> read(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody ChatViews.MarkReadRequest request) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        chat.markRead(user, request.conversationId(), request.messageId());
        return ApiResponse.ok(null);
    }

    @PostMapping(value = "/image", consumes = "multipart/form-data")
    public ApiResponse<Map<String, String>> image(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam("file") MultipartFile file) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(Map.of("url", chat.uploadImage(user, file)));
    }

    /* ---------- 管理端：令牌来自 CHAT_ADMIN_TOKEN，不复用站点登录 ---------- */

    @PostMapping("/admin/whitelist")
    public ApiResponse<Void> addWhitelist(
            @RequestHeader(value = ADMIN_HEADER, required = false) String adminToken,
            @Valid @RequestBody ChatViews.WhitelistRequest request) {
        chat.addWhitelist(adminToken, request.account());
        return ApiResponse.ok(null);
    }

    @DeleteMapping("/admin/whitelist")
    public ApiResponse<Void> removeWhitelist(
            @RequestHeader(value = ADMIN_HEADER, required = false) String adminToken,
            @RequestParam String pid) {
        chat.removeWhitelist(adminToken, pid);
        return ApiResponse.ok(null);
    }

    @GetMapping("/admin/whitelist")
    public ApiResponse<List<ChatViews.WhitelistView>> listWhitelist(
            @RequestHeader(value = ADMIN_HEADER, required = false) String adminToken) {
        return ApiResponse.ok(chat.listWhitelist(adminToken));
    }
}
