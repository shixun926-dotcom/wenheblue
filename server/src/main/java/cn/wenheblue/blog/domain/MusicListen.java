package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/** 听歌记录：账号每「开始播放」一次写一条，累计得出「已听 n 遍」。 */
@TableName("music_listen")
public class MusicListen {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String userPid;
    private String slug;
    private LocalDateTime listenedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUserPid() { return userPid; }
    public void setUserPid(String userPid) { this.userPid = userPid; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public LocalDateTime getListenedAt() { return listenedAt; }
    public void setListenedAt(LocalDateTime listenedAt) { this.listenedAt = listenedAt; }
}
