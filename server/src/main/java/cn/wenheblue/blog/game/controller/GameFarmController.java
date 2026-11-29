package cn.wenheblue.blog.game.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.game.dto.GameViews;
import cn.wenheblue.blog.game.service.GameCatalog;
import cn.wenheblue.blog.game.service.GameFarmService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** 农场经营：播种、收获、商店买卖、仓库、个人状态。 */
@RestController
@RequestMapping("/api/game")
public class GameFarmController {

    private final GameFarmService farmService;

    public GameFarmController(GameFarmService farmService) {
        this.farmService = farmService;
    }

    public record SowRequest(String token, String cropId) {
    }

    public record HarvestRequest(String token) {
    }

    public record TradeRequest(String token, String itemId, int count) {
    }

    @GetMapping("/catalog")
    public ApiResponse<GameViews.CatalogView> catalog() {
        return ApiResponse.ok(new GameViews.CatalogView(List.copyOf(GameCatalog.crops().values())));
    }

    @GetMapping("/me/state")
    public ApiResponse<GameViews.MyState> myState(@RequestParam String token) {
        return ApiResponse.ok(farmService.myState(token));
    }

    @PostMapping("/land/{plotNo}/plant")
    public ApiResponse<GameViews.PlotView> plant(@PathVariable String plotNo,
                                                 @RequestBody SowRequest request) {
        return ApiResponse.ok(farmService.sow(request.token(), plotNo, request.cropId()));
    }

    @PostMapping("/land/{plotNo}/harvest")
    public ApiResponse<GameViews.PlotView> harvest(@PathVariable String plotNo,
                                                   @RequestBody HarvestRequest request) {
        return ApiResponse.ok(farmService.harvest(request.token(), plotNo));
    }

    @PostMapping("/shop/buy")
    public ApiResponse<List<GameViews.ItemView>> buy(@RequestBody TradeRequest request) {
        return ApiResponse.ok(farmService.buy(request.token(), request.itemId(), request.count()));
    }

    @PostMapping("/shop/sell")
    public ApiResponse<List<GameViews.ItemView>> sell(@RequestBody TradeRequest request) {
        return ApiResponse.ok(farmService.sell(request.token(), request.itemId(), request.count()));
    }
}
