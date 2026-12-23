// 星海拾忆 · 第四弹「失序图书馆」· 区域 05 注解钟楼 / 06 过期雪原 / 07 装订尽头 双风格背景
import { f, regionSvg, starField, vignette, bracketPair, mistBand, numTag, glowBlob } from './w4lib.mjs'

const KAI = `KaiTi, STKaiti, 'Kaiti SC', FangSong, serif`
const SERIF = `Georgia, 'Times New Roman', serif`

function txt(x, y, str, o = {}) {
  const { size = 20, fill = '#33241a', anchor = 'middle', fw = 700, font = KAI, rot = 0, op = 1, ls = 0 } = o
  return `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" font-weight="${fw}" fill="${fill}" opacity="${op}"${ls ? ` letter-spacing="${ls}"` : ''}${rot ? ` transform="rotate(${rot} ${f(x)} ${f(y)})"` : ''}>${str}</text>`
}
function dayStamp(k, x, y, num, o = {}) {
  const r = o.r ?? 34
  return k.at(x, y, o.rot ?? -8, 1,
    k.circle(0, 0, r, 'paper', { sw: 2.2, op: .94 }) + k.ring(0, 0, r * 0.82, 'coral', 1.6, { dash: '4 4', op: .8 }) + k.ring(0, 0, r * 0.6, 'ink', 1.2, { op: .3 }) +
    `<text x="0" y="${f(r * 0.3)}" text-anchor="middle" font-family="${SERIF}" font-size="${f(r * 0.84)}" font-weight="700" fill="${k.col('coral')}" opacity=".92">${num}</text>`)
}
/* 铃：半圆钟体 + 下沿 + 铃舌 */
function bell(k, x, y, s, fill = 'gold', o = {}) {
  const { P, L, at, circle, rectD } = k
  const body = `M-34 34C-34 -6 -24 -40 0 -44C24 -40 34 -6 34 34Z`
  let b = P(body, fill, { sw: o.sw ?? 2.4, op: o.op ?? (k.day ? 1 : 0.55) })
  if (o.band !== false) b += L(`M-26 12Q0 22 26 12M-22 -6Q0 2 22 -6`, o.bandC || 'goldL', 2, { op: 0.7 })
  b += P('M-40 34H40V42H-40Z', o.rimC || fill, { sw: 2.4, op: o.op ?? (k.day ? 1 : 0.6) })
  b += P(rectD(-7, -56, 14, 12, 4), o.capC || fill, { sw: 2.2 })
  b += L('M0 42V52', 'ink', 2.4, { op: 0.7 }) + circle(0, 57, 6.5, o.clapC || 'goldL', { sw: 2 })
  b += L('M-22 4Q-24 18 -20 30', 'white', 2.6, { op: 0.55 })
  return at(x, y, o.rot ?? 0, s, b)
}
/* 铃声波纹：朝右 / 朝下的同心弧 */
function ripples(k, x, y, r0, n = 3, dir = 'down', c = 'mintL', sw = 2.2) {
  let s = ''
  for (let i = 0; i < n; i++) {
    const r = r0 + i * 26
    if (dir === 'down') s += k.L(`M${f(x - r)} ${f(y)}A${f(r)} ${f(r)} 0 0 0 ${f(x + r)} ${f(y)}`, c, sw, { op: 0.75 - i * 0.2, dash: i ? '10 8' : '' })
    else s += k.L(`M${f(x)} ${f(y - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + r)}`, c, sw, { op: 0.75 - i * 0.2, dash: i ? '10 8' : '' })
  }
  return s
}

/* ============================== 05 注解钟楼 ============================== */
const BG05 = { night: ['#0d322c', '#071d1b', '#020b0a'], day: ['#fffbf1', '#f8eed8', '#efe0c2'] }

