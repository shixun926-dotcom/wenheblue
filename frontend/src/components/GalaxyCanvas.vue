<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { KnowledgeEdge, KnowledgeNode } from '../lib/knowledge'

interface Props {
  stars?: Record<string,number>
  nodes: KnowledgeNode[]
  edges: KnowledgeEdge[]
  topicColors: Record<string, string>
  /** null = 全部可见；否则仅集合内的星体高亮，其余暗化 */
  visible?: Set<string> | null
  /** 搜索命中集合，画高亮环 */
  matched?: Set<string> | null
  selectedId?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  visible: null,
  matched: null,
  selectedId: null
})

const emit = defineEmits<{ select: [id: string] }>()

import { createOrbit } from './orbit'
const space = ref<HTMLCanvasElement>()
let orbit: ReturnType<typeof createOrbit> = null
const container = ref<HTMLDivElement>()
const canvas = ref<HTMLCanvasElement>()

// ---- 视图状态 ----
let view = { k: 0.55, tx: 0, ty: 0 }
let targetView: { k: number; tx: number; ty: number } | null = null
let dirty = true
const ZOOM_MIN = 0.09
const ZOOM_MAX = 5

// ---- 星系盘几何 ----
// 节点在盘面平面坐标 (x, y) 上仿真与自转，渲染时旋转后压扁成倾斜盘面
const TILT = window.innerWidth < 650 ? 0.88 : 0.46
const DISK_SPIN = 0.012 // rad/s
let diskAngle = 0

// ---- 核心净空：文档星与章节星的世界半径下限，保证与中心光晕明显间距 ----
const CORE_CLEAR = 480
const CHAPTER_RING = 700

// ---- 仿真状态（文档星） ----
interface SimNode {
  x: number
  y: number
  vx: number
  vy: number
  fixed: boolean
  r: number
  topic: string
  phase: number
  twinkle: number
}
let sim = new Map<string, SimNode>()
let simNodes: { id: string; s: SimNode }[] = []
let simHome = new Map<string, { x: number; y: number }>()
let adjacency = new Map<string, Set<string>>()
let alpha = 1
const ALPHA_MIN = 0.02
const ALPHA_DECAY = 0.975

// ---- 章节星（每个主题一颗大星，盘面内固定位置随盘自转） ----
interface ChapterSim {
  topic: string
  x: number
  y: number
  r: number
  phase: number
  members: string[]
}
let chapters: ChapterSim[] = []
let chapterByTopic = new Map<string, ChapterSim>()
let activeChapter: string | null = null
let hoverChapter: string | null = null

// ---- 背景漂浮小星（缓慢漂移的细节装饰，非文档，不可点击） ----
interface DriftStar {
  r0: number
  a0: number
  om: number
  size: number
  alpha: number
  tw: number
  ph: number
}
let driftStars: DriftStar[] = []

// ---- 星云缓存（盘面平面坐标，随盘自转） ----
const NEB_EXTENT = 2800
let nebula: HTMLCanvasElement | null = null

// ---- 星体辉光精灵（按颜色缓存） ----
const spriteCache = new Map<string, HTMLCanvasElement>()

// ---- 边的弧度偏移（每条边固定，保证形状稳定） ----
let edgeCurvature = new Map<KnowledgeEdge, number>()

// ---- 流星 ----
interface Meteor { x: number; y: number; vx: number; vy: number; age: number; life: number }
let meteors: Meteor[] = []
let nextMeteorAt = 3
let lastFrameTime = 0

// ---- 主题 ----
// 星图固定深空配色：白天模式下也保留星云、星芒与流星，不跟随全站主题切换
const themeIsLight = false

function labelColor(alphaValue: number): string {
  return themeIsLight ? `rgba(22, 26, 32, ${alphaValue})` : `rgba(240, 244, 255, ${alphaValue})`
}

// ---- 工具 ----

