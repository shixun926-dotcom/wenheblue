// 星海拾忆 · 第四弹「失序图书馆」· 区域 02「回收温室」双风格背景
// 横版 1600×900 / 竖版 900×1600；星夜=荧光根须连起悬浮花盆；白昼=压花标本页 + 红线从「根」图钉通往各花盆
import { makeKit, theme, rng } from '../../card-concept-c/src/kit.mjs'
import { makeDefs } from '../../card-concept-c/src/art.mjs'

const f = (n) => Math.round(n * 10) / 10

/* 同一组母题坐标，两种风格共用：root 原点 + 可达花盆 R + 不可达对 U */
const LAYOUT = {
  land: {
    W: 1600, H: 900, origin: [206, 468],
    pots: [
      [372, 310, 0.96, 'sprout'], [540, 568, 0.9, 'fern'], [720, 268, 1.0, 'bloom'],
      [900, 542, 0.94, 'vine'], [1080, 302, 0.98, 'sprout'], [1250, 540, 0.92, 'fern'],
    ],
    lost: [[1418, 300, 0.92, 'bloom'], [1486, 468, 0.86, 'sprout']],
  },
  port: {
    W: 900, H: 1600, origin: [450, 372],
    pots: [
      [236, 566, 0.94, 'fern'], [652, 618, 0.98, 'bloom'], [214, 852, 0.92, 'vine'],
      [672, 904, 0.98, 'sprout'], [312, 1124, 0.96, 'bloom'], [604, 1206, 0.94, 'fern'],
    ],
    lost: [[748, 356, 0.86, 'bloom'], [792, 542, 0.82, 'sprout']],
  },
}

function regionTheme(style, id) {
  const t = theme(style, 'spring', id)
  t.bg = style === 'day' ? ['#fdf8ea', '#f6efdd', '#ebe2c8'] : ['#0b2d28', '#061b1d', '#02100f']
  return t
}

function extraDefs(t, style) {
  const p = t.p
  if (style === 'day') {
    return `<pattern id="${p}-rule" width="120" height="38" patternUnits="userSpaceOnUse"><path d="M0 37.5H120" stroke="#33241a" stroke-opacity=".085" stroke-width="1"/></pattern>`
  }
  return `<radialGradient id="${p}-vig" cx=".5" cy=".46" r=".78"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
<linearGradient id="${p}-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bff5e4" stop-opacity=".14"/><stop offset=".5" stop-color="#bff5e4" stop-opacity="0"/><stop offset="1" stop-color="#bff5e4" stop-opacity=".07"/></linearGradient>`
}

function rootD(o, [x, y, s], bend = 1, rim = false) {
  const [ox, oy] = o, ty = rim ? y - 4 * s : y + 50 * s
  const dx = x - ox, dy = ty - oy
  return `M${f(ox)} ${f(oy)}C${f(ox + dx * 0.3)} ${f(oy + dy * 0.1 - 86 * bend)} ${f(x - dx * 0.12)} ${f(ty - 118 * bend)} ${f(x)} ${f(ty)}`
}

