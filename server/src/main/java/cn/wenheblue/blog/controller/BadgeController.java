package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.badge.BadgeService;
import cn.wenheblue.blog.badge.BadgeService.BadgeView;
import cn.wenheblue.blog.badge.BadgeService.DisplayItem;
import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.service.SiteAuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** 徽章接口：登录用户埋点/查询/展示设置；人工授予走独立管理令牌。 */
@RestController
@RequestMapping("/api/badges")
public class BadgeController {

    private final BadgeService badges;
    private final SiteAuthService auth;
    private final BlogProperties properties;

    public BadgeController(BadgeService badges, SiteAuthService auth, BlogProperties properties) {
        this.badges = badges;
        this.auth = auth;
        this.properties = properties;
    }

    public record EventRequest(String eventKey, String refValue) {}
    public record EquipRequest(int badgeId, boolean equipped, Integer displayOrder) {}
    public record GrantRequest(String account, int badgeId) {}

    /** 已获得的徽章列表（含佩戴状态与展示顺序）。 */
    @GetMapping("/mine")
    public ApiResponse<List<BadgeView>> mine(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(badges.mine(user.pid()));
    }

    /** 登录后同步：补算注册时长等按时间达成的徽章，返回新获得项。 */
    @PostMapping("/sync")
    public ApiResponse<List<BadgeView>> sync(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(badges.sync(user.pid()));
    }

    /** 行为埋点：返回本次新获得的徽章，供前端弹窗。 */
    @PostMapping("/event")
    public ApiResponse<List<BadgeView>> event(
            @RequestBody EventRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        return ApiResponse.ok(badges.record(user.pid(), request.eventKey(), request.refValue()));
    }

    /** 单个徽章佩戴开关。 */
    @PostMapping("/equip")
    public ApiResponse<Void> equip(
            @RequestBody EquipRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        badges.updateEquip(user.pid(), request.badgeId(), request.equipped(), request.displayOrder());
        return ApiResponse.ok(null);
    }

    /** 批量保存个人页展示偏好。 */
    @PostMapping("/display")
    public ApiResponse<Void> saveDisplay(
            @RequestBody List<DisplayItem> items,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        SiteAuthService.AuthUser user = auth.requireUser(SiteAuthService.parseToken(authorization));
        badges.saveDisplay(user.pid(), items);
        return ApiResponse.ok(null);
    }

    /**
     * 人工授予：仅 MANUAL 类徽章，需管理令牌。令牌未配置时接口关闭。
     * 用 X-Badge-Admin-Token 传递，避免与用户登录态混淆。
     */
    @PostMapping("/grant")
    public ApiResponse<List<BadgeView>> grant(
            @RequestBody GrantRequest request,
            @RequestHeader(value = "X-Badge-Admin-Token", required = false) String token,
            HttpServletRequest servletRequest) {
        String expected = properties.getBadges().getAdminToken();
        if (expected == null || expected.isBlank() || !expected.equals(token)) {
            throw new BizException(4030, "无权操作");
        }
        String pid = auth.findPidByAccount(request.account());
        if (pid == null) {
            throw new BizException("账号不存在或未注册");
        }
        return ApiResponse.ok(badges.manualGrant(pid, request.badgeId()));
    }
}
