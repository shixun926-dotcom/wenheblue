package cn.wenheblue.blog.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "blog")
public class BlogProperties {

    private final Comment comment = new Comment();
    private final Admin admin = new Admin();
    private final Oss oss = new Oss();

    public Comment getComment() {
        return comment;
    }

    public Admin getAdmin() {
        return admin;
    }

    public Oss getOss() {
        return oss;
    }

    public static class Oss {
        private String endpoint = "https://oss-cn-beijing.aliyuncs.com";
        private String bucket = "myweb-wenhe";
        private String accessKeyId = "";
        private String accessKeySecret = "";
        /** 公网访问前缀，留空则用 https://{bucket}.{endpoint域名} 拼接 */
        private String publicBaseUrl = "";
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
        private boolean requireFirstReview = false;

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
        public boolean isRequireFirstReview() { return requireFirstReview; }
        public void setRequireFirstReview(boolean requireFirstReview) { this.requireFirstReview = requireFirstReview; }
    }

    public static class Admin {
        private String token = "change-me-in-production";

        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
    }
}
