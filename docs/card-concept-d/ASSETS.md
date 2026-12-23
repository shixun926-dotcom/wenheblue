# 星海拾忆 · 第四弹「失序图书馆」· 全量素材包（7 区域 · 21 角色 · 50 卡牌 · 15 遗物）

> 对应策划 `docs/card-concept-d/README.md`（未改动）。本包只新增素材：不修改任何既有组件、样式、资源与策划文档，运行时接线由接入方完成。
> 首轮试画（02 回收温室 + 卡牌 111）的文件路径与 JSON 结构完全兼容，本轮在原目录上补齐其余区域、角色、卡牌与遗物。

## 0. 任务卡

| 项 | 内容 |
|---|---|
| 目标 | 沿用首轮试画通过的双风格语言，把剩余素材全部补齐 |
| 风格基线 | `docs/style-conversion-template.md`、`docs/card-concept-b/card-style-spec.md` 与首轮试画（02 / 111） |
| 范围 | 7 区域背景（横 1600×900 / 竖 900×1600）× 双风格；21 单位五态 × 双风格；卡牌 102–151 卡画 × 双风格 + 5 张传说外溢层；15 件遗物 128 / 32 × 双风格 |
| 产出位置 | `frontend/src/assets/wave4/`（素材 + JSON 清单）、`docs/card-concept-d/`（检视台与本说明） |
| 重建命令 | `node docs/card-concept-d/src/build.mjs` |
| 当前构建输出 | `regions 7 · bg 28 · units 21 (svg 210) · cards 50 (art 100, extra 10) · relics 15 (svg 60) · total svg 408` |

## 1. 交付物清单

### 1.1 数量汇总

| 类别 | 数量 | 规格 | 路径模板 |
|---|---|---|---|
| 区域背景 | **28** 张 | 横 1600×900 / 竖 900×1600 | `region-{01..07}/{night\|day}/bg-{land\|port}.svg` |
| 角色五态 | **210** 张（21 单位） | 400×400 透明底 | `region-{01..07}/{night\|day}/{unitId}-{idle\|charge\|attack\|hit\|death}.svg` |
| 卡牌卡画 | **100** 张（50 张） | 360×242 | `cards/{night\|day}/{id}-{artKey}.svg` |
| 传说外溢层 | **10** 张（5 张传说 × 双风格） | 480×664（viewBox `-40 -40 480 664`） | `cards/{night\|day}/{id}-{artKey}-extra.svg`（111 / 121 / 131 / 141 / 151） |
| 遗物 | **60** 张（15 件） | 128×128 + 32×32，透明底 | `relics/{night\|day}/{id}-{128\|32}.svg` |
| **SVG 合计** | **408** 张 | 双风格同时存在 | `frontend/src/assets/wave4/` |

### 1.2 目录结构

```
frontend/src/assets/wave4/
├─ region-01/ … region-07/
│   ├─ night/  bg-land.svg  bg-port.svg  {unitId}-{state}.svg ×3
│   └─ day/    bg-land.svg  bg-port.svg  {unitId}-{state}.svg ×3
├─ cards/
│   ├─ night/  {102..151}-{artKey}.svg  + 5 张 -extra.svg
│   └─ day/    同上
├─ relics/
│   ├─ night/  {id}-128.svg  {id}-32.svg ×15
│   └─ day/    同上
├─ regions.json   ← 7 区元信息 + 背景索引 + 驻场单位
├─ units.json     ← 21 单位：造型 / 机制 / 五态描述 / 锚点 / 文件表
├─ cards.json     ← 50 张卡牌：费用 / 稀有度 / 类型 / 效果 / 双风格画面描述 / 文件表
├─ relics.json    ← 15 件遗物：轮廓 / 触发 / 知识联想 / 文件表
├─ manifest.json  ← 数量、路径模板、边界说明
├─ region-02.json ← 首轮兼容（区域 02 结构不变）
└─ card-111.json  ← 首轮兼容（卡牌 111 结构不变）
```

### 1.3 生成器（`docs/card-concept-d/src/`）

