# wenheblue.cn

「文和」的个人站点：写作、项目陈列、留言板。中英双语，明暗双主题。

线上地址：<https://wenheblue.cn>

## 概览

| 维度 | 现状 |
| --- | --- |
| 页面 | 15 个路由页面；中英双语，明暗双主题（无历史偏好时进深色） |
| 写作 | Markdown + frontmatter，构建期解析；RSS、sitemap 构建时生成 |
| 模块 | 文章、项目、知识星图（227 节点 / 117 关联）、游戏（4 款，2 款可玩）、音乐（5 首平台嵌入）、留言板 |
| 前端 | Vue 3.5 + Vite 6 + TypeScript，无 UI 框架、无状态库；首屏 JS 353 KB（gzip 139 KB），知识正文按篇懒加载 |
| 后端 | Spring Boot 3.5 + MyBatis-Plus，只承担留言接口；默认 H2 文件库，生产 MySQL |
| 部署 | 阿里云 ECS 单机：Nginx 静态托管 + systemd 管 jar，`dist.new` 原子切换 |

视觉上以梵高《星月夜》（1889，公有领域）为固定背景，内容承载在半透明玻璃面板上；配色为夜空蓝 + 星芒金，浅色主题转为暖纸色。当前版本为 v6：在 v5 的三栏骨架上压缩动态卡高度、给生成式封面分层、把实时模糊收敛到页面级面板。

设计依据：`docs/design-spec-v8.md`（当前：文章封面改为编辑式字样海报、站内跳转统一指示）、`docs/design-spec-v7.md`（项目与游戏封面改用真实截图 + 可替换文案）、`docs/design-spec-v6.md`（信息密度与承载面优化）、`docs/design-spec-v5.md`（星夜背景 + 微博式首页）、`docs/design-spec-v3.md`（深色工作室版）、`docs/design-spec-v1.md`（总纲）、`docs/design-spec-v2.md`（内容与页面基线）。

## 结构

```text
frontend/            Vue 3 + Vite + TypeScript 前端（静态构建）
├── content/         内容源：Markdown + frontmatter
│   ├── zh/posts/    中文文章
│   ├── en/posts/    英文文章
│   ├── {zh,en}/projects/
│   └── knowledge/   知识库（Obsidian 导入副本，勿手改）+ knowledge-manifest.json
├── public/          静态资源、头像、背景图、构建生成的 feed.xml / sitemap.xml、knowledge-assets/
├── scripts/         gen-feed.mjs（RSS 与 sitemap）、import-knowledge.mjs（知识库导入）
└── src/
    ├── components/  页头、页脚、卡片、目录、评论、搜索等
    ├── pages/       11 个页面
    ├── lib/         内容解析、i18n、主题、接口、SEO
    └── styles/      design tokens、基础样式、正文排版
server/              Spring Boot 3.5 + MyBatis-Plus 留言接口
deploy/              Nginx 与 systemd 配置
assets/avatar/       设计用素材原图（构建使用 frontend/public 下的副本）
docs/                设计与规范
CHANGELOG.md         逐版改动与验证记录
```

## 本地运行

前端（热更新，接口代理到 8080）：

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

后端（默认 H2 文件库，零配置）：

```bash
cd server
mvn -DskipTests package
java -jar target/blog-server-1.0.0.jar    # http://localhost:8080
```

前端生产构建与本地预览：

```bash
cd frontend
npm run build          # 先生成 feed.xml / sitemap.xml，再构建
npm run preview        # http://localhost:4173
```

背景为梵高《星月夜》（1889，公有领域）。JPG 原图不随仓库分发，缺失时会自动回退到内置的 SVG 版本；如需真图：

```bash
cd frontend
npm run fetch:bg       # 下载到 public/assets/background/starry-night.jpg
```

> 若 npm 官方源不可达，仓库内 `.npmrc` 已指向 `registry.npmmirror.com`。

## 写作

新增一篇文章即新增一个 `.md` 文件，frontmatter 字段：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 标题，≤40 字 |
| `slug` | 是 | 中英共用，用于 URL 与评论归属 |
| `lang` | 是 | `zh` / `en` |
| `date` | 是 | 首发日期 `YYYY-MM-DD` |
| `updated` | 否 | 有值时页面显示「更新于」 |
| `category` | 是 | `tech` / `reading` / `life` |
| `tags` | 是 | 3–5 个，行内数组 `[a, b]` |
| `summary` | 是 | 80–120 字，用于列表与 SEO |
| `cover` | 否 | 封面图路径（本地 `/assets/...` 或 OSS 公网 URL）；缺省时使用生成式封面 |
| `coverThumb` | 否 | 首页 3:2 缩略图专用封面；缺省时复用 `cover` 裁切 |
| `featured` | 否 | 是否进首页精选 |
| `reprint` | 否 | `true` 时显示「转载」标识（列表卡片胶囊 + 详情页提示行） |
| `draft` | 否 | `true` 时不参与构建 |

封面推荐直接写 OSS 公网 URL（例如 `https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/posts/2026/12/...`），本地 `public/assets/covers` 仅作备份。若 16:9 封面在首页 3:2 缩略图中会裁掉主体，再提供 `coverThumb`。

项目文件额外字段：`stack`、`role`、`period`、`status`（`active`/`live`/`archived`）、`repo`、`demo`、`order`，以及封面叠字 `coverTitle` / `coverSubtitle` / `coverNote` 与排版 `coverFit`（`bleed`/`plate`）、`coverPosition`。详见 `docs/design-spec-v7.md`。