/* ============================== 星夜 ============================== */
function nightPot(k, kind, lit) {
  const { P, L, at, circle, rectD, ellRing, gear, leaf, sprout, star5, spark } = k
  const cA = lit ? 'mint' : 'gray', cB = lit ? 'mintL' : 'gray'
  let s = ''
  // 盆体
  s += P('M-34 0H34L25 40Q23 48 13 48H-13Q-23 48 -25 40Z', 'paper', { op: lit ? 0.28 : 0.12, sw: 2.4 })
  s += P(rectD(-40, -8, 80, 14, 6), lit ? 'gold' : 'gray', { op: lit ? 0.34 : 0.14, sw: 2.2 })
  s += L('M-20 10L-14 40', 'white', 2, { op: lit ? 0.35 : 0.15 })
  // 植物
  if (kind === 'sprout') {
    s += sprout(0, -2, 1.15, cA, cB)
  } else if (kind === 'fern') {
    s += L('M0 -2V-34', cA, 3)
    s += leaf(-2, -14, -62, 0.72, cA) + leaf(2, -18, 54, 0.76, cB) + leaf(-1, -28, -38, 0.62, cA) + leaf(1, -32, 36, 0.62, cB) + leaf(0, -36, 0, 0.5, cA)
  } else if (kind === 'bloom') {
    s += L('M0 -2Q-4 -22 2 -42', cA, 3.2) + leaf(-1, -18, -56, 0.6, cA) + leaf(2, -24, 52, 0.6, cB)
    s += star5(2, -52, 17, lit ? 'coralL' : 'gray', 0, { sw: 1.8 }) + circle(2, -52, 5, lit ? 'gold' : 'gray', { sw: 1.4, hatch: false })
  } else {
    // vine
    s += L('M0 -2Q2 -20 0 -34', cA, 3) + leaf(0, -26, -40, 0.58, cA) + leaf(0, -32, 46, 0.54, cB)
    s += L('M-14 0C-30 22 -40 48 -30 78', cA, 2.6) + leaf(-30, 34, -128, 0.44, cA) + leaf(-34, 52, 136, 0.42, cB) + leaf(-30, 68, -120, 0.4, cA)
    s += L('M18 4C34 20 44 40 40 62', cA, 2.4) + leaf(34, 30, 118, 0.4, cB) + leaf(42, 48, -124, 0.38, cA)
  }
  if (lit) s += ellRing(0, 60, 34, 8, 0, 'mintL', 1.8, { op: 0.55, dash: '6 8' }) + spark(-30, 34, 3.4, 'mintL') + spark(34, 18, 3, 'white')
  return s
}

