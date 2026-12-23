# 白昼航行手账 · 全素材风格包（与星夜原版并存）

依据 `docs/card-concept-b/daylight-art.md` 生成的**新增**白昼风格素材：航线跨页 16 张 SVG、战机 3 架 + 小怪 12 只（合并在 `fleet.json`）、首领 8 位。**没有修改、覆盖或替换任何原版资源**；两套风格同时存在，由运行时「切换风格」按钮决定加载哪一套。

- 风格定位：奶油纸底 `#FFF9EA`、墨线 `#33241A`、珊瑚红 `#C2492F`，配灰蓝 / 薄荷 / 金色；手绘抖动墨线 + 彩铅排线 + 胶带 / 纸星 / 便签注记。
- 运行时接口与原版保持一致：相同单位 `id`、`b-0..b-7`、`400×400` 画布、炮口 / 命中锚点、`data-state` 五态；所有动画仅在 `.daylight` 作用域内由 `daylightArt.css` 接管。

## 1. 交付物清单

| 路径 | 内容 |
| --- | --- |
| `frontend/src/assets/daylight/fleet.json` | 同 `frontend/src/lib/fleet.json` 的 schema（`units` 顺序、`id`、`sub`、`lede`、`look`、`core`、`attack`、`death`、`palette`、`note`、`svg` 等），`svg` 为白昼内联 SVG；附 `art:'daylight'`、`style:'白昼航行手账'`；`bosses` 字段保留原样 |
| `frontend/src/assets/daylight/bosses/boss-01..08-*.svg` | 8 位首领白昼 SVG，根 `<svg class="boss-svg b-N dl-svg">`，`400×400` |
| `frontend/src/assets/daylight/routes/{scene}-{land,port}.svg` | 8 场景 × 横版 `1600×900` / 竖版 `900×1600`，共 16 张；场景 id：`dawn-ring` `deep-sea` `eternal-core` `forge-port` `strata` `branch` `dusk` `unreg-clock`（隐藏） |
| `frontend/src/assets/daylight/manifest.json` | 机器可读清单：画布、首领映射、单位 id / 状态 / 锚点、航线横竖版与可对应的原版 PNG |
| `frontend/src/styles/daylightArt.css` | 白昼动效样式，全部选择器带 `.daylight` 前缀、类名带 `dl-` 前缀、关键帧带 `dl` 前缀，可与原 `starBoss.css` / `waveBoss.css` / `fleet.css` 同时加载互不干扰 |
| `docs/daylight-concept/src/*.mjs` | 零依赖生成器：`lib.mjs`（SVG 工具 + 抖动 / 排线 / 胶带 / 纸星 / 纸屑 / 印章）、`routes.mjs`、`bosses.mjs`、`fleet.mjs`、`build.mjs` |
| `docs/daylight-concept/index.html` | 素材检视台：风格切换（星夜原版 / 白昼手账）、分类页签、五态、横竖版、守卫提示层、锚点开关 |
| `docs/daylight-concept/shots/` | 验收截图：`gallery-day*.png`、`verify-*.png` |

未由本包产出的部分：**卡牌**手绘皮肤已由现有 `frontend/src/styles/starPaper.css` + `StarCards.vue` 的 `paper` 开关承担，不重复生成；原版 8 个航线里只有 `dawn-ring` / `forge-port` / `unreg-clock` 有原版 PNG，其余 5 个场景没有原版图可对照。

## 2. 本地预览检视台

```bash
# 仓库根目录
python -m http.server 8137
# 打开
# http://127.0.0.1:8137/docs/daylight-concept/index.html
```

URL 参数可直接定位验收状态：`?mode=night|day`、`tab=routes|fighters|minions|bosses`、`state=idle|charge|attack|hit|death`、`aspect=land|port`、`marks=0|1`、`guard=0|1`。
检视台里点右上角「星夜原版 / 白昼手账」即切换两套素材；白昼模式下舞台加 `.daylight`，仅此一个类控制全部白昼动效。