正文中的 H2 会自动生成目录；代码块自动加语言高亮与复制按钮。

写作规则（标题、摘要、结构、语言、封面与自检清单）见 [`docs/article-design-spec.md`](docs/article-design-spec.md)。

## 游戏模块

### 路由

| 路径 | 内容 |
| --- | --- |
| `/{lang}/games` | 游戏列表（封面、状态、简介、标签、入口） |
| `/{lang}/games/{slug}` | 详情 + 内嵌游玩区（iframe），带重新加载 / 全屏 / 新窗口 |

### 数据配置：`frontend/content/games.json`

所有游戏只在这一处维护，改完重新构建即可，不需要动组件代码。

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `slug` | 是 | 唯一标识，决定 URL |
| `title` | 是 | `{ "zh": "", "en": "" }` |
| `summary` | 是 | 同上，列表与详情共用 |
| `status` | 是 | `playable` / `beta` / `coming`，决定徽章与按钮 |
| `embed` | 否 | 游玩地址，指向 `/games/<slug>/index.html` 或外部 URL，以 iframe 内嵌 |
| `external` | 否 | 没有 iframe 时直接跳转的外链 |
| `aspect` | 否 | iframe 宽高比，默认 `16/9`；方形游戏写 `1/1` |
| `cover` | 否 | 封面图路径；缺省用生成式海报，不会塌陷 |
| `coverTitle` / `coverSubtitle` / `coverNote` | 否 | 封面上的标题、副标题、说明（`{ "zh": "", "en": "" }`），缺省时回落到 `title` / 不显示 |
| `coverFit` | 否 | `bleed` 整幅铺底 / `plate` 侧置画面，缺省 `bleed` |
| `tags` | 否 | 字符串数组，卡片最多显示 3 个 |
| `controls` | 否 | `{ "zh": "", "en": "" }` 操作说明 |
| `addedAt` | 否 | 添加日期，列表按它倒序 |
| `featured` | 否 | 置顶 |

`status` 为 `coming`，或缺少 `embed` / `external` 时，卡片不提供游玩入口，详情页显示提示而不渲染 iframe。

### 新增一个游戏

```bash
# 1. 放游戏产物（纯前端，含 index.html）
frontend/public/games/<slug>/index.html

# 2. 在 content/games.json 加一条
#    "embed": "/games/<slug>/index.html"

# 3. 重新构建
cd frontend && npm run build
```

游戏在独立 iframe 中运行，不共享站点样式与路由，因此任何独立的网页游戏产物都能直接放进来。

### 入口

顶部导航 `03 游戏` · 首页左栏快捷入口 · 首页右栏「游戏」卡片（前 3 个，带状态点）· 页脚导航。

### 需要服务端的游戏：以「墨池」为例

绝大多数游戏是纯前端单页，塞进 `public/games/<slug>/` 就能玩。墨池是例外：它是一口所有人共用的池子，状态得放在服务端。

- **权威在服务端**。读走 `GET /api/game/pond?pid=`，写走 `POST /api/game/pond/*`，写成功后服务端向 `/ws/pond` 的所有连接推一份全量 `PondState`（带单调递增 `revision`）。WebSocket 只读，客户端不能靠它绕开校验。
- **全量而非增量**。一池最多三十尾鱼，一帧不到 3 KB；客户端按鱼 `id` 合并——`growth` / `name` / `owner` 用服务端的，游动位置与摆尾相位保留本地的，于是远端推一帧过来，鱼不会瞬移重排。
- **兜底三层**。WS 指数退避重连（最多 8 次）；未连上时每 15 秒轮询一次；接口整体不可用（本地单开、断网、后端未起）则整局退回 `localStorage` 单机玩法，不白屏、不报错。
- **身份即 `pid`**。前端生成随机 id 存 `localStorage['inkpond.pid']`，无密码，与留言板同级的安全要求——不为一局摸鱼引入注册登录。
- **共享规则**。池中无主之鱼谁都能喂、先到先得题名；**任何一尾都能卖**——池子自带的、别人养的，一并按成长与有无名字计价，钱进卖鱼人的账（不设归属校验，规则简单优先）；改名仍限养主；「放生」把鱼还给池子而不是卖掉。
- **看得清才谈得上欣赏**。世界坐标固定在 100% 那一档，相机只做一次仿射 `screen = (world - 池心) × z + 池心 + 偏移`，所以鱼、水花、岸景的绘制代码一行都不用改。滚轮以光标为锚、双指捏合、拖拽平移、右下角 −/＋ 与「近观此鱼」共用同一套 `zoomTo`；名字标签与浮字的字号按 `1/z` 反算，放大时不会糊成一团。背景按 2.6 倍上限烘焙，缩放停下 170ms 后按新倍率重烘。
- **三十尾也不卡**。远景鱼（屏上不足 26px）走简笔；每帧细节预算按实测帧时间自适应收放；视野外的鱼直接跳过；鱼影改用预渲染的软椭圆贴图，鳞弧合并成单条路径一次描边。
- **鱼小，但不能糊**。鱼长只取池半径的 0.305，1280 宽下成鱼 20–34px；所有按体长比例定的线宽另加屏幕下限 `0.62 / (L × z)`，否则缩到四分之一后线宽只剩 0.15px，细节全被抗锯齿摊平。手机视口再兜一条 18px 的最小体长。
- **活气来自节奏与姿态两层**。行为层：急窜（速度 ×1.9）与滑行（×0.28）每秒约 11% 概率切换，撒食时最近两尾先冲；绘制层：尾鳍绕尾柄摆、胸鳍划水、背鳍轻颤、鳃盖呼吸、每 5.6 秒眨眼、贴水面吐泡，转弯时按角速度压体侧。同伴间另有一道弱对齐力，池中偶尔成小群。
- **点得中**。命中椭圆按体长算，但屏幕下限 15px 并按 `1/z` 反算——二十来像素的小鱼也一次点得中。

