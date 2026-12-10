package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/** 服务端资源白名单：前端只传 slug，真实地址由后端裁定。 */
@TableName("download_resource")
public class DownloadResource {

    @TableId(type = IdType.INPUT)
    private String slug;
    @TableField("file_name")
    private String fileName;
    private String url;
    private LocalDateTime createdAt;

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
