// 星海拾忆 · 第四弹「失序图书馆」· 区域 01 括号峡谷 / 03 红黑棋海 / 04 版本盐湖 双风格背景
import { f, regionSvg, starField, vignette, crescent, bracket, bracketPair, mistBand, numTag, glowBlob } from './w4lib.mjs'

const KAI = `KaiTi, STKaiti, 'Kaiti SC', FangSong, serif`
const SERIF = `Georgia, 'Times New Roman', serif`

function txt(x, y, str, o = {}) {
  const { size = 20, fill = '#33241a', anchor = 'middle', fw = 700, font = SERIF, rot = 0, op = 1, ls = 0 } = o
  return `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" font-weight="${fw}" fill="${fill}" opacity="${op}"${ls ? ` letter-spacing="${ls}"` : ''}${rot ? ` transform="rotate(${rot} ${f(x)} ${f(y)})"` : ''}>${str}</text>`
}

function dayStamp(k, x, y, num, o = {}) {
  const { circle, ring, at } = k
  const r = o.r ?? 34
  return at(x, y, o.rot ?? -8, 1,
    circle(0, 0, r, 'paper', { sw: 2.2, op: .94 }) +
    ring(0, 0, r * 0.82, 'coral', 1.6, { dash: '4 4', op: .8 }) + ring(0, 0, r * 0.6, 'ink', 1.2, { op: .3 }) +
    `<text x="0" y="${f(r * 0.3)}" text-anchor="middle" font-family="${SERIF}" font-size="${f(r * 0.84)}" font-weight="700" fill="${k.col('coral')}" opacity=".92">${num}</text>`)
}

function paperBg(k, t, W, H) {
  return `<rect width="${W}" height="${H}" fill="url(#${t.p}-rule)"/>`
}

/* 把嵌套路径的公共部分集中：白昼页框（双线 + 四角胶带） */
function pageFrame(k, W, H, c = 'paper') {
  const { P, L, at, tape } = k
  const m = 26
  let s = P(`M${m} ${m}H${W - m}V${H - m}H${m}Z`, c, { sw: 2.6, op: .9 })
  s += L(`M${m + 12} ${m + 12}H${W - m - 12}V${H - m - 12}H${m + 12}Z`, 'ink', 1.4, { op: .35, dash: '8 6' })
  s += tape(m + 6, m + 2, 92, 24, -36, 'coralL') + tape(W - m - 6, m + 2, 92, 24, 36, 'goldL')
  s += tape(m + 6, H - m - 2, 92, 24, 36, 'goldL') + tape(W - m - 6, H - m - 2, 92, 24, -36, 'coralL')
  return s
}

/* ============================== 03 红黑棋海 ============================== */
const BG03 = { night: ['#1a1329', '#0d0a19', '#05040b'], day: ['#f8f1e0', '#f1e7d0', '#e8dabb'] }

function chessNode(k, x, y, r, kind, o = {}) {
  // kind: 'r' 朱红 / 'b' 玄黑 / 'g' 金
  const { circle, ring, halo, star4 } = k
  const fill = kind === 'g' ? 'gold' : kind === 'r' ? 'coral' : (k.day ? 'charcoal' : 'charcoal')
  const rim = kind === 'r' ? 'coralL' : kind === 'b' ? 'silver' : 'goldL'
  let s = ''
  if (!k.day) s += halo(x, y, r * 2.3, kind === 'r' ? 'coral' : kind === 'g' ? 'gold' : 'blue', 0.4)
  s += circle(x, y, r, fill, { sw: 2.4, op: k.day ? 1 : 0.62 })
  s += ring(x, y, r * 0.7, rim, 1.5, { dash: '3 4', op: 0.75 })
  if (o.mark === 'rot') s += ring(x, y, r * 1.7, 'gold', 2, { dash: '7 7', op: 0.65 })
  return s
}

