# V6 · 知识星图（Galaxy Knowledge Graph）

2026-11-28 设计，作为文章功能向知识库方向的扩展改造。v5 的首页与既有子页面规范不变。

## 目标

1. 把 `D:\ProjectTool\Obsidian\Project\java` 的 Markdown 笔记批量导入站点，形成可增长的知识库。
2. 以「星系」隐喻呈现知识图谱：知识点 = 星体，关联 = 星连线，主题目录 = 星团（颜色区分）。
3. 支持缩放、拖拽、搜索、按主题筛选；点击星体从整体星系进入局部文档，提供 Markdown 阅读 / 编辑面板。
4. 编辑在本地开发环境写回 Obsidian 源文件；生产构建为只读并给出降级提示。

## 范围界定

- 博客文章（`/posts`，散文与工程随笔）保持不变；「知识星图」是新增的独立模块，导航入口位于「文章」之后。
- 知识库内容与博客文章是两类内容：前者来自 Obsidian 批量导入，后者手写 frontmatter。

## 页面结构

路由：`/:lang(zh|en)/galaxy` → `src/pages/GalaxyPage.vue`。

```text
┌────────────────────────────────────────────────────────┐
│ 工具条（玻璃吸顶）：搜索框 · 主题筛选 chips · 缩放 · 重置  │
├───────────────────────────────────────────┬────────────┤
│                                            │  详情抽屉   │
│   GalaxyCanvas（全幅 canvas 星系）          │  ────────  │
│   · 星团底色 / 星尘视差层                    │  元信息     │
│   · 星体 = 节点，连线 = 关联                 │  [阅读|编辑]│
│                                            │  Markdown  │
│                                            │  目录跳转   │
├───────────────────────────────────────────┴────────────┤
│ 状态条：N 星体 · M 连线 · 缩放倍率 · 操作提示             │
└────────────────────────────────────────────────────────┘
```

- `1199px` 以下抽屉改为底部上拉面板；`899px` 以下抽屉全屏。
- 抽屉关闭后回到整体星系视图；「全屏阅读」按钮将抽屉铺满。

## 数据结构

### 导入产物（构建期，脚本生成）

`frontend/content/knowledge/**/*.md` —— Obsidian 笔记副本，保留原相对目录结构；正文中引用的图片复制到 `frontend/public/knowledge-assets/` 并重写路径。

`frontend/content/knowledge-manifest.json`：

```ts
interface KnowledgeNode {
  id: string          // 相对路径去 .md（POSIX），如 "Java/多线程"
  title: string       // 文件名去 .md
  topic: string       // 顶层目录，如 "Spring"
  dir: string         // 父目录（相对根）
  summary: string     // 首个正文段（跳过 TOC 与分隔线），≤120 字
  headings: string[]  // h2/h3 标题，供目录与详情展示
  words: number       // 正文字符数
  links: string[]     // 出链目标 id（已解析）
  mtime: string       // ISO 时间
  sourcePath: string  // Obsidian 源文件绝对路径（dev 保存 / obsidian:// 用）
}

interface KnowledgeEdge {
  source: string      // 节点 id
  target: string      // 节点 id
  kind: 'link' | 'mention'
  weight: number      // link=3，mention=1
}

interface KnowledgeManifest {
  version: 1
  generatedAt: string
  sourceRoot: string       // Obsidian 库根目录
  vault: string            // Obsidian vault 名（.obsidian 所在目录名）
  nodes: KnowledgeNode[]
  edges: KnowledgeEdge[]
  topics: { name: string; count: number; color: string }[]
}
```

- `topic` 颜色由脚本按固定调色板顺序分配，保证前后端一致。
- 运行时 `src/lib/knowledge.ts` 通过 `import.meta.glob('../../content/knowledge/**/*.md', { query: '?raw' })`（懒加载）取正文，manifest 以 JSON 模块导入并构建索引（backlinks 运行时反推，不落盘）。

### 运行时类型（`src/lib/knowledge.ts`）

```ts
interface GalaxyNode extends KnowledgeNode {
  x: number; y: number; vx: number; vy: number
  fixed: boolean        // 手动拖拽钉住
  degree: number        // 出边 + 入边数，决定星体半径
}
interface GraphFilter { query: string; topics: Set<string>; onlyLinked: boolean }
```

## 导入流程

命令：`npm run import:kb`（`node scripts/import-knowledge.mjs`），源目录默认写死为 `D:\ProjectTool\Obsidian\Project\java`，可用 `--src <dir>` 覆盖。

```text
1. 定位 vault：从源目录向上找含 .obsidian 的祖先 → vault 名（当前为 java）
2. 扫描 **/*.md，排除：.workbuddy、.obsidian、copilot/（AI 对话记录）
   可用 --include <dir> 重新纳入
3. 逐篇解析：frontmatter（若有）→ 标题/摘要/标题树 → 双链 → 图片引用
4. 复制 md → content/knowledge/<relpath>；引用图片 → public/knowledge-assets/
5. 建立索引：文件名 → id 映射（同名取路径前缀区分）
6. 生成边（见下节），输出 manifest
7. 全量重建：先清空 content/knowledge/ 与 knowledge-assets/ 再写入（幂等）
```

## 节点关联规则

