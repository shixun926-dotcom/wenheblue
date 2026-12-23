package cn.wenheblue.blog.ws;

import cn.wenheblue.blog.chat.ChatService;
import cn.wenheblue.blog.chat.event.ChatMessageCreatedEvent;
import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.service.SiteAuthService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * 内部聊天 WebSocket 通道。
 *
 * 连接：/ws/chat?ticket=<一次性票据>
 * 服务端 → 客户端：connected / ping / pong / message / error
 * 客户端 → 服务端：ping / pong
 *
 * 票据在握手时消费，长期登录 token 不进入 URL；原生 App 不发送 Origin 头时由 Spring 直接放行，
 * 浏览器来源仍受 WebSocketConfig 的白名单约束。
 */
@Component
public class ChatWebSocketHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(ChatWebSocketHandler.class);
    private static final int MAX_FRAME_CHARS = 8192;

    private final ObjectMapper mapper;
    private final ChatService chat;
    private final long heartbeatIntervalMs;
    private final long heartbeatTimeoutMs;
    private final Map<WebSocketSession, SessionState> sessions = new ConcurrentHashMap<>();
    private final ScheduledExecutorService heartbeat;

    public ChatWebSocketHandler(ObjectMapper mapper, ChatService chat, BlogProperties properties) {
        this.mapper = mapper;
        this.chat = chat;
        this.heartbeatIntervalMs = properties.getWebSocket().getHeartbeatIntervalMs();
        this.heartbeatTimeoutMs = properties.getWebSocket().getHeartbeatTimeoutMs();
        this.heartbeat = Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "chat-ws-heartbeat");
            t.setDaemon(true);
            return t;
        });
        this.heartbeat.scheduleAtFixedRate(this::checkHeartbeat,
                heartbeatIntervalMs, heartbeatIntervalMs, TimeUnit.MILLISECONDS);
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        String ticket = session.getUri() == null ? null
                : UriComponentsBuilder.fromUri(session.getUri()).build().getQueryParams().getFirst("ticket");
        SiteAuthService.AuthUser user;
        try {
            user = chat.consumeTicket(ticket);
        } catch (Exception e) {
            user = null;
        }
        if (user == null) {
            log.warn("chat ws reject session={} reason=invalid ticket", session.getId());
            closeQuietly(session, CloseStatus.POLICY_VIOLATION);
            return;
        }
        sessions.put(session, new SessionState(user.pid(), System.currentTimeMillis()));
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", "connected");
        frame.put("userPid", user.pid());
        frame.put("heartbeatIntervalMs", heartbeatIntervalMs);
        frame.put("serverTime", Instant.now().toString());
        send(session, frame);
        log.info("chat ws connect session={} pid={} total={}", session.getId(), user.pid(), sessions.size());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        SessionState removed = sessions.remove(session);
        log.info("chat ws close session={} status={} pid={}", session.getId(), status.getCode(),
                removed == null ? "-" : removed.userPid);
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) {
        sessions.remove(session);
        log.warn("chat ws transport error session={} message={}", session.getId(), exception.getMessage());
        closeQuietly(session, CloseStatus.SERVER_ERROR);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        String payload = message.getPayload();
        SessionState state = sessions.get(session);
        if (state == null) {
            closeQuietly(session, CloseStatus.POLICY_VIOLATION);
            return;
        }
        if (payload.length() > MAX_FRAME_CHARS) {
            sendError(session, "消息帧过大");
            return;
        }
        Map<String, Object> msg;
        try {
            msg = mapper.readValue(payload, new TypeReference<>() { });
        } catch (Exception e) {
            sendError(session, "消息格式错误");
            return;
        }
        String type = msg.get("type") == null ? "" : String.valueOf(msg.get("type"));
        switch (type) {
            case "ping" -> {
                state.lastPongAt = System.currentTimeMillis();
                Map<String, Object> frame = new LinkedHashMap<>();
                frame.put("type", "pong");
                frame.put("ts", msg.get("ts"));
                send(session, frame);
            }
            case "pong" -> state.lastPongAt = System.currentTimeMillis();
            default -> sendError(session, "未知指令：" + type);
        }
    }

    @EventListener
    public void onMessageCreated(ChatMessageCreatedEvent event) {
        ChatViewsHolder holder = new ChatViewsHolder(event.message());
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", "message");
        frame.put("message", holder.payload);
        broadcast(event.memberPids(), frame);
    }

    /** 不直接引用 DTO record 类型，避免 handler 与 DTO 强耦合时 Jackson 序列化歧义。 */
    private static final class ChatViewsHolder {
        private final Object payload;
        private ChatViewsHolder(Object payload) { this.payload = payload; }
    }

    private void broadcast(Set<String> memberPids, Map<String, Object> frame) {
        String json;
        try {
            json = mapper.writeValueAsString(frame);
        } catch (Exception e) {
            log.error("chat ws serialize failed error={}", e.getMessage());
            return;
        }
        int delivered = 0;
        for (Map.Entry<WebSocketSession, SessionState> entry : sessions.entrySet()) {
            WebSocketSession session = entry.getKey();
            if (!memberPids.contains(entry.getValue().userPid)) continue;
            if (!session.isOpen()) {
                sessions.remove(session);
                continue;
            }
            synchronized (session) {
                try {
                    session.sendMessage(new TextMessage(json));
                    delivered++;
                } catch (IOException e) {
                    sessions.remove(session);
                    log.warn("chat ws broadcast failed session={} error={}", session.getId(), e.getMessage());
                }
            }
        }
        log.info("chat ws broadcast delivered={} members={}", delivered, memberPids.size());
    }

    private void checkHeartbeat() {
        long now = System.currentTimeMillis();
        for (Map.Entry<WebSocketSession, SessionState> entry : sessions.entrySet()) {
            WebSocketSession session = entry.getKey();
            SessionState state = entry.getValue();
            if (!session.isOpen()) {
                sessions.remove(session);
                continue;
            }
            if (now - state.lastPongAt > heartbeatTimeoutMs) {
                sessions.remove(session);
                closeQuietly(session, CloseStatus.SERVER_ERROR);
                continue;
            }
            send(session, Map.of("type", "ping", "ts", now));
        }
    }

    private void send(WebSocketSession session, Map<String, Object> payload) {
        if (!session.isOpen()) return;
        synchronized (session) {
            try {
                session.sendMessage(new TextMessage(mapper.writeValueAsString(payload)));
            } catch (Exception e) {
                sessions.remove(session);
                log.warn("chat ws send failed session={} error={}", session.getId(), e.getMessage());
            }
        }
    }

    private void sendError(WebSocketSession session, String message) {
        send(session, Map.of("type", "error", "message", message));
    }

    private void closeQuietly(WebSocketSession session, CloseStatus status) {
        try {
            if (session.isOpen()) session.close(status);
        } catch (IOException ignored) {
            log.debug("chat ws close failed session={}", session.getId());
        }
    }

    @PreDestroy
    public void shutdown() {
        heartbeat.shutdownNow();
    }

    private static final class SessionState {
        private final String userPid;
        private volatile long lastPongAt;

        private SessionState(String userPid, long lastPongAt) {
            this.userPid = userPid;
            this.lastPongAt = lastPongAt;
        }
    }
}
