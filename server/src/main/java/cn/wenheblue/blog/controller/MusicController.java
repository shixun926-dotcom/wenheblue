package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.service.MusicListenService;
import cn.wenheblue.blog.service.SiteAuthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** 音乐模块：听取次数按账号累计，记录与读取均需登录。 */
@RestController
@RequestMapping("/api/music")
public class MusicController {

    private final MusicListenService listens;
    private final SiteAuthService auth;

    public MusicController(MusicListenService listens, SiteAuthService auth) {
        this.listens = listens;
        this.auth = auth;
    }

    public record ListenRequest(String slug) {
    }

    @GetMapping("/listens")
    public ApiResponse<MusicListenService.ListenSummary> summary(
            @RequestParam(required = false) String slug,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(listens.summary(user.pid(), slug));
    }

    @PostMapping("/listen")
    public ApiResponse<MusicListenService.ListenSummary> listen(
            @RequestBody ListenRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(listens.record(request.slug(), user));
    }
}
