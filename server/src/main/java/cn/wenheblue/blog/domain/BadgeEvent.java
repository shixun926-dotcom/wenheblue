package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/** 徽章行为埋点流水：记录用户触发的各类行为，用于累计判定。 */
@TableName("badge_event")
public class BadgeEvent {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String userPid;
    /** 事件键，如 read_post / login / egg:cat / theme */
    private String eventKey;
    /** 事件引用值：文章 slug、页面标识、主题名、彩蛋子键等；用于 DISTINCT/KEYSET 去重 */
    private String refValue;
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUserPid() { return userPid; }
    public void setUserPid(String userPid) { this.userPid = userPid; }
    public String getEventKey() { return eventKey; }
    public void setEventKey(String eventKey) { this.eventKey = eventKey; }
    public String getRefValue() { return refValue; }
    public void setRefValue(String refValue) { this.refValue = refValue; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
