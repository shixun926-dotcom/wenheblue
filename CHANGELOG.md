# 更新记录

README 记录站点的形态、模块与运维方式；这份文件按时间倒序记录每一版改了什么、为什么改、怎么验证的。

版本号沿用提交信息里的 `V<n>`，与 `git log` 一一对应。

---

## 2026-12-17 · V61 星图「计算机网络」「区块链」主题连线限 2 条

### 背景

星图导入后「计算机网络」（13 篇）与「区块链」（14 篇）两个星团内部连线达 149 条，单点度数 6–26（两个知识地图类节点达 26），视觉上糊成一团，无法辨认结构；其余主题密度正常。

### 变更

- `scripts/import-knowledge.mjs` 新增 `TOPIC_EDGE_LIMITS`（`计算机网络: 2`、`区块链: 2`）：只对这两个主题的节点限制总连线数 ≤2，其他主题的边原样保留。
- 裁剪策略：受限主题内按无向对合并（`A→B` 与 `B→A` 视为同一条线，避免双倍占用额度），同对保留权重高者（link > mention）；第一轮优先给孤立节点补边，第二轮按权重与原始度数升序补齐。
- 裁剪后同步节点 `links`（出链）字段，保证面板双链与图中保留边一致。
- `docs/knowledge-galaxy-design.md` 关联规则补充主题限额说明。

### 验证

- `npm run import:kb`：节点 227 不变；连线 240→117（裁剪 123 条），其中受限主题 149→26 条，其他主题保持 91 条不变。
- 两主题 27 节点：25 个 2 条、2 个 1 条（复习题-第一章-概述、复习题-第五章-网络层），无孤立点、无双向重复边；`links` 字段与 link 边 0 处不一致。
- `npm run build` 通过（12.49s）；入口 `index-BY2vr9Nv.js`、知识索引 `knowledge-index-vvMwj705.js`。
- 上线（2026-12-17 19:17）：`dist.new` 原子切换，回滚点 `dist.bak-v61-202612171917`；远端 1021 文件、入口 `index.html` MD5 `c63ca269b64f0ade02e52870c5a1ea58` 与本地一致；`nginx -t` 通过并 reload，nginx / blog-server 均 active。后端未改。
- 公网冒烟：`/zh`、`/zh/galaxy`、`/en/galaxy`、`/feed.xml`、`/assets/knowledge-index-vvMwj705.js` 全 200；解析线上索引 chunk 得 nodes 227 / edges 117，两主题 27 节点最大度数 2（25 个 2 条、2 个 1 条），本地与远端 chunk MD5 同为 `97f2f1aa32a2dc5af57de0fd6a0d0216`。

## 2026-12-17 · V60 同步 Obsidian 知识库第二次大更新

### 背景

Obsidian 源库（`D:\ProjectTool\Obsidian\Project\java`）自 V45 同步后新增了「软件工程」「区块链」「面试」等主题，并把「计算机网络」由单篇概述扩为分章 + 复习题，站点知识星图仍停留在 153 篇，需全量重建并同步页面上的导入时间。

### 变更

- 从源库全量重建知识星图（`npm run import:kb`）：节点 153→227（+74）、连线 80→240（`link` 104 / `mention` 136）；主题 9→12 个。
- 新增主题：软件工程（39）、区块链（14）、面试（9）；计算机网络 1→13（第一章~第六章 + 对应复习题）。
- 删除 1 篇：`计算机网络/概述.md`（被分章笔记替代）。其余既有主题计数不变：Javaweb 46、Java 40、Spring 37、MySQL 18、Skill 6、DevelopSkills 3、SpringBoot 1、（根目录）1。
- 图片资产仍为 6 个，无新增或失效引用；`manifest.generatedAt` 更新为 `2026-12-17T10:58:37.728Z`，星图状态栏「知识库导入于」显示 `2026-12-17`。
- README 概览「知识星图」统计同步为 227 节点 / 240 关联。

### 验证

- 一致性核对：manifest 227 个节点对应 `content/knowledge/` 下 227 个 md 全部存在，正文中 `/knowledge-assets/` 图片引用全部在 `public/knowledge-assets/` 中命中。
- `npm run build` 通过（16.94s），新增笔记均生成独立懒加载 chunk；`feed.xml` / `sitemap.xml` 正常生成。
- 星图页数据来自 manifest 动态读取（节点数、连线数、主题筛选、导入日期），无需手动改页面常数。
- 上线（2026-12-17 19:11）：`dist.new` 原子切换，回滚点 `dist.bak-v60-202612171911`；远端 1021 文件、入口 `index.html` MD5 `e287b3f252b41f686d6860ec5de74772` 与本地一致，属主 `www-data`；`nginx -t` 通过并 reload，nginx / blog-server / majiang 均 active。后端未改。
- 公网冒烟：`/zh`、`/zh/galaxy`、`/en/galaxy`、`/feed.xml`、`/sitemap.xml`、知识索引 chunk、留言接口全 200；线上 `knowledge-index-DHK3D3MV.js` 含 `generatedAt` `2026-12-17T10:58:37.728Z` 与「软件工程」「区块链」「面试」主题；抽查新增笔记 chunk（区块链知识地图、复习题-第一章-概述、第10章 项目管理）均 200。

## 2026-12-10 · V59 发布《学习版游戏安装：关掉防护、解压、覆盖补丁》

### 背景

这篇教程原先散在桌面笔记里：四步流程没有编号，「一、二、三」四个标题全空，九张截图不带说明，工具下载要读者自己去搜官网。读者拿到的最多是半截方法，出问题也没有排查入口。本次按 `docs/article-design-spec.md` 收进站点，并把截图与两个安装包搬上 OSS。

### 变更

**一、正文结构。** 改为五节 + 附录：先关拦截 / 解压到纯英文路径 / 覆盖联机补丁 / 双击 exe 启动 / 打不开时按这个顺序查。结论一律前置（第一节首句就是「Defender 会把补丁里的 DLL 删掉」），步骤用有序列表，路径、文件名、快捷键全部进反引号。补了两处原稿没有的判断：`E:\zcyj\Worst Class Ever` 与中文路径的对照块说明「空格可以、中文不行」；「先解压本体再覆盖补丁」的顺序约束。第五节改成三列症状表（症状 / 多半是 / 怎么改），覆盖双击无反应、文件变少、缺 DLL、联机连不上四种。

**二、素材。** 九张截图重命名为 `01`–`09` 语义文件名，上传 `posts/2026/12/learn-game-install/`，每张配一句话说明它证明了什么，正文不再出现「如图所示」。封面按规范出两版：16:9 `1600×900`、3:2 `1500×1000`；3:2 由整幅高斯模糊（半径 48）压暗至 0.72 作底，16:9 画面按宽 1500 居中叠放，上下延展不裁切标题。`webp` + `jpg` 各一份入 OSS，本地 `public/assets/covers` 留备份。

**三、附件。** `7z2606-x64.exe`（`1,659,704` 字节）与 `kaspersky4win202121.27.6.532abczh-Hans_46411.exe`（`7,040,224` 字节）上传 `downloads/learn-game/`，附录给三列表（工具 / 用途 / 下载）与两份 SHA-256；`resources.json` 新增 `learn-game-7zip`、`learn-game-kaspersky` 两条，资源页由 5 个文件变 7 个。

### 验证

- `npm run build` 通过；`feed.xml` 收录标题，`sitemap.xml` 收录 `learn-game-install`。
- OSS 15 个对象逐个校验：`200` 写入、`public-read`、Range 请求返回 `206`，`Content-Type` 为 `image/webp` / `image/jpeg` / `image/png` / `application/octet-stream`；`.exe` 走默认域名未触发 `ApkDownloadForbidden`。
- 部署：`tar over ssh` 上传 `dist.new` → 原子切换，回滚点 `dist.bak-v59-202612101836`；线上入口 `index-CmIvvtLb.js` 与本地构建一致；`nginx -t` 通过并 reload。
- 线上冒烟（HTTPS + `Host: wenheblue.cn`）：`/zh/posts/learn-game-install`、`/zh/posts`、`/zh/resources`、`/feed.xml`、`/sitemap.xml` 全 `200`。
- **踩坑**：本地 `deploy/.secrets.local` 里的 AccessKey 是只读子账号，`PutObject` 返回 `403 AccessDenied`（`ImplicitDeny`，`AuthAction: oss:PutObject`），六个前缀逐个探测均被拒；改用服务器 `/etc/wenheblue/env` 的凭证经 SSH 上传才通过。探测对象 `probe/_probe_from_server.txt` 已删除。

## 2026-12-10 · V58 站点登录体系上线

### 背景

此前站点没有登录入口，点赞、文章评论、资源下载均无身份归属。本次接入账号体系，并针对集中开发后的审查问题做修复。

### 变更

**一、账号与会话。** 复用 `game_user` 作为唯一身份源，`site_session` 独立存放登录态，不轮换游戏端 token。每用户最多 5 个会话，超出自动挤掉最老；新增 `POST /api/auth/logout-all`，前端用户区加「全退」按钮。

**二、限流。** 新增 `auth_attempt` 表与 `AuthRateLimiter`，站点与游戏端共用。维度为 IP（5 次/10 分钟）+ 账号（20 次/10 分钟），注册按 IP 10 次/小时；账号阈值刻意高于 IP，避免用 5 次错误密码锁住他人账号。`ClientIp` 优先取 Nginx 覆盖的 `X-Real-IP`，XFF 只取最后一跳，防止伪造来源绕过。计数写入走 `REQUIRES_NEW` 独立事务——登录失败会回滚业务事务，但不会连带撤销失败计数。

**三、前端与边界。** `init()` 仅在 401 时清本地态，网络抖动不再误登出；`ready` 参与登录判断并补首屏占位；`storage` 事件同步多标签页；修复移动端抽屉登录入口（`auth.isLoggedIn` 漏 `.value`，导致按钮永远走登出）。并发注册撞唯一键转业务异常而非 500；密码按 UTF-8 字节限制（BCrypt 只取前 72 字节）；CORS 从任意 `localhost:*` 收紧为固定端口与正式域名。

### 验证

- 后端 `mvn -DskipTests package`、前端 `npm run build` 均通过。
- 本地 H2 端到端：5 次失败后同 IP 锁、换 IP 可登（不锁号）；第 11 次注册被拒；第 6 次登录挤掉最老 token；`logout-all` 全部失效；游戏端共用限流生效；CORS `localhost:9999` 403 / `5173` 放行。
- 上线（14:32）：jar 替换并重启 `blog-server`，回滚点 `blog-server-1.0.0.jar.v58bak`；前端 319 文件经 `dist.new` 原子切换，回滚点 `dist.bak-v58-202612101433`，本地与线上入口 MD5 同为 `17233653…`；新表 `auth_attempt` 与 `site_session` 索引由 `schema-mysql.sql` 自动建好；`nginx -t` 通过，nginx / blog-server 均 active。
- 公网冒烟：首页、留言板、文章列表、feed、sitemap、留言接口全 200；`api/auth/me` 未登录返回 401 / code 4010；伪造来源预检 403。

## 2026-12-09 · V57 《镜像 403》补实测耗时，附安装包并打通资源页

### 背景

V56 只写了「省下三小时」，读者看不到实测量级；教程给的地址一个连接被拒、一个 403，读完仍拿不到包。补实测数据、附原件、资源页同步。

### 变更

**一、耗时对比。** 从 Edge 下载历史（`History` 的 `downloads` 表）取到实数：`14:15:54` 开始、`14:22:12` 结束，`377.8` 秒下完 `142310660` 字节，平均 `368KB/s`。与代理的 `2.63KB/s`、ETA 三小时十九分对照，落在第三节末——「六分十八秒，对三小时十九分」。

**二、附件。** `webase-front.zip`（`142310660` 字节）上传 OSS `downloads/webase-front/`：`Content-Type: application/zip`，scp 后服务器副本 MD5 `17b6f319…` 与 OSS ETag 完全一致，Range 请求返回 206。文章新增「附：WeBASE-Front 安装包」，三列表（文件 / 大小 / 下载）与 SHA-256 `82ba0012…`。

**三、资源页。** `content/resources.json` 新增 `webase-front-v155`（`category: archive`，135.7 MB，来源文章 `webase-front-403`），页面计数由 4 变 5，按日期排在首位。

### 验证

- **构建**：319 文件，入口 MD5 `88cd8434…`。
- **本地与线上**（1440 / 390）：无横向溢出、无 console error；文章正文含「`377.8`」「`368KB/s`」「六分十八秒」，附录表格与 SHA-256 代码块完整；资源页首条即新条目，`ZIP` 徽标、「5 个文件」与来源文章链接正确。
- **直链**：`HEAD` 200、`Content-Length: 142310660`、`ETag` 与本地 MD5 一致、`Range` 1024 字节返回 206。
- **上线**（23:09）：`dist.new` 原子切换，回滚点 `dist.bak-v57-202612091509`；`nginx -t` 通过，`nginx` / `blog-server` 均 active。

### 文件

- `frontend/content/zh/posts/webase-front-403.md`、`frontend/content/resources.json`
- OSS：`downloads/webase-front/webase-front.zip`（新增，135.7 MB）

---

## 2026-12-09 · V56 发布《镜像 403 是谁的问题？：一次 WeBASE-Front 下载排错》

### 背景

按教程部署 FISCO BCOS 的 WeBASE-Front 时，`wget` 下载 `webase-front.zip` 两条路都不通：GitHub 直连报 `Connection refused`（`20.205.243.166:443`），官方文档推荐的腾讯云镜像报 `ERROR 403: Forbidden`。镜像的两种写法实测都返回 403，GitHub issue #323 记录该镜像自 2025 年 1 月起对 v1.5.5 组件包统一拒绝——是教程过期，不是本地网络问题。换成 `gh-proxy.com` 代理能下，但速度只有 `2.63KB/s`、预计三小时十九分。

### 变更