function night03(k, t, W, H, aspect) {
  const { P, L, circle, ell, ellRing, halo, star4, spark, ribbon, at, rectD, arrow } = k
  const land = aspect === 'land', cx = W / 2
  const rootY = H * (land ? 0.7 : 0.68), y1 = rootY - H * (land ? 0.2 : 0.14), y2 = y1 - H * (land ? 0.17 : 0.11), y3 = y2 - H * (land ? 0.11 : 0.075)
  const dx1 = W * (land ? 0.13 : 0.17), dx2 = W * (land ? 0.24 : 0.3), dx3 = W * (land ? 0.3 : 0.36)
  let s = ''
  s += halo(cx, y2 - 30, W * 0.34, 'coral', 0.44) + halo(cx, y1, W * 0.28, 'gold', 0.3)
  s += starField(k, 433, W, H, 60, H * 0.52)
  // 墨海
  const seaY = H * 0.74
  s += ell(cx, seaY + H * 0.12, W * 0.66, H * 0.2, 'blueD', { sw: 0, noStroke: true, hatch: false, op: 0.28 })
  s += ell(cx, seaY, W * 0.58, H * 0.06, 'coral', { sw: 0, noStroke: true, hatch: false, op: 0.07 })
  for (let i = 0; i < 6; i++) {
    const yy = seaY + 10 + i * (H * 0.26) / 6, ww = W * (0.2 + (i % 3) * 0.07)
    s += L(`M${f(cx - ww)} ${f(yy)}Q${f(cx)} ${f(yy - 14 + (i % 2) * 24)} ${f(cx + ww)} ${f(yy)}`, 'blueL', 2, { op: 0.26 - i * 0.02, dash: '26 14' })
  }
  // 浮岛：左朱红、右玄黑
  const isl = (x, y, r, fill, rim, mirror) => at(x, y, 0, 1,
    P(`M${-r} 0L${-r * 0.62} ${-r * 0.36}L${-r * 0.2} ${-r * 0.5}L${r * 0.16} ${-r * 0.42}L${r * 0.6} ${-r * 0.34}L${r} 0L${r * 0.66} ${r * 0.3}L${r * 0.1} ${r * 0.4}L${-r * 0.5} ${r * 0.32}Z`, fill, { sw: 2.4, op: 0.6 }) +
    L(`M${-r * 0.66} ${-r * 0.1}Q0 ${r * 0.08} ${r * 0.66} ${-r * 0.04}M${-r * 0.46} ${r * 0.14}Q0 ${r * 0.24} ${r * 0.4} ${r * 0.16}`, rim, 2, { op: 0.6 }) +
    ellRing(0, r * 0.56, r * 0.86, r * 0.14, 0, rim, 2, { dash: '10 8', op: 0.4 }))
  const iy = H * (land ? 0.8 : 0.82)
  s += halo(W * 0.2, iy - 40, W * 0.14, 'coral', 0.32) + halo(W * 0.8, iy - 40, W * 0.14, 'blue', 0.26)
  s += isl(W * 0.2, iy, land ? 150 : 130, 'coral', 'coralL')
  s += isl(W * 0.8, iy, land ? 150 : 130, 'charcoal', 'blueL')
  // 岛上棋子剪影
  s += at(W * 0.2, iy - 60, 0, land ? 1.5 : 1.3, P('M-22 0H22V-10H16L12 -58L20 -76H-20L-12 -58L-16 -10Z', 'coralL', { sw: 2.2, op: 0.55 }) + circle(0, -84, 9, 'goldL', { sw: 1.8, op: 0.5 }))
  s += at(W * 0.8, iy - 60, 0, land ? 1.5 : 1.3, P('M-26 0H26V-12H20V-58H26V-72H14V-82H6L0 -96L-6 -82H-14V-72H-26V-58H-20V-12H-26Z', 'silver', { sw: 2.2, op: 0.4 }))
  // 潮汐沿树枝爬升：二叉树
  const nodes = [
    [cx, rootY, 26, 'g'], [cx - dx1, y1, 22, 'r'], [cx + dx1, y1, 22, 'b'],
    [cx - dx2, y2, 18, 'b'], [cx - dx2 + W * 0.06, y2, 18, 'r'], [cx + dx2 - W * 0.06, y2, 18, 'r'], [cx + dx2, y2, 18, 'b'],
    [cx - dx3, y3, 13, 'r'], [cx - dx2 + W * 0.03, y3, 13, 'b'], [cx + dx2 - W * 0.03, y3, 13, 'b'], [cx + dx3, y3, 13, 'r'],
  ]
  const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [4, 8], [5, 9], [6, 10]]
  const curve = (a, b) => { const [x0, y0] = a, [x2, y2] = b, my = (y0 + y2) / 2; return `M${f(x0)} ${f(y0)}C${f(x0)} ${f(my)} ${f(x2)} ${f(my)} ${f(x2)} ${f(y2)}` }
  for (const [a, b] of edges) {
    const d = curve(nodes[a], nodes[b])
    s += `<g opacity=".24"><path d="${d}" fill="none" stroke="${k.col('coral')}" stroke-width="12" stroke-linecap="round"/></g>`
    s += L(d, 'silver', 5, { op: 0.5 }) + L(d, 'charcoal', 3.4, { op: 0.85 })
    s += L(d, 'blueL', 1.8, { op: 0.7, dash: '14 10' })
    // 潮汐浪尖沿枝爬升
    const mx = (nodes[a][0] + nodes[b][0]) / 2, my = (nodes[a][1] + nodes[b][1]) / 2
    s += L(`M${f(mx - 14)} ${f(my)}q7 -8 14 0t14 0`, 'mintL', 2.2, { op: 0.65 })
  }
  for (const [x, y, r, kind] of nodes.slice(1)) s += ellRing(x, y, r * 1.9, r * 0.62, -12, 'gold', 2, { dash: '8 7', op: 0.4 })
  for (let i = 0; i < nodes.length; i++) { const [x, y, r, kind] = nodes[i]; s += chessNode(k, x, y, r, kind, { mark: i === 1 || i === 2 ? 'rot' : '' }) }
  s += arrow(cx - dx1 - 44, y1 - 30, cx + 6, y1 - 12, 'goldL', 2.6, { dash: '8 6', op: 0.6 })
  s += arrow(cx + dx1 + 44, y1 - 30, cx - 6, y1 - 12, 'goldL', 2.6, { dash: '8 6', op: 0.6 })
  s += spark(cx - dx3 + 10, y3 - 30, 4.4, 'gold') + spark(cx + dx3 - 12, y3 - 26, 4, 'coralL') + spark(cx, rootY + 54, 4, 'white')
  s += mistBand(k, cx, H * 0.9, W * 0.5, H * 0.06, 'blueL', 0.05)
  s += vignette(t, W, H) + numTag(k, W - 104, 70, '03')
  return s
}

