package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.domain.Comment;
import cn.wenheblue.blog.domain.CommentMapper;
import cn.wenheblue.blog.dto.CommentCreateRequest;
import cn.wenheblue.blog.dto.CommentCreateResult;
import cn.wenheblue.blog.dto.CommentView;
import cn.wenheblue.blog.ws.CommentCreatedEvent;
import cn.wenheblue.blog.ws.CommentVisibilityChangedEvent;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class CommentService {

    private static final Pattern LINK_PATTERN = Pattern.compile("https?://|www\\.", Pattern.CASE_INSENSITIVE);
    private static final String STATUS_DROPPED = "dropped";
    private static final String STATUS_APPROVED = "approved";
    private static final String STATUS_REJECTED = "rejected";

    private final CommentMapper mapper;
    private final BlogProperties properties;
    private final RateLimiter rateLimiter;
    private final OssStorageService storage;
    private final ApplicationEventPublisher events;

    public CommentService(CommentMapper mapper, BlogProperties properties, RateLimiter rateLimiter,
                          OssStorageService storage, ApplicationEventPublisher events) {
        this.mapper = mapper;
        this.properties = properties;
        this.rateLimiter = rateLimiter;
        this.storage = storage;
        this.events = events;
    }

    public List<CommentView> list(String pageKey, String lang, int page, int size) {
        BlogProperties.Comment cfg = properties.getComment();
        int safeSize = Math.min(Math.max(size, 1), cfg.getPageSizeMax());
        int safePage = Math.max(page, 1);

        LambdaQueryWrapper<Comment> wrapper = new LambdaQueryWrapper<Comment>()
                .eq(Comment::getPageKey, pageKey)
                .eq(Comment::getStatus, STATUS_APPROVED)
                .orderByDesc(Comment::getCreatedAt);
        if (lang != null && !lang.isBlank()) {
            wrapper.eq(Comment::getLang, lang);
        }

        List<Comment> all = mapper.selectList(wrapper);
        Map<Long, CommentView> roots = new LinkedHashMap<>();
        List<CommentView> ordered = new ArrayList<>();

        // 先放顶级，再挂回复，保证分页按顶级条目计算
        for (Comment comment : all) {
            if (comment.getParentId() == null) {
                CommentView view = toView(comment);
                roots.put(comment.getId(), view);
                ordered.add(view);
            }
        }
        for (Comment comment : all) {
            if (comment.getParentId() != null) {
                CommentView parent = roots.get(comment.getParentId());
                if (parent != null) {
                    parent.getReplies().add(toView(comment));
                }
            }
        }
        ordered.forEach(view -> view.getReplies().sort(Comparator.comparing(CommentView::getCreatedAt)));

        int from = Math.min((safePage - 1) * safeSize, ordered.size());
        int to = Math.min(from + safeSize, ordered.size());
        return ordered.subList(from, to);
    }

    public CommentCreateResult create(CommentCreateRequest request, String ip, String userAgent) {
        BlogProperties.Comment cfg = properties.getComment();

        String nickname = request.nickname() == null ? "" : request.nickname().trim();
        String email = request.email() == null ? "" : request.email().trim().toLowerCase(Locale.ROOT);
        String content = request.content() == null ? "" : request.content().trim();
        String pageKey = request.pageKey() == null ? "" : request.pageKey().trim();

        if (pageKey.isEmpty()) {
            throw new BizException("缺少页面标识");
        }
        if (nickname.length() < 2 || nickname.length() > 20) {
            throw new BizException("昵称需 2-20 字");
        }
        if (content.isEmpty() || content.length() > 1000) {
            throw new BizException("内容需 1-1000 字");
        }

        // 附图必须是本站 OSS 生成的地址，拒绝任意外链
        String imageUrl = null;
        if (request.imageUrl() != null && !request.imageUrl().isBlank()) {
            imageUrl = request.imageUrl().trim();
            if (!storage.isManagedImageUrl(imageUrl)) {
                throw new BizException("图片地址无效");
            }
        }

        // 蜜罐命中：静默丢弃，不落库，也不给爬虫任何「被拦截」的信号
        if (request.honey() != null && !request.honey().isBlank()) {
            return new CommentCreateResult(STATUS_DROPPED, null);
        }
        // 提交过快：同样按丢弃处理
        if (request.elapsedMs() != null && request.elapsedMs() < cfg.getMinElapsedMs()) {
            return new CommentCreateResult(STATUS_DROPPED, null);
        }
        if (!rateLimiter.allowIp(ip) || !rateLimiter.allowSite()) {
            throw new BizException(4290, "提交过于频繁，请稍后再试");
        }

        // 本站没有后台审核入口，任何"先审后发"都等于永不发布，因此提交即公开。
        // 唯一的内容约束是外链数量：超限直接拒绝并说明原因，而不是静默入库后不展示。
        if (countLinks(content) > cfg.getMaxLinks()) {
            throw new BizException("便签里的链接有点多，最多 " + cfg.getMaxLinks() + " 个");
        }

        Comment entity = new Comment();
        entity.setPageKey(pageKey);
        entity.setNickname(nickname);
        entity.setEmail(email);
        entity.setWebsite(trimToNull(request.website()));
        entity.setContent(content);
        entity.setParentId(request.parentId());
        entity.setLang(normalizeLang(request.lang()));
        entity.setImageUrl(imageUrl);
        entity.setStatus(STATUS_APPROVED);
        entity.setIpHash(hash(ip));
        entity.setUserAgent(trimToNull(userAgent));
        entity.setCreatedAt(LocalDateTime.now());
        mapper.insert(entity);

        // 只在真正入库且公开后发布，dropped 分支不会通知任何订阅者
        CommentView created = toView(entity);
        events.publishEvent(new CommentCreatedEvent(created));

        return new CommentCreateResult(STATUS_APPROVED, created);
    }

    public List<Comment> adminList(String status, int limit) {
        LambdaQueryWrapper<Comment> wrapper = new LambdaQueryWrapper<Comment>()
                .orderByDesc(Comment::getCreatedAt)
                .last("limit " + Math.min(Math.max(limit, 1), 200));
        if (status != null && !status.isBlank()) {
            wrapper.eq(Comment::getStatus, status);
        }
        return mapper.selectList(wrapper);
    }

    public void moderate(Long id, String status) {
        if (!STATUS_APPROVED.equals(status) && !STATUS_REJECTED.equals(status)) {
            throw new BizException("状态只能是 approved 或 rejected");
        }
        Comment comment = mapper.selectById(id);
        if (comment == null) {
            throw new BizException("留言不存在");
        }
        comment.setStatus(status);
        mapper.updateById(comment);
        events.publishEvent(new CommentVisibilityChangedEvent(toView(comment), status));
    }

    private int countLinks(String content) {
        Matcher matcher = LINK_PATTERN.matcher(content);
        int count = 0;
        while (matcher.find()) {
            count++;
        }
        return count;
    }

    private String normalizeLang(String lang) {
        return "en".equalsIgnoreCase(lang) ? "en" : "zh";
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String hash(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest((value == null ? "" : value).getBytes(StandardCharsets.UTF_8));
            StringBuilder builder = new StringBuilder();
            for (int i = 0; i < 12 && i < bytes.length; i++) {
                builder.append(String.format("%02x", bytes[i]));
            }
            return builder.toString();
        } catch (Exception e) {
            return null;
        }
    }

    private CommentView toView(Comment comment) {
        CommentView view = new CommentView();
        view.setId(comment.getId());
        view.setPageKey(comment.getPageKey());
        view.setNickname(comment.getNickname());
        view.setWebsite(comment.getWebsite());
        view.setContent(comment.getContent());
        view.setParentId(comment.getParentId());
        view.setLang(comment.getLang());
        view.setImageUrl(comment.getImageUrl());
        view.setCreatedAt(comment.getCreatedAt());
        return view;
    }
}