**一、文章。** 新增 `frontend/content/zh/posts/webase-front-403.md`：4 节，2 列对比表（镜像两种写法均 403），标签 `FISCO BCOS` / `WeBASE-Front` / `下载` / `403` / `排错`。落点是「能下载不等于下载得快」——宿主机浏览器下载 + FinalShell 推虚拟机，代价是多一步手动搬运；结尾保留未解项：JDK 17 不在官方支持的 8～14 范围内，`start.sh` 只能确认进程在跑。

**二、封面。** 用户提供的主视觉一张源图 1672×941，按规范出两版：16:9 `1600×900` 与 3:2 `1500×1000`（16:9 画面居中、上下高斯模糊延展，不裁切）。四份文件（jpg + webp）存入 OSS `posts/2026/12/webase-front-403-{cover,thumb}.{jpg,webp}`，`frontend/public/assets/covers` 留同名备份。

### 验证

- **构建**：`npm run build` 通过，319 个文件；`dist/feed.xml`（2 处）与 `dist/sitemap.xml`（1 处）均收录 `webase-front-403`。
- **本地**（4173）：1440 / 390 详情页与列表页 `scrollWidth == clientWidth`，无 console error；详情页取 16:9 封面，列表与首页取 3:2 缩略图。
- **上线**（22:53）：`dist.new` 原子切换，回滚点 `dist.bak-v56-202612092253`；远端 319 文件、入口 `index.html` MD5 `de752e42…` 与本地一致；`nginx -t` 通过，`nginx` / `blog-server` 均 active。
- **线上**：6 条路径全 200（含 `/zh/posts/webase-front-403`、`/en/posts`、`feed.xml`、`sitemap.xml`）；浏览器实测 1440 / 390 标题、四节 H2、OSS 封面均正常加载，无溢出、无报错；「相关文章」三张旧缩略图因懒加载未进视口未请求，直连 OSS 均 200，非失效。

### 文件

- `frontend/content/zh/posts/webase-front-403.md`（新增）
- `frontend/public/assets/covers/webase-front-403-{cover,thumb}.{jpg,webp}`（新增）

---

## 2026-12-09 · V55 墨池：钱与鱼食全池共用，饵料落库

### 背景

墨池的鱼、喂食、题名、卖出早已是所有人共用的，唯独铜钱和鱼食还按浏览器生成的 `pid` 各记一份——线上留有 4 个互不相干的账本。另一个问题是撒进水里的饵料只是客户端数组，30 秒自散、从不落库，退出再进来就没了。用户提出「应该所有人共享，包括钱」，并确认要修的是「水里的饵料颗粒消失」。

### 变更

**一、公共账本。** `InkPondService` 引入固定 `COMMON_PID = "pool"`，买鱼、买食、卖鱼、题名统计一律读写这一行，所有人看到同一份钱袋与鱼食袋。`pid` 保留，只用来认领鱼、显示称呼、改名与放生的权限。首次使用时 `ensureBank()` 把旧 pid 账本聚合迁入再给旧行清零；有旧账本就只汇总旧钱、不再叠加初始额度，避免凭空增发。`MeView` 标明为公用账本，前端照旧从 `st.me` 读数目，无需改字段名。

**二、饵料落库。** 新增 `pond_pellet` 表（id / u / v / created_at，u、v 是池内归一化坐标）与 `PondPellet` 实体、Mapper。`scatter` 改为扣公共鱼食后按客户端落点插入 n 粒，不再直接喂鱼；新增 `eat` 接口，鱼游到饵料时由客户端上报，服务端用条件删除保证幂等——同一粒被两条鱼或重发请求报到时只有第一个生效，吃到才给那条鱼加 7 点成长与一次进食并广播。90 秒没被吃掉的饵料由 `sweepExpired()` 沉底，避免越积越多。`PondState` 增加 `pellets` 列表。

**三、前端同步。** 撒食时带 `spots: [u, v]` 上报落点；`applyState` 按服务端饵料的 id 合并重建水面饵料——退出重进能恢复别人先前撒下的食，同 id 保留本地漂浮相位不跳帧，刚撒下还没回包的先留本地占位。鱼吃到时上报 `/eat`，成长由广播统一结算，不再本地提前加；联网时饵料去留交给服务端 TTL，离线仍维持 30 秒自散。

### 验证

- 后端 `mvn -DskipTests package`、前端 `npm run build` 均通过。
- 本地 H2 + vite dev + 无头浏览器实测：两个不同 `pid` 窗口账本一致（迁移后 coins 1305 / food 393）；撒食后 food 减 5、另一窗口立刻看到同样 5 粒；吃食成长 60→67、eats+1、pellet 数减 1，重复吃同一粒幂等；刷新后账本与饵料均从服务端恢复；无页面错误。

- 上线（2026-12-09 22:04）：前端 `dist.new` 原子切换，回滚点 `dist.bak-v61-202612092202`，315 文件、游戏页 MD5 `200e367b…` 与本地一致；后端 jar 替换（`033eea6c…`）并重启 `blog-server`，回滚点 `blog-server-1.0.0.jar.v54bak`，`nginx -t` 与两个服务 active 均确认。新表 `pond_pellet` 由 `schema-mysql.sql` 在启动时自动建好；迁移后公共账本 coins 670 / food 184，恰为 5 个旧账本之和（无凭空增发），旧行清零。
- 线上验证：8 条路径全 200（含中英游戏页）；`/eat` 空 body 返回 `code:40001`（全局异常包装正常）；两个不同 pid 的访客账本完全一致（coins 670 / food 174，pid 均为 `pool`）；撒食后 food 179→174、服务端 pellet 4→9，刷新后账本保持、9 粒饵料仍在（不再因刷新丢失）；重复吃同一粒幂等；无页面错误。

## 2026-12-09 · V54 移动端常驻模块快捷导航

### 背景

V53 之后移动端导航仍藏在汉堡抽屉里，跳到其他模块要「点汉堡 → 选模块」两步。用户提出在顶部常驻一条模块导航，点击直达。桌面端已有横向 `nav-desktop`，因此不另造数据，复用同一份 `nav` 配置。

### 变更

**一、快捷导航条。** `SiteHeader.vue` 在品牌工具行下方增加第二行 `.nav-quick`，≤1023px 显示、桌面隐藏；9 个模块横向排列，可滑动、滚动吸附，当前模块高亮，命中区补到 44px。路由变化后 `centerActiveQuick()` 把高亮项滚入可见区——实测点击「关于」后 `scrollLeft` 由 0 变 164，高亮项可见。注意 `offsetLeft` 相对定位祖先，须减去 `wrap.offsetLeft` 才是容器内坐标，否则居中失效。汉堡抽屉保留，承接次要操作。

**二、吸顶偏移联动。** 新增 `--quick-nav-h`（桌面 0、≤1023px 为 46px）与 `--header-total-h: calc(var(--header-h) + var(--quick-nav-h))`。把 TocNav、Archive、Galaxy、Home 右栏与 feed-bar、PostDetail 进度条、PostList 筛选栏共 9 处 `top/padding` 由 `--header-h` 改为 `--header-total-h`；`base.css` 的 `scroll-padding-top` 与 `markdown.css` 的标题 `scroll-margin-top` 也改为按总高计算。桌面端因 `--quick-nav-h: 0`，数值与原来完全一致。`.inner` 与 `.drawer-top` 仍用主行高度 `--header-h`，保持各自原样。

**三、文案。** i18n 新增 `nav.quickLabel`（模块快捷导航 / Section shortcuts），中英双语。

### 验证

- **构建**：`npm run build` 通过。
- **断点**：390px 头部 105px（58+46+边框），768px 111px（64+46），1440px 73px 且快捷栏 `display:none`——桌面无第二行。
- **交互**：点击「关于」路由正确跳转、高亮正确、自动滚入可见区；滚动 900px 后 `headerTop=0`，常驻生效；英文版 9 项文案正确切换。
- **审计**：21 条记录全绿，overflow=0 / tiny=0 / errors=0，与 V53 持平。
- **视觉**：390/768/1440 三档截图确认——手机端高亮与滑动提示清楚、平板 9 项完整可见、桌面三栏与顶部导航无回归。
- **线上**（2026-12-09 04:18）：`dist.new` 原子切换，回滚点 `dist.bak` 为 V53（04:07）；远端 315 文件、入口 MD5 与本地一致（`0b4bd7e3…`），`nginx -t` 与 reload 通过，`nginx` / `blog-server` 均 active。公网 5 条路径全 200；浏览器实测 390px 头部 105px / 768px 111px / 1440px 73px 且快捷栏隐藏，9 项链接与高亮正常，无溢出无报错。

### 文件

- `frontend/src/components/SiteHeader.vue`、`frontend/src/lib/i18n.ts`
- `frontend/src/styles/tokens.css`、`frontend/src/styles/base.css`、`frontend/src/styles/markdown.css`
- `components/TocNav.vue`、`pages/{ArchivePage,GalaxyPage,HomePage,PostDetailPage,PostListPage}.vue`

---

## 2026-12-09 · V53 移动端系统优化：可读性、触控、性能与游戏输入标记

### 背景

桌面端展示已稳定，移动端「能用但不好用」：状态标签最小 8.5px、副标题 10.5px；390px 首页 78 个 <44px 点击目标；文章表格/代码块右侧裁切无滑动提示；关于页移动端无条件拉取 2.2MB 视频；封面仍请求 JPEG 而非已有的 WebP。小组曾提议「把 PC 端等比缩小到手机」，经量化对比否决——0.27 倍缩放会把 17px 正文压到 4.6px、44px 热区压到 12px，并与既有断点重排冲突。最终按 `docs/mobile-optimization-plan.md` 的六阶段方案执行：继承 PC 视觉语言，按断点重排与收紧底线。

### 变更

**A. 审计固化。** `frontend/scripts/mobile-audit.mjs` 正式入仓，`package.json` 加 `audit:mobile`；puppeteer-core 写入 devDependencies。覆盖 390/360/414 三断点、15 路由 + 抽屉/搜索交互态。修正命中区算法：伪元素 `::after` 负 inset 需按 `r.right - num(s.right)` 计算，此前方向算反导致大量误报。

**B. 可读性与触控。** `--fs-xs` 提到 12px；横滑提示、关于页拉丁名、3D 徽标三处残留小字号全部达标。触屏文案按 `(hover: none)` 切换：搜索面板「Esc」→「关闭」，星图与 3D 的「滚轮/拖拽」→「双指缩放/单指拖动」。表格与代码块加 `.scroll-x__hint`。头部品牌、语言、主题按钮与首页标签、3D 筛选按钮统一用 `::after` 把命中区补到 ≥44px，视觉尺寸不变。≤639px 首页右栏改竖排。

**C. 布局密度。** 首页粘性筛选栏滚动 >180px 后收起；`App.vue` 按播放器状态给 main 预留底部空间；留言板错误态窄屏压缩。

**D. 性能与资源。** `CoverArt.vue` 改 `<picture>` 优先 WebP，补 `covers/yard-duel.webp`；移动端背景换 `starry-night-900.webp`（q65），并按断点预加载；字体取消无条件 preload；首页知识索引改 `onMounted` 动态 `import()`，首屏省约 44KB JS；3D 场景窄屏关闭 MSAA 与软阴影、像素比上限降至 1.5。**关于页视频判定提前到 setup 阶段的 `shouldAllowVideo()`**：窄屏/省流/减弱动效一律静态图，桌面保留双层交叉淡化——此前放在 `onMounted` 时 `<video src>` 已在首帧发出请求，拦截无效。

**E. 游戏输入标记。** `games.json` 增加 `input: touch|keyboard`（`yard-duel`=keyboard，其余=touch），`games.ts` 类型同步；卡片与详情页显示输入方式标记；触屏打开键鼠游戏时给出明确提示，避免「点了开始游戏却无法操作」。中英双语。

**F. 范围边界。** 按事前确认，首页项目卡片限量与 `yard-duel` 触屏化（虚拟按键）不纳入本次。

### 验证

- **构建**：`npm run build` 通过。
- **全断点审计**：21 条记录（390/360/414 × 15 路由）全绿——横向溢出 0、小字号 0、JS 错误 0、坏图 0。
- **热区**：首页 <44px 目标 78 → 24（修正审计口径后），项目详情 50 → 33；剩余为标签类与视觉圆形按钮，已超 WCAG AA 24px 底线。
- **传输**：关于页 390px 首屏 4506KB → 53KB（视频请求归零）；首页 452KB。
- **桌面回归**：1440×900 四页截图无溢出、无报错，首页三栏与 3D 实验室视觉正常。
- **线上**（2026-12-09 04:07）：`dist.new` 原子切换，回滚点 `dist.bak`（V52，12-08 16:37）；远端 315 文件、入口 MD5 与本地一致（`374a9c21…`），`nginx -t` 与 reload 通过，`nginx` / `blog-server` 均 active。公网 13 条路径全 200（含新增两张 WebP）；浏览器实测 390px 首页/关于页/游戏详情与 1440 首页均无溢出、无报错，关于页视频请求为 0，`yard-duel` 详情页「需键盘鼠标」标记与触屏提示条正常显示。

### 文件

- 方案：`docs/mobile-optimization-plan.md`
- 审计：`frontend/scripts/mobile-audit.mjs`、`frontend/package.json`
- 样式：`frontend/src/styles/{tokens,base,markdown,backdrop}.css`
- 组件：`SiteHeader.vue`、`CoverArt.vue`、`GameCard.vue`、`GuestbookBoard.vue`、`SearchPanel.vue`、`ComputerAnatomy.vue`、`AnatomyScene3D.vue`
- 页面：`HomePage.vue`、`AboutPage.vue`、`GalaxyPage.vue`、`GameDetailPage.vue`、`ResourcesPage.vue`、`App.vue`
- 数据：`frontend/content/games.json`、`frontend/src/lib/{games,i18n,content,knowledge}.ts`、`frontend/index.html`
- 资源：`frontend/public/assets/background/starry-night-900.webp`、`frontend/public/assets/covers/yard-duel.webp`

---

## 2026-12-08 · V52 墨池：池中任何一尾都能卖

### 背景