| 文件 | 职责 |
|---|---|
| `build.mjs` | 全量构建：写 408 张 SVG、7 份 JSON 与检视台 `data.js` |
| `w4lib.mjs` | 区域 / 角色共享工具：`actorSvgFrom`、`regionSvg`、`regionExtraDefs`、星野、括号、雾带、印章等 |
| `region01.mjs` / `region02.mjs` / `regions-a.mjs`（03–04）/ `regions-b.mjs`（05–07） | 七区背景双风格场景 |
| `actors.mjs` | 首轮 3 单位（根系园丁 / 牵线瓢虫 / 弱引用兰）与 `actorSvg` |
| `actors-boss.mjs` | 6 位新首领（`BOSSES`） |
| `actors-mini.mjs` | 12 只新小怪（`MINIONS`） |
| `cardlib.mjs` | 卡画 / 外溢层包装 `cardSvg` / `extraSvg`，`tagText` / `kNote` / `redThread` / `pinDot` / `finishCard` |
| `card111.mjs` | 首轮卡牌 111（卡画 + 外溢层） |
| `cards-a.mjs` | Java 102–110 + MySQL 112–121（19 张） |
| `cards-b.mjs` | Spring 122–131 + Redis 132–141（20 张） |
| `cards-c.mjs` | 星海通用 142–151（10 张，含 151 外溢层） |
| `relics.mjs` | 15 件遗物（`RELICS`、`relicSvg`） |

复用：`docs/card-concept-c/src/kit.mjs`（双风格画笔与调色板 `SCHOOLS`）、`docs/card-concept-c/src/art.mjs`（`makeDefs`、`bgLayer`）。卡面样式复用 `frontend/src/styles/wave3Cards.css`，未改动。

## 2. 两套风格如何并存

两套风格是**文件级并存**：同一母题、同一坐标，各出一份 SVG；接入时只换根类名与文件路径，不替换、不覆盖。

| 维度 | 星夜版 `night` | 白昼版 `day` |
|---|---|---|
| 根标识 | 文件名 `/night/…`；卡面根类 `.w3--night`；遗物 `data-style="night"` | `/day/…`；`.w3--day`；`data-style="day"` |
| 材质 | 深底半透填色 + 发光描边 + 径向光晕 + 星点 | 纸面平涂 + 墨线 + 彩铅排线 + 纸质投影 / 胶带 |
| 角色 SVG 类 | `class="w4-actor" data-id data-style="night" data-state` | 同左，`data-style="day"` |
| 区域背景 SVG 类 | `class="w4-region" data-region data-style data-aspect` | 同左（白昼场景带 `filter="url(#…-rough)"` 手绘抖动） |
| 卡画 | `class="w3-art" data-id data-style data-key` | 同左（白昼场景带 `w3-scene` 抖动滤镜） |
| 外溢层 | `class="w3-extra-svg" data-key data-style` | 同左 |
| 遗物 | `class="w4-relic" data-id data-style data-size`，深色底板 + 黄铜双描边 + 单点发光 | 同左，纸质底板 + 墨线 + 双色铅笔 + 阴影 |
| 切换方式 | 检视台顶部「双版并排 / 星夜版 / 白昼版」；运行时由接入方按状态切换资源 | — |

首轮已确立的色彩映射（`kit.mjs`）保持不变：Java 珊瑚赤焰 / MySQL 深蓝 / Spring 翡翠薄荷 / Redis 紫电 / 星海通用 琥珀金；星夜底为各系深色渐变，白昼底为各系纸色渐变。

## 3. 区域 02「回收温室」至七区背景（28 张）

| 编号 | 区域 | 英文副题 | 主题 | 主色系（调色板） | 驻场单位 |
|---|---|---|---|---|---|
| 01 | 括号峡谷 | BRACKET CANYON | 栈与配对 | Java | 3 |
| 02 | 回收温室 | REACHABILITY GREENHOUSE | 可达性与引用 | Spring | 3 |
| 03 | 红黑棋海 | RED-BLACK CHESS SEA | 平衡树 | 星海通用 | 3 |
| 04 | 版本盐湖 | VERSION SALT LAKE | 多版本读取 | MySQL | 3 |
| 05 | 注解钟楼 | ANNOTATION BELFRY | 生命周期与回调 | Spring | 3 |
| 06 | 过期雪原 | EXPIRED SNOWFIELD | TTL 与惰性清理 | Redis | 3 |
| 07 | 装订尽头 | BINDING END | 依赖与拓扑顺序 | 星海通用 | 3 |