表 `pond_fish` / `pond_player` 见 `schema.sql` 与 `schema-mysql.sql`；接口清单见下文「接口」。

## 知识星图

`/{lang}/galaxy`：把 Obsidian 库（`D:\ProjectTool\Obsidian\Project\java`）的 Markdown 笔记导入为知识库，以星系图谱呈现——知识点为星体、双链/标题互现为连线、顶层目录为星团。设计细节见 `docs/knowledge-galaxy-design.md`。

```bash
cd frontend
npm run import:kb      # 从 Obsidian 源目录全量重建 knowledge/ 与 manifest
npm run build
```

- **关联规则**：`link`（跨文档双链，权重 3，实线）＞ `mention`（标题互现，权重 1，虚线，每节点上限 6 条）；`[[#标题]]` 文内锚点不算关联；同星团不画线，决定颜色与聚类布局。
- **交互**：滚轮缩放（0.3×–4×）、拖空白平移、拖星体钉住、双击聚焦、hover 邻居高亮、搜索/主题筛选、点击星体打开右侧 Markdown 面板（阅读 + 目录 + 出入链）。
- **编辑**：dev 环境（`npm run dev`）面板内编辑可直接保存，写回 Obsidian 源文件（vite 插件 `POST /__kb/save`，id 必须在 manifest 内防路径穿越）；生产构建只读，提供 `obsidian://` 直开链接。
- **注意**：`content/knowledge/` 是导入副本，改动请回到 Obsidian 源库再重新导入；`copilot/`（AI 对话记录）与 `.workbuddy` 默认排除，`--include <dir>` 可重新纳入。

## 音乐模块

### 路由与入口

| 位置 | 内容 |
| --- | --- |
| `/{lang}/music` | 曲目列表，点击任意一行即播放 |
| 列表下方固定播放区（`StagePlayer`） | 位置固定在列表与署名区之间，不浮动、不跟随滚动 |
| 其他页面 | 只有自托管音频在播放时，底部出现迷你条（`MusicPlayerBar`）；音乐页内不显示，避免两条控制条并存 |
| 导航 / 页脚 / 首页 | 导航 `04 音乐`、左栏快速入口、右栏「音乐」卡片 |

### 固定播放区的两种形态

组件：`src/components/StagePlayer.vue`，状态在 `src/lib/stage.ts`。

**A. 自托管曲目（填了 `src`）——进度条自己画**

- 播放走 `src/lib/player.ts` 里的全局 `Audio` 实例（不在 DOM 里，路由切换也不会销毁）
- 进度条是本站控件：`currentTime` / `duration` 直接来自音频元素，可拖动跳转、可调音量，支持键盘
- 切页后音频继续播，音乐页外由底部迷你条接管显示

**B. 平台曲目（只有 `platform`）——播放器内嵌在页面里**

- iframe 固定在列表下方，不再浮动，也不会随滚动移动
- 跨域 iframe 读不到 `currentTime`，所以不画假进度条：组件监听 `player.bilibili.com` 的 `postMessage`，平台若上报就显示可拖动的真实进度条；不上报则显示提示，进度与跳转用播放器自带控制条
- 离开音乐页时 iframe 随之卸载，声音停止——这是内嵌播放器的固有限制，只有自托管音频才能做到跨页连续
- 切换曲目后若播放区在视野之外（移动端常见），会自动滚动到它的位置

**为什么当前五首都是 B 形态**：它们都是商业录音，站内不留音频文件。要让某一首切成 A 形态，在 `music.json` 对应条目里加 `"src": "/audio/<文件>.mp3"`，把文件放进 `public/audio/`，重新构建即可——进度条会自动从“平台控制”切换成自绘的那条。

**不要从 B 站抽音频**：抓流再自托管属于复制录音制品并向公众提供，风险高于嵌入播放器，也违反平台条款。可行的来源是自购数字音频、版权方提供的素材，或 CC0/CC BY 曲目。

### 数据配置：`frontend/content/music.json`

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `slug` | 是 | 唯一标识 |
| `title` / `artist` | 是 | `{ "zh": "", "en": "" }` |
| `album` | 否 | 同上 |
| `src` | 视情况 | 本站托管的音频地址，如 `/audio/<name>.mp3`；平台曲目**不填** |
| `platform` | 视情况 | 他人作品走这一项，与 `src` 互斥，见下 |
| `cover` | 否 | 封面图，缺省不显示 |
| `duration` | 否 | 展示用时长，如 `0:40` |
| `license` / `licenseUrl` | 自托管必填 | 授权名称与协议链接，页面渲染成可点击标签 |
| `source` | 否 | 原始出处链接 |
| `note` | 否 | `{ "zh": "", "en": "" }`，当前曲目播放时显示 |