function night05(k, t, W, H, aspect) {
  const { P, L, at, circle, ell, ring, halo, star4, spark, gear, clock, arrow, rectD } = k
  const land = aspect === 'land', cx = W / 2
  const tw = land ? 150 : 140, baseY = H * 0.9, topY = land ? H * 0.17 : H * 0.2
  const cy = topY + (land ? 128 : 150), cr = land ? 84 : 88
  let s = ''
  s += halo(cx, cy, W * 0.3, 'mint', 0.45) + halo(cx, cy, cr * 2.6, 'gold', 0.5)
  s += starField(k, 455, W, H, 80, H * 0.5)
  // 阶梯基座
  s += ell(cx, baseY + 6, tw * 2.4, 26, '#08211f', { sw: 2, s: 'mint', op: 0.85 })
  s += ell(cx, baseY, tw * 1.8, 18, '#0a2825', { sw: 2, s: 'mintL', op: 0.6 })
  // 塔身
  const bodyD = `M${cx - tw} ${baseY}L${cx - tw * 0.82} ${topY + 40}H${cx + tw * 0.82}L${cx + tw} ${baseY}Z`
  s += P(bodyD, '#0b2c28', { sw: 2.6, s: 'mint', op: 0.92 })
  s += L(`M${cx - tw * 0.46} ${baseY}V${topY + 80}M${cx + tw * 0.46} ${baseY}V${topY + 80}`, 'mintL', 2, { op: 0.35, dash: '10 8' })
  s += P(`M${cx - tw - 14} ${topY + 44}H${cx + tw + 14}V${topY + 62}H${cx - tw - 14}Z`, '#0d3a34', { sw: 2.4, s: 'gold', op: 0.9 })
  // 尖顶
  s += P(`M${cx - tw - 6} ${topY + 44}L${cx} ${topY - 30}L${cx + tw + 6} ${topY + 44}Z`, '#0a2724', { sw: 2.6, s: 'mint', op: 0.95 })
  s += L(`M${cx} ${topY - 30}V${topY - 62}`, 'gold', 3) + circle(cx, topY - 68, 7, 'goldL', { sw: 2 })
  // 钟面
  s += clock(cx, cy, cr, 0, 'gold', { hands: [38, 168], sa: 205, secondC: 'coral', tickC: '#3a2a12', dial: 'paper' })
  s += L(`M${cx - cr * 0.72} ${cy + cr * 0.86}Q${cx} ${cy + cr * 1.12} ${cx + cr * 0.72} ${cy + cr * 0.86}`, 'mintL', 2.2, { op: 0.5, dash: '8 7' })
  // 钟摆
  const pbY = cy + cr + (land ? 120 : 132)
  s += L(`M${cx} ${cy + cr * 0.5}V${pbY}`, 'goldL', 3.4, { op: 0.8 })
  s += circle(cx, pbY, 17, 'gold', { sw: 2.4 }) + circle(cx - 5, pbY - 6, 4.5, 'goldL', { sw: 1.2, hatch: false })
  s += L(`M${cx - 58} ${pbY - 30}Q${cx - 74} ${pbY} ${cx - 54} ${pbY + 26}`, 'mintL', 2, { op: 0.4, dash: '6 7' })
  s += L(`M${cx + 58} ${pbY - 30}Q${cx + 74} ${pbY} ${cx + 54} ${pbY + 26}`, 'mintL', 2, { op: 0.4, dash: '6 7' })
  // 横梁 + 三口悬钟
  const bm = land ? 800 : 900
  const beamY = land ? H * 0.18 : H * 0.12
  s += P(`M${cx - bm * 0.5} ${beamY - 9}H${cx + bm * 0.5}V${beamY + 9}H${cx - bm * 0.5}Z`, '#0d3a34', { sw: 2.4, s: 'gold', op: 0.9 })
  s += L(`M${cx - bm * 0.5} ${beamY}H${cx + bm * 0.5}`, 'goldL', 1.6, { op: 0.6 })
  const bells = [[cx - bm * 0.3, 0.72], [cx + bm * 0.3, 0.72], [land ? cx - bm * 0.46 : cx, land ? 0.56 : 0.6]]
  for (const [bx, bs] of bells) {
    const by = beamY + (land ? 66 : 70)
    s += L(`M${f(bx)} ${f(beamY + 9)}V${f(by - 46 * bs)}`, 'gold', 2.6, { op: 0.8 })
    s += halo(bx, by, 90 * bs, 'mint', 0.4)
    s += bell(k, bx, by, bs, 'gold', { op: 0.62 })
    s += ripples(k, bx, by + (land ? 50 : 48), 46 * bs, 3, 'down', 'mintL', 2.4)
  }
  // 纵向升降梯：左右各一条
  const shaftOff = land ? tw + 128 : 208
  const shaft = (sx, carY, dir) => {
    let b = ''
    b += L(`M${sx - 34} ${H * 0.2}V${baseY - 10}M${sx + 34} ${H * 0.2}V${baseY - 10}`, 'mint', 2.4, { op: 0.55 })
    for (let y = H * 0.24; y < baseY - 30; y += 64) b += L(`M${sx - 34} ${f(y)}H${sx + 34}`, 'mint', 1.6, { op: 0.25, dash: '6 8' })
    b += L(`M${sx} ${H * 0.2}V${carY - 44}`, 'goldL', 2.2, { op: 0.6 })
    b += halo(sx, carY, 70, 'mint', 0.35)
    b += P(rectD(sx - 28, carY - 42, 56, 84, 8), '#0c322d', { sw: 2.4, s: 'mintL', op: 0.95 })
    b += P(rectD(sx - 18, carY - 30, 36, 30, 4), 'mintL', { sw: 1.6, op: 0.35 })
    b += arrow(sx, carY + 34, sx, carY - 10, dir > 0 ? 'goldL' : 'coral', 3.4, { op: 0.9 })
    return b
  }
  s += shaft(cx - shaftOff, H * (land ? 0.42 : 0.5), 1) + shaft(cx + shaftOff, H * (land ? 0.68 : 0.76), -1)
  // 注解气泡：三枚（齿轮 / 时钟 / 升降）
  const tag = (x, y, r, sym, dx, dy) => {
    let b = halo(x, y, r * 2.4, 'mint', 0.35)
    b += L(`M${x} ${y}Q${(x + dx) / 2} ${(y + dy) / 2 + 16} ${dx} ${dy}`, 'mintL', 2.2, { op: 0.6, dash: '7 6' })
    b += circle(x, y, r, '#0c322d', { sw: 2.4, s: 'mint', op: 0.95 }) + ring(x, y, r * 0.74, 'goldL', 1.6, { dash: '4 4', op: 0.6 })
    b += sym(x, y)
    return b
  }
  const lx = land ? W * 0.16 : W * 0.17
  s += tag(lx, H * 0.3, 38, (x, y) => gear(x, y, 20, 8, 'goldL', 0, { sw: 2, op: 0.9 }), cx - tw - 10, H * 0.3 + 40)
  s += tag(W - lx, H * 0.26, 38, (x, y) => clock(x, y, 22, 0, 'goldL', { hands: [30, 150], sa: 190, dial: '#0c322d', tickC: '#cfe9df' }), cx + tw + 60, cy - 40)
  s += tag(lx, H * (land ? 0.66 : 0.72), 38, (x, y) => arrow(x, y + 20, x, y - 20, 'goldL', 3.6) + arrow(x - 14, y + 16, x - 14, y - 16, 'coral', 3) + arrow(x + 14, y + 16, x + 14, y - 16, 'mintL', 3), cx - shaftOff, H * (land ? 0.62 : 0.66))
  s += spark(cx - tw * 2.2, H * 0.5, 4.4, 'gold') + spark(cx + tw * 2.4, H * 0.56, 4, 'mintL') + star4(cx + tw * 1.9, baseY - 40, 7, 'goldL', 0)
  s += mistBand(k, cx, H * 0.93, W * 0.46, 30, 'mintL', 0.05)
  s += vignette(t, W, H) + numTag(k, W - 106, 70, '05')
  return s
}

