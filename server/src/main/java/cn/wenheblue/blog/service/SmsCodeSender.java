package cn.wenheblue.blog.service;

import com.aliyun.auth.credentials.Credential;
import com.aliyun.auth.credentials.provider.StaticCredentialProvider;
import com.aliyun.sdk.service.dypnsapi20170525.AsyncClient;
import com.aliyun.sdk.service.dypnsapi20170525.models.SendSmsVerifyCodeRequest;
import com.aliyun.sdk.service.dypnsapi20170525.models.SendSmsVerifyCodeResponse;
import com.aliyun.sdk.service.dypnsapi20170525.models.SendSmsVerifyCodeResponseBody;
import darabonba.core.client.ClientOverrideConfiguration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.concurrent.TimeUnit;

/**
 * 手机号验证码：对接阿里云「短信认证」（号码认证服务 Dypnsapi）。
 *
 * 说明：个人实名认证账号无法使用普通的「短信服务」(Dysmsapi)，必须使用本服务。
 * 短信认证免资质、免签名/模板审核，签名与模板使用控制台系统赠送的，无需自定义。
 * 验证码仍由本项目 VerificationCodeService 生成、存储与校验，
 * 这里通过 TemplateParam 直接把验证码下发给用户（不走阿里云托管校验）。
 *
 * 未配置 AccessKey / 签名 / 模板时降级为日志输出，保证本地与联调可跑通。所需环境变量：
 *   SMS_ACCESS_KEY_ID / SMS_ACCESS_KEY_SECRET / SMS_SIGN_NAME / SMS_TEMPLATE_CODE
 * 可选：
 *   SMS_SCHEME_NAME（方案名，不填用默认方案）
 */
@Component
public class SmsCodeSender implements VerificationCodeSender {

    private static final Logger log = LoggerFactory.getLogger(SmsCodeSender.class);
    private static final String ENDPOINT = "dypnsapi.aliyuncs.com";
    private static final String REGION = "cn-hangzhou";
    private static final String TEMPLATE_VAR = "code";
    /** 赠送模板（如 100001）同时包含 ${code} 与 ${min} 两个变量，必须一起传。 */
    private static final String TEMPLATE_MIN = "5";

    private final String accessKeyId;
    private final String accessKeySecret;
    private final String signName;
    private final String templateCode;
    private final String schemeName;
    private final AsyncClient client;

    public SmsCodeSender(
            @Value("${blog.sms.access-key-id:}") String accessKeyId,
            @Value("${blog.sms.access-key-secret:}") String accessKeySecret,
            @Value("${blog.sms.sign-name:}") String signName,
            @Value("${blog.sms.template-code:}") String templateCode,
            @Value("${blog.sms.scheme-name:}") String schemeName) {
        this.accessKeyId = accessKeyId;
        this.accessKeySecret = accessKeySecret;
        this.signName = signName;
        this.templateCode = templateCode;
        this.schemeName = schemeName;
        this.client = buildClient();
    }

    @Override
    public boolean supports(AccountNormalizer.Type type) {
        return type == AccountNormalizer.Type.PHONE;
    }

    @Override
    public String name() {
        return "sms";
    }

    @Override
    public boolean send(String account, String code) {
        if (!configured()) {
            log.info("[sms] 未配置短信认证凭证，验证码降级为日志：手机号 {}，验证码 {}", mask(account), code);
            return true;
        }
        String templateParam = "{\"" + TEMPLATE_VAR + "\":\"" + code + "\",\"min\":\"" + TEMPLATE_MIN + "\"}";
        SendSmsVerifyCodeRequest request = SendSmsVerifyCodeRequest.builder()
                .phoneNumber(account)
                .signName(signName)
                .templateCode(templateCode)
                .templateParam(templateParam)
                .schemeName(schemeName == null || schemeName.isBlank() ? "默认方案" : schemeName)
                .countryCode("86")
                .build();
        try {
            SendSmsVerifyCodeResponse response = client.sendSmsVerifyCode(request).get(10, TimeUnit.SECONDS);
            SendSmsVerifyCodeResponseBody body = response.getBody();
            boolean ok = response.getStatusCode() != null && response.getStatusCode() == 200
                    && body != null && Boolean.TRUE.equals(body.getSuccess())
                    && "OK".equalsIgnoreCase(body.getCode());
            if (ok) {
                log.info("[sms] 验证码短信已提交：手机号 {}", mask(account));
                return true;
            }
            log.warn("[sms] 阿里云返回失败：手机号 {}，code={}，message={}",
                    mask(account), body == null ? "null" : body.getCode(),
                    body == null ? "null" : body.getMessage());
            return false;
        } catch (Exception e) {
            log.error("[sms] 发送验证码异常：手机号 {}", mask(account), e);
            return false;
        }
    }

    private boolean configured() {
        return !isBlank(accessKeyId) && !isBlank(accessKeySecret)
                && !isBlank(signName) && !isBlank(templateCode);
    }

    private AsyncClient buildClient() {
        if (!configured()) {
            return null;
        }
        ClientOverrideConfiguration override = ClientOverrideConfiguration.create()
                .setEndpointOverride(ENDPOINT)
                .setConnectTimeout(Duration.ofSeconds(10))
                .setResponseTimeout(Duration.ofSeconds(10));
        return AsyncClient.builder()
                .credentialsProvider(StaticCredentialProvider.create(
                        Credential.builder()
                                .accessKeyId(accessKeyId)
                                .accessKeySecret(accessKeySecret)
                                .build()))
                .region(REGION)
                .overrideConfiguration(override)
                .build();
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static String mask(String phone) {
        if (phone == null || phone.length() < 7) return "***";
        return phone.substring(0, 3) + "****" + phone.substring(phone.length() - 4);
    }
}
