package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.domain.PostLike;
import cn.wenheblue.blog.domain.PostLikeMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/** 文章点赞：公开可读计数，写入必须登录。 */
@Service
public class PostLikeService {

    public record LikeSummary(long count, boolean liked) {
    }

    private final PostLikeMapper mapper;

    public PostLikeService(PostLikeMapper mapper) {
        this.mapper = mapper;
    }

    public LikeSummary summary(String rawPageKey, SiteAuthService.AuthUser user) {
        String pageKey = normalize(rawPageKey);
        long count = mapper.selectCount(new LambdaQueryWrapper<PostLike>()
                .eq(PostLike::getPageKey, pageKey));
        boolean liked = user != null && mapper.selectCount(new LambdaQueryWrapper<PostLike>()
                .eq(PostLike::getPageKey, pageKey)
                .eq(PostLike::getUserPid, user.pid())) > 0;
        return new LikeSummary(count, liked);
    }

    @Transactional
    public LikeSummary toggle(String rawPageKey, SiteAuthService.AuthUser user) {
        String pageKey = normalize(rawPageKey);
        LambdaQueryWrapper<PostLike> wrapper = new LambdaQueryWrapper<PostLike>()
                .eq(PostLike::getPageKey, pageKey)
                .eq(PostLike::getUserPid, user.pid());
        PostLike existing = mapper.selectOne(wrapper);
        if (existing != null) {
            mapper.deleteById(existing.getId());
        } else {
            PostLike like = new PostLike();
            like.setPageKey(pageKey);
            like.setUserPid(user.pid());
            like.setCreatedAt(LocalDateTime.now());
            try {
                mapper.insert(like);
            } catch (DuplicateKeyException ignored) {
                // 并发重复点击：唯一键已经保证一人一赞，按已点赞处理
            }
        }
        return summary(pageKey, user);
    }

    private String normalize(String rawPageKey) {
        String pageKey = rawPageKey == null ? "" : rawPageKey.trim();
        if (pageKey.isEmpty() || pageKey.length() > 120) {
            throw new BizException("文章标识无效");
        }
        return pageKey;
    }
}