function gaussian(): number {
  return (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2
}

function degreeOf(id: string): number {
  let d = 0
  for (const e of props.edges) if (e.source === id || e.target === id) d++
  return d
}

// 约定：view.tx/ty 是世界原点的屏幕坐标（由 onMounted 初始化为画布中心）
function planeToScreen(x: number, y: number, w: number, h: number): { x: number; y: number } {
  const c = Math.cos(diskAngle)
  const s = Math.sin(diskAngle)
  const rx = x * c - y * s
  const ry = (x * s + y * c) * TILT
  return { x: rx * view.k + view.tx, y: ry * view.k + view.ty }
}

function screenToPlane(sx: number, sy: number, w: number, h: number): { x: number; y: number } {
  const rx = (sx - view.tx) / view.k
  const ry = (sy - view.ty) / view.k
  const uy = ry / TILT
  const c = Math.cos(diskAngle)
  const s = Math.sin(diskAngle)
  return { x: rx * c + uy * s, y: -rx * s + uy * c }
}

// ---- 构建 ----

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// 旋臂精确点（无抖动，星云光带用）
function armPoint(t: number, arm: number): { x: number; y: number } {
  const ARMS = 3
  const phi = arm * ((Math.PI * 2) / ARMS) + Math.pow(t, 0.72) * 5.2
  let r = 34 + 560 * Math.pow(t, 0.85)
  if (t < 0.14) r *= 0.3 + t * 3.2
  return { x: Math.cos(phi) * r, y: Math.sin(phi) * r * 0.94 }
}

function buildGraph() {
  const rand = mulberry32(20261129)

  // 按章节（主题）分组，章节顺序随节点首现顺序
  const membersOf = new Map<string, string[]>()
  for (const n of props.nodes) {
    if (!membersOf.has(n.topic)) membersOf.set(n.topic, [])
    membersOf.get(n.topic)!.push(n.id)
  }
  const topicList = [...membersOf.keys()]

  // 章节星布局：外圈均匀分布，半径交错，全部远离核心光晕
  chapters = topicList.map((topic, i) => {
    const ang = (i / topicList.length) * Math.PI * 2 + rand() * 0.22
    const rad = CHAPTER_RING + (i % 3) * 64 + rand() * 46
    const members = membersOf.get(topic)!
    return {
      topic,
      x: Math.cos(ang) * rad,
      y: Math.sin(ang) * rad * 0.94,
      r: 9 + Math.min(4.5, Math.sqrt(members.length) * 0.95),
      phase: rand() * Math.PI * 2,
      members
    }
  })
  chapterByTopic = new Map(chapters.map((ch) => [ch.topic, ch]))

  const prev = sim
  sim = new Map()
  simHome = new Map()
  props.nodes.forEach((n) => {
    const old = prev.get(n.id)
    const ch = chapterByTopic.get(n.topic)!
    let hx = ch.x + gaussian() * 165
    let hy = ch.y + gaussian() * 130
    // 任何文档星都不得进入核心光晕净空区
    const hr = Math.hypot(hx, hy)
    const minR = CORE_CLEAR + rand() * 50
    if (hr < minR) {
      hx = (hx / (hr || 1)) * minR
      hy = (hy / (hr || 1)) * minR
    }
    simHome.set(n.id, { x: hx, y: hy })
    sim.set(n.id, {
      x: old ? old.x : hx,
      y: old ? old.y : hy,
      vx: old ? old.vx : 0,
      vy: old ? old.vy : 0,
      fixed: old ? old.fixed : false,
      r: 3 + Math.sqrt(degreeOf(n.id)) * 2.4,
      topic: n.topic,
      phase: rand() * Math.PI * 2,
      twinkle: 1.2 + rand() * 2.2
    })
  })
  simNodes = [...sim.entries()].map(([id, s]) => ({ id, s }))

  adjacency = new Map()
  for (const e of props.edges) {
    if (!adjacency.has(e.source)) adjacency.set(e.source, new Set())
    if (!adjacency.has(e.target)) adjacency.set(e.target, new Set())
    adjacency.get(e.source)!.add(e.target)
    adjacency.get(e.target)!.add(e.source)
  }

  // 每条边固定的弧度偏移系数
  const erand = mulberry32(777)
  edgeCurvature = new Map()
  for (const e of props.edges) edgeCurvature.set(e, (erand() - 0.5) * 0.24)

  // 背景漂浮小星（固定种子，确定性布局）
  const drand = mulberry32(90210)
  driftStars = []
  for (let i = 0; i < 150; i++) {
    driftStars.push({
      r0: 300 + Math.pow(drand(), 0.7) * 1050,
      a0: drand() * Math.PI * 2,
      om: (drand() - 0.5) * 0.024,
      size: 0.6 + drand() * 1.1,
      alpha: 0.16 + drand() * 0.3,
      tw: 0.5 + drand() * 1.4,
      ph: drand() * Math.PI * 2
    })
  }

  activeChapter = null
  hoverChapter = null
  alpha = 1
  dirty = true
}

// ---- 星云背景（旋臂光带 + 暗尘埃带 + 环境云，无任何点状元素） ----

function buildNebula() {
  nebula = null
  if (themeIsLight) return
  const scale = 0.5
  const px = Math.round(NEB_EXTENT * scale)
  const cv = document.createElement('canvas')
  cv.width = px
  cv.height = px
  const c = cv.getContext('2d')
  if (!c) return
  const rand = mulberry32(424242)
  const W2 = NEB_EXTENT / 2
  const brightPalette = ['#3a4f8a', '#4a3a7a', '#2a5a7a', '#5a3a6b', '#2f4470']

  const blob = (x: number, y: number, r: number, color: string, a: number, lighten: boolean) => {
    const gx = (x + W2) * scale
    const gy = (y + W2) * scale
    const gr = Math.max(10, r * scale)
    const g = c.createRadialGradient(gx, gy, 0, gx, gy, gr)
    g.addColorStop(0, colorWithAlpha(color, a))
    g.addColorStop(1, colorWithAlpha(color, 0))
    c.globalCompositeOperation = lighten ? 'lighter' : 'source-over'
    c.fillStyle = g
    c.fillRect(gx - gr, gy - gr, gr * 2, gr * 2)
  }

  // 1) 旋臂发光云（沿三条臂的连续光带，内亮外淡）
  for (let arm = 0; arm < 3; arm++) {
    const steps = 26
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const p = armPoint(t, arm)
      const r = 110 + 300 * t + rand() * 70
      const a = 0.15 - t * 0.07
      const color = rand() < 0.3 ? brightPalette[4] : brightPalette[Math.floor(rand() * 4)]
      blob(p.x + gaussian() * 40, p.y + gaussian() * 36, r, color, Math.max(0.04, a), true)
    }
  }

  // 2) 暗尘埃带（贴在臂内缘，切出发丝状暗纹）
  for (let arm = 0; arm < 3; arm++) {
    const steps = 18
    for (let i = 0; i <= steps; i++) {
      const t = 0.12 + (i / steps) * 0.8
      const p = armPoint(t, arm)
      const rr = Math.hypot(p.x, p.y)
      const phi = Math.atan2(p.y, p.x)
      const dx = Math.cos(phi) * rr * 0.86
      const dy = Math.sin(phi) * rr * 0.86 * 0.94
      blob(dx, dy, 60 + rand() * 90, '#080c1a', 0.22 + rand() * 0.14, false)
    }
  }

  // 3) 核球亮云
  for (let i = 0; i < 8; i++) {
    blob(gaussian() * 70, gaussian() * 60, 90 + rand() * 120, '#cfe0ff', 0.12 + rand() * 0.07, true)
  }

  // 4) 深空环境云（大而淡）
  const ambient = ['#1b2a55', '#231b48', '#12304a', '#301b3a']
  for (let i = 0; i < 10; i++) {
    blob(
      (rand() - 0.5) * NEB_EXTENT * 0.8,
      (rand() - 0.5) * NEB_EXTENT * 0.8,
      380 + rand() * 520,
      ambient[i % ambient.length],
      0.045 + rand() * 0.04,
      true
    )
  }

  c.globalCompositeOperation = 'source-over'
  nebula = cv
}

