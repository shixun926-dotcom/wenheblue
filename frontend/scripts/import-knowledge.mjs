// 知识库导入脚本：把 Obsidian Vault 中的 Markdown 笔记批量导入站点
// 用法：npm run import:kb [-- --src <dir>] [--include <dir> ...]
// 产物：
//   content/knowledge/**/*.md          笔记副本（保留相对目录结构）
//   public/knowledge-assets/           正文中引用的图片
//   content/knowledge-manifest.json    节点 + 边 + 主题索引
import { readdirSync, statSync, readFileSync, writeFileSync, rmSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import { join, relative, dirname, extname, basename, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DEFAULT_SRC = 'D:\\ProjectTool\\Obsidian\\Project\\java'
const EXCLUDE_DIRS = new Set(['.workbuddy', '.obsidian', 'copilot'])
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp'])
const TOPIC_COLORS = ['#f2c45c', '#6fb3ff', '#8be9c7', '#ff9e7a', '#c792ea', '#7adcff', '#f28bb1', '#a3d977', '#e6e0d4']
const STOPWORDS = new Set(['面试速记', '速查表', '学习速记', '详解', '示例', '总结', '概述', '笔记', '目录'])

// ---- CLI 参数 ----
const args = process.argv.slice(2)
function argOf(name) {
  const i = args.indexOf(name)
  return i >= 0 && i + 1 < args.length ? args[i + 1] : undefined
}
const includeExtra = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--include' && args[i + 1]) includeExtra.push(args[i + 1])
}
const srcRoot = argOf('--src') || DEFAULT_SRC

if (!existsSync(srcRoot)) {
  console.error(`[import:kb] 源目录不存在：${srcRoot}`)
  process.exit(1)
}

// ---- vault 定位：向上找 .obsidian ----
function findVault(dir) {
  let cur = dir
  for (let i = 0; i < 8; i++) {
    if (existsSync(join(cur, '.obsidian'))) return cur
    const parent = dirname(cur)
    if (parent === cur) return null
    cur = parent
  }
  return null
}
const vaultRoot = findVault(srcRoot) || srcRoot
const vault = basename(vaultRoot)

// ---- 扫描 ----
function walk(dir, base = dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    const rel = relative(base, full)
    const st = statSync(full)
    if (st.isDirectory()) {
      const top = rel.split(/[\\/]/)[0]
      if (EXCLUDE_DIRS.has(top) && !includeExtra.includes(top)) continue
      if (name === '.obsidian') continue
      out.push(...walk(full, base))
    } else if (extname(name).toLowerCase() === '.md') {
      out.push(full)
    }
  }
  return out
}
const files = walk(srcRoot)
console.log(`[import:kb] 扫描 ${files.length} 篇笔记（vault: ${vault}）`)

