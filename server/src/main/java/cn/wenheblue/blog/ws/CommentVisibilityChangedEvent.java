package cn.wenheblue.blog.ws;

import cn.wenheblue.blog.dto.CommentView;

/**
 * 留言可见性变更事件：管理端审核状态变化后发布。
 *
 * status 为 approved 时按新增处理，其余状态按移除处理。
 */
public record CommentVisibilityChangedEvent(CommentView comment, String status) {
}
