package cn.wenheblue.blog.game.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.common.ClientIp;
import cn.wenheblue.blog.game.dto.GameViews;
import cn.wenheblue.blog.game.service.GameUserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** 账号入口：游客进入 / 注册（绑定游客进度）/ 登录 / 当前身份。 */
@RestController
@RequestMapping("/api/game/auth")
public class GameAuthController {

    private final GameUserService userService;

    public GameAuthController(GameUserService userService) {
        this.userService = userService;
    }

    public record GuestRequest(String name) {
    }

    public record RegisterRequest(String token, String username, String password) {
    }

    public record LoginRequest(String username, String password) {
    }

    @PostMapping("/guest")
    public ApiResponse<GameViews.AuthResult> guest(@RequestBody GuestRequest request) {
        return ApiResponse.ok(userService.createGuest(request.name()));
    }

    @PostMapping("/register")
    public ApiResponse<GameViews.AuthResult> register(@RequestBody RegisterRequest request,
                                                      HttpServletRequest servletRequest) {
        return ApiResponse.ok(userService.register(request.token(), request.username(), request.password(),
                ClientIp.get(servletRequest)));
    }

    @PostMapping("/login")
    public ApiResponse<GameViews.AuthResult> login(@RequestBody LoginRequest request,
                                                   HttpServletRequest servletRequest) {
        return ApiResponse.ok(userService.login(request.username(), request.password(), ClientIp.get(servletRequest)));
    }

    @GetMapping("/me")
    public ApiResponse<GameViews.UserView> me(@RequestParam String token) {
        return ApiResponse.ok(userService.viewOf(userService.requireUser(token)));
    }
}
