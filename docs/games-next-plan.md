# 共享农场（重建版）· 设计方案

2026-11-29 起草，同日完成旧版拾穗庄移除。本方案基于用户提供的 GPT 产品方案（完整 PRD 已存档于 `docs/shared-farm-prd.md`），并适配本站现有技术栈与站点结构。

## 1. 定位：一次重建，而非新游戏

被移除的拾穗庄正是 GPT 方案的微缩实现（96 块田、token 身份、异步生长、留言牌）。本次按 PRD 做规模化重建：**共享大地图 + 农场 + 牧场 + 市场 + 经济系统**。slug 建议沿用 `shared-farm`，保持 `/games/shared-farm/` 路径连续，旧页面已删除、无缓存包袱。

## 2. 整体结构

```text
站点壳（不动）
  /games 列表页 ──► /games/shared-farm 详情页（iframe 嵌入，aspect 16/10）
                        └► frontend/public/games/shared-farm/
                              index.html（游戏本体，独立单页）
                              ├─ Canvas 2D 世界地图（拖拽缩放，视口按需渲染）
                              ├─ 游戏内五大页签：世界地图/我的农场/我的牧场/市场/我的
                              └─ src/ 下独立 JS 模块（不进站点构建，静态自包含）

后端（扩展现有 Spring Boot 单体）
  cn.wenheblue.blog.game  ← 游戏独立包，与博客代码隔离
  ├─ user      游客 token / 注册登录（BCrypt）/ 进度绑定
  ├─ world     地图查询 / 地块认领（条件更新防并发）
  ├─ farm      播种 / 异步成长（服务器时间）/ 收获
  ├─ ranch     动物购买 / 离线产出（二期）
  ├─ inventory 仓库 / 数量锁定
  ├─ market    挂单 / 购买 / 交易流水（二期）
  ├─ social    告示牌 / 留言 / 点赞
  ├─ economy   金币账户 / 流水（统一入口 EconomyService）
  └─ admin     数据管理
```

技术栈在 PRD 基础上做四项裁剪（第 8 节）。

## 3. 内容与交互走向

**主链路**：游客打开 → 浏览 100×100 世界地图（公共中心区出生）→ 点任意地块看告示牌与主人 → 注册/登录（游客进度可绑定）→ 免费认领首块地 → 播种 → 关页离线 → 回来按服务器时间收获 → 仓库 → 向系统出售得金币 → 留言/访问他人农场 → （二期）买动物、挂单交易。

**地块交互**：未认领（灰地 + 空牌）→ 点击认领（二次确认）；已认领（主人色牌 + 作物精灵图）→ 访客只读 + 留言；自己的地 → 种植/收获/升级面板。

**告示牌**：每地一块牌，主人公告 + 访客留言（限频，单地 100 条上限），头像昵称时间，可点赞、可删自己的。

## 4. 视觉风格

- **地图**：俯视像素风（PRD 决策 A，用户已选）——方格清晰、适合万级地块与批量 tileset 复用。
- **站点层**：游戏嵌在 v5 星夜玻璃壳内，容器沿用 `.glass`；游戏本体内部用独立的像素风 UI（深蓝夜空底、星芒金 `#f2c45c` 点缀），与站点调性衔接但保持游戏自己的画面语言。
- **地图规模（待用户确认）**：推荐 **100×100 起步 + 视口按需渲染**（PRD 最终配置）；备选分区扩张（先开 50×50，逐步解锁新区块）。万级数据量下 Canvas 视口渲染两者成本相同，仅数据库行数不同，故默认按 100×100 设计表结构。

## 5. 需要新增的资源

| 类型 | 位置 | 清单 |
| --- | --- | --- |
| 游戏本体 | `frontend/public/games/shared-farm/` | index.html + JS 模块（地图渲染/交互/UI） |
| 像素 tileset | 同上 `img/` | 地块底图（荒地/耕地/各生长阶段）、公共区建筑、告示牌、农舍、围栏等装饰 |
| 作物精灵图 | 同上 | 6 种作物 × 4 生长阶段（小麦/胡萝卜/土豆/玉米/番茄/草莓） |
| 动物精灵图（二期） | 同上 | 鸡/鸭/羊/牛 + 产出物图标 |
| UI 图标 | 同上 | 金币、仓库、种子袋、导航图标 |
| games.json 条目 | `frontend/content/games.json` | 追加 shared-farm（新 summary/tags：多人共享、异步挂机、像素经营） |
| 后端代码 | `server/.../game/` 各模块 | Controller/Service/Mapper/domain |
| 表结构 | `schema.sql` / `schema-mysql.sql` | 双库文件沿用现有模式 |
| 文档 | `docs/` | PRD（已存）+ 后续实施规格 |

