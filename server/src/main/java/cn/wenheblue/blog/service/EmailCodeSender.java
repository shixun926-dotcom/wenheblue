package cn.wenheblue.blog.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Properties;

/**
 * 邮箱验证码：对接阿里云邮件推送 DirectMail 的 SMTP 接口。
 *
 * 控制台前置：开通邮件推送 → 配置发信域名（DNS 验证）→ 创建「触发邮件」发信地址 →
 * 设置 SMTP 密码。SMTP 用户名/密码即发信地址与其对应的 SMTP 密码。
 *
 * 未配置 SMTP 时降级为日志输出，保证本地与联调可跑通。所需环境变量：
 *   SMTP_USERNAME / SMTP_PASSWORD / SMTP_FROM
 * 可选：
 *   SMTP_HOST（默认 smtpdm.aliyun.com）、SMTP_PORT（默认 465）、
 *   SMTP_NICKNAME（发件人显示名）
 */
@Component
public class EmailCodeSender implements VerificationCodeSender {

    private static final Logger log = LoggerFactory.getLogger(EmailCodeSender.class);

    private final String username;
    private final String password;
    private final String from;
    private final String nickname;
    private final JavaMailSender mailSender;

    public EmailCodeSender(
            @Value("${blog.mail.host:smtpdm.aliyun.com}") String host,
            @Value("${blog.mail.port:465}") int port,
            @Value("${blog.mail.username:}") String username,
            @Value("${blog.mail.password:}") String password,
            @Value("${blog.mail.from:}") String from,
            @Value("${blog.mail.nickname:文禾博客}") String nickname) {
        this.username = username;
        this.password = password;
        this.from = from;
        this.nickname = nickname;
        this.mailSender = buildSender(host, port, username, password);
    }

    @Override
    public boolean supports(AccountNormalizer.Type type) {
        return type == AccountNormalizer.Type.EMAIL;
    }

    @Override
    public String name() {
        return "email";
    }

    @Override
    public boolean send(String account, String code) {
        if (!configured()) {
            log.info("[email] 未配置 SMTP 凭证，验证码降级为日志：邮箱 {}，验证码 {}", account, code);
            return true;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, StandardCharsets.UTF_8.name());
            helper.setFrom(from, nickname);
            helper.setTo(account);
            helper.setSubject("【" + nickname + "】邮箱验证码");
            helper.setText(buildText(code), false);
            mailSender.send(message);
            log.info("[email] 验证码邮件已提交：邮箱 {}", mask(account));
            return true;
        } catch (Exception e) {
            log.error("[email] 发送验证码异常：邮箱 {}", mask(account), e);
            return false;
        }
    }

    private String buildText(String code) {
        return "您的验证码是：" + code + "\n\n"
                + "验证码 5 分钟内有效，请尽快完成验证。\n"
                + "如非本人操作，请忽略本邮件，切勿将验证码告知他人。";
    }

    private boolean configured() {
        return !isBlank(username) && !isBlank(password) && !isBlank(from);
    }

    private static JavaMailSender buildSender(String host, int port, String username, String password) {
        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost(host);
        sender.setPort(port);
        sender.setUsername(username);
        sender.setPassword(password);
        sender.setDefaultEncoding(StandardCharsets.UTF_8.name());
        // 465 走 SSL；若改用 25/587 端口，改为 STARTTLS 开启
        Properties props = sender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.ssl.enable", "true");
        props.put("mail.smtp.ssl.trust", host);
        props.put("mail.smtp.connectiontimeout", "10000");
        props.put("mail.smtp.timeout", "10000");
        props.put("mail.smtp.writetimeout", "10000");
        return sender;
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static String mask(String email) {
        if (email == null) return "***";
        int at = email.indexOf('@');
        if (at <= 1) return "***";
        return email.substring(0, 1) + "***" + email.substring(at);
    }
}
