package cn.wenheblue.blog.game;

import cn.wenheblue.blog.domain.PondFish;
import cn.wenheblue.blog.domain.PondFishMapper;
import cn.wenheblue.blog.domain.PondPellet;
import cn.wenheblue.blog.domain.PondPelletMapper;
import cn.wenheblue.blog.domain.PondPlayer;
import cn.wenheblue.blog.domain.PondPlayerMapper;
import cn.wenheblue.blog.game.dto.PondViews;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

/**
 * 墨池：一片所有人共用的池塘，连钱袋子也是共用的。
 *
 * 规则
 * - 池中最多三十尾；鱼有养主（仅用于改名 / 放生权限），但任何一尾都能卖，卖鱼的钱进公共账；
 * - 铜钱与鱼食全池只有一份账（pid 固定为 COMMON_PID），买鱼、买食、卖鱼都动这一份；
 * - 鱼食撒下去先落库漂在水面，鱼游来吃掉时才结算成长并删行——所以退出重进饵料还在，
 *   谁都能看见别人撒的食，谁抢到算谁的；超过 TTL 没被吃掉的食会沉底消失；
 * - pid 由前端生成并持久化，只用来认领鱼和显示称呼，不做密码校验（与留言板同级）；
 * - 服务端是唯一权威：每次操作返回全量状态，revision 递增，客户端据此合并。
 */
@Service
public class InkPondService {

    public static final int MAX_FISH = 30;
    public static final int START_COINS = 150;
    public static final int START_FOOD = 40;
    public static final int FOOD_PACK_COST = 10;
    public static final int FOOD_PACK_SIZE = 20;
    public static final int FEED_GAIN = 7;
    public static final int SCATTER_SIZE = 5;
    public static final int START_GROWTH = 20;
    public static final String POND_OWNER = "pond";
    public static final String POND_OWNER_NAME = "池";
    /** 公共账本：全池唯一的一份钱与鱼食。 */
    public static final String COMMON_PID = "pool";
    public static final String COMMON_NAME = "公用";
    /** 鱼食在水面停留的上限，超时沉底（毫秒）。 */
    public static final long PELLET_TTL_MS = 90_000L;

    public record Species(String id, String name, int price, int sell) {
    }

    private static final Map<String, Species> SPECIES = new LinkedHashMap<>();

    static {
        SPECIES.put("qingji", new Species("qingji", "青鲫", 30, 78));
        SPECIES.put("moli", new Species("moli", "墨鲤", 65, 165));
        SPECIES.put("danding", new Species("danding", "丹顶", 120, 300));
        SPECIES.put("jinlin", new Species("jinlin", "金鳞", 220, 560));
        SPECIES.put("longjing", new Species("longjing", "龙睛", 380, 950));
    }

    private final PondFishMapper fishMapper;
    private final PondPlayerMapper playerMapper;
    private final PondPelletMapper pelletMapper;
    private final AtomicLong revision = new AtomicLong();

    public InkPondService(PondFishMapper fishMapper, PondPlayerMapper playerMapper,
                          PondPelletMapper pelletMapper) {
        this.fishMapper = fishMapper;
        this.playerMapper = playerMapper;
        this.pelletMapper = pelletMapper;
    }

    public long revision() {
        return revision.get();
    }

    public static Species species(String id) {
        return SPECIES.get(id);
    }

    public static Map<String, Species> allSpecies() {
        return SPECIES;
    }

    // ---------- 读 ----------

    public PondViews.PondState state(String pid) {
        sweepExpired();
        return snapshot(pid, List.of());
    }

    public List<PondViews.FishView> fishes(String pid) {
        List<PondFish> rows = fishMapper.selectList(new LambdaQueryWrapper<PondFish>()
                .orderByAsc(PondFish::getCreatedAt)
                .orderByAsc(PondFish::getId));
        List<PondViews.FishView> out = new ArrayList<>(rows.size());
        for (PondFish f : rows) out.add(fishView(f, pid));
        return out;
    }

    // ---------- 写 ----------