function day03(k, t, W, H, aspect) {
  const { P, L, circle, ell, at, ring, page, tape, note, ribbon, arrow, star4, spark, sealStamp } = k
  const land = aspect === 'land', cx = W / 2
  let s = paperBg(k, t, W, H)
  // 棋谱网格
  const step = land ? 56 : 50, gx0 = 84, gx1 = W - 84, gy0 = 86, gy1 = H - 86
  s += P(`M${gx0} ${gy0}H${gx1}V${gy1}H${gx0}Z`, 'paper', { sw: 2.8, op: 0.55 })
  for (let x = gx0; x <= gx1 + 1; x += step) s += L(`M${f(x)} ${gy0}V${gy1}`, 'ink', 1.3, { op: 0.34 })
  for (let y = gy0; y <= gy1 + 1; y += step) s += L(`M${gx0} ${f(y)}H${gx1}`, 'ink', 1.3, { op: 0.34 })
  s += L(`M${gx0} ${gy0}H${gx1}M${gx0} ${gy1}H${gx1}`, 'ink', 2.8, { op: 0.75 }) + L(`M${gx0} ${gy0}V${gy1}M${gx1} ${gy0}V${gy1}`, 'ink', 2.8, { op: 0.75 })
  for (let x = gx0; x <= gx1 + 1; x += step * 3) for (let y = gy0; y <= gy1 + 1; y += step * 3) s += circle(x, y, 3, 'ink', { sw: 0, noInk: true, hatch: false, op: 0.5 })
  // 朱砂印（左上）与黑印（右上）
  s += at(170, 170, -5, 1,
    P('M-62 -62H62V62H-62Z', 'coral', { sw: 3, op: 0.9 }) + P('M-50 -50H50V50H-50Z', 'paper', { sw: 0, noInk: true, hatch: false, op: 0.0 }) +
    L('M-50 -50H50V50H-50ZM0 -40V40M-40 0H40', 'paper', 4.2, { op: 0.85 }))
  s += txt(170, 186, '红', { size: 42, fill: '#fff6ea', font: KAI, op: 0.95, rot: -5 })
  s += at(W - 170, 170, 5, 1,
    P('M-58 -58H58V58H-58Z', 'charcoal', { sw: 3, op: 0.88 }) + L('M-40 -40H40V40H-40ZM0 -40V40', 'paper', 4, { op: 0.8 }) + circle(0, 0, 13, 'paper', { sw: 0, hatch: false, op: 0.85 }))
  s += txt(W - 170, 186, '黑', { size: 40, fill: '#fbf1df', font: KAI, op: 0.95, rot: 5 })
  // 树枝（炭笔连线 + 节点）
  const rootY = H * (land ? 0.72 : 0.7), y1 = rootY - H * (land ? 0.2 : 0.15), y2 = y1 - H * (land ? 0.16 : 0.11)
  const dx1 = W * (land ? 0.12 : 0.16), dx2 = W * (land ? 0.22 : 0.28)
  const nodes = [[cx, rootY, land ? 30 : 26, 'r'], [cx - dx1, y1, land ? 26 : 22, 'b'], [cx + dx1, y1, land ? 26 : 22, 'r'], [cx - dx2, y2, land ? 20 : 17, 'r'], [cx - dx2 + W * 0.07, y2, land ? 20 : 17, 'b'], [cx + dx2 - W * 0.07, y2, land ? 20 : 17, 'r'], [cx + dx2, y2, land ? 20 : 17, 'b']]
  const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]
  const curve = (a, b) => { const [x0, y0] = a, [x2, y2] = b, my = (y0 + y2) / 2; return `M${f(x0)} ${f(y0)}C${f(x0)} ${f(my)} ${f(x2)} ${f(my)} ${f(x2)} ${f(y2)}` }
  for (const [a, b] of edges) {
    const d = curve(nodes[a], nodes[b])
    s += L(d, 'ink', 4.2, { op: 0.78 }) + L(`M${f(nodes[a][0] + 3)} ${f(nodes[a][1])}C${f(nodes[a][0] + 3)} ${f((nodes[a][1] + nodes[b][1]) / 2)} ${f(nodes[b][0] + 3)} ${f((nodes[a][1] + nodes[b][1]) / 2)} ${f(nodes[b][0] + 3)} ${f(nodes[b][1])}`, 'coral', 1.4, { op: 0.45 })
  }
  for (const [x, y, r, kind] of nodes) {
    s += circle(x, y, r, kind === 'r' ? 'coral' : 'charcoal', { sw: 2.6, op: 0.95 })
    s += ring(x, y, r * 0.66, kind === 'r' ? 'coralL' : 'silver', 1.6, { dash: '3 4', op: 0.8 })
  }
  s += ring(nodes[1][0], nodes[1][1], nodes[1][2] * 1.9, 'ink', 2, { dash: '9 7', op: 0.6 }) + ring(nodes[2][0], nodes[2][1], nodes[2][2] * 1.9, 'ink', 2, { dash: '9 7', op: 0.6 })
  s += arrow(nodes[1][0] - 64, nodes[1][1] - 32, nodes[0][0] - 14, nodes[0][1] - 40, 'gold', 2.8, { dash: '8 6' })
  s += arrow(nodes[2][0] + 64, nodes[2][1] - 32, nodes[0][0] + 14, nodes[0][1] - 40, 'gold', 2.8, { dash: '8 6' })
  // 中序键序（左下 5 个节点沿横线）
  const seqY = H * (land ? 0.87 : 0.88)
  for (let i = 0; i < 5; i++) {
    const x = cx - 200 + i * 100
    s += L(`M${x} ${seqY}h20`, 'ink', 2, { op: 0.4 }) + circle(x, seqY, 12, i % 2 ? 'charcoal' : 'coral', { sw: 2, op: 0.9 })
  }
  s += L(`M${cx - 240} ${seqY}H${cx + 240}`, 'ink', 1.6, { op: 0.5, dash: '12 8' })
  // 便签与说明
  s += at(W - 250, H * 0.84, -4, 1, note(0, 0, 220, 84, 0, 'goldL', { lines: 3, op: 0.92 }))
  s += txt(W - 250, H * 0.84 - 16, '红黑树：左到右键序不变', { size: 20, fill: k.col('ink'), font: KAI, op: 0.85 })
  s += txt(W - 250, H * 0.84 + 14, '虚线先画出下一步旋转', { size: 15, fill: k.col('inkS'), font: KAI, op: 0.78 })
  s += tape(W - 250, H * 0.84 - 48, 84, 22, -4, 'coralL') + tape(96, H - 122, 92, 24, -32, 'goldL')
  // 角落笔与页脚印
  s += at(138, H - 178, -24, 1.2, P('M-8 -50H8V38L0 52L-8 38Z', 'charcoal', { sw: 2 }) + P('M-6 -50H6V-20H-6Z', 'coral', { sw: 1.8 }))
  s += dayStamp(k, W - 112, 104, '03')
  s += spark(cx + 40, y2 - 70, 4.4, 'gold') + star4(cx - 60, y2 - 90, 7, 'gold', 0)
  return s
}

