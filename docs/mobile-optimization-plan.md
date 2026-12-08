# 移动端展示优化方案计划

> 状态：待评审　|　基线日期：2026-12-09　|　范围：`frontend/`（Vue 3 + Vite）
>
> 原则：**桌面端（≥ 900px）现有视觉与交互保持不变**，所有调整限定在 `≤899 / ≤767 / ≤639px` 断点或能力媒体查询内；不改动后端与 Nginx，若后续需要图片格式协商也优先在前端用 `<picture>` 实现。

---

## 一、结论摘要

当前移动端的主体排版并未失效：15 个路由在 390/360/414px 下 `document.scrollWidth == clientWidth`，无横向溢出，无 JS 报错，图片无损坏。问题集中在**「能用但不好用」**的四类体验缺口：

1. **可读性**：状态标签被压到 **8.5px**，卡片副标题 **10.5px**，资源文件名 **11px**，远低于移动端可读下限。
2. **触控**：390px 首页检测到 **78 个**小于 44px 的点击目标；全站高频小目标包括品牌（70×28）、语言切换（65×30）、主题按钮（36×36）、标签（21px 高）、复制按钮（23px 高）。
3. **内容裁切无提示**：文章表格与代码块在 390px 下可横向滚动，但视觉上表现为**右侧内容被切断**，没有滚动提示；首页右栏横滑卡片只露出一条边，容易被误认为布局错误。
4. **移动网络成本**：慢速 4G（1.6 Mbps / 150ms）下首页 FCP **4.4s**、首屏传输 **466KB**；关于页视频 **2.2MB** 在移动端无条件拉取；项目/游戏卡片仍请求 JPEG 而非已有的 WebP。

因此方案不是重做视觉，而是**收紧移动端设计底线**：字号下限、触控下限、滚动可见性、资源按需加载。

---

## 二、审计基线与方法

- 工具：`puppeteer-core` + 本机 Edge 无头浏览器；脚本留在 `frontend/.tmp/mobile-audit*.mjs`（未入仓），原始结果在 `.tmp/mobile-audit/report.json` 与 `shots/`。
- 视口：`390×844`（主）、`360×780`、`414×896`；全部开启 `isMobile / hasTouch`。
- 路由：首页、文章列表、项目列表、游戏列表、音乐、星图、归档、留言板、关于、联系、资源、搜索、文章详情、项目详情、游戏详情，共 15 个；另检查导航抽屉与搜索面板两个交互态。
- 慢网模拟：`Network.emulateNetworkConditions(download 1.6 Mbps, latency 150ms)`，关闭缓存。

| 页面（390px） | FCP | 首屏传输 | 小字号元素 | <44px 点击目标 | 备注 |
| --- | ---: | ---: | ---: | ---: | --- |
| 首页 | 4.42s | 466KB | 12 | 78 | 长页 7047px；含 161KB 背景图 + 31KB 字体预载 |
| 文章列表 | 4.22s | 392KB | 0 | 26 | — |
| 项目列表 | 2.63s | 749KB | 12 | 30 | `computer-anatomy.jpg` 158KB（WebP 仅 71KB） |
| 游戏列表 | — | 627KB | 6 | 26 | `yard-duel.jpg` 249KB，无 WebP 版本 |
| 关于 | 2.62s | 434KB + 2.2MB 视频流 | 1 | 24 | 视频导致 network idle 近 14s |
| 知识星图 | 4.56s | 402KB | 0 | 34 | 节点标签贴边 |
| 文章详情 | — | — | 0 | 32 | 表格/代码块右侧裁切 |
| 项目详情 | 3.37s | 393KB | 2 | 50 | Three.js chunk 151KB gzip |
| 留言板 / 资源 / 搜索 / 音乐 / 归档 / 联系 | — | 4–227KB | 0–7 | 20–28 | 资源页复制按钮 34×23 |

> 说明：FCP 为单次本地预览实测，受无头软件渲染影响，用作**相对基线**而非线上绝对性能值。

---

## 三、问题清单与优先级

