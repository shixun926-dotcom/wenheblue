package cn.wenheblue.blog.service;

import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.domain.MusicListen;
import cn.wenheblue.blog.domain.MusicListenMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.regex.Pattern;

/** 听歌计数：每次「开始播放」记一条，按账号累计。 */
@Service
public class MusicListenService {

    /** total：该账号全部曲目的累计次数；track：指定曲目在该账号下的次数。 */
    public record ListenSummary(long total, long track) {
    }

    private static final Pattern SLUG = Pattern.compile("^[a-z0-9][a-z0-9-]{0,79}$");

    private final MusicListenMapper mapper;

    public MusicListenService(MusicListenMapper mapper) {
        this.mapper = mapper;
    }

    public ListenSummary summary(String userPid, String rawSlug) {
        long total = mapper.selectCount(new LambdaQueryWrapper<MusicListen>()
                .eq(MusicListen::getUserPid, userPid));
        long track = 0;
        String slug = rawSlug == null ? "" : rawSlug.trim();
        if (SLUG.matcher(slug).matches()) {
            track = mapper.selectCount(new LambdaQueryWrapper<MusicListen>()
                    .eq(MusicListen::getUserPid, userPid)
                    .eq(MusicListen::getSlug, slug));
        }
        return new ListenSummary(total, track);
    }

    public ListenSummary record(String rawSlug, SiteAuthService.AuthUser user) {
        String slug = rawSlug == null ? "" : rawSlug.trim();
        if (!SLUG.matcher(slug).matches()) {
            throw new BizException("曲目标识无效");
        }
        MusicListen row = new MusicListen();
        row.setUserPid(user.pid());
        row.setSlug(slug);
        row.setListenedAt(LocalDateTime.now());
        mapper.insert(row);
        return summary(user.pid(), slug);
    }
}
