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
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

/**
 * 《气决》Qi Duel — 房间制回合对战（MVP：2 人）。
 *
 * 规则要点：2 血、0 初始气、上限 5 气；防御挡普通攻击挡不住必杀；
 * 攻击 1 气造成 1 伤害，必杀 5 气造成 2 伤害且无视防御；
 * 每回合 10 秒同时提交，双方都选择完即结算（超时未选按防御处理）；
 * 结算为两遍式：先登记所有防御/整备，再统一计算攻击伤害，
 * 保证后提交防御的玩家同样能挡住先提交的攻击（同时决策语义）；气量隐藏、生命公开。
 *
 * 所有房间状态仅在内存中，单局结束或全员离开后即删除（不落库）。
 */
@Component
public class QiDuelWebSocketHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(QiDuelWebSocketHandler.class);
    private static final int MAX_PLAYERS = 2;
    private static final int START_HP = 2;
    private static final int MAX_QI = 5;
    private static final int ROUND_SECONDS = 10;
    private static final int RESULT_VIEW_MILLIS = 3500;
    private static final int ROOM_KEEP_AFTER_END_MILLIS = 15_000;
    private static final int MAX_AVATAR_CHARS = 120_000;

    private final ObjectMapper mapper = new ObjectMapper();
    private final SecureRandom random = new SecureRandom();
    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "qiduel-scheduler");
        t.setDaemon(true);
        return t;
    });

    private final Map<WebSocketSession, PlayerSlot> playersBySession = new ConcurrentHashMap<>();
    private final Map<String, Room> rooms = new ConcurrentHashMap<>();

    /* ---------- 连接生命周期 ---------- */

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        log.info("qiduel connect: {}", session.getId());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        PlayerSlot slot = playersBySession.remove(session);
        if (slot == null || slot.room == null) {
            return;
        }
        Room room = slot.room;
        synchronized (room.lock) {
            room.players[slot.index] = null;
            switch (room.state) {
                case LOBBY -> {
                    if (room.players[0] == null && room.players[1] == null) {
                        rooms.remove(room.code);
                    } else {
                        broadcastLobby(room);
                    }
                }
                case PLAYING -> {
                    // 对局中掉线：判负并进入收尾流程
                    int other = 1 - slot.index;
                    finishGame(room, other >= 0 && room.players[other] != null ? other : -1, "disconnect");
                }
                case FINISHED -> {
                    if (room.players[0] == null && room.players[1] == null) {
                        rooms.remove(room.code);
                    }
                }
            }
        }
        log.info("qiduel disconnect: {}", session.getId());
    }

    /* ---------- 消息入口 ---------- */

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        Map<String, Object> msg;
        try {
            msg = mapper.readValue(message.getPayload(), Map.class);
        } catch (IOException e) {
            send(session, Map.of("type", "error", "message", "消息格式错误"));
            return;
        }
        try {
            switch (String.valueOf(msg.get("type"))) {
                case "create" -> handleCreate(session, msg);
                case "join" -> handleJoin(session, msg);
                case "start" -> handleStart(session);
                case "action" -> handleAction(session, msg);
                case "leave" -> handleLeave(session);
                default -> send(session, Map.of("type", "error", "message", "未知指令"));
            }
        } catch (Exception e) {
            log.warn("qiduel handle error", e);
            send(session, Map.of("type", "error", "message", "服务器内部错误"));
        }
    }

    /* ---------- 创建 / 加入 ---------- */

    private void handleCreate(WebSocketSession session, Map<String, Object> msg) throws IOException {
        if (playersBySession.get(session) != null && playersBySession.get(session).room != null) {
            send(session, Map.of("type", "error", "message", "你已在房间里，请先离开"));
            return;
        }
        String name = cleanName((String) msg.get("name"));
        if (name == null) {
            send(session, Map.of("type", "error", "message", "请先输入名字"));
            return;
        }
        String avatar = cleanAvatar((String) msg.get("avatar"));

        String code = allocateRoomCode();
        Room room = new Room(code);
        rooms.put(code, room);

        PlayerSlot slot = new PlayerSlot(session, name, avatar, room, 0, true);
        room.players[0] = slot;
        playersBySession.put(session, slot);

        send(session, Map.of("type", "created", "code", code));
        broadcastLobby(room);
    }

    private void handleJoin(WebSocketSession session, Map<String, Object> msg) throws IOException {
        PlayerSlot existing = playersBySession.get(session);
        if (existing != null && existing.room != null) {
            send(session, Map.of("type", "error", "message", "你已在房间里，请先离开"));
            return;
        }
        String code = String.valueOf(msg.get("code") == null ? "" : msg.get("code")).trim();
        Room room = rooms.get(code);
        if (room == null) {
            send(session, Map.of("type", "error", "message", "房间不存在或已结束"));
            return;
        }
        String name = cleanName((String) msg.get("name"));
        if (name == null) {
            send(session, Map.of("type", "error", "message", "请先输入名字"));
            return;
        }
        synchronized (room.lock) {
            if (room.state != RoomState.LOBBY) {
                send(session, Map.of("type", "error", "message", "该房间已开局"));
                return;
            }
            int free = -1;
            for (int i = 0; i < MAX_PLAYERS; i++) {
                if (room.players[i] == null) {
                    free = i;
                    break;
                }
            }
            if (free < 0) {
                send(session, Map.of("type", "error", "message", "房间已满"));
                return;
            }
            PlayerSlot slot = new PlayerSlot(session, name, cleanAvatar((String) msg.get("avatar")), room, free, false);
            room.players[free] = slot;
            playersBySession.put(session, slot);
            send(session, Map.of("type", "joined", "code", code));
            broadcastLobby(room);
        }
    }

    private void handleStart(WebSocketSession session) throws IOException {
        PlayerSlot slot = playersBySession.get(session);
        if (slot == null || slot.room == null) {
            send(session, Map.of("type", "error", "message", "请先进入房间"));
            return;
        }
        Room room = slot.room;
        synchronized (room.lock) {
            if (!slot.host) {
                send(session, Map.of("type", "error", "message", "只有房主可以开始游戏"));
                return;
            }
            if (room.state != RoomState.LOBBY) {
                send(session, Map.of("type", "error", "message", "游戏已开始"));
                return;
            }
            if (room.players[0] == null || room.players[1] == null) {
                send(session, Map.of("type", "error", "message", "需要两名玩家才能开始"));
                return;
            }
            room.state = RoomState.PLAYING;
            room.round = 0;
            for (PlayerSlot p : room.players) {
                if (p != null) {
                    p.hp = START_HP;
                    p.qi = 0;
                    p.action = null;
                    p.dead = false;
                }
            }
            startRound(room);
        }
    }

    /* ---------- 行动提交 ---------- */

    private void handleAction(WebSocketSession session, Map<String, Object> msg) throws IOException {
        PlayerSlot slot = playersBySession.get(session);
        if (slot == null || slot.room == null) {
            send(session, Map.of("type", "error", "message", "请先进入房间"));
            return;
        }
        Room room = slot.room;
        String action = String.valueOf(msg.get("action"));
        boolean resolveNow = false;
        synchronized (room.lock) {
            if (room.state != RoomState.PLAYING) {
                send(session, Map.of("type", "error", "message", "当前不在选行动阶段"));
                return;
            }
            if (!room.acceptingActions) {
                send(session, Map.of("type", "error", "message", "本回合已结算，请等下一回合"));
                return;
            }
            if (slot.dead) {
                send(session, Map.of("type", "error", "message", "你已出局"));
                return;
            }
            int cost = switch (action) {
                case "defend", "charge" -> 0;
                case "attack" -> 1;
                case "kill" -> 5;
                default -> -1;
            };
            if (cost < 0) {
                send(session, Map.of("type", "error", "message", "未知行动"));
                return;
            }
            if (slot.qi < cost) {
                send(session, Map.of("type", "error", "message",
                        cost == 5 ? "必杀需要 5 气" : "攻击需要 1 气"));
                return;
            }
            slot.action = action;
            resolveNow = room.players[0] != null && room.players[1] != null
                    && room.players[0].action != null && room.players[1].action != null;
        }
        send(session, Map.of("type", "submitted", "action", action));
        // 双方均已出招 → 立即结算，不必干等回合倒计时结束
        if (resolveNow) {
            synchronized (room.lock) {
                if (room.state == RoomState.PLAYING && room.acceptingActions) {
                    resolveRound(room);
                }
            }
        }
    }

    /* ---------- 回合推进与结算 ---------- */

    private void startRound(Room room) {
        room.round++;
        room.acceptingActions = true;
        for (PlayerSlot p : room.players) {
            if (p != null) {
                p.action = null;
            }
        }
        room.deadlineFuture = scheduler.schedule(() -> resolveIfDue(room),
                ROUND_SECONDS, TimeUnit.SECONDS);
        long deadline = System.currentTimeMillis() + ROUND_SECONDS * 1000L;
        for (int i = 0; i < MAX_PLAYERS; i++) {
            PlayerSlot p = room.players[i];
            if (p == null) {
                continue;
            }
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("type", "round");
            m.put("round", room.round);
            m.put("you", privateView(p));
            m.put("opponent", publicOpponentView(room.players[1 - i]));
            m.put("deadline", deadline);
            safeSend(p, m);
        }
    }

    /** 到时未提交者按「防御」处理（默认最稳妥动作，避免挂机卡局）。 */
    private void resolveIfDue(Room room) {
        synchronized (room.lock) {
            if (room.state != RoomState.PLAYING) {
                return;
            }
            resolveRound(room);
        }
    }

    private void resolveRound(Room room) {
        room.acceptingActions = false;
        if (room.deadlineFuture != null) {
            room.deadlineFuture.cancel(false);
            room.deadlineFuture = null;
        }

        for (PlayerSlot p : room.players) {
            if (p != null && p.action == null) {
                p.action = "defend";
            }
        }

        boolean[] defending = new boolean[MAX_PLAYERS];
        int[] incoming = new int[MAX_PLAYERS];
        List<Map<String, Object>> events = new ArrayList<>();

        // 第一遍：登记所有防御与整备。必须在计算攻击之前完成，
        // 否则槽位靠后的玩家即使选了防御也挡不住槽位靠前玩家的攻击（同时决策语义）。
        for (int i = 0; i < MAX_PLAYERS; i++) {
            PlayerSlot p = room.players[i];
            if (p == null || p.dead) {
                continue;
            }
            switch (p.action) {
                case "defend" -> {
                    defending[i] = true;
                    events.add(actionEvent(p, "防御", null, 0, false));
                }
                case "charge" -> {
                    p.qi = Math.min(MAX_QI, p.qi + 1);
                    events.add(actionEvent(p, "整备", null, 0, false));
                }
                default -> { /* 攻击/必杀留给第二遍 */ }
            }
        }

        // 第二遍：在同一防御快照上结算攻击与必杀，双方互击同时生效
        for (int i = 0; i < MAX_PLAYERS; i++) {
            PlayerSlot attacker = room.players[i];
            if (attacker == null || attacker.dead) {
                continue;
            }
            String action = attacker.action;
            int targetIdx = 1 - i;
            PlayerSlot target = room.players[targetIdx];
            if (target == null || target.dead) {
                continue;
            }
            switch (action) {
                case "attack" -> {
                    attacker.qi -= 1;
                    int dmg = defending[targetIdx] ? 0 : 1;
                    incoming[targetIdx] += dmg;
                    events.add(actionEvent(attacker, "攻击", target, dmg, defending[targetIdx]));
                }
                case "kill" -> {
                    attacker.qi -= 5;
                    int dmg = 2; // 必杀无视防御
                    incoming[targetIdx] += dmg;
                    events.add(actionEvent(attacker, "必杀", target, dmg, false));
                }
                default -> { /* 防御/整备已在第一遍处理 */ }
            }
        }

        for (int i = 0; i < MAX_PLAYERS; i++) {
            PlayerSlot p = room.players[i];
            if (p != null && incoming[i] > 0) {
                p.hp -= incoming[i];
                if (p.hp <= 0) {
                    p.hp = 0;
                    p.dead = true;
                }
            }
        }

        // 广播结算结果（各自视角：自己的气可见，对方的气隐藏）
        for (int i = 0; i < MAX_PLAYERS; i++) {
            PlayerSlot p = room.players[i];
            if (p == null) {
                continue;
            }
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("type", "result");
            m.put("round", room.round);
            m.put("events", events);
            m.put("you", privateView(p));
            m.put("opponent", publicOpponentView(room.players[1 - i]));
            safeSend(p, m);
        }

        int aliveIdx = -1;
        int aliveCount = 0;
        for (int i = 0; i < MAX_PLAYERS; i++) {
            PlayerSlot p = room.players[i];
            if (p != null && !p.dead) {
                aliveIdx = i;
                aliveCount++;
            }
        }

        if (aliveCount <= 1) {
            finishGame(room, aliveCount == 1 ? aliveIdx : -1, "battle");
        } else {
            room.nextRoundFuture = scheduler.schedule(() -> {
                synchronized (room.lock) {
                    if (room.state == RoomState.PLAYING) {
                        startRound(room);
                    }
                }
            }, RESULT_VIEW_MILLIS, TimeUnit.MILLISECONDS);
        }
    }

    private void finishGame(Room room, int winnerIdx, String reason) {
        room.state = RoomState.FINISHED;
        if (room.deadlineFuture != null) {
            room.deadlineFuture.cancel(false);
            room.deadlineFuture = null;
        }
        if (room.nextRoundFuture != null) {
            room.nextRoundFuture.cancel(false);
            room.nextRoundFuture = null;
        }

        String winnerName = null;
        for (int i = 0; i < MAX_PLAYERS; i++) {
            PlayerSlot p = room.players[i];
            if (p == null) {
                continue;
            }
            if (i == winnerIdx) {
                winnerName = p.name;
            }
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("type", "gameOver");
            if (winnerIdx < 0) {
                m.put("draw", true);
            } else {
                m.put("winner", winnerName);
                m.put("youWin", i == winnerIdx);
            }
            m.put("reason", reason);
            safeSend(p, m);
        }

        log.info("qiduel room {} finished, winner={}, reason={}", room.code, winnerName, reason);

        // 单局结束即销毁房间数据（用户要求：不留存）
        scheduler.schedule(() -> {
            rooms.remove(room.code);
            for (int i = 0; i < MAX_PLAYERS; i++) {
                PlayerSlot p = room.players[i];
                if (p != null) {
                    p.room = null;
                    playersBySession.remove(p.session);
                    safeSend(p, Map.of("type", "roomClosed", "message", "本局已结束，房间已解散"));
                }
            }
            log.info("qiduel room {} destroyed", room.code);
        }, ROOM_KEEP_AFTER_END_MILLIS, TimeUnit.MILLISECONDS);
    }

    private void handleLeave(WebSocketSession session) {
        PlayerSlot slot = playersBySession.remove(session);
        if (slot == null || slot.room == null) {
            return;
        }
        Room room = slot.room;
        synchronized (room.lock) {
            room.players[slot.index] = null;
            if (room.state == RoomState.PLAYING) {
                int other = 1 - slot.index;
                finishGame(room, other >= 0 && room.players[other] != null ? other : -1, "leave");
            } else if (room.players[0] == null && room.players[1] == null) {
                rooms.remove(room.code);
            } else {
                broadcastLobby(room);
            }
        }
        safeSend(slot, Map.of("type", "roomClosed", "message", "你已离开房间"));
    }

    /* ---------- 视图与广播 ---------- */

    private Map<String, Object> privateView(PlayerSlot p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("name", p.name);
        m.put("avatar", p.avatar);
        m.put("hp", Math.max(0, p.hp));
        m.put("qi", p.qi);
        m.put("dead", p.dead);
        return m;
    }

    private Map<String, Object> publicOpponentView(PlayerSlot p) {
        Map<String, Object> m = new LinkedHashMap<>();
        if (p == null) {
            m.put("name", null);
            m.put("avatar", null);
            m.put("hp", null);
            m.put("dead", true);
            return m;
        }
        m.put("name", p.name);
        m.put("avatar", p.avatar);
        m.put("hp", Math.max(0, p.hp)); // 生命公开
        m.put("qi", null);              // 气量隐藏
        m.put("dead", p.dead);
        return m;
    }

    private Map<String, Object> actionEvent(PlayerSlot actor, String label, PlayerSlot target, int dmg, boolean blocked) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("actor", actor.name);
        m.put("action", label);
        if (target != null) {
            m.put("target", target.name);
            m.put("dmg", dmg);
            if (blocked) {
                m.put("blocked", true);
            }
        }
        return m;
    }

    private void broadcastLobby(Room room) {
        List<Map<String, Object>> list = new ArrayList<>();
        for (int i = 0; i < MAX_PLAYERS; i++) {
            PlayerSlot p = room.players[i];
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("name", p == null ? null : p.name);
            m.put("avatar", p == null ? null : p.avatar);
            m.put("host", p != null && p.host);
            list.add(m);
        }
        for (PlayerSlot p : room.players) {
            if (p != null) {
                safeSend(p, Map.of("type", "lobby", "code", room.code, "players", list));
            }
        }
    }

    /* ---------- 工具 ---------- */

    private String allocateRoomCode() {
        String code;
        do {
            code = String.format("%04d", random.nextInt(10000));
        } while (rooms.containsKey(code));
        return code;
    }

    private String cleanName(String raw) {
        if (raw == null) {
            return null;
        }
        String name = raw.trim();
        if (name.isEmpty() || name.length() > 12) {
            return null;
        }
        return name;
    }

    /** 预设角色形象 ID（对应前端 /games/qi-duel/avatars/aN.jpg）。 */
    private static final java.util.regex.Pattern PRESET_AVATAR =
            java.util.regex.Pattern.compile("^a[1-6]$");

    private String cleanAvatar(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        // 预设形象：直接放行短 ID
        if (PRESET_AVATAR.matcher(raw).matches()) {
            return raw;
        }
        // 兼容自定义 dataURL（当前前端已不用，保留扩展能力）
        if (raw.length() > MAX_AVATAR_CHARS || !raw.startsWith("data:image/")) {
            return null;
        }
        return raw;
    }

    private void safeSend(PlayerSlot slot, Map<String, Object> payload) {
        if (slot != null && slot.session.isOpen()) {
            send(slot.session, payload);
        }
    }

    private void send(WebSocketSession session, Map<String, Object> payload) {
        if (!session.isOpen()) {
            return;
        }
        try {
            session.sendMessage(new TextMessage(mapper.writeValueAsString(payload)));
        } catch (Exception e) {
            log.warn("qiduel send failed: {}", e.getMessage());
        }
    }

    /* ---------- 内部结构 ---------- */

    private enum RoomState { LOBBY, PLAYING, FINISHED }

    private static final class PlayerSlot {
        final WebSocketSession session;
        String name;
        final String avatar;
        Room room;
        final int index;
        final boolean host;
        int hp = START_HP;
        int qi = 0;
        boolean dead = false;
        String action;

        PlayerSlot(WebSocketSession session, String name, String avatar, Room room, int index, boolean host) {
            this.session = session;
            this.name = name;
            this.avatar = avatar;
            this.room = room;
            this.index = index;
            this.host = host;
        }
    }

    private static final class Room {
        final String code;
        final Object lock = new Object();
        final PlayerSlot[] players = new PlayerSlot[MAX_PLAYERS];
        RoomState state = RoomState.LOBBY;
        boolean acceptingActions = false;
        int round = 0;
        ScheduledFuture<?> deadlineFuture;
        ScheduledFuture<?> nextRoundFuture;

        Room(String code) {
            this.code = code;
        }
    }
}
