package cn.wenheblue.blog.game;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

/**
 * 《庭院对决》Yard Duel — 房间制实时联机对战（2 人）。
 *
 * 同步模型：客户端本地模拟战斗逻辑（保证操作手感），服务端权威管理血量、
 * 回合、计时与胜负。客户端以约 30Hz 上报自身视觉状态，服务端转发给对手；
 * 命中事件由攻击方上报，服务端做冷却与数值校验后统一广播伤害与结算。
 *
 * 房间状态仅在内存中，单局结束或全员离开后删除（不落库）。
 */
@Component
public class YardDuelWebSocketHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(YardDuelWebSocketHandler.class);

    private static final int MAX_PLAYERS = 2;
    private static final int MAX_HP = 100;
    private static final int ROUND_SECONDS = 60;
    private static final int ROUNDS_TO_WIN = 2;
    private static final int MAX_ROUNDS = 3;
    private static final long RESULT_HOLD_MS = 4200L;
    private static final long ROOM_KEEP_AFTER_END_MS = 20_000L;
    private static final long MIN_HIT_INTERVAL_MS = 165L;
    private static final int MAX_DAMAGE = 45;
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final ObjectMapper mapper = new ObjectMapper();
    private final SecureRandom random = new SecureRandom();

    private final Map<WebSocketSession, Player> playersBySession = new ConcurrentHashMap<>();
    private final Map<String, Room> rooms = new ConcurrentHashMap<>();

    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "yardduel-scheduler");
        t.setDaemon(true);
        return t;
    });

    /* ---------- 内部状态 ---------- */

    private enum RoomState { LOBBY, PLAYING, ROUND_END, FINISHED }

    private static final class Player {
        final WebSocketSession session;
        final int slot;
        String name;
        String avatar;
        Room room;
        long lastHitAt;

        Player(WebSocketSession session, int slot, String name, String avatar) {
            this.session = session;
            this.slot = slot;
            this.name = name;
            this.avatar = avatar;
        }
    }

    private static final class Room {
        final String code;
        final Player[] players = new Player[MAX_PLAYERS];
        final Object lock = new Object();
        RoomState state = RoomState.LOBBY;
        int round = 1;
        final int[] wins = {0, 0};
        final int[] hp = {MAX_HP, MAX_HP};
        ScheduledFuture<?> timer;
        long endedAt;

        Room(String code) {
            this.code = code;
        }
    }

    /* ---------- 连接生命周期 ---------- */

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        log.info("yardduel connect: {}", session.getId());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        Player p = playersBySession.remove(session);
        if (p == null || p.room == null) return;
        Room room = p.room;
        synchronized (room.lock) {
            room.players[p.slot] = null;
            switch (room.state) {
                case LOBBY -> {
                    if (isEmpty(room)) rooms.remove(room.code);
                    else broadcastLobby(room);
                }
                case PLAYING, ROUND_END -> {
                    int other = 1 - p.slot;
                    finishGame(room, room.players[other] != null ? other : -1, "disconnect");
                }
                case FINISHED -> {
                    if (isEmpty(room)) rooms.remove(room.code);
                }
            }
        }
        log.info("yardduel disconnect: {}", session.getId());
    }

    /* ---------- 消息入口 ---------- */

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        Map<String, Object> msg;
        try {
            msg = mapper.readValue(message.getPayload(), Map.class);
        } catch (IOException e) {
            send(session, msg("error", "消息格式错误"));
            return;
        }
        try {
            switch (String.valueOf(msg.get("type"))) {
                case "create" -> handleCreate(session, msg);
                case "join" -> handleJoin(session, msg);
                case "start" -> handleStart(session);
                case "state" -> handleState(session, msg);
                case "hit" -> handleHit(session, msg);
                case "ko" -> handleKo(session);
                case "rematch" -> handleRematch(session);
                case "leave" -> handleLeave(session);
                default -> send(session, msg("error", "未知指令"));
            }
        } catch (Exception e) {
            log.warn("yardduel handle error", e);
            send(session, msg("error", "服务器内部错误"));
        }
    }

    /* ---------- 房间操作 ---------- */

    private void handleCreate(WebSocketSession session, Map<String, Object> msg) {
        leaveCurrentRoom(session);
        String code;
        do { code = newCode(); } while (rooms.containsKey(code));
        Room room = new Room(code);
        rooms.put(code, room);
        Player p = new Player(session, 0, safeName(msg.get("name")), safeAvatar(msg.get("avatar")));
        p.room = room;
        room.players[0] = p;
        playersBySession.put(session, p);
        Map<String, Object> out = msg("created");
        out.put("code", code);
        out.put("slot", 0);
        send(session, out);
        broadcastLobby(room);
        log.info("yardduel room created: {}", code);
    }

    private void handleJoin(WebSocketSession session, Map<String, Object> msg) {
        String code = String.valueOf(msg.get("code")).trim().toUpperCase();
        Room room = rooms.get(code);
        if (room == null) { send(session, msg("error", "房间不存在")); return; }
        synchronized (room.lock) {
            if (room.players[1] != null) { send(session, msg("error", "房间已满")); return; }
            if (room.state != RoomState.LOBBY) { send(session, msg("error", "对局已开始")); return; }
            Player p = new Player(session, 1, safeName(msg.get("name")), safeAvatar(msg.get("avatar")));
            p.room = room;
            room.players[1] = p;
            playersBySession.put(session, p);
            Map<String, Object> out = msg("joined");
            out.put("code", code);
            out.put("slot", 1);
            send(session, out);
            broadcastLobby(room);
            log.info("yardduel room joined: {}", code);
        }
    }

    private void handleStart(WebSocketSession session) {
        Player p = playersBySession.get(session);
        if (p == null || p.room == null) return;
        Room room = p.room;
        synchronized (room.lock) {
            if (room.state != RoomState.LOBBY) { send(session, msg("error", "对局已开始")); return; }
            if (room.players[0] == null || room.players[1] == null) {
                send(session, msg("error", "需要两名玩家才能开始"));
                return;
            }
            if (p.slot != 0) { send(session, msg("error", "请等待房主开始")); return; }
            room.wins[0] = 0;
            room.wins[1] = 0;
            startRound(room, true);
            log.info("yardduel game start: {}", room.code);
        }
    }

    /* ---------- 实时同步 ---------- */

    private void handleState(WebSocketSession session, Map<String, Object> msg) {
        Player p = playersBySession.get(session);
        if (p == null || p.room == null) return;
        Room room = p.room;
        synchronized (room.lock) {
            if (room.state != RoomState.PLAYING) return;
            Player other = room.players[1 - p.slot];
            if (other == null || !other.session.isOpen()) return;
            Map<String, Object> out = msg("state");
            out.put("slot", p.slot);
            copy(msg, out, "x", "y", "vx", "vy", "facing", "grounded",
                    "attack", "frame", "blocking", "meter", "combo", "flash", "knockdown",
                    "dodge", "invuln");
            send(other.session, out);
        }
    }

    private void handleHit(WebSocketSession session, Map<String, Object> msg) {
        Player p = playersBySession.get(session);
        if (p == null || p.room == null) return;
        Room room = p.room;
        int target = toInt(msg.get("target"), -1);
        int dmg = toInt(msg.get("dmg"), 0);
        if (target < 0 || target > 1 || target == p.slot) return;
        if (dmg <= 0 || dmg > MAX_DAMAGE) return;
        long now = System.currentTimeMillis();
        if (now - p.lastHitAt < MIN_HIT_INTERVAL_MS) return;
        p.lastHitAt = now;
        synchronized (room.lock) {
            if (room.state != RoomState.PLAYING) return;
            room.hp[target] = Math.max(0, room.hp[target] - dmg);
            Map<String, Object> out = msg("damage");
            out.put("target", target);
            out.put("from", p.slot);
            out.put("dmg", dmg);
            out.put("hp", room.hp[target]);
            copy(msg, out, "move", "x", "y", "blocked", "perfect", "combo", "meter");
            broadcast(room, out);
            if (room.hp[target] <= 0) finishRound(room, p.slot, "ko");
        }
    }

    private void handleKo(WebSocketSession session) {
        Player p = playersBySession.get(session);
        if (p == null || p.room == null) return;
        Room room = p.room;
        synchronized (room.lock) {
            if (room.state == RoomState.PLAYING) finishRound(room, 1 - p.slot, "selfKO");
        }
    }

    private void handleRematch(WebSocketSession session) {
        Player p = playersBySession.get(session);
        if (p == null || p.room == null) return;
        Room room = p.room;
        synchronized (room.lock) {
            if (room.state != RoomState.FINISHED) return;
            if (room.players[0] == null || room.players[1] == null) {
                send(session, msg("error", "对手已离开"));
                return;
            }
            room.wins[0] = 0;
            room.wins[1] = 0;
            room.hp[0] = MAX_HP;
            room.hp[1] = MAX_HP;
            room.round = 1;
            startRound(room, true);
            log.info("yardduel rematch: {}", room.code);
        }
    }

    private void handleLeave(WebSocketSession session) {
        leaveCurrentRoom(session);
    }

    private void leaveCurrentRoom(WebSocketSession session) {
        Player p = playersBySession.remove(session);
        if (p == null || p.room == null) return;
        Room room = p.room;
        synchronized (room.lock) {
            room.players[p.slot] = null;
            if (isEmpty(room)) {
                cancelTimer(room);
                rooms.remove(room.code);
            } else {
                if (room.state == RoomState.PLAYING || room.state == RoomState.ROUND_END) {
                    finishGame(room, 1 - p.slot, "opponentLeft");
                } else {
                    broadcastLobby(room);
                    send(room.players[0].session, msg("opponentLeft"));
                }
            }
        }
    }

    /* ---------- 回合与胜负 ---------- */

    private void startRound(Room room, boolean broadcastStart) {
        cancelTimer(room);
        room.state = RoomState.PLAYING;
        room.hp[0] = MAX_HP;
        room.hp[1] = MAX_HP;
        for (Player p : room.players) if (p != null) p.lastHitAt = 0;

        Map<String, Object> out = msg(broadcastStart ? "gameStart" : "round");
        out.put("round", room.round);
        out.put("wins", room.wins);
        out.put("hp", room.hp);
        out.put("deadline", System.currentTimeMillis() + ROUND_SECONDS * 1000L);
        broadcast(room, out);

        final Room r = room;
        room.timer = scheduler.schedule(() -> {
            synchronized (r.lock) {
                if (r.state != RoomState.PLAYING) return;
                int winner = r.hp[0] == r.hp[1] ? -1 : (r.hp[0] > r.hp[1] ? 0 : 1);
                finishRound(r, winner, "timeout");
            }
        }, ROUND_SECONDS, TimeUnit.SECONDS);
    }

    private void finishRound(Room room, int winner, String reason) {
        if (room.state != RoomState.PLAYING) return;
        cancelTimer(room);
        room.state = RoomState.ROUND_END;
        if (winner >= 0 && winner <= 1) room.wins[winner]++;

        Map<String, Object> out = msg("roundEnd");
        out.put("round", room.round);
        out.put("winner", winner);
        out.put("reason", reason);
        out.put("wins", room.wins);
        out.put("hp", room.hp);
        broadcast(room, out);

        final Room r = room;
        room.timer = scheduler.schedule(() -> {
            synchronized (r.lock) {
                if (r.state != RoomState.ROUND_END) return;
                boolean decided = r.wins[0] >= ROUNDS_TO_WIN || r.wins[1] >= ROUNDS_TO_WIN || r.round >= MAX_ROUNDS;
                if (decided) {
                    int matchWinner = r.wins[0] == r.wins[1] ? -1 : (r.wins[0] > r.wins[1] ? 0 : 1);
                    finishGame(r, matchWinner, reason);
                } else {
                    r.round++;
                    startRound(r, false);
                }
            }
        }, RESULT_HOLD_MS, TimeUnit.MILLISECONDS);
    }

    private void finishGame(Room room, int winner, String reason) {
        cancelTimer(room);
        room.state = RoomState.FINISHED;
        room.endedAt = System.currentTimeMillis();
        Map<String, Object> out = msg("gameOver");
        out.put("winner", winner);
        out.put("youWin", false);
        out.put("wins", room.wins);
        out.put("reason", reason);
        broadcast(room, out, true);
        final Room r = room;
        scheduler.schedule(() -> {
            synchronized (r.lock) {
                if (r.state == RoomState.FINISHED && isEmpty(r)) rooms.remove(r.code);
            }
        }, ROOM_KEEP_AFTER_END_MS, TimeUnit.MILLISECONDS);
    }

    /* ---------- 广播与工具 ---------- */

    private void broadcastLobby(Room room) {
        Map<String, Object>[] list = new Map[MAX_PLAYERS];
        for (int i = 0; i < MAX_PLAYERS; i++) {
            Player p = room.players[i];
            Map<String, Object> item = new HashMap<>();
            item.put("slot", i);
            item.put("name", p != null ? p.name : null);
            item.put("avatar", p != null ? p.avatar : null);
            item.put("host", i == 0);
            list[i] = item;
        }
        Map<String, Object> out = msg("lobby");
        out.put("code", room.code);
        out.put("players", list);
        out.put("state", room.state.name().toLowerCase());
        broadcast(room, out);
    }

    private void broadcast(Room room, Map<String, Object> m) {
        broadcast(room, m, false);
    }

    private void broadcast(Room room, Map<String, Object> m, boolean perPlayer) {
        for (Player p : room.players) {
            if (p == null || !p.session.isOpen()) continue;
            if (perPlayer) {
                Map<String, Object> copy = new HashMap<>(m);
                copy.put("youWin", p.slot == (int) m.getOrDefault("winner", -1));
                send(p.session, copy);
            } else {
                send(p.session, m);
            }
        }
    }

    private void cancelTimer(Room room) {
        if (room.timer != null) {
            room.timer.cancel(false);
            room.timer = null;
        }
    }

    private boolean isEmpty(Room room) {
        return room.players[0] == null && room.players[1] == null;
    }

    private String newCode() {
        StringBuilder sb = new StringBuilder(4);
        for (int i = 0; i < 4; i++) sb.append(CODE_CHARS.charAt(random.nextInt(CODE_CHARS.length())));
        return sb.toString();
    }

    private void send(WebSocketSession session, Map<String, Object> m) {
        if (session == null || !session.isOpen()) return;
        try {
            session.sendMessage(new TextMessage(mapper.writeValueAsBytes(m)));
        } catch (IOException e) {
            log.warn("yardduel send failed: {}", e.getMessage());
        }
    }

    private Map<String, Object> msg(String type) {
        Map<String, Object> m = new HashMap<>();
        m.put("type", type);
        return m;
    }

    private Map<String, Object> msg(String type, Object message) {
        Map<String, Object> m = msg(type);
        m.put("message", message);
        return m;
    }

    private void copy(Map<String, Object> from, Map<String, Object> to, String... keys) {
        for (String key : keys) {
            Object v = from.get(key);
            if (v != null) to.put(key, v);
        }
    }

    private String safeName(Object v) {
        if (v == null) return "战士";
        String s = String.valueOf(v).trim();
        if (s.isEmpty() || s.length() > 16) return "战士";
        return s;
    }

    private String safeAvatar(Object v) {
        if (v == null) return "0";
        String s = String.valueOf(v);
        return s.length() > 40 ? "0" : s;
    }

    private int toInt(Object v, int fallback) {
        if (v instanceof Number n) return n.intValue();
        try { return Integer.parseInt(String.valueOf(v)); } catch (Exception e) { return fallback; }
    }
}