/* ============================== 04 版本盐湖 ============================== */
const BG04 = { night: ['#0f2646', '#081a31', '#030b16'], day: ['#f4fbfd', '#e4f1f6', '#d2e4ec'] }

function castleNight(k, x, y, s, variant, accent, o = {}) {
  const { P, L, at, circle, star4 } = k
  const c = o.c ?? 'blueL'
  let b = P('M-70 0H70V-12H-70Z', c, { sw: 2, op: 0.35 })
  if (variant === 0) {
    b += P('M-40 -12V-96H40V-12Z', c, { sw: 2.2, op: 0.34 }) + P('M-48 -96H-34V-108H-20V-96H-8V-108H8V-96H20V-108H34V-96H48V-86H-48Z', c, { sw: 2.2, op: 0.4 })
    b += P('M-22 -12V-34Q-22 -46 -10 -46Q2 -46 2 -34V-12Z', 'charcoal', { sw: 1.8, op: 0.6 }) + circle(0, -64, 9, 'gold', { sw: 1.8, op: 0.7 })
  } else if (variant === 1) {
    b += P('M-52 -12V-110H52V-12Z', c, { sw: 2.2, op: 0.3 }) + P('M-66 -110L-40 -156L-16 -110Z', accent, { sw: 2.2, op: 0.45 }) + P('M16 -110L40 -156L66 -110Z', accent, { sw: 2.2, op: 0.45 })
    b += P('M-14 -12V-40Q-14 -56 0 -56Q14 -56 14 -40V-12Z', 'charcoal', { sw: 1.8, op: 0.55 }) + L('M-48 -70H-22M-48 -58H-22M22 -70H48M22 -58H48', 'goldL', 1.6, { op: 0.6 })
  } else {
    b += P('M-46 -12V-120H46V-12Z', c, { sw: 2.4, op: 0.38 })
    b += P('M-56 -120Q0 -170 56 -120Z', accent, { sw: 2.4, op: 0.5 }) + L('M0 -150V-180', 'gold', 2.4) + P('M0 -180L22 -172L0 -164Z', 'coral', { sw: 1.6, op: 0.7 })
    b += circle(0, -82, 24, 'charcoal', { sw: 2, op: 0.6 }) + circle(0, -82, 19, 'paper', { sw: 1.6, op: 0.35 })
    b += L('M0 -82V-96M0 -82L10 -76', 'gold', 2.2) + star4(0, -82, 3, 'goldL', 0, { noStroke: true, op: 0.9 })
    b += P('M-14 -12V-36Q-14 -50 0 -50Q14 -50 14 -36V-12Z', 'charcoal', { sw: 1.8, op: 0.55 })
  }
  return at(x, y, 0, s, b)
}