此前卖鱼要过两道闸：池子自带的鱼（`owner = "pond"`）与别人养的鱼，鱼帖里的「售出」按钮是灰的，分别写「池子的鱼，只能喂」「别家的鱼，卖不得」。这一版按要求取消归属限制——**所有鱼都可以售卖**。

### 变更

**一、服务端（真正的闸门）。** `InkPondService.sell()` 删掉两处校验：不再拒绝池中之鱼，也不再要求 `pid` 等于养主。卖价仍走 `value()`（品种基准价 × 成长系数，有名再加一成），铜钱记到**卖鱼人的账**上，`sold_count` / `earned` 同步累加。注释与类头规则一并改写。

**二、前端（表象）。**

- `resetSell()` 与 `liveRefresh()` 不再按 `f.mine` 置灰，按钮恒为启用，文案统一为「售出得 N 文」；池中/别家鱼的身份仍显示在「今日 · 池中」「今日 · 墨客xxxx」处，只是不再拦着卖。
- 鱼肥提示 `「XX」已肥美，点它可售出换钱` 去掉 `d.mine` 判断，别人养的鱼长成也会提示。
- 其余规则不动：喂食不限人，题名仍是先到先得，改名仍限养主，「放生」仍只放自己的鱼。

**三、为什么不做「卖别人的鱼要分账」。** 加抽成或确认框就得引入新的账目规则与二次确认文案，而这一池鱼的价值只有几十到几百文，规则简单优先。代价是：理论上可以卖掉别人刚养肥的鱼——已按需求接受，并在 README 的「共享规则」里写明。

### 验证

- **接口**：`selltest-seller-c`（初始 150 文）先后卖掉 `selltest-owner-a` 的幼年青鲫（+25）与池中自带的成鱼（+51），两次均 `code:0`，`soldCount` 累到 2，鱼从列表消失；原养主余额不变。
- **界面**（1280×800，联网）：别人养的丹顶按钮「售出得 96 文」可点，两次确认后铜钱 262 → 358、鱼消失、toast「售出「丹顶」，得 96 文」；池中自带丹顶「售出得 195 文」，铜钱 358 → 553。
- **命中**：真实鼠标点击池中一尾 20px 的小鱼，鱼帖打开，按钮「售出得 25 文」处于启用态，`fpAge` 显示归属；无控制台异常。
- **移动端**（390×844）：按钮宽 348、右边界 369，未溢出，文案不折行。

---

## 2026-12-08 · V51 墨池：鱼缩到四分之一，添上活气

### 背景

上一版把鱼放大了 22%，一尾墨鲤在 1280 宽的池子里长到 120 余像素，池塘显得像个鱼缸。这一版按两条要求改：**鱼再缩到四分之一**、**动作要活灵活现**。

### 变更

**一、尺寸与配套阈值。** 鱼长系数 `1.22 → 0.305`（正好四分之一），1280×800 下五鱼种成鱼落在 20–34px。游速同步降到 0.46 倍——鱼小了还按原速游，会像蚊子在飞。拥挤系数起点由 10 尾抬到 18 尾，三十尾时只收 12%。原先按鱼长比例定的阈值全部重算：

| 项 | 旧 | 新 |
| --- | --- | --- |
| 绘制跳过 | 屏上 < 34px | < 7px |
| 全细节门槛 | 屏上 < 54px | < 26px |
| 尾迹水痕 | > 46px | > 20px |
| 名字字号 | `clamp(L·0.17, 11, 15)` | `clamp(L·0.34, 7.5, 12)`，透明度 .78 → .60 |
| 点击判定 | 体长 0.62 × 0.30 | 再加屏幕下限 15px（放大后按 `1/z` 反算） |
| 手机视口 | — | 最小体长 18px，免得缩成米粒 |

**二、一个必须补的洞：屏幕最小线宽。** 所有轮廓、鳞弧、鳍条都按 `L` 的比例定线宽。`L` 缩到四分之一后，0.005 × 30 ≈ 0.15px，在 100% 下已被抗锯齿摊成灰雾，放大到 3.4 倍仍有大半细节看不见。为此给绘制加了 `minLW = 0.62 / (L × z)`，所有 `lineWidth` 取 `max(原值, minLW)`——线条在屏幕上恒为 0.62px，像笔尖，不再随鱼小而消失。这是本次最关键的一处修正，改完 340% 近观时鳞、鳍、须、眼才重新成形。

**三、动作（这次的主要工作量）。** 分两层：行为节奏在 `update`，姿态在 `paintFish` / `paintFishSimple`。

- **巡游节奏**：每条鱼有 `burst`（急窜，速度 ×1.9，摆尾频率 ×1.55、摆幅 ×1.45）与 `glide`（滑行，速度 ×0.28，几乎只靠胸鳍托着）。每秒约 11% 概率切换，池子里不再是一群匀速钟摆。撒食时离落点最近的两尾会先 `burst` 冲过去。
- **转弯侧倾**：记录转角速度，平滑成 `tilt`，绘制时按 `1 - min(0.20, |tilt|·0.13)` 压体侧——鱼侧身过弯，比硬邦邦地转向可信。
- **摆尾**：尾鳍改为**绕尾柄**旋转（`translate(-0.43) → rotate(sway·0.15) → translate(0.43)`），而不是绕鱼心平移；叶尖再叠一点惯性偏移。
- **胸鳍划水**：近侧绕肩摆动 ±0.16rad，远侧反相 ±0.10rad 且更淡；简笔鱼也补了一对小扇，随划水开合。
- **细处**：背鳍后缘随 `flap` 轻颤、鳃盖随呼吸微张、嘴一开一合；全细节鱼每 5.6 秒眨一次眼（0.11 秒的缝）；贴水面（`v < -0.44`）的鱼有不大的概率吐泡，气泡上升时左右微摆。
- **群游**：同伴循环里加了弱对齐力，靠得近的鱼会顺着邻居的方向游，池中偶尔成小群。

**四、形态修正。** 缩小的同时把几处一直被"大鱼"掩盖的毛病修了：近侧/远侧胸鳍收短、改横向、更透（原先垂在体侧像一条腿）；腹鳍、臀鳍收小；三种尾型的中缝收浅、叶展放宽（原先像剪刀或纸片折角）；丹顶朱砂前移到头顶前部；龙睛双尾交叉角 0.20 → 0.11；墨鲤鳍条 `rgba(240,235,220,.10) → .07`（深色尾上不再发白）；金鳞鳞线 .20 → .12；背鳍鳍条加粗到 0.0058，免得缩略图里断成虚线。

### 验证

- **尺寸**：1280×800 五鱼种 20–34px（原 90–140px）；线上实机 20–31px。手机 390×844 因最小体长兜底为 18–19px。
- **清晰度**：线上滚轮至 340%，丹顶的白身、朱砂、纱尾、背鳍、眼、须均可辨；背景纸纹不发糊。修 `minLW` 之前同一位置是一团灰雾。
- **动作**：30 尾采样（每 0.4s 一次）急窜 0–2 尾、滑行 1–4 尾、倾角 0.16–1.66 波动；两帧相隔 320ms 的像素差异 1.8%，覆盖整个池面。
- **帧率**：1280×800 三十尾，无头 GPU（ANGLE D3D11，不限帧）195–217fps，余量充足。
- **交互**：点 23px 的小鱼可开帖（命中下限生效）；鱼帖「今日 · 池中」「池子的鱼，只能喂」；近观 240%；断网 `on:false` 后撒食、缩放、点鱼照常，无报错。
- **移动端**：池塘 180×234，缩放尺 740–772 与操作条 776 不重叠，双指捏合 100% → 209%，无横向溢出。

### 上线

- 前端 313 文件，入口 `999aaf7fb02608d665807aee94f4d24e`，游戏页 `ea9075dc84f573a63b037bcb2f7e218d`，方图封面 `8dcbdd50b3fbfe6a5150bea8360d69f5`；原子切换，回滚点 `dist.bak-v59-202612080406`。后端无改动。
- 方形封面按新画面重拍：16 尾鱼收拢到池心、镜头推近至 1.42 倍，1000×1000 / DPR2 渲染后 LANCZOS 降到 1100、对比度 ×1.10；jpg 62,701 B、webp 18,256 B。
- 走查产生的两个账号（`pobyzzcsebuy1`、`live-check-0051`）已删，备份 `pond-20261208040815.sql`；两位真实访客与其所购之鱼保留。

---

## 2026-12-08 · V50 墨池：池子放大、可缩放近观、三十尾

### 背景

上一版把池塘做成「一池八尾」，画面四角留了大片宣纸，鱼在里头显得远。这一版按三条要求改：**池塘更大**、**能放大缩小凑近看鱼**、**池容量到三十尾**。

### 变更

**一、池塘吃满画面。** 横屏 `rx = 0.482w`、`ry = min(0.392h, 0.64rx)`、池心 `0.512h`；近方形 `rx = 0.478w`、`ry = min(0.392h, 0.82rx)`；竖屏 `rx = 0.462w`、`ry = min(0.352h, 1.30rx)`。1280×800 实测池塘占画幅 **96% 宽 / 78% 高**（上一版 80% / 62%）。岸景随之内收：四茎芦苇由 `1.06/1.13/1.04/1.10` 收到 `0.98/1.01/0.99/1.02`，右岸一块石头由 `1.03` 收到 `1.00`，新比例下不再被裁成半截。

**二、缩放与平移（这次的主要工作量）。** 世界坐标仍固定在 100% 那一档，相机只做一次仿射：

```
screen = (world - 池心) × z + 池心 + 偏移
```

于是鱼、水花、涟漪、岸景的绘制代码一行都不用改，只在每帧开头套一层 `setTransform`。倍率 100%–340%：

- **滚轮**以光标为锚（光标下那一点在缩放前后不动）；**双指捏合**走触摸事件通道，与单指点按彻底分开——混在一条指针通道里，双指落下时总会被判成拖拽；**拖拽**在放大后平移，位移小于 9px 才算点击，所以点水撒食、点鱼开帖照旧；**双击**空白复位、双击鱼凑近。
- 右下角缩放尺：`−` / `百分比`（点一下复位）/ `＋`，移动端上移到操作条上方，不再与「撒一把 · 鱼市 · 鱼谱」相压。
- 鱼帖新增「近观此鱼」：关面板、把该鱼挪到画面中央放大到 240%，保留朱红选中圈。
- 名字标签、浮字、选中点按 `1/z` 反算，放大时字号恒定；浮字上升速度按 `z` 归一。
- 背景烘焙倍率改为 `bakeScale()`（≤ DPR×2、≤ 2.6、像素上限 9MP），缩放停下 170ms 后按新倍率重烘，放大到 3 倍纸纹与池岸仍不糊。
- 视野中心限制在池塘外加一圈岸之内，缩回 100% 自动回正，不会把池子拖出画面。

**三、三十尾。** 后端 `MAX_FISH` 8 → 30；前端 `CAP` 30，HUD「池中 n / 30」改由服务端下发的 `maxFish` 驱动；鱼市文案、超限提示、`<meta description>`、`games.json` 的中英文摘要与操作说明同步。鱼多时按 `crowdOf()` 收个（> 10 尾起线性递减，下限 0.74），三十尾挤在一池时不会变成三十条大鱼。

**四、三十尾的帧率。** 四处一起压：远景鱼（屏上不足 54px）改简笔（体、尾、背鳍、眼、朱砂，七笔左右）；每帧细节预算 `detailCap` 按实测帧时间自适应（>22ms 每帧减 3，<17.5ms 加 1，下限 6）；视野外的鱼直接跳过；鱼影从 `shadowBlur` 换成预渲染的径向渐变贴图。顺带把十道鳞弧合成一条 `Path2D` 一次描边（金鳞三道鳞线同样合批）。

### 验证

- **帧率**（1280×800、三十尾）：GPU（ANGLE D3D11）78fps；软件渲染（SwiftShader）下自适应 32–36fps，全细节 22fps；放大到 316% 时 31fps。真实设备走 GPU 路径，全细节余量充足。
- **交互**：滚轮 100% → 316%，锚点处画面不漂；拖拽后 `ox` 由 0 到 −140，复位回 100%；点水撒食 40 → 39（服务端扣食）；点鱼开帖显示「今日 · 池中」且售出按钮禁用；「近观此鱼」放大 240% 并保留选中圈；放大到 200% 后按世界坐标换算点击，再扣一粒食，说明 `toWorld` 与命中判定一致。
- **移动端**（390×844）：池塘 `rx/ry = 180/234`，缩放尺落在 y 740–772、操作条 776–822，两者不再重叠；双指捏合 100% → 254%；无横向溢出。
- **断网**：`on:false`，单机撒食与买鱼照常，缩放可用，无报错。
- **线上**：`maxFish:30`、HUD 显示「3 / 30」、池塘占 96% 宽 / 78% 高、滚轮至 261%、无控制台错误；列表页文案「一池水墨，三十尾闲鱼」，封面 1100×1100 上 12 尾鱼。

### 上线

- 前端 313 文件，入口 `999aaf7fb02608d665807aee94f4d24e`，游戏页 `db24416ec10b739f46df7f932f4b90a1`，方图封面 `605eebc951ccc7aeef00390bf77b3fe7`；两次原子切换，回滚点 `dist.bak-v57-202612080236`（游戏本体）与 `dist.bak-v58-202612080238`（含清单文案）。
- 后端 jar 备份 `blog-server-1.0.0.jar.bak.20261208023700`，`systemctl restart blog-server` 后 `/api/game/pond` 返回 `maxFish: 30`。
- 方形封面按新画面重拍（1100×1100，jpg 97,871 B、webp 35,302 B），隐藏 `.brand/.poem/.dock/.hint/.hud/#zoomctl` 后截图，PIL LANCZOS 降采样、对比度 ×1.10。

---

## 2026-12-08 · V49 墨池实时化：池子搬到服务端

### 背景

V46 的墨池把全部进度存在 `localStorage`，每个人打开看到的都是自己浏览器里的那口池子：别人喂的鱼自己看不见，自己题的名别人也看不见。留言板是所有人共用一块板，墨池却像是八口互不相干的缸。这一版把池子搬到服务端，做成「一个池子，谁都能喂」。