### 版权约束（重要）

本站**不托管他人作品的音频文件**。曲目分两类：

1. **自托管**（`src`）：只放公有领域或开放授权音频，必须填 `license` 与 `licenseUrl`，页面底部「关于这些曲子」自动汇总署名。
2. **平台曲目**（`platform`）：音频留在网易云等平台，站点只嵌入该平台的官方播放器并提供跳转。播放与授权由平台负责，本站不复制、不转码、不代理。

注意两层权利：词曲著作权与录音制作者权。古典曲目即使乐谱进入公有领域，某次现代录音仍可能受保护，要用明确标注 PD/CC 的录音版本。

「个人小站、不收费、只给朋友听」不构成免责理由——《著作权法》里的信息网络传播权控制的是「使公众可以在其选定的时间和地点获得作品」，公开可访问的网站就落入其中；合理使用的情形并不包含「整首歌在线播放」。

### 平台曲目（他人作品）

`platform` 字段结构，两种 `kind`：

```json
// 网易云：音频条，86px 高
"platform": {
  "kind": "netease",
  "label": { "zh": "网易云音乐", "en": "NetEase Cloud Music" },
  "url": "https://music.163.com/#/song?id=<歌曲ID>",
  "embed": "https://music.163.com/outchain/player?type=2&id=<歌曲ID>&auto=0&height=66"
}

// 哔哩哔哩：视频，按 16:9 渲染，带来源署名
"platform": {
  "kind": "bilibili",
  "label": { "zh": "哔哩哔哩", "en": "Bilibili" },
  "url": "https://www.bilibili.com/video/BVxxxxxxxxxx",
  "embed": "https://player.bilibili.com/player.html?bvid=BVxxxxxxxxxx&page=1&high_quality=1&danmaku=0&autoplay=0",
  "aspect": "16/9",
  "credit": { "zh": "视频来源 · 哔哩哔哩 @UP主", "en": "Video via Bilibili @UP主" }
}
```

- 列表里这类条目徽章显示「平台」，右侧是展开箭头而不是播放键；点开在行内展开播放器面板，**不进入本地播放队列**（`player.ts` 只处理 `local: true` 的曲目）
- 有 `aspect` 时按比例渲染视频（`aspect-ratio`），没有则渲染 86px 高的音频条；`credit` 会显示在面板左上角
- 取网易云 ID：`https://music.163.com/api/search/get?s=<关键词>&type=1&limit=5`，返回体里的 `id` 即是；`fee=1` 表示会员曲目
- 取 B 站 bvid：搜索结果里的 `BV` 开头 11 位串；`https://api.bilibili.com/x/web-interface/view?bvid=<BV>` 可查标题、UP 主、时长
- 平台会限制外链：会员曲目对未登录访客通常只能试听片段；B 站部分稿件禁止转载/嵌入；部分稿件的外链播放没有声音（能出画面但静音），只能换源
- 换源时改 `url` 与 `embed` 里的 `bvid` 即可，`&autoplay=1` 让播放器加载后尝试自动播放
- 平台若调整策略，面板会空白：把 `embed` 删掉、只保留 `url`，条目自动退化为跳转链接

**为什么不做「只抽音频」**：从视频里分离音频再自托管或转流，等于复制 + 向公众提供录音制品，比直接嵌入视频风险更高，也违反平台服务条款。嵌入视频播放器时，音频本来就随视频走平台通道，不需要也不应该抽取。

### 当前曲目

全部为平台曲目，站点不托管任何音频文件，五首都是 B 站视频嵌入。

| slug | 曲名 | 时长 | 来源 |
| --- | --- | --- | --- |
| `wo-hao-xiang-ni` | 我好想你 / 苏打绿 | 5:29 | B 站 · @VV音乐局 |
| `fa-ru-xue` | 发如雪 / 周杰伦 | 5:00 | B 站 · @VV音乐局 |
| `ke-wo-zhi-shi-hai` | 可我只是海 / LBI 利比 | 2:56 | B 站 · @碍音乐 |
| `lian-ren` | 恋人 / 李荣浩 | 4:27 | B 站 · @一支yuuu |
| `xu-ni` | 虚拟 / 陈粒 | 3:59 | B 站 · @JLRS-LeoFM |

B 站这四条都是 UP 主上传而非版权方官方发布，被下架后对应播放器即失效，届时删掉 `embed` 只留 `url` 即可退化为跳转卡片。

之前用于验证的五首自托管合成曲（CC0）已移除，`public/audio/` 目录清空；生成脚本 `scripts/gen-audio.py` 保留，需要时随时可用。

### 新增一首（三条路）

**A. 让脚本合成一首**（无版权风险，改完即得）

```bash
# 1. 在 scripts/gen-audio.py 的 PRESETS 里加一段配置
#    调 chords / step / arp_kind / cutoff / taps 即可换调式与质感
# 2. 生成（可只生成一首，脚本会打印实际时长）
cd frontend && npm run gen:audio -- <slug>
#    或者 python scripts/gen-audio.py --list 看全部预设
# 3. 在 content/music.json 里加一条，src 指向 /audio/<slug>.mp3
```

**B. 用真实录音**（须自行确认授权）

```bash
# 1. 音频放到 public/audio/<name>.mp3（建议 ≤1MB，单声道 96kbps 足够）
frontend/public/audio/<name>.mp3

# 2. 在 content/music.json 里加一条，填写 license / licenseUrl / source
#    license 例：CC0 1.0、CC BY 4.0、Public Domain

# 3. 重新构建
cd frontend && npm run build
```