每区母题（详见 `regions.json → regions[].night / day` 与检视台区域页）：

- **01 括号峡谷**：星夜为镜像月牙山崖，湖面倒映未闭合光弧，雾中露出下一对括号；白昼用橙色书签、铅笔括号与折起页角。
- **02 回收温室**：荧光根须从根星连起六只悬浮花盆，右上两只不可达花盆只与彼此相连而褪色；白昼为压花标本页，红线从「根」图钉牵往纸杯花盆。
- **03 红黑棋海**：朱红与玄黑棋岛浮在墨色海面，潮汐沿树枝爬升，虚线预告下一步旋转；白昼为棋谱纸、朱砂印与炭笔连线。
- **04 版本盐湖**：层叠水面映出三座不同年代的城堡，旧版本虚线、当前版本实线；白昼是三张半透明描图纸叠出的同一座钟楼（v1 / v2 / v3）。
- **05 注解钟楼**：翡翠悬钟 + 纵向升降梯 + 三枚注解气泡；白昼为铜铃、便签与手绘流程箭头组成的立体贺卡。
- **06 过期雪原**：极光下的冰封邮局，时刻刻在冰面，信封随风飘散；白昼是浅紫信封、日期戳与渐淡水彩雪花。
- **07 装订尽头**：七道银色书脊汇入空心天球；白昼由前六区纸材围成装订台，最后一页留白给玩家盖章。

## 4. 角色素材（21 单位 × 五态 × 双风格 = 210 张）

约定：400×400 透明底；五态顺序 `idle → charge → attack → hit → death`；`data-id / data-style / data-state`；命中锚点为 400×400 画布像素坐标（`muzzle` 出手或技能点，`hit` 受击中心），检视台「命中锚点」可叠加核对。每单位的造型、机制与五态文字说明见 `units.json → units[].look / mechanic / states`。

| id | 名称 | 区域 | 身份 | 主色系 | muzzle（x, y） | hit（x, y） |
|---|---|---|---|---|---|---|
| hermit | 千层寄居蟹 | 01 | 首领 | Java | 352, 286 | 200, 224 |
| luoying | 左括萤 | 01 | 小怪 | Java | 252, 268 | 202, 250 |
| youe | 右括蛾 | 01 | 小怪 | Java | 358, 282 | 200, 220 |
| gardener | 根系园丁 | 02 | 首领 | Spring | 377, 272 | 200, 250 |
| ladybug | 牵线瓢虫 | 02 | 小怪 | Spring | 352, 224 | 200, 252 |
| orchid | 弱引用兰 | 02 | 小怪 | Redis | 346, 282 | 200, 190 |
| queen | 旋枝棋后 | 03 | 首领 | 星海通用 | 358, 250 | 198, 200 |
| sparrow | 赤卒雀 | 03 | 小怪 | 星海通用 | 364, 272 | 198, 200 |
| turtle | 玄车龟 | 03 | 小怪 | 星海通用 | 72, 270 | 200, 280 |
| surveyor | 昨日测绘师 | 04 | 首领 | MySQL | 358, 228 | 198, 206 |
| cursorfish | 游标鱼 | 04 | 小怪 | MySQL | 326, 240 | 192, 214 |
| heron | 旧影鹭 | 04 | 小怪 | MySQL | 240, 246 | 198, 200 |
| bellkeeper | 三时司钟人 | 05 | 首领 | Spring | 326, 252 | 196, 190 |
| prebell | 前置铃 | 05 | 小怪 | Spring | 296, 220 | 196, 234 |
| postbell | 后置铃 | 05 | 小怪 | Spring | 316, 312 | 198, 250 |
| postmaster | 霜邮总长 | 06 | 首领 | Redis | 364, 268 | 198, 204 |
| renewmink | 续期貂 | 06 | 小怪 | Redis | 358, 276 | 196, 208 |
| lazyhare | 惰删雪兔 | 06 | 小怪 | Redis | 332, 282 | 198, 214 |
| binder | 空白装订师 | 07 | 首领 | 星海通用 | 358, 284 | 198, 196 |
| citespider | 引文蛛 | 07 | 小怪 | 星海通用 | 352, 190 | 198, 244 |
| pagekite | 孤页鸢 | 07 | 小怪 | 星海通用 | 358, 274 | 198, 212 |