function day05(k, t, W, H, aspect) {
  const { P, L, at, circle, ell, ring, tape, note, arrow, spark, star4, ribbon } = k
  const land = aspect === 'land', cx = W / 2
  let s = `<rect width="${W}" height="${H}" fill="url(#${t.p}-rule)"/>`
  s += glowBlob(k, W * 0.24, H * 0.3, W * 0.2, H * 0.16, 'goldL', 0.3) + glowBlob(k, W * 0.76, H * 0.62, W * 0.2, H * 0.16, 'mintL', 0.3) + glowBlob(k, cx, H * 0.5, W * 0.26, H * 0.2, 'sky', 0.35)
  // 桌沿与页框线
  s += L(`M34 32H${W - 34}V${H - 32}H34Z`, 'ink', 2.2, { op: 0.6 })
  s += L(`M48 46H${W - 48}V${H - 46}H48Z`, 'ink', 1.3, { op: 0.3, dash: '9 7' })
  // 立体贺卡：左右两片展开的卡片，中间主卡
  const cw = land ? 380 : 340, chh = land ? 420 : 520, cyc = H * (land ? 0.52 : 0.5)
  const panel = (x, y, w, h, rot, fill, inner) => at(x + 8, y + 12, rot, 1,
    P(`M${-w / 2} ${-h / 2}H${w / 2}V${h / 2}H${-w / 2}Z`, 'ink', { sw: 0, noInk: true, hatch: false, op: 0.1 })) +
    at(x, y, rot, 1,
      P(`M${-w / 2} ${-h / 2}H${w / 2}V${h / 2}H${-w / 2}Z`, fill, { sw: 2.8, op: 1 }) +
      P(`M${-w / 2 + 10} ${-h / 2 + 10}H${w / 2 - 10}V${h / 2 - 10}H${-w / 2 + 10}Z`, fill, { sw: 1.4, op: 0.25, dash: '6 6' }) + inner)
  // 左页（便签 + 箭头）
  s += panel(cx - (land ? W * 0.21 : W * 0.23), cyc + 10, cw * 0.72, chh * 0.86, -13, 'sky',
    at(0, -chh * 0.16, -4, 1, note(0, 0, cw * 0.52, 78, 0, 'paper', { lines: 2, op: .95 })) +
    txt(0, -chh * 0.16 - 8, '前置：先加盾', { size: land ? 24 : 21, fill: k.col('ink'), op: 0.8 }) +
    txt(0, -chh * 0.16 + 18, '初始化 · 运行 · 销毁', { size: 15, fill: k.col('inkS'), op: 0.75, fw: 500 }) +
    arrow(-70, chh * 0.05, -20, chh * 0.22, 'coral', 4) + arrow(70, chh * 0.05, 20, chh * 0.22, 'coral', 4) +
    at(0, chh * 0.3, 0, 1, note(0, 0, cw * 0.5, 64, 0, 'lilacL', { lines: 1, op: .9 })) +
    txt(0, chh * 0.3 + 6, '后置：结算后治疗', { size: 19, fill: k.col('ink'), op: 0.78, fw: 500 }))
  // 右页（流程 + 便签）
  s += panel(cx + (land ? W * 0.21 : W * 0.23), cyc + 16, cw * 0.72, chh * 0.86, 12, 'goldL',
    at(0, -chh * 0.2, 3, 1, note(0, 0, cw * 0.52, 78, 0, 'paper', { lines: 2, op: .95 })) +
    txt(0, -chh * 0.2 - 8, '钟摆指向下一阶段', { size: land ? 23 : 20, fill: k.col('ink'), op: 0.8 }) +
    txt(0, -chh * 0.2 + 18, '铃声用可见波纹表示', { size: 15, fill: k.col('inkS'), op: 0.75, fw: 500 }) +
    arrow(0, chh * 0.02, 0, chh * 0.2, 'ink', 3.6, { dash: '10 8' }) + arrow(0, chh * 0.2, -54, chh * 0.32, 'mint', 3.6) + arrow(0, chh * 0.2, 54, chh * 0.32, 'coral', 3.6) +
    circle(-60, chh * 0.36, 20, 'mintL', { sw: 2.4 }) + L('M-68 ' + f(chh * 0.36) + 'h16M-60 ' + f(chh * 0.36 - 8) + 'v16', 'ink', 3, { op: 0.7 }) +
    circle(60, chh * 0.36, 20, 'coralL', { sw: 2.4 }) + L('M52 ' + f(chh * 0.36) + 'h16', 'ink', 3, { op: 0.7 }))
  // 中间主卡（铜铃）
  s += panel(cx, cyc, cw, chh, 0, 'paper',
    ribbon(`M-40 ${-chh / 2 + 4}q6 34 0 58M40 ${-chh / 2 + 4}q-6 34 0 58`, 'coral', 6, { op: 0.85 }) +
    circle(0, -chh * 0.02, cw * 0.34, 'none', { sw: 0, noInk: true, hatch: false }) +
    L(`M${-cw * 0.3} ${-chh * 0.02}H${cw * 0.3}`, 'gold', 2.4, { op: 0.5, dash: '8 6' }) +
    L(`M0 ${-chh * 0.3}V${-chh * 0.2}`, 'ink', 2.6, { op: 0.6 }) +
    at(0, -chh * 0.02, 0, cw / 250, bell(k, 0, 0, 1.5, 'gold', { sw: 3, bandC: 'goldD', rimC: 'goldL', clapC: 'coral' }) +
      L('M-34 6Q-38 30 -30 48', 'white', 3.6, { op: 0.6 })) +
    ripples(k, 0, chh * 0.16, 78, 3, 'down', 'ink', 2.4) +
    L(`M${-cw * 0.3} ${chh * 0.34}H${cw * 0.3}`, 'ink', 1.6, { op: 0.4, dash: '6 6' }) +
    txt(0, chh * 0.4, '三时司钟人 · 注解钟楼', { size: land ? 22 : 20, fill: k.col('inkS'), op: 0.8, fw: 500 }))
  s += tape(cx - cw * 0.44, cyc - chh / 2 + 10, 90, 24, -32, 'coralL') + tape(cx + cw * 0.44, cyc - chh / 2 + 8, 90, 24, 32, 'goldL')
  // 前后铃小注
  s += at(land ? W - 190 : cx + 210, H * 0.86, 4, 1, note(0, 0, land ? 260 : 240, 74, 0, 'mintL', { lines: 1, op: .93 }))
  s += txt(land ? W - 190 : cx + 210, H * 0.86 - 2, '前置铃 / 后置铃：看铃先看波纹', { size: 18, fill: k.col('ink'), op: 0.8, fw: 500 })
  s += tape(land ? W - 190 : cx + 210, H * 0.86 - 42, 76, 20, -5, 'goldL')
  s += star4(120, 118, 11, 'gold', 8) + spark(86, H * 0.72, 4, 'gold') + spark(W - 96, H * 0.2, 4, 'coral')
  s += dayStamp(k, W - 110, 106, '05')
  return s
}

/* ============================== 06 过期雪原 ============================== */
const BG06 = { night: ['#1e1849', '#120d2c', '#070515'], day: ['#fbf8fe', '#f0e9f9', '#e6dcf4'] }

