package cn.wenheblue.blog.common;

/** 需要登录才能继续：统一映射为 HTTP 401 + code 4010，前端据此弹出登录框。 */
public class UnauthorizedException extends BizException {

    public static final int CODE = 4010;

    public UnauthorizedException(String message) {
        super(CODE, message);
    }
}
