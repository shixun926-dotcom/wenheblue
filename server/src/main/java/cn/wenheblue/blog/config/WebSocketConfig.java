package cn.wenheblue.blog.config;

import cn.wenheblue.blog.game.InkPondWebSocketHandler;
import cn.wenheblue.blog.game.QiDuelWebSocketHandler;
import cn.wenheblue.blog.game.YardDuelWebSocketHandler;
import cn.wenheblue.blog.ws.CommentWebSocketHandler;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

/**
 * WebSocket 配置：《气决》《院子对局》与《墨池》三个游戏端点，以及留言实时通道。
 */
@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final QiDuelWebSocketHandler qiDuelHandler;
    private final YardDuelWebSocketHandler yardDuelHandler;
    private final CommentWebSocketHandler commentHandler;
    private final InkPondWebSocketHandler inkPondHandler;
    private final BlogProperties properties;

    public WebSocketConfig(QiDuelWebSocketHandler qiDuelHandler,
                           YardDuelWebSocketHandler yardDuelHandler,
                           CommentWebSocketHandler commentHandler,
                           InkPondWebSocketHandler inkPondHandler,
                           BlogProperties properties) {
        this.qiDuelHandler = qiDuelHandler;
        this.yardDuelHandler = yardDuelHandler;
        this.commentHandler = commentHandler;
        this.inkPondHandler = inkPondHandler;
        this.properties = properties;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(qiDuelHandler, "/ws/qiduel").setAllowedOriginPatterns("*");
        registry.addHandler(yardDuelHandler, "/ws/yardduel").setAllowedOriginPatterns("*");
        registry.addHandler(inkPondHandler, "/ws/pond").setAllowedOriginPatterns("*");

        // 留言通道按配置限制来源，避免任意站点订阅全站留言事件
        String[] origins = properties.getWebSocket().getAllowedOrigins().toArray(String[]::new);
        registry.addHandler(commentHandler, "/ws/comments").setAllowedOriginPatterns(origins);
    }
}
