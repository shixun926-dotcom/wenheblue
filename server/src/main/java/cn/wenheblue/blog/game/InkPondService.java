package cn.wenheblue.blog.game;

import cn.wenheblue.blog.domain.PondFish;
import cn.wenheblue.blog.domain.PondFishMapper;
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
 * 墨池：一片所有人共用的池塘。
 *
 * 规则
 * - 池中最多三十尾；鱼有养主，只有养主能卖，任何人都能喂、能给无名的鱼题名；
 * - 无主鱼（owner = "pond"）是池子自带的，只可喂与题名，不可卖；
 * - 铜钱与鱼食按 pid 记账，pid 由前端生成并持久化，不做密码校验（与留言板同级的安全要求）；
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
    private final AtomicLong revision = new AtomicLong();

    public InkPondService(PondFishMapper fishMapper, PondPlayerMapper playerMapper) {
        this.fishMapper = fishMapper;
        this.playerMapper = playerMapper;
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
        PondPlayer me = ensure(pid);
        return new PondViews.PondState(revision.get(), System.currentTimeMillis(),
                MAX_FISH, fishes(pid), meView(me), List.of());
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

    /** 撒食：默认一把五粒，也可单粒（点水面）；逐粒喂给当前最瘦的一尾，每粒 +7。 */
    @Transactional
    public PondViews.PondState scatter(String pid, int wanted) {
        PondPlayer me = ensure(pid);
        if (me.getFood() == null || me.getFood() <= 0) {
            throw new IllegalStateException("鱼食已尽，去鱼市添些");
        }
        List<PondFish> rows = fishMapper.selectList(new LambdaQueryWrapper<PondFish>());
        if (rows.isEmpty()) {
            throw new IllegalStateException("池中还没有鱼");
        }
        int cap = wanted <= 0 ? SCATTER_SIZE : Math.min(wanted, SCATTER_SIZE);
        int pellets = Math.min(cap, me.getFood());
        List<PondViews.Meal> meals = new ArrayList<>();
        for (int i = 0; i < pellets; i++) {
            PondFish thinnest = null;
            for (PondFish f : rows) {
                if (f.getGrowth() >= 100) continue;
                if (thinnest == null || f.getGrowth() < thinnest.getGrowth()) thinnest = f;
            }
            if (thinnest == null) break;
            int gain = Math.min(FEED_GAIN, 100 - thinnest.getGrowth());
            thinnest.setGrowth(thinnest.getGrowth() + gain);
            thinnest.setEats((thinnest.getEats() == null ? 0 : thinnest.getEats()) + 1);
            thinnest.setUpdatedAt(LocalDateTime.now());
            fishMapper.updateById(thinnest);
            meals.add(new PondViews.Meal(thinnest.getId(), gain));
        }
        if (meals.isEmpty()) {
            throw new IllegalStateException("鱼都吃饱了，等它们长大些再喂");
        }
        int used = meals.size();
        int rowsAffected = playerMapper.update(null, new LambdaUpdateWrapper<PondPlayer>()
                .setSql("food = food - " + used)
                .eq(PondPlayer::getPid, me.getPid())
                .ge(PondPlayer::getFood, used));
        if (rowsAffected != 1) {
            throw new IllegalStateException("鱼食不够了");
        }
        bump();
        return state(pid, meals);
    }

    /** 题名：只给还没有名字的鱼，先到先得。 */
    @Transactional
    public PondViews.PondState name(String pid, String fishId, String raw) {
        PondPlayer me = ensure(pid);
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
                .eq(PondPlayer::getPid, me.getPid()));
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

    /** 卖鱼：只有养主可以卖，按成长与是否有名计价。 */
    @Transactional
    public PondViews.PondState sell(String pid, String fishId) {
        PondPlayer me = ensure(pid);
        PondFish fish = requireFish(fishId);
        if (POND_OWNER.equals(fish.getOwnerPid())) {
            throw new IllegalStateException("这是池子自带的鱼，放回水里吧");
        }
        if (!me.getPid().equals(fish.getOwnerPid())) {
            throw new IllegalStateException("只能卖自己养的鱼");
        }
        int price = value(fish);
        fishMapper.deleteById(fish.getId());
        playerMapper.update(null, new LambdaUpdateWrapper<PondPlayer>()
                .setSql("coins = coins + " + price)
                .setSql("sold_count = sold_count + 1")
                .setSql("earned = earned + " + price)
                .eq(PondPlayer::getPid, me.getPid()));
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
        if (!pay(me.getPid(), sp.price())) {
            throw new IllegalStateException("铜钱不够");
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

    /** 买鱼食：十文二十粒。 */
    @Transactional
    public PondViews.PondState buyFood(String pid) {
        PondPlayer me = ensure(pid);
        if (!pay(me.getPid(), FOOD_PACK_COST)) {
            throw new IllegalStateException("铜钱不够");
        }
        playerMapper.update(null, new LambdaUpdateWrapper<PondPlayer>()
                .setSql("food = food + " + FOOD_PACK_SIZE)
                .eq(PondPlayer::getPid, me.getPid()));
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

    private PondViews.PondState state(String pid, List<PondViews.Meal> meals) {
        PondPlayer me = ensure(pid);
        return new PondViews.PondState(revision.get(), System.currentTimeMillis(),
                MAX_FISH, fishes(pid), meView(me), meals);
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

    private PondViews.MeView meView(PondPlayer p) {
        return new PondViews.MeView(p.getPid(), displayName(p),
                nz(p.getCoins()), nz(p.getFood()),
                nz(p.getNamedCount()), nz(p.getSoldCount()), nz(p.getEarned()));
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

    /** 取玩家，没有就开户：初始 150 文、40 粒食。 */
    private PondPlayer ensure(String pid) {
        String clean = cleanPid(pid);
        PondPlayer p = playerMapper.selectById(clean);
        if (p != null) return p;
        PondPlayer fresh = new PondPlayer();
        fresh.setPid(clean);
        fresh.setName(playerName(clean));
        fresh.setCoins(START_COINS);
        fresh.setFood(START_FOOD);
        fresh.setNamedCount(0);
        fresh.setSoldCount(0);
        fresh.setEarned(0);
        fresh.setUpdatedAt(LocalDateTime.now());
        try {
            playerMapper.insert(fresh);
            return fresh;
        } catch (RuntimeException e) {
            // 并发下另一个请求已开户，直接读回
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
