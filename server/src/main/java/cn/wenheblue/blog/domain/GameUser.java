package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/** 共享农场用户（含游客）。游客 is_guest=1，仅可浏览；注册后可经营。 */
@TableName("game_user")
public class GameUser {

    @TableId(type = IdType.INPUT)
    private String pid;
    private String name;
    private String username;
    private String passwordHash;
    private Integer isGuest;
    private Integer coins;
    private Integer xp;
    private Integer landCount;
    private String token;
    private String avatarUrl;
    private LocalDateTime createdAt;
    private LocalDateTime lastSeenAt;

    public boolean isGuest() {
        return isGuest != null && isGuest == 1;
    }

    public int level() {
        int xpTotal = xp == null ? 0 : xp;
        return Math.max(1, xpTotal / 100 + 1);
    }

    public String getPid() { return pid; }
    public void setPid(String pid) { this.pid = pid; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public Integer getIsGuest() { return isGuest; }
    public void setIsGuest(Integer isGuest) { this.isGuest = isGuest; }
    public Integer getCoins() { return coins; }
    public void setCoins(Integer coins) { this.coins = coins; }
    public Integer getXp() { return xp; }
    public void setXp(Integer xp) { this.xp = xp; }
    public Integer getLandCount() { return landCount; }
    public void setLandCount(Integer landCount) { this.landCount = landCount; }
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getLastSeenAt() { return lastSeenAt; }
    public void setLastSeenAt(LocalDateTime lastSeenAt) { this.lastSeenAt = lastSeenAt; }
}