| 编号 | 现象 | 证据 / 根因 | 优先级 |
| --- | --- | --- | --- |
| P0-1 | 状态标签 8.5px、副标题 10.5px、资源格式 10px | `CoverArt.vue .chip` / `.subtitle`、`ResourcesPage.vue .format` 在移动端未设字号下限 | P0 |
| P0-2 | 高频控件热区不足 44px | `SiteHeader.vue` 品牌 70×28、语言 65×30；`PostCard.vue` 标签 21px；`ResourcesPage.vue` 复制 34×23 | P0 |
| P0-3 | 表格与代码块右侧内容被切断 | `markdown.css` ≤639px 用 `display:block; overflow-x:auto` + `white-space:nowrap`，但没有渐变遮罩或滑动提示 | P0 |
| P0-4 | 搜索面板显示「按 Esc 关闭」 | `SearchPanel.vue` 的键盘快捷键提示直接复用到触屏 | P0 |
| P0-5 | 首页右栏卡片只露出边缘 | `HomePage.vue .col-right` 为 `flex 0 0 280px` 横滑轨，遮罩渐隐被误读为裁切 | P0 |
| P1-1 | 首页 7047px 长，粘性筛选栏 107px + 头部 58px | `.feed-bar` sticky 常驻，占 20% 视口 | P1 |
| P1-2 | 封面请求 JPEG 而非已有 WebP | `CoverArt.vue` 直接 `:src="src"`，与 `CoverImage.vue` 的 WebP 逻辑不一致；`yard-duel.webp` 缺失 | P1 |
| P1-3 | 关于页移动端无条件加载 2.2MB 视频 | `AboutPage.vue` 两层同源 video 自动播放 | P1 |
| P1-4 | 底部播放器可能遮住页脚 | `MusicPlayerBar.vue` fixed，移动端约 90px 高，`App.vue` 未给内容预留底部空间 | P1 |
| P1-5 | 3D 实验室在低端机负担重 | Three.js 151KB gzip + WebGL + CSS2D 标签；移动端 50 个小目标 | P1 |
| P1-6 | 键鼠游戏在手机上显示「开始游戏」 | `games.json` 无输入能力字段；`yard-duel` 仅键鼠，无触屏映射 | P1 |
| P2-1 | 星图节点文字贴边、手势文案为鼠标语义 | `GalaxyPage.vue` 画布内标签无内边距；提示写「滚轮缩放、拖拽平移」 | P2 |
| P2-2 | 留言板错误态占据整块木板高度 | 预览环境接口不可用时出现，真实网络下为偶发态 | P2 |
| P2-3 | 资源页文件名 11px、复制 34×23px | `ResourcesPage.vue` 未跟随后缀 `.btn/.chip` 的移动端热区规则 | P2 |

---

## 四、分阶段方案

### 阶段 A：建立回归基线（先做，约 0.5 人日）

- 将 `.tmp/mobile-audit.mjs` 提升为 `frontend/scripts/mobile-audit.mjs`，加入 `package.json` 的 `audit:mobile` 脚本，输出 JSON 与截图到固定目录。
- 固定断言：`scrollWidth == clientWidth`、无 page error、无 broken image、字号 <11px 计数为 0、主控件 <40px 计数下降。
- 产出：优化前后的可对照报告，避免「改完看着差不多」的主观争论。

### 阶段 B：可读性与触控底线（P0，约 1 人日）