function night04(k, t, W, H, aspect) {
  const { P, L, circle, ell, ring, halo, star4, spark, at } = k
  const land = aspect === 'land', cx = W / 2, hor = H * (land ? 0.52 : 0.46)
  let s = ''
  s += halo(W * 0.76, hor * 0.36, W * 0.2, 'blue', 0.5) + halo(cx, hor, W * 0.4, 'accent', 0.42)
  s += starField(k, 444, W, H, 70, hor * 0.9)
  // 月牙
  s += crescent(k, W * 0.8, hor * 0.3, land ? 54 : 46, 'paper', '#0a1c35', { dx: 24, op: 0.8 })
  s += halo(W * 0.8, hor * 0.3, land ? 120 : 100, 'blue', 0.4)
  // 远山
  s += ell(W * 0.16, hor - 10, W * 0.2, H * 0.07, 'blueD', { sw: 0, noStroke: true, hatch: false, op: 0.35 })
  s += ell(W * 0.88, hor - 14, W * 0.18, H * 0.06, 'blueD', { sw: 0, noStroke: true, hatch: false, op: 0.3 })
  // 湖面分层
  s += ell(cx, hor + (H - hor) * 0.5, W * 0.62, (H - hor) * 0.56, 'blueD', { sw: 0, noStroke: true, hatch: false, op: 0.3 })
  for (let i = 0; i < 4; i++) {
    const yy = hor + (H - hor) * (0.16 + i * 0.2)
    s += L(`M${f(W * 0.06)} ${f(yy)}Q${f(cx)} ${f(yy + (i % 2 ? 18 : -18))} ${f(W * 0.94)} ${f(yy)}`, 'blueL', 2, { op: 0.3 - i * 0.04 })
  }
  // 三个年代的城堡倒影：v1 旧影（虚线、更淡、更远）
  const items = land
    ? [[W * 0.3, hor - 6, 0.86, 0, 0.34], [W * 0.72, hor + 6, 0.9, 1, 0.42], [cx, hor + 44, 1.24, 2, 0.92]]
    : [[W * 0.26, hor - 6, 0.82, 0, 0.34], [W * 0.74, hor + 10, 0.86, 1, 0.42], [cx, hor + 62, 1.14, 2, 0.92]]
  for (const [x, y, sc, variant, op] of items) {
    const old = variant < 2
    if (variant === 2) s += halo(x, y - 96 * sc, 130 * sc, 'accent', 0.4)
    s += castleNight(k, x, y, sc, variant, variant === 2 ? 'blue' : 'lilac', { c: variant === 2 ? 'blueL' : (variant === 0 ? 'lilacL' : 'blueL') })
    // 倒影：水面下的模糊镜像
    s += at(x, y + (old ? 46 : 74), 0, 1, '') + ell(x, y + (old ? 40 : 62), 86 * sc, 12 * sc, variant === 2 ? 'blueL' : 'lilacL', { sw: 0, noStroke: true, hatch: false, op: old ? 0.1 : 0.18 })
    for (let j = 0; j < 3; j++) s += L(`M${f(x - 66 * sc + j * 22)} ${f(y + (old ? 56 : 86) + j * 14)}h${f(70 * sc - j * 30)}`, variant === 2 ? 'blueL' : 'lilacL', 2, { op: old ? 0.22 : 0.36, dash: old ? '6 8' : '14 9' })
    // 版本号小签
    const ty = y + (old ? 92 : 128)
    s += at(x, ty, -3, 1,
      P(`M-26 -13H14L26 0L14 13H-26Z`, old ? 'charcoal' : 'blueD', { sw: 1.8, op: 0.7 }) +
      circle(-14, 0, 3, old ? 'lilacL' : 'goldL', { sw: 1.2, hatch: false, op: 0.8 }))
    s += txt(x + 3, ty + 5, `v${variant + 1}`, { size: 15, fill: old ? '#cbb8f2' : '#eaf7ff', op: 0.9, fw: 600 })
  }
  // 回放的数字从水面浮起（右下：虚线数字 3）
  s += ring(W * (land ? 0.86 : 0.82), hor + (land ? 190 : 240), land ? 44 : 40, 'gold', 2.2, { dash: '7 6', op: 0.55 })
  s += txt(W * (land ? 0.86 : 0.82), hor + (land ? 204 : 254), '3', { size: land ? 46 : 42, fill: k.col('goldL'), op: 0.7 })
  for (let i = 0; i < 4; i++) s += L(`M${f(W * (land ? 0.86 : 0.82) - 30 + i * 18)} ${f(hor + (land ? 244 : 294) + i * 12)}h36`, 'goldL', 1.8, { op: 0.3 - i * 0.05, dash: '8 8' })
  s += spark(W * 0.2, hor + 100, 4, 'blueL') + spark(W * 0.64, hor - 140, 4, 'white') + spark(cx + 130, hor + 150, 3.4, 'gold')
  s += mistBand(k, cx, hor, W * 0.6, 18, 'blueL', 0.07)
  s += vignette(t, W, H) + numTag(k, W - 104, 70, '04')
  return s
}

