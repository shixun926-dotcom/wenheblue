package cn.wenheblue.blog.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * 启动时开垦 100x100 共享世界（仅首次，farm_land 表为空时执行）。
 * 公共广场（45..54）zone=plaza 不可认领，其余 zone=field、status=wild。
 */
@Component
@Order(100)
public class GameWorldInitializer implements ApplicationRunner {

    private final JdbcTemplate jdbc;

    public GameWorldInitializer(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM farm_land", Integer.class);
            if (count != null && count > 0) {
                return;
            }
            int size = 100;
            int plazaMin = 45;
            int plazaMax = 54;
            List<Object[]> batch = new ArrayList<>(size * size);
            for (int y = 0; y < size; y++) {
                for (int x = 0; x < size; x++) {
                    boolean plaza = x >= plazaMin && x <= plazaMax && y >= plazaMin && y <= plazaMax;
                    batch.add(new Object[]{
                            String.format("F-%04d", y * size + x + 1),
                            x, y,
                            plaza ? "plaza" : "field",
                            plaza ? "plaza" : "wild"
                    });
                }
            }
            jdbc.batchUpdate(
                    "INSERT INTO farm_land (plot_no, x, y, zone, status) VALUES (?, ?, ?, ?, ?)",
                    batch);
        } catch (Exception e) {
            // 表结构未就绪等情况不阻塞启动，schema 初始化有 continue-on-error
        }
    }
}
