package cn.wenheblue.blog.config;

import cn.wenheblue.blog.game.QiDuelWebSocketHandler;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

/**
 * WebSocket 配置：注册《气决》游戏端点。
 */
@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final QiDuelWebSocketHandler qiDuelHandler;

    public WebSocketConfig(QiDuelWebSocketHandler qiDuelHandler) {
        this.qiDuelHandler = qiDuelHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(qiDuelHandler, "/ws/qiduel").setAllowedOriginPatterns("*");
    }
}
