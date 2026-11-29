package cn.wenheblue.blog.game.service;

import cn.wenheblue.blog.domain.FarmLand;
import cn.wenheblue.blog.domain.FarmLandMapper;
import cn.wenheblue.blog.domain.GameUser;
import cn.wenheblue.blog.domain.LandCrop;
import cn.wenheblue.blog.domain.LandCropMapper;
import cn.wenheblue.blog.domain.PlayerInventory;
import cn.wenheblue.blog.domain.PlayerInventoryMapper;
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

/** 农场经营：播种、收获、买卖、仓库、个人状态。收获与入库同事务，条件更新防重复收获。 */
@Service
public class GameFarmService {

    private final FarmLandMapper landMapper;
    private final LandCropMapper cropMapper;
    private final PlayerInventoryMapper invMapper;
    private final GameUserService userService;
    private final GameWorldService worldService;

    public GameFarmService(FarmLandMapper landMapper, LandCropMapper cropMapper,
                           PlayerInventoryMapper invMapper, GameUserService userService,
                           GameWorldService worldService) {
        this.landMapper = landMapper;
        this.cropMapper = cropMapper;
        this.invMapper = invMapper;
        this.userService = userService;
        this.worldService = worldService;
    }

    // ---------- 播种 ----------

    @Transactional
    public GameViews.PlotView sow(String token, String plotNo, String cropId) {
        GameUser me = userService.requireRegistered(token);
        GameCatalog.CropDef def = GameCatalog.crop(cropId);
        if (def == null) {
            throw new IllegalArgumentException("没有这种作物");
        }
        FarmLand land = requireOwnedLand(me, plotNo);
        if (cropMapper.selectCount(new LambdaQueryWrapper<LandCrop>()
                .eq(LandCrop::getPlotNo, plotNo)) > 0) {
            throw new IllegalStateException("这块地已经种上了");
        }
        // 消耗一颗种子：条件更新 count >= 1，失败即没有种子
        int rows = invMapper.update(null, new LambdaUpdateWrapper<PlayerInventory>()
                .setSql("count = count - 1")
                .eq(PlayerInventory::getUserPid, me.getPid())
                .eq(PlayerInventory::getItemId, def.seedItemId())
                .apply("count >= 1"));
        if (rows != 1) {
            throw new IllegalStateException("仓库里没有" + def.name() + "种子，先去商店买");
        }
        clearZeroRow(me.getPid(), def.seedItemId());
        LocalDateTime now = LocalDateTime.now();
        LandCrop crop = new LandCrop();
        crop.setPlotNo(plotNo);
        crop.setCropId(def.id());
        crop.setOwnerPid(me.getPid());
        crop.setPlantedAt(now);
        crop.setMatureAt(now.plusMinutes(def.growMinutes()));
        try {
            cropMapper.insert(crop); // UNIQUE(plot_no) 兜底防并发播种
        } catch (org.springframework.dao.DuplicateKeyException e) {
            throw new IllegalStateException("这块地已经种上了");
        }
        return worldService.plotView(land, crop);
    }

    // ---------- 收获 ----------

    @Transactional
    public GameViews.PlotView harvest(String token, String plotNo) {
        GameUser me = userService.requireRegistered(token);
        FarmLand land = requireOwnedLand(me, plotNo);
        LandCrop crop = cropMapper.selectList(new LambdaQueryWrapper<LandCrop>()
                .eq(LandCrop::getPlotNo, plotNo)).stream().findFirst().orElse(null);
        if (crop == null || !me.getPid().equals(crop.getOwnerPid())) {
            throw new IllegalStateException("这块地没有你种的作物");
        }
        if (LocalDateTime.now().isBefore(crop.getMatureAt())) {
            throw new IllegalStateException("还没熟，再等等");
        }
        // 条件删除：一茬只能被收一次，并发重复请求在此处失败
        int rows = cropMapper.delete(new LambdaQueryWrapper<LandCrop>()
                .eq(LandCrop::getId, crop.getId())
                .apply("mature_at <= {0}", LocalDateTime.now()));
        if (rows != 1) {
            throw new IllegalStateException("收获失败，请重试");
        }
        GameCatalog.CropDef def = GameCatalog.crop(crop.getCropId());
        if (def == null) {
            throw new IllegalStateException("作物配置丢失，请联系站主");
        }
        addItem(me.getPid(), def.cropItemId(), def.yieldCount());
        userService.addXp(me.getPid(), def.xp());
        return worldService.plotView(land, null);
    }

    // ---------- 商店 ----------

