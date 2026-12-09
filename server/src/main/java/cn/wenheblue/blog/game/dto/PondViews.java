package cn.wenheblue.blog.game.dto;

import java.util.List;

/** 墨池对外视图：只暴露渲染与计账需要的字段，游动状态由客户端保留。 */
public final class PondViews {

    /** 一尾鱼。mine 表示当前 pid 是否为其主人。 */
    public record FishView(String id, String species, String name,
                           String ownerPid, String ownerName,
                           int growth, int eats, boolean mine) {
    }

    /** 全池共用的账本：pid 固定为 pond，任何人看到的数目都一样。 */
    public record MeView(String pid, String name, int coins, int food,
                         int namedCount, int soldCount, int earned) {
    }

    /** 还漂在水里的一粒鱼食，位置为池内归一化坐标。 */
    public record PelletView(String id, double u, double v, long ageMs) {
    }

    /** 一次成功的喂食，供客户端播放"+7"浮字。 */
    public record Meal(String fishId, int gain) {
    }

    public record PondState(long revision, long serverMs, int maxFish,
                            List<FishView> fishes, MeView me, List<Meal> meals,
                            List<PelletView> pellets) {
    }

    private PondViews() {
    }
}
