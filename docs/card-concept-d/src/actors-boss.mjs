// 星海拾忆 · 第四弹「失序图书馆」· 其余六区首领（400×400 透明底，五态 × 双风格）
// 01 千层寄居蟹 · 03 旋枝棋后 · 04 昨日测绘师 · 05 三时司钟人 · 06 霜邮总长 · 07 空白装订师
import { bracket } from './w4lib.mjs'
import { actorHelpers } from './w4lib.mjs'

/* ---------- 通用小件 ---------- */
const eyeStd = (k, x, y, r = 7, px = 0, c = 'white') => k.circle(x, y, r, c, { sw: 1.8, hatch: false }) + k.circle(x + px, y, r * 0.46, 'charcoal', { sw: 0.8, hatch: false })
const eyeX = (k, x, y, r = 7, c = 'coral') => k.L(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, c, 3)
const eyeLine = (k, x, y, r = 7, c = 'gray') => k.L(`M${x - r} ${y}H${x + r}`, c, 3)
const hitStar = (k, x, y, c = 'coralL') => k.rays(x, y, 15, 54, 9, c, 3, { op: 0.85 }) + k.star4(x, y, 13, 'white', 0, { sw: 1.8 })
const atkArc = (k, d, c = 'coral') => k.L(d, c, 5.5, { op: 0.85 }) + k.L(d, 'white', 1.8, { op: 0.7 })
const dust = (k, x, y, s = 0.5) => k.cloud(x, y, s, 'gray', { op: k.day ? 0.3 : 0.18 })

/* ============================== 01 首领 · 千层寄居蟹 ============================== */
export function drawHermit(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, G } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-6, -8, -3], attack: [8, -2, 4], hit: [-14, 3, -8], death: [2, 8, 9] }[state]
  let s = shadow(200 + px * 0.4, 366, 118, 16)

  const shellArcs = (cx, cy, r, c, sw, o = {}) => {
    const gap = r * 0.55
    return bracket(k, cx - gap, cy, r, 'L', c, sw, o) + bracket(k, cx + gap, cy, r, 'R', c, sw, o)
  }

  /* ---- 三层括号壳 ---- */
  const LAYERS = [
    { r: 108, x: 0, y: -116, fill: day ? 'kraft' : 'coral', ridge: day ? 'ink' : 'coralL', knob: 'gold' },
    { r: 82, x: 6, y: -136, fill: day ? 'coralL' : 'lilac', ridge: day ? 'ink' : 'lilacL', knob: 'goldL' },
    { r: 56, x: 10, y: -152, fill: day ? 'goldL' : 'gold', ridge: day ? 'ink' : 'goldL', knob: 'coral' },
  ]
  const layer = (ly, i) => {
    let g = ell(ly.x, ly.y, ly.r, ly.r * 0.95, ly.fill, { sw: 2.6, op: day ? 1 : 0.46 })
    if (!day) g += glow('M' + (ly.x - ly.r) + ' ' + ly.y + 'A' + ly.r + ' ' + (ly.r * 0.95) + ' 0 1 1 ' + (ly.x + ly.r) + ' ' + ly.y, ly.fill, 2.4, 0.16)
    g += shellArcs(ly.x, ly.y, ly.r * 0.8, ly.ridge, 4.8 - i, { op: day ? 0.82 : 0.9 })
    g += shellArcs(ly.x, ly.y, ly.r * 0.56, ly.ridge, 3.4 - i * 0.5, { op: day ? 0.5 : 0.55 })
    g += circle(ly.x, ly.y - ly.r * 0.95, 4.6 - i, ly.knob, { sw: 1.6, hatch: false })
    g += circle(ly.x, ly.y + ly.r * 0.95, 4 - i, ly.knob, { sw: 1.6, hatch: false })
    return g
  }

  /* ---- 蟹身 ---- */
  const body = () => {
    let b = ''
    const legs = ['M-50 -34L-88 -4M-32 -28L-58 4M-70 -54L-108 -22', 'M50 -34L88 -4M32 -28L58 4M70 -54L108 -22']
    for (const g of legs) for (const d of g.split('M').filter(Boolean).map(v => 'M' + v)) {
      b += day ? L(d, 'ink', 7.4) + L(d, dead ? 'gray' : 'coral', 4.2) : L(d, dead ? 'gray' : 'coralL', 4.4, { op: 0.9 })
    }
    b += ell(0, -70, 68, 50, dead ? 'gray' : 'coral', { sw: 2.6, op: day ? 1 : 0.5 })
    b += ell(-8, -64, 44, 32, day ? 'coralL' : 'coralL', { sw: 2, op: day ? 0.85 : 0.32, hatch: false })
    b += L('M-36 -66Q0 -54 38 -66', day ? 'ink' : 'coralD', 2, { op: 0.5 }) + L('M-30 -48Q0 -38 30 -48', day ? 'ink' : 'coralD', 2, { op: 0.42 })
    return b
  }
  const pincer = (x, y, rot, sc, open = 0) => at(x, y, rot, sc,
    seg('M-6 0C10 -6 22 -2 28 0', 'coral', 8) +
    G(`rotate(${-open} 26 0)`, P('M20 -4C34 -34 74 -38 90 -12C72 -18 50 -10 34 4Z', day ? 'coral' : 'coral', { sw: 2.5, op: day ? 1 : 0.55 }) + L('M34 -8C50 -24 68 -26 80 -16', 'white', 2.4, { op: 0.6 })) +
    G(`rotate(${open} 26 0)`, P('M20 4C34 34 74 38 88 14C72 20 50 12 34 0Z', day ? 'coral' : 'coral', { sw: 2.5, op: day ? 1 : 0.55 })))
  const stalks = (dead) => {
    let g = ''
    g += L('M-22 -108C-28 -124 -26 -138 -24 -150', day ? 'ink' : 'coralL', 4.4)
    g += L('M18 -108C24 -124 24 -136 24 -148', day ? 'ink' : 'coralL', 4.4)
    const st = dead ? 'dead' : hit ? 'hit' : 'ok'
    for (const [ex, ey, pp] of [[-24, -156, -2], [24, -154, 2]]) {
      if (st === 'dead') g += eyeLine(k, ex, ey, 7)
      else if (st === 'hit') g += eyeX(k, ex, ey, 8)
      else g += eyeStd(k, ex, ey, 9, pp)
    }
    return g
  }

  if (!dead) {
    let shells = layer(LAYERS[0], 0) + layer(LAYERS[1], 1) + layer(LAYERS[2], 2)
    if (hit) shells += L('M54 -178L44 -160L58 -150L48 -132', day ? 'ink' : 'white', 3) + L('M78 -118L66 -110L76 -98', day ? 'ink' : 'white', 2.4)
    let b = shells + body() + stalks(false)
    // 左右螯
    b += pincer(-64, -84, 196, 0.82, chg ? 24 : 12)
    b += pincer(64, -92, atk ? -10 : -26, atk ? 1.12 : 0.92, chg ? 30 : atk ? 26 : 14)
    if (atk) b += at(78, -96, -12, 1, star4(40, -10, 7, 'goldL', 0, { sw: 1.4 }))
    if (chg) {
      b += ellRing(8, -190, 46, 40, 0, 'goldL', 2.6, { dash: '7 6', op: 0.9 })
      b += shellArcs(8, -190, 30, 'goldL', 3.4, { dash: '5 5', op: 0.85 })
      b += `<text x="8" y="-184" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${day ? '#a56b1f' : '#ffe9b0'}">4</text>`
    }
    s += at(200 + px, 352 + py, pr, 1, b)
  } else {
    // 阵亡：三层壳散落、蟹身翻倒
    const loose = (ly, i, x, y, rot, sc) => at(x, y, rot, sc, layer(ly, i))
    s += at(200 + px, 352 + py, pr, 1, '')
    s += loose(LAYERS[0], 0, 118, 236, -24, 0.7)
    s += loose(LAYERS[1], 1, 302, 262, 20, 0.66)
    s += loose(LAYERS[2], 2, 216, 150, 36, 0.6)
    s += at(238, 330, 18, 0.92, body() + pincer(-64, -84, 188, 0.8, 6) + pincer(64, -92, 30, 0.86, 6) + stalks(true))
    s += dust(k, 120, 320, 0.5) + dust(k, 320, 320, 0.44)
    s += spark(158, 178, 4, 'goldL') + spark(344, 210, 3.4, 'white') + star4(96, 260, 5, 'gold', 0)
  }

  /* ---- 状态特效 ---- */
  if (chg) { s += halo(204, 196, 128, 'gold', 0.45) + rays(204, 180, 36, 62, 10, 'goldL', 2.4, { op: 0.6 }) + spark(108, 148, 4, 'goldL') + spark(300, 168, 4, 'white') }
  if (atk) {
    s += atkArc(k, 'M300 218Q356 240 372 300', 'coral') + atkArc(k, 'M292 246Q334 266 346 306', 'coralL')
    s += rays(352, 286, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(352, 286, 11, 'white', 0, { sw: 1.6 })
    s += L('M92 236L54 230M100 264L64 268', 'white', 2.2, { op: 0.4 })
  }
  if (hit) {
    s += hitStar(k, 204, 214) + L('M110 170L96 160M102 190L84 190M306 300L322 310', day ? 'ink' : 'white', 2.4, { op: 0.55 })
    s += spark(146, 134, 4, 'goldL') + spark(288, 300, 3.4, 'white')
  }
  if (!dead && !hit) s += spark(320, 148, 3.4, 'goldL') + spark(96, 296, 3, 'white')
  return s
}

