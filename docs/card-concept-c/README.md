# 星海拾忆 · 第三弹「群星共鸣」· 双风格卡面素材包

按 `docs/style-conversion-template.md`（§0–§8）回填的素材交付与转化记录。本包**只新增素材**：50 张新卡（编号 52–101，卡池 52 → 102）各配**星夜版**与**白昼版**两套卡画与卡面样式，6 张传说卡另有突破卡框的外溢层；未修改任何原版组件、样式或资源文件，运行时接线由接入方自行完成。

- 星夜版关键词：搪瓷渐变卡框 · 黄铜嵌线 · 铜框观星窗 · 星图铭板 · 旋转流光（传说）
- 白昼版关键词：手账奶油纸 · 墨线抖边 · 彩铅排线 · 纸胶带 · 横线笔记纸 · 印章 / 金箔

---

## 0. 任务卡

| 项目 | 内容 |
| --- | --- |
| 任务名称 | 群星共鸣 · 50 张新卡双风格素材设计（星夜 / 白昼） |
| 源文件（只读基准） | `docs/card-concept-b/card-style-spec.md`、`docs/card-concept-b/index.html`（星夜母版 400×584）、`frontend/src/styles/starCard.css`、`frontend/src/lib/starCardArt.ts`、`frontend/src/components/StarCard.vue` |
| 输出 | 见 §1 交付物清单（全部为新增文件） |
| 目标风格 | 星夜：搪瓷 / 黄铜 / 星图 / 发光描边；白昼：手账 / 墨线 / 彩铅排线 / 胶带 / 马克笔 |
| 参考 | `docs/card-concept-b/daylight-art.md`（白昼笔触语法）、`docs/card-concept-b/handdrawn.html`（手绘卡样式手法） |
| 范围 | 仅卡牌本体素材：卡画 SVG（100）、传说外溢层 SVG（12）、卡面样式 `wave3Cards.css`、数据与检视台 |
| 平台与尺寸 | 卡面母版 400×584（`em = 母版 10px`，宽 40em）；卡画母版 360×242；检视台 1440 / 900 / 390 |
| 约束 | 零依赖（系统字体栈 + 内联 SVG，无外部字体/图片/CDN）；既有文件一律不改；两套风格同时存在，由根类名切换 |

---

## 1. 交付物清单

| 路径 | 内容 |
| --- | --- |
| `frontend/src/assets/wave3/cards.json` | 50 张卡数据：`id(52–101)`、`name`、`school`、`schoolName`、`schoolTitle`、`cost`、`type(攻击/技能/能力)`、`rarity(普通/稀有/史诗/传说)`、`legendary`、`priority`、`main`、`sub`、`effect`、`brief`、`tags`、`artKey`，传说卡附 `fxNight/fxDay`，破晓附 `quote` |
| `frontend/src/assets/wave3/art/night/{id}-{key}.svg` | 50 张星夜版卡画，`viewBox="0 0 360 242"`，`preserveAspectRatio="xMidYMid slice"`，根类 `w3-art`，带 `data-id` `data-style="night"` |
| `frontend/src/assets/wave3/art/day/{id}-{key}.svg` | 50 张白昼版卡画，同尺寸同母题坐标，根类 `w3-art`，`data-style="day"`，白昼场景外包 `filter="url(#…-rough)"` 抖动 |
| `frontend/src/assets/wave3/frames/night/{key}.svg` | 6 张传说外溢层（星夜），`viewBox="-40 -40 480 664"`，根类 `w3-extra-svg`，挂在 `.w3__extra` 内 |
| `frontend/src/assets/wave3/frames/day/{key}.svg` | 同上 6 张（白昼），自带 `-rough` 滤镜与排线 pattern（`seed` 唯一） |
| `frontend/src/assets/wave3/card-art.json` | `{ note, art: [{ id, key, name, school, night, day }] }`，`night/day` 为可直接内联的 SVG 字符串（后台/脚本取用） |
| `frontend/src/assets/wave3/manifest.json` | 机器可读清单：`name/code:"wave3"/since/cards:50/ids:[52,101]/poolBefore:52/poolAfter:102/files/canvas/styles/schools/rarities/legends/priority/archetypes/resonance/schoolTitles` |
| `frontend/src/styles/wave3Cards.css` | 卡面样式（22.5 KB）：根类 `.w3`，风格 `.w3--night` / `.w3--day`，系别 `.w3--java/-mysql/-spring/-redis/-common`，稀有度 `.w3--r-common/-r-rare/-r-epic` + `.w3--legend` |
| `docs/card-concept-c/index.html` | 检视台：风格切换 / 双版并排 / 系别 / 稀有度 / 优先置顶 / 弹窗双版本对照（详见 §7） |
| `docs/card-concept-c/data.js` | 检视台数据：`window.W3_DATA = { cards, meta, art:{id:{night,day}}, extras:{key:{id,night,day}} }`，`file://` 双击可开 |
| `docs/card-concept-c/src/*.mjs` | 零依赖生成器：`kit.mjs`（约 70 个双风格绘图基元）、`scenes-{java,mysql,spring,redis,common}.mjs`（50 场景）、`scenes-index.mjs`、`art.mjs`、`extras.mjs`、`cards.mjs`、`build.mjs` |
| `docs/card-concept-c/shots/` | 验收截图：`g-day-1440.png`、`g-night-1440.png`、`g-duo.png`、`g-day-common.png`、`g-day-500.png`、`g-file-1000.png`、`g-detail-81.png`、`g-detail-101.png`，以及 `shots/_art/{school}-{1,2}.png` 50 张卡画双风格目检条 |

