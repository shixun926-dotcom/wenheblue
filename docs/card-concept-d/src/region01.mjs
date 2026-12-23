// 星海拾忆 · 第四弹「失序图书馆」· 区域 01 括号峡谷（栈与配对）双风格背景
import { f, regionSvg, starField, vignette, bracket, bracketPair, mistBand, numTag, glowBlob, hornPath } from './w4lib.mjs'

const KAI = `KaiTi, STKaiti, 'Kaiti SC', FangSong, serif`
const SERIF = `Georgia, 'Times New Roman', serif`

function txt(x, y, str, o = {}) {
  const { size = 20, fill = '#33241a', anchor = 'middle', fw = 700, font = KAI, rot = 0, op = 1 } = o
  return `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" font-weight="${fw}" fill="${fill}" opacity="${op}"${rot ? ` transform="rotate(${rot} ${f(x)} ${f(y)})"` : ''}>${str}</text>`
}

const BG01 = { night: ['#2c1a33', '#170e22', '#08050f'], day: ['#fff8ec', '#fbeedd', '#f2dfc6'] }

/* 山崖几何：横版峡谷窄而高，竖版崖壁贴边、峡谷更窄 */
function cliffs(land, W, H) {
  return land
    ? { xh: W * 0.345, cy: H * 0.5, hh: H * 0.54, w: W * 0.315, th: W * 0.085 }
    : { xh: W * 0.43, cy: H * 0.42, hh: H * 0.35, w: W * 0.455, th: W * 0.14 }
}