function iceClock(k, x, y, r) {
  const { L, circle, ring, at } = k
  let s = ''
  s += circle(0, 0, r, 'blueL', { sw: 0, noStroke: true, hatch: false, op: 0.06 })
  s += ring(0, 0, r, 'blueL', 3, { op: 0.5 }) + ring(0, 0, r * 0.86, 'white', 1.8, { op: 0.35, dash: '6 8' })
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, l = i % 3 ? 0.78 : 0.7
    s += L(`M${f(Math.sin(a) * r * l)} ${f(-Math.cos(a) * r * l)}L${f(Math.sin(a) * r * 0.88)} ${f(-Math.cos(a) * r * 0.88)}`, 'white', i % 3 ? 2 : 3.4, { op: 0.7 })
  }
  s += L(`M0 0L${f(r * 0.36)} ${f(-r * 0.3)}`, 'blueL', 5, { op: 0.8 }) + L(`M0 0L${f(-r * 0.56)} ${f(-r * 0.14)}`, 'white', 3.6, { op: 0.75 })
  s += circle(0, 0, r * 0.06, 'white', { sw: 1.2, hatch: false, op: 0.9 })
  s += L(`M${f(-r * 0.9)} ${f(r * 0.9)}A${f(r * 1.25)} ${f(r * 1.25)} 0 0 1 ${f(r * 0.9)} ${f(r * 0.9)}`, 'lilacL', 2, { op: 0.35, dash: '10 8' })
  return at(x, y, 0, 1, s)
}

function night06(k, t, W, H, aspect) {
  const { P, L, at, circle, ell, ring, halo, star4, spark, snow, envelope, iceCrystal, moon } = k
  const land = aspect === 'land', cx = W / 2, hor = H * (land ? 0.62 : 0.58)
  let s = ''
  s += halo(cx, hor - 70, W * 0.34, 'lilac', 0.42) + halo(cx, H * 0.24, W * 0.36, 'lilac', 0.35)
  s += starField(k, 466, W, H, 70, hor)
  // 极光
  const band = (pts, c, op) => { const [a, b, cc, d] = pts; return P(`M${a[0]} ${a[1]}C${b[0]} ${b[1]} ${cc[0]} ${cc[1]} ${d[0]} ${d[1]}C${cc[0]} ${cc[1] - 60} ${b[0]} ${b[1] - 70} ${a[0]} ${a[1]}Z`, c, { sw: 0, noStroke: true, hatch: false, op }) }
  s += band([[W * 0.04, H * 0.26], [W * 0.3, H * 0.1], [W * 0.55, H * 0.24], [W * 0.96, H * 0.1]], 'mint', 0.16)
  s += band([[W * 0.08, H * 0.36], [W * 0.36, H * 0.16], [W * 0.62, H * 0.3], [W * 0.98, H * 0.18]], 'lilac', 0.14)
  s += band([[W * 0.02, H * 0.44], [W * 0.26, H * 0.26], [W * 0.6, H * 0.36], [W * 0.9, H * 0.24]], 'blue', 0.12)
  s += L(`M${W * 0.06} ${H * 0.25}Q${W * 0.5} ${H * 0.06} ${W * 0.94} ${H * 0.11}`, 'mintL', 2.6, { op: 0.55 })
  s += L(`M${W * 0.1} ${H * 0.35}Q${W * 0.5} ${H * 0.16} ${W * 0.96} ${H * 0.19}`, 'lilacL', 2.2, { op: 0.45, dash: '14 10' })
  // 远山与雪原
  s += ell(W * 0.2, hor - 6, W * 0.3, H * 0.1, 'lilacD', { sw: 0, noStroke: true, hatch: false, op: 0.4 })
  s += ell(W * 0.82, hor - 14, W * 0.26, H * 0.08, 'blueD', { sw: 0, noStroke: true, hatch: false, op: 0.4 })
  s += ell(cx, hor + (H - hor) * 0.5, W * 0.74, (H - hor) * 0.56, 'blueD', { sw: 2, s: 'blueL', op: 0.3 })
  for (let i = 0; i < 5; i++) s += L(`M${f(W * 0.08)} ${f(hor + 40 + i * (H - hor) * 0.12)}Q${f(cx)} ${f(hor + 40 + i * (H - hor) * 0.12 + (i % 2 ? 12 : -12))} ${f(W * 0.92)} ${f(hor + 40 + i * (H - hor) * 0.12)}`, 'blueL', 1.8, { op: 0.26, dash: '20 12' })
  // 冰面刻钟
  s += iceClock(k, cx, hor + (H - hor) * 0.5, land ? 165 : 175)

  // 冰封邮局（中央）
  const by = hor - 6, bw = land ? 150 : 140, bh = land ? 118 : 126
  s += halo(cx, by - bh * 0.5, bw * 2.2, 'gold', 0.35)
  s += P(`M${cx - bw} ${by}V${by - bh}H${cx + bw}V${by}Z`, '#12305c', { sw: 2.6, s: 'blueL', op: 0.85 })
  s += P(`M${cx - bw - 20} ${by - bh}L${cx - bw + 20} ${by - bh - 86}H${cx + bw - 20}L${cx + bw + 20} ${by - bh}Z`, '#173a6c', { sw: 2.6, s: 'blueL', op: 0.9 })
  s += P(`M${cx - bw - 6} ${by - bh}L${cx} ${by - bh - 40}L${cx + bw + 6} ${by - bh}Z`, 'blueL', { sw: 2, op: 0.35 })
  s += L(`M${cx - bw + 26} ${by - bh - 50}Q${cx} ${by - bh - 72} ${cx + bw - 26} ${by - bh - 50}`, 'blueL', 2, { op: 0.5, dash: '8 6' })
  // 门与圆窗
  s += P(`M${cx - 26} ${by}V${by - 64}Q${cx - 26} ${by - 86} ${cx} ${by - 86}Q${cx + 26} ${by - 86} ${cx + 26} ${by - 64}V${by}Z`, '#0b2247', { sw: 2.4, s: 'gold', op: 0.9 })
  s += circle(cx, by - bh - 24, 15, 'gold', { sw: 2.2 }) + L(`M${cx} ${by - bh - 24}V${by - bh - 34}M${cx} ${by - bh - 24}L${cx + 7} ${by - bh - 20}`, 'ink', 2)
  s += envelope(cx - bw * 0.62, by - bh * 0.56, 1.7, -8, 'paper')
  // 信箱（右侧）
  const mx = cx + bw + (land ? 120 : 70), my = by - 4
  s += L(`M${mx} ${my}V${my - 96}`, 'gold', 5) + P(`M${mx - 34} ${my - 186}Q${mx - 36} ${my - 228} ${mx} ${my - 232}Q${mx + 36} ${my - 228} ${mx + 34} ${my - 186}V${my - 100}H${mx - 34}Z`, 'coral', { sw: 2.6, op: 0.62 })
  s += P(`M${mx - 34} ${my - 132}H${mx + 34}`.replace('H', 'L') + `V${my - 118}H${mx - 34}Z`, 'charcoal', { sw: 1.8, op: 0.8 })
  s += L(`M${mx - 20} ${my - 126}H${mx + 20}`, 'goldL', 2.4, { op: 0.7 })
  s += P(`M${mx - 38} ${my - 234}Q${mx} ${my - 250} ${mx + 38} ${my - 234}Q${mx} ${my - 242} ${mx - 38} ${my - 234}Z`, 'paper', { sw: 2, op: 0.6 })
  // 飘着的信（带到期小钟）
  const letters = [[W * (land ? 0.2 : 0.24), H * (land ? 0.32 : 0.3), 1.9, -12], [W * (land ? 0.8 : 0.76), H * (land ? 0.38 : 0.36), 1.7, 10], [W * 0.36, H * (land ? 0.5 : 0.5), 1.5, 6], [W * (land ? 0.7 : 0.72), H * (land ? 0.56 : 0.56), 1.4, -8]]
  letters.forEach(([x, y, sc, rot], i) => {
    s += halo(x, y + 10, 48, i % 2 ? 'gold' : 'lilac', 0.4)
    s += envelope(x, y, sc, rot, i % 2 ? 'goldL' : 'paper')
    s += circle(x + 16 * sc * 0.7, y + 14, 7, 'coral', { sw: 1.8, hatch: false }) + L(`M${x + 16 * sc * 0.7} ${y + 14}v-4m0 4l3 2`, 'white', 1.6, { op: 0.9 })
  })
  // 冰晶与雪
  s += iceCrystal(W * 0.06, H * 0.52, 26, 46, 24, 'sky') + iceCrystal(W * 0.95, H * 0.48, 22, 40, -26, 'blueL') + iceCrystal(W * 0.1, H * 0.86, 20, 36, 12, 'lilacL') + iceCrystal(W * 0.9, H * 0.84, 24, 42, -14, 'sky')
  for (let i = 0; i < 7; i++) s += snow(W * 0.14 + ((i * 211) % Math.round(W * 0.72)), H * 0.16 + ((i * 173) % Math.round(H * 0.62)), 8 + (i % 3) * 4, i % 2 ? 'blueL' : 'white', 1.8)
  s += spark(W * 0.3, H * 0.7, 4.4, 'blueL') + spark(W * 0.74, H * 0.3, 4, 'white') + spark(cx, hor + 30, 4, 'goldL')
  s += mistBand(k, cx, hor + 16, W * 0.5, 26, 'white', 0.05)
  s += vignette(t, W, H) + numTag(k, W - 106, 70, '06')
  return s
}