一键重建（会覆盖 `frontend/src/assets/wave3/` 与 `docs/card-concept-c/data.js`）：

```bash
node docs/card-concept-c/src/build.mjs
# cards 50 · art 100 svg · extras 12 · data.js
```

---

## 2. 两套风格如何并存

- **同一母题、两套独立文件**：每个场景函数签名 `(k, t, style, id)` 返回同一套几何坐标；`style='night'` 输出发光描边 + 半透填色 + 径向光晕 `-h-{key}`，`style='day'` 输出暖棕墨线 `#33241a` + 纸面平涂 + 彩铅排线 pattern + `feDisplacementMap` 抖动。每张 SVG 的 defs id 带唯一前缀 `p = w3{id}d|n`，同页多卡不冲突。
- **样式只认根类名**：同一份 `.w3` DOM，切换 `w3--night` ↔ `w3--day` 即整体换肤；`wave3Cards.css` 内所有规则按这两个根类分支，没有第三套状态。
- **原始文件零改动**：未触碰 `starCard.css` / `starPaper.css` / `daylightArt.css` / `StarCard.vue` / `starCardArt.ts`；`wave3Cards.css` 所有选择器以 `.w3` 为前缀，与现有样式表同页加载不互相命中。
- **传说外溢层独立挂载**：`.w3__extra` 绝对定位 `left:-4em; top:-4em; width:48em; height:66.4em`（1em=母版 10px），`pointer-events:none`，只有 6 张传说卡有外溢 SVG，其他卡不渲染该节点。

---

## 3. 信息骨架与 DOM 契约

卡面信息骨架与原版一致：费用宝珠（左上）→ 卡名铭牌（顶部，左让位宝珠）→ 卡画窗（观星窗 / 剪贴画窗，含圆角顶）→ 类型牌匾（压画窗下沿居中）→ 效果铭板 / 笔记纸 → 系别徽章（压效果区下沿居中）→ 落款行（左系别、右稀有度）。

```html
<div class="w3-slot">
  <button class="w3 w3--night w3--java w3--r-common" type="button" data-id="52" aria-label="…">
    <i class="w3__ring"></i>                 <!-- 传说流光环，仅 .w3--legend 显示 -->
    <i class="w3__bg"></i>                   <!-- 卡框底：夜=搪瓷渐变 / 昼=纸面 -->
    <i class="w3__inlay"></i>                <!-- 内嵌线：夜=金线 / 昼=虚线圈 -->
    <span class="w3__finial">…svg…</span>    <!-- 卡顶星芒 / 手绘贴纸星 -->
    <span class="w3__orb"><i></i><b>1</b></span>
    <div class="w3__title"><h3>多态</h3></div>
    <div class="w3__art"><div class="w3__artclip">…卡画 svg…</div></div>
    <span class="w3__type"><span><i></i>攻击<i></i></span></span>
    <div class="w3__desc"><p class="w3__main">攻击 <b>6</b></p><p class="w3__sub">额外随机…</p></div>
    <span class="w3__seal">…系别纹章 svg…</span>
    <div class="w3__foot"><span class="w3__school">Java · 赤焰星轨</span><span class="w3__rarity">普通</span></div>
    <i class="w3__grain"></i><i class="w3__sheen"></i>
    <i class="w3__tp w3__tp--a"></i><i class="w3__tp w3__tp--b"></i><i class="w3__tp w3__tp--c"></i>
    <span class="w3__post">特</span>         <!-- 史诗/传说·白昼的「特」印章 -->
    <div class="w3__extra">…外溢 svg…</div>  <!-- 仅传说卡 -->
  </button>
</div>
```