## 3. 接入运行时：给「切换风格」按钮的接线说明

现有入口都已定位，改动只在“选哪套素材 + 舞台是否加 `.daylight`”：

| 组件 | 现状 | 接入白昼 |
| --- | --- | --- |
| `frontend/src/components/StarPortrait.vue` | 静态 `import ... from '../assets/starBoss/*.svg?raw'`，按 `props.index` 取 `art` | 增加白昼 raw 导入（或 `import.meta.glob('../assets/daylight/bosses/*.svg',{query:'?raw',import:'default',eager:true})` 按文件名排序），`art` 依据风格 ref 选择；根节点 class 仍为 `boss b-N`，DOM 结构不变 |
| `frontend/src/components/FleetModel.vue` | `import fleet from '../lib/fleet.json'`，`fleet.units[index].svg` | 同时导入 `../assets/daylight/fleet.json`；白昼时取 `dayFleet.units[index].svg`，`unit u-{id}[data-state]` 包装与 `show-marks` 逻辑不变 |
| `frontend/src/components/FleetAtlas.vue` | 同上用 `fleet.units` / `fleet.bosses` 作图鉴、剪影 | 白昼时切 `dayFleet.units`；剪影的 `.silhouette :deep(svg){filter:brightness(0) invert(1)}` 对白昼墨线 SVG 同样成立，无需改 |
| `frontend/src/components/RouteBackdrop.vue` | `import.meta.glob('../assets/route-bg/*.png')` + `<picture>` | 白昼时用 `import.meta.glob('../assets/daylight/routes/*.svg',{query:'?raw',import:'default',eager:true})` 取 `{scene}-land|port.svg` 内联渲染；`object-fit:cover` 可由 `svg{width:100%;height:100%}` + 根节点 `preserveAspectRatio="xMidYMid slice"` 等价实现（SVG 根已内置 `slice`） |
| `frontend/src/pages/StarCards.vue` | 已有 `paper` ref（localStorage `themeKey`）与 `.art-switch` 按钮「切至手绘 / 切至星夜」，`.voyage` 加 `paper` 类，卡牌走 `starPaper.css` | 把「手绘」扩展为整套白昼：在 `switchArt()` 里同步写一个全局风格 ref（或沿用 `paper`），派发给 `StarPortrait` / `FleetModel` / `RouteBackdrop`；给 `.voyage` 舞台（或 `#app` 内最外层容器）加 `.daylight` 类即可激活全部白昼动效，去掉即回星夜原版 |
| `frontend/src/main.ts`（或入口样式） | 原版样式按需引入 | 追加 `import './styles/daylightArt.css'`；由于所有规则都在 `.daylight` 下，未切换时零影响 |

接线时需注意的三点：

1. **`.daylight` 必须放在祖先元素上**（舞台 / `.voyage` / 页面根），不能只加在 `.boss` 或 `.unit` 自身；选择器形如 `.daylight .boss[data-state="charge"] .dl-core`。
2. **状态仍然只改 `data-state`**（`idle / charge / attack / hit / death`），不要手动加动画类；受击闪白改由 `.dl-scratch` 纸面刮痕承担，死亡纸屑和首领的「已通行」印章都在 SVG 内部。
3. **`show-marks` 仍加在 `.unit` / `.boss` 上**，白昼的 `mk-layer` 只在 `.daylight .show-marks` 下显形；首领白昼 SVG 根节点保留 `b-N`，原来 `wave2` 等布局类照旧。

最小示意（以 `StarCards.vue` 为风格源）：

```ts
// useArtStyle.ts（示例）
import { ref } from 'vue'
export const artStyle = ref<'night' | 'day'>('night')
```