/* ============================== 03 首领 · 旋枝棋后 ============================== */
export function drawQueen(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, cube, G } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-5, -8, -3], attack: [8, -3, 4], hit: [-14, 2, -8], death: [2, 12, 12] }[state]
  let s = shadow(200 + px * 0.4, 366, 104, 15)

  const RED = day ? 'coral' : 'coral', DARK = day ? 'charcoal' : 'plum'
  // 棋子冠三枚：车 / 后 / 马
  const rook = (x, y, sc) => at(x, y, 0, sc,
    P('M-13 0H13V-22H-13Z', 'silver', { sw: 2.2, op: day ? 1 : 0.55 }) +
    P('M-16 -22H-8V-32H-3V-22H3V-32H8V-22H16V-34H-16Z', 'silver', { sw: 2.2, op: day ? 1 : 0.55 }) +
    L('M-9 -10H9', 'ink', 1.6, { op: 0.4 }))
  const queenP = (x, y, sc) => at(x, y, 0, sc,
    P('M-14 0H14V-20H-14Z', 'gold', { sw: 2.2, op: day ? 1 : 0.55 }) +
    P('M-16 -20L-20 -40L-8 -30L0 -46L8 -30L20 -40L16 -20Z', 'gold', { sw: 2.2, op: day ? 1 : 0.55 }) +
    circle(0, -48, 4, 'coral', { sw: 1.6, hatch: false }) + circle(-20, -42, 3, 'coral', { sw: 1.4, hatch: false }) + circle(20, -42, 3, 'coral', { sw: 1.4, hatch: false }) +
    L('M-10 -10H10', 'ink', 1.6, { op: 0.4 }))
  const knight = (x, y, sc) => at(x, y, 0, sc,
    P('M-14 0H14V-18H-14Z', 'lilacL', { sw: 2.2, op: day ? 1 : 0.5 }) +
    P('M-13 -18C-18 -32 -8 -44 4 -46L12 -52L10 -40C16 -34 16 -24 12 -18Z', 'lilacL', { sw: 2.2, op: day ? 1 : 0.5 }) +
    circle(-2, -34, 2.4, RED, { sw: 1.2, hatch: false }) + L('M2 -44L6 -38', 'ink', 1.8, { op: 0.6 }))

  // 旋转虚线环（背后）
  const spin = (op, c, sw = 2.6) => {
    let g = ellRing(0, -150, 150, 46, -8, c, sw, { dash: '12 9', op })
    const [ax, ay] = [150 * Math.cos(-0.52), 46 * Math.sin(-0.52)]
    g += at(ax, ay - 8, 52, 1, L('M-11 -7L0 0L-11 7', c, sw + 0.6, { op }))
    return g
  }

  let b = ''
  if (!dead) {
    b += spin(chg ? 0.95 : atk ? 0.85 : 0.55, day ? 'coral' : 'coralL', chg ? 3.2 : 2.6)
    // 棋后袍（底座 + 棋身）
    b += P('M-58 0C-54 -40 -40 -84 -30 -116H30C40 -84 54 -40 58 0Z', DARK, { sw: 2.6, op: day ? 0.96 : 0.62 })
    b += P('M-52 -4H52V-20H-52Z', 'gold', { sw: 2.2, op: day ? 1 : 0.6 })
    // 朱红胸甲 + 棋盘格裙边
    b += P('M-34 -96C-34 -122 -22 -138 0 -138C22 -138 34 -122 34 -96C24 -84 12 -80 0 -80C-12 -80 -24 -84 -34 -96Z', RED, { sw: 2.4, op: day ? 1 : 0.55 })
    for (let i = 0; i < 5; i++) {
      const yy = -34 - (i % 2) * 14
      b += P(rectD(-44 + i * 16, yy, 8, 8, 1), (i + (i % 2)) % 2 ? 'coralL' : 'silver', { sw: 1.4, opacity: 1, hatch: false, op: day ? 0.85 : 0.4 })
    }
    b += L('M0 -136V-84', 'ink', 2, { op: 0.4 }) + L('M-22 -104H22', 'goldL', 2.4, { op: 0.8 }) + circle(0, -104, 5, 'gold', { sw: 1.6, hatch: false })
    // 左侧枝臂（静止）与暗色棋格肩
    b += seg('M-32 -124C-58 -126 -74 -102 -70 -74', 'charcoal', 6) + seg('M-70 -74C-72 -58 -84 -52 -92 -56', 'coral', 6)
    b += circle(-92, -56, 7, RED, { sw: 1.8, hatch: false }) + circle(-70, -74, 6, 'gold', { sw: 1.6, hatch: false })
    // 右侧枝臂：攻击时前伸
    const armR = atk ? 'M32 -124C66 -132 96 -128 122 -132' : chg ? 'M32 -124C56 -150 58 -184 42 -204' : 'M32 -124C58 -116 78 -96 82 -70'
    b += seg(armR, 'charcoal', 6)
    const hx = atk ? 122 : chg ? 42 : 82, hy = atk ? -132 : chg ? -204 : -70
    b += circle(hx, hy, 7, RED, { sw: 1.8, hatch: false })
    b += at(hx, hy, atk ? -6 : chg ? -30 : 8, atk ? 0.9 : 0.78, cube(0, 0, 13, 8, chg ? 'gold' : 'coralL', { op: day ? 1 : 0.6 }))
    // 头（棋子椭圆）
    b += ell(0, -176, 26, 30, 'paper', { sw: 2.4, op: day ? 1 : 0.62 })
    b += P('M-27 -186C-22 -204 22 -204 27 -186L24 -180H-24Z', 'silver', { sw: 2.2, op: day ? 1 : 0.6 })
    if (hit) b += eyeX(k, -10, -172, 7) + eyeX(k, 10, -172, 7)
    else {
      b += circle(-10, -172, 5.4, day ? 'charcoal' : 'coral', { sw: 1.4, hatch: false }) + circle(10, -172, 5.4, day ? 'charcoal' : 'coral', { sw: 1.4, hatch: false })
      b += L('M-5 -160Q0 -156 5 -160', 'ink', 2, { op: 0.6 })
    }
    b += circle(-10, -172, 1.6, 'white', { sw: 0.6, hatch: false }) + circle(10, -172, 1.6, 'white', { sw: 0.6, hatch: false })
    // 皇冠三枚棋子
    b += P('M-30 -202H30V-212H-30Z', 'gold', { sw: 2.2, op: day ? 1 : 0.6 })
    b += rook(-23, -212, 0.62) + queenP(0, -212, 0.72) + knight(23, -212, 0.6)
    if (chg) b += halo(0, -232, 74, 'gold', 0.7)
    if (chg) b += halo(0, -110, 100, 'coral', 0.36) + ellRing(0, -150, 164, 52, -8, 'goldL', 2.4, { dash: '4 7', op: 0.8 }) + rays(0, -234, 34, 58, 9, 'goldL', 2.2, { op: 0.6 })
    s += at(200 + px, 354 + py, pr, 1, b)
  } else {
    // 阵亡：袍身倾倒，三枚棋子落地
    s += at(206, 348, 72, 0.9,
      P('M-58 0C-54 -40 -40 -84 -30 -116H30C40 -84 54 -40 58 0Z', DARK, { sw: 2.6, op: day ? 0.9 : 0.5 }) +
      P('M-52 -4H52V-20H-52Z', 'gold', { sw: 2.2, op: day ? 0.9 : 0.5 }) +
      ell(0, -176, 26, 30, 'paper', { sw: 2.4, op: day ? 0.9 : 0.5, hatch: false }) +
      eyeLine(k, -10, -172, 7) + eyeLine(k, 10, -172, 7) +
      L('M-30 -202H30', 'gold', 5, { op: 0.6 }))
    s += at(94, 344, -18, 0.8, P('M-16 -34H-8V-22H-3V-34H3V-22H8V-34H16V0H-16Z', 'silver', { sw: 2.2, op: 0.85 }))
    s += at(292, 340, 24, 0.8, P('M-14 0H14V-20H-14Z', 'gold', { sw: 2.2, op: 0.85 }) + P('M-16 -20L-20 -40L-8 -30L0 -46L8 -30L20 -40L16 -20Z', 'gold', { sw: 2.2, op: 0.85 }))
    s += at(328, 336, 78, 0.72, P('M-14 0H14V-18H-14Z', 'lilacL', { sw: 2.2, op: 0.8 }) + P('M-13 -18C-18 -32 -8 -44 4 -46L12 -52L10 -40C16 -34 16 -24 12 -18Z', 'lilacL', { sw: 2.2, op: 0.8 }))
    s += dust(k, 150, 320, 0.46) + dust(k, 300, 300, 0.4)
    s += spark(70, 300, 4, 'goldL') + spark(340, 286, 3.4, 'white') + star4(62, 246, 5, 'gold', 0)
  }

  if (chg) { s += spark(96, 140, 4, 'goldL') + spark(310, 130, 4, 'coralL') + star4(84, 236, 5, 'goldL', 0, { sw: 1.4 }) }
  if (atk) {
    s += atkArc(k, 'M296 168Q358 190 374 250', 'coral') + atkArc(k, 'M288 200Q336 218 346 262', 'coralL')
    s += rays(358, 250, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(358, 250, 11, 'white', 0, { sw: 1.6 })
    s += L('M96 232L62 226M104 258L72 262', 'white', 2.2, { op: 0.4 })
  }
  if (hit) { s += hitStar(k, 196, 200, 'coralL') + spark(120, 128, 4, 'goldL') + spark(302, 300, 3.4, 'white') }
  if (!dead && !hit) s += spark(322, 170, 3.4, 'goldL') + spark(78, 300, 3, 'white')
  return s
}