关键尺寸约定：

| 项 | 约定 |
| --- | --- |
| 自适应字号 | `.w3-slot{container-type:inline-size}`；`.w3{aspect-ratio:400/584; font-size:calc(var(--cw)*.025)}`，`@supports(font-size:1cqw)` 时 `font-size:calc(100cqw*.025)`。即卡宽 400px 时 `1em = 10px`，卡宽 268px 时 `1em ≈ 6.7px`，全部内部坐标以 `em` 等比缩放 |
| 兜底 `--cw` | 不支持容器查询时用 `.w3{--cw:300px}`，可在节点上内联 `style="--cw:320px"` 指定设计宽度 |
| 层叠 | `.w3{isolation:isolate}`；`__bg/__inlay` z0/9，`__art` z5，`__desc/slot` z6，`__grain` z12，`__sheen` z14，`__title` z15，`__type` z16，`__seal` z17，`__orb` z18，`__finial` z20，`__extra` z21，`__tp` z22，`__post` z23，`__ring` z-1（负层，外扩 `.62em` 形成流光边） |
| 数值高亮 | 文案中的数字/百分比用 `<b>` 包裹（夜：金色 Georgia；昼：马克笔强调色 `--sc`），接入时对 `main/sub` 做 `replace(/(\d+(?:\.\d+)?%?)/g,'<b>$1</b>')` 即可 |
| 卡顶星芒与系别徽章 | 检视台用内联 SVG：`viewBox="-24 -24 48 48"`，星芒盒 `3.8em`（`.w3__finial`），徽章盒 `3.8em`（`.w3__seal`），纹章 path 取 `manifest.schools[school].glyph`，可直接复用 |

---

## 4. 风格拆解与映射表（星夜 → 白昼对照，同一组件的两套取值）