各首领 / 小怪的机制底稿（例：千层寄居蟹三层括号壳、每层需一次命中拆开，蓄力态背后用金虚线画出第 4 层轮廓与数字；旋枝棋后蓄力态右举棋格；昨日测绘师蓄力态头顶浮出记录「2」的蓝珠；三时司钟人攻击态声纹化作可见波纹；霜邮总长蓄力态叼信飘雪；空白装订师蓄力态胸腔星核绽出金环）均可在 `units.json` 的 `states` 文本与五态缩略图中逐一核对。

## 5. 卡牌 102–151（50 张）

卡画 360×242，卡面 400×584 沿用 `wave3Cards.css` 的 `.w3` 体系：根类 `.w3.w3--{night|day}.w3--{java|mysql|spring|redis|common}`，稀有度 `.w3--r-common / .w3--r-rare / .w3--r-epic / .w3--legend`；卡画挂 `.w3__artclip`，传说外溢层挂 `.w3__extra`（不遮费用宝珠与牌名）。卡片完整字段（效果、设计思路、双风格画面描述、知识标签）见 `cards.json` 或检视台「查看详情」。

| 编号 | 卡名 | 费 | 稀有度 | 类型 | artKey | 外溢层 |
|---|---|---|---|---|---|---|
| 102 | 入栈 | 0 | 普通 | 技能 | push-stack | — |
| 103 | 出栈 | 1 | 普通 | 技能 | pop-stack | — |
| 104 | 短路求值 | 0 | 稀有 | 技能 | short-circuit | — |
| 105 | 深拷贝 | 2 | 史诗 | 技能 | deep-copy | — |
| 106 | 弱引用 | 0 | 普通 | 技能 | weak-ref | — |
| 107 | 迭代器 | 1 | 稀有 | 技能 | iterator | — |
| 108 | 异常抛出 | 1 | 稀有 | 技能 | throw-exception | — |
| 109 | 泛型边界 | 1 | 史诗 | 能力 | generic-bound | — |
| 110 | 尾递归 | 1 | 史诗 | 能力 | tail-recursion | — |
| 111 | 可达性分析 | 2 | 传说 | 技能 | reachability | 有 |
| 112 | 去重查询 | 0 | 普通 | 技能 | distinct | — |
| 113 | 降序排列 | 1 | 普通 | 技能 | order-desc | — |
| 114 | 条件筛选 | 1 | 普通 | 技能 | where-filter | — |
| 115 | 空值替代 | 0 | 稀有 | 技能 | coalesce | — |
| 116 | 临时视图 | 1 | 稀有 | 技能 | temp-view | — |
| 117 | 联合去重 | 1 | 稀有 | 技能 | union-distinct | — |
| 118 | 锁等待 | 1 | 史诗 | 技能 | lock-wait | — |
| 119 | 撤销日志 | 1 | 史诗 | 技能 | undo-log | — |
| 120 | 范围锁 | 2 | 史诗 | 技能 | range-lock | — |
| 121 | 事务提交 | 2 | 传说 | 技能 | commit | 有 |
| 122 | 候选组件 | 1 | 普通 | 能力 | candidate-bean | — |
| 123 | 首选装配 | 0 | 普通 | 技能 | primary-bean | — |
| 124 | 限定符 | 0 | 普通 | 技能 | qualifier | — |
| 125 | 懒初始化 | 1 | 稀有 | 能力 | lazy-init | — |
| 126 | 构造参数 | 1 | 稀有 | 能力 | constructor-args | — |
| 127 | 作用域结束 | 0 | 稀有 | 技能 | scope-end | — |
| 128 | 环绕通知 | 2 | 史诗 | 能力 | around-advice | — |
| 129 | 事件队列 | 1 | 史诗 | 能力 | event-queue | — |
| 130 | 销毁回调 | 1 | 史诗 | 能力 | destroy-callback | — |
| 131 | 容器重建 | 3 | 传说 | 技能 | context-rebuild | 有 |
| 132 | 剩余寿命 | 0 | 普通 | 技能 | ttl | — |
| 133 | 惰性过期 | 1 | 普通 | 技能 | lazy-expire | — |
| 134 | 集合交集 | 1 | 普通 | 技能 | sinter | — |
| 135 | 列表左推 | 0 | 稀有 | 技能 | lpush | — |
| 136 | 最近最少使用 | 1 | 稀有 | 技能 | lru | — |
| 137 | 低频淘汰 | 1 | 稀有 | 技能 | lfu | — |
| 138 | 延迟队列 | 1 | 史诗 | 技能 | delay-queue | — |
| 139 | 位图签到 | 1 | 史诗 | 能力 | bitmap | — |
| 140 | 原子交换 | 1 | 史诗 | 技能 | atom-swap | — |
| 141 | 时间轮 | 3 | 传说 | 技能 | time-wheel | 有 |
| 142 | 边注 | 0 | 普通 | 技能 | margin-note | — |
| 143 | 校对 | 1 | 普通 | 技能 | proofread | — |
| 144 | 抽样 | 1 | 普通 | 技能 | sample | — |
| 145 | 交换律 | 0 | 稀有 | 技能 | commutate | — |
| 146 | 断点续读 | 1 | 稀有 | 技能 | bookmark-resume | — |
| 147 | 最小代价 | 1 | 稀有 | 技能 | min-cost | — |
| 148 | 二分定位 | 1 | 史诗 | 技能 | binary-search | — |
| 149 | 滑动窗口 | 1 | 史诗 | 能力 | sliding-window | — |
| 150 | 状态快照 | 2 | 史诗 | 技能 | snapshot | — |
| 151 | 终章索引 | 3 | 传说 | 技能 | final-index | 有 |

