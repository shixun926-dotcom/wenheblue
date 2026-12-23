# 星海拾忆 · 第二批首领与卡牌设计委托

供美术与玩法评审，以下内容尚未实装。沿用 [首领规格](boss-concept/boss-style-spec.md) 和 [卡面规格](card-concept-b/card-style-spec.md)。先交 05 与 40、41、42 的静帧，确认小尺寸轮廓后再铺开。编号是设计稿编号，不能直接作为运行时 ID，当前 40–79 用于强化牌。

## 05 铸锁双螯 · Java 并发

一只横向展开的星港机械蟹。左右螯各握半个相反方向的锁扣，腹部悬着一枚摆锤。主色为铁锈红、白瓷和炽金。左螯高、右螯低，避免左右完全对称。战斗提示为双锁交替点亮，玩家可用防御牌解除下一击的额外伤害。

- 待机时两螯轮流试探，蓄力时交叉卡死，攻击时摆锤撞开锁扣向左弹射。受击时铆钉弹起，阵亡时两条锁链逆向抽离，外壳裂成两半。
- 分层交付螯、锁链、摆锤、甲壳、关节火星。锁链与螯分别设旋转中心。

| 稿号与牌名 | 观星窗图案 | 费用与效果草案 | 出牌题与答案 |
|---|---|---|---|
| 40 互斥锁 | 两道弧线争夺一颗金星 | 1，护盾 8，本回合首次受击反击 4 | 同一监视器能被几个线程同时持有？一个 |
| 41 线程池 | 三条轨道穿过同一座船坞 | 2，攻击 12，抽 1 张 | 线程池主要复用什么？工作线程 |
| 42 解除死锁 | 四点闭环中一节断开 | 1，攻击 7，若已有护盾再加 5 | 统一加锁顺序能破坏哪个条件？循环等待 |

## 06 层岩巨龟 · MySQL 索引

巨龟背上托着三层阶梯状的蓝晶档案城，顶层只有一颗星，底层叶片横向串联。钴蓝、砂金、冰白。以厚重梯形和低重心区分现有的穹顶水母。战斗中每次积累数据可点亮一层，三层亮起后短暂破甲。

- 待机时叶片翻页，蓄力时逐层校准，攻击时最下层向左扫射。受击时单层错位，阵亡时城楼从顶向下折叠成一页薄片。
- 头、龟足、三层甲片、叶片链、根节点光源分别交付。

| 稿号与牌名 | 观星窗图案 | 费用与效果草案 | 出牌题与答案 |
|---|---|---|---|
| 43 覆盖索引 | 一束光停在第一层镜片 | 1，攻击 6，数据 +2 | 索引已包含查询所需字段时可省去什么？回表 |
| 44 范围扫描 | 叶片链连续亮起三点 | 2，攻击 10，每点数据 +2 | B+ 树哪层的链表便于范围遍历？叶子层 |
| 45 保存点 | 路径折回固定的金色锚点 | 1，护盾 7，保留 1 张手牌 | 事务中设置回滚位置的关键字是什么？SAVEPOINT |

## 07 万枝信使 · Spring 事件

一头由白釉金属与绿晶枝条组成的星鹿，角上嵌着三枚可拆卸的小铃。枝角形成非对称树冠，身体保持细长。孔雀绿、月白、琥珀。战斗中铃铛依次响应玩家的组件，第三声预告下一轮强攻。

- 待机时铃与枝梢错拍摆动，蓄力时光从胸口沿角分叉，攻击时三枚铃依次释放弧波。受击时枝条回弹，阵亡时鹿角化为随风上升的叶状星片。
- 鹿身、头、左右角、三铃、分叉光路、落叶分别交付。

| 稿号与牌名 | 观星窗图案 | 费用与效果草案 | 出牌题与答案 |
|---|---|---|---|
| 46 事件监听 | 两个接收环对准一颗星 | 1，组件 +1，已有组件则护盾 +3 | 声明事件监听方法常用哪个注解？@EventListener |
| 47 延迟加载 | 暗芽在光线接触时绽开 | 0，下回合组件 +1 | 哪个注解可指定延迟初始化？@Lazy |
| 48 作用域 | 一颗核心投出三层轮廓 | 2，攻击 9，每个组件 +4 | Spring 默认 Bean 作用域是什么？singleton |

## 08 暮色列车 · Redis 缓存

一列沿弯月轨道疾驰的幽紫星际列车。车头朝左，三节水晶车厢向右上方逐渐缩小，尾灯是一枚倒计时沙漏。紫罗兰、银白、玫红。战斗中车厢代表即将到期的临时护盾，按回合逐节熄灭。

- 待机时车轮转动，蓄力时沙漏倒置，攻击时车头冲出轨道留下残影。受击时车厢挤压，阵亡时车厢依次脱钩，车头驶入一个缩小的光点。
- 车头、车轮、三节车厢、沙漏上下层、月轨和尾焰分别交付。

| 稿号与牌名 | 观星窗图案 | 费用与效果草案 | 出牌题与答案 |
|---|---|---|---|
| 49 生存时间 | 沙漏内仅剩两颗星 | 0，抽 1 张，下回合护盾 +3 | TTL 返回的剩余时间单位是什么？秒 |
| 50 有序集合 | # 星海拾忆 · 第二批首领与卡牌设计规范（WAVE 2）

> 版本 v1.0 · 2026-12-19 · 对应委托 `docs/star-boss-wave-2.md`
> 上游规范：`docs/card-concept-b/card-style-spec.md`（v1.1，卡面）、`docs/boss-concept/boss-style-spec.md`（v1.0，首领）
> 本批为**设计原型**：全部产出位于 `docs/wave-2-concept/`，线上游戏代码（`frontend/src`）未改动。

---

## 1. 交付物索引