| 维度 | 星夜版（`.w3--night`） | 白昼版（`.w3--day`） | 实现手段 |
| --- | --- | --- | --- |
| 卡框底 | 四系搪瓷渐变（`--e1`→`--e2`→`--e3` 对角）+ 左上高光 / 右下暗角；多层外阴影 + 系别色外发光 | 奶油纸渐变 `#fffdf6 → #f4e6cb` + 2px 墨线外框 + 硬偏移投影；史诗起四角拼贴胶带三角、传说改金箔纸 | `.w3__bg` 背景层 + `.w3` box-shadow |
| 内嵌线 | 细金线 `rgba(248,222,166,.82)`；稀有起加系别发光外环，史诗双层金线，传说旋转 conic 流光环 | 虚线墨圈；稀有改彩色虚线 + 外扩色环，史诗双层墨线，传说金箔边 + 流光扫过 | `.w3__inlay`、`@property --w3-ang` + `w3-ring` |
| 描边与切角 | `clip-path` 切角（铭牌八角、牌匾六角） | 歪圆角（四角半径不等）+ 微旋转 −.5°~−1.4° + 墨线 2.2~3px | 无切角，改 `border-radius` 复合值与 `rotate` |
| 费用宝珠 | 黄铜表圈 `conic-gradient` + 青蓝玻璃径向芯 + 衬线白字 + 冷色外发光 | 奶油色手绘歪圆（`border-radius:52% 46% 50% 48% / 48% 52% 46% 50%`）+ 墨线 + 马克笔数字 `--sc` | `.w3__orb` 分支 + 字体栈 `--w3-marker` |
| 卡名铭牌 | 八角黄铜牌 + 深紫内底 + 衬线金字（系别光晕） | 米白便签纸 + 墨线 + 两枚胶带（伪元素 `--tape/--tape2`，虚线边）+ 楷体墨字，旋转 −1.2° | `.w3__title` / `::before` `::after` |
| 卡画窗 | 铜框拱顶观星窗（`13.6em` 大圆角）+ 内阴影暗角 + 金铜渐变描边 | 剪贴画纸框 + 2.5px 墨线歪圆角 + 两枚斜贴胶带 + 硬偏移影 | `.w3__art` / `.w3__artclip`；卡画本身另换 SVG 笔触 |
| 卡画 | 深空底 + 发光描边 + 半透填色 + 径向光晕 + 星点星座 | 纸底 + 系别淡彩块 + 点阵 + 墨线 `#33241a` + 彩铅排线 pattern + `feDisplacementMap` 抖动（只作用于场景组） | `art.mjs` + `kit.mjs`：`makeKit(style)` 返回同一批基元的两套画笔 |
| 类型牌匾 | 金铜六角牌 + 深紫内牌 + 衬线大写距字 + 发光菱形饰点 | 系别实色歪圆角牌 + 墨线 + 楷体白字 + 奶油色饰点 | `.w3__type` |
| 效果区 | 深蓝星图铭板：点阵 + 双向网格线 + 金色衬线主句 + 冷白无衬线副句 + 虚线分隔 | 横线笔记纸：米白底 + 蓝色横线 `repeating-linear-gradient` + 墨线 + 马克笔主句 + 楷体副句 | `.w3__desc` / `.w3__main` / `.w3__sub` |
| 系别徽章 / 印章 | 黄铜圆章 + 虚线内圈 + 系别色纹章 | 奶油圆纸 + 墨线 + 系别色虚线内圈 + 系别色纹章（纹章描墨边） | `.w3__seal` 内联 SVG |
| 落款行 | 衬线宽字距冷白系别名 + 稀有度色字 + 光晕 | 马克笔灰棕系别名 + 系别色楷体稀有度（虚线下划线） | `.w3__foot` / `.w3__school` / `.w3__rarity` |
| 纹理与光泽 | `feTurbulence` 噪点 overlay 低透明；斜向流光扫过（普通态仅 hover，传说常驻） | 相同颗粒层压纸纹；金箔流光只在传说卡常驻 | `.w3__grain`、`.w3__sheen::before` |
| 胶带与印章 | 无（用切角 / 金属件） | 伪元素胶带（标题、卡画、四角稀有待机）+ `.w3__tp--a/b/c` 侧边胶带 + `.w3__post` 圆印章「特」 | 仅 `.w3--day` 且对应稀有度显示 |
| 卡顶星饰 | 四角星章（普通）→ 八芒星 + 虚线星环 + 系别色星核（传说）；有系别色光晕，传说呼吸闪烁 | 手绘纸贴纸星（歪圆纸片 + 系别色五角星）；传说改金箔星 + 两颗白星芒；整体旋转 −7° | `.w3__finial`，动画 `w3-twinkle` |
| 交互 | hover 上浮 `.55em` + 流光扫过；传说悬停外发光扩大；focus-visible 虚线轮廓 | 同上浮 + 流光；不发光，改硬阴影随动 | `transition: transform/box-shadow`，`@media (hover:none)` 取消上浮 |

---

## 5. 色彩 Token 对照

白昼（`.w3--day`）基础：`--ink:#33241a`，默认 `--sc:#c2492f`。

| 系别 | 星夜 `--e1 / --e2 / --e3 / --e4` | 星夜 `--glow`(rgb) · `--inkc` · `--rib` | 白昼 `--sc` · `--sc-rgb` | 白昼 `--tape / --tape2` |
| --- | --- | --- | --- | --- |
| Java · 赤焰星轨 | `#ea7b5a / #c2462c / #8c2918 / #4b120a` | `255,140,100` · `#ffb392` · `#ffe2c9` | `#d9553a` · `217,85,58` | `#f0916f / #f6d488` |
| MySQL · 深蓝档案 | `#46a3cf / #1f6a96 / #0f3c5c / #082233` | `90,190,255` · `#83d9ff` · `#dff5ff` | `#3f8ea3` · `63,142,163` | `#86c4d8 / #d3e9ef` |
| Spring · 翡翠织界 | `#4fc498 / #1f8060 / #0f4634 / #08271d` | `100,235,180` · `#8aefbc` · `#dcffee` | `#4a9d6e` · `74,157,110` | `#9fdcb6 / #f6d488` |
| Redis · 紫电回响 | `#9776d8 / #6141a3 / #3a2468 / #1d113a` | `180,140,255` · `#d3afff` · `#f0e2ff` | `#8b6fc4` · `139,111,196` | `#c5afe9 / #f3b6c0` |
| 星海通用 · 琥珀金 | `#f0c26a / #d99b3e / #a56b1f / #5c3c14` | `255,200,110` · `#ffd27a` · `#fff0c8` | `#c98a2e` · `201,138,46` | `#f6d488 / #f0b070` |

