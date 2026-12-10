package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.domain.VerificationCode;
import cn.wenheblue.blog.domain.VerificationCodeMapper;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 验证码服务：生成、发送、校验。有效期 5 分钟，发送后 60 秒内不可重发（防刷）。
 */
@Service
public class VerificationCodeService {

    private static final Duration TTL = Duration.ofMinutes(5);
    private static final Duration RESEND_INTERVAL = Duration.ofSeconds(60);
    private static final int CODE_LENGTH = 6;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final VerificationCodeMapper mapper;
    private final List<VerificationCodeSender> senders;

    public VerificationCodeService(VerificationCodeMapper mapper, List<VerificationCodeSender> senders) {
        this.mapper = mapper;
        this.senders = senders;
    }

    /** 生成并发送验证码。重复发送未过冷却期时抛异常。 */
    public void send(AccountNormalizer.Normalized account) {
        VerificationCode existing = mapper.selectById(account.value());
        LocalDateTime now = LocalDateTime.now();
        if (existing != null && existing.getCreatedAt() != null
                && existing.getCreatedAt().isAfter(now.minus(RESEND_INTERVAL))) {
            throw new BizException("验证码已发送，请稍后再试");
        }

        String code = String.format("%0" + CODE_LENGTH + "d", RANDOM.nextInt(1_000_000));
        VerificationCode vc = new VerificationCode();
        vc.setAccount(account.value());
        vc.setCode(code);
        vc.setCreatedAt(now);
        vc.setExpiresAt(now.plus(TTL));
        // 幂等覆盖：同一账号重复发送时更新为最新码
        if (existing != null) {
            mapper.updateById(vc);
        } else {
            mapper.insert(vc);
        }

        VerificationCodeSender sender = senders.stream()
                .filter(s -> s.supports(account.type()))
                .findFirst()
                .orElse(null);
        if (sender == null) {
            throw new BizException("该账号类型暂不支持发送验证码");
        }
        boolean delivered = sender.send(account.value(), code);
        if (!delivered) {
            // 真实发送失败：清理刚写入的验证码并明确告知调用方，避免用户等待一封永远收不到的验证码
            mapper.deleteById(account.value());
            throw new BizException("验证码发送失败，请稍后重试");
        }
    }

    /** 校验验证码，成功即销毁（一次性）。失败抛业务异常。 */
    public void verify(String account, String code) {
        VerificationCode vc = mapper.selectById(account);
        if (vc == null || vc.getExpiresAt() == null || vc.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BizException("验证码已过期，请重新获取");
        }
        if (vc.getCode() == null || !vc.getCode().equals(code)) {
            throw new BizException("验证码不正确");
        }
        mapper.deleteById(account);
    }
}
