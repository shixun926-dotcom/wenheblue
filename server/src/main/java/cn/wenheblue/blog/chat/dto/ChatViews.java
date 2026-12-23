package cn.wenheblue.blog.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

/** 内部聊天接口的入参与出参，全部放在这里避免散落多个 DTO 文件。 */
public final class ChatViews {

    private ChatViews() { }

    public record Ticket(String ticket, int expiresInSeconds) { }

    public record MemberView(String pid, String name, String avatarUrl, String role) { }

    public record ConversationView(
            Long id,
            String type,
            String name,
            String displayName,
            String avatarUrl,
            String lastMessage,
            LocalDateTime lastMessageAt,
            long unread,
            List<MemberView> members) { }

    public record MessageView(
            Long id,
            Long conversationId,
            String senderPid,
            String senderName,
            String senderAvatar,
            String kind,
            String content,
            String imageUrl,
            String clientMsgId,
            LocalDateTime createdAt) { }

    public record MessagePage(List<MessageView> messages, boolean hasMore) { }

    public record WhitelistView(String pid, String name, LocalDateTime createdAt) { }

    public record CreateConversationRequest(
            @NotBlank(message = "会话类型不能为空") String type,
            @Size(max = 80, message = "群名称不能超过 80 字") String name,
            @Size(max = 50, message = "成员数量超出上限") List<String> memberPids) { }

    public record SendMessageRequest(
            Long conversationId,
            @NotBlank(message = "消息类型不能为空") String kind,
            @Size(max = 2000, message = "消息内容过长") String content,
            @Size(max = 512, message = "图片地址过长") String imageUrl,
            @NotBlank(message = "缺少客户端消息 ID") @Size(max = 64) String clientMsgId) { }

    public record MarkReadRequest(Long conversationId, Long messageId) { }

    public record WhitelistRequest(@NotBlank(message = "账号不能为空") String account) { }
}
