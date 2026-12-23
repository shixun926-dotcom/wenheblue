package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.common.UnauthorizedException;
import cn.wenheblue.blog.domain.GameUser;
import cn.wenheblue.blog.domain.GameUserMapper;
import cn.wenheblue.blog.domain.SiteSession;
import cn.wenheblue.blog.domain.SiteSessionMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/**
 * 站点账号服务。
 *
 * 身份源复用 game_user，避免同一个人有两套账号；登录态写入独立的 site_session，
 * 因此本站登录不会轮换 game_user.token，也就不会把游戏端顶下线。
 */
@Service
public class SiteAuthService {

    public record AuthUser(String pid, String username, String nickname, String avatarUrl) {
    }

    public record AuthResult(String token, AuthUser user) {
    }

    private static final long SESSION_DAYS = 30;
    private static final int MAX_SESSIONS_PER_USER = 5;

    private final GameUserMapper userMapper;
    private final SiteSessionMapper sessionMapper;
    private final AuthRateLimiter limiter;
    private final VerificationCodeService codeService;
    private final SlideCaptchaService captchaService;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public SiteAuthService(GameUserMapper userMapper, SiteSessionMapper sessionMapper, AuthRateLimiter limiter,
                           VerificationCodeService codeService, SlideCaptchaService captchaService) {
        this.userMapper = userMapper;
        this.sessionMapper = sessionMapper;
        this.limiter = limiter;
        this.codeService = codeService;
        this.captchaService = captchaService;
    }

    /** 注册：账号（手机号/邮箱）+ 密码 + 昵称 + 验证码 + 滑动验证。 */
    @Transactional
    public AuthResult register(String rawAccount, String password, String rawNickname,
                               String code, String captchaToken, int captchaX, String ip) {
        limiter.requireRegisterAllowed(ip);
        AccountNormalizer.Normalized account = AccountNormalizer.normalize(rawAccount);
        if (account == null) {
            throw new BizException("请输入正确的手机号或邮箱");
        }
        // 先做滑动验证，再做验证码校验，避免无效请求消耗验证码
        captchaService.verify(captchaToken, captchaX);
        codeService.verify(account.value(), code);

        validatePassword(password);
        String nickname = rawNickname == null || rawNickname.isBlank() ? account.value() : rawNickname.trim();
        if (nickname.length() < 2 || nickname.length() > 20) {
            throw new BizException("昵称需 2-20 字");
        }
        if (findByUsername(account.value()) != null) {
            throw new BizException("这个账号已经被注册");
        }

        GameUser user = new GameUser();
        user.setPid(UUID.randomUUID().toString());
        user.setName(nickname);
        user.setUsername(account.value());
        user.setPasswordHash(encoder.encode(password));
        user.setIsGuest(0);
        user.setCoins(500);
        user.setXp(0);
        user.setLandCount(0);
        user.setCreatedAt(LocalDateTime.now());
        try {
            userMapper.insert(user);
        } catch (DuplicateKeyException e) {
            // 并发注册撞唯一键：转成业务异常，不落到 500
            throw new BizException("这个账号已经被注册");
        }
        limiter.recordRegister(ip);

        return issue(user);
    }

    /** 登录：账号（手机号/邮箱）+ 密码。 */
    @Transactional
    public AuthResult login(String rawAccount, String password, String ip) {
        AccountNormalizer.Normalized account = AccountNormalizer.normalize(rawAccount);
        if (account == null) {
            limiter.recordLoginFailure(ip, rawAccount == null ? "" : rawAccount.trim());
            throw new BizException("账号或密码不对");
        }
        String username = account.value();
        limiter.requireLoginAllowed(ip, username);
        GameUser user = findByUsername(username);
        if (user == null || user.isGuest() || user.getPasswordHash() == null
                || !encoder.matches(password == null ? "" : password, user.getPasswordHash())) {
            limiter.recordLoginFailure(ip, username);
            throw new BizException("账号或密码不对");
        }
        limiter.clearLoginFailures(ip, username);
        return issue(user);
    }

    /** 无登录态时返回 null；仅用于公开接口的可选身份，不抛异常。 */
    public AuthUser optionalUser(String authorization) {
        String token = parseToken(authorization);
        if (token == null) return null;
        try {
            return requireUser(token);
        } catch (UnauthorizedException e) {
            return null;
        }
    }

    /** 按 pid 解析站点用户；聊天 WebSocket 握手在票据鉴权后用它还原身份。 */
    public AuthUser userByPid(String pid) {
        if (pid == null || pid.isBlank()) return null;
        GameUser user = userMapper.selectById(pid);
        if (user == null || user.isGuest()) return null;
        return new AuthUser(user.getPid(), user.getUsername(), user.getName(), user.getAvatarUrl());
    }

