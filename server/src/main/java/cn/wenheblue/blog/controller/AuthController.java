package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.badge.BadgeService;
import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.common.ClientIp;
import cn.wenheblue.blog.service.AccountNormalizer;
import cn.wenheblue.blog.service.AuthRateLimiter;
import cn.wenheblue.blog.service.OssStorageService;
import cn.wenheblue.blog.service.SiteAuthService;
import cn.wenheblue.blog.service.SlideCaptchaService;
import cn.wenheblue.blog.service.VerificationCodeService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

/** 站点登录入口：滑动验证 / 发送验证码 / 注册 / 登录 / 当前身份 / 头像 / 登出。 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final SiteAuthService auth;
    private final VerificationCodeService codeService;
    private final SlideCaptchaService captchaService;
    private final AuthRateLimiter limiter;
    private final OssStorageService storage;
    private final BadgeService badges;

    public AuthController(SiteAuthService auth, VerificationCodeService codeService,
                          SlideCaptchaService captchaService, AuthRateLimiter limiter,
                          OssStorageService storage, BadgeService badges) {
        this.auth = auth;
        this.codeService = codeService;
        this.captchaService = captchaService;
        this.limiter = limiter;
        this.storage = storage;
        this.badges = badges;
    }

    public record SendCodeRequest(String account) {
    }

    public record RegisterRequest(String account, String password, String nickname,
                                  String code, String captchaToken, Integer captchaX) {
    }

    public record LoginRequest(String account, String password) {
    }

    public record ResetPasswordRequest(String account, String code, String newPassword) {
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
        SiteAuthService.AuthResult result = auth.register(
                request.account(), request.password(), request.nickname(),
                request.code(), request.captchaToken(),
                request.captchaX() == null ? -1 : request.captchaX(),
                ClientIp.get(servletRequest));
        badges.record(result.user().pid(), "register", null);
        return ApiResponse.ok(result);
    }

    @PostMapping("/login")
    public ApiResponse<SiteAuthService.AuthResult> login(@RequestBody LoginRequest request,
                                                         HttpServletRequest servletRequest) {
        SiteAuthService.AuthResult result = auth.login(request.account(), request.password(), ClientIp.get(servletRequest));
        badges.record(result.user().pid(), "login", null);
        return ApiResponse.ok(result);
    }

    /** 账号是否已注册：供登录页在未注册时引导去注册。按 IP 限流，抑制账号枚举。 */
    @GetMapping("/check")
    public ApiResponse<Map<String, Boolean>> check(@RequestParam("account") String account,
                                                   HttpServletRequest servletRequest) {
        limiter.requireCheckAllowed(ClientIp.get(servletRequest));
        return ApiResponse.ok(Map.of("exists", auth.accountExists(account)));
    }

    /** 忘记密码：验证码校验通过后重置密码，并使该账号所有旧会话失效。 */
    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@RequestBody ResetPasswordRequest request,
                                           HttpServletRequest servletRequest) {
        auth.resetPassword(request.account(), request.code(), request.newPassword(), ClientIp.get(servletRequest));
        return ApiResponse.ok(null);
    }

    /** 更新头像：先鉴权再上传，避免未登录用户触发无谓的 OSS 写入。 */
    @PostMapping(value = "/avatar", consumes = "multipart/form-data")
    public ApiResponse<SiteAuthService.AuthUser> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        String token = SiteAuthService.parseToken(authorization);
        // 先校验身份，未登录直接 401，不进 OSS
        auth.requireUser(token);
        String url = storage.uploadAvatar(file);
        SiteAuthService.AuthUser updated = auth.updateAvatar(token, url);
        badges.record(updated.pid(), "avatar", null);
        return ApiResponse.ok(updated);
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