function stampPost(k, x, y, r, label, rot = -10, c = 'lilac') {
  const { ring, at, L } = k
  let s = ring(0, 0, r, c, 2.6, { op: 0.85 }) + ring(0, 0, r * 0.8, c, 1.6, { dash: '3 4', op: 0.8 })
  s += L(`M${-r * 0.7} 0H${r * 0.7}M0 ${-r * 0.7}V${r * 0.7}`, c, 1.4, { op: 0.4 })
  s += `<text x="0" y="${f(r * 0.3)}" text-anchor="middle" font-family="${SERIF}" font-size="${f(r * 0.62)}" font-weight="700" fill="${k.col(c)}" opacity=".9">${label}</text>`
  return at(x, y, rot, 1, s)
}

function day06(k, t, W, H, aspect) {
  const { P, L, at, circle, ell, ring, tape, note, ribbon, spark, star4, envelope, snow } = k
  const land = aspect === 'land', cx = W / 2, cy = H * (land ? 0.56 : 0.52)
  let s = `<rect width="${W}" height="${H}" fill="url(#${t.p}-rule)"/>`
  s += glowBlob(k, W * 0.24, H * 0.3, W * 0.22, H * 0.16, 'lilacL', 0.4) + glowBlob(k, W * 0.76, H * 0.7, W * 0.22, H * 0.16, 'sky', 0.45) + glowBlob(k, cx, cy, W * 0.26, H * 0.2, 'white', 0.4)
  s += L(`M34 32H${W - 34}V${H - 32}H34Z`, 'ink', 2.2, { op: 0.55 })
  s += L(`M48 46H${W - 48}V${H - 46}H48Z`, 'ink', 1.3, { op: 0.28, dash: '9 7' })
  // 一排信封：从新鲜到过期（实线 → 虚线 → 灰色剪影）
  const n = 5, ew = land ? 190 : 160, gap = land ? 34 : 18
  const totalW = n * ew + (n - 1) * gap, x0 = cx - totalW / 2
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (ew + gap) + ew / 2, y = cy + (i % 2 ? 14 : -12) - i * (land ? 8 : 14), rot = (i - 2) * 4
    const sc = ew / 150
    const dead = i >= 3
    const fade = [1, 0.82, 0.56, 0.36, 0.22][i]
    if (i === 0) s += glowBlob(k, x, y, ew * 0.8, 120, 'lilacL', 0.35)
    s += at(x + 8, y + 12, rot, 1, P(`M${-ew * 0.62} ${-ew * 0.4}H${ew * 0.62}V${ew * 0.42}H${-ew * 0.62}Z`, 'ink', { sw: 0, noInk: true, hatch: false, op: 0.1 }))
    s += at(x, y, rot, 1,
      P(`M${-ew * 0.62} ${-ew * 0.4}H${ew * 0.62}V${ew * 0.42}H${-ew * 0.62}Z`, dead ? 'gray' : 'lilacL', { sw: dead ? 2.4 : 2.8, op: fade, dash: dead ? '10 8' : '' }) +
      L(`M${-ew * 0.62} ${-ew * 0.4}L0 ${ew * 0.06}L${ew * 0.62} ${-ew * 0.4}`, dead ? 'gray' : 'ink', 2.4, { op: Math.min(0.85, fade + 0.1), dash: dead ? '7 6' : '' }) +
      (dead ? '' : P(`M${-ew * 0.62} ${-ew * 0.4}L0 ${ew * 0.06}L${ew * 0.62} ${-ew * 0.4}Z`, 'white', { sw: 0, noInk: true, hatch: false, op: 0.18 })) +
      circle(ew * 0.36, -ew * 0.14, ew * 0.13, dead ? 'paper' : 'coral', { sw: 2, op: dead ? 0.4 : 0.9, dash: dead ? '4 4' : '' }) +
      (dead ? '' : L(`M${ew * 0.36} ${-ew * 0.14}v${-ew * 0.07}m0 ${ew * 0.07}l${ew * 0.045} ${ew * 0.03}`, 'white', 2)))
    // 邮戳
    if (!dead) s += at(x - ew * 0.12, y + ew * 0.2, 0, 1, stampPost(k, 0, 0, ew * 0.24, ['12.19', '12.20', '12.21'][Math.min(i, 2)], -12 + i * 8, i === 0 ? 'coral' : 'lilac'))
    else s += ring(x - ew * 0.12, y + ew * 0.2, ew * 0.22, 'gray', 2, { dash: '5 6', op: 0.6 })
    if (i === 4) s += at(x + ew * 0.56, y - ew * 0.4, 0, 1, P('M0 0H26M0 0V26', 'gray', { sw: 2.2, op: 0.7 }) + L('M8 8L24 24M24 8L8 24', 'coral', 2.8, { op: 0.85 }))
  }
  // 水彩雪花（从清晰到渐淡）
  for (let i = 0; i < 8; i++) {
    const x = W * 0.1 + ((i * 197) % Math.round(W * 0.8)), y = H * 0.16 + ((i * 149) % Math.round(H * 0.26)), r = 12 + (i % 3) * 7
    s += snow(x, y, r, i % 3 === 0 ? 'blue' : 'lilac', 2.2 - i * 0.12)
    if (i < 3) s += circle(x, y, r * 0.24, i % 2 ? 'lilacL' : 'sky', { sw: 0, noInk: true, hatch: false, op: 0.5 })
  }
  // 邮箱与便签
  const mbx = land ? W - 180 : W - 150, mby = H * (land ? 0.66 : 0.74)
  s += L(`M${mbx} ${mby + 120}V${mby + 30}`, 'gold', 7) + P(`M${mbx - 44} ${mby - 40}Q${mbx - 46} ${mby - 96} ${mbx} ${mby - 102}Q${mbx + 46} ${mby - 96} ${mbx + 44} ${mby - 40}V${mby + 34}H${mbx - 44}Z`, 'lilac', { sw: 2.8, op: 0.9 })
  s += P(`M${mbx - 44} ${mby - 6}H${mbx + 44}V${mby + 10}H${mbx - 44}Z`, 'ink', { sw: 2, op: 0.75 }) + L(`M${mbx - 24} ${mby + 2}H${mbx + 24}`, 'paper', 2.6, { op: 0.8 })
  s += P(`M${mbx + 44} ${mby - 60}H${mbx + 78}V${mby - 24}H${mbx + 44}Z`, 'coral', { sw: 2.2, op: 0.9 }) + L(`M${mbx + 44} ${mby - 84}V${mby - 60}`, 'coral', 3)
  s += ell(mbx, mby + 124, 110, 12, 'ink', { sw: 0, noInk: true, hatch: false, op: 0.1 })
  // 便签
  s += at(land ? 250 : cx, land ? H * 0.16 : H * 0.14, -3, 1, note(0, 0, land ? 380 : 330, 86, 0, 'goldL', { lines: 1, op: 0.94 }))
  s += txt(land ? 250 : cx, land ? H * 0.16 - 6 : H * 0.14 - 6, '区分「已经失效」与「实体被清除」', { size: land ? 25 : 21, fill: k.col('ink'), op: 0.86 })
  s += txt(land ? 250 : cx, land ? H * 0.16 + 22 : H * 0.14 + 22, '不要只靠颜色表现剩余时间', { size: 15, fill: k.col('inkS'), op: 0.76, fw: 500 })
  s += tape(land ? 250 : cx, land ? H * 0.16 - 40 : H * 0.14 - 40, 84, 22, -6, 'coralL')
  s += at(land ? 170 : cx - 150, H * (land ? 0.86 : 0.9), 3, 1, note(0, 0, land ? 250 : 230, 70, 0, 'sky', { lines: 1, op: 0.92 }))
  s += txt(land ? 170 : cx - 150, H * (land ? 0.86 : 0.9) + 6, '点击检查即清走', { size: 20, fill: k.col('ink'), op: 0.8 })
  s += star4(W * (land ? 0.1 : 0.12), H * (land ? 0.74 : 0.64), 11, 'gold', 8) + spark(W * 0.9, H * 0.24, 4, 'lilac') + spark(W * 0.3, H * 0.66, 4, 'blue')
  s += dayStamp(k, W - 108, 104, '06')
  return s
}