    /** 购买种子：扣金币与入库同一事务。 */
    @Transactional
    public List<GameViews.ItemView> buy(String token, String itemId, int count) {
        GameUser me = userService.requireRegistered(token);
        if (!GameCatalog.isSeed(itemId)) {
            throw new IllegalArgumentException("这个商品不存在");
        }
        if (count < 1 || count > 99) {
            throw new IllegalArgumentException("一次买 1-99 个");
        }
        GameCatalog.ItemDef def = GameCatalog.item(itemId);
        userService.deductCoins(me.getPid(), def.buyPrice() * count, "购买 " + def.name() + " x" + count);
        addItem(me.getPid(), itemId, count);
        return inventory(me.getPid());
    }

    /** 向系统出售：减库存与加金币同一事务。 */
    @Transactional
    public List<GameViews.ItemView> sell(String token, String itemId, int count) {
        GameUser me = userService.requireRegistered(token);
        if (!GameCatalog.isSellable(itemId)) {
            throw new IllegalArgumentException("这个东西卖不了");
        }
        if (count < 1) {
            throw new IllegalArgumentException("数量不对");
        }
        int rows = invMapper.update(null, new LambdaUpdateWrapper<PlayerInventory>()
                .setSql("count = count - " + count)
                .eq(PlayerInventory::getUserPid, me.getPid())
                .eq(PlayerInventory::getItemId, itemId)
                .apply("count >= {0}", count));
        if (rows != 1) {
            throw new IllegalStateException("仓库里没有这么多");
        }
        clearZeroRow(me.getPid(), itemId);
        GameCatalog.ItemDef def = GameCatalog.item(itemId);
        userService.addCoins(me.getPid(), def.sellPrice() * count, "出售 " + def.name() + " x" + count);
        return inventory(me.getPid());
    }

    // ---------- 查询 ----------

    public List<GameViews.ItemView> inventory(String pid) {
        List<PlayerInventory> rows = invMapper.selectList(new LambdaQueryWrapper<PlayerInventory>()
                .eq(PlayerInventory::getUserPid, pid)
                .orderByAsc(PlayerInventory::getItemId));
        List<GameViews.ItemView> out = new ArrayList<>();
        for (PlayerInventory row : rows) {
            GameCatalog.ItemDef def = GameCatalog.item(row.getItemId());
            if (def == null || row.getCount() <= 0) continue;
            out.add(new GameViews.ItemView(def.itemId(), def.name(), def.emoji(),
                    def.kind(), row.getCount(), def.buyPrice(), def.sellPrice()));
        }
        return out;
    }

    public GameViews.MyState myState(String token) {
        GameUser me = userService.requireRegistered(token);
        List<GameViews.PlotView> myPlots = new ArrayList<>();
        List<FarmLand> lands = landMapper.selectList(new LambdaQueryWrapper<FarmLand>()
                .eq(FarmLand::getOwnerPid, me.getPid())
                .orderByAsc(FarmLand::getPlotNo));
        Map<String, LandCrop> crops = new HashMap<>();
        if (!lands.isEmpty()) {
            for (LandCrop c : cropMapper.selectList(new LambdaQueryWrapper<LandCrop>()
                    .in(LandCrop::getPlotNo, lands.stream().map(FarmLand::getPlotNo).toList()))) {
                crops.put(c.getPlotNo(), c);
            }
        }
        for (FarmLand land : lands) {
            myPlots.add(worldService.plotView(land, crops.get(land.getPlotNo())));
        }
        return new GameViews.MyState(userService.viewOf(me), inventory(me.getPid()), myPlots);
    }

    // ---------- 内部 ----------

    private FarmLand requireOwnedLand(GameUser me, String plotNo) {
        FarmLand land = landMapper.selectById(plotNo);
        if (land == null) {
            throw new IllegalArgumentException("没有这块地");
        }
        if (!me.getPid().equals(land.getOwnerPid())) {
            throw new IllegalStateException("这不是你的地");
        }
        return land;
    }

    private void addItem(String pid, String itemId, int count) {
        int rows = invMapper.update(null, new LambdaUpdateWrapper<PlayerInventory>()
                .setSql("count = count + " + count)
                .eq(PlayerInventory::getUserPid, pid)
                .eq(PlayerInventory::getItemId, itemId));
        if (rows != 1) {
            PlayerInventory item = new PlayerInventory();
            item.setUserPid(pid);
            item.setItemId(itemId);
            item.setCount(count);
            try {
                invMapper.insert(item);
            } catch (org.springframework.dao.DuplicateKeyException e) {
                invMapper.update(null, new LambdaUpdateWrapper<PlayerInventory>()
                        .setSql("count = count + " + count)
                        .eq(PlayerInventory::getUserPid, pid)
                        .eq(PlayerInventory::getItemId, itemId));
            }
        }
    }

    private void clearZeroRow(String pid, String itemId) {
        invMapper.delete(new LambdaQueryWrapper<PlayerInventory>()
                .eq(PlayerInventory::getUserPid, pid)
                .eq(PlayerInventory::getItemId, itemId)
                .le(PlayerInventory::getCount, 0));
    }
}