可用来源：Musopen（公有领域古典乐录音）、Internet Archive（78rpm 与 netlabel）、Free Music Archive（CC 筛选）、incompetech（CC BY 4.0，需署名）。**不要**从流媒体平台抓取音频，也不要只凭「古典乐」判断可用——录音制作者权独立于词曲著作权。

**C. 加一首别人的歌**（不下载音频，只接平台）

```bash
# 1. 找平台 ID
#    网易云：返回体里的 id，fee=1 为会员曲目
curl "https://music.163.com/api/search/get?s=<歌名>%20<歌手>&type=1&limit=5"
#    B 站：搜索页里的 BV 号，再查标题与 UP 主
curl "https://api.bilibili.com/x/web-interface/view?bvid=<BV>"

# 2. 在 content/music.json 加一条，只写 platform、不写 src
#    音频条（网易云）：kind=netease，embed=outchain/player?type=2&id=<ID>&auto=0&height=66
#    视频（B 站）：kind=bilibili，embed=player.bilibili.com/player.html?bvid=<BV>&autoplay=0
#                 另加 "aspect": "16/9" 与 "credit": { "zh": "视频来源 · 哔哩哔哩 @UP主", ... }

# 3. 重新构建
cd frontend && npm run build
```

这条路径的前提是接受三件事：音频始终留在平台，不在你的服务器；能否听到完整版取决于访客的会籍与地区；B 站稿件若为个人上传，被下架后条目会失效。

音频元素挂在 App 层，播放状态在 `src/lib/player.ts`，切路由不会中断；一曲结束自动接下一首，列表最后一首播完回到第一首。平台曲目不进入这个队列。

## 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/comments?pageKey=&lang=&page=&size=` | 留言列表，回复嵌套一层 |
| POST | `/api/comments` | 提交留言，返回 `{ dropped, comment }`，入库即公开 |

留言没有审核环节：站点不存在后台登录入口，任何「先审后发」都等于永不发布，因此提交即入库并立即公开；命中反爬规则的提交返回 `dropped: true`，不落库。

反垃圾策略（`server/src/main/resources/application.yml` 可调）：

- 蜜罐字段命中 → 静默丢弃，不入库
- 提交耗时 < 3000ms → 静默丢弃
- 同 IP 5 分钟 10 条、全站 24 小时 100 条 → 429
- 内容含 > 2 个链接 → 直接报错并说明原因

### 墨池（`/api/game/pond`）

玩家身份是请求里带的 `pid`，所有接口都返回同一份 `PondState`（`revision`、`serverMs`、`maxFish`、`fishes`、`me`、`meals`）；写操作成功后服务端广播一帧到 `/ws/pond`。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/game/pond?pid=` | 读池，同时开户（首次访问自动建账） |
| POST | `/api/game/pond/scatter` | `{ pid, pellets }`，撒食；`pellets ≤ 0` 按一把五粒 |
| POST | `/api/game/pond/name` | `{ pid, fishId, name }` 给无主鱼题名，先到先得 |
| POST | `/api/game/pond/rename` | `{ pid, fishId, name }` 改名，仅养主 |
| POST | `/api/game/pond/sell` | `{ pid, fishId }` 卖鱼，不限归属，钱归 `pid` |
| POST | `/api/game/pond/release` | `{ pid, fishId }` 放生，把鱼还给池子 |
| POST | `/api/game/pond/buy` | `{ pid, speciesId }` 买鱼，池满三十尾或钱不够则拒 |
| POST | `/api/game/pond/food` | `{ pid }` 买食，十钱换二十粒 |

WebSocket：

| 端点 | 协议 |
| --- | --- |
| `/ws/pond?pid=` | 客户端 → 服务端 `{"type":"ping"}`；服务端 → 客户端 `{"type":"pond", state:{…}}`、`{"type":"pong"}`、`{"type":"error", message}`。连上即推一次全量，之后每次变更逐连接按各自 `pid` 各推一份，每 30 秒发一帧保活 |

`/ws/qiduel`、`/ws/yardduel`、`/ws/comments` 为另外三个对局/留言通道，同一套 `WebSocketConfig` 注册。

## 数据库与文件存储：怎么选

**MySQL 与 OSS 不在同一层，不构成二选一**。前者存记录，后者存文件：

| 数据 | 存哪里 | 原因 |
| --- | --- | --- |
| 留言（文本、IP 哈希） | MySQL | 需要按条件查询、并发写入与事务 |
| 文章正文 | Git 里的 Markdown | 版本可追溯，无需数据库 |
| 封面图、项目截图、头像 | 首期放服务器本地目录，由 Nginx 直出 | 数量少、体积小，同机读取最快且零费用 |

OSS **不能**替代数据库：对象存储没有查询、没有事务，两个读者同时提交时无法保证一致。把留言写成 JSON 塞进 OSS 是一个常见但危险的误解。

### 三台机器要分清

| 机器 | 角色 |
| --- | --- |
| 你的 Windows 本机 | 开发环境。可用 H2（默认）或本机 MySQL 调试 |
| 阿里云 ECS | 生产环境。MySQL 装在 ECS 上，或用 RDS |
| OSS | 可选。只在需要 CDN 或图片处理时引入 |

**本机 MySQL 不能当作线上库**：家庭宽带无固定公网 IP、关机即停服、把 3306 暴露到公网会被爆破。它只用于开发验证。

### 推荐路线

| 阶段 | 做什么 | 触发条件 |
| --- | --- | --- |
| 一（现在） | ECS 单机：MySQL 同机 + 图片放本地 `dist/assets/` | 直接做 |
| 二（图片变多后） | 图片迁 OSS + CDN | 图片总量 > 100MB，或读者跨地域明显变慢 |
| 三（流量起来后） | MySQL 迁 RDS、加监控与异地备份 | 日 PV 过万或数据不可丢的要求提高 |

**当前不需要 OSS**：全站只有 2 张头像，封面按需生成，图片总量不到 1MB。这个体量走 OSS 反而多一次外网往返，且引入额外配置与费用。

**以后迁移的成本很低**：`cover` 字段存的就是 URL，frontmatter 里换成 OSS 地址即可，前端零改动；只有 4 处硬编码的头像路径需要替换（`HomePage`、`AboutPage`、`PostDetailPage`、`index.html`）。

参考量级（以官网现价为准）：OSS 标准存储约 0.09 元/GB/月，5GB 以内免费；外网流出 0.25–0.50 元/GB；CDN 回源 0.15 元/GB。个人站图片若在 1GB 以内，存储费每月不足 0.1 元，真正的成本在流量。

### 本地想用本机 MySQL 调试

```bash
# 1. 建库
mysql -uroot -p -e "CREATE DATABASE IF NOT EXISTS wenhe_blog DEFAULT CHARSET utf8mb4;"