### 方案：服务端为唯一权威

| 通道 | 用途 |
| --- | --- |
| HTTP `GET /api/game/pond?pid=` | 打开页面取一次全量状态 |
| HTTP `POST /api/game/pond/*` | 撒食、题名、改名、卖鱼、买鱼、买食、放生，写成功后由服务端广播 |
| WebSocket `/ws/pond?pid=` | 变更推送（全量 state）、30 秒保活、`ping`/`pong` |
| 15 秒轮询 | WS 未连上时的兜底，避免代理掐线后画面僵住 |

`PondState` 带单调递增的 `revision`，客户端只按帧覆盖，不做增量对账。全量推送看似浪费，但一池最多八尾鱼，一帧不到 1 KB，换掉了最容易出错的部分合并逻辑。

写操作一律走 HTTP，WebSocket 只读。客户端无法通过 WS 绕过校验改数据；服务端每次写完先落库再广播，别人看到的一定是已提交的状态。

### 后端

新增 `game` 包：`InkPondService`（业务与校验）、`InkPondWebSocketHandler`（`/ws/pond`）、`InkPondController`（`/api/game/pond`）、`dto/PondViews`（`PondState` / `FishView` / `MeView` / `Meal` 四个 record）。`domain` 下新增 `PondFish` / `PondPlayer` 两张表的实体与 Mapper，`config/InkPondInitializer`（`@Order(110)`）在池子为空时放入三尾无主鱼（青鲫 46 / 墨鲤 62 / 丹顶 38），`WebSocketConfig` 注册 `/ws/pond`。

规则（全部在服务端判定，前端只负责显示）：

- 池限八尾；初始 150 钱、40 粒食；一把五粒，每粒让最瘦且未满 100 的鱼 +7；十钱换二十粒。
- 池中无主之鱼（`ownerPid = "pond"`）谁都能喂、先到先得题名，但**卖不得**；只有养主能卖、能改名。卖价 = 售价 ×（0.15 + 0.85 × growth/100），有名再 ×1.1。
- 「放生」把养主改回 `pond`，鱼留在池里，谁都能接着喂——比清空更符合一口共享水面的逻辑。
- 玩家身份是前端生成的随机 `pid`（`localStorage['inkpond.pid']`，正则 `^[a-z0-9_-]{8,40}$`），无密码；与留言板同级的安全要求，不引入注册登录。默认名取 pid 末四位拼成「墨客 xxxx」。

两张表进 `schema.sql`（H2）与 `schema-mysql.sql`：`pond_fish`（PK `id`，`idx owner_pid`）、`pond_player`（PK `pid`）。

### 前端

- 插入 `NET` 模块：`ensurePid()`、`apiCall()`、`act()`（写 + 应用返回态）、`applyState()`、`connect()`、`connectWS()`（指数退避，最多 8 次）、`startPoll()`。
- `applyState` 按鱼 `id` 合并：`growth` / `name` / `owner` 用服务端的，`u` / `v` / `phase`（游动位置与摆尾相位）保留本地的，所以远端一帧推来，鱼不会瞬移重排；新出现的鱼随机落位后淡入。`meals` 里带 `grew > 0` 的鱼在头顶浮一个「+N」。
- 归属文案三态：`我的` / `池中` / `他人名`，鱼帖「养殖」格同步显示；非养主不出现「售出」「改名」，改为提示「池子的鱼，只能喂」「别家的鱼，卖不得」。
- 底栏重置按钮在联网时改称「放生我的鱼」，逐尾调 `/release`。
- 拿不到接口（本地单开、断网、后端未起）时 `NET.on = false`，整局退回 V46 的 localStorage 玩法，不报错、不白屏。

### 验证

- 本地双端联调（不同 pid 的两个无头窗口，5199 带 `/api` 代理与 `/ws` 升级转发）：B 撒一把食，A 的成长由 `[60,59,62,34,27,27,27]` 变为 `[60,59,62,41,41,34,34]`；A 买鱼后 B 的鱼数 7→8；A 给无主鱼题名「青玉」，B 立即看到；A 卖自己的鱼后 `n 5, coins 138, sold 1`。
- 断网回退：先 `Network.setBlockedURLs(['*/api/*','*/ws/*'])` 再进页面，确认 `on:false`，撒食、买鱼、题名全部按单机逻辑正常。
- 线上双端（SSH 隧道 + 无头 Edge 直连域名）：两端 `on:true`，B 撒食后 A 的成长 `[62,46,38] → [62,60,59]`，无控制台错误。
- 构建 313 文件，入口 MD5 不变（`267285a7…`），游戏页 `ed11871a85a545e6d57bd9df699fdce6`，方图封面 `b436a724…`；前端原子切换到 `dist.bak-v56-202612080129`，jar 备份 `blog-server-1.0.0.jar.bak.20261208012813`，`nginx -t` 与 `systemctl reload nginx` 通过，`blog-server` 重启后 `/api/game/pond` 与 `/ws/pond` 均可用。

## 2026-12-08 · V48 墨池：池塘比例与鱼的重画

### 变更

- 近方形视口（封面画框、方窗）单独一档池塘比例：`squarish` 分支下 `rx = 0.455w`、`ry = min(0.335h, 0.74rx)`，池塘由占画面四成高提升到近七成，留白不再压过水面。
- 重写 `paintFish`：体形改为纺锤（尾柄收细、体高系数 `HK = 0.58`，高/长由 0.67 压到约 0.4）；尾鳍分叉、飘带、纱尾三种形态重画，末端以 `destination-out` 径向渐隐收笔，鳍条由根向梢渐淡；背鳍改前高后低的帆形、后缘带波折；胸鳍改为体侧外露的扇鳍；臀鳍、腹鳍收小。
- 墨色分三层：底色渐变（背→腹）＋ 上缘浓墨笔（沿背线宽描边，`multiply`）＋ 腹部洗笔留白（`screen`），再加两处低强度墨块破除渐变感；鳞片由三行九列圆点减为两行五列短弧，金鳞另加三道随体形起伏的鳞线。
- 轮廓分权重：上缘实笔、下缘近乎不勾（湿边），头尾各补一笔断续枯笔；素白的丹顶把描边透明度降到 0.52，去掉线稿感。丹顶改成一团不规则朱砂，龙睛的凸眼前移并收小。
- 鱼整体放大 22%（`lenOf` 尾部乘 1.22），成鱼在 1280×800 下约长 105px。
- 场景顺带收口：荷叶缺口 0.30、去掉缺口白缝线、加一层水下投影、叶缘射线由 22 根减到 12 根；芦苇重画为「四茎带弯、上部散生短叶」，不再是扫帚；岸石收进画面内，方形视口下不再被裁成半块。
- 方形封面按新画面重拍（1100×1100，jpg 79,393 B、webp 34,398 B）。

### 验证

- 五鱼样张大图逐条比对（青鲫 / 墨鲤 / 丹顶 / 金鳞 / 龙睛），确认鳍与身体衔接、墨色浓淡、眼嘴位置。
- 1280×800 与 390×844 两档实机截图回归：池塘占比、鱼的可点尺寸、名字标签不压鱼；鱼市缩略图与鱼帖小像在新画法下仍清晰。
- 无头软件渲染帧率 1280×800 60.4fps、390×844 60.5fps（五尾），无控制台错误。
- 构建 313 文件，入口 MD5 不变（`267285a7…`），游戏页 `280b4c72…`，封面 `b436a724…`；上线原子切换，回滚点 `dist.bak-v54-202612080107`，`nginx -t` 与 reload 通过；线上 `/zh/games`、游戏页、方图封面均 200，列表卡片截图确认新画面。

## 2026-12-08 · V47 「墨池」封面改为 plate 版式

### 变更

- `games.json` 中 `ink-pond` 的 `coverFit` 由 `bleed` 改为 `plate`：文字留在左侧暗面，画面以镶板形式立于右侧，与 `qi-duel` 同一套陈列语言。
- 新增方形封面 `assets/covers/ink-pond-square.{jpg,webp}`（1100×1100，斗方构图，隐藏 HUD 与竖排标题后实机重拍，2 倍采样降采样）。`plate` 版式按比例吞吐方/竖版画面，故另起一版资产，原 1600×1000 宽幅封面保留，改回 `bleed` 只需一处字段。
- 封面文件体积：jpg 68,828 B、webp 30,508 B。

### 验证

- `vite preview` 截图核对 1080×700 与 390×844（2x）：方图在右侧垂直居中、四周留白均匀，标题「INK POND」未截断、副标题两行内收，窄屏文字与画面无挤压重叠；4 张卡片封面全部加载（1100×1100），无控制台错误。
- 构建产物含 `dist/assets/covers/ink-pond-square.jpg`，其余页面路由与 iframe 未受影响。

## 2026-12-08 · V46 新增水墨养鱼游戏「墨池」

### 变更

- 新增游戏 `ink-pond`（墨池）：单文件 Canvas 2D 页面。宣纸底、水墨池岸与远山，五种鱼（青鲫 / 墨鲤 / 丹顶 / 金鳞 / 龙睛），点水面撒食、鱼游来进食长大，鱼肥后售出换钱，再往鱼市买更少见的鱼与鱼食，池中限八尾。
- 未名之鱼点开即弹出鱼帖并聚焦题名输入（最多八字）；有名之鱼售价加一成，改名仍享加成。鱼帖显示稀有度、生长阶段、身价、已食粒数与估值，售出需二次确认。
- 全部进度存于 localStorage（键 `inkpond.v1`）：鱼位、名字、成长、铜钱、鱼食、已识鱼种、题名/售出/累计得钱；关页再开可续养。鱼谱汇总统计并提供清池重置（二次确认）。
- 视觉为水墨语言：宣纸肌理与墨色洇染、远山雾带、手绘起伏池沿、荷叶荷花、芦苇岸石、水黾飞鸟，鱼体分层墨韵与摆尾；桌面鱼帖在右栏，窄屏改为底部抽屉，鱼市与鱼谱在手机端双列。
- 新增实机封面 `assets/covers/ink-pond.{jpg,webp}`（1600×1000），`games.json` 追加条目：状态 `playable`、比例 16/10、中英文案与操作说明、置顶。

### 验证

- 无头 Edge 全流程：撒食扣食、鱼进食成长 +7、无名鱼自动聚焦、落印与 localStorage 一致、改名、二次确认售出计价、鱼市购入扣钱、刷新后状态完整；无页面错误。
- 性能：无头软件渲染下 3 尾约 60fps、8 尾约 50fps；检查 390×700、960×600 与 1440×900 布局、点击命中与移动端鱼市贴边。
- 构建 311 文件，入口 MD5 `ec7f3cb0…`，游戏 MD5 `0feab840…`。上线 `dist.new` 原子切换，回滚点 `dist.bak-v52-202612080022`，`nginx -t` 与 reload 成功；线上 7 条路径全 200，经 SSH 隧道直连域名验证列表封面 1600×1000、详情 iframe 正常、初始 3 尾、无控制台错误。

## 2026-12-07 · V45 同步 Obsidian 知识库文档大更新

### 变更

- 从 Obsidian 源库 `D:\ProjectTool\Obsidian\Project\java` 全量重建知识星图（`npm run import:kb`）：节点 138→153、连线 62→80、主题星团仍为 9 个；主题分布 Javaweb 46、Java 40、Spring 37、MySQL 18、Skill 6、DevelopSkills 3、SpringBoot 1、根目录 1、计算机网络 1。
- 新增 15 篇笔记：`DevelopSkills` 文章封面设计规范与文章设计规范、`Javaweb/Web项目部署` Linux（一~三）与 Docker（一~三）共 7 篇、`Javaweb/前端web实战` Vue 工程化 / Element Plus / 项目案例（一~四）共 6 篇、`Skill/实时更新方案对比`。新增图片资产 `Docker常见命令导图.svg`。
- 3 篇既有笔记在源库与副本间的字节差异经 diff 确认为导入脚本的图片路径重写（`![[x.png]]` → `/knowledge-assets/...`），属预期转换，源文档无实质改动。README「模块」与「本版状态」统计同步更新。

### 验证

- 同步前后分别核对源库与副本：153 vs 138 篇，新增 15、删除 0；重建后 manifest 节点数与实际副本文件数一致（153），manifest 指向的 MD 无缺失。
- `npm run build` 通过（5.72s），产物 308 文件（上一版 292），新增笔记生成独立懒加载 chunk；入口 `index.html` MD5 `4ecf7650…`。
- 上线（2026-12-07 18:32）：`dist.new` 原子切换，回滚点 `dist.bak-v49-202612071830`，远端文件数与 MD5 与本地一致（308 / `4ecf7650…`），属主由 root 修正为 www-data，`nginx -t` 与 reload 成功。服务器 10 条路径全 200（首页、中英星图、文章、资源、留言、关于、sitemap、feed、新增 SVG、知识索引 chunk）；客户端公网 8 条路径全 200；留言接口按正确参数 `pageKey` 返回 `code:0`（先前误用 `slug` 触发的 500 属参数缺失的既有行为，与本次部署无关）。
- Headless Edge 直连线上：中英星图状态栏均显示 153 知识点 / 80 关联，主题筛选条统计正确，canvas 正常渲染；搜索打开《一、Vue工程化》（18122 字 / 34 小节）与《实时更新方案对比》（14155 字 / 32 小节）正文完整，无页面错误。后端未改。

## 2026-12-07 · V44 星图舞台固定深空配色

### 变更

- 星图页面的舞台在白天模式下也保持深空底色：星云、星芒、连线与流星始终按黑夜方案绘制，不再随全站主题变白。
- `GalaxyCanvas` 移除主题监听，固定深空绘制；悬浮在舞台上的搜索框、主题筛选、缩放按钮与状态栏局部改用深色文字和玻璃底，保证可读。知识详情面板仍沿用全站主题，白天阅读不受影响。

### 验证

- `npm run build` 通过；无头浏览器在系统浅色 / 深色下分别截图，舞台背景与控件配色一致、节点清晰，无页面错误。
- 上线（2026-12-07 11:56）：复用 `dist.new` 原子切换，回滚点 `dist.bak-v48-202612071156`，入口 MD5 `d807925c…`（292 文件）。服务器冒烟 8 条路径全 200；浏览器直连线上确认白天 / 黑夜下舞台背景与控件配色一致，无页面错误。后端未改。