分布：Java 10（102–111）· MySQL 10（112–121）· Spring 10（122–131）· Redis 10（132–141）· 星海通用 10（142–151）；稀有度 普通 15 / 稀有 15 / 史诗 15 / 传说 5；类型 技能 40 / 能力 10。

外溢层 5 张（传说）：111 可达性分析（红金根轨沿卡框外侧回环）、121 事务提交（签字页底部的墨迹回环与金印）、131 容器重建（温室零件沿金弧合拢）、141 时间轮（紫金时间轨与三枚任务签）、151 终章索引（四色书签航线汇入终章金印）。全部绕开左上费用珠与顶部牌名区。

## 6. 遗物 15 件（128×128 细画 + 32×32 简化轮廓 × 双风格 = 60 张）

约定：透明底；`class="w4-relic" data-id data-style data-size`，`viewBox="0 0 128 128"` 或 `"0 0 32 32"`；星夜底板 = 深炭圆角底板 + 黄铜双描边 + 四枚铆钉 + 单点光晕；白昼底板 = 纸质圆角卡片 + 墨线 + 虚线内框 + 双色胶带 + 投影。触发时只动一个部件，总时长约 0.45 秒；弱动效模式改用描边替代（见 `relics.json` note）。

| id | 名称 | 主色系 | 一眼可认的轮廓 | 触发动作 | 知识联想 |
|---|---|---|---|---|---|
| dawn-cup | 晨光杯 | 星海通用 | 杯口浮着半颗太阳 | 开战时，半颗太阳从杯口升起 | 像程序启动时注入初值 |
| pulse-keyboard | 脉冲键盘 | Java | 五枚高低错落的键帽 | 每出一张亮一格，第五格弹起后归零 | 取模：五格循环计数 |
| iso-pod | 隔离舱 | Spring | 两片透明蛋壳扣合 | 开战时，密封边缘紧扣 | 像独立作用域，内外互不可见 |
| memory-chip | 记忆芯片 | MySQL | 金手指上长出一片叶子 | 触发回复时，点亮一道存储轨迹 | 记忆即写入与读取 |
| debug-mirror | 调试镜 | Java | 圆镜内有一枚小叉 | 触发时，镜中的叉被擦掉，留下两条路径 | 擦除一个错误分支 |
| branch-core | 分支核心 | Spring | 三叉树枝包住骰形晶石 | 开局时分出一片纸叶飞向手牌 | 分支：同一处起点走向不同路径 |
| navi-compass | 导航仪 | MySQL | 有缺口的罗盘 | 回合开始时，指针归北 | 周期任务：每到整轮回到原点 |
| rubber-duck | 橡皮鸭 | 星海通用 | 鸭嘴夹一张便签 | 答错时，便签翻到背面 | 提醒复述错误原因，像小黄鸭调试法 |
| mini-db | 数据库 | MySQL | 三层圆筒抽屉 | 触发时，四枚蓝色索引片逐一入槽 | 索引与分层存储 |
| micro-hangar | 微型机库 | Spring | 火柴盒形折叠机库 | 开盖放出一个组件 | 像实例化：盖开时对象才出现 |
| light-blade | 光刃 | Java | 单斜面透明裁纸刀 | 命中时，刃口扫过一条加粗线 | 一击斩断：命中结算的瞬间 |
| reflect-mirror | 反射镜 | Redis | 一面六角折镜 | 护盾亮起时，折出第二圈细边 | 反射：把一份效果折回自身 |
| repair-bee | 维修蜂 | 星海通用 | 带扳手尾针的小蜜蜂 | 战后缝补裂口 | 像收尾清理：把残局补好 |
| fusion-furnace | 聚变炉 | Redis | 两个相向旋转的半圆 | 每轮合成一个能量点 | 聚变：两份燃料合成一份能量 |
| overclock-meter | 超频仪 | Redis | 多出一根秒针的表盘 | 快针提前一格，送出额外手牌 | 超频：把下一拍提前到现在 |