    /**
     * 撒食：默认一把五粒，也可单粒（点水面）。鱼食先落库漂在水面，谁来吃谁得成长。
     * 坐标由客户端按落点给出（池内归一化 -1..1），缺省时围绕池心随机散开。
     */
    @Transactional
    public PondViews.PondState scatter(String pid, int wanted, List<double[]> spots) {
        PondPlayer bank = ensureBank();
        if (bank.getFood() == null || bank.getFood() <= 0) {
            throw new IllegalStateException("鱼食已尽，去鱼市添些");
        }
        if (fishMapper.selectCount(null) == 0) {
            throw new IllegalStateException("池中还没有鱼");
        }
        int cap = wanted <= 0 ? SCATTER_SIZE : Math.min(wanted, SCATTER_SIZE);
        int pellets = Math.min(cap, bank.getFood());
        LocalDateTime now = LocalDateTime.now();
        for (int i = 0; i < pellets; i++) {
            PondPellet pellet = new PondPellet();
            pellet.setId(shortId());
            double[] spot = spots != null && i < spots.size() ? spots.get(i) : null;
            pellet.setU(spot != null && spot.length >= 1 ? clampCoord(spot[0]) : randCoord());
            pellet.setV(spot != null && spot.length >= 2 ? clampCoord(spot[1]) : randCoord());
            pellet.setCreatedAt(now);
            pelletMapper.insert(pellet);
        }
        int rowsAffected = playerMapper.update(null, new LambdaUpdateWrapper<PondPlayer>()
                .setSql("food = food - " + pellets)
                .eq(PondPlayer::getPid, COMMON_PID)
                .ge(PondPlayer::getFood, pellets));
        if (rowsAffected != 1) {
            throw new IllegalStateException("鱼食不够了");
        }
        bump();
        return snapshot(pid, List.of());
    }

    /**
     * 吃食：鱼游到一粒鱼食时由客户端上报，服务端删掉这粒并把成长记给这条鱼。
     * 用条件删除保证幂等——同一粒被两条鱼或重发请求同时报到时，只有第一个生效。
     */
    @Transactional
    public PondViews.PondState eat(String pid, String fishId, String pelletId) {
        PondFish fish = requireFish(fishId);
        if (pelletId == null || pelletId.isBlank()) {
            throw new IllegalArgumentException("鱼食不在了");
        }
        int deleted = pelletMapper.delete(new LambdaQueryWrapper<PondPellet>()
                .eq(PondPellet::getId, pelletId.trim()));
        if (deleted != 1) {
            // 已被别的鱼吃掉或已沉底：不结算，直接回当前状态
            return snapshot(pid, List.of());
        }
        int gain = fish.getGrowth() >= 100 ? 0 : Math.min(FEED_GAIN, 100 - fish.getGrowth());
        if (gain > 0) {
            fishMapper.update(null, new LambdaUpdateWrapper<PondFish>()
                    .setSql("growth = growth + " + gain)
                    .setSql("eats = eats + 1")
                    .set(PondFish::getUpdatedAt, LocalDateTime.now())
                    .eq(PondFish::getId, fish.getId()));
        }
        bump();
        return snapshot(pid, List.of(new PondViews.Meal(fish.getId(), gain)));
    }

    /** 题名：只给还没有名字的鱼，先到先得。 */
    @Transactional
    public PondViews.PondState name(String pid, String fishId, String raw) {
        ensure(pid);
        String name = cleanName(raw);
        PondFish fish = requireFish(fishId);
        int rows = fishMapper.update(null, new LambdaUpdateWrapper<PondFish>()
                .set(PondFish::getName, name)
                .set(PondFish::getUpdatedAt, LocalDateTime.now())
                .eq(PondFish::getId, fish.getId())
                .eq(PondFish::getName, ""));
        if (rows != 1) {
            throw new IllegalStateException("手慢了，这尾鱼刚被人题了名");
        }
        playerMapper.update(null, new LambdaUpdateWrapper<PondPlayer>()
                .setSql("named_count = named_count + 1")
                .eq(PondPlayer::getPid, COMMON_PID));
        bump();
        return state(pid);
    }

