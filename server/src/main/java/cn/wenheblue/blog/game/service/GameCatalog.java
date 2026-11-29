package cn.wenheblue.blog.game.service;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * 共享农场一期物品与作物配置（服务端唯一数据源）。
 * 物品 ID 约定：seed_xxx 为种子（可购买），crop_xxx 为收获物（可出售）。
 */
public final class GameCatalog {

    public record CropDef(String id, String name, String emoji,
                          int seedPrice, int growMinutes, int yieldCount,
                          int sellPrice, int xp) {
        public String seedItemId() { return "seed_" + id; }
        public String cropItemId() { return "crop_" + id; }
    }

    public record ItemDef(String itemId, String name, String emoji,
                          String kind, int buyPrice, int sellPrice) {
    }

    /** 认领规则：首块地免费，之后每块 200 金币；上限 5 块 */
    public static final int EXTRA_LAND_COST = 200;
    public static final int MAX_LANDS = 5;
    /** 世界规模：100 x 100 */
    public static final int WORLD_SIZE = 100;
    /** 公共中心（广场）半宽：坐标 45..54，共 10x10，不可认领 */
    public static final int PLAZA_MIN = 45;
    public static final int PLAZA_MAX = 54;
    /** 每块地留言上限 */
    public static final int MAX_MESSAGES_PER_LAND = 100;

    private static final Map<String, CropDef> CROPS = new LinkedHashMap<>();

    static {
        CROPS.put("wheat", new CropDef("wheat", "小麦", "\uD83C\uDF3E", 5, 10, 3, 3, 6));
        CROPS.put("carrot", new CropDef("carrot", "胡萝卜", "\uD83E\uDD55", 8, 20, 3, 4, 10));
        CROPS.put("potato", new CropDef("potato", "土豆", "\uD83E\uDD5F", 12, 30, 3, 5, 14));
        CROPS.put("corn", new CropDef("corn", "玉米", "\uD83C\uDF3D", 20, 60, 4, 7, 24));
        CROPS.put("tomato", new CropDef("tomato", "番茄", "\uD83C\uDF45", 30, 120, 4, 10, 40));
        CROPS.put("strawberry", new CropDef("strawberry", "草莓", "\uD83C\uDF53", 50, 240, 5, 15, 70));
    }

    private static final Map<String, ItemDef> ITEMS = new LinkedHashMap<>();

    static {
        for (CropDef c : CROPS.values()) {
            ITEMS.put(c.seedItemId(), new ItemDef(c.seedItemId(), c.name() + "种子", "\uD83C\uDF31", "seed", c.seedPrice(), 0));
            ITEMS.put(c.cropItemId(), new ItemDef(c.cropItemId(), c.name(), c.emoji(), "crop", 0, c.sellPrice()));
        }
    }

    public static CropDef crop(String cropId) {
        return CROPS.get(cropId);
    }

    public static ItemDef item(String itemId) {
        return ITEMS.get(itemId);
    }

    public static Map<String, CropDef> crops() {
        return CROPS;
    }

    public static Map<String, ItemDef> items() {
        return ITEMS;
    }

    public static boolean isSeed(String itemId) {
        ItemDef def = ITEMS.get(itemId);
        return def != null && "seed".equals(def.kind());
    }

    public static boolean isSellable(String itemId) {
        ItemDef def = ITEMS.get(itemId);
        return def != null && def.sellPrice() > 0;
    }

    private GameCatalog() {
    }
}