## 7. 风格拆解与映射表

| 母题层 | 星夜版做法 | 白昼版做法 |
|---|---|---|
| 底色 | 各系深色三段渐变 + 星点 + 星座连线 | 各系纸色三段渐变 + 点阵 + 彩铅排线 + 胶带 |
| 轮廓 | 发光描边（同色低透明度粗描边叠加） | 墨线（`ink`）+ 轻微抖动手绘滤镜 `-rough` |
| 填色 | 半透明（`fill-opacity` 0.26–0.6） | 不透明平涂 + `hatch` 斜排线 |
| 高光 / 体积 | 径向光晕渐变 `-h-{coral,blue,mint,lilac,gold,white,peach,accent}` + 单点 `spark` | 纸面白高光 + 投影 `ink op .13` + 铅笔虚线 |
| 标注 | `tagText` 深色小标签（金 / 浅字） | `kNote` 手写铅笔小注（KaiTi） |
| 红线母题 | 珊瑚发光线丝（外发光 + 高光芯） | 墨线压红铅笔 + 浅珊瑚提亮 |
| 遗物 | 深底黄铜边 + 单点发光 | 纸卡 + 墨线 + 双色铅笔 + 纸质阴影 |

## 8. 检视台与接入说明

- 直开：`docs/card-concept-d/index.html`（`file://` 可用，数据走 `data.js`，不 fetch）。本地服务：`python -m http.server 8137` → `http://127.0.0.1:8137/docs/card-concept-d/index.html`。
- 结构：顶部统计 + 风格工具（双版并排 / 星夜版 / 白昼版、命中锚点、剪影自检）+ 五个区块：`01 区域`（七区切换）、`02 角色`（按区域 / 身份筛选，五态切换与总览）、`03 卡牌`（按系别 / 稀有度筛选，详情浮层放大卡面并核对卡画、外溢层、效果、标签与路径）、`04 遗物`（双风格 128 + 32）、`05 清单`。
- URL 参数：`?view=night|day` · `?marks=1` · `?sil=1` · `?only=regions|actors|cards|relics|manifest` · `?region=01..07` · `?uregion=01..07` · `?urole=boss|minion` · `?school=java|mysql|spring|redis|common` · `?rarity=普通|稀有|史诗|传说` · `?card=111..151`（开详情浮层）· `?y=像素`。
- 接入约定：
  - 背景：按区域 / 风格取 `region-{01..07}/{night|day}/bg-{land|port}.svg`；横竖切换只换文件名，母题坐标一致。
  - 角色：`<img src="…/{unitId}-{state}.svg">` 或内联 SVG；锚点取 `units.json → units[].anchors`（0–400 画布坐标，按实际显示尺寸等比换算）。
  - 卡牌：卡面类名沿用 `.w3.w3--{night|day}.w3--{school}` + 稀有度类；卡画放 `.w3__artclip`，外溢层放 `.w3__extra`（无外溢层的卡不挂即可）。
  - 遗物：`<img src="…/relics/{night|day}/{id}-{128|32}.svg">`；弱动效模式下可用 `filter: drop-shadow(0 0 …)` 或改用 32px 轮廓，不依赖 SVG 内动画（本包 SVG 为静态，动效由接入层驱动）。