| 路径 | 内容 |
|---|---|
| `docs/wave-2-concept/boss/index.html` | 首领图鉴原型：4 首领 × 5 态、重播、剪影检视、100px 缩略对照、档案面板 |
| `docs/wave-2-concept/boss/boss-art.js` | 05–08 内联 SVG 生成器（400 × 400，`window.StarBossArt = { bosses, render(i) }`） |
| `docs/wave-2-concept/boss/boss.css` | 观测窗、档案面板、剪影模式、五态动效（全部 `@keyframes`）、`prefers-reduced-motion` |
| `docs/wave-2-concept/svg/boss-0x-*.svg` | 四位首领独立 SVG（待机构图，图层完整、透明底） |
| `docs/wave-2-concept/cards/index.html` | 卡牌检视台原型：单卡检视（强化 / 四种宽度切换）、154px 手牌列、12 张全览 |
| `docs/wave-2-concept/cards/card-art.js` | 40–51 观星窗生成器（360 × 242，`window.W2Cards = { schools, cards, renderArt(i) }`） |
| `docs/wave-2-concept/cards/gallery.js` | 卡面装配：与 `StarCard.vue` 同构 DOM，直接套用 `frontend/src/styles/starCard.css` |
| `docs/wave-2-concept/cards/cards.css` | 原型页样式（不参与卡面本身） |
| `docs/wave-2-concept/shots/` | 静帧：`card-40…51.png`、`card-40/41/42-plus.png`、`boss-0x-{idle,charge,attack,hit,death}.png`（透明底 800×800）、`bosses-overview.png`、`states-overview.png`、`cards-overview.png`、`cards-hand-154.png` |

本地预览：在 `frontend/` 下执行 `node .tmp/w2/final.mjs` 可重出全部静帧与图板；浏览器直接打开两个 `index.html` 即可交互。

---

## 2. 首领（05–08）

### 2.1 总则（沿用首批，新增约束）

- 400 × 400、透明底、纯内联 SVG、**面向左**、`viewBox="0 0 400 400"`，中心 (200,200)。
- 继承首批语法：星铁骨架 / 搪瓷装甲 / 黄铜机械 / 白热或冷光核心；`halo()` 星盘刻度环在底层；`g.figure > (g.actor 主体 + g.burst 阵亡闪光)`。
- 四者采用**互不重合的轮廓母题与重心**：05 横向钳形（沿「左上—右下」对角线）、06 低重心梯形（唯一的山丘形）、07 上重下轻树冠（唯一的鹿形）、08 左下重右上轻斜线（唯一的线形）。
- 状态机：容器 `.boss[data-state="idle|charge|attack|hit|death"]` 驱动 CSS；切换状态须先把 `data-state` 置回 `idle` 并强制重排，再赋目标态（`setState()` 已封装）。
- **终态可读原则**：蓄力态、攻击态、受击态（静止帧）的最后一帧必须保留可读姿态，不回到空态；这样回合结算停顿、截图与评测都能看到「出招后的样子」。阵亡态总时长 ≤ 2.4 s。
- **动画落点规则（本批踩坑）**：带 `transform="translate(...)"` 的 SVG 元素若同时被 CSS `animation` 写入 `transform`，属性平移会被覆盖。必须写成外层 `<g transform="translate(…)">` 只负责定位、内层 `<g class="…">` 只负责动画（本批 `.lamp`、`.loco-flare` 均如此封装）。
- 剪影模式：`.silhouette .boss-svg *{fill/opacity 强制单色}` 并 `display:none` 隐藏 `.halo/.burst/…` 全部发光、粒子、窗格、铆钉层；每个新增的特效类都要登记进隐藏清单。
- `prefers-reduced-motion: reduce`：全部动画压缩为 0.001s 单次呈现终态。

### 2.2 档案与动作表

