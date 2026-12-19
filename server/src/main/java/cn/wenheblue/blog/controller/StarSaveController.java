package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.common.ApiResponse;
import cn.wenheblue.blog.common.BizException;
import cn.wenheblue.blog.service.SiteAuthService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.dao.DuplicateKeyException;

@RestController
@RequestMapping("/api/star-save")
public class StarSaveController {
    private final JdbcTemplate db;
    private final SiteAuthService auth;
    public StarSaveController(JdbcTemplate db, SiteAuthService auth) {
        this.db = db;
        this.auth = auth;
    }

    public record Save(long revision, String payload) {}

    @GetMapping
    public ApiResponse<Save> load(@RequestHeader(value="Authorization",required=false) String token) {
        var pid = auth.requireUser(SiteAuthService.parseToken(token)).pid();
        var rows = db.query("SELECT revision,payload FROM star_save WHERE pid=?",
            (rs,i) -> new Save(rs.getLong(1),rs.getString(2)), pid);
        return ApiResponse.ok(rows.isEmpty() ? new Save(0, "") : rows.get(0));
    }

    @PostMapping
    public ApiResponse<Long> store(@RequestHeader(value="Authorization",required=false) String token,
                                   @RequestBody Save save) {
        var pid = auth.requireUser(SiteAuthService.parseToken(token)).pid();
        if (save.payload()==null || save.payload().length()>12000 || save.revision()<0)
            throw new BizException("存档格式不正确");
        try {
            int count = save.revision()==0
                ? db.update("INSERT INTO star_save(pid,revision,payload) VALUES(?,1,?)",pid,save.payload())
                : db.update("UPDATE star_save SET revision=revision+1,payload=? WHERE pid=? AND revision=?",
                    save.payload(),pid,save.revision());
            if (count==1) return ApiResponse.ok(save.revision()+1);
        } catch (DuplicateKeyException conflict) {
            // Another device created the first snapshot.
        }
        throw new BizException("其他窗口已更新存档，请刷新");
    }
}
