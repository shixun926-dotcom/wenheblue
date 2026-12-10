package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.common.ClientIp;
import cn.wenheblue.blog.service.SiteAuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** 站点登录入口：注册 / 登录 / 当前身份 / 登出。 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final SiteAuthService auth;

    public AuthController(SiteAuthService auth) {
        this.auth = auth;
    }

    public record RegisterRequest(String username, String password, String nickname) {
    }

    public record LoginRequest(String username, String password) {
    }

    @PostMapping("/register")
    public ApiResponse<SiteAuthService.AuthResult> register(@RequestBody RegisterRequest request,
                                                            HttpServletRequest servletRequest) {
        return ApiResponse.ok(auth.register(request.username(), request.password(), request.nickname(),
                ClientIp.get(servletRequest)));
    }

    @PostMapping("/login")
    public ApiResponse<SiteAuthService.AuthResult> login(@RequestBody LoginRequest request,
                                                         HttpServletRequest servletRequest) {
        return ApiResponse.ok(auth.login(request.username(), request.password(), ClientIp.get(servletRequest)));
    }

    @GetMapping("/me")
    public ApiResponse<SiteAuthService.AuthUser> me(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        String token = SiteAuthService.parseToken(authorization);
        return ApiResponse.ok(auth.requireUser(token));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        auth.logout(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(null);
    }

    @PostMapping("/logout-all")
    public ApiResponse<Void> logoutAll(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        auth.logoutAll(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(null);
    }
}