源库无 frontmatter 标签；双链以 `[[#标题]]` 文内锚点为主。规则按可信度分级：

| 规则 | 识别方式 | 权重 | 视觉 |
| --- | --- | --- | --- |
| `link` 双链引用 | `[[文档名]]`、`[[文档名#标题]]`、`[文本](xxx.md)` 且目标存在 | 3 | 实线，亮度随权重 |
| `mention` 标题互现 | A 正文（去代码块/去 TOC）包含 B 的完整标题；标题长度 ≥ 4 且非停用词 | 1 | 暗色虚线；每节点最多保留 6 条（按对端 degree 排序） |
| `topic` 同星团 | 同顶层目录 | 不画边 | 决定聚类引力、星团颜色与图例 |

- `[[#...]]` 纯文内锚点一律忽略（那是目录，不是知识关联）。
- 双链与互现同时成立时只保留 `link` 边；边全局去重（保留更高权重）。
- 同名文档歧义：优先同目录，其次同 topic，最后提示无法解析并跳过。
- 主题限额（2026-12-17）：`计算机网络`、`区块链` 两个主题内部连线过密，对这两个主题的节点各限最多 2 条连线（`TOPIC_EDGE_LIMITS`，脚本内配置）。受限主题内按无向对合并（`A→B` 与 `B→A` 视为同一条线），优先保留高权重边（link > mention），先给孤立节点补边、再按原始度数低的节点优先补齐；其他主题的边不受影响。

## 布局与渲染（GalaxyCanvas.vue，Canvas 2D，零新依赖）

- 力导向自实现（181 节点规模 O(n²) 每帧可接受）：
  - 斥力（库仑）+ `link`/`mention` 边弹簧 + topic 向心（每星团一个虚拟中心，绕中心呈星系盘分布）
  - `alpha` 衰减至静止停帧；拖拽 / 筛选变化时局部 reheat
- 星体：半径 = 3 + degree^0.5 × 2，径向渐变光晕，topic 色；hover / 选中增强光晕
- 连线：直线段，alpha 与 kind 相关（link 亮 / mention 弱）
- 背景：静态星尘点阵两层视差（随平移缩放缓慢移动），叠加现有 `.site-backdrop` 星夜
- 渲染循环用 `requestAnimationFrame`，仅在有活动（动画/拖拽/hover 变化）时重绘

## 交互

| 操作 | 行为 |
| --- | --- |
| 滚轮 | 以指针为中心缩放，0.3×–4×，状态条显示倍率 |
| 拖空白 | 平移视图 |
| 拖星体 | 移动并钉住该节点（`fixed`），局部 reheat |
| 双击星体 | 聚焦放大至 1.6× 并打开详情 |
| hover | 高亮该节点与邻居子图，其余压暗 |
| 单击星体 | 右侧抽屉打开：元信息 + 阅读标签页 |
| 搜索框 | 输入即筛选（标题/摘要/标题树），命中高亮，其余暗化；Enter 打开最佳匹配 |
| 主题 chips | 多选过滤；未选星团星体退为暗点，边只绘制两端可见者 |
| 重置按钮 | 恢复初始缩放 / 平移 / 钉住 / 筛选 |
| Esc | 关闭抽屉 |

## Markdown 面板（KnowledgePanel.vue）

- **阅读**：复用站点 markdown-it + highlight.js（java 语言已注册）。渲染前重写双链：
  - `[[#标题]]` → 页内锚点；`[[文档名]]` → 站内跳转（点击切到目标节点并聚焦）
  - 图片路径重写为 `/knowledge-assets/...`
  - h2 生成目录，点击滚动（沿用 TocItem 约定）
- **编辑**：切换为 `textarea`（等宽字体）编辑 Markdown 原文，保留 `保存` / `预览` / `放弃`；保存走 `POST /__kb/save`（见下）成功后本地即时重渲染。
- **降级**：生产构建无保存接口，编辑页签隐藏保存按钮并提示「线上为只读，请在 Obsidian 中修改后重新导入」；`obsidian://open?vault=java&file=<relpath>` 按钮始终提供（仅装有 Obsidian 的本机生效）。

### 保存通道（dev-only Vite 插件，`vite.config.ts` 内联）

```text
POST /__kb/save  body: { id, content }
1. 校验 id 在 manifest 内，拒绝路径穿越（.. / 绝对路径）
2. 写回 Obsidian 源文件 sourcePath（权威副本）
3. 同步覆盖 content/knowledge/<id>.md
4. 返回 { ok: true }；前端提示并重渲染（raw glob 变化触发 HMR）
```

## 入口

- 导航 `02 星图`（`nav.galaxy`）；页脚导航同步添加
- 首页右栏新增「知识星图」卡片：节点 / 连线计数 + 主题星团色点
- `/posts` 列表页顶部提示条不改动（两类内容互不混淆）

## 构建与验证

- `npm run import:kb` → 检查 manifest 统计 → `npm run build`（raw glob 会把 knowledge/*.md 打进产物，体积可控：181 篇约 1–3MB 文本，懒加载分块）
- 冒烟：`/zh/galaxy` 渲染节点数 = manifest；搜索、缩放、拖拽、抽屉阅读、dev 保存回写 Obsidian、图片路径、Esc 行为
