package cn.wenheblue.blog.ws;

import cn.wenheblue.blog.config.BlogProperties;
import cn.wenheblue.blog.dto.CommentView;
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
 * 留言实时通道：客户端订阅 pageKey + lang，服务端在留言写入或可见性变更后广播。
 *
 * 协议（JSON 文本帧）：
 *   客户端 → 服务端：subscribe / unsubscribe / ping
 *   服务端 → 客户端：connected / subscribed / unsubscribed / pong / ping
 *                    comment_added / comment_removed / error
 *
 * 所有发送失败都会移除对应会话并记录 session id，避免单个慢客户端拖慢广播。
 */
@Component
public class CommentWebSocketHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(CommentWebSocketHandler.class);
    private static final int MAX_FRAME_CHARS = 4096;

    private static final int ERR_BAD_FORMAT = 4001;
    private static final int ERR_UNKNOWN_TYPE = 4002;
    private static final int ERR_BAD_SUBSCRIPTION = 4003;
    private static final int ERR_TOO_MANY_SUBSCRIPTIONS = 4004;
    private static final int ERR_FRAME_TOO_LARGE = 4005;
    private static final int ERR_INTERNAL = 5001;

    private final ObjectMapper mapper;
    private final Map<WebSocketSession, SessionState> sessions = new ConcurrentHashMap<>();
    private final ScheduledExecutorService heartbeat;
    private final long heartbeatIntervalMs;
    private final long heartbeatTimeoutMs;
    private final int maxSubscriptions;

    public CommentWebSocketHandler(BlogProperties properties, ObjectMapper mapper) {
        // 复用 Spring 的 ObjectMapper，避免自建实例缺少 Java 8 时间模块
        this.mapper = mapper;
        BlogProperties.WebSocketProps cfg = properties.getWebSocket();
        this.heartbeatIntervalMs = cfg.getHeartbeatIntervalMs();
        this.heartbeatTimeoutMs = cfg.getHeartbeatTimeoutMs();
        this.maxSubscriptions = cfg.getMaxSubscriptions();
        this.heartbeat = Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "comment-ws-heartbeat");
            t.setDaemon(true);
            return t;
        });
        this.heartbeat.scheduleAtFixedRate(this::checkHeartbeat,
                heartbeatIntervalMs, heartbeatIntervalMs, TimeUnit.MILLISECONDS);
    }

    /* ---------- 连接生命周期 ---------- */

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.put(session, new SessionState(System.currentTimeMillis()));
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", "connected");
        frame.put("heartbeatIntervalMs", heartbeatIntervalMs);
        frame.put("serverTime", Instant.now().toString());
        send(session, frame);
        log.info("comment ws connect session={} total={}", session.getId(), sessions.size());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        SessionState removed = sessions.remove(session);
        log.info("comment ws close session={} status={} subscriptions={}",
                session.getId(), status.getCode(), removed == null ? 0 : removed.subscriptions.size());
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) {
        sessions.remove(session);
        log.warn("comment ws transport error session={} message={}",
                session.getId(), exception.getMessage());
        try {
            if (session.isOpen()) {
                session.close(CloseStatus.SERVER_ERROR);
            }
        } catch (IOException ignored) {
            log.debug("comment ws close after transport error failed session={}", session.getId());
        }
    }

    /* ---------- 消息入口 ---------- */

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        String payload = message.getPayload();
        if (payload.length() > MAX_FRAME_CHARS) {
            sendError(session, ERR_FRAME_TOO_LARGE, "消息过长", null);
            return;
        }

        Map<String, Object> msg;
        try {
            msg = mapper.readValue(payload, new TypeReference<>() { });
        } catch (Exception e) {
            log.warn("comment ws bad json session={} error={}", session.getId(), e.getMessage());
            sendError(session, ERR_BAD_FORMAT, "消息格式错误", null);
            return;
        }

        String type = msg.get("type") == null ? "" : String.valueOf(msg.get("type"));
        String requestId = msg.get("requestId") == null ? null : String.valueOf(msg.get("requestId"));
        SessionState state = sessions.get(session);
        if (state == null) {
            sendError(session, ERR_INTERNAL, "会话状态缺失，请重新连接", requestId);
            return;
        }

        try {
            switch (type) {
                case "subscribe" -> subscribe(session, state, msg, requestId);
                case "unsubscribe" -> unsubscribe(session, state, msg, requestId);
                case "ping" -> {
                    state.lastPongAt = System.currentTimeMillis();
                    Map<String, Object> frame = new LinkedHashMap<>();
                    frame.put("type", "pong");
                    frame.put("ts", msg.get("ts"));
                    putRequestId(frame, requestId);
                    send(session, frame);
                }
                case "pong" -> state.lastPongAt = System.currentTimeMillis();
                default -> sendError(session, ERR_UNKNOWN_TYPE, "未知指令：" + type, requestId);
            }
        } catch (Exception e) {
            log.warn("comment ws handle error session={} type={} error={}",
                    session.getId(), type, e.getMessage());
            sendError(session, ERR_INTERNAL, "服务器内部错误", requestId);
        }
    }

    private void subscribe(WebSocketSession session, SessionState state,
                           Map<String, Object> msg, String requestId) {
        String pageKey = clean(msg.get("pageKey"), 120);
        String lang = clean(msg.get("lang"), 8);
        if ("en".equals(lang)) {
            lang = "en";
        } else {
            lang = "zh";
        }
        if (pageKey == null) {
            sendError(session, ERR_BAD_SUBSCRIPTION, "pageKey 不合法", requestId);
            return;
        }
        String key = key(pageKey, lang);
        if (!state.subscriptions.contains(key) && state.subscriptions.size() >= maxSubscriptions) {
            sendError(session, ERR_TOO_MANY_SUBSCRIPTIONS, "订阅数量已达上限", requestId);
            return;
        }
        state.subscriptions.add(key);
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", "subscribed");
        frame.put("pageKey", pageKey);
        frame.put("lang", lang);
        putRequestId(frame, requestId);
        send(session, frame);
        log.info("comment ws subscribe session={} key={} total={}",
                session.getId(), key, state.subscriptions.size());
    }

    private void unsubscribe(WebSocketSession session, SessionState state,
                             Map<String, Object> msg, String requestId) {
        String pageKey = clean(msg.get("pageKey"), 120);
        String lang = "en".equals(clean(msg.get("lang"), 8)) ? "en" : "zh";
        String key = pageKey == null ? "" : key(pageKey, lang);
        state.subscriptions.remove(key);
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", "unsubscribed");
        frame.put("key", key);
        putRequestId(frame, requestId);
        send(session, frame);
    }

    /* ---------- 领域事件 → 广播 ---------- */

    @EventListener
    public void onCommentCreated(CommentCreatedEvent event) {
        CommentView view = event.comment();
        if (view == null) {
            return;
        }
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", "comment_added");
        frame.put("seq", view.getId());
        frame.put("comment", view);
        broadcast(view.getPageKey(), view.getLang(), frame, "created:" + view.getId());
    }

    @EventListener
    public void onCommentVisibilityChanged(CommentVisibilityChangedEvent event) {
        CommentView view = event.comment();
        if (view == null) {
            return;
        }
        boolean visible = "approved".equals(event.status());
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", visible ? "comment_added" : "comment_removed");
        frame.put("seq", view.getId());
        frame.put("id", view.getId());
        frame.put("pageKey", view.getPageKey());
        frame.put("lang", view.getLang());
        if (visible) {
            frame.put("comment", view);
        }
        broadcast(view.getPageKey(), view.getLang(), frame, "visibility:" + view.getId() + ":" + event.status());
    }

    private void broadcast(String pageKey, String lang, Map<String, Object> frame, String trace) {
        String key = key(pageKey, lang);
        String json;
        try {
            json = mapper.writeValueAsString(frame);
        } catch (Exception e) {
            log.error("comment ws serialize failed trace={} error={}", trace, e.getMessage());
            return;
        }
        int delivered = 0;
        for (Map.Entry<WebSocketSession, SessionState> entry : sessions.entrySet()) {
            WebSocketSession session = entry.getKey();
            if (!entry.getValue().subscriptions.contains(key)) {
                continue;
            }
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
                    log.warn("comment ws broadcast failed session={} trace={} error={}",
                            session.getId(), trace, e.getMessage());
                }
            }
        }
        log.info("comment ws broadcast trace={} key={} delivered={}", trace, key, delivered);
    }

    /* ---------- 心跳 ---------- */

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
                log.info("comment ws heartbeat timeout session={}", session.getId());
                sessions.remove(session);
                try {
                    session.close(CloseStatus.SERVER_ERROR);
                } catch (IOException e) {
                    log.debug("comment ws timeout close failed session={} error={}", session.getId(), e.getMessage());
                }
                continue;
            }
            send(session, Map.of("type", "ping", "ts", now));
        }
    }

    /* ---------- 工具 ---------- */

    private void send(WebSocketSession session, Map<String, Object> payload) {
        if (!session.isOpen()) {
            return;
        }
        synchronized (session) {
            try {
                session.sendMessage(new TextMessage(mapper.writeValueAsString(payload)));
            } catch (Exception e) {
                sessions.remove(session);
                log.warn("comment ws send failed session={} error={}", session.getId(), e.getMessage());
            }
        }
    }

    private void sendError(WebSocketSession session, int code, String message, String requestId) {
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", "error");
        frame.put("code", code);
        frame.put("message", message);
        putRequestId(frame, requestId);
        send(session, frame);
    }

    private static void putRequestId(Map<String, Object> frame, String requestId) {
        if (requestId != null) {
            frame.put("requestId", requestId);
        }
    }

    private static String clean(Object raw, int maxLength) {
        if (raw == null) {
            return null;
        }
        String value = String.valueOf(raw).trim();
        if (value.isEmpty() || value.length() > maxLength) {
            return null;
        }
        return value;
    }

    private static String key(String pageKey, String lang) {
        return pageKey + "|" + lang;
    }

    @PreDestroy
    public void shutdown() {
        heartbeat.shutdownNow();
    }

    private static final class SessionState {
        private final Set<String> subscriptions = ConcurrentHashMap.newKeySet();
        private volatile long lastPongAt;

        private SessionState(long lastPongAt) {
            this.lastPongAt = lastPongAt;
        }
    }
}
