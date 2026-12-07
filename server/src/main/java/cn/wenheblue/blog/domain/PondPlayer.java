package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/** 墨池玩家：铜钱、鱼食、题名与售出的统计。身份由前端生成的 pid 标识，不做密码校验。 */
@TableName("pond_player")
public class PondPlayer {

    @TableId
    private String pid;
    private String name;
    private Integer coins;
    private Integer food;
    private Integer namedCount;
    private Integer soldCount;
    private Integer earned;
    private LocalDateTime updatedAt;

    public String getPid() { return pid; }
    public void setPid(String pid) { this.pid = pid; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Integer getCoins() { return coins; }
    public void setCoins(Integer coins) { this.coins = coins; }
    public Integer getFood() { return food; }
    public void setFood(Integer food) { this.food = food; }
    public Integer getNamedCount() { return namedCount; }
    public void setNamedCount(Integer namedCount) { this.namedCount = namedCount; }
    public Integer getSoldCount() { return soldCount; }
    public void setSoldCount(Integer soldCount) { this.soldCount = soldCount; }
    public Integer getEarned() { return earned; }
    public void setEarned(Integer earned) { this.earned = earned; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
