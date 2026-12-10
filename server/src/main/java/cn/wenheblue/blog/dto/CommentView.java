package cn.wenheblue.blog.dto;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class CommentView {

    private Long id;
    private String pageKey;
    private String nickname;
    private String website;
    private String content;
    private Long parentId;
    private String lang;
    private String imageUrl;
    private String avatarUrl;
    private LocalDateTime createdAt;
    private List<CommentView> replies = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPageKey() { return pageKey; }
    public void setPageKey(String pageKey) { this.pageKey = pageKey; }
    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }
    public String getLang() { return lang; }
    public void setLang(String lang) { this.lang = lang; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public List<CommentView> getReplies() { return replies; }
    public void setReplies(List<CommentView> replies) { this.replies = replies; }
}