    /** 改名：只有养主可以改，改名不改价（仍享有名加成）。 */
    @Transactional
    public PondViews.PondState rename(String pid, String fishId, String raw) {
        PondPlayer me = ensure(pid);
        String name = cleanName(raw);
        PondFish fish = requireFish(fishId);
        if (!me.getPid().equals(fish.getOwnerPid())) {
            throw new IllegalStateException("只能改自己养的鱼的名字");
        }
        fishMapper.update(null, new LambdaUpdateWrapper<PondFish>()
                .set(PondFish::getName, name)
                .set(PondFish::getUpdatedAt, LocalDateTime.now())
                .eq(PondFish::getId, fish.getId()));
        bump();
        return state(pid);
    }

    /** 卖鱼：池中任何一尾都能卖（含池子自带的与别人养的），钱进公共账。 */
    @Transactional
    public PondViews.PondState sell(String pid, String fishId) {
        ensure(pid);
        PondFish fish = requireFish(fishId);
        int price = value(fish);
        fishMapper.deleteById(fish.getId());
        playerMapper.update(null, new LambdaUpdateWrapper<PondPlayer>()
                .setSql("coins = coins + " + price)
                .setSql("sold_count = sold_count + 1")
                .setSql("earned = earned + " + price)
                .eq(PondPlayer::getPid, COMMON_PID));
        bump();
        return state(pid);
    }

    /** 买鱼：池子没满才可下水，新鱼归买家。 */
    @Transactional
    public PondViews.PondState buy(String pid, String speciesId) {
        PondPlayer me = ensure(pid);
        Species sp = SPECIES.get(speciesId);
        if (sp == null) {
            throw new IllegalArgumentException("鱼市没有这个品种");
        }
        long count = fishMapper.selectCount(null);
        if (count >= MAX_FISH) {
            throw new IllegalStateException("池中已满三十尾，先卖掉几尾");
        }
        if (!pay(COMMON_PID, sp.price())) {
            throw new IllegalStateException("公共钱袋不够");
        }
        PondFish fish = new PondFish();
        fish.setId(shortId());
        fish.setSpecies(sp.id());
        fish.setName("");
        fish.setOwnerPid(me.getPid());
        fish.setOwnerName(displayName(me));
        fish.setGrowth(START_GROWTH);
        fish.setEats(0);
        fish.setCreatedAt(LocalDateTime.now());
        fish.setUpdatedAt(LocalDateTime.now());
        fishMapper.insert(fish);
        bump();
        return state(pid);
    }

    /** 买鱼食：十文二十粒，进公共鱼食袋。 */
    @Transactional
    public PondViews.PondState buyFood(String pid) {
        ensure(pid);
        if (!pay(COMMON_PID, FOOD_PACK_COST)) {
            throw new IllegalStateException("公共钱袋不够");
        }
        playerMapper.update(null, new LambdaUpdateWrapper<PondPlayer>()
                .setSql("food = food + " + FOOD_PACK_SIZE)
                .eq(PondPlayer::getPid, COMMON_PID));
        bump();
        return state(pid);
    }

    /** 放生自己的鱼：不换钱，鱼回到池中成为无主，留给后来人喂。 */
    @Transactional
    public PondViews.PondState release(String pid, String fishId) {
        PondPlayer me = ensure(pid);
        PondFish fish = requireFish(fishId);
        if (!me.getPid().equals(fish.getOwnerPid())) {
            throw new IllegalStateException("只能放生自己养的鱼");
        }
        fishMapper.update(null, new LambdaUpdateWrapper<PondFish>()
                .set(PondFish::getOwnerPid, POND_OWNER)
                .set(PondFish::getOwnerName, POND_OWNER_NAME)
                .set(PondFish::getUpdatedAt, LocalDateTime.now())
                .eq(PondFish::getId, fish.getId()));
        bump();
        return state(pid);
    }

    // ---------- 内部 ----------