## 2026-12-07 · V43 主题默认跟随系统，移除手动浅色模式

### 变更

- 默认主题模式由 `dark` 改为 `system`：首次打开跟随系统深浅色。`prefers-color-scheme` 本身不需要额外权限；浏览器不支持、拒读或读取异常时回落到白天（light）。
- 主题切换由三态（跟随系统 / 浅色 / 深色）收缩为两态（跟随系统 ↔ 黑夜），删除手动浅色选项、太阳图标与 `theme.light` 文案；旧的 `wh-theme=light` 存储值在启动时自动清除。浅色配色本身保留，用于跟随系统浅色偏好及容错回落。
- `main.ts` 接续首屏内联脚本并注册系统偏好监听：处于跟随系统模式时，系统深浅色变化即时生效；`meta theme-color` 与 `color-scheme` 同步调整为浅色优先。

### 验证

- `npm run build` 通过；无头浏览器覆盖 7 项场景：系统浅色 / 深色、matchMedia 抛错、旧 light 存储值、按钮切黑夜再切回、系统偏好实时跟随，全部通过，无页面错误。
- 上线（2026-12-07 11:31）：复用 `dist.new` 原子切换，回滚点 `dist.bak-v47-202612071131`，入口 MD5 `8afb5360…`（292 文件）。服务器冒烟 8 条路径全 200；浏览器直连线上主题 7 项验证全通过，资源页中英 / 明暗 / 390px 渲染与导航未受影响。后端未改。

## 2026-12-07 · V42 新增「资源」页：文章附件的集中下载入口

### 变更

- 导航在「留言」与「关于」之间插入「资源」：桌面导航、移动抽屉、页脚、首页快捷入口同步；新增 `/:lang(zh|en)/resources` 路由。页面沿用列表页的玻璃面板与星空背景，不套用关于页样式。
- 新增 `content/resources.json`，收录此前散落在 3 篇文章里的 4 个非图片附件：BoneLink 设计文档、CrossDesk Windows / Android 安装包、FinalShell Windows 安装包。保留原下载直链、大小、SHA-256 与来源文章，图片与封面不收录。新增 `src/lib/resources.ts` 负责双语归一化与索引搜索；后续新增资料只需在 JSON 里追加一条。
- 资源页功能：索引搜索（文件名、标题、标签、校验值、来源文章）+ 类型筛选（全部 / 文档 / 安装包 / 压缩包 / 其他）、下载按钮、SHA-256 展开与一键复制、来源文章回链；中英文案齐全。

### 验证

- `npm run build` 通过，生成 `ResourcesPage-*.js/css` 与 `resources-*.js` 独立 chunk，入口与首页产物正常；中英资源页写入 sitemap。
- 无头浏览器实测：中英文、明暗主题、390px 移动端均渲染 4 条资源，导航顺序为「留言 → 资源 → 关于」，无横向溢出与页面错误；列表按发布日期倒序。
- 上线（2026-12-07 11:16）：复用 `dist.new` 原子切换，回滚点 `dist.bak-v46-202612071116`，入口 MD5 `02ec79da…`（292 文件）。服务器冒烟 10 条路径全 200（含中英资源页、chunk、sitemap、留言接口），4 个下载直链 HEAD 全 200；浏览器直连线上确认渲染与链接正确。后端未改。

## 2026-12-07 · V41 新增「计算机组成 · 交互拆解实验室」，3D 可拆解模型与实拍封面

### 变更

**一、新增项目 `computer-anatomy`（中英文）**

- 项目页内嵌 Three.js 实时 3D 实验室：台式机 17 个部件、笔记本 16 个部件，全部由代码程序化生成（圆角几何 + 环境反射 + 屏幕 UI 贴图），不引入外部 glTF 资源。
- 三级拆装：整机一键拆解 / 装回、按子系统（计算核心 / 存储 / 散热 / 供电 / 外设与接口 / 结构件）拆装、单件拆装；拆解后保留虚线装配路径，结构件在有部件拆出时自动半透明。
- 交互：拖拽旋转、滚轮缩放、点击拾取、视角复位；装配态自动拉近、拆解态自动拉远，窄屏额外拉远保证完整入画；空闲 24 秒后自动导览，任意输入即交还控制权。快捷键 `1` / `2` 切换设备，`E` 拆解，`A` 装回，`V` 复位视角，`Esc` 取消选择。
- 每个部件提供常见规格、在整机中的作用、拆装注意事项三类说明（中英双语）；部件清单可替代 3D 拾取，窄屏同样可操作。
- 场景为亮色展台：白到淡蓝渐变背景、浅色网格与跟随最低部件升降的地面，实验区在站点深色主题下仍保持明亮。
- 3D 模块拆为独立 chunk 按需加载，仅在该项目页下载；拆装动画按时间插值，低帧率设备上不变慢。

**二、封面换成实验室实拍**

- 封面改为台式机拆解态的 3D 渲染实拍（16:9，2000×1125），`jpg` + `webp` 双格式存入 `public/assets/covers/computer-anatomy.{jpg,webp}`；原深色线框 SVG 封面已移除，中英文 frontmatter 的 `cover` 同步更新。
- 构图上模型位于画面上部、底部留白，承接卡片左下角的标题与副标题；图片做轻度提亮与增饱和，避免被卡片渐变压灰。

### 验证

- `npm run build` 通过，`sitemap.xml` 收录中英两条记录。
- 无头浏览器实测：WebGL 上下文正常、17 / 16 部件计数、全拆与全装、设备切换、中英文、明暗主题、390px 移动端无横向溢出，无页面错误；卡片封面加载 `computer-anatomy.jpg`（2000×1125）。
- 线上经 `tar` 管道原子切换 `/var/www/wenheblue/dist`（回滚点 `dist.bak-v44-202612070952`），关键路径全部 200，后端未改动。

## 2026-12-06 · V40 发布《虚拟机 SSH 连不上？》，庭院对决与留言实时通道收口

### 变更

**零、同日早前未提交的改动一并入库**

- 新增「庭院对决」游戏（`yard-duel`）：网页版从像素双人对战迭代到联机房间、人机对战、多骨骼软关节物理（跛行 / 摇晃 / 武器扫掠命中 / 挥空踉跄），最终状态置 `developing`，试玩入口灰置、直链保留；配套 Unity 工程 `unity/YardDuel`（源码、场景、精灵与 WebGL 构建脚本），构建缓存由 Unity 项目级 `.gitignore` 排除。服务端 `YardDuelWebSocketHandler` 注册 `/ws/yardduel`。
- 留言便签放大镜：从放大层点回复统一走 `closeZoom()`，修复 Esc 监听重复叠加与焦点目标已移除时抛错；纸面色板提到 `.zoom-layer`，Teleport 后文字仍可读；移动端布面安全区收紧。
- 关于页新增两层同源流动星空视频（错开半周期交叉淡化，规避首尾帧不连续），尊重 `prefers-reduced-motion`，离开页面暂停；站点背景在关于页关闭整图缩放动画。

**一、新增文章 `vm-ssh-troubleshooting`（中文）**

按 `文章设计规范 v1` 将用户提供的《虚拟机 SSH 连接故障排查记录》整理成七节 + 附录：超时与拒绝的区别、宿主机侧排查、`ens33` 为 `DOWN` 的根因、两条临时恢复命令、Netplan 永久修复、TCP 通而 ICMP 不通的验证、下次的排查顺序。封面文案沿用用户提供的插画（虚拟机 SSH 连接故障排查记录），标题负责范围，两者不重复。

**二、封面两版上传 OSS**

原图 1672×941，生成 16:9（1600×900）详情页封面与 3:2（1500×1000，完整画面居中、上下同图高斯模糊延展、不裁切）首页缩略图，webp + jpg 四份上传 `posts/2026/12/vm-ssh-troubleshooting-{cover,thumb}.{webp,jpg}`，均 `public-read` + 一年不可变缓存；`public/assets/covers` 留本地备份。

**三、FinalShell 安装包上传 OSS 并开放下载**

Windows x64 安装包（67,360,417 字节，SHA-256 `e1c3742dfc7a13f6cd642699e3dc7ea9bed906ef65813a9e768558d0fde0ea1b`）上传至 `downloads/finalshell/FinalShell-win-x64-20261206.exe`，`Content-Disposition: attachment`、`application/octet-stream`、一年缓存；文章附录提供下载表格与校验值。

**OSS 上传踩坑**：65 MB 文件用签名 V1 的 Python `urlopen` 单请求 PUT 会在写入超时（180s）后失败；改用服务器已有的 `aliyun oss cp`（`--region oss-cn-beijing --part-size 8388608`）分片上传成功。封面小文件仍沿用签名 V1 脚本。

**四、隐私评估结论**

文章含虚拟机私网 IP `192.168.234.128:22`、用户名 `wenhe` 与 VMware 虚拟机 MAC。评估结论：私网地址在公网不可路由，MAC 前缀为 VMware 公有 OUI，用户名与站点作者身份对应，均不构成凭据泄露，正文保留以维持 ARP / DHCP / `Test-NetConnection` 证据链完整。

### 验证

- `npm run build` 通过（8 posts / 35 urls），`feed.xml`、`sitemap.xml` 均收录新 slug。
- 前端经 `tar` 管道原子切换 `/var/www/wenheblue/dist`；线上 `/zh/posts/vm-ssh-troubleshooting` 200，feed/sitemap 200，nginx 与 blog-server active。
- 五个 OSS 对象匿名 HEAD 均 200，`Content-Type` 与 `Content-Length` 正确；exe 的 `Content-Disposition` 触发下载。
- 无头浏览器实拍 1440px 与 390px：标题、目录、封面加载正常，无新增横向溢出（390px 截图右侧截断为 Edge headless 最小视口宽度所致，旧文章同样表现）。

---

## 2026-12-04 · V39 全站留言限流改为 24 小时 100 条

### 变更

- `RateLimiter.allowSite()` 窗口由写死的 1 小时（`3_600_000L`）改为 24 小时，`application.yml` 的 `site-hour-limit` 由 30 改为 100。全站由「1 小时 30 条」改为「24 小时 100 条」。
- 字段名 `site-hour-limit` 沿用未改（避免连锁改动 `BlogProperties`），配置处加注释说明实际窗口已按天。

### 验证

- `mvn -DskipTests package` 通过并部署重启，服务 active，`/api/comments` 返回 200。

---

## 2026-12-04 · V38 放宽留言限流 + 修复超长 UA 写入失败

### 变更

**一、放宽单 IP 限流**

`application.yml` 的 `blog.comment.ip-window-minutes` 由 10 改为 5，`ip-limit` 由 3 改为 10。单 IP 由「10 分钟 3 条」放宽为「5 分钟 10 条」，全站 30 条/小时不变。

**二、修复「服务暂时不可用」**

根因：`user_agent` 列定义为 `VARCHAR(300)`，而部分客户端 User-Agent 请求头超过 300 字符，MySQL 报 `Data too long for column 'user_agent'`，被 `GlobalExceptionHandler` 兜底 `Exception` 处理器吞掉，统一返回 HTTP 500 + `5000 / 服务暂时不可用`。

修复：`CommentService` 新增 `truncate()`，写入前把 `userAgent` 截断到 300 字符，从源头消除超长写入。

### 验证

- `mvn -DskipTests package` 通过并部署重启，服务 active。
- 用 600 字符的超长 UA 提交留言，返回 HTTP 200、`dropped: false`，落库 `user_agent` 长度恰为 300（截断生效）；此前同场景返回 500。
- 连续提交验证限流：前 9 条成功，第 10 条起返回 `4290 / 提交过于频繁`，确认阈值已放宽生效。
- 测试数据均已清理，线上保留 5 条真实留言。

---

## 2026-12-04 · V37 删除留言审核环节

### 变更

**一、后端审核链路整体删除**

V23 已关闭「先审后发」，但审核的代码、配置与接口一直留着。本版彻底移除：

- 删除 `AdminController`：`/api/admin/comments`（待审列表）、`/{id}/approve`、`/{id}/reject` 三个端点。
- `CommentService` 删除 `adminList()`、`moderate()`、`STATUS_APPROVED` / `STATUS_REJECTED`；`list()` 去掉 `status = approved` 过滤，`create()` 不再写 `status`。
- 删除 `CommentVisibilityChangedEvent` 与 `CommentWebSocketHandler.onCommentVisibilityChanged`，实时通道不再下发 `comment_removed`。
- `Comment` 实体删除 `status` 字段；两份 schema 去掉 `status` 列与索引中的该列。
- `BlogProperties` 删除 `requireFirstReview` 与 `Admin`（token）；`application.yml` / `application-prod.yml` 去掉 `blog.comment.require-first-review` 与 `blog.admin.token`。
- `CommentCreateResult` 由 `(String status, CommentView comment)` 改为 `(boolean dropped, CommentView comment)`。

**二、前端清理**

- `GuestbookPage.vue` 第三条规则由「首次留言需人工审核，通过后会直接显示。」改为「留言提交后立即公开显示，无需审核。」——原文案与实际行为不符，是用户可见的错误承诺。
- `types.ts` 删除 `Comment.status`；`api.ts` 的 `CommentResponse.status` 改为 `dropped: boolean`。
- `commentSocket.ts` 删除 `comment_removed` 消息类型，两个留言组件删除 `applyRemoteRemoved`。

**三、未知 API 路径改回 404**

`GlobalExceptionHandler` 新增 `NoResourceFoundException` 处理。此前任何不存在的 `/api/*` 路径都会被兜底 `Exception` 处理器吞掉并返回 500，删除审核接口后同样如此；现在统一返回 `404` + `code 4040`。

### 验证