| 编号 | 名称 / 主题 | 轮廓与主色 | 分层（DOM 顺序） | 待机 / 蓄力 | 攻击（终态保持） | 阵亡（≤ 2.4 s） |
|---|---|---|---|---|---|---|
| 05 | 铸锁双螯 · Java 并发 | 横向星港机械蟹：左螯高位、右螯低位各握半个反向锁扣，腹前炽金摆锤，右侧三步足外撑；铁锈红 / 白瓷 / 炽金 | 步足 → 锁链 → 腹甲 + 顶甲（铆钉、炉眼）→ 双螯（pincer）→ 摆锤 → 上下锁扣 → 关节火星 → 特效（咬合弧光）→ 爆点 | 两螯轮流试探（−2.5°↔4.5° 反相）、摆锤轻晃、锁扣半悬、炉眼呼吸 | 0.72s 双螯 ±40° 交叉卡死、锁扣在 (78,204) 合成整环、摆锤后拉 44°；1.05s 摆锤 −66° 撞开、锁扣崩飞淡出、3 道金弧向左扩散 | 锁链右抽 52px 消失 → 7 铆钉弹飞 → 顶甲 −11° / 腹甲 +8° 错开压暗 → 双螯下垂、摆锤坠落 → (218,228) 16 芒爆点（延迟 1.05s，总 2.05s） |
| 06 | 层岩巨龟 · MySQL 索引 | 低重心梯形巨龟：穹壳驮三层蓝晶阶梯档案城（底 168 / 中 116 / 顶 72px），顶层孤星，底层 6 叶叶链；钴蓝 / 砂金 / 冰白 | 远足 + 近足 + 尾 → 穹壳（裂纹、铆钉）→ 头 → 三层 `tier--1..3`（窗格、反光）→ 叶链 → 顶层 `city-star` → 特效（3 道扫射光束 + 炮口闪光）→ 爆点 | 层板呼吸（−1.6px 错峰）、叶片依次翻面（scaleX→.22）、孤星脉动、头部轻点 | 0.62s 三层依次上浮校准（错峰 .17s）、窗格逐间点亮、孤星 1.22×、头下压 3.4°；1.05s 最下层向左扫出 3 道光束（x=148 向左展开，错峰 .07s）+ 炮口闪光、躯干后坐 8px | 壳面裂纹亮起 → 孤星坠入城体（y+62、缩至 .15）→ 城楼自顶向下折叠（tier3 .05s → tier2 .30s → tier1 压成一页 .52s，scaleY→.04 淡出）→ 叶链淡出 → 四足沉没 → (228,204) 16 芒爆点（延迟 1.38s，总 2.38s） |
| 07 | 万枝信使 · Spring 事件 | 白釉金属细长星鹿 + 绿晶非对称树冠鹿角（10 段枝条），嵌 3 枚可拆琥珀小铃，胸口琥珀核心；孔雀绿 / 月白 / 琥珀 | 四足 → 鹿身（尾叶、颈、头）→ 鹿角 → 9 枚晶叶 → 三铃 → 4 条发光叶脉 → 胸口核心 → 特效（铃波弧环）→ 爆点 | 头部倾动、三铃错拍摆动、晶叶轻摆、核心脉动 | 0.72s 核心胀至 1.4× 回落 1.3×、叶脉 `stroke-dashoffset` 280→0 描亮（错峰 .12s）、三铃抬起 16°；1.05s 鹿身前探 15px、三铃依次各放 2 道弧波（4× / 2.8×，错峰 .16s，左移 44px 消散）、头部回勾 | 晶叶脱离枝梢上飞（错峰 50ms，位移 18–56px / −38 至 −72px，旋转并缩至 .62）→ 鹿角淡出 → 三铃下沉 30px → 鹿身褪至 0.08 空壳 → 叶脉与核心熄灭 → 四足沉没 → (188,116) 16 芒爆点（延迟 1.38s，总 2.38s） |
| 08 | 暮色列车 · Redis 缓存 | 弯月轨道上的幽紫星际列车：车头朝左（x 36–146），三节水晶车厢向右上渐小（−8° / −22° / −32°），尾端沙漏尾灯；紫罗兰 / 银白 / 玫红 | 轨道 → 沙漏尾灯 → 耦合器 → 三节车厢 → 车头（含两轮、车灯、烟团）→ 特效（速度线、光锥、车灯 8 芒、光点）→ 爆点 | 车轮转动（1.6s / 小轮 1.05s）、烟团上腾、沙漏 ±6° 晃动、流沙循环、车灯呼吸、车窗逐格呼吸 | 0.82s 沙漏翻转 180°（过冲 196°）、车窗自尾向头逐格熄灭（错峰 .075s）、车头后拉；1.05s 车头左冲 17px 后保持前倾 −11px、留两道残影、车灯 8 芒闪光 + 锥形光束、4 条速度线拖出、车灯放大 | 耦合器先断 → 三节车厢按尾→头错峰 .16s 脱钩（0.9s 内右下坠落 38px、转 22°）→ 沙漏跌落旋转 64° → 车头自 .50s 起向车灯 (36,304) 收缩（scale→.03）驶入光点 → 光点 .85s 胀至 1.7× 后坍缩 → (46,303) 14 芒爆点（延迟 1.38s，总 2.38s）；月轨淡至 .1 |

### 2.3 剪影锚点（100px 判读）

- 05：两个错位 C 形钳口 + 右侧三条斜撑足 → 横向双钳剪影。
- 06：穹壳上叠三层阶梯 + 四根短柱足 + 左探头 → 梯形山丘剪影，重心比 02 钟形水母低约 110px。
- 07：细腿 + 上扬长颈 + 非对称树冠枝角（冠幅约 190px）→ 唯一上重下轻的鹿形。
- 08：左下重、右上轻的对角线车列 + 弯轨 → 唯一线形，仍可数出四节车与尾端沙漏。

剪影对照可在 `boss/index.html` 底部「剪影对照」与「剪影检视」按钮中查看；`boss-0x-idle.png` 为透明底 800 × 800。

---

## 3. 卡牌（40–51）

### 3.1 编号与运行时

- 40–51 为**设计稿编号**（延续既有 40 张 0–39 之后的展示序号）。线上 `stats[40..79]` 已被强化牌占用，接入前须统一改号（建议运行时 ID 从 80 起，或改为字符串 ID），不可直接占用 40–79。
- 出牌题为**选题样例**，进题库前须核对笔记来源，排除软件工程 / 计算机网络 / 区块链方向。
- 机制标记「待评估」：反击（40）、保留手牌（45）、跨回合触发（47、49）、跨回合 / 使用成长（51）。这些进入战斗规则层前需单独评审；44、48、50 的缩放公式须与现有 `scale` 实现（每点 +3 / 每张 +3 / 每个 +4）对齐或扩展。

### 3.2 卡表