// ---- 工具 ----
const toId = (rel) => rel.replace(/\\/g, '/').replace(/\.md$/i, '')
const stripCode = (text) => text.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ')
const stripToc = (text) => text.replace(/^##\s*目录[\s\S]*?(?=\n---|\n##\s)/, ' ')

function extractSummary(body) {
  const clean = stripCode(stripToc(body))
  const lines = clean.split(/\r?\n/)
  let fallback = ''
  for (const line of lines) {
    if (line.includes('[[')) continue // 目录/双链行不作为摘要
    const isHeading = /^#{1,6}\s/.test(line)
    const t = line.replace(/^[#>*_\-\s]+/, '').trim()
    if (t.length < 12) continue
    if (isHeading) {
      if (!fallback) fallback = t
      continue
    }
    return t.slice(0, 120) + (t.length > 120 ? '…' : '')
  }
  return fallback ? fallback.slice(0, 120) : ''
}

function extractHeadings(body) {
  const out = []
  for (const m of body.matchAll(/^#{2,3}\s+(.+)$/gm)) {
    const text = m[1].replace(/[*_`]/g, '').trim()
    if (text && text !== '目录') out.push(text)
  }
  return out.slice(0, 60)
}

// ---- 解析双链与图片 ----
const WIKILINK = /\[\[([^\]]+)\]\]/g
const IMAGE_EMBED = /!\[\[([^\]]+)\]\]/g
const MD_IMAGE = /!\[[^\]]*\]\(([^)]+)\)/g

const nodes = []
const titleIndex = new Map() // 文件名(去.md) -> id 数组
const idSet = new Set()

const parsed = files.map((full) => {
  const rel = relative(srcRoot, full)
  const id = toId(rel)
  const raw = readFileSync(full, 'utf8')
  const body = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '') // 去 frontmatter
  return { full, rel, id, raw, body }
})

for (const p of parsed) {
  idSet.add(p.id)
  const name = basename(p.id)
  if (!titleIndex.has(name)) titleIndex.set(name, [])
  titleIndex.get(name).push(p.id)
}

function resolveLink(target) {
  const t = target.split('#')[0].trim()
  if (!t) return null // 纯文内锚点 [[#标题]]
  const candidates = titleIndex.get(t.replace(/\.md$/i, ''))
  if (!candidates || candidates.length === 0) return null
  if (candidates.length === 1) return candidates[0]
  // 歧义：优先同目录 → 同 topic
  const dir = dirname(t).replace(/\\/g, '/')
  const topic = t.split(/[\\/]/)[0]
  return (
    candidates.find((c) => c === toId(t)) ||
    candidates.find((c) => dirname(c) === dir) ||
    candidates.find((c) => c.split('/')[0] === topic) ||
    null
  )
}

// ---- 复制与重写 ----
const kbDir = join(ROOT, 'content', 'knowledge')
const assetDir = join(ROOT, 'public', 'knowledge-assets')
// 清理旧产物：某些环境的 rmSync 会被劫持为「移入回收站」，可能间歇失败，
// 失败时降级为逐个删除 md（再失败则依赖下方 copyFileSync 原地覆盖）
try {
  rmSync(kbDir, { recursive: true, force: true })
} catch { /* 降级处理 */ }
try {
  rmSync(assetDir, { recursive: true, force: true })
} catch { /* 降级处理 */ }
try {
  const existing = readdirSync(kbDir, { recursive: true, withFileTypes: true })
  for (const entry of existing) {
    if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      try { rmSync(join(entry.parentPath ?? entry.path, entry.name), { force: true }) } catch { /* 覆盖兜底 */ }
    }
  }
} catch { /* 目录不存在则无需清理 */ }
mkdirSync(kbDir, { recursive: true })

const copiedAssets = new Set()
function copyAsset(name) {
  if (copiedAssets.has(name)) return `/knowledge-assets/${encodeURIComponent(name)}`
  // 在 vault 内搜索同名文件
  const found = findFileByName(vaultRoot, name)
  if (!found) return null
  mkdirSync(assetDir, { recursive: true })
  copyFileSync(found, join(assetDir, name))
  copiedAssets.add(name)
  return `/knowledge-assets/${encodeURIComponent(name)}`
}

function findFileByName(dir, name) {
  if (basename(dir) === name) return dir
  let result = null
  for (const entry of readdirSync(dir)) {
    if (entry === '.obsidian' || entry === '.workbuddy') continue
    const full = join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) {
      result = findFileByName(full, name)
      if (result) return result
    } else if (entry === name) return full
  }
  return result
}

const nodeMeta = parsed.map((p) => {
  const relPosix = p.rel.replace(/\\/g, '/')
  const stat = statSync(p.full)
  // 图片处理：![[x.png]] 与 ![alt](相对路径)
  let md = p.raw
  md = md.replace(IMAGE_EMBED, (m, name) => {
    const url = copyAsset(name.trim())
    return url ? `![](${url})` : m
  })
  md = md.replace(MD_IMAGE, (m, path) => {
    if (/^(https?:|data:|\/)/i.test(path)) return m
    const name = basename(path.replace(/\\/g, '/'))
    const url = copyAsset(decodeURIComponent(name))
    return url ? `![](${url})` : m
  })
  // 复制正文（重写后的 markdown 原样保留，阅读时再渲染）
  const dest = join(kbDir, p.rel)
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, md)
  return {
    id: p.id,
    title: basename(p.id),
    topic: relPosix.includes('/') ? relPosix.split('/')[0] : '（根目录）',
    dir: dirname(relPosix) === '.' ? '' : dirname(relPosix),
    summary: extractSummary(p.body),
    headings: extractHeadings(p.body),
    words: p.body.length,
    links: [],
    mtime: stat.mtime.toISOString(),
    sourcePath: p.full
  }
})

// ---- 边：link（双链）----
const linkEdges = []
for (const p of parsed) {
  const seen = new Set()
  for (const m of p.raw.matchAll(WIKILINK)) {
    const inner = m[1]
    const label = inner.split('|')[0].trim()
    if (label.startsWith('#')) continue
    const target = resolveLink(label)
    if (target && target !== p.id && !seen.has(target)) {
      seen.add(target)
      linkEdges.push({ source: p.id, target, kind: 'link', weight: 3 })
    }
  }
  for (const m of p.raw.matchAll(/\[[^\]]*\]\(([^)]+\.md)\)/g)) {
    const target = resolveLink(m[1])
    if (target && target !== p.id && !seen.has(target)) {
      seen.add(target)
      linkEdges.push({ source: p.id, target, kind: 'link', weight: 3 })
    }
  }
  const meta = nodeMeta.find((n) => n.id === p.id)
  meta.links = [...seen]
}

// ---- 边：mention（标题互现）----
const degree = new Map()
for (const e of linkEdges) {
  degree.set(e.source, (degree.get(e.source) || 0) + 1)
  degree.set(e.target, (degree.get(e.target) || 0) + 1)
}
const bodies = parsed.map((p) => ({ id: p.id, text: stripCode(stripToc(p.body)) }))
const mentionEdges = []
for (const node of nodeMeta) {
  if (node.title.length < 4 || STOPWORDS.has(node.title)) continue
  const scored = []
  for (const b of bodies) {
    if (b.id === node.id) continue
    if (b.text.includes(node.title)) scored.push(b.id)
  }
  scored
    .sort((a, z) => (degree.get(z) || 0) - (degree.get(a) || 0))
    .slice(0, 6)
    .forEach((target) => mentionEdges.push({ source: node.id, target, kind: 'mention', weight: 1 }))
}

// ---- 去重：link 覆盖 mention ----
const linkKeys = new Set(linkEdges.map((e) => `${e.source}->${e.target}`))
const rawEdges = [...linkEdges, ...mentionEdges.filter((e) => !linkKeys.has(`${e.source}->${e.target}`))]

// ---- 边裁剪：指定主题的节点最多保留 N 条连线（缓解个别星团内部连线过密）----
const TOPIC_EDGE_LIMITS = new Map([
  ['计算机网络', 2],
  ['区块链', 2]
])

function applyTopicEdgeLimits(edgeList) {
  const topicOf = new Map(nodeMeta.map((n) => [n.id, n.topic]))
  const isLimited = (id) => TOPIC_EDGE_LIMITS.has(topicOf.get(id))
  const origDeg = new Map()
  for (const e of edgeList) {
    origDeg.set(e.source, (origDeg.get(e.source) || 0) + 1)
    origDeg.set(e.target, (origDeg.get(e.target) || 0) + 1)
  }
  const kept = []
  const limitedEdges = []
  for (const e of edgeList) {
    if (isLimited(e.source) || isLimited(e.target)) limitedEdges.push(e)
    else kept.push(e)
  }
  // 受限主题内按无向对合并：A→B 与 B→A 在画布上是同一条线，只占一个额度；
  // 同对多条时保留权重高者（link > mention），同权重保留先出现的一条。
  const byPair = new Map()
  for (const e of limitedEdges) {
    const key = e.source < e.target ? `${e.source}\u0000${e.target}` : `${e.target}\u0000${e.source}`
    const prev = byPair.get(key)
    if (!prev || e.weight > prev.weight) byPair.set(key, e)
  }
  const candidates = [...byPair.values()]
  const limitDegSum = (e) =>
    (isLimited(e.source) ? origDeg.get(e.source) || 0 : 0) +
    (isLimited(e.target) ? origDeg.get(e.target) || 0 : 0)
  candidates.sort(
    (a, b) =>
      b.weight - a.weight ||
      limitDegSum(a) - limitDegSum(b) ||
      a.source.localeCompare(b.source) ||
      a.target.localeCompare(b.target)
  )
  const used = new Map()
  const hasRoom = (id) => {
    const cap = TOPIC_EDGE_LIMITS.get(topicOf.get(id))
    return cap == null || (used.get(id) || 0) < cap
  }
  const pick = (e) => {
    kept.push(e)
    if (isLimited(e.source)) used.set(e.source, (used.get(e.source) || 0) + 1)
    if (isLimited(e.target)) used.set(e.target, (used.get(e.target) || 0) + 1)
  }
  const taken = new Set()
  // 第一轮：优先给尚无连线的受限节点补边，避免裁剪后出现孤立星体
  for (const e of candidates) {
    if (taken.has(e)) continue
    const needSource = isLimited(e.source) && (used.get(e.source) || 0) === 0
    const needTarget = isLimited(e.target) && (used.get(e.target) || 0) === 0
    if (!needSource && !needTarget) continue
    if (!hasRoom(e.source) || !hasRoom(e.target)) continue
    taken.add(e)
    pick(e)
  }
  // 第二轮：按权重与稀疏程度补齐剩余额度
  for (const e of candidates) {
    if (taken.has(e)) continue
    if (!hasRoom(e.source) || !hasRoom(e.target)) continue
    taken.add(e)
    pick(e)
  }
  return { kept, removed: limitedEdges.length - (kept.length - (edgeList.length - limitedEdges.length)) }
}

const { kept: edges, removed: limitedRemoved } = applyTopicEdgeLimits(rawEdges)

// 裁剪后同步节点的出链列表，避免面板里的双链与图中实际保留的边不一致
const keptLinks = new Map()
for (const e of edges) {
  if (e.kind !== 'link') continue
  if (!keptLinks.has(e.source)) keptLinks.set(e.source, [])
  keptLinks.get(e.source).push(e.target)
}
for (const n of nodeMeta) n.links = keptLinks.get(n.id) || []

// ---- 主题统计 ----
const topicCount = new Map()
for (const n of nodeMeta) topicCount.set(n.topic, (topicCount.get(n.topic) || 0) + 1)
const topics = [...topicCount.entries()]
  .sort((a, b) => b[1] - a[1])
  .map(([name, count], i) => ({ name, count, color: TOPIC_COLORS[i % TOPIC_COLORS.length] }))

const manifest = {
  version: 1,
  generatedAt: new Date().toISOString(),
  sourceRoot: srcRoot,
  vault,
  nodes: nodeMeta,
  edges,
  topics
}

writeFileSync(join(ROOT, 'content', 'knowledge-manifest.json'), JSON.stringify(manifest, null, 2))

const finalLinkCount = edges.filter((e) => e.kind === 'link').length
console.log(`[import:kb] 节点 ${nodeMeta.length} · 连线 ${edges.length}（link ${finalLinkCount} / mention ${edges.length - finalLinkCount}，主题限额裁剪 ${limitedRemoved} 条）`)
console.log(`[import:kb] 主题：${topics.map((t) => `${t.name}(${t.count})`).join(' · ')}`)
console.log(`[import:kb] 图片资产 ${copiedAssets.size} 个`)
console.log('[import:kb] 完成 → content/knowledge-manifest.json')