/* ============================== 04 首领 · 昨日测绘师 ============================== */
export function drawSurveyor(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, crystal } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-5, -7, -3], attack: [7, -2, 4], hit: [-13, 3, -7], death: [0, 14, 10] }[state]
  let s = shadow(200 + px * 0.4, 366, 108, 15)

  // 三支测深笔（不同长度）
  const pole = (x, y, h, c, bob, tip = 'gold') => {
    let g = ''
    g += day ? L(`M${x} ${y}V${y - h}`, 'ink', 7.4) + L(`M${x} ${y}V${y - h}`, c, 4.6) : L(`M${x} ${y}V${y - h}`, c, 4.8, { op: 0.9 }) + glow(`M${x} ${y}V${y - h}`, c, 3.4, 0.22)
    for (let i = 1; i <= Math.floor(h / 26); i++) {
      const yy = y - i * 26, w = i % 2 ? 7 : 4
      g += L(`M${x - w} ${yy}H${x + w}`, day ? 'ink' : 'white', 1.6, { op: 0.6 })
    }
    g += at(x, y - h, 0, 1, P('M0 0L-7 -12H7Z', c, { sw: 2 }))
    g += at(x, y + 12, 0, 1, circle(0, 0, 9, bob, { sw: 2, hatch: false }) + circle(-3, -3, 2.4, 'white', { sw: 0.8, hatch: false, op: 0.8 }))
    g += L(`M${x} ${y}V${y + 4}`, tip, 3)
    return g
  }

  if (!dead) {
    // 湖面分层线
    let b = ''
    for (let i = 0; i < 3; i++) b += ellRing(0, -6 + i * 14, 118 - i * 18, 10 - i * 2, 0, day ? 'blue' : 'blueL', 1.8, { dash: i % 2 ? '' : '6 6', op: 0.5 - i * 0.1 })
    // 测深笔（背后两支）
    b += pole(-84, -6, atk ? 176 : 162, day ? 'blue' : 'blue', 'coral')
    b += pole(-50, 0, atk ? 120 : 126, day ? 'silver' : 'silver', 'gold')
    b += pole(88, -4, atk ? 86 : 100, day ? 'blueL' : 'blueL', 'lilacL')
    // 外套
    b += P('M-48 0C-50 -40 -52 -78 -34 -104H34C52 -78 50 -40 48 0Z', day ? 'sky' : 'blueD', { sw: 2.6, op: day ? 0.98 : 0.55 })
    b += P('M-30 -100L0 -62L30 -100Z', 'paper', { sw: 2.2, op: day ? 1 : 0.55 })
    b += L('M0 -62V-6', 'ink', 2, { op: 0.4 }) + circle(0, -48, 4.6, 'gold', { sw: 1.6, hatch: false }) + circle(0, -32, 4.6, 'gold', { sw: 1.6, hatch: false })
    // 腰包与记录纸条
    b += P(rectD(-44, -64, 26, 22, 4), 'kraft', { sw: 2 }) + L('M-44 -56H-18', 'ink', 1.8, { op: 0.5 })
    b += at(24, -36, 8, 1, P('M-11 -22H11V18L5 12L0 18L-5 12L-11 18Z', 'paper', { sw: 2 }) + L('M-6 -12H6M-6 -4H6M-6 4H3', 'ink', 1.5, { op: 0.55 }))
    // 右臂握最长测深笔（攻击时前摆）
    const hand = atk ? [76, -92] : chg ? [64, -120] : [62, -78]
    b += seg(`M36 -98C${(36 + hand[0]) / 2 + 10} ${-104} ${hand[0] - 8} ${hand[1] - 4} ${hand[0]} ${hand[1]}`, day ? 'blueD' : 'blue', 8)
    b += circle(hand[0], hand[1], 9, 'peach', { sw: 2 })
    const p3x = atk ? 118 : 70, p3h = atk ? 150 : 176
    b += pole(p3x, atk ? -126 : -112, p3h, day ? 'blueD' : 'blue', 'gold')
    if (atk) b += at(118, -262, 0, 1, star4(17, 0, 8, 'goldL', 0, { sw: 1.6 }))
    // 头 + 宽檐帽
    b += circle(0, -132, 28, 'peach', { sw: 2.4, op: day ? 1 : 0.7 })
    b += P('M-40 -148C-40 -172 -18 -182 0 -182C18 -182 40 -172 40 -148C22 -142 -22 -142 -40 -148Z', day ? 'blueD' : 'blue', { sw: 2.4, op: day ? 1 : 0.6 })
    b += P('M-68 -144C-34 -154 34 -154 68 -144C40 -132 -40 -132 -68 -144Z', day ? 'blue' : 'blueD', { sw: 2.4, op: day ? 1 : 0.55 })
    b += L('M-38 -160C-14 -168 14 -168 38 -160', 'goldL', 3, { op: 0.85 })
    // 护目镜与眼
    if (hit) b += eyeX(k, -11, -130, 7) + eyeX(k, 11, -130, 7)
    else {
      b += circle(-11, -130, 9, day ? 'sky' : 'blueL', { sw: 2, hatch: false, op: day ? 0.95 : 0.4 }) + circle(11, -130, 9, day ? 'sky' : 'blueL', { sw: 2, hatch: false, op: day ? 0.95 : 0.4 })
      b += L('M-2 -130H2', 'ink', 3) + eyeStd(k, -11, -130, 4.4, 1.5) + eyeStd(k, 11, -130, 4.4, 1.5)
    }
    b += L('M-4 -116Q0 -112 4 -116', 'ink', 2, { op: 0.55 })
    if (chg) {
      b += halo(0, -150, 96, 'blue', 0.55) + ellRing(0, -196, 64, 20, -6, 'blueL', 2.4, { dash: '6 6', op: 0.9 })
      b += sphereDigit(k, 0, -200, '2') // 记录：两轮后回放
    }
    s += at(200 + px, 354 + py, pr, 1, b)
  } else {
    // 阵亡：坐倒、三支笔散落
    s += at(206, 350, 76, 0.9,
      P('M-48 0C-50 -40 -52 -78 -34 -104H34C52 -78 50 -40 48 0Z', day ? 'sky' : 'blueD', { sw: 2.6, op: 0.6 }) +
      circle(0, -132, 28, 'peach', { sw: 2.4, op: 0.7, hatch: false }) + eyeLine(k, -11, -130, 7) + eyeLine(k, 11, -130, 7) +
      P('M-40 -148C-40 -172 -18 -182 0 -182C18 -182 40 -172 40 -148Z', day ? 'blueD' : 'blue', { sw: 2.4, op: 0.75 }))
    s += at(96, 352, 86, 0.78, pole(0, 0, 150, day ? 'blue' : 'blue', 'coral'))
    s += at(286, 348, -82, 0.72, pole(0, 0, 116, day ? 'silver' : 'silver', 'gold'))
    s += at(336, 342, 12, 0.8, at(0, 0, 0, 1, P('M-11 -22H11V18L5 12L0 18L-5 12L-11 18Z', 'paper', { sw: 2 })))
    s += dust(k, 140, 330, 0.44) + dust(k, 310, 300, 0.4)
    s += spark(80, 300, 4, 'blueL') + spark(338, 278, 3.4, 'white') + star4(60, 248, 5, 'gold', 0)
  }

  if (chg) { s += spark(108, 150, 4, 'blueL') + spark(300, 142, 4, 'goldL') }
  if (atk) {
    s += atkArc(k, 'M300 132Q352 160 360 226', 'blue') + atkArc(k, 'M290 164Q330 188 334 238', 'blueL')
    s += rays(358, 226, 12, 34, 8, 'blueL', 2.4, { op: 0.9 }) + star4(358, 226, 11, 'white', 0, { sw: 1.6 })
    s += crystal(318, 276, 10, 18, 24, 'sky') + crystal(360, 260, 8, 14, -18, 'blueL')
  }
  if (hit) { s += hitStar(k, 198, 206, 'blueL') + spark(118, 134, 4, 'white') + spark(300, 300, 3.4, 'blueL') }
  if (!dead && !hit) s += spark(328, 170, 3.4, 'blueL') + spark(74, 300, 3, 'white')
  return s
}
function sphereDigit(k, x, y, ch) {
  return k.circle(x, y, 15, k.day ? 'paper' : 'blueD', { sw: 2, op: k.day ? 1 : 0.7, hatch: false }) +
    `<text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Georgia, serif" font-size="19" font-weight="700" fill="${k.day ? '#235f72' : '#eaf7ff'}">${ch}</text>`
}