# 2. 用 local profile 启动（默认 H2，加 profile 切 MySQL）
cd server
DB_USER=root DB_PASSWORD=<你的密码> java -jar target/blog-server-1.0.0.jar --spring.profiles.active=local
```

配置文件：`server/src/main/resources/application-local.yml`。

## 部署（阿里云 ECS）

### 0. 前置

- 域名 A 记录指向 ECS 公网 IP（`wenheblue.cn` 与 `www`）
- 安全组只放行 22 / 80 / 443，**不要**放行 3306 与 8080
- 系统：Ubuntu 22.04 / Alibaba Cloud Linux 3，2 vCPU 2GB 起

### 1. 装环境

```bash
sudo apt update
sudo apt install -y openjdk-21-jre-headless nginx mysql-server unzip
```

### 2. 建库与账号

```sql
CREATE DATABASE wenhe_blog DEFAULT CHARSET utf8mb4;
CREATE USER 'wenhe'@'localhost' IDENTIFIED BY '<strong-password>';
GRANT ALL PRIVILEGES ON wenhe_blog.* TO 'wenhe'@'localhost';
FLUSH PRIVILEGES;
```

### 3. 目录与权限

```bash
sudo mkdir -p /var/www/wenheblue/dist /opt/wenheblue/server /var/log/wenheblue /etc/wenheblue
sudo useradd -r -s /usr/sbin/nologin www-data 2>/dev/null || true
```

### 4. 上传产物

```bash
# 本机执行
rsync -avz --delete frontend/dist/ root@<IP>:/var/www/wenheblue/dist/
scp server/target/blog-server-1.0.0.jar root@<IP>:/opt/wenheblue/server/
```

### 4.1 站点下载目录（可选）

安装包一类的大文件放在 `/var/www/wenheblue/files/downloads/`，由 Nginx 的 `location ^~ /downloads/` 直接托管，不随 `dist` 发布覆盖：

```bash
sudo mkdir -p /var/www/wenheblue/files/downloads
sudo chown -R www-data:www-data /var/www/wenheblue/files
```

```nginx
location ^~ /downloads/ {
    alias /var/www/wenheblue/files/downloads/;
    types { application/vnd.android.package-archive apk; }
    add_header Content-Disposition "attachment";
    add_header Cache-Control "public, max-age=31536000, immutable";
    access_log off;
}
```

`apk` 走站点而不是 OSS 默认域名，是因为阿里云 OSS 对 `.apk` 后缀的对象在默认域名上返回 `ApkDownloadForbidden`（要求绑定 CNAME 自定义域名）；`exe` 等其它后缀不受限制，可继续放 OSS。

### 5. 配置

```bash
# 环境变量（systemd 会读取）
sudo tee /etc/wenheblue/env >/dev/null <<'EOF'
DB_USER=wenhe
DB_PASSWORD=<strong-password>
ADMIN_TOKEN=<random-token>
EOF
sudo chmod 600 /etc/wenheblue/env

# 服务与站点
sudo cp deploy/blog-server.service /etc/systemd/system/
sudo cp deploy/nginx.conf /etc/nginx/conf.d/wenheblue.conf
sudo chown -R www-data:www-data /opt/wenheblue /var/log/wenheblue /var/www/wenheblue
sudo chmod -R a+rX /var/www/wenheblue
```

### 6. 启动

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now blog-server
sudo nginx -t && sudo systemctl reload nginx
curl -s localhost:8080/api/comments?pageKey=guestbook
```

首启用 `prod` profile 时会自动执行 `schema-mysql.sql` 建表（`spring.sql.init.mode=always`，语句均为 `IF NOT EXISTS`，可重复执行）。

### 7. HTTPS

两种任选：

```bash
# A. certbot 自动签发与续期
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d wenheblue.cn -d www.wenheblue.cn

# B. 阿里云免费证书：下载 nginx 格式，放到 /etc/nginx/ssl/ 后 reload
```

