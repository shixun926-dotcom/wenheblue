package cn.wenheblue.blog.ws;

import cn.wenheblue.blog.dto.CommentView;

/**
 * 留言写入成功后的领域事件。
 *
 * 由 CommentService 发布、WebSocket 层订阅，避免业务层依赖具体的连接会话。
 * 只有真正入库且状态为 approved 的留言才会发布该事件。
 */
public record CommentCreatedEvent(CommentView comment) {
}
