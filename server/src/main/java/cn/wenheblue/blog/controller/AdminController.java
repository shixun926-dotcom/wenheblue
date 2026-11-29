package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.domain.Comment;
import cn.wenheblue.blog.service.CommentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/comments")
public class AdminController {

    private final CommentService service;
    private final BlogProperties properties;

    public AdminController(CommentService service, BlogProperties properties) {
        this.service = service;
        this.properties = properties;
    }

    @GetMapping
    public ApiResponse<List<Comment>> pending(@RequestHeader(value = "X-Admin-Token", required = false) String token,
                                              @RequestParam(defaultValue = "pending") String status,
                                              @RequestParam(defaultValue = "50") int limit) {
        check(token);
        return ApiResponse.ok(service.adminList(status, limit));
    }

    @PostMapping("/{id}/approve")
    public ApiResponse<Void> approve(@RequestHeader(value = "X-Admin-Token", required = false) String token,
                                     @PathVariable Long id) {
        check(token);
        service.moderate(id, "approved");
        return ApiResponse.ok(null);
    }

    @PostMapping("/{id}/reject")
    public ApiResponse<Void> reject(@RequestHeader(value = "X-Admin-Token", required = false) String token,
                                    @PathVariable Long id) {
        check(token);
        service.moderate(id, "rejected");
        return ApiResponse.ok(null);
    }

    private void check(String token) {
        if (token == null || !token.equals(properties.getAdmin().getToken())) {
            throw new BizException(4010, "无权访问");
        }
    }
}