| 稿号 | 名称 | 系别 | 费 | 类型 | 主数值 | 效果句 | 公式注脚（仅 scale>0） | 出牌题 → 答案 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 40 | 互斥锁 | Java | 1 | 技能 | 护盾 8 | 本回合首次受击反击 4 | — | 同一监视器能被几个线程同时持有？→ **一个** | 反击 · 待评估 |
| 41 | 线程池 | Java | 2 | 攻击 | 攻击 12 | 抽 1 张牌 | — | 线程池主要复用什么？→ **工作线程** | — |
| 42 | 解除死锁 | Java | 1 | 攻击 | 攻击 7 | 若已有护盾，伤害再 +5 | — | 统一加锁顺序能破坏哪个条件？→ **循环等待** | — |
| 43 | 覆盖索引 | MySQL | 1 | 攻击 | 攻击 6 | 数据 +2 | — | 使用覆盖索引可省去什么？→ **回表** | — |
| 44 | 范围扫描 | MySQL | 2 | 攻击 | 攻击 10 | 每点数据伤害 +2 | 伤害 = 10 + 2 × 当前数据 | B+ 树哪一层用链表便于范围遍历？→ **叶子层** | — |
| 45 | 保存点 | MySQL | 1 | 技能 | 护盾 7 | 保留 1 张手牌 | — | 回滚到保存点用哪个关键字？→ **SAVEPOINT** | 保留手牌 · 待评估 |
| 46 | 事件监听 | Spring | 1 | 技能 | 组件 +1 | 若已有组件，护盾 +3 | — | 监听事件用哪个注解？→ **@EventListener** | — |
| 47 | 延迟加载 | Spring | 0 | 技能 | 组件 +1 | 下回合生效 | — | 延迟初始化用哪个注解？→ **@Lazy** | 跨回合触发 · 待评估 |
| 48 | 作用域 | Spring | 2 | 攻击 | 攻击 9 | 每个组件伤害 +4 | 伤害 = 9 + 4 × 当前组件数 | Spring Bean 默认作用域是？→ **singleton** | — |
| 49 | 生存时间 | Redis | 0 | 技能 | 抽牌 1 | 下回合护盾 +3 | — | TTL 的时间单位是？→ **秒** | 跨回合触发 · 待评估 |
| 50 | 有序集合 | Redis | 1 | 攻击 | 攻击 5 | 本回合每张已出牌 +2 伤害 | 伤害 = 5 + 2 × 本回合已出牌数 | ZSET 按什么排序？→ **分数 score** | — |
| 51 | 原子递增 | Redis | 1 | 攻击 | 攻击 6 | 本场每用一次，攻击 +2 | — | 原子加一命令是？→ **INCR** | 跨回合成长 · 待评估 |

### 3.3 观星窗母题（每张一套独立星座图，互不复用）

| 稿号 | 母题 | 构图要点 |
|---|---|---|
| 40 | 两道锁弧争夺一颗金星 | 左右各一道 C 形大弧自侧下方合围，基部不相接，钳口回勾到中央金星（r25，带金色光晕） |
| 41 | 三条轨道穿过同一座船坞 | 左三轨汇入六边形船坞闸门，门内三条泊位横线，右三轨分头驶出 |
| 42 | 四点闭环中一节断开 | 菱形四节点（r8.4）连成闭环，左上那条边只剩两截残端，断口悬一枚小金星 |
| 43 | 光束停在第一层镜片 | 三层渐暗的椭圆镜片（下层为未照亮的「回表」暗盘），左上三道光束收束到最上层大镜片，中心反光十字 |
| 44 | 叶片链连续亮起三点 | 起伏叶脉串起七枚叶节点，中间三枚放大为金色菱形（r11）并带光晕，两侧扫描括号 + 横向扫描光带 |
| 45 | 路径折回金色锚点 | 来路为虚线，绕过右上顶点后变实线折回左侧金色锚点（r22 金环 + r31 虚线环 + 金星） |
| 46 | 两只接收环对准一颗星 | 左下 / 右下两只倾斜同心环各带支架，两条虚线瞄准线指向中央金星，星两侧有接收弧 |
| 47 | 暗芽在光线触及处绽开 | 主芽两瓣半开（暗色内芯 + 金星在触及点），右上三道光束；左下另有一枚未受光的暗芽作对照 |
| 48 | 一颗核心投出三层轮廓 | 同心圆 r28 / r48 / r68（由内到外渐淡渐虚），竖向三节点标注层级，左上一条投射光 |
| 49 | 沙漏内仅剩两颗星 | 上下框 + 内收立柱 + 双锥玻璃，上室 (162,96) 与下室 (198,166) 各一颗金星，细颈沙线与底部残沙 |
| 50 | 五颗星沿坡道由低到高 | 上扬坡道 + 刻度线 + 排序箭头，五颗金星自左下 (86,186) 到右上 (280,96) 依次增大，每颗星下带刻度 |
| 51 | 阶梯末端跳出一颗亮星 | 四级阶梯 + 四级节拍点；末端一颗 r27 金星，右上 45° 叠一枚八芒星，起跳弧线为虚线 |

### 3.4 渲染语法（与 `card-style-spec.md` v1.1 一致的部分不再赘述）

- `viewBox="0 0 360 242"`、`preserveAspectRatio="xMidYMid slice"`；所有渐变 / 滤镜 / 星点符号 id 以 `sc` + 稿号 为基（如 `sc40`），卡面装配时按 `uid` 替换，保证同页多卡不冲突。
- 图层顺序（自下而上）：夜空 → 星云（blur15）→ 主天体（四型按 `i % 4` 轮换）→ 27 星点 → 5 枚四芒闪烁 → 系别纹章水印（scale 8）→ 星盘底座 → focus 光晕 → 母题线稿（`url(#ed)`、linecap round）→ **母题实心层 `extra`**（金星 / 金菱形 / 光带，带 `gb` 辉光）→ 细环 → 节点与叶片 → 8 光尘 → `.plus-aura` 强化星辉 → 底部 46px 渐隐。
- `extra` 是本批为「金星 / 亮片」新增的可选实心层；节点仍为径向渐变圆，叶片仍是四芒符号。
- 四系 PAL 与既有 40 张牌共用（Java 靛蓝 + 珊瑚暖光、MySQL 深蓝 + 星青、Spring 墨绿 + 翠绿、Redis 暗紫 + 幽紫），仅每系新增 `gold` 色值供 `extra` 用。

### 3.5 卡面装配（程序生成）