| 改动 | 文件 | 做法 |
| --- | --- | --- |
| 字号下限 | `src/styles/tokens.css`、`base.css`、`CoverArt.vue`、`ResourcesPage.vue` | 新增 `--fs-chip-mobile: 12px`；≤639px 下 `.chip` ≥12px、`.subtitle` ≥12.5px、`.format`/`.file` ≥12px；正文 17px 保持不动 |
| 热区 ≥44px | `SiteHeader.vue`、`ResourcesPage.vue`、`PostCard.vue` | 用 `::after { position:absolute; inset:-8px }` 扩展命中区，**不改视觉尺寸**；主按钮沿用 `.btn` 46px；标签间保留 ≥8px 间距 |
| 表格 / 代码滚动提示 | `src/styles/markdown.css` | 给 `pre`、包裹后的 `table` 加右侧渐隐遮罩 + `← 左右滑动查看 →` 伪元素提示；滚动到末端后遮罩消失；优先保留横向滚动（不改为卡片化，避免破坏原文对照关系） |
| 触屏文案 | `SearchPanel.vue`、`GalaxyPage.vue` | 「按 Esc 关闭」→「点击空白处关闭」；「滚轮缩放、拖拽平移」→「双指缩放、单指拖动、双击聚焦」 |
| 首页右栏 | `HomePage.vue` | ≤639px 改为纵向堆叠（取消横滑与遮罩，内容全部可见）；640–1199px 保留横滑，但增加 1 个可见的进度点/「左右滑动」提示 |

**取舍**：不为每一个行内链接强行加 44px 热区，否则会撑破正文行距；只对导航、按钮、筛选标签、复制/下载等操作型元素执行。

### 阶段 C：布局与信息密度（P1，约 1–1.5 人日）

- **首页减负**：`.feed-bar` 在 ≤639px 滚动后收起标签行，仅保留标题与「全部文章」；`#main` 的滚动锚点偏移同步更新。项目卡片区在 ≤639px 限制展示数量（例如 3 个 + 「查看全部项目」），把 7047px 压到 5000px 以内——**建议项，需确认是否接受首页内容裁剪**。
- **封面对比度**：`CoverArt.vue` 在 ≤639px 把 `.chip` 从暗色底上的 8.5px 提升到 12px，并加半透明底衬，保证压在深色海报上仍可读。
- **播放器遮挡**：`App.vue` 在播放器激活时给 `.app-shell` 加 `has-player` 类，移动端追加 `padding-bottom: 92px + env(safe-area-inset-bottom)`。
- **留言板空/错态**：`GuestbookBoard.vue` 将错误提示从大木板中移出为轻量内联状态条，避免占满整屏。

### 阶段 D：性能与资源（P1，约 1–1.5 人日）

1. **封面走 WebP**：`CoverArt.vue` 复用 `CoverImage.vue` 的 `<picture>`/WebP 回退逻辑；补生成 `public/assets/covers/yard-duel.webp`。预期：项目列表封面 158→71KB，游戏列表至少省 100KB。
2. **背景图可压缩**：生成 `starry-night-900.webp`（预计 161KB→约 70KB），`index.html` 的 preload 用 `<link rel="preload" as="image" imagesrcset=...>` 或在 `backdrop.css` 用 `image-set()`，保留 JPG 回退。
3. **字体按需**：`index.html` 的 `jetbrains-mono-latin.woff2`（31KB）从无条件 preload 改为 `font-display: swap` + 首次实际使用时加载；若代码块首屏可见则保留 preload。
4. **知识索引懒加载**：`HomePage.vue` 首屏不依赖 `knowledge-index` 时改为滚动到知识模块再 `import()`，可省约 44KB 首屏 JS。
5. **关于页视频降级**：`AboutPage.vue` 按 `navigator.connection.saveData / effectiveType` 与视口宽度判断：移动网络或省流模式下只显示静态图（现有 `starry-night.jpg`），Wi-Fi 且页面可见时才加载视频；保留 `prefers-reduced-motion` 的现有降级。目标是移动端默认不自动拉取 >500KB 的视频。
6. **3D 实验室降级**：`AnatomyScene3D.vue` 移动端降低像素比上限（如 `min(devicePixelRatio, 1.5)`）、减少 CSS2D 标签数量、折叠控制面板；提供「静态视图」开关供低端机使用，桌面参数不变。

### 阶段 E：游戏触屏可用性（P1/P2，约 2–3 人日，可单独排期）