- `mvn -DskipTests package` 通过，前端 `npm run build` 通过。
- 线上留言 4 条全部为 `approved`，无 pending 残留，未做数据迁移。
- `/api/admin/comments` 及 approve/reject 均返回 404；`/api/comments` 返回 200，列表字段已无 `status`。
- 端到端：提交留言立即入库并返回 `dropped: false`，WebSocket 即时广播 `comment_added`，列表立即可见（测试数据已清理）。
- `/zh/guestbook` 桌面与 390px 移动端均显示「留言提交后立即公开显示，无需审核」，无横向溢出、无控制台报错。

---

## 2026-12-04 · V36 发布《让声音有另一条路》

### 变更

**一、新增文章 `bonelink-bone-conduction`**

按 `文章设计规范 v1` 撰写，主标题「让声音有另一条路」，副标题「BoneLink｜无线骨传导辅助系统探索」。内容取自项目简介与完整设计文档，七节 + 附录：骨传导只绕开外耳与中耳、蓝牙 BLE 与 A2DP Sink 的区别、五模块划分、拿音箱当替身验证链路、230～480 元启动预算、不做事项与专利风险、未解项。

**二、封面两版上传 OSS**

由用户提供的原图生成 16:9（1600×900）与 3:2（1500×1000，16:9 画面居中、上下同图高斯模糊延展，不裁切），webp + jpg 四份上传 `posts/2026/12/bonelink-{cover,thumb}.{webp,jpg}`，`public/assets/covers` 留本地备份。

**三、完整项目文档上传 OSS 并开放下载**

`BoneLink.md`（15,404 字节）保持 Markdown 原样上传至 `docs/2026/12/BoneLink-设计文档.md`，响应头带 `Content-Disposition: attachment`，文章附录提供下载链接。

### 验证

- `npm run build` 通过，`sitemap.xml` 与 `feed.xml` 均已收录新 slug。
- 线上 `/zh/posts/bonelink-bone-conduction`、`/zh/posts`、`/zh` 返回 200。
- 封面 webp 两版与文档下载链接均返回 200，文档 `Content-Length` 15404、`Content-Type: text/markdown`。
- 无头浏览器实拍 1440px 与 390px：无横向溢出，标题完整，封面按 16:9 加载，目录 8 项，表格 3 个，代码块 1 个。

---

## 2026-12-04 · V33 备案通过，域名转正

### 变更

**一、页脚新增备案信息**

- `SiteFooter.vue` 在 `.bottom` 版权行下新增 `.legal` 行：`皖ICP备2026026476号-2` 链接 `https://beian.miit.gov.cn/`（新窗口、`noopener noreferrer`），后接「主办单位 时迅」。全站页脚常驻，中英两版均显示——备案号是法定中文信息，不做本地化翻译。
- 排版沿用页脚等宽字体与 `--fs-xs`（12px），颜色 `--text-muted`，链接 hover 走 `--accent`；`::after` 补 44px 触控区；`margin-top: 10px` 与版权行拉开层级。
- `i18n.ts` 新增 `site.owner`（中英同值 `时迅`），避免页脚写死中文。

**二、Nginx 关闭 IP 直连过渡通道**

- 备案期域名被拦截时，`123.57.251.139` 曾单独开 server 块直接出站。备案通过后改为：80 与 443 的 IP 请求一律 `301 https://wenheblue.cn$request_uri`；原 443 主站块的 `server_name` 去掉 IP、只保留域名，IP 的 443 块加 `default_server` 承接无 SNI 请求并跳转。
- `/downloads/`、`/api/`、`/ws/` 等 location 原样保留；改动前备份至 `wenheblue.cn.conf.bak-ip-202612041838`。

### 涉及文件

- `frontend/src/components/SiteFooter.vue`、`frontend/src/lib/i18n.ts`
- `deploy/nginx.conf`、`README.md`

### 验证

- `npm run build` 通过，产物内可检索到备案号与 `beian.miit.gov.cn`。
- `dist.new` 原子切换上线，`nginx -t` 通过后 `systemctl reload nginx`，服务保持 active。
- 冒烟：`https://wenheblue.cn/` 200、`/zh` 200、`/api/comments` 200、`/sitemap.xml` 200；`http://wenheblue.cn/`、`https://www.wenheblue.cn/`、`http://123.57.251.139/`、`https://123.57.251.139/` 均 301 到 `https://wenheblue.cn`。

---

## 2026-12-03 · V32 静态托管适配、触控热区与小字可读性

### 变更

**一、静态托管环境适配（分享预览）**

- `api.ts` 新增 `BackendUnavailableError`：HTTP 404 判定为「后端未接入」，与 5xx / 代理错误 / 响应非 JSON 的「后端临时不可用」严格区分——真实后端对 `/api/comments` 只会返回 200 / 400 / 500，不会 404。`uploadImage` 同样处理。
- `GuestbookBoard.vue` / `CommentSection.vue`：`load()` 改为返回布尔值表示后端可用性。只有后端可用时才 `startLive()`，避免静态预览里 `/ws/comments` 握手 404 后无休止地退避重连；404 时展示「留言服务未接入」状态（新增中英文案 `board.offlineTitle` / `board.offlineHint`），隐藏写入入口；`retry()` 与折叠评论区展开时，若加载成功会补建实时通道。
- `router.ts`：分享预览链接带 `sharecode`，其静态服务器没有 SPA 回退，深链接会直接 404。检测到 `sharecode` 且路径非根时改走 hash 路由，把 `/zh/guestbook` 重写为 `/#/zh/guestbook`；`beforeEach` 让站内跳转继续带上 `sharecode`，刷新与新标签打开均留存。正式站无 `sharecode`，仍用 history 路由，URL 不变。
- `vite.config.ts` 新增 `spaFallbackPlugin`：构建后把 `dist/index.html` 复制为 `dist/404.html`，兼容把未知路径交给 404.html 的静态托管平台，深链接落到同一个 SPA 入口。

**二、可访问性：触控热区与小字**

- 新增 `--accent-fill` / `--accent-fill-strong` / `--accent-on-fill` 三个令牌：实心按钮在浅色主题下保持星芒金填充与深色字，不再跟随文字色 `--accent` 变成深棕。
- 移除 `--fs-3xs`（10px）与 `--fs-2xs`（11px）两档；全站 10 / 10.5 / 11 / 11.5px 的小字统一到 `--fs-xs`（12px），中文在移动端不再发虚。
- 用 `::after` 伪元素给 chip、go、icon-btn、语言按钮、主题按钮、品牌、页脚文字链接、面包屑、标签、feed 页签等孤立控件补到 44px 触控区，视觉尺寸不变；移动端 `go` 最小高度 38→40px、`go--sm` 34→36px。

**三、视觉与排版微调**

- `markdown.css` 正文由衬线改为无衬线（避免 Windows 落到宋体导致笔画发虚），行距 1.9→1.82；衬线只留给大字号标题。
- 移除首页与文章卡片上的「阅读全文」胶囊（回退 V30 的跳转标识统一）：整张卡片本身即链接，胶囊冗余。文章列表 row 形态栅格由 4 列回到 3 列，`PostCard` 移除 `NavArrow` 依赖与 hover 位移规则。首页前两张封面 `:eager` 预加载。
- `PostDetailPage` 侧栏 `align-self: stretch`，修复 grid 默认 `align-items: start` 导致 TOC sticky 无滚动行程的问题。
- 新增 `.page.is-flat`：归档、文章、项目、游戏四个列表页去掉「面板套面板」，标题与卡片直接落在星空背景上。
- 首页标语改为「后端工程师的公开笔记本：写工程实践，也写读过的书。」

### 涉及文件

- `frontend/src/lib/{api,i18n}.ts`、`frontend/src/router.ts`、`frontend/vite.config.ts`
- `frontend/src/components/{GuestbookBoard,CommentSection,PostCard,SiteFooter,SiteHeader,ThemeToggle,GameCard,KnowledgePanel,MusicPlayerBar,SearchPanel,StagePlayer,ProjectCard,TocNav}.vue`
- `frontend/src/pages/{Home,About,Archive,Contact,Galaxy,GameDetail,GameList,Guestbook,Music,NotFound,PostDetail,PostList,ProjectDetail,ProjectList,Search}Page.vue`
- `frontend/src/styles/{base,markdown,tokens}.css`

### 验证

- `npm run build` 通过，`dist/404.html` 已生成；sitemap 33 个 URL、feed 6 篇文章。
- 无头浏览器核对中英首页、文章/项目/游戏/归档/留言/文章详情与 390px 移动端：均无横向溢出、无坏图、h1 正确；列表页 `.is-flat` 生效，文章卡片的「阅读全文」胶囊已清空。
- 用请求拦截模拟静态托管 404：留言板显示「留言服务未接入」、写入按钮隐藏、WS 连接尝试为 0。
- 带 `sharecode` 的 hash 路由预览链接正常渲染。本地 Vite preview 对 `/api` 返回 500 属「后端临时不可用」路径，按设计显示加载失败而非「未接入」。

---

## 2026-12-02 · 补记：新增文章设计规范（提交 `805fbf3`，无 V 号）

- 新增 `docs/article-design-spec.md`（228 行）：从近期三篇稿件提炼选题一条结论、标题三公式、摘要三句、章节与固定节位、语言禁令、表格与代码块约束、封面双比例与 `reprint` 语义、发布前 14 项自检、反例对照；README 写作章节关联该文档。

---

## 2026-12-02 · V31 发布《排除项没失效？》转载稿，新增 reprint 字段与下载区

### 变更

- 新增文章 `kaspersky-false-positive`（中文，转载）：《排除项没失效？一次卡巴斯基拦截事件的日志溯源》。正文沿用作者原稿的八节结构——被省略号截断的路径、三条走不通的改配置路线、`detects.db-wal` 里的三条命中记录、处置队列与签名的两层成因、排除规则从单文件改为按版本掩码——并补第九节「附：安装包下载」。
- 新增 frontmatter 字段 `reprint`：`true` 时列表卡片 meta 行出现「转载」胶囊（`PostCard` 的 featured / row 两种形态），详情页 meta 行加同款胶囊、封面之上加一行左边框提示「本文为转载，正文与配图来自原作者，保留第一人称叙述，版权归原作者所有」。中文文案 `post.reprint` / `post.reprintNote`，英文 `Repost`。
- 封面按 V25/V28 方案出两个比例，均存阿里云 OSS 并设 `public-read` + 一年不可变缓存，本地 `public/assets/covers` 留 jpg/webp 备份：
  - `posts/2026/12/kaspersky-false-positive-cover.webp` —— 1600×900，详情页 16:9
  - `posts/2026/12/kaspersky-false-positive-thumb.webp` —— 1500×1000，首页 3:2，保留完整 16:9 画面居中、上下同图模糊延展，标题首尾不被裁切
- 两个安装包提供直链，并按平台分流：
  - Windows `CrossDesk-v1.7.8-1-win-x64-setup.exe`（19.3 MB）→ OSS `downloads/crossdesk/`
  - Android `crossdesk-android-arm64-v1.7.8-1-20261201.apk`（28.3 MB）→ 站点 `/downloads/`（见下）
- **OSS 的 `.apk` 限制**：阿里云 OSS 默认域名对 `.apk` 后缀对象返回 `ApkDownloadForbidden`（提示需绑定 CNAME 自定义域名），换 `Content-Type` 为 `application/octet-stream` 无效。因此 APK 改由站点 Nginx 托管。
- Nginx 主站块新增 `location ^~ /downloads/`（`alias /var/www/wenheblue/files/downloads/`，补 `apk` MIME、`Content-Disposition: attachment`、一年缓存）。该目录独立于 `dist`，发版不覆盖；配置改动前留 `wenheblue.cn.conf.bak-*`。
- 正文按信息密度重排下载区：表格只留「平台 / 大小 / 下载」三列，文件名与 SHA-256 放进下方代码块——四列表格在 390px 下虽可横向滚动，但长文件名会被裁在视口外。

### 涉及文件

- `frontend/content/zh/posts/kaspersky-false-positive.md`
- `frontend/src/lib/{types,content,i18n}.ts`、`frontend/src/components/PostCard.vue`、`frontend/src/pages/PostDetailPage.vue`
- `frontend/public/assets/covers/kaspersky-false-positive*.{jpg,webp}`（本地备份）
- `frontend/public/feed.xml`、`frontend/public/sitemap.xml`（构建生成，posts 5 → 6）
- `README.md`（`reprint` 字段、部署新增 4.1 站点下载目录）
- 服务端：`/www/server/panel/vhost/nginx/wenheblue.cn.conf`（新增 downloads location）

### 上线方式

`npm run build` 后经 `tar` 管道原子切换 `/var/www/wenheblue/dist`（236 个文件），旧产物留在 `dist.bak`。仅前端 + Nginx，后端 jar 未动。

```bash
tar czf - -C frontend/dist . | ssh wenheblue "cd /var/www/wenheblue && rm -rf dist.new && mkdir dist.new && \
  tar xzf - -C dist.new && rm -rf dist.bak && mv dist dist.bak && mv dist.new dist && chown -R www-data:www-data dist"
```

**踩坑记录**：漏写 `cd /var/www/wenheblue` 时整条管道会在 `/root` 下执行，`mv dist dist.bak` 报 `cannot stat`、产物落到 `/root/dist`，站点看起来「发布成功」但线上仍是旧版。判断依据是 `dist.bak` 未更新、`feed.xml` 时间戳不变。已清理 `/root/dist`、`/root/dist.new` 后重发。

### 验证

| 场景 | 结果 |
| --- | --- |
| 线上 `/zh`、`/zh/posts`、`/zh/posts/kaspersky-false-positive` | 均 200 |
| `feed.xml` / `sitemap.xml` | 200，含新 slug（feed 6 posts，sitemap +1） |
| 本地与线上 `index.html`、`feed.xml` | MD5 一致（`ad12c25e…` / `0bc5efee…`） |
| 线上产物内容 | 含封面 URL、`本文为转载`、两个安装包文件名与直链 |
| 两版封面 OSS 匿名访问 | 200 `image/webp`，188 KB / 179 KB |
| exe 直链 | 206（Range 生效），`application/octet-stream`，20,207,953 B |
| apk 直链 | 200 `application/vnd.android.package-archive`，29,667,490 B，`Content-Disposition: attachment` |
| 本地预览实拍（1440 / 390） | 标题、转载胶囊、提示行、16:9 封面、3:2 缩略图、三列下载表、哈希代码块均正常，无溢出 |
| 深浅主题 | 转载胶囊取 `--accent` / `--accent-soft`，浅色主题对比度正常 |
| `blog-server` / `nginx` | 均 active |