function starSprite(color: string): HTMLCanvasElement {
  let sp = spriteCache.get(color)
  if (sp) return sp
  const size = 128
  sp = document.createElement('canvas')
  sp.width = size
  sp.height = size
  const c = sp.getContext('2d')!
  const half = size / 2
  const g = c.createRadialGradient(half, half, 0, half, half, half)
  g.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
  g.addColorStop(0.12, colorWithAlpha(color, 0.85))
  g.addColorStop(0.28, colorWithAlpha(color, 0.3))
  g.addColorStop(0.58, colorWithAlpha(color, 0.07))
  g.addColorStop(1, colorWithAlpha(color, 0))
  c.fillStyle = g
  c.fillRect(0, 0, size, size)
  spriteCache.set(color, sp)
  return sp
}

// ---- 力导向（盘面内微调，成员围绕章节星、全体避开核心） ----

function tick() {
  const nodesArr = simNodes
  const n = nodesArr.length
  if (!n) return

  const REP = 4200
  for (let i = 0; i < n; i++) {
    const a = nodesArr[i].s
    for (let j = i + 1; j < n; j++) {
      const b = nodesArr[j].s
      let dx = a.x - b.x
      let dy = a.y - b.y
      let d2 = dx * dx + dy * dy
      if (d2 > 220 * 220) continue
      if (d2 < 1) {
        dx = Math.random() - 0.5
        dy = Math.random() - 0.5
        d2 = 1
      }
      const d = Math.sqrt(d2)
      const f = (REP / d2) * alpha
      const fx = (dx / d) * f
      const fy = (dy / d) * f
      a.vx += fx
      a.vy += fy
      b.vx -= fx
      b.vy -= fy
    }
  }

  for (const e of props.edges) {
    const a = sim.get(e.source)
    const b = sim.get(e.target)
    if (!a || !b) continue
    const dx = b.x - a.x
    const dy = b.y - a.y
    const d = Math.sqrt(dx * dx + dy * dy) || 1
    const rest = e.kind === 'link' ? 95 : 150
    const k = e.kind === 'link' ? 0.02 : 0.008
    const f = (d - rest) * k * alpha
    const fx = (dx / d) * f
    const fy = (dy / d) * f
    if (!a.fixed) {
      a.vx += fx
      a.vy += fy
    }
    if (!b.fixed) {
      b.vx -= fx
      b.vy -= fy
    }
  }

  for (const { id, s } of nodesArr) {
    if (s.fixed) continue
    const home = simHome.get(id)
    if (home) {
      s.vx += (home.x - s.x) * 0.0022 * alpha
      s.vy += (home.y - s.y) * 0.0022 * alpha
    }
    // 核心净空：把星体推离中心光晕
    const cr = Math.hypot(s.x, s.y)
    if (cr < CORE_CLEAR) {
      const push = ((CORE_CLEAR - cr) / CORE_CLEAR) * 1.1
      s.vx += (s.x / (cr || 1)) * push
      s.vy += (s.y / (cr || 1)) * push
    }
    s.vx *= 0.8
    s.vy *= 0.8
    const speed = Math.sqrt(s.vx * s.vx + s.vy * s.vy)
    if (speed > 8) {
      s.vx = (s.vx / speed) * 8
      s.vy = (s.vy / speed) * 8
    }
    s.x += s.vx
    s.y += s.vy
  }

  alpha *= ALPHA_DECAY
  if (alpha < ALPHA_MIN) alpha = 0
}

function reheat(value = 0.4) {
  alpha = Math.max(alpha, value)
}

// ---- 渲染 ----