/* ============================== 07 装订尽头 ============================== */
const BG07 = { night: ['#17122e', '#0c0819', '#04030b'], day: ['#fffcf2', '#f8efdb', '#efe1c6'] }

function night07(k, t, W, H, aspect) {
  const { P, L, at, circle, ell, ellRing, ring, halo, star4, spark } = k
  const land = aspect === 'land', cx = W / 2
  const sy = H * (land ? 0.34 : 0.32), R = land ? 168 : 176
  let s = ''
  s += halo(cx, sy, R * 2.6, 'gold', 0.42) + halo(cx, sy, R * 3.4, 'blue', 0.3)
  s += starField(k, 477, W, H, 110, H)
  // 七道银色书脊 + 汇入天球的轨道
  const cols = ['coral', 'blue', 'mint', 'lilac', 'gold', 'silver', 'coralL']
  const spread = land ? 118 : 92, baseY = H * 0.93
  for (let i = 0; i < 7; i++) {
    const d = i - 3, bx = cx + d * spread, by = baseY - Math.abs(d) * Math.abs(d) * (land ? 4 : 5) - 26
    const ty = sy + R * 0.78 - Math.abs(d) * 6, tx = cx + d * 12
    const d1 = `M${f(bx)} ${f(by)}C${f(bx + d * 16)} ${f((by + ty) / 2)} ${f(tx + d * 22)} ${f(ty + 120)} ${f(tx)} ${f(ty)}`
    s += `<g opacity="${k.day ? 0 : 0.26}"><path d="${d1}" fill="none" stroke="${k.col(cols[i])}" stroke-width="16" stroke-linecap="round"/></g>`
    s += L(d1, 'silver', 7, { op: 0.62 }) + L(d1, 'white', 2.2, { op: 0.55 })
    s += L(d1, cols[i], 2.6, { op: 0.75, dash: '16 12' })
    // 书脊小柱
    s += at(bx, by, 0, 1,
      P('M-17 -46H17V46H-17Z', cols[i], { sw: 2.2, op: 0.62 }) +
      P('M-17 -46H-6V46H-17Z', 'charcoal', { sw: 1.8, op: 0.5 }) +
      L('M-10 -28H12M-10 -18H12M-10 24H10M-10 34H10', 'goldL', 1.6, { op: 0.6 }) +
      circle(4, 4, 5.5, 'goldL', { sw: 1.6, hatch: false, op: 0.8 }))
    s += txt(bx, by + 72, String(i + 1), { size: 19, fill: '#ffe9b0', op: 0.8 })
  }
  // 空心天球
  s += ellRing(cx, sy, R * 1.42, R * 0.52, -18, 'gold', 2.4, { op: 0.5, dash: '12 9' })
  s += ellRing(cx, sy, R * 1.3, R * 0.46, 24, 'silver', 2.2, { op: 0.5 })
  s += ring(cx, sy, R, 'silver', 4.2, { op: 0.85 }) + ring(cx, sy, R * 0.94, 'goldL', 1.6, { op: 0.55, dash: '4 6' })
  s += ellRing(cx, sy, R * 0.98, R * 0.34, 0, 'gold', 2.6, { op: 0.65 })
  s += ellRing(cx, sy, R * 0.9, R * 0.9, 66, 'blueL', 2, { op: 0.4 }) + ellRing(cx, sy, R * 0.9, R * 0.9, 114, 'blueL', 2, { op: 0.4 })
  for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7 + 0.3; s += circle(cx + Math.cos(a) * R, sy + Math.sin(a) * R, 4.4, 'goldL', { sw: 1.4, hatch: false, op: 0.85 }) }
  // 空心：暗腔 + 星核
  s += circle(cx, sy, R * 0.5, '#07051a', { sw: 2.6, s: 'silver', op: 0.95 })
  s += ring(cx, sy, R * 0.4, 'gold', 2, { dash: '6 7', op: 0.6 })
  s += halo(cx, sy, R * 0.52, 'gold', 0.75) + star4(cx, sy, R * 0.2, 'goldL', 0, { sw: 1.8 }) + circle(cx, sy, R * 0.07, 'white', { sw: 0, noStroke: true, hatch: false, op: 0.95 })
  // 纸页弧线（依次落位）
  for (let i = 0; i < 5; i++) {
    const a0 = (-150 + i * 20) * Math.PI / 180, a1 = a0 + 16 * Math.PI / 180, rr = R * 1.62
    s += L(`M${f(cx + Math.cos(a0) * rr)} ${f(sy + Math.sin(a0) * rr)}A${f(rr)} ${f(rr)} 0 0 1 ${f(cx + Math.cos(a1) * rr)} ${f(sy + Math.sin(a1) * rr)}`, 'goldL', 3, { op: 0.5 - i * 0.06 })
  }
  s += spark(cx - R * 1.5, sy - R * 0.9, 4.4, 'gold') + spark(cx + R * 1.6, sy + R * 0.6, 4, 'white') + spark(cx, H * 0.86, 4, 'goldL')
  s += mistBand(k, cx, H * 0.96, W * 0.5, 28, 'blueL', 0.06)
  s += vignette(t, W, H) + numTag(k, W - 106, 70, '07')
  return s
}