function nightScene(k, t, aspect) {
  const { L, P, at, circle, ell, rectD, ring, ellRing, gear, leaf, star4, star5, spark, rays, halo, cloud, f1 } = k
  const p = t.p
  const LY = LAYOUT[aspect], { W, H, origin } = LY
  const r = rng(aspect === 'land' ? 9021 : 9022)
  let s = `<rect width="${W}" height="${H}" fill="url(#${p}-bg)"/>`
  s += `<rect width="${W}" height="${H}" fill="url(#${p}-glass)"/>`

  // 光晕
  s += halo(origin[0] + 160, origin[1] - 120, W * 0.42, 'mint', 0.42)
  s += halo(W * 0.82, H * 0.16, W * 0.24, 'gold', 0.26)
  s += halo(W * 0.16, H * 0.82, W * 0.24, 'blue', 0.24)

  // 星点
  for (let i = 0; i < 64; i++) {
    const x = r() * W, y = r() * H * 0.9, rr = 0.5 + r() * 1.4, op = 0.2 + r() * 0.55
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${rr.toFixed(2)}" fill="#fff" opacity="${op.toFixed(2)}"/>`
  }
  for (let i = 0; i < 7; i++) s += star4(60 + r() * (W - 120), 30 + r() * H * 0.55, 3 + r() * 3.4, i % 2 ? 'mintL' : 'goldL', r() * 30, { noStroke: true, op: 0.55, so: 0.4 })

  // 温室骨架（远景玻璃拱肋）
  const cx = W / 2, by = H + 90
  for (let i = 0; i < 4; i++) {
    const R = (aspect === 'land' ? 520 : 560) + i * 96
    s += L(`M${cx - R} ${by}A${R} ${R} 0 0 1 ${cx + R} ${by}`, 'mintL', 3, { op: 0.1 })
  }
  for (let i = -4; i <= 4; i++) {
    const x = cx + i * (aspect === 'land' ? 190 : 104)
    s += L(`M${x} ${by}Q${cx + i * (aspect === 'land' ? 60 : 40)} ${by * 0.42} ${cx + i * (aspect === 'land' ? 90 : 56)} ${by * 0.08}`, 'mintL', 2, { op: 0.07 })
  }
  // 顶部垂藤
  for (let i = 0; i < (aspect === 'land' ? 9 : 6); i++) {
    const x = (i + 0.6) * W / (aspect === 'land' ? 9.6 : 6.6), len = 60 + r() * 110
    const d = `M${f(x)} -10Q${f(x + 22)} ${f(len * 0.5)} ${f(x - 8)} ${f(len)}`
    s += L(d, 'mint', 2.2, { op: 0.28 }) + leaf(x - 8, len, -150 + r() * 40, 0.36, 'mint')
  }

  // 根须网络
  for (const pot of LY.pots) {
    const d = rootD(origin, pot, 1)
    const d2 = rootD(origin, pot, 0.55)
    s += `<path d="${d}" fill="none" stroke="#63e6b0" stroke-width="15" stroke-linecap="round" opacity=".11"/>`
    s += L(d, 'mint', 4.2, { op: 0.9 }) + L(d, 'mintL', 1.4, { op: 0.65 })
    s += L(d2, 'mint', 1.6, { op: 0.28, dash: '3 7' })
  }
  // 不可达对：只有彼此相连，与根断开
  const lostD = rootD(LY.lost[0], LY.lost[1], 0.8)
  s += L(lostD, 'gray', 2.2, { op: 0.55, dash: '6 7' })
  s += L(`M${LY.lost[0][0] - 22} ${LY.lost[0][1] - 26}C${LY.lost[0][0] - 70} ${LY.lost[0][1] - 62} ${LY.lost[0][0] - 74} ${LY.lost[0][1] - 114} ${LY.lost[0][0] - 40} ${LY.lost[0][1] - 122}`, 'gray', 2, { op: 0.45, dash: '4 8' })

  // 根星原点
  s += halo(origin[0], origin[1], 138, 'mint', 0.62)
  s += ring(origin[0], origin[1], 54, 'mintL', 1.8, { dash: '5 8', op: 0.65 })
  s += ellRing(origin[0], origin[1] + 10, 86, 18, 0, 'mint', 1.6, { op: 0.4, dash: '8 10' })
  s += gear(origin[0], origin[1], 32, 10, 'mintL', 8, { hole: 0.62, hub: false, op: 0.9 })
  s += circle(origin[0], origin[1], 20, 'mint', { op: 0.5, sw: 2.4 })
  s += star4(origin[0], origin[1], 13, 'goldL', 0, { sw: 1.8 }) + circle(origin[0], origin[1], 3.6, 'white', { sw: 1, hatch: false })

  // 不可达花盆（灰蓝剪影 + 枯萎）
  LY.lost.forEach((pot, i) => {
    const [x, y, sc, kind] = pot
    s += halo(x, y + 62, 50, 'blue', 0.12)
    s += at(x, y, 0, sc, nightPot(k, kind, false))
    s += L(`M${x - 12} ${y - 8}L${x - 24} ${y - 30}M${x - 2} ${y - 8}L${x + 2} ${y - 32}M${x + 10} ${y - 8}L${x + 22} ${y - 28}`, 'gray', 2, { op: 0.5, dash: '3 5' })
    s += at(x + 46, y - 34, i ? 14 : -10, 1, `<circle r="13" fill="none" stroke="#93a4c8" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/><path d="M-5 -5L5 5M5 -5L-5 5" stroke="#93a4c8" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`)
  })

  // 可达花盆（荧光根须托起的悬浮花盆）
  LY.pots.forEach(([x, y, sc, kind], i) => {
    s += halo(x, y + 64, 60, 'mint', 0.42)
    s += L(`M${x} ${y - 76}Q${x + 10} ${y - 44} ${x} ${y - 12}`, 'mintL', 1.4, { op: 0.3, dash: '2 6' })
    s += at(x, y, i % 2 ? 3 : -2, sc, nightPot(k, kind, true))
  })

  // 雾气与前景
  const groundY = aspect === 'land' ? H - 130 : H - 160
  s += `<ellipse cx="${W * 0.22}" cy="${groundY}" rx="${W * 0.3}" ry="${aspect === 'land' ? 86 : 120}" fill="#9fe6d0" opacity=".06"/>`
  s += `<ellipse cx="${W * 0.74}" cy="${groundY + 24}" rx="${W * 0.32}" ry="${aspect === 'land' ? 92 : 130}" fill="#7fd0e0" opacity=".06"/>`
  s += `<ellipse cx="${W * 0.5}" cy="${groundY + 46}" rx="${W * 0.36}" ry="${aspect === 'land' ? 60 : 90}" fill="#9fe6d0" opacity=".05"/>`
  s += L(`M0 ${H - 86}Q${W * 0.25} ${H - 110} ${W * 0.5} ${H - 92}T${W} ${H - 96}`, 'mint', 2, { op: 0.2 })
  // 前景大叶剪影
  const fg = aspect === 'land' ? [[70, 900, 2.9, -34], [150, 930, 2.2, 18], [1520, 910, 3.0, 32], [1450, 940, 2.0, -18]] : [[60, 1600, 3.4, -30], [140, 1630, 2.6, 16], [840, 1600, 3.4, 30], [770, 1630, 2.4, -14]]
  for (const [x, y, sc, rot] of fg) s += at(x, y, rot, sc, `<path d="M0 0C-15 -11 -15 -30 0 -42C15 -30 15 -11 0 0Z" fill="#03100f" opacity=".9" stroke="#63e6b0" stroke-width="1" stroke-opacity=".28"/>`)
  // 孢子
  for (let i = 0; i < 26; i++) s += spark(30 + r() * (W - 60), 60 + r() * (H - 140), 2.4 + r() * 2.4, i % 3 ? 'mintL' : 'goldL')
  // 暗角
  s += `<rect width="${W}" height="${H}" fill="url(#${p}-vig)"/>`
  // 区域小挂签
  const tx = aspect === 'land' ? W - 120 : W - 96, ty = aspect === 'land' ? 46 : 54
  s += L(`M${tx - 30} 0Q${tx - 6} ${ty - 14} ${tx} ${ty - 20}`, 'gold', 1.8, { op: 0.6 })
  s += at(tx, ty + 16, -4, 1, P(rectD(-34, -26, 68, 52, 8), 'charcoal', { op: 0.72, sw: 2.2 }) + circle(0, -18, 3.6, 'gold', { sw: 1.4, hatch: false }) + `<text x="0" y="12" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="24" font-weight="700" fill="#ffe2a6" opacity=".9">02</text>`)
  return s
}