- `content/games.json` 增加 `input: 'touch' | 'keyboard' | 'both'`；`src/lib/games.ts` 的 `GameConfig/Game` 类型与 `normalize()` 同步。
- `GameCard.vue` 标注「键鼠游戏」，`GameDetailPage.vue` 在触屏设备上显示提示：*「本游戏需要键盘鼠标，建议在电脑上游玩」*，避免用户点了「开始游戏」却无法操作。
- 若要求手机可玩：`public/games/yard-duel/index.html` 增加虚拟方向键与攻击键（复用现有 `HUMAN_KEYS` 的虚拟按键入口），工作量显著高于加提示，建议作为独立需求确认后再做。

### 阶段 F：验证与上线（约 0.5 人日）

- `npm run build` 通过；本地 `npm run preview` 按 390/360/414 + 1440/1024 全路由回归，确认桌面截图无视觉变化。
- 用阶段 A 的脚本输出优化后报告，逐项对照验收标准。
- 上线沿用既有 `dist.new` 原子切换流程，保留回滚点；仅前端变更时无需重启 `blog-server`。
- 冒烟：`/`、`/zh/posts`、`/zh/projects`、`/zh/games`、`/zh/about`、`/zh/guestbook`、封面 WebP、feed.xml 均 200。

---

## 五、验收标准（量化）

| 指标 | 当前 | 目标 |
| --- | --- | --- |
| 可见辅助字号下限 | 8.5px | ≥12px |
| 主操作点击热区 | 品牌 28px / 语言 30px / 复制 23px 高 | ≥44×44（次级 ≥36×36 且间距 ≥8） |
| 横向滚动提示 | 0 处 | 表格、代码块、首页右栏 100% 有可见提示 |
| 390px 横向溢出 | 0 | 保持 0 |
| 首页 FCP（慢速 4G 基线） | 4.42s | ≤3.2s |
| 首页首屏传输 | 466KB | ≤320KB |
| 关于页移动端视频 | 默认 2.2MB | 默认 0（静态图），Wi-Fi 可见时才加载 |
| 桌面端视觉回归 | — | 1440/1024 截图与基线一致 |
| 控制台错误 / 坏图 | 0 / 0 | 保持 0 / 0 |

---

## 六、风险与取舍

- **WebP 兼容**：所有 `<picture>` 均保留 JPG 回退；缺失的 `yard-duel.webp` 需先补齐，否则该卡片会回退到 249KB 原图。
- **首页右栏竖排 vs 横滑**：竖排信息最完整但页面更长；横滑更紧凑但必须加提示。方案选择 ≤639px 竖排、640–1199px 横滑，兼顾两者。
- **表格滚动 vs 卡片化**：横向滚动保留列对照关系，代价是需要滑动；卡片化易读但破坏表格语义，故不采用。
- **视频静态回退**：会损失动效，但关于页首屏主体是静态排版，影响可控；用 `prefers-reduced-motion` 与连接类型双重判断降低误伤。
- **3D 降质**：只限移动端且不改变桌面观感；若用户以手机为主要访问设备，建议再评估是否把 3D 实验室改为「图片 + 说明」的轻量版。

---

## 七、交付物清单

- 文档：`docs/mobile-optimization-plan.md`（本文件）
- 回归脚本：`frontend/scripts/mobile-audit.mjs` + `package.json` 的 `audit:mobile`
- 样式/组件：`tokens.css`、`base.css`、`markdown.css`、`SiteHeader.vue`、`CoverArt.vue`、`SearchPanel.vue`、`GalaxyPage.vue`、`MusicPlayerBar.vue`、`App.vue`、`HomePage.vue`、`ResourcesPage.vue`、`GuestbookBoard.vue`、`AboutPage.vue`、`AnatomyScene3D.vue`
- 资源：`public/assets/background/starry-night-900.webp`、`public/assets/covers/yard-duel.webp`
- 游戏元数据：`content/games.json`、`src/lib/games.ts`、`GameCard.vue`、`GameDetailPage.vue`（触屏提示）
- 可选后续：`public/games/yard-duel/index.html` 触屏操控

> 本计划只描述方案与验收，不含代码修改；实施前请确认阶段 C 的「首页项目卡片限量」与阶段 E 的「键鼠游戏触屏化」是否纳入范围。