/* ============================== 05 首领 · 三时司钟人 ============================== */
export function drawBellkeeper(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, gear } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-6, -9, -3], attack: [7, -2, 4], hit: [-14, 3, -8], death: [0, 10, 12] }[state]
  let s = shadow(200 + px * 0.4, 368, 112, 15)

  const ripples = (x, y, dir = 'down', c = 'goldL', n = 3) => {
    let g = ''
    for (let i = 0; i < n; i++) {
      const w = 26 + i * 16, h = 9 + i * 3
      g += L(dir === 'down' ? `M${x - w} ${y + i * 13}Q${x} ${y + i * 13 + h} ${x + w} ${y + i * 13}` : `M${x - w} ${y - i * 13}Q${x} ${y - i * 13 - h} ${x + w} ${y - i * 13}`, c, 2.4 - i * 0.4, { op: 0.85 - i * 0.22 })
    }
    return g
  }
  const bell = (x, y, sc, fill = 'gold') => at(x, y, atk ? 18 : chg ? -10 : 8, sc,
    P('M-22 10C-22 -8 -14 -20 0 -24C14 -20 22 -8 22 10C18 14 -18 14 -22 10Z', fill, { sw: 2.4, op: day ? 1 : 0.6 }) +
    P('M-6 -24H6V-32H-6Z', fill, { sw: 2, op: day ? 1 : 0.6 }) + circle(0, -35, 5, 'coral', { sw: 1.8, hatch: false }) +
    circle(0, 11, 6, 'charcoal', { sw: 1.6, hatch: false }) + L('M-14 -2C-12 -12 -8 -18 -2 -21', 'white', 2.2, { op: 0.65 }) +
    L('M-22 10H22', 'ink', 2, { op: 0.45 }))

  if (!dead) {
    let b = ''
    // 披风（钟形）与兜帽
    b += P('M-40 -124C-78 -110 -96 -52 -100 0H100C96 -52 78 -110 40 -124C20 -134 -20 -134 -40 -124Z', day ? 'mint' : 'mintD', { sw: 2.8, op: day ? 0.95 : 0.5 })
    b += P('M-30 -124C-46 -108 -54 -84 -58 -58H58C54 -84 46 -108 30 -124Z', day ? 'mintL' : 'mint', { sw: 2.2, op: day ? 0.55 : 0.3, hatch: false })
    // 三道缝线（初始化 / 运行 / 销毁）
    const seams = [[-92, 0.95, 'goldL'], [-60, 0.75, chg ? 'goldL' : 'mintL'], [-26, 0.6, 'coralL']]
    for (const [yy, op, c] of seams) {
      const half = 62 + (yy + 92) * 0.55
      b += L(`M${-half} ${yy}H${half}`, c, 2.8, { dash: '9 6', op: chg ? 0.95 : op })
      for (let i = -3; i <= 3; i++) b += L(`M${i * (half / 3.4)} ${yy - 5}V${yy + 5}`, c, 2, { op: chg ? 0.9 : op * 0.8 })
    }
    // 兜帽下的暗面与双眼
    b += P('M-26 -158C-30 -186 -14 -198 0 -198C14 -198 30 -186 26 -158C16 -148 -16 -148 -26 -158Z', day ? 'mint' : 'mintD', { sw: 2.6, op: day ? 1 : 0.65 })
    b += P('M-17 -166C-18 -182 -8 -188 0 -188C8 -188 18 -182 17 -166C8 -160 -8 -160 -17 -166Z', 'charcoal', { sw: 2, op: day ? 0.9 : 0.85 })
    if (hit) b += eyeX(k, -7, -174, 5) + eyeX(k, 7, -174, 5)
    else {
      b += circle(-7, -174, 4.2, chg || atk ? 'goldL' : 'gold', { sw: 1.2, hatch: false }) + circle(7, -174, 4.2, chg || atk ? 'goldL' : 'gold', { sw: 1.2, hatch: false })
    }
    // 左臂提钟锤 / 右臂摆钟
    b += seg('M-40 -118C-70 -122 -88 -96 -86 -70', 'mint', 8) + circle(-86, -70, 8, 'peach', { sw: 2 })
    b += seg('M40 -118C66 -120 82 -98 84 -72', 'mint', 8) + circle(84, -72, 8, 'peach', { sw: 2 })
    b += bell(atk ? 100 : 92, atk ? -92 : chg ? -112 : -44, atk ? 1.05 : 0.86)
    // 钟绳 / 钟摆（从兜帽下方垂落）
    const pvx = chg ? -26 : atk ? 26 : 14
    b += L(`M0 -150L${pvx} -18`, day ? 'ink' : 'goldL', 2.4, { op: 0.75 })
    b += at(pvx, -14, chg ? 24 : atk ? -28 : 0, 1, circle(0, 0, 12, 'gold', { sw: 2.2 }) + circle(-4, -4, 3, 'white', { sw: 1, hatch: false, op: 0.75 }))
    // 脚下时环
    b += ellRing(0, -2, 104, 16, 0, day ? 'gold' : 'goldL', 2.2, { dash: '8 7', op: 0.7 })
    b += at(0, -2, 0, 1, '') + L('M-104 -2H-76', day ? 'mintD' : 'mintL', 3, { op: 0.8 }) + L('M76 -2H104', day ? 'mintD' : 'mintL', 3, { op: 0.8 })
    if (chg) { b += halo(0, -160, 110, 'mint', 0.55) + rays(0, -206, 30, 56, 9, 'goldL', 2.2, { op: 0.6 }) + ellRing(0, -196, 58, 16, -8, 'goldL', 2.2, { dash: '4 6', op: 0.8 }) }
    s += at(200 + px, 354 + py, pr, 1, b)
  } else {
    // 阵亡：披风塌下，钟落一旁
    s += at(196, 356, 0, 1,
      P('M-84 -60C-60 -70 -30 -64 0 -70C30 -64 60 -70 84 -60C96 -40 100 -16 100 0H-100C-100 -16 -96 -40 -84 -60Z', day ? 'mint' : 'mintD', { sw: 2.6, op: day ? 0.8 : 0.4 }) +
      P('M-26 -58C-30 -78 -14 -88 0 -88C14 -88 30 -78 26 -58C16 -50 -16 -50 -26 -58Z', day ? 'mint' : 'mintD', { sw: 2.4, op: 0.7 }) +
      eyeLine(k, -7, -66, 5) + eyeLine(k, 7, -66, 5) +
      L('M-60 -40H60M-66 -24H66', 'gray', 2.4, { dash: '9 6', op: 0.5 }))
    s += at(300, 342, 74, 0.82, bell(0, 0, 1))
    s += dust(k, 120, 310, 0.46) + dust(k, 266, 270, 0.38)
    s += spark(80, 316, 4, 'goldL') + spark(336, 300, 3.4, 'white') + star4(72, 232, 5, 'gold', 0)
  }

  if (chg) { s += spark(104, 132, 4, 'goldL') + spark(306, 152, 4, 'mintL') }
  if (atk) {
    // 铃声的可见波纹
    s += ripples(320, 236, 'down', day ? 'gold' : 'goldL', 3)
    s += rays(326, 252, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(326, 252, 11, 'white', 0, { sw: 1.6 })
    s += L('M84 236L48 230M92 262L58 266', 'white', 2.2, { op: 0.4 })
  }
  if (hit) { s += hitStar(k, 196, 190, 'mintL') + spark(112, 150, 4, 'goldL') + spark(300, 300, 3.4, 'white') }
  if (!dead && !hit) s += spark(330, 150, 3.4, 'goldL') + spark(72, 296, 3, 'white')
  return s
}