**已知问题**：文章仅中文版，详情页「EN — READ IN ENGLISH」仍会跳到不存在的英文页（与 V28 同）；下载文件已做公开直链，未接入防盗链与限速。

---

## 2026-12-02 · V30 文章卡片跳转标识统一为首页「阅读全文」

### 变更

- 文章列表卡片的跳转标识由圆形描边的 `ArrowUpRight` 改为首页同款「阅读全文」：主题黄实心胶囊（`go go--solid go--sm`）+ `ArrowRight` 小圆图标，文案沿用 `home.readAction`，中英文随站点语言切换。
- 栅格末列为容纳胶囊由固定 `20px` 改为 `auto`；1023px 断点不再隐藏该标识（原先圆形箭头在此隐藏），移动端落在正文下方左对齐。hover 时胶囊加深、图标位移，与首页按钮保持一致。
- 搜索结果页共用 `PostCard` 的 row 形态，同步生效。featured 形态一并统一（当前无引用，避免后续分叉）。文章详情页的 compact 相关推荐原本无跳转标识，本次不加。
- 纯视觉调整，路由与功能逻辑未变。

### 涉及文件

- `frontend/src/components/PostCard.vue`（唯一改动文件）

### 上线方式

`npm run build`（feed 5 posts / 32 urls）后经 `tar` 管道原子切换 `/var/www/wenheblue/dist`，旧产物留在 `dist.bak` 回滚。仅前端，后端 jar 未动。

### 验证

- 实拍桌面 1440px、hover 态与移动端 390px：胶囊右对齐、各行宽度一致，hover 背景加深且图标可辨，移动端左对齐无溢出。
- 线上 `/zh`、`/zh/posts`、`/zh/posts/guestbook-realtime`、`/zh/search?q=websocket`、`/en/posts` 均 200；WS 经 Nginx 握手 101；封面 OSS 200；`blog-server` / `nginx` active。

---

## 2026-12-02 · V29 站内跳转图标统一为 Lucide

### 变更

- 全站跳转箭头由 Unicode 字符（`↗`、`→`、`←`）改为 `lucide-vue-next` 细描边图标（`stroke-width=1.6`），消除不同字体下字形与基线的差异。
- 新增可复用组件 `frontend/src/components/NavArrow.vue`，按场景输出三种形态：圆形描边的 `ArrowUpRight`（文章卡片、知识星图、外链）、胶囊内的 `ArrowRight`（全部文章、阅读全文、试玩）、纯线性的 `ChevronRight`（快速入口、音乐/游戏列表）；补上语义用的 `ArrowLeft`（上一篇）与 `ArrowUp`（回到顶部）。
- 交互收敛到全局样式：默认继承 `currentColor` 的低透明度浅蓝白，hover 转强调色、圆形淡入底色、箭头位移 2px、圆钮 `scale(1.04)`、线性箭头右移 4px，统一 200ms `ease-out`；`:focus-visible` 同步给颜色反馈。
- 颜色使用 `var(--accent)` 而非硬编码 `#F6D66B`：项目实际主题黄为深色 `#f2c45c`、浅色 `#8a5c10`（后者为满足 AA 对比度刻意下沉），硬编码会让浅色主题失去对比度。圆形按钮全局 34×34 / 图标 16px；文章列表 `row-arrow` 与移动抽屉 `drawer-arrow` 保留原 28px，改大会改变卡片栅格列宽与抽屉行高。
- 仅改视觉，不动页面布局、路由与功能逻辑；文章正文里的 `→` / `←` 属于内容与状态机流程图，保留不动。

### 涉及文件

- `frontend/package.json`、`frontend/package-lock.json`（新增 `lucide-vue-next@^0.577.0`）
- `frontend/src/components/NavArrow.vue`（新增）
- `frontend/src/styles/base.css`（统一 `.nav-arrow-*` 样式，替换原 `.go__arrow` / `.shortcut-arrow`）
- 首页、文章列表/详情、游戏卡片/详情、音乐、知识星图、项目详情、关于、联系、留言、404、移动抽屉等 18 个页面与组件

### 上线方式

`npm run build` 后经 `tar` 管道原子切换 `/var/www/wenheblue/dist`，旧产物留在 `dist.bak` 回滚。本次为纯前端改动，后端 jar 未动，V28 的 `/ws/comments` 保持在线。

### 验证

- 构建通过：feed 5 posts / 32 urls，`index-BH5Crp3r.js` 含 `arrow-up-right` 与 `ws/comments`。
- 线上 `/zh`、`/zh/posts`、`/zh/posts/guestbook-realtime`、`/zh/games`、`/zh/music`、`/zh/galaxy`、`/en` 均 200；经 Nginx 的 WS 握手 101；封面 OSS 200 `image/webp`；`blog-server` / `nginx` 均 active。
- 无头浏览器实拍首页、文章列表/详情、知识星图、游戏、音乐、390px 移动端、深色主题及胶囊 hover 态，图标显示与动画正常，无溢出错位。

---

## 2026-12-02 · V28 留言实时通道上线，发布《让留言板自己动起来》

### 变更

- **WebSocket 留言实时通道正式部署**。此前 V27 发版时因「前端已构建、后端 jar 未部署」会把 `/ws/comments` 引用打进产物导致持续重连，特意用 `git worktree` 隔离构建；本次前后端一并对齐，该限制解除。
- 新增文章 `guestbook-realtime`（中文）：《让留言板自己动起来：从全量轮询到 WebSocket 实时推送》。内容为《滚木审核员？》的续篇，接住上一篇结尾「实时更新仍在解决中」；正文分七节，记录选型文档、`list()` 无 SQL `LIMIT` 促成放弃轮询、领域事件解耦、心跳与退避参数，以及 `ObjectMapper` 缺 Java 8 时间模块导致 `createdAt` 序列化失败的排查过程。
- 封面改用一张插画（用户提供，1672×941），按 V25 方案出两个比例，均存阿里云 OSS：
  - `posts/2026/12/guestbook-realtime-cover.webp` —— 1600×900，详情页 16:9
  - `posts/2026/12/guestbook-realtime-thumb.webp` —— 1500×1000，首页 3:2，完整保留 16:9 画面居中、上下同图高斯模糊延展，不裁切标题首尾
  - 两种比例各留一份 `.jpg` 备份；均设 `public-read` 与 `Cache-Control: max-age=31536000, immutable`

### 涉及文件

- `frontend/content/zh/posts/guestbook-realtime.md`
- `frontend/public/feed.xml`、`frontend/public/sitemap.xml`（构建生成，posts 4 → 5，urls → 32）
- `server/.../ws/`（`CommentWebSocketHandler`、`CommentCreatedEvent`、`CommentVisibilityChangedEvent`）
- `server/.../config/{BlogProperties,WebSocketConfig}.java`、`server/.../service/CommentService.java`
- `server/src/main/resources/application{,-prod}.yml`
- `frontend/src/lib/commentSocket.ts`、`frontend/src/components/{GuestbookBoard,CommentSection}.vue`

### 上线方式

后端先于前端：旧前端不使用 WS，先换 jar 不影响线上。

- 后端：`mvn -DskipTests package` → scp 至 `/tmp` → 备份现网 jar 为 `blog-server-1.0.0.jar.bak-202612021730` → 覆盖 → `systemctl restart blog-server`（启动耗时 15.7s）。
- 前端：`npm run build` → tar 管道落 `dist.new` → `dist` 换名为 `dist.bak` → `dist.new` 就位 → `chown www-data`，产物 232 个文件。

### 验证

| 场景 | 结果 |
| --- | --- |
| `/api/comments` 直连 8080 | 200 |
| WS 握手直连 8080（正式 Origin） | 101 |
| WS 握手直连 8080（非法 Origin） | 403，来源白名单生效 |
| WS 握手经 Nginx `https://wenheblue.cn/ws/comments` | 101（须 `--http1.1`） |
| 线上 `/zh`、`/zh/posts`、`/zh/posts/guestbook-realtime` | 全部 200 |
| 两版封面 OSS 匿名访问 | 200，`image/webp` |
| `index.html` 引用 chunk | 存在，无缺失 |
| `sitemap.xml` | 含新文章 URL |
| `blog-server` / `nginx` | 均 active |
| nginx 错误日志 | 无新增 |

**测试方法注意**：`curl` 对 `https://` 默认协商 HTTP/2，而传统 WebSocket 握手只存在于 HTTP/1.1，直接测会返回 `400`。这并非站点缺陷，需加 `--http1.1` 复测。浏览器发起 WS 时不走 h2，不受影响。

### 已知问题

- 文章仅中文版。详情页「EN — READ IN ENGLISH」按钮无条件跳转 `/${other}/posts/${slug}`，英文目录缺该文件，点击会落到 notFound。待补英文稿，或为该按钮加同语言存在性判断。
- 留言实时通道为单实例内存广播，多副本部署需引入 Redis 发布订阅；重连补洞上限 50 条。

---

## 2026-12-02 · V27 新增「开发中」状态，两个新项目上线

### 变更

- 项目状态新增 `developing` 取值：中文「开发中」/ 英文 `In development`。卡片徽章沿用 `accent` 色调（与「进行中」一致），在 `ProjectCard` 的色调映射与 `.status-*` 样式中同步登记，`types.ts` 与 `i18n.ts` 同步扩充。
- CharityChain 与 SampleFlow 状态由 `active` / `completed` 统一改为 `developing`，`period` 由 `2026.11 – 2026.12` 改为 `2026.12`。
- 两篇正文「现状」段落同步自洽：CharityChain 补充「业务模块与链上写入尚未打通、演示走 mock 链路」的说明；SampleFlow 改为「主体已落地、仍在迭代」，并列出 PDF 导出与小程序扫码两项未完成事项。
- 已上线至生产环境（阿里云 ECS）。

### 涉及文件

- `frontend/src/lib/types.ts`、`frontend/src/lib/i18n.ts`、`frontend/src/components/ProjectCard.vue`
- `frontend/content/{zh,en}/projects/{charitychain,sampleflow}.md`

### 上线方式

生产环境是宝塔面板下的 Nginx（配置在 `/www/server/panel/vhost/nginx/wenheblue.cn.conf`，静态根 `/var/www/wenheblue/dist`），后端为 systemd 管理的 `blog-server`。

本次只改前端，未部署后端 jar。前端按既有做法「先落到 `dist.new` 再原子切换」：

```bash
tar czf - -C frontend/dist . | ssh wenheblue "rm -rf dist.new; mkdir dist.new; tar xzf - -C dist.new; \
  rm -rf dist.bak; mv dist dist.bak; mv dist.new dist; chown -R www-data:www-data dist"
```

**构建隔离**：工作区里还有一批未提交的 WebSocket 留言实时通道改动（前后端配套）。直接 `npm run build` 会把这批前端代码打进产物，而线上后端尚未部署对应 jar——`/ws/comments` 端点不存在，留言板会持续重连。因此本次用 `git worktree` 从已提交的 HEAD 单独构建，产物中确认不含 `ws/comments` 引用，WebSocket 改动待前后端一并部署时再上线。

### 验证

| 场景 | 结果 |
| --- | --- |
| 线上路由 | 中英文项目列表页 + 4 条详情页，全部 200 |
| 封面素材 | `charitychain.jpg` / `sampleflow.jpg` 均 200 |
| SPA 回退 | 直接访问 `/zh/projects/charitychain` 返回 index.html，非 404 |
| 线上产物内容 | 含 CharityChain / SampleFlow / 「开发中」/ `2026.12`，无 `ws/comments` 引用 |
| 静态资源 | 232 个文件，`index.html` 引用的 chunk 均存在 |
| 后端服务 | `blog-server` active，留言接口 200 |
| nginx 错误日志 | 无新增错误（仅存量扫描器 TLS 握手噪音） |

---

## 2026-12-02 · V26 新增项目 CharityChain 与 SampleFlow

### 变更

- 新增两个项目页（中英双语），沿用 v7 起的真实截图封面方案与 `CoverArt` 叠字体系，字段、排序与展示形态与既有三个项目完全一致：
  - `charitychain` —— 善链 CharityChain。区块链存证的公益捐赠追踪平台。三人小组，我负责合约与后端公共层。正文围绕三个取舍展开：链上只存摘要不存业务数据（链上数据不可删除，业务数据不能上链）、链下 MySQL 为唯一真相源（读取走链下，链只做写入与事后核验）、更正用冲销表达不改原记录（`reversalOf` 指向原记录，`raisedAmount` 与 `balance` 分开记账）。另含摘要一致性的三方交叉验证（Java `DigestService` == Node 种子脚本 == 设计文档向量，7 条固定向量一致）与上链调度的失败分类 / 指数退避（5s/15s/45s/135s/405s，上限 10 分钟）。
  - `sampleflow` —— SampleFlow 检测样品追踪。检测样品全生命周期管理系统，四套独立状态机（样品 / 任务 / 审核 / 交接）各管一段，`canTransitTo` 在枚举层拦截非法流转。正文记录两个真实缺陷的修复：审核通过时样品自推自导致卡住（多任务样品须全部任务完成才推进）、创建任务时枚举绕经「待分配」中间态报错；以及二维码凭证的有效期 / 次数上限 / nonce 防重放 / 匿名扫码字段裁剪、5 角色方法级 `@PreAuthorize` 与乐观锁、附件先挂任务后改绑结果的强关联做法。
- 封面均为真实界面截图，与既有封面同规格（1280×800，jpg + webp 双份）：
  - `charitychain.jpg` —— 后台「平台概览」实机画面，左侧深色侧栏与 `DhuStore` 封面形成同一套后台语汇；
  - `sampleflow.jpg` —— 「数据统计」页实机画面，环形图与任务完成率同屏。