一期精简表集（PRD 18 表 → 一期 9 张，二期补足）：`game_user`（账号+游客+等级+钱包余额，小规模下合并 profile/wallet）、`wallet_transaction`、`game_world`、`farm_land`、`land_message`（留言+公告合一，加 type 字段）、`crop_config`、`land_crop`、`item_config`、`player_inventory`。二期追加：`animal_config`、`player_animal`、`market_listing`、`market_transaction`、`farm_building`、`game_log`。

## 6. 技术适配决策（对 PRD 的四项裁剪）

| PRD 建议 | 本站落地 | 理由 |
| --- | --- | --- |
| Redis 缓存 | 不引入，用 `version` 乐观锁 + DB | 个人站点流量小，H2/MySQL 单实例足够；PRD 的并发控制全靠条件 UPDATE，本就不依赖 Redis |
| Spring Security + JWT | 沿用旧 Farmer 模式：匿名 token + BCrypt 密码哈希 + 登录失败限制 | 游戏独立于站点账号体系，全量 Security 框架过重 |
| Tailwind CSS | 游戏内独立 CSS，站点壳不动 | 站点已有 design tokens，游戏本体是 iframe 内自包含页面 |
| 阿里云 OSS | 不新增，游戏贴图随静态目录分发 | 像素图体积小；站点已有 UploadController 处理评论图 |

保留不动：**服务器时间为唯一时间源、条件 UPDATE 防并发认领/防重复收获、金币整数化 + 唯一流水号、同事务保证交易原子性**（PRD 第十一节，照单全收）。

## 7. 分期与一期范围

- **一期（建议）**：PRD 阶段一 + 阶段二合并——世界地图（Canvas 拖缩放）+ 认领 + 告示牌 + 账号/游客绑定 + 种植收获仓库出售。理由：站点游戏入口讲究「点开即玩」，只有地图没有经营闭环留不住人。
- **二期**：牧场 + 玩家市场挂单交易。
- **三期**：等级/土地升级/建筑/装饰/排行榜。

## 8. 删除项 ↔ 新增项对应关系（更新版）

| 删除项（2026-11-29 已完成） | 新增项（本方案） |
| --- | --- |
| games.json 中旧拾穗庄条目 | 追加同 slug 新条目，summary/tags/aspect 更新 |
| `public/games/shared-farm/`（水墨版 96 田） | 同路径全新 Canvas 像素版 + tileset 资源 |
| Farm* 5 类（Controller×2/Service/Initializer/DTO） | `game` 包下 world/farm/social/user/economy 模块（职责扩展） |
| Farmer/Planting/Plot/Board 8 个 domain/Mapper | `game_user/farm_land/land_crop/land_message` 等新实体 |
| 农场 4 表（farmer 等） | 一期 9 张新表（表名全新，不冲突） |
| docs 两篇旧农场文档 | `docs/shared-farm-prd.md`（GPT PRD 存档）+ 本方案 |
| 存量库 DROP SQL | 仍适用（老表名与新表不冲突，可直接 DROP 后建新表） |

**复用经验**：旧版验证过的 token 身份、服务器时间异步生长、乐观锁更新、留言时间戳模式全部平移进新实现。

## 9. 实施记录（2026-11-29 一期已落地）

按确认口径执行：**地图 100×100，一期合并 PRD 阶段一 + 阶段二**（世界地图 + 认领 + 告示牌 + 账号 + 种植收获仓库出售）。

### 9.1 后端（`server/`）

- 新增包 `cn.wenheblue.blog.game`（controller / service / dto）；实体与 Mapper 放入既有 `domain` 包以适配 `@MapperScan`。
- 实建 **6 张表**（较方案 9 表精简：作物/物品配置改为 `GameCatalog` 代码常量，不建 `crop_config` / `item_config`）：
  `game_user`、`wallet_txn`、`farm_land`、`land_crop`、`land_message`、`player_inventory`。
- 接口（前缀 `/api/game`）：
  - 账号：`POST /auth/guest`、`POST /auth/register`、`POST /auth/login`、`GET /auth/me`
  - 世界：`GET /world`（视口，≤40×40）、`GET /land/{no}`、`POST /land/{no}/claim`、`POST /land/{no}/abandon`
  - 农场：`GET /catalog`、`GET /me/state`、`POST /land/{no}/plant`、`POST /land/{no}/harvest`、`POST /shop/buy`、`POST /shop/sell`
  - 社交：`GET|POST /land/{no}/messages`、`POST /land/{no}/notice`、`GET|POST /world-board`、`POST /messages/{id}/like`、`DELETE /messages/{id}`
