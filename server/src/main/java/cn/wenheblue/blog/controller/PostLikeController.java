package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.badge.BadgeService;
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
    private final BadgeService badges;

    public PostLikeController(PostLikeService likes, SiteAuthService auth, BadgeService badges) {
        this.likes = likes;
        this.auth = auth;
        this.badges = badges;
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
        PostLikeService.LikeSummary summary = likes.toggle(request.pageKey(), user);
        // 只在「点亮」时埋点，取消点赞不计入
        if (summary.liked()) {
            badges.record(user.pid(), "like", request.pageKey());
        }
        return ApiResponse.ok(summary);
    }
}
