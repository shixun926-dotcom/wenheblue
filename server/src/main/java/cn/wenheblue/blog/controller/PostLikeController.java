package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.service.PostLikeService;
import cn.wenheblue.blog.service.SiteAuthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** 文章点赞：读取公开，切换需要登录。 */
@RestController
@RequestMapping("/api/likes")
public class PostLikeController {

    private final PostLikeService likes;
    private final SiteAuthService auth;

    public PostLikeController(PostLikeService likes, SiteAuthService auth) {
        this.likes = likes;
        this.auth = auth;
    }

    public record ToggleRequest(String pageKey) {
    }

    @GetMapping("/summary")
    public ApiResponse<PostLikeService.LikeSummary> summary(
            @RequestParam String pageKey,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        return ApiResponse.ok(likes.summary(pageKey, auth.optionalUser(authorization)));
    }

    @PostMapping("/toggle")
    public ApiResponse<PostLikeService.LikeSummary> toggle(
            @RequestBody ToggleRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(likes.toggle(request.pageKey(), user));
    }
}