    /** 统一组装全量状态：鱼 + 公共账本 + 水面鱼食。 */
    private PondViews.PondState snapshot(String pid, List<PondViews.Meal> meals) {
        PondPlayer bank = ensureBank();
        long now = System.currentTimeMillis();
        List<PondPellet> rows = pelletMapper.selectList(new LambdaQueryWrapper<PondPellet>()
                .orderByAsc(PondPellet::getCreatedAt));
        List<PondViews.PelletView> pellets = new ArrayList<>(rows.size());
        for (PondPellet p : rows) {
            long age = p.getCreatedAt() == null ? 0 : now - p.getCreatedAt().atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli();
            pellets.add(new PondViews.PelletView(p.getId(), nz(p.getU()), nz(p.getV()), Math.max(0, age)));
        }
        return new PondViews.PondState(revision.get(), now,
                MAX_FISH, fishes(pid), meView(bank), meals, pellets);
    }

    /** 沉底：超时没被吃掉的鱼食从池面移除，避免越积越多。 */
    private void sweepExpired() {
        pelletMapper.delete(new LambdaQueryWrapper<PondPellet>()
                .lt(PondPellet::getCreatedAt, LocalDateTime.now().minusNanos(PELLET_TTL_MS * 1_000_000L)));
    }

    private static double nz(Double v) { return v == null ? 0 : v; }

    private static double clampCoord(double v) { return Math.max(-0.85, Math.min(0.85, v)); }

    /** 客户端没给落点时，在池心附近散开；u / v 各自取一次。 */
    private static double randCoord() {
        return (Math.random() * 2 - 1) * 0.55;
    }

    private void bump() {
        revision.incrementAndGet();
    }

    public static int value(PondFish fish) {
        Species sp = SPECIES.get(fish.getSpecies());
        double sell = sp == null ? 10 : sp.sell();
        int growth = fish.getGrowth() == null ? 0 : fish.getGrowth();
        double base = sell * (0.15 + 0.85 * Math.max(0, Math.min(100, growth)) / 100.0);
        if (fish.getName() != null && !fish.getName().isEmpty()) {
            base *= 1.1;
        }
        return Math.max(1, (int) Math.round(base));
    }

    private PondViews.FishView fishView(PondFish f, String pid) {
        String ownerName = f.getOwnerName();
        if (ownerName == null || ownerName.isBlank() || "无名客".equals(ownerName)) {
            ownerName = playerName(f.getOwnerPid());
        }
        return new PondViews.FishView(f.getId(), f.getSpecies(),
                f.getName() == null ? "" : f.getName(),
                f.getOwnerPid(), ownerName,
                f.getGrowth() == null ? 0 : f.getGrowth(),
                f.getEats() == null ? 0 : f.getEats(),
                pid != null && pid.equals(f.getOwnerPid()));
    }

    private PondViews.MeView meView(PondPlayer bank) {
        return new PondViews.MeView(bank.getPid(), COMMON_NAME,
                nz(bank.getCoins()), nz(bank.getFood()),
                nz(bank.getNamedCount()), nz(bank.getSoldCount()), nz(bank.getEarned()));
    }

    private static int nz(Integer v) {
        return v == null ? 0 : v;
    }

    private static String displayName(PondPlayer p) {
        String name = p.getName();
        if (name == null || name.isBlank()) return playerName(p.getPid());
        return name;
    }

    /** 没署名的玩家给一个可辨识的默认名：池里同时有几尾鱼时，看得出是谁养的。 */
    private static String playerName(String pid) {
        String tail = pid == null ? "" : pid.replaceAll("[^A-Za-z0-9]", "");
        if (tail.length() > 4) tail = tail.substring(tail.length() - 4);
        return tail.isEmpty() ? "无名客" : "墨客" + tail;
    }

    /** 条件扣款：余额不足时不更新，返回 false。 */
    private boolean pay(String pid, int cost) {
        int rows = playerMapper.update(null, new LambdaUpdateWrapper<PondPlayer>()
                .setSql("coins = coins - " + cost)
                .eq(PondPlayer::getPid, pid)
                .ge(PondPlayer::getCoins, cost));
        return rows == 1;
    }

    private PondFish requireFish(String fishId) {
        PondFish fish = fishId == null ? null : fishMapper.selectById(fishId.trim());
        if (fish == null) {
            throw new IllegalArgumentException("这尾鱼不在了");
        }
        return fish;
    }

