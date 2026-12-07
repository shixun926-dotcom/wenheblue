package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/** 墨池中的一尾鱼。游动位置由客户端演算，服务端只存逻辑状态。 */
@TableName("pond_fish")
public class PondFish {

    @TableId
    private String id;
    private String species;
    private String name;
    private String ownerPid;
    private String ownerName;
    private Integer growth;
    private Integer eats;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getOwnerPid() { return ownerPid; }
    public void setOwnerPid(String ownerPid) { this.ownerPid = ownerPid; }
    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }
    public Integer getGrowth() { return growth; }
    public void setGrowth(Integer growth) { this.growth = growth; }
    public Integer getEats() { return eats; }
    public void setEats(Integer eats) { this.eats = eats; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
