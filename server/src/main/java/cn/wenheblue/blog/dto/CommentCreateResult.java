package cn.wenheblue.blog.dto;

/**
 * 留言提交结果。
 *
 * dropped 为 true 表示命中反爬规则被静默丢弃、未入库，此时 comment 为 null；
 * 否则留言已入库并立即公开，comment 为刚写入的那条。
 */
public record CommentCreateResult(boolean dropped, CommentView comment) {
}
