package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/** 用户已获得的徽章：唯一约束保证一枚徽章只会获得一次。 */
@TableName("user_badge")
public class UserBadge {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String userPid;
    private Integer badgeId;
    /** 是否佩戴（默认佩戴所有已获得徽章） */
    private Boolean equipped;
    /** 个人页展示顺序，越小越靠前 */
    private Integer displayOrder;
    private LocalDateTime earnedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUserPid() { return userPid; }
    public void setUserPid(String userPid) { this.userPid = userPid; }
    public Integer getBadgeId() { return badgeId; }
    public void setBadgeId(Integer badgeId) { this.badgeId = badgeId; }
    public Boolean getEquipped() { return equipped; }
    public void setEquipped(Boolean equipped) { this.equipped = equipped; }
    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
    public LocalDateTime getEarnedAt() { return earnedAt; }
    public void setEarnedAt(LocalDateTime earnedAt) { this.earnedAt = earnedAt; }
}