```vue
<!-- StarPortrait.vue 片段 -->
<script setup lang="ts">
import { computed } from 'vue'
import { artStyle } from '../composables/useArtStyle'
const dayBosses = import.meta.glob('../assets/daylight/bosses/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const dayOrder = ['boss-01-furnace-dragon','boss-02-abyss-warden','boss-03-void-compiler','boss-04-stopped-clockwhale','boss-05-forge-claw','boss-06-strata-turtle','boss-07-branch-messenger','boss-08-dusk-train']
const dayArt = computed(() => dayOrder.map(n => dayBosses[`../assets/daylight/bosses/${n}.svg`]))
const art = computed(() => (artStyle.value === 'day' ? dayArt.value[props.index] : [dragon,warden,compiler,whale,claw,turtle,stag,train][props.index]))
</script>
```

```ts
// FleetModel.vue 片段
import nightFleet from '../lib/fleet.json'
import dayFleet from '../assets/daylight/fleet.json'
const model = computed(() => (artStyle.value === 'day' ? dayFleet : nightFleet))
// 模板仍为：v-html="model.units[index].svg"
```

## 4. 动效约定（`frontend/src/styles/daylightArt.css`）

- 使用到的白昼类：`dl-svg` `dl-fig` `dl-core` `dl-aura` `dl-crack` `dl-rise` `dl-sway` `dl-wing` `dl-bob` `dl-jig` `dl-slide` `dl-spin` `dl-float-soft` `dl-spin-soft` `dl-trail` `dl-twinkle` `dl-scratch` `dl-confetti` `dl-stamp`；位置变换用外层 `<g transform="translate(...)">`，内层 `<g class="dl-...">` 承载动画，避免 CSS `transform` 覆盖 SVG 坐标。
- 五态：`idle` 4.1s / 4.9s 呼吸浮动；`charge` 核心蓄能放大 1.15 + 光环脉冲 + 裂纹加速 + 上浮；`attack` 按 `--lx` 前冲 + 拖尾；`hit` 抖动 + 纸面刮痕 0.62s + 锚点圈；`death` 下坠淡出 + 彩纸散落，首领 0.95s 后盖「已通行」印章。
- `prefers-reduced-motion: reduce` 下关闭动画并给出静态终态：蓄力 / 攻击光环常显、受击刮痕常显、死亡残影 `opacity:.2`、首领印章常显。

## 5. 重新生成

```bash
cd docs/daylight-concept/src
node build.mjs
```

`build.mjs` 读取 `frontend/src/lib/fleet.json` 并写出 `frontend/src/assets/daylight/` 下的全部文件与 `manifest.json`；只覆盖白昼目录内的产物，不触碰 `frontend/src/assets/starBoss/`、`frontend/src/assets/route-bg/` 等原版目录。要调整造型，改 `routes.mjs` / `bosses.mjs` / `fleet.mjs`，公共画法（抖动滤镜、排线、胶带、纸星、纸屑、印章、锚点）在 `lib.mjs`。

## 6. 验收记录

- 检视台四页签（航线 16 / 战机 3 / 小怪 12 / 首领 8）白昼模式渲染正常；`verify-bosses-day.png` 确认修复后的「铸锁双螯」活页夹双螯、挂锁主体、麻绳与红印位置正确。
- 夜间模式 `verify-night-fighters.png`：原 `fleet.json` + 原版 CSS 正常呈现，页面明暗切换无误。
- 死亡态 `verify-state-death.png`：首领淡出、纸屑散落、右下「已通行」印章全部出现。
- 受击态 + 命中锚点（减少动效）`verify-state-hit-reduced.png`：刮痕、锚点圈显示正常。
- 竖版航线 `verify-routes-port-guard.png`：900×1600 画幅与 `.dl-guard` 守卫层正常。
- 已知环境现象：Windows 无头 Edge 的 `--window-size=390` 实为最小窗口宽（约 500px）裁到 390px，`verify-mobile.png` 右侧截断属截图裁切而非布局横向溢出；手机实机宽度以 CSS 媒体查询（≤860 / ≤560）为准。
