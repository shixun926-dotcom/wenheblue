package cn.wenheblue.blog.controller;

import cn.wenheblue.blog.service.SiteAuthService;
import cn.wenheblue.blog.common.BizException;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class StarSaveTest {
 @Test void separatesAccountsAndRejectsStaleWrites(){
  var db=new JdbcTemplate(new DriverManagerDataSource("jdbc:h2:mem:star;DB_CLOSE_DELAY=-1"));
  db.execute("CREATE TABLE star_save(pid VARCHAR(100) PRIMARY KEY, revision BIGINT NOT NULL, payload TEXT NOT NULL)");
  var auth=mock(SiteAuthService.class);
  var service=new StarSaveController(db,auth);
  for(String id:new String[]{"alice","bob"}){
   when(auth.requireUser(id)).thenReturn(new SiteAuthService.AuthUser(id,id,id,null));
   service.store("Bearer "+id,new StarSaveController.Save(0,id));
  }
  assertThrows(BizException.class,()->service.store("Bearer alice",new StarSaveController.Save(0,"bad")));
  service.store("Bearer alice",new StarSaveController.Save(1,"new"));
  assertThrows(BizException.class,()->service.store("Bearer alice",new StarSaveController.Save(1,"stale")));
  assertEquals("bob",service.load("Bearer bob").data().payload());
  assertEquals("new",service.load("Bearer alice").data().payload());
 }
}
