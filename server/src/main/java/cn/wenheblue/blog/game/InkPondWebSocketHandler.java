package cn.wenheblue.blog.game;

import cn.wenheblue.blog.game.dto.PondViews;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.net.URI;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * 墨池实时通道：谁喂了鱼、谁题了名、谁买走一尾，其他窗口立刻看到。
 *
 * 协议
 *   客户端 → 服务端：{"type":"ping"}
 *   服务端 → 客户端：{"type":"pond", state:{...}}  每次变更按各自的 pid 各推一份
 *                    {"type":"pong"} / {"type":"error", message:"..."}
 *
 * 连接地址带 ?pid=xxx，服务端据此返回该玩家的账本；广播时逐个发送，避免混账。
 */
@Component
public class InkPondWebSocketHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(InkPondWebSocketHandler.class);
    public static final String PID_KEY = "pondPid";

    private final InkPondService pond;
    private final ObjectMapper mapper;
    private final Set<WebSocketSession> sessions = ConcurrentHashMap.newKeySet();
    private final ScheduledExecutorService keepalive;

    public InkPondWebSocketHandler(InkPondService pond, ObjectMapper mapper) {
        this.pond = pond;
        this.mapper = mapper;
        this.keepalive = Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "pond-ws-keepalive");
            t.setDaemon(true);
            return t;
        });
        // 代理与移动网络会掐掉长时间无数据的连接，定时发一帧帧轻量状态即可保活
        this.keepalive.scheduleAtFixedRate(this::tick, 30, 30, TimeUnit.SECONDS);
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        String pid = pidOf(session);
        session.getAttributes().put(PID_KEY, pid);
        sessions.add(session);
        pushOne(session, pid);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.remove(session);
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) {
        sessions.remove(session);
        log.warn("pond ws 传输异常，移除会话 {}", session.getId());
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        String pid = (String) session.getAttributes().get(PID_KEY);
        String text = message.getPayload();
        if (text == null) return;
        if (text.contains("\"ping\"")) {
            send(session, Map.of("type", "pong", "ts", System.currentTimeMillis()));
            return;
        }
        // 客户端只读，不接受写入指令：所有变更走 HTTP，避免绕过校验
        if (text.contains("\"refresh\"")) {
            pushOne(session, pid);
        }
    }

    /** 变更后广播：每个连接按自己的 pid 各取一份完整状态。 */
    public void broadcast() {
        long rev = pond.revision();
        for (WebSocketSession session : sessions) {
            if (!session.isOpen()) {
                sessions.remove(session);
                continue;
            }
            try {
                pushOne(session, (String) session.getAttributes().get(PID_KEY), rev);
            } catch (RuntimeException e) {
                sessions.remove(session);
                log.warn("pond ws 广播失败，移除会话 {}", session.getId());
            }
        }
    }

    private void pushOne(WebSocketSession session, String pid) {
        pushOne(session, pid, pond.revision());
    }

    private void pushOne(WebSocketSession session, String pid, long rev) {
        if (pid == null || pid.isBlank()) return;
        PondViews.PondState state;
        try {
            state = pond.state(pid);
        } catch (RuntimeException e) {
            sendError(session, e.getMessage());
            return;
        }
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", "pond");
        frame.put("revision", Math.max(rev, state.revision()));
        frame.put("state", state);
        send(session, frame);
    }

    private void tick() {
        for (WebSocketSession session : sessions) {
            if (!session.isOpen()) {
                sessions.remove(session);
                continue;
            }
            send(session, Map.of("type", "tick", "ts", System.currentTimeMillis()));
        }
    }

    private void send(WebSocketSession session, Map<String, Object> payload) {
        if (session == null || !session.isOpen()) return;
        try {
            String json = mapper.writeValueAsString(payload);
            synchronized (session) {
                session.sendMessage(new TextMessage(json));
            }
        } catch (IOException | IllegalStateException e) {
            sessions.remove(session);
            log.debug("pond ws 发送失败 {}", session.getId());
        }
    }

    private void sendError(WebSocketSession session, String message) {
        Map<String, Object> frame = new LinkedHashMap<>();
        frame.put("type", "error");
        frame.put("message", message == null ? "池子出了点岔子" : message);
        send(session, frame);
    }

    private static String pidOf(WebSocketSession session) {
        URI uri = session.getUri();
        if (uri == null || uri.getQuery() == null) return null;
        for (String pair : uri.getQuery().split("&")) {
            int eq = pair.indexOf('=');
            if (eq > 0 && "pid".equals(pair.substring(0, eq))) {
                return pair.substring(eq + 1);
            }
        }
        return null;
    }

    @PreDestroy
    public void shutdown() {
        keepalive.shutdownNow();
        sessions.clear();
    }
}