- `gallery.js` 输出的 DOM 与 `StarCard.vue` 模板同构（`.star-card > .star-card__stage > .tilt-wrap > .card`，内含 `.inner / .card__inlay / .finial / .orb / .title / .art / .type / .desc / .seal / .school / .card__grain / .sheen`），因此直接加载 `frontend/src/styles/starCard.css` 即可获得完整母版外观。
- 主数值行：`攻击 → 护盾 → 技能时保留对应主值（能量 / 抽牌 / 数据 / 组件）`；效果句中的数值以金色 `.fx__v` 高亮；`note` 仅在带公式的牌（44、48、50）生成。
- 类型牌匾按 `攻击 / 技能`；技能牌在观星窗左下角挂系别 `skill-seal`。
- 强化态：`.card[data-plus="true"]` 显示金色「+」、卡画 `brightness(1.1) saturate(1.08)` 并显现 `.plus-aura`；本次原型强化增量取 `攻击 +4 / 护盾 +3 / 组件 +1 / 抽牌 +1`（仅作展示演示，最终以战斗数值表为准）。
- 紧凑模式 `.card--compact`（宽度 ≤ 260px）自动启用：隐藏卡顶星芒饰件与公式注脚，数值放大，效果句 22px。实际检视宽度：400 母版 / 300 图鉴 / 220 紧凑 / 154 手牌。

### 3.6 可读性验证

- 400 / 300：标题 25px、主数值 46px、效果 16px，全部完整显示；44、48、50 的注脚 11px 在 300px 下完整可读。
- 220 紧凑：注脚隐藏，主数值 42px，效果 22px，单行不折行不溢出。
- 154 手牌：卡名、费用、主数值、效果句均可辨（效果句约 8.5px，仅在悬停放大 / 详情中精读）；12 张在 `cards-hand-154.png` 中逐张核对无缺字、无截断。
- 截图与交互自检：1440 与 390 视口 `scrollWidth === clientWidth`；页签 / 五态切换 / 重播 / 剪影检视 / 剪影卡点选、强化开关 / 宽度切换 / 卡片点选 / 键盘 ← → 均无控制台错误。

---

## 4. 接入前的待办

1. 运行时代号：40–51 改号并落表（`stats`、`names`、`effect`、`describe`、`SCALE_TEXT`、`cards` 等），`game` 数据与强化牌 ID 段 40–79 不冲突。
2. 首领：`StarBossArt` 移植为 `frontend/src/lib/starBossArt.ts`（或等价模块），`boss.css` 并入 `starBoss.css`，`StarCards.vue` 中的 `StarPortrait` 换上五态版本；`enemies` 列表新增 05–08 名称（铸锁双螯 / 层岩巨龟 / 万枝信使 / 暮色列车）。
3. 机制评审：反击、保留手牌、跨回合触发、使用成长四类效果的定义与结算顺序。
4. 题库：12 道出牌题逐条核对笔记来源、排除软工 / 计网 / 区块链；`@EventListener`、`@Lazy`、`singleton`、`INCR`、`SAVEPOINT` 等答案的拼写与大小写需与题库标准一致。
5. 数值平衡：12 张牌费用 / 数值仅为稿面值，需与现有 40 张及强化牌一并跑数值模拟。<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>星海拾忆 · 第二批首领美术设计方案</title>
<link rel="stylesheet" href="boss.css">
</head>
<body>
<main class="page">
  <header class="top">
    <div>
      <p class="eyebrow"><i></i>STAR MEMORY · BOSS ATLAS · WAVE 2</p>
      <h1>星海领主 · <em>第二批首领美术方案</em></h1>
      <p class="lede">四位新首领，四套互不重合的轮廓、配色与攻击叙事：<b>钳形机械蟹</b>、<b>梯形档案龟</b>、<b>树冠星鹿</b>、<b>斜线月轨列车</b>。沿用首批的 400 × 400 观测窗与「星铁骨架、搪瓷装甲、黄铜机械、白热/冷光核心」语法，并延续 <b>boss-style-spec.md</b> 的图层与状态机约定。可切换首领，逐一预览 <b>待机 / 蓄力 / 攻击 / 受击 / 阵亡</b> 五种状态。</p>
    </div>
    <div class="top__meta">
      <b>04 BOSSES · WAVE 2 · 400 × 400 SVG</b>
      05–08 / 08 · v1.0 / 2026-12-19<br>
      纯内联矢量 · 无位图 · 可切片接入
    </div>
  </header>

  <div class="tabs" role="tablist" aria-label="选择首领" id="tabs"></div>

  <div class="atlas" id="atlas">
    <section class="stage" aria-label="首领观测窗">
      <div class="viewer" id="viewer">
        <div class="viewer__grid" aria-hidden="true"></div>
        <div class="viewer__no" id="vNo">05</div>
        <div class="viewer__tag">OBSERVATION DECK<b id="vRegion">星港船坞</b></div>
        <div class="viewer__state" aria-live="polite"><i></i><span id="vStateText">待机 · IDLE</span></div>
        <div class="viewer__boss">
          <div class="boss b-0" id="bossHost" data-state="idle" role="img" aria-label=""></div>
        </div>
        <div class="viewer__coord" id="vCoord">NODE 05 / 08<br>400 × 400 · VECTOR SVG</div>
      </div>
      <div class="controls" role="group" aria-label="状态预览">
        <div class="states" id="states"></div>
        <button class="ghost-btn" id="replay" type="button" title="重新播放当前状态动效">↻ 重播</button>
        <button class="ghost-btn" id="silBtn" type="button" aria-pressed="false" title="切换单色剪影，检查外轮廓辨识度">◇ 剪影检视</button>
      </div>
    </section>
    <section class="dossier" id="dossier" aria-live="polite"></section>
  </div>

  <section class="sheet" aria-label="四首领剪影对照">
    <div class="sheet__head">
      <h2>剪影对照 · 100px 辨识度检视</h2>
      <span>SILHOUETTE CHECK / 4 SHAPES</span>
    </div>
    <div class="sil-grid" id="silGrid"></div>
    <p class="footnote">缩到 100 像素时只靠外轮廓判断敌情：横向双钳的机械蟹、低重心的梯形巨龟、上重下轻的树冠星鹿、左下至右上的斜线列车——四者重心位置与主方向各不相同。刻字、窗格、发光与粒子全部可以舍弃，不承担识别任务。点击任意剪影可切换首领。</p>
  </section>