/* ============================== 白昼 ============================== */
function dayPot(k, kind, faded) {
  const { P, L, at, circle, rectD, leaf, sprout, star5, tape } = k
  const wrap = (inner) => faded ? `<g opacity=".42">${inner}</g>` : inner
  let s = ''
  s += P('M-34 4H34L25 44Q23 52 13 52H-13Q-23 52 -25 44Z', 'paper', { sw: 2.5 })
  s += P(rectD(-40, -5, 80, 15, 6), faded ? 'gray' : 'coralL', { sw: 2.3, op: 0.92 })
  s += L('M-20 14L-15 42', 'white', 2.4, { op: 0.6 })
  if (!faded) s += tape(-20, 62, 30, 10, -8, 'mintL')
  // 植物（压花标本感）
  if (kind === 'sprout') {
    s += sprout(0, 2, 1.08, faded ? 'gray' : 'mint', faded ? 'gray' : 'mintL')
  } else if (kind === 'fern') {
    s += L('M0 2V-32', faded ? 'gray' : 'mintD', 3)
    s += leaf(-2, -10, -60, 0.7, faded ? 'gray' : 'mint') + leaf(2, -14, 52, 0.74, faded ? 'gray' : 'mintL') + leaf(-1, -24, -36, 0.6, faded ? 'gray' : 'leaf') + leaf(1, -28, 34, 0.6, faded ? 'gray' : 'mint') + leaf(0, -32, 0, 0.48, faded ? 'gray' : 'leaf')
  } else if (kind === 'bloom') {
    s += L('M0 2Q-4 -20 2 -42', faded ? 'gray' : 'mintD', 3.4) + leaf(-1, -16, -56, 0.58, faded ? 'gray' : 'mint') + leaf(2, -22, 52, 0.58, faded ? 'gray' : 'mintL')
    const pc = faded ? 'gray' : 'coralL'
    s += star5(2, -52, 17, pc, 0, { sw: 1.9 }) + circle(2, -52, 5.4, faded ? 'gray' : 'gold', { sw: 1.5, hatch: false }) + circle(-15, -58, 8, faded ? 'gray' : 'coral', { sw: 1.7, op: 0.85 }) + circle(19, -60, 7.4, faded ? 'gray' : 'amber', { sw: 1.7, op: 0.85 })
  } else {
    s += L('M0 2Q2 -18 0 -32', faded ? 'gray' : 'mintD', 3) + leaf(0, -24, -40, 0.56, faded ? 'gray' : 'mint') + leaf(0, -30, 46, 0.52, faded ? 'gray' : 'mintL')
    const vc = faded ? 'gray' : 'mint'
    s += L('M-14 4C-30 24 -40 50 -30 80', vc, 2.6) + leaf(-30, 36, -128, 0.42, vc) + leaf(-34, 54, 136, 0.4, faded ? 'gray' : 'leaf') + leaf(-30, 70, -120, 0.38, vc)
    s += L('M18 8C34 22 44 42 40 64', vc, 2.4) + leaf(34, 32, 118, 0.38, faded ? 'gray' : 'mintL') + leaf(42, 50, -124, 0.36, vc)
  }
  if (faded) s += L('M-40 2H40M-34 4H34L25 44Q23 52 13 52H-13Q-23 52 -25 44Z', 'gray', 1.6, { dash: '5 5', op: 0.85 })
  return wrap(s)
}

