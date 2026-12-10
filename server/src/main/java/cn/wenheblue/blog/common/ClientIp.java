package cn.wenheblue.blog.common;

import jakarta.servlet.http.HttpServletRequest;

/**
 * 取客户端 IP。部署拓扑：Nginx → Spring Boot，Nginx 会覆盖 X-Real-IP 为真实来源，
 * 并用 X-Forwarded-For 追加一跳。因此优先取 X-Real-IP；XFF 只取最后一跳，
 * 避免客户端自带的前缀值被当成来源而绕过限流。
 */
public final class ClientIp {

    private ClientIp() {
    }

    public static String get(HttpServletRequest request) {
        String real = request.getHeader("X-Real-IP");
        if (real != null && !real.isBlank()) return limit(real);

        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            String[] hops = forwarded.split(",");
            String last = hops[hops.length - 1].trim();
            if (!last.isEmpty()) return limit(last);
        }
        return limit(request.getRemoteAddr() == null ? "unknown" : request.getRemoteAddr());
    }

    private static String limit(String value) {
        String ip = value.trim();
        return ip.length() > 64 ? ip.substring(0, 64) : ip;
    }
}
