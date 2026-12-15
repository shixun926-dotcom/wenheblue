package cn.wenheblue.blog.badge;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 徽章规则目录（服务端权威定义）。45 枚与前端展示目录、manifest.json 一一对应。
 *
 * <p>规则由 eventKey + mode + target 组成。客户端在关键行为处上报 eventKey，
 * 服务端按 mode 累计用户指标并与 target 比较，达标即授予。manual 类仅管理员可授予。
 */
public final class BadgeCatalog {

    /** 指标计算方式 */
    public enum Mode {
        /** 出现该事件至少一次 */
        ONCE,
        /** 事件累计次数（同一事件可重复计） */
        COUNT,
        /** 事件 ref 去重后的数量 */
        DISTINCT,
        /** 事件按自然日去重后的天数 */
        DAYS,
        /** 以 eventKey 为前缀的不同子键数量（彩蛋系列/全彩蛋） */
        KEYSET,
        /** 注册至今的自然日数，按 target 比较 */
        REG_DAYS,
        /** 仅管理员手动授予 */
        MANUAL
    }

    public record Rule(int id, String eventKey, Mode mode, int target) {}

    private static final Rule[] RULES = {
        // 新手入门类
        new Rule(1,  "register",          Mode.ONCE,     1),
        new Rule(2,  "avatar",            Mode.ONCE,     1),
        new Rule(3,  "read_post",         Mode.DISTINCT, 1),
        new Rule(4,  "comment",           Mode.COUNT,    1),
        new Rule(5,  "bookmark",          Mode.DISTINCT, 1),
        new Rule(6,  "like",              Mode.COUNT,    1),
        // 活跃度类（访问天数）
        new Rule(7,  "login",             Mode.DAYS,     3),
        new Rule(8,  "login",             Mode.DAYS,     15),
        new Rule(9,  "login",             Mode.DAYS,     50),
        new Rule(10, "login",             Mode.DAYS,     100),
        // 活跃度类（阅读篇数）
        new Rule(11, "read_post",         Mode.DISTINCT, 5),
        new Rule(12, "read_post",         Mode.DISTINCT, 20),
        new Rule(13, "read_post",         Mode.DISTINCT, 50),
        new Rule(14, "read_post",         Mode.DISTINCT, 100),
        // 内容贡献类（人工授予）
        new Rule(15, "manual:correction", Mode.MANUAL,   1),
        new Rule(16, "manual:idea",       Mode.MANUAL,   1),
        new Rule(17, "manual:correction", Mode.MANUAL,   5),
        new Rule(18, "manual:suggest",    Mode.MANUAL,   10),
        new Rule(19, "manual:author",     Mode.MANUAL,   1),
        new Rule(20, "manual:thanks",     Mode.MANUAL,   1),
        // 社交互动类
        new Rule(21, "comment",           Mode.COUNT,    5),
        new Rule(22, "comment",           Mode.COUNT,    20),
        new Rule(23, "comment",           Mode.COUNT,    50),
        new Rule(24, "comment",           Mode.COUNT,    100),
        new Rule(25, "manual:reply",      Mode.MANUAL,   1),
        new Rule(26, "manual:comment_like", Mode.MANUAL, 10),
        new Rule(27, "manual:comment_like", Mode.MANUAL, 50),
        new Rule(28, "manual:quality",    Mode.MANUAL,   10),
        // 里程碑类（注册时长，自动按注册时间计算）
        new Rule(29, "register",          Mode.REG_DAYS, 30),
        new Rule(30, "register",          Mode.REG_DAYS, 365),
        new Rule(31, "register",          Mode.REG_DAYS, 730),
        new Rule(32, "register",          Mode.REG_DAYS, 1095),
        new Rule(33, "manual:founder",    Mode.MANUAL,   1),
        new Rule(34, "manual:witness100", Mode.MANUAL,   1),
        new Rule(35, "manual:anniv",      Mode.MANUAL,   1),
        // 隐藏/彩蛋类
        new Rule(36, "egg:cat",           Mode.ONCE,     1),
        new Rule(37, "egg:fish",          Mode.ONCE,     1),
        new Rule(38, "egg:time",          Mode.ONCE,     1),
        new Rule(39, "explore",           Mode.DISTINCT, 8),
        new Rule(40, "theme",             Mode.DISTINCT, 2),
        new Rule(41, "egg:",              Mode.KEYSET,   6),
        new Rule(42, "egg:cat",           Mode.KEYSET,   3),
        new Rule(43, "manual:winter",     Mode.MANUAL,   1),
        new Rule(44, "manual:newyear",    Mode.MANUAL,   1),
        new Rule(45, "egg:mystery",       Mode.ONCE,     1)
    };

    private static final List<Rule> ALL = Arrays.asList(RULES);

    private static final Map<Integer, Rule> BY_ID =
            ALL.stream().collect(Collectors.toMap(Rule::id, Function.identity()));

    /** 触发某个事件时，需要重新检查的徽章规则（含前缀聚合规则）。 */
    public static List<Rule> rulesForEvent(String eventKey) {
        return ALL.stream()
                .filter(r -> r.mode() != Mode.MANUAL && r.mode() != Mode.REG_DAYS)
                .filter(r -> matchesKey(r, eventKey))
                .collect(Collectors.toList());
    }

    /** 每次同步都要检查的注册时长规则。 */
    public static List<Rule> timeRules() {
        return ALL.stream().filter(r -> r.mode() == Mode.REG_DAYS).collect(Collectors.toList());
    }

    public static Rule get(int id) {
        return BY_ID.get(id);
    }

    public static int size() {
        return ALL.size();
    }

    private static boolean matchesKey(Rule rule, String eventKey) {
        if (eventKey == null) return false;
        if (rule.mode() == Mode.KEYSET) return eventKey.startsWith(rule.eventKey());
        return rule.eventKey().equals(eventKey);
    }

    private BadgeCatalog() {}
}
