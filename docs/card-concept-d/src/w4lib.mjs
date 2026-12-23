// 星海拾忆 · 第四弹「失序图书馆」· 区域 / 角色共享工具
// 复用 docs/card-concept-c/src/kit.mjs 的双风格画笔（星夜=发光描边+半透填色+径向光晕；白昼=墨线+纸面平涂+彩铅排线+抖动）
import { makeKit, theme, rng } from '../../card-concept-c/src/kit.mjs'
import { makeDefs } from '../../card-concept-c/src/art.mjs'

export const f = (n) => Math.round(n * 10) / 10

/* ============================== 角色辅助 ============================== */
export function actorHelpers(k) {
  const { L, day } = k
  const glow = (d, c, w, op = 0.28) => day ? ''
    : `<path d="${d}" fill="none" stroke="${k.col(c)}" stroke-width="${w * 3.4}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`
  const seg = (d, c, w) => day ? L(d, 'ink', w + 3.4) + L(d, c, w) : L(d, c, w)
  const shadow = (x, y, rx, ry) => day
    ? `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#33241a" opacity=".13"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity=".46"/><ellipse cx="${x}" cy="${y - 3}" rx="${rx * 0.82}" ry="${ry * 0.62}" fill="url(#${k.p}-h-mint)" opacity=".34"/>`
  const thread = (d, c, w) => day
    ? L(d, 'ink', w + 1.6, { op: .55 }) + L(d, c, w)
    : `<g opacity=".3"><path d="${d}" fill="none" stroke="${k.col(c)}" stroke-width="${w * 3.4}" stroke-linecap="round"/></g>` + L(d, c, w) + L(d, 'white', Math.max(1, w * 0.32), { op: .7 })
  const pin = (x, y, r = 7, c = 'coral') => k.day
    ? k.at(x, y, 0, 1,
      L('M0 0L2 ' + (r * 3.6), 'silver', 2.2) + `<circle cx="0" cy="0" r="${r}" fill="${k.col(c)}" stroke="${k.t.ink}" stroke-width="1.8"/><circle cx="${-r * 0.3}" cy="${-r * 0.3}" r="${r * 0.32}" fill="#fff" opacity=".7"/>`)
    : k.at(x, y, 0, 1,
      `<circle cx="0" cy="0" r="${r * 1.9}" fill="${k.col(c)}" opacity=".24"/><circle cx="0" cy="0" r="${r}" fill="${k.col(c)}" stroke="#fff" stroke-width="1.4"/><circle cx="0" cy="0" r="${r * 0.32}" fill="#fff" opacity=".85"/>`)
  const paperCup = (x, y, s = 1, rim = 'coralL', fill = 'kraft') => k.at(x, y, 0, s,
    k.P('M-14 -12H14L10 12Q9 16 5 16H-5Q-9 16 -10 12Z', fill, { sw: 2 }) +
    k.P('M-16 -16H16V-9H-16Z', rim, { sw: 2, op: k.day ? 0.95 : 0.42 }))
  const eyeDot = (x, y, r, c = 'charcoal', op = .92) => k.circle(x, y, r, c, { sw: 1.2, hatch: false, op })
  const xEye = (x, y, r, c = 'coral', sw = 2.4) => k.L(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, c, sw)
  const lineEye = (x, y, r, c = 'gray', sw = 2.4) => k.L(`M${x - r} ${y}H${x + r}`, c, sw)
  return { glow, seg, shadow, thread, pin, paperCup, eyeDot, xEye, lineEye }
}

/** 通用角色 SVG 包装：meta = { id, seed, school, draw } */
export function actorSvgFrom(meta, style, state) {
  const t = theme(style, meta.school, meta.seed)
  const k = makeKit(t)
  const inner = meta.draw(k, style, state)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" class="w4-actor" data-id="${meta.id}" data-style="${style}" data-state="${state}" aria-hidden="true" focusable="false">${makeDefs(t)}${inner}</svg>`
}

/* ============================== 区域背景辅助 ============================== */
export function regionTheme(style, seedId, school, bg) {
  const t = theme(style, school, seedId)
  if (bg) t.bg = bg
  return t
}

export function regionExtraDefs(t, style, opt = {}) {
  const p = t.p
  if (style === 'day') {
    return `<pattern id="${p}-rule" width="120" height="38" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="120" y2="0" stroke="${t.ink}" stroke-opacity=".07" stroke-width="1.4"/></pattern>`
  }
  return `<radialGradient id="${p}-vig" cx=".5" cy=".46" r=".76"><stop offset=".58" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${opt.vig ?? 0.46}"/></radialGradient>`
}

/** 区域背景 SVG 包装。scene(k, t, W, H, aspect) 返回场景内部 SVG */
export function regionSvg(o) {
  const { id, style, aspect, school, seedId } = o
  const W = aspect === 'land' ? 1600 : 900, H = aspect === 'land' ? 900 : 1600
  const t = regionTheme(style, seedId, school, o.bg)
  const k = makeKit(t)
  const inner = o.scene(k, t, W, H, aspect)
  const defs = makeDefs(t) + regionExtraDefs(t, style, o.vig ? { vig: o.vig } : {})
  const wrapped = style === 'day'
    ? `<g class="w4-scene" filter="url(#${t.p}-rough)">${inner}</g>`
    : `<g class="w4-scene">${inner}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="w4-region" data-region="${id}" data-style="${style}" data-aspect="${aspect}" aria-hidden="true" focusable="false">${defs}<rect width="${W}" height="${H}" fill="url(#${t.p}-bg)"/>${wrapped}</svg>`
}