- 首轮兼容：`region-02.json`（`region` / `backgrounds` / `cast` / `units`）与 `card-111.json`（`card.art.{night,day}.{art,extra}`）结构保持，旧接线可继续使用。

## 9. 验收记录与局限

验收截图在 `docs/card-concept-d/shots/final/`（1440 宽桌面为主，窄屏为 500 宽无头视口）：

| 截图 | 内容 |
|---|---|
| `top.png` | 首屏：标题、统计（408 SVG）、工具栏与区域 01 首屏 |
| `regions-01.png` / `regions-06-night.png` | 区域页：七区切换（双版并排；星夜单版） |
| `actors-01.png` | 角色页：千层寄居蟹（含锚点）与左括萤开头 |
| `cards-top.png` / `cards-common.png` | 卡牌页：总览与星海通用 · 传说筛选 |
| `cards-redis-day.png` / `file-cards-spring.png` | 单版卡牌（Redis 白昼）与 `file://` 直开（Spring 史诗） |
| `modal-151.png` | 卡牌详情浮层：双版卡面 + 卡画 / 外溢层拆件 + 文案与标签 |
| `relics.png` | 遗物页：15 件双风格 128 + 32 |
| `manifest.png` | 清单与接入约定 |
| `mobile-cards.png` / `mobile-relics.png` / `mobile-actor.png` | 窄屏（500px）卡牌、遗物、白昼角色 |

校验结果：
- 全部 **408** 张 SVG 通过 `xml.etree.ElementTree` 严格 XML 解析（0 报错）。
- 检视台通过无头 Edge 渲染核对：卡牌页 50 张卡（100 个 `.w3` 节点）、角色页 21 个模块、遗物 15 项、区域 7 个标签；页面控制台无 JS 错误；`file://` 与 `http://` 两种打开方式均正常。

局限与边界：
1. 本包**只交付素材与清单**，不含游戏逻辑接线、数值平衡、答题题库接入；卡牌数值为策划稿初值，接入前需平衡测试。
2. 角色为静态五态 SVG，不含帧动画或骨骼；触发节奏与动效（如遗物约 0.45 秒单部件运动）由接入层实现。
3. 中文字形依赖系统字体栈（KaiTi / Georgia / serif 等），跨平台显示略有差异；如发行环境无楷体，可在接入层统一指定替代字体。
4. 32×32 遗物为独立简化轮廓（非 128 等比缩小），在 32px 下优先保证外轮廓可辨，细部有意省略。
5. 原有 `docs/card-concept-d/README.md` 与 `frontend/src/styles/wave3Cards.css` 等既有文件均未改动；重建素材只需执行 `node docs/card-concept-d/src/build.mjs`（会覆盖 `frontend/src/assets/wave4/` 与本目录 `data.js`）。
