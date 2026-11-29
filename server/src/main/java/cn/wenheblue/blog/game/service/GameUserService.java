package cn.wenheblue.blog.game.service;

import cn.wenheblue.blog.domain.GameUser;
import cn.wenheblue.blog.domain.GameUserMapper;
import cn.wenheblue.blog.domain.WalletTxn;
import cn.wenheblue.blog.domain.WalletTxnMapper;
import cn.wenheblue.blog.game.dto.GameViews;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 用户与经济服务。
 * 金币规则：所有变动必须走 changeCoins（条件更新 + 唯一流水号），禁止其他模块直接改 coins 字段。
 */
@Service
public class GameUserService {

    private final GameUserMapper userMapper;
    private final WalletTxnMapper txnMapper;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    /** 登录失败限制：用户名 -> 窗口起点时间戳 / 失败次数，10 分钟内 5 次失败锁定 */
    private static final int FAIL_LIMIT = 5;
    private static final long FAIL_WINDOW_MS = 10 * 60 * 1000L;
    private final Map<String, long[]> loginFails = new ConcurrentHashMap<>();

    public GameUserService(GameUserMapper userMapper, WalletTxnMapper txnMapper) {
        this.userMapper = userMapper;
        this.txnMapper = txnMapper;
    }

    // ---------- 账号 ----------

    @Transactional
    public GameViews.AuthResult createGuest(String name) {
        String clean = cleanName(name, "请先落一个名字");
        GameUser u = new GameUser();
        u.setPid(UUID.randomUUID().toString());
        u.setName(clean);
        u.setIsGuest(1);
        u.setCoins(500);
        u.setXp(0);
        u.setLandCount(0);
        u.setToken(newToken());
        u.setLastSeenAt(LocalDateTime.now());
        userMapper.insert(u);
        return new GameViews.AuthResult(u.getToken(), viewOf(u));
    }

    /** 游客转正式账号：同一 pid，进度（金币/土地/仓库）自动绑定。 */
    @Transactional
    public GameViews.AuthResult register(String token, String username, String password) {
        GameUser u = requireUser(token);
        if (!u.isGuest()) {
            throw new IllegalStateException("你已经是正式玩家了");
        }
        String uname = cleanName(username, "请填写登录账号");
        if (uname.length() < 3 || uname.length() > 32) {
            throw new IllegalArgumentException("登录账号需要 3-32 个字符");
        }
        if (password == null || password.length() < 6 || password.length() > 40) {
            throw new IllegalArgumentException("密码需要 6-40 个字符");
        }
        GameUser exists = userMapper.selectList(new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<GameUser>()
                .eq(GameUser::getUsername, uname)).stream().findFirst().orElse(null);
        if (exists != null) {
            throw new IllegalStateException("这个账号已经被占用");
        }
        u.setUsername(uname);
        u.setPasswordHash(encoder.encode(password));
        u.setIsGuest(0);
        u.setToken(newToken());
        userMapper.updateById(u);
        return new GameViews.AuthResult(u.getToken(), viewOf(u));
    }

    @Transactional
    public GameViews.AuthResult login(String username, String password) {
        String uname = username == null ? "" : username.trim();
        if (blocked(uname)) {
            throw new IllegalStateException("失败次数过多，请 10 分钟后再试");
        }
        GameUser u = userMapper.selectList(new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<GameUser>()
                .eq(GameUser::getUsername, uname)).stream().findFirst().orElse(null);
        if (u == null || u.getPasswordHash() == null
                || !encoder.matches(password == null ? "" : password, u.getPasswordHash())) {
            recordFail(uname);
            throw new IllegalArgumentException("账号或密码不对");
        }
        clearFails(uname);
        u.setToken(newToken());
        u.setLastSeenAt(LocalDateTime.now());
        userMapper.updateById(u);
        return new GameViews.AuthResult(u.getToken(), viewOf(u));
    }

    // ---------- 凭证 ----------

