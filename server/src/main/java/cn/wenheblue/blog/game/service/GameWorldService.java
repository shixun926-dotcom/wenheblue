package cn.wenheblue.blog.game.service;

import cn.wenheblue.blog.domain.FarmLand;
import cn.wenheblue.blog.domain.FarmLandMapper;
import cn.wenheblue.blog.domain.GameUser;
import cn.wenheblue.blog.domain.LandCrop;
import cn.wenheblue.blog.domain.LandCropMapper;
import cn.wenheblue.blog.game.dto.GameViews;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** 世界与土地服务：视口查询、认领（条件更新防并发）、放弃土地。 */
@Service
public class GameWorldService {

    private final FarmLandMapper landMapper;
    private final LandCropMapper cropMapper;
    private final GameUserService userService;

    public GameWorldService(FarmLandMapper landMapper, LandCropMapper cropMapper,
                            GameUserService userService) {
        this.landMapper = landMapper;
        this.cropMapper = cropMapper;
        this.userService = userService;
    }

    /** 视口内地块查询（上限 40x40，超出按视口中心收缩），作物全量取回内存过滤（实际存量有限）。 */
    public GameViews.WorldView viewport(int x0, int y0, int x1, int y1) {
        int size = GameCatalog.WORLD_SIZE;
        // 收敛边界
        x0 = clamp(x0, 0, size - 1);
        y0 = clamp(y0, 0, size - 1);
        x1 = clamp(x1, 0, size - 1);
        y1 = clamp(y1, 0, size - 1);
        if (x1 - x0 > 39) { int c = (x0 + x1) / 2; x0 = c - 20; x1 = c + 19; }
        if (y1 - y0 > 39) { int c = (y0 + y1) / 2; y0 = c - 20; y1 = c + 19; }

        List<FarmLand> lands = landMapper.selectList(new LambdaQueryWrapper<FarmLand>()
                .between(FarmLand::getX, x0, x1)
                .between(FarmLand::getY, y0, y1));

        Map<String, LandCrop> cropsByPlot = new HashMap<>();
        for (LandCrop c : cropMapper.selectList(null)) {
            cropsByPlot.put(c.getPlotNo(), c);
        }

        List<GameViews.PlotView> plots = new ArrayList<>();
        for (FarmLand land : lands) {
            plots.add(plotView(land, cropsByPlot.get(land.getPlotNo())));
        }
        return new GameViews.WorldView(size, GameCatalog.PLAZA_MIN, GameCatalog.PLAZA_MAX, plots);
    }

    public GameViews.PlotView plotView(FarmLand land, LandCrop crop) {
        GameViews.CropView cropView = null;
        if (crop != null) {
            var def = GameCatalog.crop(crop.getCropId());
            LocalDateTime now = LocalDateTime.now();
            boolean ripe = !now.isBefore(crop.getMatureAt());
            cropView = new GameViews.CropView(crop.getCropId(),
                    def == null ? crop.getCropId() : def.name(),
                    def == null ? "\uD83C\uDF3F" : def.emoji(),
                    crop.getPlantedAt().toString(), crop.getMatureAt().toString(),
                    epochMillis(crop.getPlantedAt()), epochMillis(crop.getMatureAt()), ripe);
        }
        return new GameViews.PlotView(land.getPlotNo(), land.getX(), land.getY(),
                land.getZone(), land.getOwnerPid(), land.getOwnerName(),
                land.getStatus(), land.getLandLevel(), cropView);
    }

    /** 认领土地：游客不可认领；首块免费，后续扣 200 金币；条件更新保证唯一性。 */
    @Transactional
    public GameViews.PlotView claim(String token, String plotNo) {
        GameUser me = userService.requireRegistered(token);
        if (me.getLandCount() >= GameCatalog.MAX_LANDS) {
            throw new IllegalStateException("一个人最多领 " + GameCatalog.MAX_LANDS + " 块地");
        }
        FarmLand land = landMapper.selectById(plotNo);
        if (land == null) {
            throw new IllegalArgumentException("没有这块地");
        }
        if ("plaza".equals(land.getZone())) {
            throw new IllegalStateException("广场是大家的，不能认领");
        }
        if (land.isClaimed()) {
            throw new IllegalStateException("这块地已经有主人了");
        }
        // 先扣钱再认领：认领失败（并发被抢）事务回滚，金币自动退回
        if (me.getLandCount() > 0) {
            userService.deductCoins(me.getPid(), GameCatalog.EXTRA_LAND_COST, "认领土地 " + plotNo);
        }
        int rows = landMapper.update(null, new LambdaUpdateWrapper<FarmLand>()
                .set(FarmLand::getOwnerPid, me.getPid())
                .set(FarmLand::getOwnerName, me.getName())
                .set(FarmLand::getStatus, "claimed")
                .set(FarmLand::getClaimedAt, LocalDateTime.now())
                .eq(FarmLand::getPlotNo, plotNo)
                .isNull(FarmLand::getOwnerPid));
        if (rows != 1) {
            throw new IllegalStateException("手慢了，这块地刚被别人认走");
        }
        if (userService.incLand(me.getPid()) != 1) {
            throw new IllegalStateException("认领数量更新失败");
        }
        me.setLandCount(me.getLandCount() + 1);
        land.setOwnerPid(me.getPid());
        land.setOwnerName(me.getName());
        land.setStatus("claimed");
        return new GameViews.PlotView(land.getPlotNo(), land.getX(), land.getY(),
                land.getZone(), land.getOwnerPid(), land.getOwnerName(),
                land.getStatus(), land.getLandLevel(), null);
    }

    /** 放弃土地：删掉在长作物，地回到无主状态（金币不补偿）。 */
    @Transactional
    public GameViews.PlotView abandon(String token, String plotNo) {
        GameUser me = userService.requireRegistered(token);
        FarmLand land = landMapper.selectById(plotNo);
        if (land == null || !me.getPid().equals(land.getOwnerPid())) {
            throw new IllegalArgumentException("这不是你的地");
        }
        cropMapper.delete(new LambdaQueryWrapper<LandCrop>().eq(LandCrop::getPlotNo, plotNo));
        int rows = landMapper.update(null, new LambdaUpdateWrapper<FarmLand>()
                .set(FarmLand::getOwnerPid, null)
                .set(FarmLand::getOwnerName, null)
                .set(FarmLand::getStatus, "wild")
                .set(FarmLand::getClaimedAt, null)
                .eq(FarmLand::getPlotNo, plotNo));
        if (rows != 1) {
            throw new IllegalStateException("放弃失败，请重试");
        }
        userService.decLand(me.getPid());
        me.setLandCount(Math.max(0, me.getLandCount() - 1));
        return new GameViews.PlotView(land.getPlotNo(), land.getX(), land.getY(),
                land.getZone(), null, null, "wild", land.getLandLevel(), null);
    }

    private static int clamp(int v, int min, int max) {
        return Math.max(min, Math.min(max, v));
    }

    /** LocalDateTime 按服务器时区折算成 epoch 毫秒，前端不再受时区解析影响。 */
    static long epochMillis(LocalDateTime time) {
        return time == null ? 0L : time.atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli();
    }
}
