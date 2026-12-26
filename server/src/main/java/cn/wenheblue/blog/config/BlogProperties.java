package cn.wenheblue.blog.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@ConfigurationProperties(prefix = "blog")
public class BlogProperties {

    private final Comment comment = new Comment();
    private final Oss oss = new Oss();
    private final WebSocketProps webSocket = new WebSocketProps();
    private final Badges badges = new Badges();
    private final Chat chat = new Chat();

    public Comment getComment() {
        return comment;
    }

    public Oss getOss() {
        return oss;
    }

    public WebSocketProps getWebSocket() {
        return webSocket;
    }

    public Badges getBadges() {
        return badges;
    }

    public Chat getChat() {
        return chat;
    }

    /** 内部聊天配置：白名单管理与 WebSocket 票据。 */
    public static class Chat {
        /** 留空则关闭白名单管理接口；生产用 CHAT_ADMIN_TOKEN 注入。 */
        private String adminToken = "";
        /** 是否要求管理员显式加入白名单。默认 false：所有站点注册用户均可使用聊天。 */
        private boolean requireWhitelist = false;
        private int ticketTtlSeconds = 60;
        private int maxMembers = 50;
        private int historyLimit = 50;
        private List<String> allowedOrigins = new ArrayList<>(Arrays.asList(
                "https://wenheblue.cn", "https://www.wenheblue.cn",
                "http://localhost:5173", "http://127.0.0.1:5173"));

        public String getAdminToken() { return adminToken; }
        public void setAdminToken(String adminToken) { this.adminToken = adminToken; }
        public boolean isRequireWhitelist() { return requireWhitelist; }
        public void setRequireWhitelist(boolean requireWhitelist) { this.requireWhitelist = requireWhitelist; }
        public int getTicketTtlSeconds() { return ticketTtlSeconds; }
        public void setTicketTtlSeconds(int ticketTtlSeconds) { this.ticketTtlSeconds = ticketTtlSeconds; }
        public int getMaxMembers() { return maxMembers; }
        public void setMaxMembers(int maxMembers) { this.maxMembers = maxMembers; }
        public int getHistoryLimit() { return historyLimit; }
        public void setHistoryLimit(int historyLimit) { this.historyLimit = historyLimit; }
        public List<String> getAllowedOrigins() { return allowedOrigins; }
        public void setAllowedOrigins(List<String> allowedOrigins) { this.allowedOrigins = allowedOrigins; }
    }

    /** 徽章配置：人工授予接口的管理令牌。 */
    public static class Badges {
        /** 留空则关闭人工授予接口；生产环境用 BADGE_ADMIN_TOKEN 注入。 */
        private String adminToken = "";

        public String getAdminToken() { return adminToken; }
        public void setAdminToken(String adminToken) { this.adminToken = adminToken; }
    }

    /** 留言实时通道配置；限时用于清理失联会话，避免长连接无限累积。 */
    public static class WebSocketProps {
        private List<String> allowedOrigins = new ArrayList<>(Arrays.asList(
                "http://localhost:5173", "http://127.0.0.1:5173",
                "http://localhost:4173", "http://127.0.0.1:4173",
                "https://wenheblue.cn", "https://www.wenheblue.cn",
                "http://123.57.251.139", "https://123.57.251.139"));
        private long heartbeatIntervalMs = 30_000;
        private long heartbeatTimeoutMs = 90_000;
        private int maxSubscriptions = 20;

        public List<String> getAllowedOrigins() { return allowedOrigins; }
        public void setAllowedOrigins(List<String> allowedOrigins) { this.allowedOrigins = allowedOrigins; }
        public long getHeartbeatIntervalMs() { return heartbeatIntervalMs; }
        public void setHeartbeatIntervalMs(long heartbeatIntervalMs) { this.heartbeatIntervalMs = heartbeatIntervalMs; }
        public long getHeartbeatTimeoutMs() { return heartbeatTimeoutMs; }
        public void setHeartbeatTimeoutMs(long heartbeatTimeoutMs) { this.heartbeatTimeoutMs = heartbeatTimeoutMs; }
        public int getMaxSubscriptions() { return maxSubscriptions; }
        public void setMaxSubscriptions(int maxSubscriptions) { this.maxSubscriptions = maxSubscriptions; }
    }

    public static class Oss {
        private String endpoint = "https://oss-cn-beijing.aliyuncs.com";
        private String bucket = "myweb-wenhe";
        private String accessKeyId = "";
        private String accessKeySecret = "";
        /** 公网访问前缀，留空则用 https://{bucket}.{endpoint域名} 拼接 */
        private String publicBaseUrl = "";
        /** 自定义下载域名/CDN 前缀（需 CNAME 绑定本 bucket），用于 APK 等 OSS 默认域名禁止分发的资源；留空则用默认域名签名 */
        private String downloadBaseUrl = "";
        /** 留言图片存放目录前缀 */
        private String directory = "guestbook";
        private long maxBytes = 5 * 1024 * 1024;

        public String getEndpoint() { return endpoint; }
        public void setEndpoint(String endpoint) { this.endpoint = endpoint; }
        public String getBucket() { return bucket; }
        public void setBucket(String bucket) { this.bucket = bucket; }
        public String getAccessKeyId() { return accessKeyId; }
        public void setAccessKeyId(String accessKeyId) { this.accessKeyId = accessKeyId; }
        public String getAccessKeySecret() { return accessKeySecret; }
        public void setAccessKeySecret(String accessKeySecret) { this.accessKeySecret = accessKeySecret; }
        public String getPublicBaseUrl() { return publicBaseUrl; }
        public void setPublicBaseUrl(String publicBaseUrl) { this.publicBaseUrl = publicBaseUrl; }
        public String getDownloadBaseUrl() { return downloadBaseUrl; }
        public void setDownloadBaseUrl(String downloadBaseUrl) { this.downloadBaseUrl = downloadBaseUrl; }
        public String getDirectory() { return directory; }
        public void setDirectory(String directory) { this.directory = directory; }
        public long getMaxBytes() { return maxBytes; }
        public void setMaxBytes(long maxBytes) { this.maxBytes = maxBytes; }
    }

    public static class Comment {
        private int pageSizeDefault = 20;
        private int pageSizeMax = 50;
        private long minElapsedMs = 3000;
        private int ipWindowMinutes = 10;
        private int ipLimit = 3;
        private int siteHourLimit = 30;
        private int maxLinks = 2;

        public int getPageSizeDefault() { return pageSizeDefault; }
        public void setPageSizeDefault(int pageSizeDefault) { this.pageSizeDefault = pageSizeDefault; }
        public int getPageSizeMax() { return pageSizeMax; }
        public void setPageSizeMax(int pageSizeMax) { this.pageSizeMax = pageSizeMax; }
        public long getMinElapsedMs() { return minElapsedMs; }
        public void setMinElapsedMs(long minElapsedMs) { this.minElapsedMs = minElapsedMs; }
        public int getIpWindowMinutes() { return ipWindowMinutes; }
        public void setIpWindowMinutes(int ipWindowMinutes) { this.ipWindowMinutes = ipWindowMinutes; }
        public int getIpLimit() { return ipLimit; }
        public void setIpLimit(int ipLimit) { this.ipLimit = ipLimit; }
        public int getSiteHourLimit() { return siteHourLimit; }
        public void setSiteHourLimit(int siteHourLimit) { this.siteHourLimit = siteHourLimit; }
        public int getMaxLinks() { return maxLinks; }
        public void setMaxLinks(int maxLinks) { this.maxLinks = maxLinks; }
    }
}
