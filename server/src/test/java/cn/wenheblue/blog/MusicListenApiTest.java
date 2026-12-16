package cn.wenheblue.blog;

import cn.wenheblue.blog.domain.GameUser;
import cn.wenheblue.blog.domain.GameUserMapper;
import cn.wenheblue.blog.domain.MusicListenMapper;
import cn.wenheblue.blog.domain.SiteSession;
import cn.wenheblue.blog.domain.SiteSessionMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import cn.wenheblue.blog.domain.MusicListen;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** 音乐听取次数接口：未登录 401、每次开始记一次、按账号隔离。 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=jdbc:h2:mem:music-listen-test;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1",
        "spring.sql.init.mode=always"
})
class MusicListenApiTest {

    private static final String PID_A = "pid-music-test-a";
    private static final String PID_B = "pid-music-test-b";
    private static final String TOKEN_A = "tk-music-test-a";
    private static final String TOKEN_B = "tk-music-test-b";

    @Autowired
    private TestRestTemplate rest;
    @Autowired
    private GameUserMapper users;
    @Autowired
    private SiteSessionMapper sessions;
    @Autowired
    private MusicListenMapper listens;

    @BeforeEach
    void seed() {
        sessions.deleteById(TOKEN_A);
        sessions.deleteById(TOKEN_B);
        listens.delete(new LambdaQueryWrapper<MusicListen>().in(MusicListen::getUserPid, PID_A, PID_B));
        users.deleteById(PID_A);
        users.deleteById(PID_B);
        seedUser(PID_A, "music_test_a", TOKEN_A);
        seedUser(PID_B, "music_test_b", TOKEN_B);
    }

    private void seedUser(String pid, String username, String token) {
        GameUser user = new GameUser();
        user.setPid(pid);
        user.setName(username);
        user.setUsername(username);
        user.setIsGuest(0);
        user.setCreatedAt(LocalDateTime.now());
        users.insert(user);

        SiteSession session = new SiteSession();
        session.setToken(token);
        session.setUserPid(pid);
        session.setCreatedAt(LocalDateTime.now());
        session.setExpiresAt(LocalDateTime.now().plusDays(1));
        sessions.insert(session);
    }

    private HttpHeaders headers(String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        if (token != null) {
            headers.setBearerAuth(token);
        }
        return headers;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> body(ResponseEntity<Map> response) {
        return (Map<String, Object>) response.getBody();
    }

    @SuppressWarnings("unchecked")
    private long number(Map<String, Object> body, String key) {
        Map<String, Object> data = (Map<String, Object>) body.get("data");
        return ((Number) data.get(key)).longValue();
    }

    private ResponseEntity<Map> listen(String token, String slug) {
        return rest.exchange("/api/music/listen", HttpMethod.POST,
                new HttpEntity<>(Map.of("slug", slug), headers(token)), Map.class);
    }

    private ResponseEntity<Map> summary(String token, String slug) {
        String url = "/api/music/listens" + (slug == null ? "" : "?slug=" + slug);
        return rest.exchange(url, HttpMethod.GET, new HttpEntity<>(headers(token)), Map.class);
    }

    @Test
    void guestIsRejectedWith401() {
        ResponseEntity<Map> post = listen(null, "ge-qian");
        assertThat(post.getStatusCode().value()).isEqualTo(401);
        assertThat(body(post).get("code")).isEqualTo(4010);

        ResponseEntity<Map> get = summary(null, null);
        assertThat(get.getStatusCode().value()).isEqualTo(401);
    }

    @Test
    void eachPlayStartCountsAndIsIsolatedPerAccount() {
        assertThat(number(body(summary(TOKEN_A, null)), "total")).isZero();

        Map<String, Object> first = body(listen(TOKEN_A, "ge-qian"));
        assertThat(((Number) first.get("code")).intValue()).isZero();
        assertThat(number(first, "total")).isEqualTo(1);
        assertThat(number(first, "track")).isEqualTo(1);

        Map<String, Object> second = body(listen(TOKEN_A, "ge-qian"));
        assertThat(number(second, "total")).isEqualTo(2);
        assertThat(number(second, "track")).isEqualTo(2);

        Map<String, Object> other = body(listen(TOKEN_A, "xu-ni"));
        assertThat(number(other, "total")).isEqualTo(3);
        assertThat(number(other, "track")).isEqualTo(1);

        Map<String, Object> query = body(summary(TOKEN_A, "ge-qian"));
        assertThat(number(query, "total")).isEqualTo(3);
        assertThat(number(query, "track")).isEqualTo(2);

        // 另一账号互不影响
        Map<String, Object> accountB = body(summary(TOKEN_B, null));
        assertThat(number(accountB, "total")).isZero();
    }

    @Test
    void invalidSlugIsRejectedWithoutRecording() {
        ResponseEntity<Map> bad = listen(TOKEN_A, "../etc/passwd");
        assertThat(bad.getStatusCode().value()).isEqualTo(400);
        assertThat(body(bad).get("code")).isEqualTo(4000);
        assertThat(number(body(summary(TOKEN_A, null)), "total")).isZero();
    }
}