- 换色入口集中在 `.w3--{night|day}.w3--{school}` 两条规则里；新增系别最少改 2 组变量 + 1 个 `manifest.schools[k].glyph` 纹章 + 1 个新场景函数。检视台系别按钮的色点直接读 `manifest.schools[k].accent[style]`。
- 卡画配色由 `kit.mjs` 的 `DAY` / `NIGHT` 调色板与 `theme(style, school, id)` 决定，卡画里不写死卡框 token；新增系别需在 `kit.mjs` 的 `SCHOOLS` 里补 `dayBg/nightBg`。

---

## 6. 稀有度四档对照（视觉语言）

| 稀有度 | 张数 | 星夜版 | 白昼版 |
| --- | --- | --- | --- |
| 普通 | 24 | 银灰细内线，无外环 | 普通笔记纸，无胶带；稀有度字用灰棕 |
| 稀有 | 13 | 系别色 `--glow` 发光外环 + 内线改系别色；卡顶星芒带系别光 | 彩色虚线内圈 + 外扩系别色柔环；右上 / 左侧彩色胶带 |
| 史诗 | 7 | 双层金线（`--e1` 外环 + 深色隔线）+ 双线内框；更宽外光 | 双层墨线内框 + 四角拼贴胶带三角 + 三处胶带 + 「特」圆印章 |
| 传说 | 6 | 旋转 `conic-gradient` 流光外环（7s 线性循环）+ 卡画呼吸（7s）+ 常驻流光扫过 + 八芒星饰 + 专属外溢层 | 金箔纸底 + 金边内框 + 常驻金色流光 + 金箔星饰 + 专属外溢层（纸艺 / 胶带 / 撕纸 / 压花） |

动效：`w3-ring`（传说流光）、`w3-sheen`（扫光）、`w3-twinkle`（传说星饰闪烁）、`w3-breathe`（传说卡画呼吸）。`@media (prefers-reduced-motion: reduce)` 下全部动画与过渡关闭、扫光隐藏、流光改静态渐变；`@media (hover:none)` 取消悬停上浮。

---

## 7. 六张传说：外溢层与破晓题记

| 编号 | 卡名 | 系别 | artKey | 星夜外溢（`frames/night`） | 白昼外溢（`frames/day`） |
| --- | --- | --- | --- | --- | --- |
| 61 | 虚拟机觉醒 | Java | `vmawake` | 卡框角部珊瑚 / 金色齿轮组 + 双侧圆规虚线弧 + 星芒 | 圆规虚线半圆 + 两枚红胶带 + 纸齿轮 + 星点 |
| 71 | 全库重构 | MySQL | `rebuild` | 蓝色数据方块越界 + 虚线数据流弧 + 星芒 | 翻动书页 + 蓝 / 金纸片 + 蓝金胶带 + 纸方块 |
| 81 | 万物生长 | Spring | `worldtree` | 藤蔓沿左右卡边向上（`vL/vR` 路径）+ 逐片叶 + 星芒 | 同路径藤蔓叶 + 薄荷 / 金色胶带 + 纸星 |
| 91 | 时间冻结 | Redis | `timefreeze` | 四角冰晶 + 雪花 + 右上金色表链扣 | 四角冰晶 + 雪花 + 右上银色怀表链节（6 节）+ 圆扣 |
| 100 | 群星共鸣 | 星海通用 | `resonance` | 四色发光星轨越界交汇 + 四角星芒 | 四色彩铅 ribbon 描线（错位三描）+ 胶带 + 星点 |
| 101 | 破晓 | 星海通用 | `dawn` | 右上金色晨光弧 + 半透云气 + 星点 | 右上金箔太阳光芒 + 两朵纸云 + 金胶带 + 星点 |