/* ============================== 06 首领 · 霜邮总长 ============================== */
export function drawPostmaster(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, envelope, snow, iceCrystal } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-5, -8, -3], attack: [8, -3, 4], hit: [-14, 3, -8], death: [0, 10, 9] }[state]
  let s = shadow(200 + px * 0.4, 366, 112, 15)

  // 小型邮局（背在背上）
  const postOffice = (x, y, sc) => at(x, y, 0, sc,
    P('M-44 -34H44V22H-44Z', day ? 'sky' : 'blueD', { sw: 2.6, op: day ? 1 : 0.55 }) +
    P('M-54 -34L0 -62L54 -34Z', day ? 'blue' : 'blue', { sw: 2.6, op: day ? 1 : 0.55 }) +
    L('M-34 -20H34M-34 -4H34M-34 12H34', 'ink', 1.6, { op: 0.35 }) +
    P(rectD(-14, 0, 28, 22, 2), day ? 'lilac' : 'lilacD', { sw: 2, op: day ? 1 : 0.6 }) +
    circle(0, 11, 2.4, 'gold', { sw: 1.2, hatch: false }) +
    P('M18 -28H36V-12H18Z', 'paper', { sw: 1.8, op: day ? 1 : 0.5 }) + L('M18 -28L27 -19L36 -28', 'ink', 1.6, { op: 0.55 }) +
    L('M0 -62V-74', 'gold', 3) + P('M0 -74H22L16 -68L22 -62H0Z', 'coral', { sw: 1.8, op: day ? 1 : 0.6 }))

  if (!dead) {
    let b = ''
    // 尾羽与翅膀（后）
    if (chg || atk) {
      b += at(-52, -104, -52, 1, P('M0 0C-26 -12 -46 -4 -58 16C-38 14 -24 18 -14 30C-24 14 -14 2 2 8Z', day ? 'sky' : 'blueL', { sw: 2.4, op: day ? 1 : 0.5 }) + L('M-48 10L-8 6M-40 2L-6 0', 'ink', 1.5, { op: 0.4 }))
      b += at(52, -104, 52, 1, P('M0 0C26 -12 46 -4 58 16C38 14 24 18 14 30C24 14 14 2 -2 8Z', day ? 'sky' : 'blueL', { sw: 2.4, op: day ? 1 : 0.5 }) + L('M48 10L8 6M40 2L6 0', 'ink', 1.5, { op: 0.4 }))
    } else {
      b += at(-56, -54, -8, 1, P('M0 0C-20 -28 -24 -64 -12 -88C4 -70 8 -34 2 0Z', day ? 'sky' : 'blue', { sw: 2.4, op: day ? 0.95 : 0.5 }) + L('M-6 -14C-14 -36 -14 -58 -8 -76', 'ink', 1.6, { op: 0.4 }))
      b += at(56, -54, 8, 1, P('M0 0C20 -28 24 -64 12 -88C-4 -70 -8 -34 -2 0Z', day ? 'sky' : 'blue', { sw: 2.4, op: day ? 0.95 : 0.5 }) + L('M6 -14C14 -36 14 -58 8 -76', 'ink', 1.6, { op: 0.4 }))
    }
    // 雪鸮身体
    b += P('M-64 -16C-72 -78 -50 -152 0 -166C50 -152 72 -78 64 -16C60 -4 30 4 0 4C-30 4 -60 -4 -64 -16Z', day ? 'paper' : 'silver', { sw: 2.8, op: day ? 1 : 0.42 })
    // 横斑
    for (let i = 0; i < 4; i++) b += L(`M${-36 + i * 4} ${-42 - i * 18}Q0 ${-34 - i * 18} ${36 - i * 4} ${-42 - i * 18}`, day ? 'ink' : 'blueD', 2.2, { op: 0.5 })
    // 肚腹白毛
    b += P('M-30 -22C-32 -58 -18 -86 0 -92C18 -86 32 -58 30 -22C16 -12 -16 -12 -30 -22Z', day ? 'white' : 'white', { sw: 2, op: day ? 0.95 : 0.3, hatch: false })
    // 脚
    b += seg('M-22 2L-28 10M-16 4L-14 12M24 2L30 10M18 4L16 12', 'gold', 5)
    b += circle(0, -10, 6, 'gold', { sw: 2, hatch: false })
    // 背上的小邮局（偏左上，像背着邮包）
    b += postOffice(-20, -150, 0.92)
    // 头与面盘
    b += P('M-46 -168C-50 -208 -24 -228 0 -228C24 -228 50 -208 46 -168C30 -150 -30 -150 -46 -168Z', day ? 'paper' : 'silver', { sw: 2.6, op: day ? 1 : 0.5 })
    b += P('M-26 -184C-28 -210 -12 -220 0 -220C12 -220 28 -210 26 -184C14 -172 -14 -172 -26 -184Z', day ? 'white' : 'blueL', { sw: 2, op: day ? 1 : 0.35, hatch: false })
    // 耳羽
    b += P('M-40 -216L-52 -244L-28 -230Z', day ? 'paper' : 'silver', { sw: 2.2, op: day ? 1 : 0.5 }) + P('M40 -216L52 -244L28 -230Z', day ? 'paper' : 'silver', { sw: 2.2, op: day ? 1 : 0.5 })
    if (hit) b += eyeX(k, -13, -194, 7) + eyeX(k, 13, -194, 7)
    else {
      b += circle(-13, -194, 9, day ? 'gold' : 'gold', { sw: 2, hatch: false }) + circle(13, -194, 9, day ? 'gold' : 'gold', { sw: 2, hatch: false })
      b += circle(-13, -194, 4.2, 'charcoal', { sw: 1, hatch: false }) + circle(13, -194, 4.2, 'charcoal', { sw: 1, hatch: false })
      b += circle(-16, -197, 1.6, 'white', { sw: 0.6, hatch: false }) + circle(10, -197, 1.6, 'white', { sw: 0.6, hatch: false })
    }
    b += P('M-6 -182L0 -172L6 -182Z', 'gold', { sw: 2 })
    // 投递的信封
    if (chg || atk) {
      b += at(110, -118, atk ? 18 : -14, 1.25, envelope(0, 0, 1.3, 0, 'paper')) + L(`M86 -138C102 -146 118 -138 122 -122`, day ? 'ink' : 'goldL', 1.8, { dash: '4 4', op: 0.6 })
    }
    s += at(200 + px, 352 + py, pr, 1, b)
  } else {
    // 阵亡：雪鸮坐地、邮局歪斜、信封散落
    s += at(196, 342, 0, 1,
      P('M-64 -10C-70 -62 -48 -120 0 -132C48 -120 70 -62 64 -10C56 2 30 8 0 8C-30 8 -56 2 -64 -10Z', day ? 'paper' : 'silver', { sw: 2.6, op: day ? 0.9 : 0.4 }) +
      P('M-40 -132L-52 -158L-28 -146Z', 'paper', { sw: 2.2, op: 0.8 }) + P('M40 -132L52 -158L28 -146Z', 'paper', { sw: 2.2, op: 0.8 }) +
      eyeLine(k, -13, -104, 8) + eyeLine(k, 13, -104, 8) + P('M-6 -92L0 -82L6 -92Z', 'gold', { sw: 2 }))
    s += at(308, 318, 24, 0.8, postOffice(0, 0, 1))
    s += at(112, 330, -16, 1.05, envelope(0, 0, 1.2, 0, 'paper')) + at(266, 344, 14, 1, envelope(0, 0, 1.1, 0, 'sky'))
    s += snow(84, 290, 12, day ? 'lilac' : 'sky') + snow(248, 240, 10, day ? 'lilac' : 'sky') + snow(338, 252, 9, day ? 'lilac' : 'blueL')
    s += dust(k, 140, 290, 0.44) + dust(k, 292, 250, 0.38)
    s += spark(74, 250, 4, 'blueL') + spark(340, 300, 3.4, 'white') + star4(62, 214, 5, 'gold', 0)
  }

  if (chg) { s += halo(200, 190, 128, 'blue', 0.5) + rays(200, 150, 34, 58, 9, 'blueL', 2.2, { op: 0.55 }) + snow(92, 152, 9, 'sky') + snow(304, 168, 8, 'sky') }
  if (atk) {
    s += atkArc(k, 'M304 186Q356 212 368 268', 'blue') + atkArc(k, 'M294 216Q336 240 342 282', 'blueL')
    s += rays(364, 268, 12, 34, 8, 'blueL', 2.4, { op: 0.9 }) + star4(364, 268, 11, 'white', 0, { sw: 1.6 })
    s += iceCrystal(320, 306, 9, 16, 26, 'sky') + snow(86, 236, 8, 'sky')
  }
  if (hit) { s += hitStar(k, 198, 204, 'blueL') + snow(120, 138, 8, 'sky') + spark(304, 300, 3.4, 'white') + L('M266 316L286 306M272 330L292 322', day ? 'ink' : 'white', 2.2, { op: 0.6 }) }
  if (!dead && !hit) s += spark(326, 148, 3.4, 'goldL') + spark(72, 292, 3, 'white')
  return s
}

