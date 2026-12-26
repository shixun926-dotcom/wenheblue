package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.config.BlogProperties;
import com.aliyun.oss.OSS;
import com.aliyun.oss.OSSClientBuilder;
import com.aliyun.oss.model.CannedAccessControlList;
import com.aliyun.oss.model.ObjectMetadata;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * 阿里云 OSS 对象存储服务：负责留言板图片等文件的上传。
 * 凭证来自 blog.oss.* 配置（建议用 OSS_ACCESS_KEY_ID / OSS_ACCESS_KEY_SECRET 环境变量注入）。
 */
@Service
public class OssStorageService {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp");

    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/gif", "gif",
            "image/webp", "webp");

    private final BlogProperties properties;
    private volatile OSS client;

    public OssStorageService(BlogProperties properties) {
        this.properties = properties;
    }

    /** 头像大小上限 2MB，比留言图片更严格，避免用户拿超大图当头像。 */
    private static final long AVATAR_MAX_BYTES = 2 * 1024 * 1024;
    /** 头像存放目录前缀，与留言图片隔离，便于单独设置生命周期/权限。 */
    private static final String AVATAR_DIRECTORY = "avatar";
    /** 内部聊天图片目录，与留言图片隔离，便于单独设置生命周期与审计。 */
    private static final String CHAT_DIRECTORY = "chat";

    public String uploadImage(MultipartFile file) {
        return upload(file, properties.getOss().getDirectory(), properties.getOss().getMaxBytes(), "图片不能超过 5MB");
    }

    /** 上传头像：独立目录 + 2MB 上限，返回可直接内嵌的公网地址。 */
    public String uploadAvatar(MultipartFile file) {
        return upload(file, AVATAR_DIRECTORY, AVATAR_MAX_BYTES, "头像不能超过 2MB");
    }

    /** 上传聊天图片：独立目录 + 5MB 上限。 */
    public String uploadChatImage(MultipartFile file) {
        return upload(file, CHAT_DIRECTORY, 5 * 1024 * 1024, "聊天图片不能超过 5MB");
    }

    /** 校验聊天图片地址是否来自本站 bucket，防止把任意外链写进消息。 */
    public boolean isManagedChatImageUrl(String url) {
        if (url == null || url.isBlank()) return false;
        return url.startsWith(publicUrl(properties.getOss(), CHAT_DIRECTORY));
    }

    private String upload(MultipartFile file, String directory, long maxBytes, String sizeError) {
        BlogProperties.Oss cfg = properties.getOss();

        if (file == null || file.isEmpty()) {
            throw new BizException("请选择要上传的图片");
        }
        if (file.getSize() > maxBytes) {
            throw new BizException(sizeError);
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        String ext = EXTENSIONS.get(contentType);
        if (ext == null) {
            throw new BizException("仅支持 JPG / PNG / GIF / WebP 图片");
        }

        String key = buildKey(directory, ext);
        try (InputStream in = file.getInputStream()) {
            // bucket 保持私有，只把这一张图设为公共读：前台可直接内嵌显示，
            // 同时避免把整个 bucket 暴露出去。
            ObjectMetadata meta = new ObjectMetadata();
            meta.setContentType(contentType);
            meta.setCacheControl("public, max-age=31536000, immutable");
            meta.setObjectAcl(CannedAccessControlList.PublicRead);
            meta.setContentLength(file.getSize());
            oss().putObject(cfg.getBucket(), key, in, meta);
        } catch (Exception e) {
            throw new BizException("图片上传失败，请稍后重试");
        }
        return publicUrl(cfg, key);
    }

    /**
     * 给本站 bucket 的对象生成短时效签名地址。未配置凭证或地址不属于本 bucket（含自定义下载域名）时原样返回，
     * 保证下载链路在未配置 OSS 密钥的开发环境下仍可用。
     *
     * OSS 默认域名禁止公网分发 .apk；OSS V1 签名的 StringToSign 不含 Host，
     * 因此先按默认域名生成短签，再把 Host 换成已绑定的 downloadBaseUrl，签名对 CNAME/CDN 域名同样有效。
     */
    public String signedUrl(String objectUrl, int seconds) {
        if (objectUrl == null || objectUrl.isBlank()) return objectUrl;
        try {
            BlogProperties.Oss cfg = properties.getOss();
            if (cfg.getAccessKeyId().isBlank() || cfg.getAccessKeySecret().isBlank()) return objectUrl;
            URI uri = URI.create(objectUrl);
            String scheme = uri.getScheme();
            if (!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme)) return objectUrl;
            String defaultHost = cfg.getBucket() + "." + URI.create(cfg.getEndpoint()).getHost();
            URI downloadBase = parseDownloadBase(cfg.getDownloadBaseUrl());
            boolean isDefaultHost = defaultHost.equalsIgnoreCase(uri.getHost());
            boolean isDownloadHost = downloadBase != null
                    && downloadBase.getHost().equalsIgnoreCase(uri.getHost());
            if (!isDefaultHost && !isDownloadHost) return objectUrl;
            String key = URLDecoder.decode(uri.getPath().replaceFirst("^/+", ""), StandardCharsets.UTF_8);
            if (key.isBlank()) return objectUrl;
            java.util.Date expiry = new java.util.Date(System.currentTimeMillis() + seconds * 1000L);
            String signed = oss().generatePresignedUrl(cfg.getBucket(), key, expiry).toString();
            return downloadBase == null ? signed : rewriteHost(signed, downloadBase);
        } catch (Exception e) {
            return objectUrl;
        }
    }

    private static URI parseDownloadBase(String baseUrl) {
        if (baseUrl == null || baseUrl.isBlank()) return null;
        URI uri = URI.create(baseUrl.trim());
        String scheme = uri.getScheme();
        if ((!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme)) || uri.getHost() == null) {
            return null;
        }
        return uri;
    }

    /** 仅替换短签的 scheme+authority，保留编码后的路径与签名查询串。 */
    static String rewriteHost(String signedUrl, URI downloadBase) {
        URI signed = URI.create(signedUrl);
        String base = downloadBase.toString().replaceAll("/+$", "");
        String query = signed.getRawQuery();
        return base + signed.getRawPath() + (query == null || query.isEmpty() ? "" : "?" + query);
    }

    /** 校验图片 URL 是否来自本 bucket，防止把任意外链写进留言 */
    public boolean isManagedImageUrl(String url) {
        if (url == null || url.isBlank()) {
            return false;
        }
        BlogProperties.Oss cfg = properties.getOss();
        return url.startsWith(publicUrl(cfg, cfg.getDirectory()));
    }

    private String buildKey(String directory, String ext) {
        String month = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy/MM"));
        String name = UUID.randomUUID().toString().replace("-", "");
        return String.format("%s/%s/%s.%s", directory, month, name, ext);
    }

    private String publicUrl(BlogProperties.Oss cfg, String key) {
        String base = cfg.getPublicBaseUrl();
        if (base == null || base.isBlank()) {
            String host = cfg.getEndpoint().replaceFirst("^https?://", "");
            base = "https://" + cfg.getBucket() + "." + host;
        }
        return base.replaceAll("/+$", "") + "/" + key.replaceAll("^/+", "");
    }

    private OSS oss() {
        BlogProperties.Oss cfg = properties.getOss();
        if (client == null) {
            synchronized (this) {
                if (client == null) {
                    client = new OSSClientBuilder().build(cfg.getEndpoint(), cfg.getAccessKeyId(), cfg.getAccessKeySecret());
                }
            }
        }
        return client;
    }
}
