package cn.wenheblue.blog.chat.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

@TableName("chat_whitelist")
public class ChatWhitelist {

    @TableId(type = IdType.INPUT)
    private String userPid;
    private String addedBy;
    private LocalDateTime createdAt;

    public String getUserPid() { return userPid; }
    public void setUserPid(String userPid) { this.userPid = userPid; }
    public String getAddedBy() { return addedBy; }
    public void setAddedBy(String addedBy) { this.addedBy = addedBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
