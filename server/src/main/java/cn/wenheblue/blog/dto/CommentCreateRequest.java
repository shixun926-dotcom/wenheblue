package cn.wenheblue.blog.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommentCreateRequest(
        @NotBlank(message = "缺少页面标识") String pageKey,
        @NotBlank(message = "昵称不能为空") @Size(min = 2, max = 20, message = "昵称需 2-20 字") String nickname,
        @NotBlank(message = "邮箱不能为空") @Email(message = "邮箱格式不正确") String email,
        @NotBlank(message = "内容不能为空") @Size(min = 5, max = 1000, message = "内容需 5-1000 字") String content,
        String website,
        Long parentId,
        String lang,
        String imageUrl,
        String honey,
        Long elapsedMs
) {
}