function day07(k, t, W, H, aspect) {
  const { P, L, at, circle, ell, ring, tape, page, note, ribbon, spark, star4, leaf, scissors, sprout, envelope, gear, clock, arrow } = k
  const land = aspect === 'land', cx = W / 2, cy = H * (land ? 0.6 : 0.58)
  let s = `<rect width="${W}" height="${H}" fill="url(#${t.p}-rule)"/>`
  s += glowBlob(k, cx, cy - 40, W * 0.3, H * 0.24, 'goldL', 0.3) + glowBlob(k, W * 0.2, H * 0.26, W * 0.2, H * 0.14, 'coralL', 0.18) + glowBlob(k, W * 0.8, H * 0.24, W * 0.2, H * 0.14, 'sky', 0.4)
  // 装订台（牛皮桌面）
  const ty = H * (land ? 0.76 : 0.7)
  s += P(`M40 ${ty}H${W - 40}V${H - 36}H40Z`, 'kraft', { sw: 3, op: 0.95 })
  s += P(`M40 ${ty}H${W - 40}V${ty + 18}H40Z`, 'sand', { sw: 2.4, op: 0.95 })
  for (let i = 0; i < 5; i++) s += L(`M${80 + i * 30} ${ty + 44 + (i % 2) * 16}h${W * 0.16}M${W - 120 - i * 26} ${ty + 60 + (i % 3) * 12}h${W * 0.1}`, 'ink', 1.5, { op: 0.22 })
  // 页框线
  s += L(`M34 30H${W - 34}V${H - 30}H34Z`, 'ink', 2.2, { op: 0.55 })
  // 前六区纸材围成装订台：6 张小卡（括号 / 压花 / 棋谱 / 描图纸 / 钟铃 / 信封）
  const items = [
    { a: -158, icon: (x, y) => bracketPair(k, x, y, 26, 'coral', 5, { gap: 20 }), c: 'sky', t: '括号' },
    { a: -122, icon: (x, y) => sprout(x, y + 18, 1.5, 'mint', 'mintL'), c: 'paper', t: '压花' },
    { a: -86, icon: (x, y) => { let b = ''; for (let i = 0; i < 3; i++) b += L(`M${x - 30} ${y - 22 + i * 22}h60M${x - 30 + i * 30} ${y - 32}v64`, 'ink', 2, { op: 0.55 }); return b + circle(x - 14, y - 8, 8, 'coral', { sw: 2 }) + circle(x + 16, y + 14, 8, 'charcoal', { sw: 2 }) }, c: 'goldL', t: '棋谱' },
    { a: -50, icon: (x, y) => { let b = P(`M${x - 20} ${y + 22}V${y - 8}H${x + 20}V${y + 22}Z`, 'sky', { sw: 2 }); b += L(`M${x - 24} ${y - 8}L${x - 12} ${y - 26}H${x + 12}L${x + 24} ${y - 8}`, 'ink', 2.2, { op: 0.6 }) + circle(x, y + 2, 8, 'paper', { sw: 1.8 }) + L(`M${x} ${y + 2}v-5m0 5l4 2`, 'ink', 1.8, { op: 0.7 }); return b }, c: 'lilacL', t: '描图纸' },
    { a: -16, icon: (x, y) => bell(k, x, y + 2, 0.62, 'gold', { sw: 2.2 }), c: 'mintL', t: '钟铃' },
    { a: 20, icon: (x, y) => envelope(x, y, 2.6, -6, 'lilacL'), c: 'paper', t: '信封' },
  ]
  const arcR = land ? { rx: W * 0.36, ry: H * 0.36 } : { rx: W * 0.36, ry: H * 0.3 }
  const ac = land ? [cx, H * 0.56] : [cx, H * 0.52]
  const cw = land ? 150 : 128, ch = land ? 176 : 150
  items.forEach((it, i) => {
    const ang = it.a * Math.PI / 180, x = ac[0] + Math.cos(ang) * arcR.rx, y = ac[1] + Math.sin(ang) * arcR.ry + 28
    const rot = (i - 2) * 5
    // 连接线（虚线）指向中央装订处
    s += L(`M${f(x)} ${f(y)}Q${f((x + cx) / 2)} ${f((y + cy) / 2 - 30)} ${f(cx)} ${f(cy - 20)}`, 'ink', 2, { op: 0.4, dash: '8 7' })
    s += at(x + 6, y + 8, rot, 1, P(`M${-cw / 2} ${-ch / 2}H${cw / 2}V${ch / 2}H${-cw / 2}Z`, 'ink', { sw: 0, noInk: true, hatch: false, op: 0.1 }))
    s += at(x, y, rot, 1,
      P(`M${-cw / 2} ${-ch / 2}H${cw / 2}V${ch / 2}H${-cw / 2}Z`, it.c, { sw: 2.6, op: 1 }) +
      L(`M${-cw / 2 + 8} ${-ch / 2 + 8}H${cw / 2 - 8}V${ch / 2 - 8}H${-cw / 2 + 8}Z`, 'ink', 1.3, { op: 0.3, dash: '5 5' }) +
      it.icon(0, -6) + txt(0, ch / 2 - 22, it.t, { size: land ? 20 : 18, fill: k.col('ink'), op: 0.8 }) +
      tape(0, -ch / 2 + 2, 66, 18, (i % 2 ? 6 : -6), i % 2 ? 'coralL' : 'goldL'))
  })
  // 中央：最后一页（留白 + 盖章位）
  const pw = land ? 270 : 240, ph = land ? 330 : 350, py = H * (land ? 0.6 : 0.56)
  s += at(cx + 10, py + 14, -2, 1, P(`M${-pw / 2} ${-ph / 2}H${pw / 2}V${ph / 2}H${-pw / 2}Z`, 'ink', { sw: 0, noInk: true, hatch: false, op: 0.12 }))
  s += at(cx, py, -2, 1,
    P(`M${-pw / 2} ${-ph / 2}H${pw / 2}V${ph / 2}H${-pw / 2}Z`, 'paper', { sw: 3, op: 1 }) +
    L(`M${-pw / 2 + 22} ${-ph / 2 + 26}H${pw / 2 - 26}M${-pw / 2 + 22} ${-ph / 2 + 50}H${pw / 2 - 40}M${-pw / 2 + 22} ${-ph / 2 + 74}H${pw / 2 - 60}`, 'ink', 1.6, { op: 0.32 }) +
    // 左侧装订缝线
    L(`M${-pw / 2 + 8} ${-ph / 2 + 30}V${ph / 2 - 30}`, 'coral', 3, { dash: '14 12' }) +
    L(`M${-pw / 2 + 2} ${-ph / 2 + 40}h14M${-pw / 2 + 2} ${-ph / 2 + 96}h14M${-pw / 2 + 2} ${-ph / 2 + 152}h14M${-pw / 2 + 2} ${-ph / 2 + 208}h14`, 'coral', 2.6, { op: 0.75 }) +
    // 盖章位
    circle(0, 6, 76, 'paper', { sw: 2.4, op: 0.8 }) + ring(0, 6, 76, 'coral', 2.6, { dash: '8 6', op: 0.7 }) + ring(0, 6, 62, 'ink', 1.4, { op: 0.3, dash: '3 5' }) +
    star4(0, 6, 22, 'coralL', 8, { sw: 1.8, op: 0.85 }) +
    txt(0, 6 + 46, '本局最常用的知识系别', { size: 14, fill: k.col('inkS'), op: 0.7, fw: 500 }) +
    txt(0, -ph / 2 + 120, '最后一页', { size: land ? 30 : 26, fill: k.col('ink'), op: 0.82 }) +
    txt(0, ph / 2 - 34, '留给你盖章', { size: land ? 20 : 18, fill: k.col('inkS'), op: 0.75, fw: 500 }) +
    ribbon(`M${pw / 2 - 40} ${ph / 2 - 8}q10 34 0 62`, 'gold', 7, { op: 0.85 }) +
    P(`M${pw / 2 - 40} ${ph / 2 + 54}l-8 22l8 -8l8 8Z`, 'gold', { sw: 1.8, op: 0.9 }))
  // 装订工具：剪刀、线轴、丝带
  s += at(cx - pw / 2 - 46, ty + 40, 18, 1.5, scissors(0, 0, 1, 0, 'silver', 'coral'))
  s += at(cx + pw / 2 + 54, ty + 42, 0, 1, circle(0, 0, 22, 'coralL', { sw: 2.4 }) + circle(0, 0, 9, 'paper', { sw: 1.8 }) + L(`M-30 12Q-58 0 -40 -22Q-26 -34 -18 -20`, 'coral', 3.2, { op: 0.8 }))
  // 便签
  s += at(land ? 178 : cx - 120, H * (land ? 0.15 : 0.13), -3, 1, note(0, 0, land ? 330 : 300, 80, 0, 'goldL', { lines: 1, op: 0.94 }))
  s += txt(land ? 178 : cx - 120, H * (land ? 0.15 : 0.13) - 6, '纸页依次落位，组成星图', { size: land ? 24 : 21, fill: k.col('ink'), op: 0.84 })
  s += txt(land ? 178 : cx - 120, H * (land ? 0.15 : 0.13) + 22, '前六区的纸材围成装订台', { size: 15, fill: k.col('inkS'), op: 0.76, fw: 500 })
  s += tape(land ? 178 : cx - 120, H * (land ? 0.15 : 0.13) - 42, 80, 20, -5, 'coralL')
  s += leaf(92, H * 0.23, -30, 1.3, 'mint') + leaf(122, H * 0.25, 30, 1.0, 'mintL')
  s += star4(W - 168, H * 0.2, 12, 'gold', 8) + spark(W * 0.86, H * 0.34, 4, 'coral') + spark(W * 0.12, H * 0.36, 4, 'gold')
  s += dayStamp(k, W - 110, 104, '07')
  return s
}

export const REGION_BGS_B = {
  '05': (style, aspect) => regionSvg({ id: '05', style, aspect, school: 'spring', seedId: 325, bg: BG05[style], scene: style === 'night' ? night05 : day05 }),
  '06': (style, aspect) => regionSvg({ id: '06', style, aspect, school: 'redis', seedId: 326, bg: BG06[style], scene: style === 'night' ? night06 : day06 }),
  '07': (style, aspect) => regionSvg({ id: '07', style, aspect, school: 'common', seedId: 327, bg: BG07[style], scene: style === 'night' ? night07 : day07 }),
}
