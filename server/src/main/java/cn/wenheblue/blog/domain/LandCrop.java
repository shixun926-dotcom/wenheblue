package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/** 土地当前作物。收获即删行；mature_at 由服务器播种时间推算，离线照常生长。 */
@TableName("land_crop")
public class LandCrop {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String plotNo;
    private String cropId;
    private String ownerPid;
    private LocalDateTime plantedAt;
    private LocalDateTime matureAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPlotNo() { return plotNo; }
    public void setPlotNo(String plotNo) { this.plotNo = plotNo; }
    public String getCropId() { return cropId; }
    public void setCropId(String cropId) { this.cropId = cropId; }
    public String getOwnerPid() { return ownerPid; }
    public void setOwnerPid(String ownerPid) { this.ownerPid = ownerPid; }
    public LocalDateTime getPlantedAt() { return plantedAt; }
    public void setPlantedAt(LocalDateTime plantedAt) { this.plantedAt = plantedAt; }
    public LocalDateTime getMatureAt() { return matureAt; }
    public void setMatureAt(LocalDateTime matureAt) { this.matureAt = matureAt; }
}
