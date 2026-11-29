package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/** 共享世界地块。owner_pid 为空即未认领；zone=plaza 为公共中心，不可认领。 */
@TableName("farm_land")
public class FarmLand {

    @TableId(type = IdType.INPUT)
    private String plotNo;
    private Integer x;
    private Integer y;
    private String zone;
    private String ownerPid;
    private String ownerName;
    private String status;
    private Integer landLevel;
    private LocalDateTime claimedAt;

    public boolean isClaimed() {
        return ownerPid != null && !ownerPid.isBlank();
    }

    public String getPlotNo() { return plotNo; }
    public void setPlotNo(String plotNo) { this.plotNo = plotNo; }
    public Integer getX() { return x; }
    public void setX(Integer x) { this.x = x; }
    public Integer getY() { return y; }
    public void setY(Integer y) { this.y = y; }
    public String getZone() { return zone; }
    public void setZone(String zone) { this.zone = zone; }
    public String getOwnerPid() { return ownerPid; }
    public void setOwnerPid(String ownerPid) { this.ownerPid = ownerPid; }
    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getLandLevel() { return landLevel; }
    public void setLandLevel(Integer landLevel) { this.landLevel = landLevel; }
    public LocalDateTime getClaimedAt() { return claimedAt; }
    public void setClaimedAt(LocalDateTime claimedAt) { this.claimedAt = claimedAt; }
}