/* ---------- 可复用背景零件 ---------- */
export function starField(k, seed, W, H, n, yMax) {
  const r = rng(seed)
  let s = ''
  const lim = yMax ?? H
  for (let i = 0; i < n; i++) {
    const x = f(r() * W), y = f(r() * lim), rr = f(0.6 + r() * 1.9)
    s += `<circle cx="${x}" cy="${y}" r="${rr}" fill="#fff" opacity="${(0.2 + r() * 0.6).toFixed(2)}"/>`
  }
  for (let i = 0; i < Math.max(3, Math.round(n / 9)); i++) {
    const x = f(30 + r() * (W - 60)), y = f(30 + r() * (lim - 70)), rr = f(3 + r() * 4.5)
    s += k.star4(x, y, rr, i % 2 ? 'gold' : 'white', r() * 30, { noStroke: true, op: 0.5 + r() * 0.3, so: 0.55 })
  }
  return s
}

export function vignette(t, W, H) {
  return `<rect width="${W}" height="${H}" fill="url(#${t.p}-vig)"/>`
}

/** 带上/下尖角的月牙形山崖路径：尖角在 (xh, y±hh)，最厚处 w、厚 t，开口朝右（镜像即得 '(' 形左崖） */
export function hornPath(xh, y, hh, w, t) {
  const w2 = w - t
  const arc = (ww) => { const u = (ww * ww - hh * hh) / (2 * ww); return { R: ww - u, large: ww > hh ? 1 : 0 } }
  const a1 = arc(w), a2 = arc(w2)
  return `M${f(xh)} ${f(y - hh)}A${f(a1.R)} ${f(a1.R)} 0 ${a1.large} 0 ${f(xh)} ${f(y + hh)}A${f(a2.R)} ${f(a2.R)} 0 ${a2.large} 1 ${f(xh)} ${f(y - hh)}Z`
}

/** 月牙形（外圆 + 偏移挖空圆，适合剪影崖壁 / 月牙） */
export function crescent(k, x, y, r, fill, cut, o = {}) {
  const dx = o.dx ?? r * 0.42, rot = o.rot ?? 0
  return k.at(x, y, rot, 1,
    k.circle(0, 0, r, fill, { sw: o.sw ?? 2.4, op: o.op ?? (k.day ? 1 : 0.5), hatch: o.hatch }) +
    k.circle(dx, o.dy ?? 0, r * (o.cut ?? 0.84), cut, { sw: 0, noInk: true, noStroke: true, hatch: false, op: 1 }))
}

/** 括号弧（不含文字）：side='L' → '('，'R' → ')'；半径 r，直边在 x±r·0.55 */
export function bracket(k, x, y, r, side, c = 'ink', sw = 3, o = {}) {
  const d = side === 'L'
    ? `M${f(x + r * 0.5)} ${f(y - r)}A${f(r)} ${f(r)} 0 0 0 ${f(x + r * 0.5)} ${f(y + r)}`
    : `M${f(x - r * 0.5)} ${f(y - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x - r * 0.5)} ${f(y + r)}`
  return k.L(d, c, sw, o)
}

/** 一对括号：中心 (x,y)，半高 r，间距 gap */
export function bracketPair(k, x, y, r, c = 'ink', sw = 3, o = {}) {
  const gap = o.gap ?? r * 0.72
  return bracket(k, x - gap, y, r, 'L', c, sw, o) + bracket(k, x + gap, y, r, 'R', c, sw, o)
}

/** 横雾带：柔和椭圆 + 细线 */
export function mistBand(k, x, y, rx, ry, c, op = 0.08) {
  return k.ell(x, y, rx, ry, c, { sw: 0, noInk: true, noStroke: true, hatch: false, op })
}

/** 区域编号小挂签（星夜=深色铭牌 + 金字；白昼=牛皮吊牌 + 红线孔） */
export function numTag(k, x, y, num, o = {}) {
  const { P, L, at, circle } = k
  const w = o.w ?? 70, h = o.h ?? 40
  if (k.day) {
    return at(x, y, o.rot ?? -4, 1,
      P(`M${-w / 2} ${-h / 2}H${w / 2 - 8}L${w / 2} 0L${w / 2 - 8} ${h / 2}H${-w / 2}Z`, 'kraft', { sw: 2 }) +
      circle(0, 0, h * 0.42, 'paper', { sw: 1.6, hatch: false }) + circle(0, 0, 3.4, 'coral', { sw: 1.2, hatch: false }) +
      `<text x="-6" y="1" text-anchor="middle" dominant-baseline="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${o.fs ?? 22}" font-weight="700" fill="${k.t.ink}" opacity=".85">${num}</text>`)
  }
  return at(x, y, o.rot ?? -4, 1,
    P(`M${-w / 2} ${-h / 2}H${w / 2 - 8}L${w / 2} 0L${w / 2 - 8} ${h / 2}H${-w / 2}Z`, 'charcoal', { sw: 1.8, op: 0.78 }) +
    circle(0, 0, h * 0.42, 'gold', { sw: 1.4, hatch: false, op: 0.55 }) +
    `<text x="-6" y="1" text-anchor="middle" dominant-baseline="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${o.fs ?? 22}" font-weight="700" fill="${k.to ? k.to : '#ffe9b0'}">${num}</text>`)
}

/** 星夜柔和光斑 / 白昼淡彩块 */
export function glowBlob(k, x, y, rx, ry, c, op = 0.1) {
  return k.ell(x, y, rx, ry, c, { sw: 0, noInk: true, noStroke: true, hatch: false, op })
}