- 外溢层画布 `-40 -40 480 664`，叠加在 400×584 卡面之外各留 4em；接入时放在 `.w3` 内 `.w3__extra`（`pointer-events:none`，z 21），不随卡框 `overflow` 裁切。
- 6 张传说均带 `fxNight` / `fxDay`（依据策划「六、专属视觉特效」原文），检视台弹窗逐条展示。
- **破晓题记**：`cards.json` 中 `id:101` 的 `quote` 字段为「那些曾经读不懂的文字，终有一天会成为照亮航路的星星。」；卡画侧白昼版把题记留在卡边手写注记区，检视台弹窗以「题记」条完整展示。运行时若要把整句题记排到卡面外，建议放在 `.w3` 下方的卡外注记位，不挤占 400×584 母版。

---

## 8. 检视台与接入说明

```bash
python -m http.server 8137   # 仓库根目录
# http://127.0.0.1:8137/docs/card-concept-c/index.html
# 也可直接双击 docs/card-concept-c/index.html（file://，数据走 data.js，不 fetch）
```

- 功能：星夜 / 白昼风格切换（整页底色与卡面同时切换）、双版并排、系别筛选（5 系 + 全部）、稀有度筛选、优先五张置顶（71 全库重构 → 81 万物生长 → 91 时间冻结 → 100 群星共鸣 → 101 破晓）、点击卡牌弹出**双版本对照**（含完整效果、设计思路、fx 双风格、四档稀有度说明、知识标签、素材路径、`←/→` 翻页、`Esc` 关闭）。
- URL 参数：`?style=night|day`、`school=java|mysql|spring|redis|common`、`rare=普通|稀有|史诗|传说`、`duo=1`、`prio=0`、`card=81`。
- 接入方需要自行完成的部分：选一个容器把 `.w3` 节点渲染进卡池 / 手牌 / 牌库，并用风格开关同时切换根类 `w3--night ↔ w3--day` 与卡画来源（`art/night` ↔ `art/day`、`frames/night` ↔ `frames/day`）；检视台里的 `renderCard(card, style)` 即为按 §3 契约装配 DOM 的参考实现，可直接抄用。
- 现有的 `StarCard.vue` / `starCardArt.ts` 未被改动，也不依赖本包；接入时可新建平行的 `Wave3Card` 组件或扩展现有卡组件，互不影响。

---

## 9. 验收与局限（对应模板 §6 / §8）

**已验收（无头 Edge 截图目检）**
- 50 张卡 × 2 风格卡画逐张查看（`shots/_art/*.png`）：无空白、无缺场景、母题一致、两套笔触成套。
- 检视台 1440 宽星夜 / 白昼、双版并排、500 宽（单列）、`file://` 直开、弹窗 `card=81` 与 `card=101`（题记）：卡名 / 宝珠 / 类型 / 效果 / 徽章 / 落款全部在框内，传说外溢层位置正确，无横向溢出，无控制台错误。
- 优先五张置顶顺序正确：71、81、91、100、101。

**与方案的偏差 / 已知局限**
- 检视台中的卡顶星饰、系别徽章 SVG 写在页面脚本内（`finialSvg` / `sealSvg`），未单独落成资源文件；接入时可直接复制这两个函数，或由 `manifest.schools[k].glyph` 自绘。
- Windows 无头 Edge 最小窗口宽约 500px，390 档未单独截到真实 390 布局；已在 ≤520px 媒体查询下改为单列并核对了 500px 截图。
- 卡牌数值（费用、伤害、护盾等）为策划稿初值，接入前需平衡测试；`archetypes` / `resonance` / `schoolTitles` 已写入 `manifest.json`，未做运行时逻辑。
- 卡画中白昼抖动滤镜只作用于场景组（`<g class="w3-scene" filter>`），文字全部在 HTML 层，不存在小字发糊。

**回滚方式**：删除 `frontend/src/assets/wave3/`、`frontend/src/styles/wave3Cards.css`、`docs/card-concept-c/` 即可；未改动任何既有文件。