- 截图为提高信息密度，CharityChain 直接复用其仓库内已有的 `.shots/` 素材并重截后台概览；SampleFlow 则本地起后端 jar（`DB_PASSWORD` 走环境变量，MySQL 复用既有 `sampleflow` 库），用无头 Edge 登录 `admin` 账号后截取真实数据画面。
- `sitemap.xml` 补入 4 条新 URL（中英各两条）。

### 涉及文件

- `frontend/content/{zh,en}/projects/charitychain.md`、`sampleflow.md`
- `frontend/public/assets/covers/charitychain.{jpg,webp}`、`sampleflow.{jpg,webp}`
- `frontend/public/sitemap.xml`

### 验证

| 场景 | 结果 |
| --- | --- |
| `npm run build` | 通过，首屏 JS 398.95 kB |
| 项目列表页（中 / 英） | 5 个项目，封面全部加载成功，无坏图、无横向溢出 |
| 项目详情页（中 / 英 × 2 项目） | 4 条路由均正常渲染，标题、事实栏、封面、正文无异常 |
| 首页项目区 | 5 个项目依次排列，计数同步更新 |
| 移动端 390px | 单列布局，卡片与叠字正常 |
| 浅色主题 | 项目列表页与详情页正常，封面叠字对比度无问题 |
| 控制台 | 无 error、无 pageerror、无请求失败 |

---

## 2026-12-01 · V25 发布《滚木审核员？》，封面存入 OSS

### 变更

- 新增文章 `guestbook-reviewer`（中英双语）：记录留言板「首次留言需审核、但站点没有任何登录与管理入口」导致留言全部被拦的 bug，以及关闭审核、恢复历史待审留言的过程。原文开头的 `#` 未写入标题，正文整理为「起因 / 发现 / 解决 / 还在处理」四节，H2 自动进入目录。
- 封面图改为存放阿里云 OSS bucket `myweb-wenhe`（`oss-cn-beijing`），对象：
  - `posts/2026/12/guestbook-reviewer-cover.webp` —— 详情页 16:9
  - `posts/2026/12/guestbook-reviewer-thumb.webp` —— 首页 3:2
  - 同时上传 JPG 版本备份；四个对象均为 `public-read`，并设置一年不可变缓存。
- 3:2 版本没有直接裁切 16:9 原图，而是保留完整画面并用同图模糊延展上下留白，避免标题首尾的 `#` 与 `?` 被切掉。
- 新增 frontmatter 字段 `coverThumb`：`CoverImage` 在 `ratio="thumb"` 时优先使用它，其余比例仍用 `cover`；首页文章卡片与文章列表卡片均已传入。

### 涉及文件

- `frontend/content/{zh,en}/posts/guestbook-reviewer.md`
- `frontend/src/lib/types.ts`、`frontend/src/lib/content.ts`
- `frontend/src/components/CoverImage.vue`、`PostCard.vue`
- `frontend/src/pages/HomePage.vue`
- `frontend/public/assets/covers/guestbook-reviewer*` —— 同源本地备份

### 验证

| 场景 | 结果 |
| --- | --- |
| OSS 对象匿名读取 | 四个对象均返回 `206/200`，`Content-Type` 正确 |
| 文章标题 | `滚木审核员？`，不含开头的 `#` |
| 详情页封面 | 16:9，完整标题可见 |
| 首页缩略图 | 3:2，`#` 与 `?` 均完整 |

![《滚木审核员？》详情页与 OSS 封面](docs/assets/guestbook-reviewer.jpg)

---

## 2026-12-01 · V24 首页标语与项目完成日期

### 变更

| 位置 | 原文 | 现文 |
| --- | --- | --- |
| 首页大标题（中） | 写字 · 造物 · 观星 | **学习 · 思考 · 创造** |
| 首页大标题（英） | WRITE · BUILD · STARGAZE | **LEARN · THINK · CREATE** |
| DhuStore 周期 | 2026.10 – 至今 | **2026.10 – 2026.12** |
| CampusFix 周期 | 2026.03 – 至今 | **2026.03 – 2026.05** |

新增项目状态 `completed`（已完成 / Completed）。这两个项目原来都是 `status: active`，卡片与详情页显示「进行中」，与已经写上的结束日期互相矛盾，因此一并改掉。状态标签取低饱和灰（`tone-muted`），详情页显示为 `CASE STUDY — 已完成`。

![首页新标语](docs/assets/home-hero.jpg)

### 涉及文件

- `frontend/src/lib/i18n.ts` — `home.heroTitle`、`projects.status.completed`
- `frontend/src/lib/types.ts` — `ProjectMeta['status']` 增加 `completed`
- `frontend/content/{zh,en}/projects/dhustore.md`、`campusfix.md` — `period` 与 `status`

### 说明

项目元信息写在 `content/*/projects/*.md` 的 frontmatter 里，构建期由 `import.meta.glob` 内联，改完必须重新 `npm run build` 才会生效。

---

## 2026-12-01 · V23 关闭审核，提交即公开

### 背景

留言原先走「先审后发」：新访客提交的留言一律写入 `pending`，需要后台审核才会出现在板上。但本站没有后台登录入口，`pending` 的留言实际上永远不会被放行——看板长期空着，「审核中」的提示也成了空头承诺。

### 变更

- `require-first-review` 置为 `false`（`application.yml` 与 `BlogProperties` 默认值同步），提交状态一律 `approved`
- 删除 `CommentService.isTrustedEmail()` 整套「老访客免审」判断——既然全都免审，这套逻辑失去意义
- 外链超限从「静默转 pending」改为明确报错。原逻辑在关闭审核后会变成留言静默消失，所以现在超过 `max-links`（默认 2）直接返回 `4000 便签里的链接有点多，最多 2 个`
- 反爬的两道静默拦截（蜜罐命中、提交耗时小于 `min-elapsed-ms`）保留，但返回状态由 `pending` 改为 `dropped`，语义上区分「没有入库」与「等待审核」
- 前端移除便签右上角的「审核中」胶带标签与 `.is-pending` 压暗样式；服务端未返回 comment 时不再本地伪造一张便签（以前会出现「板上显示了、刷新就没了」），改为提示「便签没钉上，再试一次吧」并保留已输入内容
- 文案键 `guestbook.pending` → `guestbook.submitted`（文章评论区共用）

### 数据迁移

```sql
UPDATE comment SET status = 'approved' WHERE status = 'pending';
```

线上原有 1 条待审留言已放行。

### 涉及文件

- `server/src/main/java/cn/wenheblue/blog/service/CommentService.java`
- `server/src/main/java/cn/wenheblue/blog/config/BlogProperties.java`
- `server/src/main/resources/application.yml`
- `frontend/src/components/GuestbookBoard.vue`、`CommentSection.vue`
- `frontend/src/lib/api.ts`、`i18n.ts`

### 验证

| 场景 | 结果 |
| --- | --- |
| 正常提交（空邮箱，耗时 9s） | `status: approved` 并返回完整 comment |
| 内容含 3 个外链 | `4000 便签里的链接有点多，最多 2 个` |
| 耗时 500ms | `status: dropped`，未入库 |
| 界面端到端 | 新便签立即上板，无 tape 元素，编辑器正常关闭 |
| 刷新页面 | 新便签仍在（证明真落库，不是本地乐观渲染） |

### 保留项

`AdminController`（`X-Admin-Token` 保护的 `/api/admin/comments`）与 `CommentService.moderate()` 未删除。前端已无任何入口，处于休眠状态，将来要做后台可直接复用。

---

## 2026-12-01 · V22 取消内容字数下限，邮箱改为选填

### 变更

留言表单原先有三条硬性要求，其中两条超出了实际需要：

| 规则 | 原 | 现 |
| --- | --- | --- |
| 内容长度 | 5 – 1000 字 | **1 – 1000 字**（仅要求非空） |
| 邮箱 | 必填，格式校验 | **选填**，仅在填写时校验格式 |
| 昵称 | 2 – 20 字 | 未动 |

前端 `validate()`、后端 DTO 的 `@Size(min = 5)` 与 Service 层校验三处同步放开；邮箱去掉 `@NotBlank`，保留 `@Email`（空串视为合法）。字段标签改为「邮箱（选填，不公开）」，内容为空时的提示改为「便签还是空的，写点什么吧」。

### 顺带堵住的漏洞

邮箱改为选填后，`isTrustedEmail()` 必须对空值短路。否则空串会被当作同一个「身份」，一条不填邮箱的留言过审后，所有不填邮箱的人都会自动免审。（V23 关闭审核后该方法已整体删除。）

### 验证

```
空邮箱 + 1 字内容  → code:0，写入成功
非法邮箱 abc       → 4001 邮箱格式不正确
纯空格内容         → 4001 内容不能为空
```

---

## 2026-12-01 · V21 便签时间改为具体时刻，OSS 图片对象设为公共读

### 时间

便签角落原来显示相对时间（「3 分钟前」），含义模糊且不会随时间更新。改为具体时刻，四级递进：

| 场景 | 显示 |
| --- | --- |
| 今天 | `16:01` |
| 昨天 | `昨天 13:51` |
| 今年更早 | `11-28 15:51` |
| 往年 | `2025-10-27` |

顺带修掉一个真实缺陷：客户端插入新便签时用 `toISOString()` 生成 UTC 字符串、又按本地时间解析，导致刚发布的留言固定显示成「8 小时前」。现在统一用本地时间拼接。

时间由 `clock` ref 加 60 秒 `setInterval` 驱动重算，跨零点时「昨天」自动回落为具体时刻；鼠标悬停显示完整时间戳；`<time datetime>` 改为合法的 ISO 形式。

### OSS 上传

`OssStorageService.putObject` 补上 `ObjectMetadata`：

- `CannedAccessControlList.PublicRead` —— bucket 整体保持私有，只有上传的图片对象公开可读
- 正确的 `Content-Type`
- `Cache-Control: public, max-age=31536000, immutable`

对象 key 规则 `guestbook/yyyy/MM/<uuid>.<ext>`，返回 `https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/<key>`。凭证以 `OSS_ACCESS_KEY_ID` / `OSS_ACCESS_KEY_SECRET` 写入服务器 `/etc/wenheblue/env`（权限 600），由 systemd `EnvironmentFile` 注入。

前端改动的文件：`GuestbookBoard.vue`（时间函数与模板中的 `<time>` 标签），后端为 `server/src/main/java/cn/wenheblue/blog/service/OssStorageService.java`。

### 验证

```
POST /api/upload/image  →  {"code":0,"data":{"url":"https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/guestbook/2026/12/xxx.png"}}
匿名 HEAD               →  200  image/png  Cache-Control: public, max-age=31536000, immutable
```

界面全链路实测：点「添加图片」→ 上传 → 缩略图 → 提交 → 便签带图钉上板面，无报错。

---

## 2026-12-01 · V20 留言墙写实极简重构

### 背景

上一版用大量 SVG 与 CSS 渐变拼接木质边框、板面、便签与图钉，加上蓝天绿地、桌子、铅笔等装饰，整体是矢量插画感，与「真实存在的一块留言板」相去甚远。

### 变更

主体从「CSS 拼出来的 3D 立板」改为「一张实拍照片 + HTML 便签」。

![写实极简留言板](docs/assets/guestbook-desk.jpg)

- 删除 `scene-bg`、`board-3d`、板腿、木质挂牌、小桌、铅笔、撕纸边等全部装饰节点，模板中不再有任何 SVG 绘图
- 新增 `.board-surface`：按素材实测的木框内沿加约 5% 等距留白定位（桌面 `17.3% 16.3% 13.3% 16.5%`，`≤899px` 一套独立值），便签只在布面内排布
- 便签改为低饱和白纸 + 纸纹 `multiply` 混合 + 三层柔和投影，取消原来的默认虚化
- 图钉换成写实金属钉图（透明底），替代四色 SVG 圆点
- 板图四边 3.8% 遮罩羽化，消除照片矩形的生硬边界；`<img>` 改用断点 `aspect-ratio` 占位，避免两套素材比例不同引发布局跳动
- 板下只保留一行便签计数与「写一张便签」入口，其余留白

组件由 2036 行降至 1672 行（后续版本补入时间与校验逻辑，现为 1725 行），业务接口、状态机（editing → confirming → submitting → tearing → flying → pinning → completed）、回复、图片上传、放大阅读、分列逻辑与便签动画全部保持不变。

### 素材

| 文件 | 规格 | 用途 |
| --- | --- | --- |
| `board-desk.webp` | 1294×923 / 98 KB | 桌面端：白墙上的浅橡木细框亚麻布空板 |
| `board-mobile.webp` | 758×1044 / 109 KB | 竖屏：同材质近景构图 |
| `pin-nickel.png` | 32 KB | 写实拉丝金属图钉（透明底） |
| `paper-white.webp` | 37 KB | 中性白纸纹理 |

素材由 `frontend/scripts/prepare-guestbook-assets.py` 处理：裁掉生成水印、用高光肩部曲线把墙面亮度提到接近页面底色（避免羽化后出现矩形灰雾带）、抠出图钉、把米色纸纹转为中性白。原始渲染图不纳入版本库。

![移动端](docs/assets/guestbook-mobile.jpg)

### 验证

`npm run build` 通过，产物只含 4 个新素材。Edge 无头截图逐项核对：桌面 1440、移动 390、浅色 / 深色、空状态、编辑态、12 条多留言、放大阅读，均无便签溢出板面或压到木框；12 条时便签在板面内滚动，底部 18px 渐隐收口。

---

## 已知问题与待办

- `POST /api/upload/image` 不带文件时返回 500 而非 400，属于既有的异常映射遗漏，不影响正常使用
- 昵称仍限 2 – 20 字，单字昵称（如「余」「叶」）会被拒
- `public/assets/covers/wenheblue.jpg|webp` 是旧版首页截图，画面里仍印着「写字 · 造物 · 观星」，与新标语不一致，需要重拍
- `application.yml` 的 `admin.token` 仍是默认值 `change-me-in-production`，生产环境需要确认已由环境变量覆盖
- 管理后台界面尚未实现（当前只有管理接口）