function day04(k, t, W, H, aspect) {
  const { P, L, circle, ell, at, ring, tape, spark, star4 } = k
  const land = aspect === 'land', cx = W / 2
  let s = paperBg(k, t, W, H)
  // 桌面淡彩块与水波
  s += glowBlob(k, W * 0.3, H * 0.7, W * 0.3, H * 0.16, 'sky', 0.5) + glowBlob(k, W * 0.72, H * 0.3, W * 0.24, H * 0.14, 'lilacL', 0.22)
  for (let i = 0; i < 4; i++) s += L(`M${f(W * 0.1)} ${f(H * (0.86 + i * 0.03))}q${f(W * 0.2)} ${i % 2 ? 10 : -10} ${f(W * 0.4)} 0t${f(W * 0.4)} 0`, 'blue', 1.8, { op: 0.3, dash: '18 10' })
  // 三张半透明描图纸：v1 v2 v3 叠出同一座钟楼
  const sheets = [
    { x: cx - W * (land ? 0.19 : 0.16), y: H * (land ? 0.56 : 0.5), rot: -9, c: 'sky', pen: 'blue', v: 'v1', op: 0.62 },
    { x: cx, y: H * (land ? 0.52 : 0.46), rot: 3, c: 'lilacL', pen: 'lilac', v: 'v2', op: 0.42 },
    { x: cx + W * (land ? 0.2 : 0.17), y: H * (land ? 0.58 : 0.54), rot: 10, c: 'paper', pen: 'gold', v: 'v3', op: 0.7 },
  ]
  const sw = land ? 330 : 290, sh = land ? 430 : 400
  const tower = (pen, sc) => {
    let b = ''
    b += P(`M-54 ${196 * sc}H54V${60 * sc}H-54Z`, 'none', { sw: 0, noInk: true, hatch: false })
    b += L(`M-46 ${190 * sc}V${-10 * sc}H46V${190 * sc}`, pen, 4.2, { op: 0.9 })
    b += L(`M-46 ${-10 * sc}L-58 ${-22 * sc}H58L46 ${-10 * sc}`, pen, 4.2, { op: 0.9 })
    b += L(`M-30 ${-22 * sc}L-30 ${-66 * sc}L0 ${-104 * sc}L30 ${-66 * sc}L30 ${-22 * sc}`, pen, 4.4, { op: 0.9 })
    b += L(`M0 ${-104 * sc}V${-128 * sc}`, pen, 3.6, { op: 0.9 }) + circle(0, -132 * sc, 7 * sc, pen, { sw: 2.4, op: 0.9 })
    b += circle(0, 30 * sc, 40 * sc, 'paper', { sw: 3.4, op: 0.9, s: pen }) + circle(0, 30 * sc, 30 * sc, 'none', { sw: 0, noInk: true, hatch: false })
    b += L(`M0 ${30 * sc}V${2 * sc}M0 ${30 * sc}L${20 * sc} ${42 * sc}`, pen, 4, { op: 0.95 })
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b += L(`M${f(Math.sin(a) * 32 * sc)} ${f(30 * sc - Math.cos(a) * 32 * sc)}L${f(Math.sin(a) * 38 * sc)} ${f(30 * sc - Math.cos(a) * 38 * sc)}`, pen, 2.4, { op: 0.8 }) }
    b += L(`M-24 ${130 * sc}V${190 * sc}M24 ${130 * sc}V${190 * sc}`, pen, 3.6, { op: 0.8 })
    b += L(`M-24 ${130 * sc}Q0 ${112 * sc} 24 ${130 * sc}`, pen, 3.6, { op: 0.85 })
    b += L(`M-64 ${196 * sc}H64`, pen, 5, { op: 0.9 })
    return b
  }
  sheets.forEach((sh_, i) => {
    s += at(sh_.x + 10, sh_.y + 12, sh_.rot, 1, P(`M${-sw / 2} ${-sh / 2}H${sw / 2}V${sh / 2}H${-sw / 2}Z`, 'ink', { sw: 0, noInk: true, hatch: false, op: 0.1 }))
    s += at(sh_.x, sh_.y, sh_.rot, 1,
      P(`M${-sw / 2} ${-sh / 2}H${sw / 2}V${sh / 2}H${-sw / 2}Z`, sh_.c, { sw: 2.4, op: sh_.op, hatch: false }) +
      P(`M${-sw / 2} ${-sh / 2}H${sw / 2}V${sh / 2}H${-sw / 2}Z`, 'white', { sw: 0, noInk: true, hatch: false, op: 0.12 }) +
      tower(sh_.pen, land ? 0.94 : 0.86) +
      L(`M${-sw / 2 + 18} ${-sh / 2 + 18}h${sw * 0.2}`, sh_.pen, 2.4, { op: 0.5, dash: '6 6' }) +
      tape(-sw / 2 + 30, -sh / 2 + 6, 78, 22, -30, 'coralL') +
      tape(sw / 2 - 36, -sh / 2 + 4, 70, 20, 30, 'goldL'))
    s += at(sh_.x + (i - 1) * 90, sh_.y + sh / 2 + 22, sh_.rot * 0.4, 1,
      P('M-34 -15H22L34 0L22 15H-34Z', 'paper', { sw: 2, op: 0.95 }) + circle(-22, 0, 3.4, sh_.pen, { sw: 1.2, hatch: false }) +
      txt(2, 6, sh_.v, { size: 19, fill: k.col('ink'), fw: 600 }))
  })
  // 注记：同一座钟楼，三个版本
  s += at(cx, H * 0.09, -2, 1, k.note(0, 0, land ? 420 : 320, 56, 0, 'goldL', { lines: 1, op: 0.92 }))
  s += txt(cx, H * 0.09 - 2, '同一座钟楼，三张描图纸，三个版本号', { size: land ? 24 : 20, fill: k.col('ink'), font: KAI, op: 0.85 })
  s += tape(cx - (land ? 190 : 140), H * 0.09 - 26, 84, 22, -6, 'coralL') + tape(cx + (land ? 190 : 140), H * 0.09 - 26, 84, 22, 5, 'goldL')
  // 铅笔批注：旧版本用虚线
  s += L(`M${f(W * 0.1)} ${f(H * (land ? 0.74 : 0.76))}H${f(W * 0.2)}`, 'ink', 2, { op: 0.55, dash: '8 7' })
  s += txt(W * 0.2, H * (land ? 0.735 : 0.755), '旧版本用虚线，当前版本用实线', { size: land ? 20 : 18, fill: k.col('inkS'), font: KAI, anchor: 'start', op: 0.8, fw: 500 })
  s += star4(W * (land ? 0.92 : 0.86), H * (land ? 0.16 : 0.13), 12, 'gold', 8) + spark(W * 0.1, H * 0.18, 4, 'blue') + spark(W * 0.9, H * 0.9, 4.4, 'coral')
  s += dayStamp(k, W - 112, 108, '04')
  return s
}

export const REGION_BGS_A = {
  '03': (style, aspect) => regionSvg({ id: '03', style, aspect, school: 'common', seedId: 323, bg: BG03[style], scene: style === 'night' ? night03 : day03 }),
  '04': (style, aspect) => regionSvg({ id: '04', style, aspect, school: 'mysql', seedId: 324, bg: BG04[style], scene: style === 'night' ? night04 : day04 }),
}