    public GameUser requireUser(String token) {
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("请先进入农场");
        }
        GameUser u = userMapper.selectList(new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<GameUser>()
                .eq(GameUser::getToken, token)).stream().findFirst().orElse(null);
        if (u == null) {
            throw new IllegalArgumentException("登录状态已失效，请重新进入");
        }
        return u;
    }

    public GameUser requireRegistered(String token) {
        GameUser u = requireUser(token);
        if (u.isGuest()) {
            throw new IllegalStateException("游客只能逛，注册后才能动手");
        }
        return u;
    }

    // ---------- 经济（唯一入口） ----------

    /** 增加金币（delta >= 0）。幂等：bizNo 唯一。 */
    @Transactional
    public void addCoins(String pid, int delta, String reason) {
        if (delta < 0) {
            throw new IllegalArgumentException("addCoins 不能为负数");
        }
        int rows = userMapper.update(null, new LambdaUpdateWrapper<GameUser>()
                .setSql("coins = coins + " + delta)
                .eq(GameUser::getPid, pid));
        if (rows != 1) {
            throw new IllegalStateException("用户不存在");
        }
        recordTxn(pid, delta, reason);
    }

    /** 扣减金币（delta > 0），余额不足抛异常，事务回滚。 */
    @Transactional
    public void deductCoins(String pid, int delta, String reason) {
        if (delta <= 0) {
            throw new IllegalArgumentException("deductCoins 必须为正数");
        }
        int rows = userMapper.update(null, new LambdaUpdateWrapper<GameUser>()
                .setSql("coins = coins - " + delta)
                .eq(GameUser::getPid, pid)
                .apply("coins >= {0}", delta));
        if (rows != 1) {
            throw new IllegalStateException("金币不够");
        }
        recordTxn(pid, -delta, reason);
    }

    private void recordTxn(String pid, int delta, String reason) {
        GameUser fresh = userMapper.selectList(new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<GameUser>()
                .eq(GameUser::getPid, pid)).stream().findFirst().orElseThrow();
        WalletTxn txn = new WalletTxn();
        txn.setUserPid(pid);
        txn.setDelta(delta);
        txn.setBalanceAfter(fresh.getCoins());
        txn.setReason(reason);
        txn.setBizNo(UUID.randomUUID().toString());
        txnMapper.insert(txn);
    }

    /** 土地数 +1（带 MAX_LANDS 上限条件更新），返回影响行数。 */
    @Transactional
    public int incLand(String pid) {
        return userMapper.update(null, new LambdaUpdateWrapper<GameUser>()
                .setSql("land_count = land_count + 1")
                .eq(GameUser::getPid, pid)
                .apply("land_count < {0}", GameCatalog.MAX_LANDS));
    }

    /** 土地数 -1（下限 0）。 */
    @Transactional
    public void decLand(String pid) {
        userMapper.update(null, new LambdaUpdateWrapper<GameUser>()
                .setSql("land_count = land_count - 1")
                .eq(GameUser::getPid, pid)
                .apply("land_count > 0"));
    }

    /** 经验 +n（等级由 xp 推算）。 */
    @Transactional
    public void addXp(String pid, int delta) {
        if (delta <= 0) return;
        userMapper.update(null, new LambdaUpdateWrapper<GameUser>()
                .setSql("xp = xp + " + delta)
                .eq(GameUser::getPid, pid));
    }

    // ---------- 视图与工具 ----------

    public GameViews.UserView viewOf(GameUser u) {
        return new GameViews.UserView(u.getPid(), u.getName(), u.getUsername(),
                u.isGuest(), u.getCoins(), u.getXp(), u.level(), u.getLandCount());
    }

    private String newToken() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    private String cleanName(String raw, String fallbackMessage) {
        if (raw == null || raw.isBlank()) {
            throw new IllegalArgumentException(fallbackMessage);
        }
        String clean = raw.trim();
        if (clean.length() < 1 || clean.length() > 24) {
            throw new IllegalArgumentException("名字长度需要 1-24 个字符");
        }
        return clean;
    }

    private boolean blocked(String username) {
        long[] slot = loginFails.get(username);
        if (slot == null) return false;
        long base = slot[0];
        int count = (int) slot[1];
        if (System.currentTimeMillis() - base > FAIL_WINDOW_MS) {
            loginFails.remove(username);
            return false;
        }
        return count >= FAIL_LIMIT;
    }

    private void recordFail(String username) {
        loginFails.compute(username, (k, slot) -> {
            long now = System.currentTimeMillis();
            if (slot == null || now - slot[0] > FAIL_WINDOW_MS) {
                return new long[]{now, 1};
            }
            slot[1]++;
            return slot;
        });
    }

    private void clearFails(String username) {
        loginFails.remove(username);
    }
}