/* ============================== 07 首领 · 空白装订师 ============================== */
export function drawBinder(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, book } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-5, -8, -3], attack: [8, -3, 4], hit: [-14, 3, -7], death: [0, 12, 10] }[state]
  let s = shadow(200 + px * 0.4, 368, 104, 15)

  // 书脊（带金线、题签）
  const spine = (x, y, w, h, fill, lab = 'goldL', rot = 0) => at(x, y, rot, 1,
    P(rectD(-w / 2, -h / 2, w, h, 3), fill, { sw: 2.4, op: day ? 1 : 0.52 }) +
    L(`M${-w / 2 + 3} ${-h / 2 + 12}H${w / 2 - 3}M${-w / 2 + 3} ${-h / 2 + 17}H${w / 2 - 3}`, 'gold', 2, { op: 0.8 }) +
    P(rectD(-w * 0.3, -h * 0.18, w * 0.6, h * 0.2, 2), lab, { sw: 1.6, hatch: false, op: day ? 0.95 : 0.55 }) +
    L(`M${-w / 2 + 3} ${h / 2 - 12}H${w / 2 - 3}`, 'goldL', 1.8, { op: 0.6 }))
  // 订书针
  const staple = (x, y, rot = 0, sc = 1) => at(x, y, rot, sc,
    L('M-11 -8V6Q-11 11 -6 11H6Q11 11 11 6V-8', 'silver', 4.4) + L('M-11 -8V6Q-11 11 -6 11H6Q11 11 11 6V-8', 'white', 1.2, { op: 0.6 }))

  if (!dead) {
    let b = ''
    // 两侧悬挂的前置条件线（连接到画面外，用虚线索引线）
    const lineL = hit ? 'M-52 -140C-96 -150 -128 -128 -150 -96' : 'M-52 -140C-92 -160 -130 -146 -148 -114'
    b += L(lineL, day ? 'coral' : 'coralL', 2.4, { dash: '8 6', op: 0.8 }) + at(hit ? -150 : -148, hit ? -96 : -114, 0, 1, book(0, 0, 20, 26, hit ? 20 : -8, 'coral', { sw: 1.8 }))
    const lineR = atk ? 'M52 -140C98 -150 132 -140 154 -120' : chg ? 'M52 -140C100 -176 130 -196 146 -214' : 'M52 -140C96 -156 132 -134 148 -104'
    b += L(lineR, day ? 'gold' : 'goldL', 2.4, { dash: '8 6', op: 0.8 }) + at(atk ? 154 : chg ? 146 : 148, atk ? -120 : chg ? -214 : -104, 0, 1, book(0, 0, 20, 26, atk ? -14 : 10, 'gold', { sw: 1.8 }))
    // 躯干：三根竖立书脊（中间挖出书心窗口）
    b += spine(-30, -98, 26, 124, day ? 'blue' : 'blue', 'sky')
    b += spine(30, -98, 26, 124, day ? 'coral' : 'coral', 'kraft')
    b += spine(0, -30, 34, 60, day ? 'kraft' : 'kraft', 'paper')
    // 胸腔暗腔 + 星核
    b += P('M-17 -134H17V-58H-17Z', 'charcoal', { sw: 2.2, op: day ? 0.9 : 0.8 })
    if (chg || atk) b += halo(0, -96, 46, 'gold', 0.75)
    b += star4(0, -96, chg || atk ? 15 : 11, 'goldL', 0, { sw: 1.6 })
    b += L('M-17 -134H17V-58H-17Z', day ? 'gold' : 'goldL', 2.6, { op: 0.9 })
    // 肩（横放的厚书）
    b += P(rectD(-58, -160, 116, 26, 5), day ? 'silver' : 'silver', { sw: 2.4, op: day ? 1 : 0.42 })
    b += L('M-52 -152H52M-52 -144H52', 'ink', 1.6, { op: 0.35 })
    // 左臂（书脊）垂在身侧，袖口挂订书针
    const lArm = chg ? 'M-54 -148C-84 -156 -100 -180 -100 -204' : atk ? 'M-54 -148C-84 -140 -104 -116 -108 -92' : 'M-54 -148C-82 -136 -96 -110 -96 -84'
    b += seg(lArm, day ? 'silver' : 'silver', 13) + circle(-54, -148, 9, 'gold', { sw: 2 })
    const lh = chg ? [-100, -204] : atk ? [-108, -92] : [-96, -84]
    b += circle(lh[0], lh[1], 9, day ? 'lilacL' : 'lilac', { sw: 2 })
    b += staple(lh[0] - 2, lh[1] + 20, chg ? -16 : 8, 1)
    // 右臂：攻击时前伸并夹着一枚大订书针
    const rArm = atk ? 'M54 -148C88 -152 116 -146 140 -140' : chg ? 'M54 -148C82 -164 98 -190 100 -214' : 'M54 -148C82 -140 98 -114 98 -88'
    b += seg(rArm, day ? 'silver' : 'silver', 13) + circle(54, -148, 9, 'gold', { sw: 2 })
    const rh = atk ? [140, -140] : chg ? [100, -214] : [98, -88]
    b += circle(rh[0], rh[1], 9, day ? 'lilacL' : 'lilac', { sw: 2 })
    b += staple(rh[0] + 4, rh[1] + 18, atk ? -78 : chg ? 18 : -6, atk ? 1.25 : 1)
    // 头：翻开的空白书册，中缝为脸
    b += at(0, -186, 0, 1,
      P('M-34 -34C-24 -42 -10 -42 0 -36V30C-10 24 -24 24 -34 32Z', 'paper', { sw: 2.4, op: day ? 1 : 0.6 }) +
      P('M34 -34C24 -42 10 -42 0 -36V30C10 24 24 24 34 32Z', 'paper', { sw: 2.4, op: day ? 1 : 0.6 }) +
      L('M-26 -26C-18 -30 -10 -30 -4 -27M-26 -18C-18 -22 -10 -22 -4 -19M-26 -10C-18 -14 -10 -14 -4 -11', 'ink', 1.4, { op: 0.35 }) +
      L('M26 -26C18 -30 10 -30 4 -27M26 -18C18 -22 10 -22 4 -19M26 -10C18 -14 10 -14 4 -11', 'ink', 1.4, { op: 0.35 }) +
      L('M0 -36V30', 'ink', 2.4, { op: 0.65 }))
    if (hit) b += eyeX(k, -11, -186, 6) + eyeX(k, 11, -186, 6)
    else {
      b += circle(-11, -186, 5, day ? 'charcoal' : 'gold', { sw: 1.4, hatch: false }) + circle(11, -186, 5, day ? 'charcoal' : 'gold', { sw: 1.4, hatch: false })
    }
    if (chg) { b += halo(0, -100, 96, 'gold', 0.5) + ellRing(0, -100, 54, 54, 0, 'goldL', 2.2, { dash: '6 6', op: 0.85 }) + rays(0, -100, 24, 46, 10, 'goldL', 2.2, { op: 0.6 }) }
    s += at(200 + px, 354 + py, pr, 1, b)
  } else {
    // 阵亡：书脊散架，露出空腔与黯淡星核
    s += at(196, 356, 0, 1,
      spine(-64, -34, 26, 76, day ? 'blue' : 'blue', 'sky', -22) +
      spine(66, -28, 26, 70, day ? 'coral' : 'coral', 'kraft', 24) +
      spine(0, -30, 34, 60, 'kraft', 'paper', 4) +
      P('M-34 -168C-24 -176 -10 -176 0 -170V-110C-10 -116 -24 -116 -34 -108Z', 'paper', { sw: 2.4, op: 0.75 }) +
      P('M34 -168C24 -176 10 -176 0 -170V-110C10 -116 24 -116 34 -108Z', 'paper', { sw: 2.4, op: 0.75 }) +
      eyeLine(k, -11, -146, 6) + eyeLine(k, 11, -146, 6))
    s += at(110, 190, 0, 1, book(0, 0, 26, 34, -24, 'coral', { sw: 2 })) + at(306, 208, 0, 1, book(0, 0, 26, 34, 22, 'gold', { sw: 2 }))
    s += star4(200, 248, 9, 'gray', 0, { sw: 1.4, op: 0.7 }) + dust(k, 148, 306, 0.46) + dust(k, 296, 288, 0.4)
    s += spark(82, 286, 4, 'goldL') + spark(340, 316, 3.4, 'white') + star4(66, 220, 5, 'gold', 0)
  }

  if (chg) { s += spark(112, 132, 4, 'goldL') + spark(294, 128, 4, 'white') }
  if (atk) {
    s += atkArc(k, 'M300 200Q354 224 372 278', 'silver') + atkArc(k, 'M292 228Q336 250 346 288', 'goldL')
    s += staple(356, 280, 12, 1.2)
    s += rays(358, 284, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(358, 284, 11, 'white', 0, { sw: 1.6 })
    s += L('M92 236L56 230M100 262L66 266', 'white', 2.2, { op: 0.4 })
  }
  if (hit) { s += hitStar(k, 198, 196, 'goldL') + spark(110, 140, 4, 'white') + spark(304, 304, 3.4, 'goldL') }
  if (!dead && !hit) s += spark(332, 160, 3.4, 'goldL') + spark(70, 296, 3, 'white')
  return s
}