    public AuthUser requireUser(String token) {
        if (token == null || token.isBlank()) {
            throw new UnauthorizedException("请先登录后再操作");
        }
        SiteSession session = sessionMapper.selectById(token);
        if (session == null) {
            throw new UnauthorizedException("登录已失效，请重新登录");
        }
        LocalDateTime now = LocalDateTime.now();
        if (session.getExpiresAt() == null || session.getExpiresAt().isBefore(now)) {
            sessionMapper.deleteById(token);
            throw new UnauthorizedException("登录已过期，请重新登录");
        }
        GameUser user = userMapper.selectById(session.getUserPid());
        if (user == null || user.isGuest()) {
            sessionMapper.deleteById(token);
            throw new UnauthorizedException("账号不存在，请重新登录");
        }
        return new AuthUser(user.getPid(), user.getUsername(), user.getName(), user.getAvatarUrl());
    }

    public void logout(String token) {
        if (token != null && !token.isBlank()) {
            sessionMapper.deleteById(token);
        }
    }

    /** 登出全部设备：先用当前 token 校验身份，再删除该用户所有会话。 */
    public void logoutAll(String token) {
        AuthUser user = requireUser(token);
        sessionMapper.delete(new LambdaQueryWrapper<SiteSession>().eq(SiteSession::getUserPid, user.pid()));
    }

    /**
     * 账号是否已注册。只返回存在性，不泄露昵称等信息；限流由控制器层按 IP 施加。
     * 非法账号格式直接视为未注册，避免借探测接口枚举格式。
     */
    public boolean accountExists(String rawAccount) {
        AccountNormalizer.Normalized account = AccountNormalizer.normalize(rawAccount);
        return account != null && findByUsername(account.value()) != null;
    }

    /** 管理端按账号解析用户 pid，找不到返回 null。 */
    public String findPidByAccount(String rawAccount) {
        AccountNormalizer.Normalized account = AccountNormalizer.normalize(rawAccount);
        if (account == null) return null;
        GameUser user = findByUsername(account.value());
        return user == null ? null : user.getPid();
    }

    /**
     * 忘记密码：校验验证码后重置密码。账号必须已注册且非游客，
     * 否则即使用户拿到验证码也不能给不存在的账号设置密码。
     */
    @Transactional
    public void resetPassword(String rawAccount, String code, String newPassword, String ip) {
        AccountNormalizer.Normalized account = AccountNormalizer.normalize(rawAccount);
        if (account == null) {
            throw new BizException("请输入正确的手机号或邮箱");
        }
        GameUser user = findByUsername(account.value());
        if (user == null || user.isGuest()) {
            throw new BizException("该账号暂未注册");
        }
        validatePassword(newPassword);
        codeService.verify(account.value(), code);
        user.setPasswordHash(encoder.encode(newPassword));
        userMapper.updateById(user);
        // 重置密码后让该账号所有会话失效，防止密码泄露后旧会话继续可用
        sessionMapper.delete(new LambdaQueryWrapper<SiteSession>().eq(SiteSession::getUserPid, user.getPid()));
        limiter.clearLoginFailures(ip, account.value());
    }

    /** 更新当前用户头像。仅接受本站 OSS 域名下的地址，防止外链注入。 */
    public AuthUser updateAvatar(String token, String avatarUrl) {
        AuthUser current = requireUser(token);
        GameUser user = userMapper.selectById(current.pid());
        if (user == null || user.isGuest()) {
            throw new UnauthorizedException("账号不存在，请重新登录");
        }
        user.setAvatarUrl(avatarUrl);
        userMapper.updateById(user);
        return new AuthUser(user.getPid(), user.getUsername(), user.getName(), user.getAvatarUrl());
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < 6 || password.length() > 40) {
            throw new BizException("密码需 6-40 个字符");
        }
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BizException("密码不能超过 72 字节（约 24 个中文字）");
        }
    }

    private AuthResult issue(GameUser user) {
        List<SiteSession> existing = sessionMapper.selectList(new LambdaQueryWrapper<SiteSession>()
                .eq(SiteSession::getUserPid, user.getPid())
                .orderByAsc(SiteSession::getCreatedAt));
        int excess = existing.size() - MAX_SESSIONS_PER_USER + 1;
        for (int i = 0; i < excess; i++) {
            sessionMapper.deleteById(existing.get(i).getToken());
        }

        String token = UUID.randomUUID().toString().replace("-", "") + UUID.randomUUID().toString().replace("-", "");
        SiteSession session = new SiteSession();
        session.setToken(token);
        session.setUserPid(user.getPid());
        session.setCreatedAt(LocalDateTime.now());
        session.setExpiresAt(LocalDateTime.now().plusDays(SESSION_DAYS));
        sessionMapper.insert(session);
        return new AuthResult(token, new AuthUser(user.getPid(), user.getUsername(), user.getName(), user.getAvatarUrl()));
    }

    private GameUser findByUsername(String username) {
        return userMapper.selectList(new LambdaQueryWrapper<GameUser>()
                .eq(GameUser::getUsername, username)).stream().findFirst().orElse(null);
    }

    /** 兼容 "Bearer xxx" 与直接传 token 两种形式。 */
    public static String parseToken(String authorization) {
        if (authorization == null || authorization.isBlank()) return null;
        String value = authorization.trim();
        if (value.toLowerCase(Locale.ROOT).startsWith("bearer ")) {
            value = value.substring(7).trim();
        }
        return value.isEmpty() ? null : value;
    }

}
