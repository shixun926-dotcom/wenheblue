package cn.wenheblue.blog.game.controller;

import cn.wenheblue.blog.common.ApiResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** 仅作用于 game 包控制器：业务异常统一转 ApiResponse。须抢在全局 Exception 兜底之前。 */
@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice(basePackages = "cn.wenheblue.blog.game")
public class GameExceptionHandler {

    @ExceptionHandler({IllegalArgumentException.class})
    @ResponseStatus(HttpStatus.OK)
    public ApiResponse<Void> badRequest(IllegalArgumentException e) {
        return ApiResponse.fail(40001, e.getMessage());
    }

    @ExceptionHandler({IllegalStateException.class})
    @ResponseStatus(HttpStatus.OK)
    public ApiResponse<Void> conflict(IllegalStateException e) {
        return ApiResponse.fail(40901, e.getMessage());
    }
}