用 certbot 时它会自动改写 `deploy/nginx.conf` 里的证书路径，无需手工调整。

### 8. 备案（2026-12-04 已通过）

- 备案号：`皖ICP备2026026476号-2`（主办单位：时迅，网站名称：文和布鲁）
- 法定要求：网站底部须展示备案号并链接到 <https://beian.miit.gov.cn/>，实现落在 `SiteFooter.vue` 的 `.legal` 行，全站页脚常驻，中英页面一致。
- 备案通过后，`deploy/nginx.conf` 已删除「IP 直连过渡通道」：`123.57.251.139` 的 80/443 一律 301 回 `https://wenheblue.cn`（443 上该块兼作无 SNI 请求的默认块）。
- 备案信息若变更（新增网站、注销、公安备案），先改页脚文案再发版；公安备案号到手后追加到同一行。

### 9. 冒烟测试

```bash
curl -I https://wenheblue.cn/zh                    # 200，静态页
curl -s https://wenheblue.cn/api/comments?pageKey=guestbook   # {"code":0,...}
curl -sI https://wenheblue.cn/feed.xml | head -3   # 200，application/xml
curl -sI http://wenheblue.cn/                      # 301 到 https
```

### 10. 备份

```bash
# /etc/cron.d/wenhe-backup
0 3 * * * root mysqldump --single-transaction wenhe_blog | gzip > /var/backups/wenhe-$(date +\%F).sql.gz && find /var/backups -name 'wenhe-*.sql.gz' -mtime +7 -delete
```

需要异地备份时再加一步 `ossutil cp` 上传到 OSS（此时 OSS 才真正派上用场，只存备份、不做站点图床）。

## v3 改版说明（2026-11-28）

- **视觉体系**：从「藏青 + 青绿」的浅色编辑风切换为深色工作室风——近黑底、暖白字、余烬橙强调色、等宽编号、细线、颗粒与克制的光晕。浅色模式重做为暖纸色。
- **首页回到内容优先**：v2 曾按需求改为六入口卡的门户页；v3 取消该结构，首页依次呈现身份区、近期文章、项目作品、关于区块与联系页脚。文章流仍在 `/posts`，项目仍在 `/projects`。
- **默认深色**：无历史偏好时进入深色主题；「跟随系统 / 浅色 / 深色」三态切换保留。
- **生成式封面重做**：无真实封面时，按分类生成带光晕、网格、编号与标题的海报，替代原来的纯色块 + 大字。
- **`featured` 字段保留但首页不依赖**：头条取最新一篇；字段仍在内容层可供后续使用。
- **项目详情无封面时仍不显示主视觉**：标题区承担主要视觉。

## 本版状态

改动明细与验证记录统一记在 [`CHANGELOG.md`](CHANGELOG.md)，这里只留一句结论。

