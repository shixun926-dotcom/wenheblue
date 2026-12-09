package cn.wenheblue.blog.game.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.game.InkPondService;
import cn.wenheblue.blog.game.InkPondWebSocketHandler;
import cn.wenheblue.blog.game.dto.PondViews;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** 墨池：读池、撒食、题名、卖鱼、买鱼、买食、放生。写操作成功后立即向所有连接广播。 */
@RestController
@RequestMapping("/api/game/pond")
public class InkPondController {

    private final InkPondService pond;
    private final InkPondWebSocketHandler channel;

    public InkPondController(InkPondService pond, InkPondWebSocketHandler channel) {
        this.pond = pond;
        this.channel = channel;
    }

    public record PidRequest(String pid) {
    }

    /** pellets 为 0 或负数时按一把五粒处理；spots 为每粒在池内的归一化落点 [u, v]。 */
    public record ScatterRequest(String pid, Integer pellets, List<double[]> spots) {
    }

    /** 鱼吃到一粒食时上报：删掉这粒、把成长记给这条鱼。 */
    public record EatRequest(String pid, String fishId, String pelletId) {
    }

    public record FishRequest(String pid, String fishId) {
    }

    public record NameRequest(String pid, String fishId, String name) {
    }

    public record BuyRequest(String pid, String speciesId) {
    }

    @GetMapping
    public ApiResponse<PondViews.PondState> state(@RequestParam String pid) {
        return ApiResponse.ok(pond.state(pid));
    }

    @PostMapping("/scatter")
    public ApiResponse<PondViews.PondState> scatter(@RequestBody ScatterRequest request) {
        int pellets = request.pellets() == null ? 0 : request.pellets();
        return done(pond.scatter(request.pid(), pellets, request.spots()));
    }

    @PostMapping("/eat")
    public ApiResponse<PondViews.PondState> eat(@RequestBody EatRequest request) {
        return done(pond.eat(request.pid(), request.fishId(), request.pelletId()));
    }

    @PostMapping("/name")
    public ApiResponse<PondViews.PondState> name(@RequestBody NameRequest request) {
        return done(pond.name(request.pid(), request.fishId(), request.name()));
    }

    @PostMapping("/rename")
    public ApiResponse<PondViews.PondState> rename(@RequestBody NameRequest request) {
        return done(pond.rename(request.pid(), request.fishId(), request.name()));
    }

    @PostMapping("/sell")
    public ApiResponse<PondViews.PondState> sell(@RequestBody FishRequest request) {
        return done(pond.sell(request.pid(), request.fishId()));
    }

    @PostMapping("/release")
    public ApiResponse<PondViews.PondState> release(@RequestBody FishRequest request) {
        return done(pond.release(request.pid(), request.fishId()));
    }

    @PostMapping("/buy")
    public ApiResponse<PondViews.PondState> buy(@RequestBody BuyRequest request) {
        return done(pond.buy(request.pid(), request.speciesId()));
    }

    @PostMapping("/food")
    public ApiResponse<PondViews.PondState> food(@RequestBody PidRequest request) {
        return done(pond.buyFood(request.pid()));
    }

    private ApiResponse<PondViews.PondState> done(PondViews.PondState state) {
        channel.broadcast();
        return ApiResponse.ok(state);
    }
}
