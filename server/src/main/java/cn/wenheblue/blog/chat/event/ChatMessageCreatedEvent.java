package cn.wenheblue.blog.chat.event;

import cn.wenheblue.blog.chat.dto.ChatViews;

import java.util.Set;

/** 消息入库成功后发布，WebSocket 通道据此向会话成员广播。 */
public record ChatMessageCreatedEvent(ChatViews.MessageView message, Set<String> memberPids) {
}
