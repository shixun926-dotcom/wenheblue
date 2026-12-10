package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.service.DownloadService;
import cn.wenheblue.blog.service.SiteAuthService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;

/** 资源下载：换取票据需登录，真正跳转只认票据。 */
@RestController
@RequestMapping("/api/downloads")
public class DownloadController {

    private final DownloadService downloads;
    private final SiteAuthService auth;

    public DownloadController(DownloadService downloads, SiteAuthService auth) {
        this.downloads = downloads;
        this.auth = auth;
    }

    @PostMapping("/{slug}/ticket")
    public ApiResponse<DownloadService.DownloadTicket> ticket(
            @PathVariable String slug,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(downloads.createTicket(slug, user));
    }

    @GetMapping("/file")
    public ResponseEntity<Void> file(@RequestParam String ticket) {
        String url = downloads.resolve(ticket);
        URI target = URI.create(url);
        String scheme = target.getScheme();
        if (!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme)) {
            throw new cn.wenheblue.blog.common.BizException("下载地址无效");
        }
        return ResponseEntity.status(302)
                .header(HttpHeaders.LOCATION, url)
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .header("Referrer-Policy", "no-referrer")
                .build();
    }
}