- 2026-12-17 · V61 星图「计算机网络」「区块链」两主题连线限 2 条：受限主题连线 149→26，其余主题 91 条不变，总连线 240→117，无孤立节点。
- 2026-12-17 · V60 知识库第二次大更新同步：从 Obsidian 源库全量重建，星图扩至 227 节点 / 240 关联（新增「软件工程」「区块链」「面试」三个主题与「计算机网络」分章 + 复习题，共 74 篇、删 1 篇）；星图「知识库导入于」更新为 2026-12-17。
- 2026-12-10 · V59 发布《学习版游戏安装：关掉防护、解压、覆盖补丁》：四步流程配九张实拍截图，5 节 + 附录，症状排查表收在第五节；截图、封面两版（16:9 / 3:2）与 7-Zip 26.06、卡巴斯基免费版安装包入 OSS，附录给 SHA-256，资源页增至 7 个文件。
- 2026-12-10 · V58 站点登录体系上线：一个账号打通点赞、文章评论与资源下载；限流按 IP+账号双维度，会话上限 5 且支持「全退」。
- 2026-12-09 · V57 《镜像 403》补实测耗时（Edge 下载记录 `377.8` 秒、`368KB/s`，对代理 `2.63KB/s`）、正文附 `webase-front.zip` 下载与 SHA-256，资源页新增同一条目（5 个文件）。
- 2026-12-09 · V56 发布《镜像 403 是谁的问题？：一次 WeBASE-Front 下载排错》：GitHub 直连被拒、腾讯云镜像两种写法均 403（issue #323 记录 2025 年起统一拒绝），最终宿主机浏览器下载 + SFTP 推虚拟机；封面两版入 OSS，`feed.xml` 与 `sitemap.xml` 已收录。
- 2026-12-09 · V55 墨池钱与鱼食全池共用：铜钱 / 鱼食改为单一公共账本，鱼食落库——撒下去留在水面，被鱼吃掉才结算成长，退出重进仍在。
- 2026-12-07 · V45 知识库文档大更新同步：从 Obsidian 源库全量重建，星图扩至 153 节点 / 80 关联（新增 Linux、Docker、Vue 工程化、Element Plus、项目案例等 15 篇）。
- 2026-12-07 · V44 星图舞台固定深空配色：白天模式下星系仍保持黑夜效果，星云、星芒与连线不受全站主题影响。
- 2026-12-07 · V43 主题默认跟随系统：读不到系统偏好时回落白天，按钮只在「跟随系统 ↔ 黑夜」间切换，移除手动浅色选项。
- 2026-12-07 · V42 新增「资源」页：文章附件的集中下载入口（4 个非图片文件），支持文件名 / 标题 / 标签 / 来源文章索引搜索与类型筛选，展示 SHA-256；导航位于「留言」与「关于」之间。
- 2026-12-07 · V41 新增「计算机组成 · 交互拆解实验室」：Three.js 实时 3D 模型（台式机 17 件 / 笔记本 16 件，程序化生成、无外部模型文件），整机、模块、单件三级拆装，每个部件配规格、作用与拆装提示，中英双语；封面换成实验室实拍（`jpg` + `webp`）。
- 2026-12-06 · V40 发布《虚拟机 SSH 连不上？一次 ens33 网卡未启用的排查》：封面两版与 FinalShell Windows 安装包存入阿里云 OSS，文章附录提供下载与 SHA-256；庭院对决（开发中）、留言放大镜修复、关于页流动星空一并入库。
- 2026-12-04 备案通过、域名转正（V33）：页脚新增备案行（`皖ICP备2026026476号-2` 链接工信部，全站生效）；`deploy/nginx.conf` 下线 IP 直连过渡通道，IP 的 80/443 一律 301 回域名。
- 2026-12-03 静态托管适配与可访问性（V32）：分享预览环境无 `/api` 时显示「未接入」且不建 WS 通道，带 `sharecode` 的链接自动切 hash 路由，构建产物附 `404.html` 兼容静态托管；补齐 44px 触控热区、统一 12px 小字下限，修正浅色主题实心按钮配色与 TOC sticky。
- 2026-12-02 文章设计规范：新增 [`docs/article-design-spec.md`](docs/article-design-spec.md)，从近期三篇稿件提炼标题、结构、语言、封面与发布前自检规则。
- 2026-12-02 转载稿与下载区（V31）：发布《排除项没失效？一次卡巴斯基拦截事件的日志溯源》（`reprint: true`）；新增 `reprint` 字段与「转载」胶囊/提示行；安装包直链上线（exe 走 OSS，apk 走站点 `/downloads/`，因 OSS 默认域名禁止公开分发 `.apk`）。
- 2026-12-01 首页标语与项目（V24）：大标题改为「学习 · 思考 · 创造」；DhuStore 周期改 2026.10 – 2026.12，CampusFix 改 2026.03 – 2026.05，两者状态由「进行中」改为新增的「已完成」。
- 2026-12-01 关闭留言审核（V23）：站点没有后台登录入口，原来的「先审后发」等于永久不发布，因此提交即公开；外链超限由静默转 pending 改为明确报错。
- 2026-12-01 留言表单放宽（V22）：内容下限由 5 字改为仅要求非空，邮箱改为选填（仅在填写时校验格式）。
- 2026-12-01 便签时间与图床（V21）：相对时间改为具体时刻（`16:01` / `昨天 13:51` / `11-28 15:51` / `2025-10-27`），修掉新留言固定偏 8 小时的缺陷；图片上传接入阿里云 OSS，单对象 public-read。
- 2026-12-01 留言墙写实化（V20）：主体从 SVG 拼接的 3D 立板改为一张实拍照片，删除场景、板腿、小桌、铅笔等全部装饰节点，便签保留 HTML 渲染与全部状态机与动画。
- 2026-11-29 封面与入口（v8）：文章及无图卡片的生成式封面重写为「分类印色 + 栏头短杠 + 标题排版 + 圆环网格」的编辑海报；新增 `.go` 跳转指示体系（描边胶囊 / 实心胶囊 / 小尺寸），替换首页头部、项目区、右栏、阅读全文、开始游戏等入口；文章列表排序改分段胶囊；修掉气决顶部信息条行高塌陷导致的文字重叠。细节见 `docs/design-spec-v8.md`（含「海报承担主标题」的层级修订：列表行海报在首，桌面端正文不再出现标题，标题只保留在封面与 `sr-only` 文本里）。
- 2026-11-29 封面改版（v7）：项目与游戏封面换成真实界面 / 实机截图（CampusFix 工作台、本站首页、共享农场世界、气决对局），新增 `CoverArt` 组件与 `coverTitle/coverSubtitle/coverNote/coverFit` 字段，文案可在 frontmatter 与 `games.json` 内替换；细节见 `docs/design-spec-v7.md`。
- 2026-11-29 优化版（v6）：首页动态卡片改为「左文右图」，单卡 523→236px、首页总高 3787→2903px；生成式封面拆为缩略图 / 单字徽记 / 完整海报三种构图，消除标题重复；Hero 增加局部暗角；卡片不再逐张实时模糊，首页模糊层 14→3；补跳转链接与 `aria-current`。细节见 `docs/design-spec-v6.md`。
- 2026-11-28 新增「知识星图」模块（v5）：导入 138 篇笔记、9 星团、62 条关联；生产构建通过，首屏 chunk 由 1.7MB 降至 353KB（知识正文按篇懒加载）。
- 上一版曾验证：生产构建通过、后端 H2 启动正常、留言全链路、明暗主题与 390 / 768 / 1024 / 1440 断点、目录/代码复制/灯箱/搜索浮层。

## 未包含（后续）

- 全文检索服务（当前为本地索引，适合 200 篇以内）
- 邮箱订阅的真实投递（暂无订阅接口，仅 RSS）
- 访问统计
- 管理后台界面（当前通过管理接口操作）
