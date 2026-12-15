# 徽章系统上线说明

本次改动涉及前后端与数据库三处，必须**后端 jar、数据库表、前端产物三者一并上线**，否则前端会调用不存在的接口（表现为徽章区一直空、弹窗从不出现）。

## 改动清单

后端新增：
- `domain/UserBadge.java` / `UserBadgeMapper.java` —— 用户已获得徽章
- `domain/BadgeEvent.java` / `BadgeEventMapper.java` —— 行为埋点流水
- `badge/BadgeCatalog.java` —— 45 枚徽章规则目录（服务端权威）
- `badge/BadgeService.java` —— 判定、幂等授予、佩戴/展示管理
- `controller/BadgeController.java` —— `/api/badges/*` 接口
- `AuthController` / `CommentController` / `PostLikeController` —— 注册、登录、头像、评论、点赞处埋点
- `config/BlogProperties.java` + `application.yml` —— 人工授予令牌配置

前端新增/改动：
- `src/lib/badges.ts` —— 45 枚展示目录（名称、条件、图片）
- `src/lib/badgeStore.ts` —— 徽章状态 + 解锁弹窗队列
- `src/lib/api.ts` —— 徽章接口封装
- `src/components/BadgeUnlockModal.vue` —— 成就达成弹窗
- `src/components/BadgeEggs.vue` —— 隐藏彩蛋触发点
- `src/pages/ProfilePage.vue` —— 个人页徽章区（展示中 / 展开全部 / 详情）
- `src/pages/PostDetailPage.vue` / `ThemeToggle.vue` / `router.ts` / `App.vue` —— 埋点接入
- `public/assets/badges/` —— `icons/` 下 45 张 512×512 透明徽章图形 PNG（由 `badges-final` 裁切标准化，`make_badge_icons.py` 生成）+ manifest.json。徽章本体作图形展示，名称与解锁条件由 HTML 文字渲染（中英双语），不再烧进图片。

数据库新增两张表：`user_badge`、`badge_event`。

## 一、数据库（生产 MySQL，先做）

登录生产机，在 `wenhe_blog` 库执行 `server/src/main/resources/schema-mysql.sql` 末尾新增的两段建表语句。可直接整份重跑（全部 `CREATE TABLE IF NOT EXISTS`，幂等，不会破坏现有数据）：

```bash
mysql -u root -p wenhe_blog < schema-mysql.sql
```

只需确认两张表存在：

```bash
mysql -u root -p wenhe_blog -e "SHOW TABLES LIKE 'user_badge'; SHOW TABLES LIKE 'badge_event';"
```

> 提示：`schema-mysql.sql` 里 download_resource 等 INSERT 用了 `WHERE NOT EXISTS`，重复执行安全。若执行时报已存在索引/列，可忽略，以两张表建立为准。

## 二、后端 jar

本地已构建：`server/target/blog-server-1.0.0.jar`。上传并重启：

```bash
# 本地（PowerShell 或 Git Bash）
scp server/target/blog-server-1.0.0.jar wenheblue:/tmp/

# 服务器
sudo systemctl stop blog-server
cd /opt/wenheblue/server
cp blog-server-1.0.0.jar blog-server-1.0.0.jar.bak-$(date +%Y%m%d%H%M)
cp /tmp/blog-server-1.0.0.jar .
chown www-data:www-data blog-server-1.0.0.jar
sudo systemctl start blog-server
sudo systemctl status blog-server     # 确认 active (running)
```

**人工授予令牌**：`/api/badges/grant` 默认关闭。需要开启时，把令牌写入环境文件 `/etc/wenheblue/env`（systemd 已通过 `EnvironmentFile` 加载）：

```
BADGE_ADMIN_TOKEN=换成一段随机长字符串
```

改完 `systemctl restart blog-server`。调用示例：

```bash
curl -X POST https://wenheblue.cn/api/badges/grant \
  -H "Content-Type: application/json" \
  -H "X-Badge-Admin-Token: 你的令牌" \
  -d '{"account":"某人@example.com","badgeId":20}'
```

## 三、前端产物

沿用 `dist.new` 原子切换流程：

```bash
# 本地构建（已完成，产物在 frontend/dist）
cd frontend && npm run build

# 上传并原子切换
tar czf - -C frontend/dist . | ssh wenheblue "cd /var/www/wenheblue && \
  rm -rf dist.new && mkdir dist.new && tar xzf - -C dist.new && \
  rm -rf dist.bak && mv dist dist.bak && mv dist.new dist && \
  chown -R www-data:www-data dist"

# 服务器 reload
sudo nginx -t && sudo systemctl reload nginx
```

> 注意历史踩坑：`ssh` 后必须先 `cd /var/www/wenheblue`，否则 `mv dist dist.bak` 在 `/root` 下执行，站点看起来成功但仍是旧版。

## 四、上线后冒烟验证

1. 未登录访问 `https://wenheblue.cn/api/badges/mine` → 返回 `code:4010`（接口已挂载）。
2. 登录后在个人页 `/zh/me`：徽章区显示「已获得 1 / 45」起步，注册用户自动拥有「初次相遇」。
3. 阅读一篇文章 → 触发「翻开第一页」解锁弹窗；刷新个人页能看到该徽章。
4. 个人页徽章区默认只展示首行已佩戴徽章；点击「展开全部徽章」显示全部 45 枚，未获得项为暗色，点击弹出详情。首行徽章仍可点击取消展示。
5. 切换主题、访问不同栏目、点击页面角落的隐藏爪印 → 对应隐藏/彩蛋徽章解锁。
6. `systemctl status blog-server` 保持 active，无异常重启。

## 回滚

- 前端：`cd /var/www/wenheblue && rm -rf dist && mv dist.bak dist && chown -R www-data:www-data dist && nginx -s reload`
- 后端：把备份 jar `blog-server-1.0.0.jar.bak-*` 覆盖回去并 `systemctl restart blog-server`。
- 数据库：两张新表为空不影响旧功能，可保留；如需彻底回滚 `DROP TABLE user_badge; DROP TABLE badge_event;`（注意会清空所有用户徽章）。

## 已知边界（人工授予徽章）

以下 15 枚因站点暂无对应功能，规则标记为 MANUAL，**不会自动解锁**，需通过上述 `/api/badges/grant` 按账号授予：

- 内容贡献类全部 6 枚（拾遗者、灵感提供者、文字校对官、幕后共建者、特邀作者、特别鸣谢）—— 依赖纠错/投稿/选题流程
- 知音、言之有物、妙语连珠、深度交流 —— 依赖「博主回复 / 评论点赞 / 优质评论标记」功能
- 最初的伙伴、百篇见证者、周年见证者、冬日来信、新岁相逢 —— 依赖运营侧身份/活动判断

其余 30 枚为自动判定：注册、头像、阅读（1/5/20/50/100 篇）、评论（1/5/20/50/100 条）、点赞、收藏、访问天数（3/15/50/100 天）、注册时长（30 天 / 1/2/3 年）、6 个彩蛋、探索页面、主题切换。

> 说明：站点当前没有「收藏文章」功能，徽章 5（心有所属）的埋点入口已预留（eventKey=`bookmark`），待前端加收藏按钮后即会自动判定；在加按钮前可用人工授予兜底。
