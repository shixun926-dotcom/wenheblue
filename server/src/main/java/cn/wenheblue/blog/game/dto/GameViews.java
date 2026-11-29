package cn.wenheblue.blog.game.dto;

import cn.wenheblue.blog.game.service.GameCatalog;

import java.time.LocalDateTime;
import java.util.List;

/** 共享农场对外视图对象。时间为 ISO-8601 字符串，由前端按服务器时间推算生长进度。 */
public final class GameViews {

    public record UserView(String pid, String name, String username, boolean guest,
                           int coins, int xp, int level, int landCount) {
    }

    public record AuthResult(String token, UserView user) {
    }

    public record CropView(String cropId, String name, String emoji,
                           String plantedAt, String matureAt,
                           long plantedMs, long matureMs, boolean ripe) {
    }

    public record PlotView(String plotNo, int x, int y, String zone,
                           String ownerPid, String ownerName, String status,
                           int landLevel, CropView crop) {
    }

    public record MessageView(long id, String plotNo, String type,
                              String authorPid, String authorName,
                              String content, int likes, LocalDateTime createdAt, long ts) {
    }

    public record ItemView(String itemId, String name, String emoji,
                           String kind, int count, int buyPrice, int sellPrice) {
    }

    public record LandDetail(PlotView plot, MessageView notice, List<MessageView> messages) {
    }

    public record MyState(UserView user, List<ItemView> inventory, List<PlotView> myPlots) {
    }

    public record CatalogView(List<GameCatalog.CropDef> crops) {
    }

    public record WorldView(int size, int plazaMin, int plazaMax, List<PlotView> plots) {
    }

    private GameViews() {
    }
}
