package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.badge.BadgeService;
import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.common.ClientIp;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.dto.CommentCreateRequest;
import cn.wenheblue.blog.dto.CommentCreateResult;
import cn.wenheblue.blog.dto.CommentView;
import cn.wenheblue.blog.service.CommentService;
import cn.wenheblue.blog.service.SiteAuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService service;
    private final BlogProperties properties;
    private final SiteAuthService auth;
    private final BadgeService badges;

    public CommentController(CommentService service, BlogProperties properties, SiteAuthService auth,
                             BadgeService badges) {
        this.service = service;
        this.properties = properties;
        this.auth = auth;
        this.badges = badges;
    }

    @GetMapping
    public ApiResponse<List<CommentView>> list(
            @RequestParam String pageKey,
            @RequestParam(required = false) String lang,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(required = false) Integer size) {
        int resolved = size == null ? properties.getComment().getPageSizeDefault() : size;
        return ApiResponse.ok(service.list(pageKey, lang, page, resolved));
    }

    /** 匿名留言板入口，行为保持不变。 */
    @PostMapping
    public ApiResponse<CommentCreateResult> create(@Valid @RequestBody CommentCreateRequest request,
                                                   HttpServletRequest servletRequest) {
        return ApiResponse.ok(service.create(request, ClientIp.get(servletRequest),
                servletRequest.getHeader("User-Agent"), null));
    }

    /** 文章评论入口：必须登录，昵称由服务端从会话读取。 */
    @PostMapping("/member")
    public ApiResponse<CommentCreateResult> createMember(@Valid @RequestBody CommentCreateRequest request,
                                                        HttpServletRequest servletRequest,
                                                        @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        CommentCreateResult result = service.create(request, ClientIp.get(servletRequest),
                servletRequest.getHeader("User-Agent"), user);
        // 仅真正入库（未被蜜罐/频率规则丢弃）的评论才计入徽章
        if (!result.dropped()) {
            badges.record(user.pid(), "comment", request.pageKey());
        }
        return ApiResponse.ok(result);
    }

}
