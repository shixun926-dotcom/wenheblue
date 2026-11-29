package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.dto.CommentCreateRequest;
import cn.wenheblue.blog.dto.CommentCreateResult;
import cn.wenheblue.blog.dto.CommentView;
import cn.wenheblue.blog.service.CommentService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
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

    public CommentController(CommentService service, BlogProperties properties) {
        this.service = service;
        this.properties = properties;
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

    @PostMapping
    public ApiResponse<CommentCreateResult> create(@Valid @RequestBody CommentCreateRequest request,
                                                   HttpServletRequest servletRequest) {
        String ip = clientIp(servletRequest);
        String ua = servletRequest.getHeader("User-Agent");
        return ApiResponse.ok(service.create(request, ip, ua));
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