- 并发与一致性：
  - 认领：`UPDATE … WHERE owner_pid IS NULL` 按影响行数判定；失败事务回滚自动退币
  - 播种：`UNIQUE(plot_no)` 兜底；收获：条件删除（`mature_at <= now`）后入库、同事务，防重复收获
  - 金币：唯一入口 `GameUserService.addCoins/deductCoins`，条件扣减 + `wallet_txn` 唯一流水
  - 登录失败限制 10 分钟 5 次；密码 BCrypt
- 启动：`GameWorldInitializer` 首次播种 10,000 格（广场 45..54 标记 `plaza`，不可认领）。

### 9.2 前端（`frontend/public/games/shared-farm/index.html`）

- 单文件自包含（HTML + CSS + 原生 JS），Canvas 2D 渲染 100×100 世界：
  视口按需拉取、拖拽/滚轮/双指缩放、每 10 格分隔线、程序化荒地装饰（树/石/灌木/水塘）、
  矢量绘制作物三态（幼苗/生长/成熟按作物区分）、广场喷泉与摊位、告示牌显示主人名。
- 交互：入场（游客 / 登录）、认领（首块免费、之后 200 币、上限 5 块）、播种、收获、
  写公告、留言/点赞/删除、商店买种、仓库出售、我的农场列表、坐标跳转、游客注册绑定进度。
- 隐藏调试参数：`?token= &x= &y= &z= &plot= &tab= &api= &debug=1`。

### 9.3 验证记录

- `mvn -DskipTests package` 通过；`npm run build` 通过，`dist/games/shared-farm/index.html` 已产出。
- API 冒烟（独立 H2 测试库）：游客浏览→注册→认领（首块免费/第二块扣 200）→买种→播种→未熟拒收→成熟收获→重复收获拒绝→出售入账→留言/公告→频率限制；
  并发认领同一地块仅一人成功；广场不可认领；越权操作被拒；重名注册被拒；错误密码计次。
- 界面验证（Edge 无头截图）：桌面 1440px、移动 390px 均正常；站内 `/zh/games/shared-farm` iframe 嵌入正常。

### 9.4 未纳入一期（二期）

牧场养殖、玩家市场挂单交易、等级/土地升级、农场建筑与装饰、排行榜、世界公告板前端入口（后端接口已就绪）。

## 10. 后续可选优化

1. `GET /world` 当前全量取 `land_crop` 再内存过滤，种植量增长后改为按视口 `IN` 查询或冗余坐标列。
2. 点赞未做用户级去重（仅前端本地去重），可加 `land_message_like` 表。
3. 留言无敏感词与管理后台，需要时可复用站点评论的审核机制。
4. 地图扩展到 200×200 时建议增加区块（chunk）缓存与更远的缩放层级。

## 11. 上线记录（2026-11-29）

### 11.1 发布前的关键修复

同源部署时接口基址被写成了空串，线上会请求 `/world` 而不是 `/api/game/world`（返回 SPA 的 index.html，JSON 解析失败→入场窗反复弹出）。已改为 `?api` 缺省时返回 `/api/game`，`file://` 打开仍回退 `http://localhost:8080/api/game`。**这类 bug 本地静态服务器（带 `?api=` 参数）复现不到，只能靠同源环境暴露。**

同时清掉了 `schema.sql` / `schema-mysql.sql` 里迁移期遗留的 4 条 `DROP TABLE IF EXISTS farm_*`——旧表已在首次启动清空，生产启动脚本不应长期挂着删表语句。

### 11.2 发布步骤（阿里云 ECS `123.57.251.139`）

```bash
# 本机（无 rsync，用 tar over ssh）
cd frontend && npm run build
cd ../server && mvn -DskipTests package

# 静态站：先落到 dist.new 再原子切换，旧目录留作 dist.bak
tar czf - -C frontend/dist . | ssh wenheblue "set -e; rm -rf /var/www/wenheblue/dist.new; mkdir -p /var/www/wenheblue/dist.new; \
  tar xzf - -C /var/www/wenheblue/dist.new; rm -rf /var/www/wenheblue/dist.bak; \
  mv /var/www/wenheblue/dist /var/www/wenheblue/dist.bak; mv /var/www/wenheblue/dist.new /var/www/wenheblue/dist; \
  chown -R www-data:www-data /var/www/wenheblue/dist; chmod -R a+rX /var/www/wenheblue/dist"

# 后端：传 .new → 停服 → 换 jar → 起服（旧 jar 备份为 .jar.bak）
scp target/blog-server-1.0.0.jar wenheblue:/opt/wenheblue/server/blog-server-1.0.0.jar.new
ssh wenheblue "cd /opt/wenheblue/server; systemctl stop blog-server; mv blog-server-1.0.0.jar.new blog-server-1.0.0.jar; \
  chown www-data:www-data blog-server-1.0.0.jar; systemctl start blog-server"
```