function dayScene(k, t, aspect) {
  const { L, P, at, circle, ell, rectD, ring, ellRing, tape, leaf, star5, star4, spark, pen /* not exist */ } = k
  const p = t.p
  const LY = LAYOUT[aspect], { W, H, origin } = LY
  const r = rng(aspect === 'land' ? 9121 : 9122)
  const KAI = `KaiTi, STKaiti, 'Kaiti SC', FangSong, serif`
  let s = `<rect width="${W}" height="${H}" fill="url(#${p}-bg)"/>`
  s += `<rect width="${W}" height="${H}" fill="url(#${p}-rule)" opacity=".5"/>`
  s += `<rect width="${W}" height="${H}" fill="url(#${p}-dots)" opacity=".5"/>`

  // 淡彩水色块
  s += `<ellipse cx="${W * 0.42}" cy="${H * 0.42}" rx="${W * 0.36}" ry="${H * 0.34}" fill="#9fdcb6" opacity=".14"/>`
  s += `<ellipse cx="${W * 0.8}" cy="${H * 0.24}" rx="${W * 0.2}" ry="${H * 0.18}" fill="#f6d488" opacity=".2"/>`
  s += `<ellipse cx="${W * 0.18}" cy="${H * 0.78}" rx="${W * 0.2}" ry="${H * 0.18}" fill="#86c4d8" opacity=".14"/>`

  // 页面边框 + 折角
  s += `<rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="12" fill="none" stroke="#33241a" stroke-width="2.4" opacity=".42"/>`
  s += `<rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="8" fill="none" stroke="#33241a" stroke-width="1.2" stroke-dasharray="7 7" opacity=".28"/>`
  s += `<path d="M${W - 118} 26L${W - 26} 26L${W - 26} 118Z" fill="#f1e6cd" stroke="#33241a" stroke-width="2" opacity=".8"/><path d="M${W - 118} 26L${W - 26} 118" fill="none" stroke="#33241a" stroke-width="1.6" stroke-dasharray="5 5" opacity=".45"/>`

  // 四角胶带
  s += tape(70, 64, 78, 20, -34, 'coralL') + tape(W - 74, 66, 78, 20, 32, 'mintL')
  s += tape(74, H - 68, 78, 20, 30, 'goldL') + tape(W - 78, H - 70, 78, 20, -30, 'sky')
  // 左上回形针
  s += at(126, 110, 26, 1, `<path d="M0 0V44a8 8 0 0 0 16 0V10a6 6 0 0 0 -12 0V36" fill="none" stroke="#b9c2cc" stroke-width="4" stroke-linecap="round"/><path d="M0 0V44a8 8 0 0 0 16 0V10a6 6 0 0 0 -12 0V36" fill="none" stroke="#33241a" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`)

  // 标题吊牌
  const tagX = aspect === 'land' ? 208 : 150, tagY = aspect === 'land' ? 128 : 144
  s += L(`M${tagX - 44} 40Q${tagX - 16} ${tagY - 40} ${tagX} ${tagY - 26}`, 'brown', 2.2, { op: 0.75 })
  s += at(tagX, tagY, aspect === 'land' ? -2.5 : -1.5, 1,
    P(rectD(-116, -36, 236, 72, 8), 'kraft', { sw: 2.5 }) +
    circle(-94, -22, 5, 'paper', { sw: 2 }) + circle(-94, -22, 5, 'ink', { noStroke: true, op: 0.18 }) +
    `<text x="6" y="4" text-anchor="middle" font-family="${KAI}" font-size="36" font-weight="700" fill="#33241a" letter-spacing="4">回收温室</text>` +
    `<text x="6" y="26" text-anchor="middle" font-family="Georgia, serif" font-size="10.5" font-weight="700" fill="#7c6853" letter-spacing="2.2">02 · RECOVERY GREENHOUSE</text>`)

  // 根图钉（原点）
  const [ox, oy] = origin
  s += `<ellipse cx="${ox + 96}" cy="${oy + 6}" rx="98" ry="72" fill="#f6d488" opacity=".22"/>`
  // 红线（先画线，再压花盆与图钉）
  for (const pot of LY.pots) s += L(rootD(origin, pot, 1, true), 'ink', 3.4, { op: 0.5 }) + L(rootD(origin, pot, 1, true), 'red', 2.4)
  const lostD = rootD(LY.lost[0], LY.lost[1], 0.8, true)
  s += L(lostD, 'gray', 2.2, { dash: '6 7', op: 0.7 })
  s += L(`M${LY.lost[0][0] - 24} ${LY.lost[0][1] - 30}C${LY.lost[0][0] - 66} ${LY.lost[0][1] - 70} ${LY.lost[0][0] - 60} ${LY.lost[0][1] - 118} ${LY.lost[0][0] - 22} ${LY.lost[0][1] - 128}`, 'gray', 2, { dash: '3 7', op: 0.6 })

  // 「根」标签
  s += at(ox - 12, oy - 8, -4, 1,
    P(rectD(-56, -42, 112, 84, 8), 'paper', { sw: 2.6 }) +
    L('M-56 -8H56', 'ink', 1.2, { dash: '4 5', op: 0.35 }) +
    `<text x="0" y="16" text-anchor="middle" font-family="${KAI}" font-size="50" font-weight="700" fill="#c2492f">根</text>` +
    `<text x="0" y="-16" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="700" fill="#7c6853" letter-spacing="2">GC ROOT</text>` +
    `<path d="M-34 -42V-56M34 -42V-56" stroke="#33241a" stroke-width="1.4" opacity=".5"/>`)
  // 图钉
  s += `<circle cx="${ox}" cy="${oy - 56}" r="17" fill="#c2492f" opacity=".2"/><circle cx="${ox}" cy="${oy - 56}" r="8.6" fill="#c2492f" stroke="#33241a" stroke-width="2"/><circle cx="${ox - 3}" cy="${oy - 59}" r="2.6" fill="#fff" opacity=".7"/>`

  // 不可达对（褪色 + 铅笔批注）
  LY.lost.forEach(([x, y, sc, kind], i) => {
    s += `<ellipse cx="${x}" cy="${y + 12}" rx="64" ry="86" fill="#a9b4bf" opacity=".18"/>`
    s += at(x, y, i ? 2 : -2, sc, dayPot(k, kind, true))
    s += `<circle cx="${x}" cy="${y + 12}" r="${74 * sc}" fill="none" stroke="#33241a" stroke-width="1.6" stroke-dasharray="8 8" opacity=".3"/>`
    s += at(x + 64, y - 42, 0, 1, `<text font-family="${KAI}" font-size="34" font-weight="700" fill="#7c6853" opacity=".7">×</text>`)
  })

  // 可达花盆（纸杯栽 + 图钉）
  LY.pots.forEach(([x, y, sc, kind], i) => {
    s += at(x, y, i % 2 ? 2 : -2, sc, dayPot(k, kind, false))
    // 图钉（红线落点）
    s += `<circle cx="${x}" cy="${y - 8}" r="9" fill="#33241a" opacity=".14"/><circle cx="${x}" cy="${y - 8}" r="6.4" fill="${i % 2 ? '#3f8ea3' : '#c2492f'}" stroke="#33241a" stroke-width="1.8"/><circle cx="${x - 2}" cy="${y - 10}" r="1.8" fill="#fff" opacity=".65"/>`
  })

  // 铅笔批注与箭头
  if (aspect === 'land') {
    s += L(`M${origin[0] + 40} ${origin[1] + 88}Q${origin[0] + 90} ${origin[1] + 108} ${origin[0] + 150} ${origin[1] + 96}`, 'ink', 1.8, { dash: '4 6', op: 0.45 })
    s += L(`M${origin[0] + 150} ${origin[1] + 96}l-12 -6m12 6l-13 4`, 'ink', 1.8, { op: 0.45 })
    s += `<text x="${origin[0] + 158}" y="${origin[1] + 104}" font-family="${KAI}" font-size="22" fill="#6b5747" opacity=".8">红线从根出发</text>`
    s += `<text x="${LY.lost[0][0] - 120}" y="${LY.lost[0][1] + 104}" font-family="${KAI}" font-size="21" fill="#7c6853" opacity=".78">连不到根 → 枯萎</text>`
  } else {
    s += L(`M${origin[0] - 44} ${origin[1] + 86}Q${origin[0] - 100} ${origin[1] + 102} ${origin[0] - 156} ${origin[1] + 92}`, 'ink', 1.8, { dash: '4 6', op: 0.45 })
    s += L(`M${origin[0] - 156} ${origin[1] + 92}l12 -6m-12 6l13 4`, 'ink', 1.8, { op: 0.45 })
    s += `<text x="${origin[0] - 164}" y="${origin[1] + 98}" text-anchor="end" font-family="${KAI}" font-size="22" fill="#6b5747" opacity=".8">红线从根出发</text>`
    s += `<text x="${LY.lost[1][0] - 130}" y="${LY.lost[1][1] + 196}" text-anchor="middle" font-family="${KAI}" font-size="21" fill="#7c6853" opacity=".78">连不到根 → 枯萎</text>`
  }

  // 角落压花标本
  if (aspect === 'land') {
    s += at(140, 800, -18, 1.15, leaf(0, 0, -30, 1.0, 'mint') + leaf(8, 10, 28, 0.86, 'mintL') + leaf(-10, 8, -66, 0.72, 'leaf'))
    s += at(W - 150, H - 160, 16, 1.1, star5(0, 0, 30, 'lilacL', 0, { sw: 2.2 }) + circle(0, 0, 9, 'goldL', { sw: 1.8 }) + leaf(4, 6, 142, 0.8, 'mint'))
    s += at(W - 130, 150, 8, 1, star5(0, 0, 20, 'coralL', 0, { sw: 2 }) + circle(0, 0, 6, 'gold', { sw: 1.5 }))
  } else {
    s += at(96, 1460, -20, 1.2, leaf(0, 0, -28, 1.0, 'mint') + leaf(8, 12, 30, 0.84, 'mintL'))
    s += at(W - 110, 1420, 14, 1.1, star5(0, 0, 28, 'lilacL', 0, { sw: 2.2 }) + circle(0, 0, 8, 'goldL', { sw: 1.8 }))
    s += at(W - 96, 110, 8, 1, star5(0, 0, 20, 'coralL', 0, { sw: 2 }) + circle(0, 0, 6, 'gold', { sw: 1.5 }))
  }

  // 印章「02」与小注记
  const sx = W - 118, sy = H - 108
  s += at(sx, sy, -12, 1,
    `<circle r="34" fill="none" stroke="#c2492f" stroke-width="3" opacity=".62"/><circle r="27" fill="none" stroke="#c2492f" stroke-width="1.4" stroke-dasharray="4 4" opacity=".55"/>` +
    `<text x="0" y="9" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="28" fill="#c2492f" opacity=".7">02</text>`)

  // 彩色铅笔屑 / 小星点
  for (let i = 0; i < 16; i++) s += spark(40 + r() * (W - 80), 50 + r() * (H - 100), 2.6 + r() * 2.2, i % 2 ? 'gold' : 'mint')
  return s
}

/* ============================== 输出 ============================== */
export function regionBgSvg(style, aspect) {
  const id = aspect === 'land' ? 321 : 322
  const t = regionTheme(style, id)
  const k = makeKit(t)
  const LY = LAYOUT[aspect]
  const inner = style === 'day' ? dayScene(k, t, aspect) : nightScene(k, t, aspect)
  const cls = style === 'day' ? ' class="w4-region"' : ' class="w4-region"'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LY.W} ${LY.H}" width="${LY.W}" height="${LY.H}"${cls} data-region="02" data-style="${style}" data-aspect="${aspect}" aria-hidden="true" focusable="false">${makeDefs(t)}${extraDefs(t, style)}${inner}</svg>`
}
