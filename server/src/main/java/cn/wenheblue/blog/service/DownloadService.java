package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.domain.DownloadLog;
import cn.wenheblue.blog.domain.DownloadLogMapper;
import cn.wenheblue.blog.domain.DownloadResource;
import cn.wenheblue.blog.domain.DownloadResourceMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 资源下载门禁。
 *
 * 流程：登录后换取一次性短时票据 → 浏览器凭票据访问 /api/downloads/file →
 * 服务端校验、记账、为 OSS 对象换签名地址后 302 跳转。session token 不出现在 URL 里。
 */
@Service
public class DownloadService {

    public record DownloadTicket(String ticket, int expiresIn) {
    }

    private record Ticket(String userPid, String slug, LocalDateTime expiresAt) {
    }

    private static final int TICKET_SECONDS = 300;

    private final DownloadResourceMapper resourceMapper;
    private final DownloadLogMapper logMapper;
    private final OssStorageService storage;
    private final Map<String, Ticket> tickets = new ConcurrentHashMap<>();

    public DownloadService(DownloadResourceMapper resourceMapper, DownloadLogMapper logMapper,
                           OssStorageService storage) {
        this.resourceMapper = resourceMapper;
        this.logMapper = logMapper;
        this.storage = storage;
    }

    public DownloadTicket createTicket(String rawSlug, SiteAuthService.AuthUser user) {
        String slug = normalize(rawSlug);
        if (resourceMapper.selectById(slug) == null) {
            throw new BizException("资源不存在");
        }
        // 定时清理过期票据，避免长期堆积
        if (tickets.size() > 256) {
            LocalDateTime now = LocalDateTime.now();
            tickets.forEach((key, value) -> {
                if (value.expiresAt().isBefore(now)) tickets.remove(key, value);
            });
        }
        String ticket = UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "");
        tickets.put(ticket, new Ticket(user.pid(), slug, LocalDateTime.now().plusSeconds(TICKET_SECONDS)));
        return new DownloadTicket(ticket, TICKET_SECONDS);
    }

    /** 票据一次性使用；返回的地址要么是 OSS 短签地址，要么是白名单里的原始地址。 */
    public String resolve(String ticket) {
        if (ticket == null || ticket.isBlank()) {
            throw new BizException(4100, "下载凭证无效");
        }
        Ticket used = tickets.remove(ticket);
        if (used == null || used.expiresAt().isBefore(LocalDateTime.now())) {
            throw new BizException(4100, "下载凭证已失效，请重新获取");
        }
        DownloadResource resource = resourceMapper.selectById(used.slug());
        if (resource == null || resource.getUrl() == null) {
            throw new BizException("资源不存在");
        }

        DownloadLog log = new DownloadLog();
        log.setUserPid(used.userPid());
        log.setSlug(used.slug());
        log.setCreatedAt(LocalDateTime.now());
        logMapper.insert(log);

        return storage.signedUrl(resource.getUrl(), TICKET_SECONDS);
    }

    private String normalize(String rawSlug) {
        String slug = rawSlug == null ? "" : rawSlug.trim();
        if (slug.isEmpty() || slug.length() > 80) {
            throw new BizException("资源标识无效");
        }
        return slug;
    }
}
