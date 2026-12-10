package cn.wenheblue.blog.service;

/**
 * 验证码发送通道抽象。手机号走短信、邮箱走邮件，由实现各自对接；
 * 未配置凭证时降级为记录日志（本地开发可读日志拿到验证码）。
 */
public interface VerificationCodeSender {

    /** 该通道能否处理这种账号类型。 */
    boolean supports(AccountNormalizer.Type type);

    /**
     * 发送验证码。
     * 返回 true 表示验证码已送达，或未配置凭证时的本地降级（日志输出，可继续流程）；
     * 返回 false 表示通道已配置但真实发送失败，调用方应终止流程并提示用户重试。
     */
    boolean send(String account, String code);

    /** 通道标识，用于日志。 */
    String name();
}