function night01(k, t, W, H, aspect) {
  const { P, L, G, circle, ell, halo, star4, spark, at } = k
  const land = aspect === 'land', cx = W / 2, hor = land ? H * 0.62 : H * 0.6
  const C = cliffs(land, W, H)
  let s = ''
  s += halo(cx, hor * 0.5, W * 0.34, 'coral', 0.5)
  s += halo(cx, hor * 0.44, W * 0.2, 'gold', 0.4)
  s += starField(k, 411, W, H, 84, hor)
  s += mistBand(k, W * 0.24, hor - 70, W * 0.24, 44, 'sky', 0.05) + mistBand(k, W * 0.76, hor - 84, W * 0.26, 52, 'coralL', 0.05)

  // 湖面
  const lakeH = H - hor
  s += ell(cx, hor + lakeH * 0.56, W * 0.7, lakeH * 0.62, 'blueD', { sw: 0, noStroke: true, hatch: false, op: 0.22 })
  s += ell(cx, hor + 10, W * 0.52, 14, 'coralL', { sw: 0, noStroke: true, hatch: false, op: 0.1 })
  for (let i = 0; i < 7; i++) {
    const yy = hor + 30 + i * (lakeH * 0.66) / 7, ww = W * (0.1 + (i % 3) * 0.05)
    s += L(`M${f(cx - ww)} ${f(yy)}Q${f(cx)} ${f(yy - 6 + (i % 2) * 10)} ${f(cx + ww)} ${f(yy)}`, 'blueL', 1.8, { op: 0.24 - i * 0.02, dash: '22 12' })
  }
  // 湖中倒影：未闭合的光弧（虚线像素）
  s += bracketPair(k, cx, hor + lakeH * 0.3, 58, 'coral', 3.4, { op: 0.42, dash: '40 12', gap: 48 })
  s += bracketPair(k, cx, hor + lakeH * 0.56, 86, 'goldL', 3, { op: 0.26, dash: '54 16', gap: 72 })

  // 月牙山崖：左 '(' 右 ')' 互为镜像
  const d = hornPath(C.xh, C.cy, C.hh, C.w, C.th)
  const cliff = (flip) => G(flip ? `translate(${W} 0) scale(-1 1)` : '',
    P(d, '#2b1c42', { sw: 2.6, s: 'coral', op: 0.92 }) +
    L(`M${f(C.xh - C.w * 0.5)} ${f(C.cy - C.hh * 0.36)}Q${f(C.xh - C.w * 0.66)} ${f(C.cy)} ${f(C.xh - C.w * 0.48)} ${f(C.cy + C.hh * 0.34)}`, 'goldL', 2.4, { op: 0.4 }) +
    L(`M${f(C.xh - C.w * 0.32)} ${f(C.cy - C.hh * 0.42)}q-14 34 -6 70M${f(C.xh - C.w * 0.26)} ${f(C.cy + C.hh * 0.02)}q-10 30 -2 58`, 'mint', 2.2, { op: 0.5, dash: '3 6' }))
  s += cliff(false) + cliff(true)

  // 雾里只露出下一对括号
  const fy = C.cy + C.hh * 0.06
  s += mistBand(k, cx, fy + 30, W * (land ? 0.2 : 0.2), 26, 'white', 0.07)
  s += bracketPair(k, cx, fy - 24, land ? 62 : 66, 'goldL', 4.2, { op: 0.78, dash: '56 10', gap: 56 })
  s += L(`M${f(cx - 34)} ${f(fy - 128)}Q${f(cx)} ${f(fy - 136)} ${f(cx + 34)} ${f(fy - 128)}`, 'goldL', 2.2, { op: 0.4 })
  s += L(`M${f(cx - 74)} ${f(fy + 68)}Q${f(cx)} ${f(fy + 78)} ${f(cx + 74)} ${f(fy + 68)}`, 'goldL', 2, { op: 0.3, dash: '10 8' })

  // 远空游弧（未闭合）
  s += bracket(k, W * 0.22, C.cy - C.hh * 0.6, 78, 'L', 'coral', 3, { op: 0.34, dash: '62 20' })
  s += bracket(k, W * 0.78, C.cy - C.hh * 0.56, 86, 'R', 'coral', 3, { op: 0.34, dash: '68 20' })
  s += bracket(k, W * 0.76, C.cy - C.hh * 0.92, 42, 'R', 'goldL', 2.6, { op: 0.28, dash: '34 12' })

  // 书脊码头 + 出口微光
  const py = H * (land ? 0.87 : 0.9)
  s += halo(cx, py - 46, 76, 'gold', 0.36)
  s += at(cx, py, 0, 1.08,
    P('M-96 -19H96V19H-96Z', 'charcoal', { sw: 2, op: 0.85 }) +
    P('M-96 -19H-66V19H-96Z', 'coral', { sw: 2, op: 0.55 }) +
    L('M-54 -8H82M-54 0H72M-54 8H58', 'goldL', 1.5, { op: 0.5 }) +
    L('M-4 19V36L4 28L12 36V19', 'coral', 2.4, { op: 0.75 }))
  s += star4(cx, py - 46, 10, 'goldL', 0, { sw: 1.6 }) + spark(cx - 48, py - 70, 4, 'gold') + spark(cx + 54, py - 64, 3.6, 'white')
  for (let i = 0; i < 12; i++) s += spark(W * 0.14 + ((i * 149) % Math.round(W * 0.72)), hor * 0.3 + ((i * 97) % Math.round(hor * 0.6)), 2.6 + (i % 3) * 0.8, i % 2 ? 'coralL' : 'goldL')
  s += mistBand(k, cx, H * 0.92, W * 0.46, 34, 'sky', 0.05)
  s += vignette(t, W, H) + numTag(k, W - 106, 70, '01')
  return s
}

