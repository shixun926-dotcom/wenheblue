package cn.wenheblue.blog.domain;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.time.LocalDateTime;

/**
 * 墨池里一粒还没被吃掉、也没沉底的鱼食。
 * 位置用池内归一化坐标（相对池心的 -1..1），屏幕尺寸变化时鱼食仍落在原处；
 * 何时沉底消失由服务端按 created_at 判定，客户端只负责画。
 */
@TableName("pond_pellet")
public class PondPellet {

    @TableId
    private String id;
    private Double u;
    private Double v;
    private LocalDateTime createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Double getU() { return u; }
    public void setU(Double u) { this.u = u; }
    public Double getV() { return v; }
    public void setV(Double v) { this.v = v; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
