package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

/** 玩家仓库条目（种子与收获物）。 */
@TableName("player_inventory")
public class PlayerInventory {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String userPid;
    private String itemId;
    private Integer count;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUserPid() { return userPid; }
    public void setUserPid(String userPid) { this.userPid = userPid; }
    public String getItemId() { return itemId; }
    public void setItemId(String itemId) { this.itemId = itemId; }
    public Integer getCount() { return count; }
    public void setCount(Integer count) { this.count = count; }
}