/* ============================== 导出表 ============================== */
export const BOSSES = [
  {
    id: 'hermit', region: '01', name: '千层寄居蟹', role: 'boss', title: '首领 · 01 括号峡谷', element: 'java', school: 'java', seed: 401,
    anchors: { muzzle: [352, 286], hit: [200, 224] }, fn: drawHermit,
    look: '背负大小三层括号壳的珊瑚色寄居蟹：每层壳以一对粗括号弧围成，层间露金钮；蟹身从壳底探出，双螯钳口、眼柄高举。',
    mechanic: '每层壳需一次命中拆开，最新扣上的壳最先打开；连击牌比一次大伤害拆得更快，蓄力时背后虚线预告下一层形状。',
    states: {
      idle: '待机：三层括号壳逐层扣合，双螯垂在身前，星点浮动。',
      charge: '蓄力：蟹身微抬，双螯张开，背后用金虚线画出下一层（第 4 层）壳的轮廓与数字。',
      attack: '攻击：右螯前探挥出珊瑚弧光，钳口星芒落在右侧出手点。',
      hit: '受击：外层层壳出现折线裂纹，蟹身后仰、双眼变叉，壳屑飞溅。',
      death: '阵亡：三层括号壳拆散滚落三方，蟹身翻倒、眼部成横线，尘团与碎屑留场。',
    },
  },
  {
    id: 'queen', region: '03', name: '旋枝棋后', role: 'boss', title: '首领 · 03 红黑棋海', element: 'common', school: 'common', seed: 403,
    anchors: { muzzle: [358, 250], hit: [198, 200] }, fn: drawQueen,
    look: '朱红胸甲与玄黑长袍的棋后：底座如棋墩，裙边嵌棋盘格；头顶金冠托着三枚小棋子（车 · 后 · 马），双臂化作带棋格节点的树枝，身后旋着朱红虚线圆环。',
    mechanic: '每轮把一枚带标记的护卫转到中央成为新挡刀者，位置交换时各单位的生命、毒层与易伤全部保留。',
    states: {
      idle: '待机：旋枝虚线环缓慢环绕，三枚棋子端坐冠顶，右臂树节点垂于身侧。',
      charge: '蓄力：右臂上举托起发亮棋格，冠顶棋子绽金光，旋环加密。',
      attack: '攻击：右臂平伸前指，珊瑚弧光扫出，金色棋格随星芒飞出。',
      hit: '受击：身体后仰、双眼成叉，头顶银冠歪斜，金珠飞溅。',
      death: '阵亡：棋袍倾倒，车、后、马三枚棋子滚落在地，徽记残光留于两侧。',
    },
  },
  {
    id: 'surveyor', region: '04', name: '昨日测绘师', role: 'boss', title: '首领 · 04 版本盐湖', element: 'mysql', school: 'mysql', seed: 404,
    anchors: { muzzle: [358, 228], hit: [198, 206] }, fn: drawSurveyor,
    look: '戴宽檐蓝帽与护目镜的测绘师：湖水分层线环绕脚下，身旁立着三支长短不一的测深笔（绳锤 + 刻度），腰挂记录纸签。',
    mechanic: '记录当前攻击数值，两轮后按记录值回放；提前削弱可让更低攻击进入快照，生命值不会回档。',
    states: {
      idle: '待机：三支测深笔静立，湖面虚线环绕，手按记录纸条。',
      charge: '蓄力：举起最长测深笔，头顶浮出记录着「2」的蓝珠与虚线环，提示两轮后回放。',
      attack: '攻击：右臂前摆，测深笔挑出蓝白弧光，笔尖星芒落在出手点。',
      hit: '受击：身体侧仰、护目镜成叉，三支笔摇晃，纸签震荡。',
      death: '阵亡：测绘师仰坐，三支测深笔倒向四周，记录纸签飞出。',
    },
  },
  {
    id: 'bellkeeper', region: '05', name: '三时司钟人', role: 'boss', title: '首领 · 05 注解钟楼', element: 'spring', school: 'spring', seed: 405,
    anchors: { muzzle: [326, 252], hit: [196, 190] }, fn: drawBellkeeper,
    look: '薄荷色钟形披风的司钟人：兜帽下暗面亮着两点金星，披风上横贯金、薄荷、珊瑚三道缝线，右手提铜铃，腰间垂着钟摆，脚下踩时环。',
    mechanic: '每三轮完成一次循环：依次召唤护卫、增幅护卫、回收幸存护卫并回复生命；可在回收前集中击破。',
    states: {
      idle: '待机：披风垂成钟形，铜铃低提，钟摆轻晃，三道缝线静默。',
      charge: '蓄力：兜帽抬起、铜铃高举过肩，三道缝线齐亮，钟摆摆偏，时环泛光。',
      attack: '攻击：铜铃向前摆出，铃声化作一圈圈可见波纹荡向右下。',
      hit: '受击：披风侧仰、兜帽下双眼成叉，缝线崩开，尘屑飞起。',
      death: '阵亡：披风塌落成空壳，铜铃滚落右侧，缝线褪成灰。',
    },
  },
  {
    id: 'postmaster', region: '06', name: '霜邮总长', role: 'boss', title: '首领 · 06 过期雪原', element: 'redis', school: 'redis', seed: 406,
    anchors: { muzzle: [364, 268], hit: [198, 204] }, fn: drawPostmaster,
    look: '银白横斑的雪鸮，背着蓝顶小邮局（门、窗、信封徽与小红旗一应俱全）；面盘金黄双眼、耳羽高竖，胸前垂金扣，双翼覆蓝羽。',
    mechanic: '每轮投递一封两回合后到期的信：提前拆信要付 1 能量但得 2 数据，等待自然到期则信件消失。',
    states: {
      idle: '待机：雪鸮静立、双翼收拢，邮局稳背在身，尾羽垂地。',
      charge: '蓄力：双翼半张，叼起一封待投的信，周身上下飘起雪花，邮局泛蓝光。',
      attack: '攻击：双翼展开前扑，信件掷出，蓝白弧光与冰晶散落右侧。',
      hit: '受击：身体后仰、双眼成叉，尾羽与信封被震飞。',
      death: '阵亡：雪鸮坐倒、双眼成线，小邮局歪在一旁，信封与雪花散落。',
    },
  },
  {
    id: 'binder', region: '07', name: '空白装订师', role: 'boss', title: '首领 · 07 装订尽头', element: 'common', school: 'common', seed: 407,
    anchors: { muzzle: [358, 284], hit: [198, 196] }, fn: drawBinder,
    look: '身体由书脊拼成的高个装订师：双肩横一本厚册，胸腹三根竖脊间挖出暗腔、悬一颗星核；头是翻开的白书册，双袖各挂订书针，左右垂着带书册节点的虚线索引。',
    mechanic: '两只护卫是前置条件：先打没有入边的护卫、再断开剩余的线，才会露出书心（星核）；每两轮自动松开一根线避免卡死。',
    states: {
      idle: '待机：星核缓亮，两侧虚线索引垂下，袖口订书针轻晃。',
      charge: '蓄力：双臂上举，袖口订书针张开发亮，胸腔星核绽出金环与光束。',
      attack: '攻击：右臂前伸夹着大号订书针压下，银金弧光与星芒炸在右侧。',
      hit: '受击：书脊躯干侧倾，头部书页双眼成叉，右侧索引线被扯离。',
      death: '阵亡：书脊散架倒地，头册翻开，星核褪成灰点，两册残书滚落两侧。',
    },
  },
]
