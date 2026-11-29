package cn.wenheblue.blog.game.service;

import cn.wenheblue.blog.domain.FarmLand;
import cn.wenheblue.blog.domain.FarmLandMapper;
import cn.wenheblue.blog.domain.GameUser;
import cn.wenheblue.blog.domain.LandMessage;
import cn.wenheblue.blog.domain.LandMessageMapper;
import cn.wenheblue.blog.game.dto.GameViews;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** 告示牌与留言：土地留言、主人公告、点赞、删除，附带世界公告板（plot_no='WORLD'）。 */
@Service
public class GameSocialService {

    public static final String WORLD_BOARD = "WORLD";

    private final LandMessageMapper messageMapper;
    private final FarmLandMapper landMapper;
    private final GameUserService userService;

    /** 留言频率限制：用户 pid -> 上次发言时间戳，最小间隔 5 秒 */
    private static final long MIN_INTERVAL_MS = 5_000L;
    private final Map<String, Long> lastPost = new ConcurrentHashMap<>();

    public GameSocialService(LandMessageMapper messageMapper, FarmLandMapper landMapper,
                             GameUserService userService) {
        this.messageMapper = messageMapper;
        this.landMapper = landMapper;
        this.userService = userService;
    }

    public List<GameViews.MessageView> messages(String plotNo) {
        return messageMapper.selectList(new LambdaQueryWrapper<LandMessage>()
                        .eq(LandMessage::getPlotNo, plotNo)
                        .orderByDesc(LandMessage::getCreatedAt))
                .stream().limit(GameCatalog.MAX_MESSAGES_PER_LAND)
                .map(this::viewOf).toList();
    }

    /** 发留言（注册用户）。公告类型走 postNotice。 */
    @Transactional
    public GameViews.MessageView post(String token, String plotNo, String content) {
        GameUser me = userService.requireRegistered(token);
        String text = cleanContent(content);
        if (messageMapper.selectCount(new LambdaQueryWrapper<LandMessage>()
                .eq(LandMessage::getPlotNo, plotNo)) >= GameCatalog.MAX_MESSAGES_PER_LAND) {
            throw new IllegalStateException("这块地的留言牌已经写满了");
        }
        throttle(me.getPid());
        return viewOf(insert(plotNo, "chat", me, text));
    }

    /** 主人公告：每个地同时只有一条，新公告覆盖旧的。 */
    @Transactional
    public GameViews.MessageView postNotice(String token, String plotNo, String content) {
        GameUser me = userService.requireRegistered(token);
        FarmLand land = landMapper.selectById(plotNo);
        if (land == null || !me.getPid().equals(land.getOwnerPid())) {
            throw new IllegalStateException("只有地主才能发公告");
        }
        String text = cleanContent(content);
        messageMapper.delete(new LambdaQueryWrapper<LandMessage>()
                .eq(LandMessage::getPlotNo, plotNo)
                .eq(LandMessage::getMsgType, "notice"));
        return viewOf(insert(plotNo, "notice", me, text));
    }

    /** 世界公告板留言。 */
    @Transactional
    public GameViews.MessageView postWorld(String token, String content) {
        GameUser me = userService.requireRegistered(token);
        String text = cleanContent(content);
        throttle(me.getPid());
        return viewOf(insert(WORLD_BOARD, "chat", me, text));
    }

    /** 点赞：条件更新，客户端本地去重。 */
    public int like(long id) {
        LandMessage msg = messageMapper.selectById(id);
        if (msg == null) {
            throw new IllegalArgumentException("留言不存在");
        }
        int rows = messageMapper.update(null, new LambdaUpdateWrapper<LandMessage>()
                .setSql("likes = likes + 1")
                .eq(LandMessage::getId, id));
        return rows == 1 ? msg.getLikes() + 1 : msg.getLikes();
    }

    /** 删除留言：作者本人或地主可删。 */
    @Transactional
    public void delete(String token, long id) {
        GameUser me = userService.requireUser(token);
        LandMessage msg = messageMapper.selectById(id);
        if (msg == null) {
            return;
        }
        boolean isAuthor = me.getPid().equals(msg.getAuthorPid());
        boolean isLandOwner = false;
        if (!WORLD_BOARD.equals(msg.getPlotNo())) {
            FarmLand land = landMapper.selectById(msg.getPlotNo());
            isLandOwner = land != null && me.getPid().equals(land.getOwnerPid());
        }
        if (!isAuthor && !isLandOwner) {
            throw new IllegalStateException("只有作者或地主能删这条留言");
        }
        messageMapper.deleteById(id);
    }

    // ---------- 内部 ----------

    private LandMessage insert(String plotNo, String type, GameUser me, String content) {
        LandMessage msg = new LandMessage();
        msg.setPlotNo(plotNo);
        msg.setMsgType(type);
        msg.setAuthorPid(me.getPid());
        msg.setAuthorName(me.getName());
        msg.setContent(content);
        msg.setLikes(0);
        messageMapper.insert(msg);
        return msg;
    }

    private void throttle(String pid) {
        long now = System.currentTimeMillis();
        Long last = lastPost.get(pid);
        if (last != null && now - last < MIN_INTERVAL_MS) {
            throw new IllegalStateException("写这么快干嘛，歇几秒再写");
        }
        lastPost.put(pid, now);
    }

    private String cleanContent(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new IllegalArgumentException("写点东西再发");
        }
        String text = raw.trim();
        if (text.length() > 120) {
            throw new IllegalArgumentException("留言最多 120 字");
        }
        return text;
    }

    private GameViews.MessageView viewOf(LandMessage msg) {
        return new GameViews.MessageView(msg.getId(), msg.getPlotNo(), msg.getMsgType(),
                msg.getAuthorPid(), msg.getAuthorName(), msg.getContent(),
                msg.getLikes(), msg.getCreatedAt(),
                GameWorldService.epochMillis(msg.getCreatedAt()));
    }
}
