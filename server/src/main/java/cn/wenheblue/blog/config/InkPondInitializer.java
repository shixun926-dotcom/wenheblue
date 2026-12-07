package cn.wenheblue.blog.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * 墨池开池：第一次启动时放三尾无主鱼进去（青鲫 / 墨鲤 / 丹顶），
 * 让第一个进来的人有鱼可喂、有名可题。之后不再自动补鱼。
 */
@Component
@Order(110)
public class InkPondInitializer implements ApplicationRunner {

    private final JdbcTemplate jdbc;

    public InkPondInitializer(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM pond_fish", Integer.class);
            if (count != null && count > 0) {
                return;
            }
            seed("qingji", 46);
            seed("moli", 62);
            seed("danding", 38);
        } catch (Exception e) {
            // 表还没建好时静默跳过，下一次启动再补
        }
    }

    private void seed(String species, int growth) {
        jdbc.update("INSERT INTO pond_fish (id, species, name, owner_pid, owner_name, growth, eats) "
                        + "VALUES (?, ?, '', 'pond', '池', ?, ?)",
                UUID.randomUUID().toString().replace("-", "").substring(0, 16),
                species, growth, growth / 7);
    }
}
