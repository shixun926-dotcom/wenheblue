package cn.wenheblue.blog.badge;

import cn.wenheblue.blog.badge.BadgeCatalog.Mode;
import cn.wenheblue.blog.badge.BadgeCatalog.Rule;
import cn.wenheblue.blog.domain.BadgeEvent;
import cn.wenheblue.blog.domain.BadgeEventMapper;
import cn.wenheblue.blog.domain.GameUser;
import cn.wenheblue.blog.domain.GameUserMapper;
import cn.wenheblue.blog.domain.UserBadge;
import cn.wenheblue.blog.domain.UserBadgeMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/** 徽章服务：埋点去重、达成判定、幂等授予、佩戴/展示管理。 */
@Service
public class BadgeService {

    public record BadgeView(int id, LocalDateTime earnedAt, boolean equipped, int displayOrder) {}
    public record EarnResult(List<BadgeView> earned) {}

    private static final Set<String> ALLOWED_EVENT_KEYS = Set.of(
            "register", "avatar", "read_post", "comment", "like", "bookmark",
            "login", "explore", "theme",
            "egg:cat", "egg:catnip", "egg:catdoor", "egg:fish", "egg:time", "egg:mystery"
    );

    private final BadgeEventMapper eventMapper;
    private final UserBadgeMapper badgeMapper;
    private final GameUserMapper userMapper;

    public BadgeService(BadgeEventMapper eventMapper, UserBadgeMapper badgeMapper, GameUserMapper userMapper) {
        this.eventMapper = eventMapper;
        this.badgeMapper = badgeMapper;
        this.userMapper = userMapper;
    }

    /**
     * 上报一次行为并判定徽章。返回本次新获得的徽章（用于前端弹窗）。
     *
     * <p>去重策略：ONCE 类事件（注册/头像/彩蛋）同一用户只保留一条；
     * 其他事件按每次上报追加，DISTINCT/DAYS 在判定时再按 ref 或日期去重。
     */
    @Transactional
    public List<BadgeView> record(String userPid, String eventKey, String refValue) {
        if (userPid == null || userPid.isBlank() || eventKey == null || !ALLOWED_EVENT_KEYS.contains(eventKey)) {
            return List.of();
        }
        String ref = normalizeRef(refValue);
        Rule matched = BadgeCatalog.rulesForEvent(eventKey).stream().findFirst().orElse(null);
        if (matched != null && matched.mode() == Mode.ONCE && existsEvent(userPid, eventKey)) {
            // 已记录过，跳过重复写入，但仍继续判定（防止历史数据补齐后漏发）
        } else {
            BadgeEvent event = new BadgeEvent();
            event.setUserPid(userPid);
            event.setEventKey(eventKey);
            event.setRefValue(ref);
            event.setCreatedAt(LocalDateTime.now());
            eventMapper.insert(event);
        }
        return evaluate(userPid, BadgeCatalog.rulesForEvent(eventKey));
    }

    /** 同步判定：用于登录后补算「注册时长」等按时间达成的徽章。 */
    @Transactional
    public List<BadgeView> sync(String userPid) {
        List<Rule> rules = new ArrayList<>(BadgeCatalog.timeRules());
        // 全量事件规则也重算一遍，兼容历史数据补齐、客户端漏报后的补偿
        rules.addAll(BadgeCatalog.rulesForEvent("register"));
        rules.addAll(BadgeCatalog.rulesForEvent("login"));
        rules.addAll(BadgeCatalog.rulesForEvent("read_post"));
        rules.addAll(BadgeCatalog.rulesForEvent("comment"));
        rules.addAll(BadgeCatalog.rulesForEvent("like"));
        rules.addAll(BadgeCatalog.rulesForEvent("bookmark"));
        rules.addAll(BadgeCatalog.rulesForEvent("explore"));
        rules.addAll(BadgeCatalog.rulesForEvent("theme"));
        rules.addAll(BadgeCatalog.rulesForEvent("egg:cat"));
        rules.addAll(BadgeCatalog.rulesForEvent("egg:"));
        return evaluate(userPid, rules);
    }

    /** 管理员手动授予。幂等：已拥有则直接返回当前状态。 */
    @Transactional
    public List<BadgeView> manualGrant(String userPid, int badgeId) {
        Rule rule = BadgeCatalog.get(badgeId);
        if (rule == null || rule.mode() != Mode.MANUAL) return List.of();
        return grant(userPid, badgeId);
    }

    public List<BadgeView> mine(String userPid) {
        return badgeMapper.selectList(new LambdaQueryWrapper<UserBadge>()
                        .eq(UserBadge::getUserPid, userPid)
                        .orderByAsc(UserBadge::getDisplayOrder))
                .stream()
                .map(b -> new BadgeView(b.getBadgeId(), b.getEarnedAt(),
                        Boolean.TRUE.equals(b.getEquipped()),
                        b.getDisplayOrder() == null ? b.getBadgeId() : b.getDisplayOrder()))
                .collect(Collectors.toList());
    }