function draw(now: number) {
  const cv = canvas.value
  if (!cv) return
  const ctx = cv.getContext('2d')
  if (!ctx) return
  const dpr = window.devicePixelRatio || 1
  const w = cv.clientWidth
  const h = cv.clientHeight
  const t = now / 1000
  const additive = !themeIsLight

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  if (orbit) orbit.draw(w,h,view,diskAngle)
  else if (!themeIsLight) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, Math.max(w, h) * 0.85)
    bg.addColorStop(0, '#0b0f22')
    bg.addColorStop(0.6, '#070a18')
    bg.addColorStop(1, '#04060f')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
  }

  // ===== 星系盘变换（自转 + 倾角投影，仿射矩阵） =====
  const c = Math.cos(diskAngle)
  const s = Math.sin(diskAngle)
  const mA = view.k * c
  const mB = view.k * s * TILT
  const mC = -view.k * s
  const mD = view.k * c * TILT
  const mE = view.tx
  const mF = view.ty
  const proj = (x: number, y: number) => ({
    x: mA * x + mC * y + mE,
    y: mB * x + mD * y + mF
  })

  // 星云（缓存图像随盘变换）
  if (nebula) {
    ctx.save()
    ctx.setTransform(dpr * mA, dpr * mB, dpr * mC, dpr * mD, dpr * mE, dpr * mF)
    ctx.globalAlpha = 0.9
    ctx.drawImage(nebula, -NEB_EXTENT / 2, -NEB_EXTENT / 2, NEB_EXTENT, NEB_EXTENT)
    ctx.restore()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalAlpha = 1
  }

  // ===== 背景漂浮小星（缓慢漂移的细节层） =====
  if (driftStars.length) {
    if (additive) ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = '#c9d7ff'
    for (const d of driftStars) {
      const ang = d.a0 + d.om * t
      const rad = d.r0 + Math.sin(t * 0.26 + d.ph) * 7
      const pt = proj(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.94)
      if (pt.x < -20 || pt.x > w + 20 || pt.y < -20 || pt.y > h + 20) continue
      const tw = 0.72 + 0.28 * Math.sin(t * d.tw + d.ph)
      ctx.globalAlpha = d.alpha * tw * (themeIsLight ? 0.5 : 1)
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, d.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  const core = proj(0, 0)

  // 星系核辉光（扁椭圆多层）
  if (additive) ctx.globalCompositeOperation = 'lighter'
  ctx.save()
  ctx.translate(core.x, core.y)
  ctx.scale(1, TILT)
  const kclamp = Math.max(view.k, 0.4)
  const glowLayers: [number, string][] = [
    [30 * kclamp, 'rgba(255, 255, 255, 0.9)'],
    [85 * kclamp, 'rgba(207, 224, 255, 0.45)'],
    [200 * kclamp, 'rgba(139, 166, 235, 0.22)'],
    [400 * kclamp, 'rgba(90, 111, 208, 0.1)']
  ]
  for (const [r, color] of glowLayers) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'))
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
  ctx.globalAlpha = 1

  const hoverSet = highlightSet()
  const chapterFocus = activeChapter || hoverChapter
  const memberSet = chapterFocus && chapterByTopic.has(chapterFocus) ? new Set(chapterByTopic.get(chapterFocus)!.members) : null

  // ===== 文档间关系连线（清晰弧线：宽辉光底 + 细亮芯） =====
  for (const e of props.edges) {
    const a = sim.get(e.source)
    const b = sim.get(e.target)
    if (!a || !b) continue
    const pa = proj(a.x, a.y)
    const pb = proj(b.x, b.y)
    const visible = !props.visible || (props.visible.has(e.source) && props.visible.has(e.target))
    const highlighted = !!hoverSet && hoverSet.has(e.source) && hoverSet.has(e.target)
    const chapterDim = !!memberSet && !(memberSet.has(e.source) && memberSet.has(e.target))
    const ghost = !visible
    if (!ghost && (pa.x < -80 || pa.x > w + 80) && (pb.x < -80 || pb.x > w + 80)) continue
    const dimF = chapterDim && !highlighted ? 0.25 : 1

    // 弧线中点（固定垂直偏移，形状稳定不闪）
    const mx = (pa.x + pb.x) / 2
    const my = (pa.y + pb.y) / 2
    const dx = pb.x - pa.x
    const dy = pb.y - pa.y
    const len = Math.hypot(dx, dy) || 1
    const bend = (edgeCurvature.get(e) || 0) * len
    const cx2 = mx - (dy / len) * bend
    const cy2 = my + (dx / len) * bend

    const color = highlighted ? '#ffd97e' : '#8fa8e0'
    if (e.kind === 'mention' && !highlighted) {
      ctx.globalAlpha = (ghost ? 0.03 : 0.12) * dimF
      ctx.lineWidth = 0.8
      ctx.setLineDash([3, 6])
    } else {
      // 辉光底
      ctx.globalAlpha = (ghost ? 0.04 : highlighted ? 0.5 : 0.16) * dimF
      ctx.lineWidth = highlighted ? 3.5 : 2.6
      ctx.strokeStyle = color
      ctx.beginPath()
      ctx.moveTo(pa.x, pa.y)
      ctx.quadraticCurveTo(cx2, cy2, pb.x, pb.y)
      ctx.stroke()
      // 细亮芯
      ctx.globalAlpha = (ghost ? 0.05 : highlighted ? 0.95 : 0.42) * dimF
      ctx.lineWidth = highlighted ? 1.3 : 0.9
      ctx.setLineDash([])
    }
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.moveTo(pa.x, pa.y)
    ctx.quadraticCurveTo(cx2, cy2, pb.x, pb.y)
    ctx.stroke()
    ctx.setLineDash([])
  }
  ctx.globalAlpha = 1

  // ===== 章节星 → 成员星的虚线（悬停或激活章节时） =====
  if (chapterFocus && memberSet) {
    const ch = chapterByTopic.get(chapterFocus)!
    const color = props.topicColors[ch.topic] || '#9db3e6'
    const pc = proj(ch.x, ch.y)
    for (const id of ch.members) {
      if (props.visible && !props.visible.has(id)) continue
      const ms = sim.get(id)
      if (!ms) continue
      const pm = proj(ms.x, ms.y)
      const ddx = pm.x - pc.x
      const ddy = pm.y - pc.y
      const dlen = Math.hypot(ddx, ddy) || 1
      const bend = dlen * 0.08
      const cx2 = (pc.x + pm.x) / 2 - (ddy / dlen) * bend
      const cy2 = (pc.y + pm.y) / 2 + (ddx / dlen) * bend
      ctx.setLineDash([5, 8])
      ctx.strokeStyle = color
      // 辉光底
      ctx.globalAlpha = 0.18
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(pc.x, pc.y)
      ctx.quadraticCurveTo(cx2, cy2, pm.x, pm.y)
      ctx.stroke()
      // 虚线芯
      ctx.globalAlpha = 0.62
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.moveTo(pc.x, pc.y)
      ctx.quadraticCurveTo(cx2, cy2, pm.x, pm.y)
      ctx.stroke()
      ctx.setLineDash([])
    }
    ctx.globalAlpha = 1
  }

  // ===== 文档星（每颗对应一篇真实文档，辉光与星核用章节色） =====
  for (const { id, s: ns } of simNodes) {
    const pt = proj(ns.x, ns.y)
    if (pt.x < -90 || pt.x > w + 90 || pt.y < -90 || pt.y > h + 90) continue
    const topicColor = props.topicColors[ns.topic] || '#9db3e6'
    const selected = props.selectedId === id
    const hovered = hoverId === id
    const matched = props.matched?.has(id) || false
    const inHoverSet = !hoverSet || hoverSet.has(id)
    const visible = !props.visible || props.visible.has(id)
    let nodeAlpha = visible ? (inHoverSet ? 1 : 0.22) : 0.08
    if (selected || hovered) nodeAlpha = 1

    const r = Math.max(1.8, ns.r * Math.max(view.k, 0.5) * 0.8)
    const strength = props.stars?.[id]
    if (strength !== undefined && visible) {
      ctx.globalAlpha = nodeAlpha * (strength > 0 ? 0.4 + strength * 0.6 : 0.95)
      ctx.strokeStyle = strength === 0 ? '#ffcf75' : strength < 0 ? '#c399ff' : '#73ffdf'
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, r + 4, 0, Math.PI * 2)
      ctx.stroke()
      if (!selected && !hovered) nodeAlpha *= 0.55 + Math.max(0, strength) * 0.45
    }
    const twinkle = selected || hovered ? 1 : 0.76 + 0.24 * Math.sin(t * ns.twinkle + ns.phase)
    const zoomClamp = Math.min(view.k, 1.5)
    const glowR = ns.r * (selected || hovered ? 8.5 : 6) * Math.max(zoomClamp, 0.5)
    ctx.globalAlpha = nodeAlpha * twinkle * (themeIsLight ? 0.5 : 0.9)
    ctx.drawImage(starSprite(topicColor), pt.x - glowR, pt.y - glowR, glowR * 2, glowR * 2)

    // 亮星衍射光芒（十字光针）
    if (ns.r >= 6 && !themeIsLight) {
      const spikeLen = glowR * 0.85
      const spikeAlpha = 0.28 * nodeAlpha * twinkle
      ctx.strokeStyle = `rgba(207, 224, 255, ${spikeAlpha})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(pt.x - spikeLen, pt.y)
      ctx.lineTo(pt.x + spikeLen, pt.y)
      ctx.moveTo(pt.x, pt.y - spikeLen)
      ctx.lineTo(pt.x, pt.y + spikeLen)
      ctx.stroke()
    }

    // 星核：章节色 + 白心
    ctx.globalAlpha = nodeAlpha
    ctx.fillStyle = topicColor
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = `rgba(255, 255, 255, ${selected || hovered ? 0.95 : 0.65})`
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r * 0.45, 0, Math.PI * 2)
    ctx.fill()

    // 选中 / 搜索命中环（脉冲）
    if (selected || matched) {
      ctx.globalCompositeOperation = 'source-over'
      const pulse = selected ? 4 + Math.sin(t * 3.2) * 1.6 : 4
      ctx.strokeStyle = selected ? '#ffd97e' : colorWithAlpha(topicColor, 0.9)
      ctx.globalAlpha = selected ? 0.9 : 0.8
      ctx.lineWidth = selected ? 1.6 : 1.3
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, r + pulse + 3, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1
      if (additive) ctx.globalCompositeOperation = 'lighter'
    }
    ctx.globalAlpha = 1

    // 标签
    const showLabel = view.k >= 0.85 || selected || hovered || matched || (hoverSet && hoverSet.has(id))
    if (showLabel) {
      ctx.globalCompositeOperation = 'source-over'
      const node = nodeMap.value.get(id)
      if (node) {
        ctx.font = selected || hovered ? '600 12px Inter, "PingFang SC", "Microsoft YaHei", sans-serif' : '11px Inter, "PingFang SC", "Microsoft YaHei", sans-serif'
        ctx.fillStyle = labelColor(selected || hovered ? 0.95 : inHoverSet ? 0.72 : 0.25)
        ctx.textAlign = 'center'
        const label = node.title.length > 14 ? node.title.slice(0, 13) + '…' : node.title
        ctx.fillText(label, pt.x, pt.y - r - 8)
      }
      if (additive) ctx.globalCompositeOperation = 'lighter'
    }
  }
  ctx.globalAlpha = 1

  // ===== 章节星（每章一颗大星，常显名称，点击展开成员虚线） =====
  for (const ch of chapters) {
    const pt = proj(ch.x, ch.y)
    if (pt.x < -140 || pt.x > w + 140 || pt.y < -140 || pt.y > h + 140) continue
    const color = props.topicColors[ch.topic] || '#9db3e6'
    const isActive = activeChapter === ch.topic
    const isHover = hoverChapter === ch.topic
    const chVisible = !props.visible || ch.members.some((mid) => props.visible!.has(mid))
    let nodeAlpha = chVisible ? 1 : 0.12
    if (chapterFocus && !isActive && !isHover) nodeAlpha *= 0.45
    const pulse = 1 + Math.sin(t * 1.3 + ch.phase) * 0.07
    const zoomClamp = Math.max(Math.min(view.k, 1.5), 0.5)
    const glowR = ch.r * (isActive || isHover ? 11 : 8.5) * pulse * zoomClamp

    ctx.globalAlpha = nodeAlpha * (themeIsLight ? 0.6 : 0.95)
    ctx.drawImage(starSprite(color), pt.x - glowR, pt.y - glowR, glowR * 2, glowR * 2)

    // 章节星衍射光芒
    if (!themeIsLight) {
      const spikeLen = glowR * (isActive || isHover ? 1.05 : 0.8)
      ctx.strokeStyle = `rgba(230, 238, 255, ${0.35 * nodeAlpha})`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(pt.x - spikeLen, pt.y)
      ctx.lineTo(pt.x + spikeLen, pt.y)
      ctx.moveTo(pt.x, pt.y - spikeLen)
      ctx.lineTo(pt.x, pt.y + spikeLen)
      ctx.stroke()
    }

    // 星核：章节色大核 + 白心
    ctx.globalAlpha = nodeAlpha
    const r = Math.max(4.5, ch.r * zoomClamp * 0.85)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, r * 0.5, 0, Math.PI * 2)
    ctx.fill()

    // 激活 / 悬停时的虚线交互环
    if (isActive || isHover) {
      ctx.globalCompositeOperation = 'source-over'
      const ringR = r + 8 + Math.sin(t * 3) * 1.8
      ctx.strokeStyle = color
      ctx.globalAlpha = 0.85
      ctx.lineWidth = 1.4
      ctx.setLineDash([4, 5])
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, ringR, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      if (additive) ctx.globalCompositeOperation = 'lighter'
    }

    // 章节名标签（常显，带成员数）
    ctx.globalCompositeOperation = 'source-over'
    ctx.font = '600 13px Inter, "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.fillStyle = labelColor(isActive || isHover ? 0.98 : 0.78)
    ctx.textAlign = 'center'
    const caption = w < 600 ? ch.topic : `${ch.topic} · ${ch.members.length}`
    const pad = ctx.measureText(caption).width / 2 + 6
    ctx.shadowColor = "#020616"
    ctx.shadowBlur = 5
    ctx.fillText(caption, Math.max(pad, Math.min(w-pad, pt.x)), pt.y - r - 12)
    ctx.shadowBlur = 0
    if (additive) ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 1
  }
  ctx.globalCompositeOperation = 'source-over'

  // 流星
  ctx.globalCompositeOperation = 'lighter'
  for (const m of meteors) {
    const p = m.age / m.life
    const fade = Math.sin(Math.PI * p)
    const tail = 0.16
    const gx = m.x - m.vx * tail
    const gy = m.y - m.vy * tail
    const grad = ctx.createLinearGradient(m.x, m.y, gx, gy)
    grad.addColorStop(0, `rgba(255, 250, 235, ${0.85 * fade})`)
    grad.addColorStop(1, 'rgba(255, 250, 235, 0)')
    ctx.strokeStyle = grad
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(m.x, m.y)
    ctx.lineTo(gx, gy)
    ctx.stroke()
    ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * fade})`
    ctx.beginPath()
    ctx.arc(m.x, m.y, 1.6, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
}

function colorWithAlpha(color: string, a: number): string {
  if (color.startsWith('#')) {
    const r = parseInt(color.slice(1, 3), 16)
    const g = parseInt(color.slice(3, 5), 16)
    const b = parseInt(color.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, ${a})`
  }
  return color
}

function highlightSet(): Set<string> | null {
  // 文档星悬停优先展示其邻接关系
  if (hoverId) {
    const set = new Set([hoverId])
    const neighbors = adjacency.get(hoverId)
    if (neighbors) for (const nb of neighbors) set.add(nb)
    return set
  }
  const chTopic = hoverChapter || activeChapter
  if (chTopic && chapterByTopic.has(chTopic)) {
    return new Set(chapterByTopic.get(chTopic)!.members)
  }
  const focus = props.selectedId
  if (!focus) return null
  const set = new Set([focus])
  const neighbors = adjacency.get(focus)
  if (neighbors) for (const nb of neighbors) set.add(nb)
  return set
}

const nodeMap = computed(() => new Map(props.nodes.map((n) => [n.id, n])))

// ---- 交互 ----

let hoverId: string | null = null
let dragging: { kind: 'node' | 'pan'; id?: string; startX: number; startY: number; lastX: number; lastY: number; moved: boolean } | null = null
let downChapter: string | null = null

const activePointers = new Map<number, { x: number; y: number }>()
let pinch: { dist0: number; k0: number; mid0: { x: number; y: number }; tx0: number; ty0: number } | null = null

function hitTest(sx: number, sy: number): { kind: 'doc' | 'chapter'; id: string } | null {
  const cv = canvas.value
  if (!cv) return null
  // 章节星优先（更大、绘制在最上层）
  let bestCh: string | null = null
  let bestChD = Infinity
  for (const ch of chapters) {
    const pt = planeToScreen(ch.x, ch.y, cv.clientWidth, cv.clientHeight)
    const d = Math.hypot(sx - pt.x, sy - pt.y)
    const threshold = Math.max(15, ch.r * view.k + 11)
    if (d < threshold && d < bestChD) {
      bestCh = ch.topic
      bestChD = d
    }
  }
  if (bestCh) return { kind: 'chapter', id: bestCh }
  let best: string | null = null
  let bestD = Infinity
  for (const { id, s } of simNodes) {
    const pt = planeToScreen(s.x, s.y, cv.clientWidth, cv.clientHeight)
    const d = Math.sqrt((sx - pt.x) ** 2 + (sy - pt.y) ** 2)
    const threshold = Math.max(11, s.r * view.k + 7)
    if (d < threshold && d < bestD) {
      best = id
      bestD = d
    }
  }
  return best ? { kind: 'doc', id: best } : null
}

function onPointerDown(event: PointerEvent) {
  const cv = canvas.value
  if (!cv) return
  cv.setPointerCapture(event.pointerId)
  const rect = cv.getBoundingClientRect()
  activePointers.set(event.pointerId, { x: event.clientX - rect.left, y: event.clientY - rect.top })

  if (activePointers.size === 2) {
    const [p1, p2] = [...activePointers.values()]
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y)
    pinch = {
      dist0: Math.max(20, dist),
      k0: view.k,
      mid0: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 },
      tx0: view.tx,
      ty0: view.ty
    }
    dragging = null
    hoverId = null
    hoverChapter = null
    return
  }

  const sx = event.clientX - rect.left
  const sy = event.clientY - rect.top
  const hit = hitTest(sx, sy)
  downChapter = null
  if (hit && hit.kind === 'doc') {
    const sn = sim.get(hit.id)!
    dragging = { kind: 'node', id: hit.id, startX: sx, startY: sy, lastX: sx, lastY: sy, moved: false }
    sn.fixed = true
    reheat(0.5)
  } else if (hit && hit.kind === 'chapter') {
    // 章节星不可拖拽：按平移处理，抬起时若未移动则切换章节展开
    downChapter = hit.id
    dragging = { kind: 'pan', startX: sx, startY: sy, lastX: sx, lastY: sy, moved: false }
  } else {
    dragging = { kind: 'pan', startX: sx, startY: sy, lastX: sx, lastY: sy, moved: false }
  }
}

function onPointerMove(event: PointerEvent) {
  const cv = canvas.value
  if (!cv) return
  const rect = cv.getBoundingClientRect()
  const sx = event.clientX - rect.left
  const sy = event.clientY - rect.top

  if (activePointers.has(event.pointerId)) {
    activePointers.set(event.pointerId, { x: sx, y: sy })
  }

  if (pinch && activePointers.size >= 2) {
    const [p1, p2] = [...activePointers.values()]
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y)
    const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }
    const k2 = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, (pinch.k0 * dist) / pinch.dist0))
    view.k = k2
    view.tx = mid.x - ((pinch.mid0.x - pinch.tx0) * k2) / pinch.k0
    view.ty = mid.y - ((pinch.mid0.y - pinch.ty0) * k2) / pinch.k0
    targetView = null
    return
  }

  if (dragging) {
    const dx = sx - dragging.lastX
    const dy = sy - dragging.lastY
    dragging.lastX = sx
    dragging.lastY = sy
    if (Math.abs(sx - dragging.startX) > 4 || Math.abs(sy - dragging.startY) > 4) dragging.moved = true
    if (dragging.kind === 'node' && dragging.id) {
      const prev = screenToPlane(dragging.lastX - dx, dragging.lastY - dy, cv.clientWidth, cv.clientHeight)
      const cur = screenToPlane(sx, sy, cv.clientWidth, cv.clientHeight)
      const sn = sim.get(dragging.id)!
      sn.x += cur.x - prev.x
      sn.y += cur.y - prev.y
      sn.vx = 0
      sn.vy = 0
      reheat(0.3)
    } else {
      view.tx += dx
      view.ty += dy
      targetView = null
    }
    return
  }

  const hit = hitTest(sx, sy)
  const newHoverId = hit?.kind === 'doc' ? hit.id : null
  const newHoverCh = hit?.kind === 'chapter' ? hit.id : null
  if (newHoverId !== hoverId || newHoverCh !== hoverChapter) {
    hoverId = newHoverId
    hoverChapter = newHoverCh
    cv.style.cursor = hit ? 'pointer' : 'grab'
  }
}

function onPointerUp(event: PointerEvent) {
  const cv = canvas.value
  if (!cv) return
  activePointers.delete(event.pointerId)
  if (pinch && activePointers.size < 2) pinch = null
  if (!dragging) {
    downChapter = null
    return
  }
  if (dragging.kind === 'node' && dragging.id) {
    if (!dragging.moved) {
      emit('select', dragging.id)
    }
  } else if (downChapter && !dragging.moved) {
    // 点击章节星：切换展开该章节的成员虚线，并轻推向它
    activeChapter = activeChapter === downChapter ? null : downChapter
    if (activeChapter) focusChapter(activeChapter)
  }
  downChapter = null
  dragging = null
}

function onDoubleClick(event: MouseEvent) {
  const cv = canvas.value
  if (!cv) return
  const rect = cv.getBoundingClientRect()
  const hit = hitTest(event.clientX - rect.left, event.clientY - rect.top)
  if (hit && hit.kind === 'doc') {
    emit('select', hit.id)
    focusNode(hit.id)
  }
}

function onWheel(event: WheelEvent) {
  event.preventDefault()
  const cv = canvas.value
  if (!cv) return
  const rect = cv.getBoundingClientRect()
  const cx = event.clientX - rect.left
  const cy = event.clientY - rect.top
  const k2 = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, view.k * Math.exp(-event.deltaY * 0.0012)))
  view.tx = cx - ((cx - view.tx) * k2) / view.k
  view.ty = cy - ((cy - view.ty) * k2) / view.k
  view.k = k2
  targetView = null
}

// ---- 对外方法 ----

function zoomBy(factor: number) {
  targetView = { k: Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, view.k * factor)), tx: view.tx, ty: view.ty }
  const cv = canvas.value
  if (cv) {
    const w = cv.clientWidth
    const h = cv.clientHeight
    targetView.tx = w / 2 - ((w / 2 - view.tx) * targetView.k) / view.k
    targetView.ty = h / 2 - ((h / 2 - view.ty) * targetView.k) / view.k
  }
}

function resetView() {
  const cv = canvas.value
  targetView = { k: 0.55, tx: cv ? cv.clientWidth / 2 : 0, ty: cv ? cv.clientHeight / 2 : 0 }
  activeChapter = null
  hoverChapter = null
  for (const [, s] of sim) {
    s.fixed = false
    s.vx = 0
    s.vy = 0
  }
  reheat(0.6)
}

function focusNode(id: string, k = 1.6) {
  const sn = sim.get(id)
  const cv = canvas.value
  if (!sn || !cv) return
  const pt = planeToScreen(sn.x, sn.y, cv.clientWidth, cv.clientHeight)
  // 世界坐标（投影空间）解算居中位置
  const rx = (pt.x - view.tx) / view.k
  const ry = (pt.y - view.ty) / view.k
  targetView = { k, tx: cv.clientWidth / 2 - rx * k, ty: cv.clientHeight / 2 - ry * k }
}

function focusChapter(topic: string, k = 0.95) {
  const ch = chapterByTopic.get(topic)
  const cv = canvas.value
  if (!ch || !cv) return
  const pt = planeToScreen(ch.x, ch.y, cv.clientWidth, cv.clientHeight)
  const rx = (pt.x - view.tx) / view.k
  const ry = (pt.y - view.ty) / view.k
  targetView = { k, tx: cv.clientWidth / 2 - rx * k, ty: cv.clientHeight / 2 - ry * k }
}

function fitView() {
  if (!simNodes.length || !canvas.value) return
  const cv = canvas.value
  const c = Math.cos(diskAngle)
  const s = Math.sin(diskAngle)
  // 用确定性布局（成员位 + 章节星位）计算边界，避免力学收敛过程中的偏移
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const acc = (x: number, y: number) => {
    const rx = x * c - y * s
    const ry = (x * s + y * c) * TILT
    minX = Math.min(minX, rx)
    maxX = Math.max(maxX, rx)
    minY = Math.min(minY, ry)
    maxY = Math.max(maxY, ry)
  }
  for (const home of simHome.values()) acc(home.x, home.y)
  for (const ch of chapters) acc(ch.x, ch.y)
  const w = cv.clientWidth
  const h = cv.clientHeight
  const k = Math.min(2, Math.max(ZOOM_MIN, Math.min((w - 48) / (maxX - minX + 200), h / (maxY - minY + 200))))
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  targetView = { k, tx: w / 2 - cx * k, ty: h / 2 - cy * k }
}

defineExpose({ zoomBy, resetView, focusNode, fitView, focusChapter })

// ---- 循环 ----

let rafId = 0

function spawnMeteor(nowSec: number) {
  const cv = canvas.value
  if (!cv) return
  const w = cv.clientWidth
  const angle = Math.PI * (0.6 + Math.random() * 0.25)
  const speed = 750 + Math.random() * 550
  meteors.push({
    x: w * (0.35 + Math.random() * 0.6),
    y: -20 + Math.random() * cv.clientHeight * 0.25,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    age: 0,
    life: 0.9 + Math.random() * 0.6
  })
  nextMeteorAt = nowSec + 6 + Math.random() * 8
}

function loop(nowMs: number) {
  rafId = requestAnimationFrame(loop)
  const now = nowMs / 1000
  const dt = Math.min(0.05, lastFrameTime ? now - lastFrameTime : 0.016)
  lastFrameTime = now

  diskAngle += DISK_SPIN * dt
  if (alpha > 0) tick()

  if (now >= nextMeteorAt && meteors.length < 2 && !themeIsLight) spawnMeteor(now)
  for (const m of meteors) {
    m.age += dt
    m.x += m.vx * dt
    m.y += m.vy * dt
  }
  meteors = meteors.filter((m) => m.age < m.life)

  if (targetView) {
    view.k += (targetView.k - view.k) * 0.16
    view.tx += (targetView.tx - view.tx) * 0.16
    view.ty += (targetView.ty - view.ty) * 0.16
    if (Math.abs(targetView.k - view.k) < 0.002 && Math.abs(targetView.tx - view.tx) < 0.5 && Math.abs(targetView.ty - view.ty) < 0.5) {
      view = { ...targetView }
      targetView = null
    }
  }
  draw(nowMs)
}

function resize() {
  const cv = canvas.value
  if (!cv) return
  const dpr = window.devicePixelRatio || 1
  cv.width = Math.round(cv.clientWidth * dpr)
  cv.height = Math.round(cv.clientHeight * dpr)
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  buildGraph()
  if (space.value) orbit = createOrbit(space.value, TILT)
  if (!orbit) buildNebula()
  resize()
  // 视图初始化：世界原点置于画布中心
  const cv = canvas.value
  if (cv) view = { k: 0.55, tx: cv.clientWidth / 2, ty: cv.clientHeight / 2 }
  resizeObserver = new ResizeObserver(resize)
  if (container.value) resizeObserver.observe(container.value)
  cv?.addEventListener('wheel', onWheel, { passive: false })
  rafId = requestAnimationFrame(loop)
  setTimeout(fitView, 60)
})

onBeforeUnmount(() => {
  orbit?.dispose()
  cancelAnimationFrame(rafId)
  resizeObserver?.disconnect()
  canvas.value?.removeEventListener('wheel', onWheel)
})

watch(() => props.nodes, buildGraph)
watch(
  () => [props.visible, props.matched, props.selectedId],
  () => {}
)
</script>

<template>
  <div ref="container" class="galaxy-canvas-wrap">
    <canvas ref="space" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none" />
    <canvas style="position:relative"
      ref="canvas"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @dblclick="onDoubleClick"
    />
  </div>
</template>

<style scoped>
.galaxy-canvas-wrap {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

canvas {
  width: 100%;
  height: 100%;
  display: block;
  cursor: grab;
  touch-action: none;
}
</style>