function day01(k, t, W, H, aspect) {
  const { P, L, G, circle, ell, at, ring, ribbon, tape, spark, star4, leaf } = k
  const land = aspect === 'land', cx = W / 2, hor = land ? H * 0.6 : H * 0.58
  const C = cliffs(land, W, H)
  let s = `<rect width="${W}" height="${H}" fill="url(#${t.p}-rule)"/>`
  s += glowBlob(k, W * 0.22, H * 0.2, W * 0.22, H * 0.14, 'coralL', 0.16) + glowBlob(k, W * 0.8, H * 0.72, W * 0.22, H * 0.14, 'goldL', 0.16) + glowBlob(k, cx, hor * 0.7, W * 0.2, H * 0.12, 'sky', 0.3)
  // 页框
  s += L(`M40 34H${W - 40}V${H - 34}H40Z`, 'ink', 2.4, { op: 0.65 })
  s += L(`M56 50H${W - 56}V${H - 50}H56Z`, 'ink', 1.4, { op: 0.32, dash: '10 7' })
  // 折起的页角（右上）
  s += at(W - 40, 34, 0, 1, P('M0 0H-128L0 114Z', 'kraft', { sw: 2.6, op: 0.95 }) + L('M-128 0L0 114', 'ink', 1.8, { op: 0.5 }) + L('M-102 14H-18L-18 94', 'ink', 1.3, { op: 0.32, dash: '5 5' }))

  // 湖面（纸蓝椭圆 + 水纹）
  const lakeH = H - hor
  s += ell(cx, hor + lakeH * 0.54, W * 0.66, lakeH * 0.6, 'sky', { sw: 2.4, op: 0.85 })
  s += ell(cx, hor + lakeH * 0.5, W * 0.5, lakeH * 0.42, 'white', { sw: 0, noInk: true, hatch: false, op: 0.22 })
  for (let i = 0; i < 7; i++) {
    const yy = hor + 22 + i * (lakeH * 0.64) / 7, ww = W * (0.09 + (i % 3) * 0.04)
    s += L(`M${f(cx - ww)} ${f(yy)}q${f(ww)} ${i % 2 ? -8 : 8} ${f(ww * 2)} 0`, 'ink', 1.5, { op: 0.32, dash: '16 10' })
  }
  s += bracketPair(k, cx, hor + lakeH * 0.3, 56, 'blue', 3.4, { op: 0.5, dash: '40 10', gap: 46 })
  s += bracketPair(k, cx, hor + lakeH * 0.58, 82, 'coralL', 3, { op: 0.42, dash: '50 14', gap: 68 })

  // 纸崖（牛皮 + 沙色，镜像成 ')')
  const d = hornPath(C.xh, C.cy, C.hh, C.w, C.th)
  const cliff = (flip) => G(flip ? `translate(${W} 0) scale(-1 1)` : '',
    P(d, flip ? 'sand' : 'kraft', { sw: 3, op: 1 }) +
    // 崖壁排线
    L(`M${f(C.xh - C.w * 0.5)} ${f(C.cy - C.hh * 0.5)}Q${f(C.xh - C.w * 0.68)} ${f(C.cy)} ${f(C.xh - C.w * 0.48)} ${f(C.cy + C.hh * 0.44)}`, 'ink', 1.6, { op: 0.35, dash: '12 8' }) +
    L(`M${f(C.xh - C.w * 0.34)} ${f(C.cy - C.hh * 0.6)}q-12 34 -6 68M${f(C.xh - C.w * 0.28)} ${f(C.cy - C.hh * 0.1)}q-9 30 -2 56`, 'ink', 1.5, { op: 0.32 }))
  s += cliff(false) + cliff(true)
  // 崖面上的铅笔大括号：左 ( 珊瑚、右 ) 蓝
  const br = C.hh * 0.44
  s += at(C.xh - C.w * 0.52, C.cy, 0, 1, bracket(k, 0, 0, br, 'L', 'coral', 10, { op: 0.85 }) + bracket(k, 3, 4, br, 'L', 'ink', 2.6, { op: 0.55 }))
  s += at(W - (C.xh - C.w * 0.52), C.cy, 0, 1, bracket(k, 0, 0, br, 'R', 'blue', 10, { op: 0.85 }) + bracket(k, -3, 4, br, 'R', 'ink', 2.6, { op: 0.55 }))
  // 崖顶夹着的橙色书签（丝带垂下）
  const rx = C.xh - C.w * 0.6, ry = C.cy - C.hh * 0.86
  s += ribbon(`M${f(rx)} ${f(ry)}Q${f(rx + C.w * 0.18)} ${f(C.cy - C.hh * 0.3)} ${f(rx + C.w * 0.06)} ${f(C.cy + C.hh * 0.06)}`, 'coral', 11, { op: 0.92 })
  s += at(rx + C.w * 0.06, C.cy + C.hh * 0.06, 6, 1, P('M-14 -8H14V30L0 18L-14 30Z', 'coral', { sw: 2.2 }))
  s += tape(rx - 6, ry - 16, 84, 24, -24, 'goldL')
  const rx2 = W - rx
  s += ribbon(`M${f(rx2)} ${f(ry + 10)}Q${f(rx2 - C.w * 0.18)} ${f(C.cy - C.hh * 0.26)} ${f(rx2 - C.w * 0.06)} ${f(C.cy + C.hh * 0.1)}`, 'gold', 11, { op: 0.92 })
  s += at(rx2 - C.w * 0.06, C.cy + C.hh * 0.1, -6, 1, P('M-14 -8H14V30L0 18L-14 30Z', 'gold', { sw: 2.2 }))
  s += tape(rx2 + 6, ry - 6, 84, 24, 24, 'coralL')

  // 雾带 + 雾里只露出的下一对括号（铅笔淡描）
  const fy = C.cy + C.hh * 0.1
  s += mistBand(k, cx, fy + 26, W * 0.22, 30, 'paper', 0.9) + mistBand(k, cx, fy + 22, W * 0.16, 12, 'white', 0.65)
  s += bracketPair(k, cx, fy - 20, land ? 56 : 60, 'ink', 3.2, { op: 0.45, dash: '10 8', gap: 50 })
  s += L(`M${f(cx - 98)} ${f(fy - 20)}h44M${f(cx + 54)} ${f(fy - 20)}h44`, 'ink', 1.3, { op: 0.3 })
  s += txt(cx, fy - (land ? 102 : 108), '雾里只露出下一对括号', { size: land ? 23 : 21, fill: k.col('inkS'), op: 0.8 })

  // 书脊码头
  const py = H * (land ? 0.87 : 0.9)
  s += at(cx, py, 0, 1.08,
    P('M-92 -18H92V18H-92Z', 'paper', { sw: 2.6 }) +
    P('M-92 -18H-62V18H-92Z', 'coral', { sw: 2.2, op: 0.92 }) +
    L('M-52 -7H78M-52 0H68M-52 7H54', 'ink', 1.3, { op: 0.45 }) +
    L('M-2 -18V-36', 'ink', 2, { op: 0.5 }) + P('M-10 -36H6L2 -50L-6 -50Z', 'coral', { sw: 1.8 }))
  s += star4(cx, py - 64, 8, 'gold', 0, { sw: 1.6 }) + spark(cx - 50, py - 76, 4, 'gold') + spark(cx + 58, py - 70, 3.6, 'coral')

  // 便签：栈：后进先出
  const nx = land ? W - 270 : cx, ny = land ? H * 0.86 : H * 0.92
  s += at(nx, ny, -3, 1,
    k.note(0, 0, land ? 236 : 300, 84, 0, 'goldL', { lines: 0, op: 0.94 }) +
    txt(0, -8, '栈：后进先出', { size: 23, fill: k.col('ink'), op: 0.86 }) +
    txt(0, 20, '括号成对，未闭合的光弧沉在湖里', { size: 15, fill: k.col('inkS'), op: 0.78, fw: 500 }))
  s += tape(nx, ny - 46, 80, 22, -6, 'coralL')
  s += leaf(96, H - 128, -36, 1.3, 'mint') + leaf(130, H - 110, 28, 1.05, 'mintL') + leaf(72, H - 98, -10, 0.9, 'leaf')
  s += tape(70, 120, 92, 24, -28, 'goldL')
  s += at(W - 116, 112, -8, 1,
    circle(0, 0, 38, 'paper', { sw: 2.4, op: 0.94 }) + ring(0, 0, 30, 'coral', 1.6, { dash: '4 4', op: 0.8 }) + ring(0, 0, 21, 'ink', 1.2, { op: 0.3 }) +
    `<text x="0" y="12" text-anchor="middle" font-family="${SERIF}" font-size="33" font-weight="700" fill="${k.col('coral')}">01</text>`)
  return s
}

export function region01Bg(style, aspect) {
  return regionSvg({ id: '01', style, aspect, school: 'java', seedId: 311, bg: BG01[style], scene: style === 'night' ? night01 : day01 })
}