    /** 更新佩戴状态；displayOrder 为 null 时保持原值。 */
    @Transactional
    public void updateEquip(String userPid, int badgeId, boolean equipped, Integer displayOrder) {
        UserBadge badge = badgeMapper.selectOne(new LambdaQueryWrapper<UserBadge>()
                .eq(UserBadge::getUserPid, userPid)
                .eq(UserBadge::getBadgeId, badgeId));
        if (badge == null) return;
        badge.setEquipped(equipped);
        if (displayOrder != null) badge.setDisplayOrder(displayOrder);
        badgeMapper.updateById(badge);
    }

    /** 批量保存个人页的展示偏好：只接受用户已拥有的徽章，避免越权展示。 */
    @Transactional
    public void saveDisplay(String userPid, List<DisplayItem> items) {
        if (items == null) return;
        Set<Integer> owned = mine(userPid).stream().map(BadgeView::id).collect(Collectors.toSet());
        int order = 0;
        for (DisplayItem item : items) {
            if (!owned.contains(item.badgeId())) continue;
            UserBadge badge = badgeMapper.selectOne(new LambdaQueryWrapper<UserBadge>()
                    .eq(UserBadge::getUserPid, userPid)
                    .eq(UserBadge::getBadgeId, item.badgeId()));
            if (badge == null) continue;
            badge.setEquipped(item.equipped());
            badge.setDisplayOrder(order++);
            badgeMapper.updateById(badge);
        }
    }

    public record DisplayItem(int badgeId, boolean equipped) {}

    // ---------- 内部 ----------

    private List<BadgeView> evaluate(String userPid, List<Rule> rules) {
        Set<Integer> owned = badgeMapper.selectList(new LambdaQueryWrapper<UserBadge>()
                        .eq(UserBadge::getUserPid, userPid))
                .stream().map(UserBadge::getBadgeId).collect(Collectors.toSet());
        List<BadgeEvent> events = eventMapper.selectList(new LambdaQueryWrapper<BadgeEvent>()
                .eq(BadgeEvent::getUserPid, userPid));
        GameUser user = userMapper.selectById(userPid);
        List<BadgeView> earned = new ArrayList<>();

        for (Rule rule : rules) {
            if (owned.contains(rule.id())) continue;
            if (rule.mode() == Mode.MANUAL) continue;
            if (!isMet(userPid, rule, events, user)) continue;
            BadgeView view = grantInternal(userPid, rule.id());
            if (view != null) earned.add(view);
        }
        earned.sort(Comparator.comparingInt(BadgeView::id));
        return earned;
    }

    private List<BadgeView> grant(String userPid, int badgeId) {
        Set<Integer> owned = badgeMapper.selectList(new LambdaQueryWrapper<UserBadge>()
                        .eq(UserBadge::getUserPid, userPid))
                .stream().map(UserBadge::getBadgeId).collect(Collectors.toSet());
        if (owned.contains(badgeId)) return List.of();
        BadgeView view = grantInternal(userPid, badgeId);
        return view == null ? List.of() : List.of(view);
    }

    private BadgeView grantInternal(String userPid, int badgeId) {
        UserBadge badge = new UserBadge();
        badge.setUserPid(userPid);
        badge.setBadgeId(badgeId);
        badge.setEquipped(true);              // 默认佩戴所有已获得徽章
        badge.setDisplayOrder(badgeId);
        badge.setEarnedAt(LocalDateTime.now());
        try {
            badgeMapper.insert(badge);
        } catch (org.springframework.dao.DuplicateKeyException e) {
            return null; // 并发下已被授予，幂等返回
        }
        return new BadgeView(badgeId, badge.getEarnedAt(), true, badgeId);
    }

    private boolean isMet(String userPid, Rule rule, List<BadgeEvent> events, GameUser user) {
        if (rule.mode() == Mode.REG_DAYS) {
            if (user == null || user.getCreatedAt() == null) return false;
            long days = ChronoUnit.DAYS.between(user.getCreatedAt().toLocalDate(), LocalDate.now());
            return days >= rule.target();
        }
        switch (rule.mode()) {
            case ONCE:
                return events.stream().anyMatch(e -> rule.eventKey().equals(e.getEventKey()));
            case COUNT:
                return events.stream().filter(e -> rule.eventKey().equals(e.getEventKey())).count() >= rule.target();
            case DISTINCT:
                return events.stream()
                        .filter(e -> rule.eventKey().equals(e.getEventKey()))
                        .map(BadgeEvent::getRefValue)
                        .filter(v -> v != null && !v.isBlank())
                        .distinct().count() >= rule.target();
            case DAYS:
                return events.stream()
                        .filter(e -> rule.eventKey().equals(e.getEventKey()))
                        .map(e -> e.getCreatedAt() == null ? null : e.getCreatedAt().toLocalDate())
                        .filter(java.util.Objects::nonNull)
                        .distinct().count() >= rule.target();
            case KEYSET:
                return events.stream()
                        .map(BadgeEvent::getEventKey)
                        .filter(k -> k != null && k.startsWith(rule.eventKey()))
                        .distinct().count() >= rule.target();
            default:
                return false;
        }
    }

    private boolean existsEvent(String userPid, String eventKey) {
        return eventMapper.selectCount(new LambdaQueryWrapper<BadgeEvent>()
                .eq(BadgeEvent::getUserPid, userPid)
                .eq(BadgeEvent::getEventKey, eventKey)) > 0;
    }

    private static String normalizeRef(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        if (trimmed.isEmpty() || trimmed.length() > 160) return null;
        return trimmed;
    }
}
