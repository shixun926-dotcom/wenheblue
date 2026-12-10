package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.domain.Comment;
import cn.wenheblue.blog.domain.CommentMapper;
import cn.wenheblue.blog.dto.CommentCreateRequest;
import cn.wenheblue.blog.dto.CommentCreateResult;
import cn.wenheblue.blog.dto.CommentView;
import cn.wenheblue.blog.ws.CommentCreatedEvent;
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

    public CommentCreateResult create(CommentCreateRequest request, String ip, String userAgent,
                                      SiteAuthService.AuthUser user) {
        BlogProperties.Comment cfg = properties.getComment();

        // 会员评论以登录会话为准；匿名留言板仍沿用客户端昵称
        String nickname;
        if (user != null) {
            nickname = user.nickname();
            if (nickname == null || nickname.isBlank()) {
                nickname = user.username();
            }
        } else {
            nickname = request.nickname() == null ? "" : request.nickname().trim();
            if (nickname.length() < 2 || nickname.length() > 20) {
                throw new BizException("昵称需 2-20 字");
            }
        }
        if (nickname.length() > 40) {
            nickname = nickname.substring(0, 40);
        }
        String email = request.email() == null ? "" : request.email().trim().toLowerCase(Locale.ROOT);
        String content = request.content() == null ? "" : request.content().trim();
        String pageKey = request.pageKey() == null ? "" : request.pageKey().trim();

        if (pageKey.isEmpty()) {
            throw new BizException("缺少页面标识");
        }
        if (content.isEmpty() || content.length() > 1000) {
            throw new BizException("内容需 1-1000 字");
        }
        if (request.parentId() != null) {
            Comment parent = mapper.selectById(request.parentId());
            if (parent == null || !pageKey.equals(parent.getPageKey())) {
                throw new BizException("回复的评论不存在");
            }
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
            return new CommentCreateResult(true, null);
        }
        // 提交过快：同样按丢弃处理
        if (request.elapsedMs() != null && request.elapsedMs() < cfg.getMinElapsedMs()) {
            return new CommentCreateResult(true, null);
        }
        if (!rateLimiter.allowIp(ip) || !rateLimiter.allowSite()) {
            throw new BizException(4290, "提交过于频繁，请稍后再试");
        }

        // 本站没有审核环节：提交即公开。唯一的内容约束是外链数量，
        // 超限直接拒绝并说明原因，而不是静默入库后不展示。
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
        entity.setUserPid(user == null ? null : user.pid());
        entity.setAvatarUrl(user == null ? null : user.avatarUrl());
        entity.setIpHash(hash(ip));
        entity.setUserAgent(truncate(userAgent, 300));
        entity.setCreatedAt(LocalDateTime.now());
        mapper.insert(entity);

        // 只在真正入库后发布，dropped 分支不会通知任何订阅者
        CommentView created = toView(entity);
        events.publishEvent(new CommentCreatedEvent(created));

        return new CommentCreateResult(false, created);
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

    /** 截断到指定长度，防止超长 UA 触发 user_agent 列写入溢出 */
    private String truncate(String value, int maxLength) {
        String trimmed = trimToNull(value);
        if (trimmed == null || trimmed.length() <= maxLength) {
            return trimmed;
        }
        return trimmed.substring(0, maxLength);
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
        view.setAvatarUrl(comment.getAvatarUrl());
        view.setCreatedAt(comment.getCreatedAt());
        return view;
    }
}
