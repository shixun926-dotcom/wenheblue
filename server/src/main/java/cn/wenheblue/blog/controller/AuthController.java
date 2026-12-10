package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.common.ClientIp;
import cn.wenheblue.blog.service.AccountNormalizer;
import cn.wenheblue.blog.service.SiteAuthService;
import cn.wenheblue.blog.service.SlideCaptchaService;
import cn.wenheblue.blog.service.VerificationCodeService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** 站点登录入口：滑动验证 / 发送验证码 / 注册 / 登录 / 当前身份 / 登出。 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final SiteAuthService auth;
    private final VerificationCodeService codeService;
    private final SlideCaptchaService captchaService;

    public AuthController(SiteAuthService auth, VerificationCodeService codeService, SlideCaptchaService captchaService) {
        this.auth = auth;
        this.codeService = codeService;
        this.captchaService = captchaService;
    }

    public record SendCodeRequest(String account) {
    }

    public record RegisterRequest(String account, String password, String nickname,
                                  String code, String captchaToken, Integer captchaX) {
    }

    public record LoginRequest(String account, String password) {
    }

    /** 滑动验证：返回 token 与目标位移，前端据此渲染滑块。 */
    @GetMapping("/captcha")
    public ApiResponse<SlideCaptchaService.Challenge> captcha() {
        return ApiResponse.ok(captchaService.issue());
    }

    /** 发送验证码：账号须为手机号或邮箱，由通道实现路由短信/邮件。 */
    @PostMapping("/send-code")
    public ApiResponse<Void> sendCode(@RequestBody SendCodeRequest request) {
        AccountNormalizer.Normalized account = AccountNormalizer.normalize(request.account());
        if (account == null) {
            return ApiResponse.fail(4000, "请输入正确的手机号或邮箱");
        }
        codeService.send(account);
        return ApiResponse.ok(null);
    }

    @PostMapping("/register")
    public ApiResponse<SiteAuthService.AuthResult> register(@RequestBody RegisterRequest request,
                                                            HttpServletRequest servletRequest) {
        return ApiResponse.ok(auth.register(
                request.account(), request.password(), request.nickname(),
                request.code(), request.captchaToken(),
                request.captchaX() == null ? -1 : request.captchaX(),
                ClientIp.get(servletRequest)));
    }

    @PostMapping("/login")
    public ApiResponse<SiteAuthService.AuthResult> login(@RequestBody LoginRequest request,
                                                         HttpServletRequest servletRequest) {
        return ApiResponse.ok(auth.login(request.account(), request.password(), ClientIp.get(servletRequest)));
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