</main>

<script src="boss-art.js"></script>
<script>
(function(){
  'use strict';
  var art = window.StarBossArt;
  var bosses = art.bosses;

  var STATE_LABEL = { idle:'待机 · IDLE', charge:'蓄力 · CHARGE', attack:'攻击 · ATTACK', hit:'受击 · HIT', death:'阵亡 · DEATH' };
  var STATES = [['idle','待机'],['charge','蓄力'],['attack','攻击'],['hit','受击'],['death','阵亡']];

  var DATA = [
    {
      lede: '星港船坞的第一道闸门。它把「互斥」铸进两只螯钳：每一只只握着半个锁扣，只有同时咬合，锁才算成立。',
      look: '横向展开的星港机械蟹，面向左侧。装甲甲壳宽约 <em>178px</em>、高约 <em>142px</em>（铁锈红顶甲 + 白瓷腹甲 + 7 颗铆钉），左螯以高位探出、右螯以低位候命，双螯各持一枚相反方向的半环锁扣；右侧三条步足向右下撑开剪影，腹前悬一枚 r18 炽金摆锤。',
      core: '真正的「核心」是两枚半环锁扣：待机时各自悬在螯口（半径 19px 的金色半环），蓄力时沿轨道收拢，在 <i>(78, 204)</i> 咬合成一枚完整的锁环；甲壳左前侧的两枚炉眼（r8.6 / r7.6）同步收束。',
      attack: '蓄力 <i>0.72s</i>：双螯反相旋转 <em>±40°</em> 在身前交叉卡死，两枚半锁收拢到 (78,204) 合成整环，摆锤后拉 44°。攻击 <i>1.05s</i>：摆锤左甩 <em>−66°</em> 撞开锁扣，双螯弹开 +12° / −10°，锁扣崩飞并淡出，3 道金弧冲击波自锁环处向左扩散（半径 30 / 48 / 68，错峰 0.08s）。',
      death: '两条锁链先向右抽回 52px 消失；7 颗铆钉依次弹飞；顶甲与腹甲分别向 <em>−11° / +8°</em> 错开并压暗；双螯失力下垂（−44° / −36°）、摆锤坠落、三条步足沉没，最后在 (218,228) 炸出 <em>16 道光芒</em>（1.05s）。',
      palette: [['铁锈红','#b9532f'],['余烬橙','#e58257'],['白瓷','#f3e6d0'],['炽金','#f3b964'],['深釉褐','#2b0f0a']],
      note: '轮廓锚点：左上高螯与左下低螯形成两条错位的「C」形钳口，右侧三条步足外撑；整体沿「左上—右下」对角线展开，没有任何对称中轴或拱顶。'
    },
    {
      lede: '它把一整座档案城驮在背上：三层阶梯各存一代索引，顶层只供一颗星，底层用叶片把每条记录横向串起。',
      look: '低重心梯形巨龟，面向左侧。钴蓝穹壳宽约 <em>242px</em>、高约 <em>132px</em>，四足短粗如桥墩，头部探出左缘至 x≈36；壳顶托起三层蓝晶阶梯城（底宽 168 / 中宽 116 / 顶宽 72px，层高 28–30px），每层带冰白顶面与砂金窗格，底层正面横贯一条 <em>6 枚叶片</em>的叶链。',
      core: '顶层孤星：一枚 r15 的四芒金星悬在三级梯台之上，外环 r18 虚线环与 30px 半径的冷青光晕。底层叶链的 6 枚叶片是索引叶节点，待机时逐片翻面（scaleX 1 → .22）。',
      attack: '蓄力 <i>0.62s</i>：三层依次上浮校准（每层错峰 0.17s）、窗格逐间点亮，孤星升至 <em>1.22×</em>，头部下压 3.4°。攻击 <i>1.05s</i>：最下层向左扫出 <em>3 道水平扫描光束</em>（宽 7 / 6 / 5px，自 x=148 向左展开），炮口闪光，躯干后坐 8px。',
      death: '壳面裂纹先亮起；顶层孤星坠入城体（y +62px、缩至 0.15）；三层城楼自上而下折叠（tier3 → tier2 → tier1，各错 0.25s），最底层压成一页 scaleY 0.04 的薄片后淡出；四足沉没、头部低垂，在 (228,204) 爆出 <em>16 道冰蓝 / 砂金光芒</em>（1.38s，全程 2.38s 收束）。',
      palette: [['钴蓝','#2351b4'],['冰蓝','#63a0f8'],['冰白','#f6fbff'],['砂金','#ecc079'],['深空蓝','#0c1c4e']],
      note: '轮廓锚点：低矮穹壳 + 背部阶梯金字塔 + 四根短柱足，构成唯一的「梯形山丘」剪影；相比 02 深渊守卫的钟形水母，整体重心下移约 110px。'
    },
    {
      lede: '它是事件的信使：身躯是白釉金属，鹿角是会生长的绿晶枝条。三枚琥珀小铃挂在枝头，每响一声，就有一个组件被唤醒。',
      look: '细长星鹿，面向左侧。躯干约 96×96px，颈部上扬 70px，四足修长并有一只前蹄抬起；头部嵌冰白吻甲与琥珀瞳孔。非对称树冠鹿角由 <em>10 段绿晶枝条</em>组成（主枝 7px、细枝 3.4px），最高枝梢至 y≈24、最右至 x≈268，冠幅约 190×92px；9 枚晶叶与 3 枚琥珀小铃点缀枝头。',
      core: '胸口琥珀晶核（r8，外环 r13）与 <em>4 条发光叶脉</em>：自胸口沿颈、角主枝分叉至枝梢；蓄力时光沿叶脉描线（stroke-dashoffset 280 → 0，错峰 0.12s），把「事件从组件向外广播」画成看得见的路径。',
      attack: '蓄力 <i>0.72s</i>：胸口核心胀至 <em>1.4×</em> 后回落 1.3×，叶脉点亮，三铃依次抬起 16°。攻击 <i>1.05s</i>：鹿身前探 15px，三枚铃各释放 2 道弧波（每铃错峰 0.16s，半径倍率 4× 与 2.8×，向左漂移 44px 后消散）。',
      death: '鹿身褪成 0.08 的空壳；鹿角与叶脉淡出；<em>9 枚晶叶</em>脱离枝梢向上飞升（每枚错峰 50ms，位移 18–56px / −38 至 −72px，边旋转边缩至 0.62 后消散）；三铃下沉 30px；在 (188,116) 爆出 <em>16 道翠绿 / 琥珀光芒</em>（1.38s，全程 2.38s 收束）。',
      palette: [['孔雀绿','#0e6f5e'],['翠晶绿','#4fe0b4'],['月白','#f6fffa'],['琥珀','#ffbd5c'],['墨绿','#06231f']],
      note: '轮廓锚点：细腿 + 长颈 + 高耸的非对称树冠角，是四首领中唯一「上重下轻」的鹿形剪影；角冠横向约 190px，与蟹的横钳、龟的梯形、列车的斜线都不重合。'
    },
    {
      lede: '暮色月台上永远有一班末班车。它运送的是「即将过期」的东西：三节水晶车厢各装一段倒计时，尾灯是一枚沙漏。',
      look: '沿弯月轨道疾驰的幽紫列车，车头朝左。车头位于左下 (36–146, 264–354)，含烟囱、汽包、驾驶室与两只车轮（r16 / r11）；<em>三节水晶车厢</em>向右上沿轨依次缩小（72×44 / 62×38 / 52×32px，倾角 −8° / −22° / −32°），各带玫红灯窗与转向架；尾端悬一枚 24×34px 沙漏尾灯。月轨自 (4,356) 弯至 (398,140)，由主轨、虚线下轨与 10 枚轨钉组成。',
      core: '尾灯沙漏：上下银白框架 + 玫红玻璃腔，待机时轻晃 ±6°、流沙循环下落；蓄力时整个沙漏<em>翻转 180°</em>（过冲 196° 回弹），车厢灯窗自尾向头逐节点熄灭（每窗错峰 0.075s），车头后拉蓄势。',
      attack: '蓄力 <i>0.82s</i> → 攻击 <i>1.05s</i>：车头向左冲出 <em>17px</em> 后回弹并保持前倾（终态 −11px），身后留下两道半透明残影，车灯前展开 <em>8 芒闪光</em>与锥形光束，4 条玫红 / 银白 / 紫速度线向后拖出；终态保持，便于截帧与回合结算停顿。',
      death: '耦合器先断；三节车厢按尾 → 头错峰 0.16s 脱钩，0.9s 内向右下坠落 38px 并旋转 22° 消失；尾端沙漏跌落旋转 64°；车头自 0.50s 起朝车灯处 <i>(36, 304)</i> 收缩（scale 1 → 0.03）驶入光点；光点 0.85s 胀至 1.7× 后坍缩，在 (46,303) 爆出 <em>14 道玫红 / 银白光芒</em>（1.38s）；月轨淡至 0.1。全程 2.38s。',
      palette: [['紫罗兰','#5b36bf'],['幽紫','#9a70ff'],['银白','#eef1ff'],['玫红','#ff9cc4'],['深靛','#1a1046']],
      note: '轮廓锚点：左下重、右上轻的对角线列车 + 弯月轨道，是四首领中唯一的「线形」剪影；缩到 100px 仍能数出四节车厢与尾端沙漏。'
    }
  ];

  var tabsEl = document.getElementById('tabs');
  var statesEl = document.getElementById('states');
  var host = document.getElementById('bossHost');
  var viewer = document.getElementById('viewer');
  var dossier = document.getElementById('dossier');
  var silGrid = document.getElementById('silGrid');
  var silBtn = document.getElementById('silBtn');
  var vNo = document.getElementById('vNo');
  var vRegion = document.getElementById('vRegion');
  var vStateText = document.getElementById('vStateText');
  var vCoord = document.getElementById('vCoord');
  var cur = 0, st = 'idle', hitTimer = 0;

  /* 页签 */
  tabsEl.innerHTML = bosses.map(function(b){
    return '<button class="tab" type="button" role="tab" id="tab-'+b.index+'" aria-selected="false" data-i="'+b.index+'" style="--ac:'+b.accent+';--ac2:'+b.accent2+'">' +
      '<span class="tab__no">'+b.no+' / 08<small>常规首领</small></span>' +
      '<span class="tab__name">'+b.name+'</span>' +
      '<span class="tab__ep">'+b.epithet+' · '+b.region+'</span>' +
      '</button>';
  }).join('');

  statesEl.innerHTML = STATES.map(function(s){
    return '<button class="state-btn" type="button" data-state="'+s[0]+'" aria-pressed="false">'+s[1]+'</button>';
  }).join('');

  /* 剪影对照 */
  silGrid.innerHTML = bosses.map(function(b){
    return '<button class="sil-card silhouette" type="button" data-i="'+b.index+'" aria-pressed="false" style="--ac:'+b.accent+'">' +
      '<i>'+b.no+'</i>' +
      '<span class="mini">'+art.render(b.index)+'</span>' +
      '<b>'+b.name+'</b><small>'+b.epithet+' · '+b.region+'</small>' +
      '</button>';
  }).join('');

  function dossierHtml(b, d){
    return '<div class="dossier__no">'+b.no+' / 08 · '+b.tag+'</div>' +
      '<h2 class="dossier__name">'+b.name+'</h2>' +
      '<p class="dossier__ep">'+b.epithet+'</p>' +
      '<p class="dossier__lede">'+d.lede+'</p>' +
      '<dl class="specs">' +
      '<div class="spec"><dt>SHAPE<b>造型</b></dt><dd>'+d.look+'</dd></div>' +
      '<div class="spec"><dt>CORE<b>核心</b></dt><dd>'+d.core+'</dd></div>' +
      '<div class="spec"><dt>ATTACK<b>攻击</b></dt><dd>'+d.attack+'</dd></div>' +
      '<div class="spec"><dt>DEATH<b>阵亡</b></dt><dd>'+d.death+'</dd></div>' +
      '</dl>' +
      '<div class="palette">'+d.palette.map(function(p){
        return '<span class="chip"><i style="background:'+p[1]+'"></i><span><b>'+p[0]+'</b><small>'+p[1].toUpperCase()+'</small></span></span>';
      }).join('')+'</div>' +
      '<div class="minis">' +
      '<div class="minis__item"><div class="mini">'+art.render(b.index)+'</div><span class="minis__label"><b>100px 缩略</b>彩色 · 全细节</span></div>' +
      '<div class="minis__item silhouette"><div class="mini">'+art.render(b.index)+'</div><span class="minis__label"><b>剪影</b>单色轮廓</span></div>' +
      '<p class="minis__note">'+d.note+'</p>' +
      '</div>';
  }

  function setState(next, silent){
    clearTimeout(hitTimer);
    st = next;
    host.dataset.state = 'idle';
    void host.offsetWidth; /* 强制重排以重启动画 */
    host.dataset.state = next;
    vStateText.textContent = STATE_LABEL[next];
    Array.prototype.forEach.call(statesEl.children, function(btn){
      btn.setAttribute('aria-pressed', btn.dataset.state === next ? 'true' : 'false');
    });
    if(next === 'hit' && !silent){
      hitTimer = setTimeout(function(){
        if(st === 'hit') setState('idle', true);
      }, 620);
    }
  }

  function select(i){
    cur = i;
    var b = bosses[i], d = DATA[i];
    document.documentElement.style.setProperty('--ac', b.accent);
    document.documentElement.style.setProperty('--ac2', b.accent2);
    host.className = 'boss b-' + i;
    host.innerHTML = art.render(i);
    host.setAttribute('aria-label', b.name + ' · ' + b.epithet);
    vNo.textContent = b.no;
    vRegion.textContent = b.region;
    vCoord.innerHTML = 'NODE ' + b.no + ' / 08<br>400 × 400 · VECTOR SVG';
    dossier.innerHTML = dossierHtml(b, d);
    Array.prototype.forEach.call(tabsEl.children, function(t){
      var on = Number(t.dataset.i) === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    Array.prototype.forEach.call(silGrid.children, function(t){
      t.setAttribute('aria-pressed', Number(t.dataset.i) === i ? 'true' : 'false');
    });
    viewer.classList.toggle('silhouette', silBtn.getAttribute('aria-pressed') === 'true');
    setState('idle', true);
  }

  tabsEl.addEventListener('click', function(e){
    var t = e.target.closest('.tab');
    if(t) select(Number(t.dataset.i));
  });
  tabsEl.addEventListener('keydown', function(e){
    var keys = { ArrowRight: 1, ArrowLeft: -1, Home: 'home', End: 'end' };
    if(!(e.key in keys)) return;
    e.preventDefault();
    var next = e.key === 'Home' ? 0 : e.key === 'End' ? bosses.length - 1 : (cur + keys[e.key] + bosses.length) % bosses.length;
    select(next);
    var tab = tabsEl.querySelector('[data-i="' + next + '"]');
    if(tab) tab.focus();
  });

  statesEl.addEventListener('click', function(e){
    var b = e.target.closest('.state-btn');
    if(b) setState(b.dataset.state);
  });
  document.getElementById('replay').addEventListener('click', function(){
    setState(st === 'idle' ? 'charge' : st);
  });
  silBtn.addEventListener('click', function(){
    var on = silBtn.getAttribute('aria-pressed') !== 'true';
    silBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    viewer.classList.toggle('silhouette', on);
  });
  silGrid.addEventListener('click', function(e){
    var c = e.target.closest('.sil-card');
    if(c){
      select(Number(c.dataset.i));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  select(0);
})();
</script>
</body>
</html>


---

*本规范随原型一并交付；若上游 `card-style-spec.md` 或 `boss-style-spec.md` 更新，本批以兼容上游为先。*
五颗星沿坡道由低到高 | 1，攻击 5，每张已出牌 +2 | Redis 有序集合按什么排序？分数 score |
| 51 原子递增 | 阶梯末端跳出一颗亮星 | 1，攻击 6，本场此牌每次使用后攻击 +2 | 整数值加一使用什么命令？INCR |

## 交付与验收

- 首领以 400 × 400 透明 SVG 分组，面向左侧。提交 100px 剪影和 400px 彩稿。各组 ID 使用独立前缀，避免滤镜和渐变冲突。五态使用 idle、charge、attack、hit、death，阵亡在 2.4 秒内完成。
- 卡牌沿用 400 × 584 母版，重点交付观星窗的独立星座图。验证 154px 手牌宽度下是否可辨。名称、消耗、数值、强化标识和光泽由程序生成。
- 反击、保留手牌、跨回合触发等为待评估机制。出牌题是选题样例，进入题库前需核对实际笔记来源，继续排除软件工程、计算机网络和区块链。
