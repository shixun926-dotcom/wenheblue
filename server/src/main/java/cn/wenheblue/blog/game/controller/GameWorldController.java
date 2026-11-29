package cn.wenheblue.blog.game.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.game.dto.GameViews;
import cn.wenheblue.blog.game.service.GameSocialService;
import cn.wenheblue.blog.game.service.GameWorldService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** 世界与土地：视口地图、地块详情、认领、放弃、告示牌留言。 */
@RestController
@RequestMapping("/api/game")
public class GameWorldController {

    private final GameWorldService worldService;
    private final GameSocialService socialService;

    public GameWorldController(GameWorldService worldService, GameSocialService socialService) {
        this.worldService = worldService;
        this.socialService = socialService;
    }

    public record ClaimRequest(String token) {
    }

    public record AbandonRequest(String token) {
    }

    public record MessageRequest(String token, String content) {
    }

    public record NoticeRequest(String token, String content) {
    }

    @GetMapping("/world")
    public ApiResponse<GameViews.WorldView> world(
            @RequestParam(defaultValue = "0") int x0,
            @RequestParam(defaultValue = "0") int y0,
            @RequestParam(defaultValue = "39") int x1,
            @RequestParam(defaultValue = "39") int y1) {
        return ApiResponse.ok(worldService.viewport(x0, y0, x1, y1));
    }

    @GetMapping("/land/{plotNo}")
    public ApiResponse<GameViews.LandDetail> land(@PathVariable String plotNo) {
        var world = worldService.viewport(coordOf(plotNo, true), coordOf(plotNo, false),
                coordOf(plotNo, true), coordOf(plotNo, false));
        GameViews.PlotView plot = world.plots().stream().findFirst()
                .orElseThrow(() -> new IllegalArgumentException("没有这块地"));
        List<GameViews.MessageView> messages = socialService.messages(plotNo);
        GameViews.MessageView notice = messages.stream()
                .filter(m -> "notice".equals(m.type())).findFirst().orElse(null);
        return ApiResponse.ok(new GameViews.LandDetail(plot, notice, messages));
    }

    @PostMapping("/land/{plotNo}/claim")
    public ApiResponse<GameViews.PlotView> claim(@PathVariable String plotNo,
                                                 @RequestBody ClaimRequest request) {
        return ApiResponse.ok(worldService.claim(request.token(), plotNo));
    }

    @PostMapping("/land/{plotNo}/abandon")
    public ApiResponse<GameViews.PlotView> abandon(@PathVariable String plotNo,
                                                   @RequestBody AbandonRequest request) {
        return ApiResponse.ok(worldService.abandon(request.token(), plotNo));
    }

    @GetMapping("/land/{plotNo}/messages")
    public ApiResponse<List<GameViews.MessageView>> messages(@PathVariable String plotNo) {
        return ApiResponse.ok(socialService.messages(plotNo));
    }

    @PostMapping("/land/{plotNo}/messages")
    public ApiResponse<GameViews.MessageView> postMessage(@PathVariable String plotNo,
                                                          @RequestBody MessageRequest request) {
        return ApiResponse.ok(socialService.post(request.token(), plotNo, request.content()));
    }

    @PostMapping("/land/{plotNo}/notice")
    public ApiResponse<GameViews.MessageView> postNotice(@PathVariable String plotNo,
                                                         @RequestBody NoticeRequest request) {
        return ApiResponse.ok(socialService.postNotice(request.token(), plotNo, request.content()));
    }

    @GetMapping("/world-board")
    public ApiResponse<List<GameViews.MessageView>> worldBoard() {
        return ApiResponse.ok(socialService.messages(GameSocialService.WORLD_BOARD));
    }

    @PostMapping("/world-board")
    public ApiResponse<GameViews.MessageView> postWorld(@RequestBody MessageRequest request) {
        return ApiResponse.ok(socialService.postWorld(request.token(), request.content()));
    }

    @PostMapping("/messages/{id}/like")
    public ApiResponse<Map<String, Integer>> like(@PathVariable long id) {
        return ApiResponse.ok(Map.of("likes", socialService.like(id)));
    }

    @DeleteMapping("/messages/{id}")
    public ApiResponse<Void> deleteMessage(@PathVariable long id, @RequestParam String token) {
        socialService.delete(token, id);
        return ApiResponse.ok(null);
    }

    /** 由 plotNo（F + 序号）反推坐标：序号 = y*100 + x + 1 */
    private int coordOf(String plotNo, boolean xAxis) {
        String digits = plotNo.replaceAll("[^0-9]", "");
        if (digits.isBlank()) {
            throw new IllegalArgumentException("地块编号不对");
        }
        int seq = Integer.parseInt(digits) - 1;
        int x = seq % 100;
        int y = seq / 100;
        return xAxis ? x : y;
    }
}