表结构无需手工执行：prod profile 下 `spring.sql.init.mode=always` 会跑 `schema-mysql.sql`，6 张 `game_*` 表 `CREATE TABLE IF NOT EXISTS` 自动建好；`GameWorldInitializer` 检测 `farm_land` 为空后播种 10,000 格（广场 45..54 为 `plaza` 不可认领）。

### 11.3 回滚

```bash
# 静态站
ssh wenheblue "rm -rf /var/www/wenheblue/dist.broken && mv /var/www/wenheblue/dist /var/www/wenheblue/dist.broken && mv /var/www/wenheblue/dist.bak /var/www/wenheblue/dist"
# 后端
ssh wenheblue "cd /opt/wenheblue/server && systemctl stop blog-server && cp -a blog-server-1.0.0.jar.bak blog-server-1.0.0.jar && systemctl start blog-server"
```

### 11.4 上线验证

- 服务：`systemctl is-active blog-server` → active，日志 `Started BlogApplication in 14.8s`，无启动异常（唯一 ERROR 是爬虫扫 `/api/mcp` 的 404）。
- 接口（公网 IP）：`/api/game/catalog`、`/api/game/world`、`/api/game/land/F-4949` 均 `code:0`；世界返回 `plaza` 区块正确。
- 全链路（公网 IP 实跑）：游客 → 注册 → 认领 F-0101 → 买小麦种子（500→495）→ 播种 → 地块详情/`me/state` 回读一致；**测试数据已用 SQL 清空，线上为 0 用户 / 0 认领 / 0 作物的干净世界**。
- 页面：`/zh/games/shared-farm` 详情页 200，列表页 200，iframe 内游戏正常渲染（经 SSH 隧道 + Host 改写截图核验；本机杀软拦截了直连该 IP 的浏览器访问，与站点无关）。
- 入口：`frontend/content/games.json` 已含 `shared-farm`，导航「游戏」→ 列表可见。

### 11.5 已知情况

- 域名 `wenheblue.cn` 的 80/443 仍被阿里云 ICP 网关拦截（HTTP 403、HTTPS 握手失败），当前线上入口是 `http(s)://123.57.251.139`；备案通过后无需改动，域名与新站点自动生效。
- 生产 `dist.bak`、`blog-server-1.0.0.jar.bak` 各保留一份上一版，占约 41MB，确认稳定后可删。

## 12. 美术重制（2026-11-29，已上线）

按「Cozy Retro Pixel Art」规范把渲染层整体重写，玩法与接口未变。完整实现规范见 `docs/shared-farm-art-spec.md`。

- **管线**：每格 16×16 美术像素 → 低分辨率画布 → 最近邻放大（`imageSmoothingEnabled=false`），任何缩放都是硬边像素；地形一次性烘焙（1600×1600），动态层每帧只画水面 / 喷泉 / 村民 / 地块 / 树 / 建筑，约 30fps。
- **关键结构改动**：树、谷仓、风车从烘焙层移到动态层，按行排序绘制。原因是它们高于一格——烘焙后玩家认领该格，树冠会浮在田地上；现在认领即让位，且下方物件仍能正确遮挡上方树冠。
- **地表**：8 套草地底图 × 4 向翻转消除图案重复；4 条主路 + 3 条支路蜿蜒并做草色咬合边；11 处水塘带沙岸与湿沙线；58 个树簇 + 散点共约 1200 棵。
- **物件**：红谷仓（4×3）、风车（2×4）、喷泉（2×2 八角池 + 水盘 + 水花）、摊位 / 水井 / 公告板（均 2×2）、花箱、路灯、木箱、3 名村民；牧场围栏 + 9 只牲畜游走。
- **地块**：翻耕地 + 断口宽垄 + 左下小告示牌；单块地不画围栏（否则像木箱），只有连片同主时才在非相邻侧加木框。
- **UI**：整体改为木牌 + 羊皮纸，3px 描边、硬投影、无圆角；底栏改用像素 SVG 图标；移动端保留图标 + 9px 标签，五格不挤压。
- **验证**：本地 1440 桌面（0.55 / 0.9 / 1.0 / 1.8 / 2.0 五档缩放）与 390px 移动端截图核验；线上 `dist` 已更新，游戏页与详情页 iframe 均正常，控制台无运行时报错。