    /**
     * 公共账本：全池唯一一份。首次使用时若老版本还留着按 pid 的多个账本，
     * 把它们加起来作为家底迁入，再给旧行清零，避免玩家手里的钱凭空消失。
     */
    private PondPlayer ensureBank() {
        PondPlayer bank = playerMapper.selectById(COMMON_PID);
        if (bank != null) return bank;
        synchronized (this) {
            bank = playerMapper.selectById(COMMON_PID);
            if (bank != null) return bank;
            int coins = START_COINS, food = START_FOOD, named = 0, sold = 0, earned = 0;
            List<PondPlayer> legacy = playerMapper.selectList(null);
            int legacyCount = 0;
            int oldCoins = 0, oldFood = 0, oldNamed = 0, oldSold = 0, oldEarned = 0;
            for (PondPlayer p : legacy) {
                if (COMMON_PID.equals(p.getPid())) continue;
                oldCoins += nz(p.getCoins());
                oldFood += nz(p.getFood());
                oldNamed += nz(p.getNamedCount());
                oldSold += nz(p.getSoldCount());
                oldEarned += nz(p.getEarned());
                legacyCount++;
            }
            // 有旧账本就只汇总旧钱，不再叠加初始额度；全新池子才发 150 文 / 40 粒。
            if (legacyCount > 0) {
                coins = oldCoins;
                food = oldFood;
                named = oldNamed;
                sold = oldSold;
                earned = oldEarned;
            }
            bank = new PondPlayer();
            bank.setPid(COMMON_PID);
            bank.setName(COMMON_NAME);
            bank.setCoins(coins);
            bank.setFood(food);
            bank.setNamedCount(named);
            bank.setSoldCount(sold);
            bank.setEarned(earned);
            bank.setUpdatedAt(LocalDateTime.now());
            try {
                playerMapper.insert(bank);
            } catch (RuntimeException e) {
                PondPlayer again = playerMapper.selectById(COMMON_PID);
                if (again != null) return again;
                throw e;
            }
            if (legacyCount > 0) {
                playerMapper.update(null, new LambdaUpdateWrapper<PondPlayer>()
                        .setSql("coins = 0")
                        .setSql("food = 0")
                        .setSql("named_count = 0")
                        .setSql("sold_count = 0")
                        .setSql("earned = 0")
                        .ne(PondPlayer::getPid, COMMON_PID));
            }
            return bank;
        }
    }

    /** 取玩家身份：只用来认领鱼和显示称呼，钱食一律走公共账本。 */
    private PondPlayer ensure(String pid) {
        String clean = cleanPid(pid);
        PondPlayer p = playerMapper.selectById(clean);
        if (p != null) return p;
        PondPlayer fresh = new PondPlayer();
        fresh.setPid(clean);
        fresh.setName(playerName(clean));
        fresh.setCoins(0);
        fresh.setFood(0);
        fresh.setNamedCount(0);
        fresh.setSoldCount(0);
        fresh.setEarned(0);
        fresh.setUpdatedAt(LocalDateTime.now());
        try {
            playerMapper.insert(fresh);
            return fresh;
        } catch (RuntimeException e) {
            PondPlayer again = playerMapper.selectById(clean);
            if (again != null) return again;
            throw e;
        }
    }

    private static String cleanPid(String pid) {
        String p = pid == null ? "" : pid.trim();
        if (p.isEmpty() || p.length() > 48) {
            throw new IllegalArgumentException("身份标识不对，刷新页面重试");
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < p.length(); i++) {
            char c = p.charAt(i);
            if (Character.isLetterOrDigit(c) || c == '-' || c == '_') sb.append(c);
        }
        if (sb.isEmpty()) throw new IllegalArgumentException("身份标识不对，刷新页面重试");
        return sb.toString();
    }

    private static String cleanName(String raw) {
        String name = raw == null ? "" : raw.trim();
        if (name.isEmpty()) throw new IllegalArgumentException("题一个名字吧");
        if (name.length() > 8) throw new IllegalArgumentException("名字最多八个字");
        return name;
    }

    private static String shortId() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 16);
    }
}
