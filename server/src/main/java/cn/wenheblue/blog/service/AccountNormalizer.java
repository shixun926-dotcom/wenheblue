package cn.wenheblue.blog.service;

import java.util.regex.Pattern;

/**
 * 账号归一化工具：登录账号只接受中国大陆手机号或邮箱，统一成规范形态再落库。
 * 手机号保留 11 位数字；邮箱转小写。既避免特殊符号进入账号字段，也消除大小写/空格差异。
 */
public final class AccountNormalizer {

    private static final Pattern PHONE = Pattern.compile("^1[3-9]\\d{9}$");
    private static final Pattern EMAIL = Pattern.compile(
            "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private AccountNormalizer() {
    }

    /** 账号类型，供验证码通道选择使用。 */
    public enum Type { PHONE, EMAIL }

    public record Normalized(Type type, String value) {
        public boolean isPhone() { return type == Type.PHONE; }
        public boolean isEmail() { return type == Type.EMAIL; }
    }

    /**
     * 规范化输入账号。无法识别为手机号或邮箱时返回 null。
     * 手机号要求 1[3-9] 开头共 11 位；邮箱要求标准结构。
     */
    public static Normalized normalize(String raw) {
        if (raw == null) return null;
        String v = raw.trim();
        if (v.isEmpty()) return null;

        if (PHONE.matcher(v).matches()) {
            return new Normalized(Type.PHONE, v);
        }
        // 邮箱：仅当含 @ 且整体匹配时按邮箱处理，并转小写
        if (v.contains("@")) {
            String lower = v.toLowerCase();
            if (EMAIL.matcher(lower).matches()) {
                return new Normalized(Type.EMAIL, lower);
            }
        }
        return null;
    }

    /** 判断是否合法账号（对外校验用）。 */
    public static boolean isValid(String raw) {
        return normalize(raw) != null;
    }
}
