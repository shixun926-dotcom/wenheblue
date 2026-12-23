// 星海拾忆 · 第三弹「群星共鸣」· 双风格卡画工具库
// 同一套母题几何，按 style='night'|'day' 映射不同材质：星夜=发光描边+半透填色；白昼=墨线+纸面平涂+彩铅排线。

export const SCHOOLS = {
  java:   { snake: 52, name: 'Java',   label: 'JAVA · 赤焰星轨',   title: '赤焰星轨', glyph: 'M0 -8L8.4 6.4H-8.4Z',
            accent: { day: '#d9553a', night: '#ff8f6b' }, accentL: { day: '#f0916f', night: '#ffc2a8' }, glow: '255,140,100',
            dayBg: ['#fffaf0', '#f9e2d0', '#f4d3bb'], nightBg: ['#102b55', '#0a1738', '#060b1d'] },
  mysql:  { snake: 62, name: 'MySQL',  label: 'MYSQL · 深蓝档案',  title: '深蓝档案', glyph: 'M-7 -7H7V7H-7Z',
            accent: { day: '#3f8ea3', night: '#5cc8ff' }, accentL: { day: '#86c4d8', night: '#c8f2ff' }, glow: '90,190,255',
            dayBg: ['#f8fcfc', '#e6f2f6', '#d5e7ee'], nightBg: ['#11345c', '#081b36', '#040d20'] },
  spring: { snake: 72, name: 'Spring', label: 'SPRING · 翡翠织界', title: '翡翠织界', glyph: 'M0 -9.5Q10 -2 4 8H-4Q-10 -2 0 -9.5Z',
            accent: { day: '#4a9d6e', night: '#5fe0a8' }, accentL: { day: '#9fdcb6', night: '#c6ffe3' }, glow: '100,235,180',
            dayBg: ['#fafcf4', '#e8f3e2', '#d8ecd4'], nightBg: ['#0d322c', '#061c19', '#040e10'] },
  redis:  { snake: 82, name: 'Redis',  label: 'REDIS · 紫电回响',  title: '紫电回响', glyph: 'M-8 5L-3 -8L8 -4L4 8Z',
            accent: { day: '#8b6fc4', night: '#c79bff' }, accentL: { day: '#c5afe9', night: '#ead8ff' }, glow: '180,140,255',
            dayBg: ['#fbf8fe', '#eee6f8', '#e2d6f2'], nightBg: ['#1e1652', '#100b2c', '#070415'] },
  common: { snake: 92, name: '星海通用', label: '星海通用 · 琥珀金', title: '琥珀金', glyph: 'M0 -10C1 -3 3 -1 10 0C3 1 1 3 0 10C-1 3 -3 1 -10 0C-3 -1 -1 -3 0 -10Z',
            accent: { day: '#d99b3e', night: '#ffd27a' }, accentL: { day: '#f6d488', night: '#fff0c4' }, glow: '255,200,110',
            dayBg: ['#fffbf1', '#f8ecd2', '#f1e0bd'], nightBg: ['#33224d', '#1b1433', '#0c0818'] },
}

const DAY = {
  style: 'day',
  ink: '#33241a', inkS: '#6b5747', paper: '#fffaf0', white: '#fffdf7', cream: '#f7ead2',
  coral: '#d9553a', coralL: '#f19a7e', coralD: '#a8391f', peach: '#f6c4a8',
  blue: '#3f8ea3', blueL: '#86c4d8', blueD: '#235f72', sky: '#d3e9ef',
  mint: '#4a9d6e', mintL: '#9fdcb6', mintD: '#286849', leaf: '#7fbf7f',
  lilac: '#8b6fc4', lilacL: '#c5afe9', lilacD: '#5b3f8e', plum: '#3b2a5c',
  gold: '#d99b3e', goldL: '#f6d488', goldD: '#a56b1f', amber: '#eda94f',
  navy: '#2c3f63', charcoal: '#4a4238', gray: '#a9b4bf', brown: '#8a6240', red: '#c2492f', pink: '#efb7bf',
  silver: '#b9c2cc', kraft: '#d9b98c', sand: '#ead7b2',
}

const NIGHT = {
  style: 'night',
  ink: '#fff1dc', inkS: '#b9c7e8', paper: '#f2e7d2', white: '#fffaf0', cream: '#ffe9c4',
  coral: '#ff8f6b', coralL: '#ffc2a8', coralD: '#ff5e42', peach: '#ffd3b8',
  blue: '#66ccff', blueL: '#bfeaff', blueD: '#3b93d6', sky: '#a9d8ff',
  mint: '#63e6b0', mintL: '#c6ffe3', mintD: '#2fbf8a', leaf: '#7fe6a0',
  lilac: '#c79bff', lilacL: '#ead8ff', lilacD: '#9a6cf0', plum: '#5e3f9e',
  gold: '#ffd27a', goldL: '#fff0c4', goldD: '#e09b3a', amber: '#ffb85c',
  navy: '#5f8fe0', charcoal: '#241d40', gray: '#93a4c8', brown: '#d0a070', red: '#ff7a5c', pink: '#ffb4cc',
  silver: '#dfe9ff', kraft: '#caa878', sand: '#c9b088',
}

export const HALO_KEYS = ['coral', 'blue', 'mint', 'lilac', 'gold', 'peach', 'white', 'accent']

export function theme(style, school, id) {
  const s = SCHOOLS[school]
  const base = style === 'day' ? DAY : NIGHT
  const t = { ...base, p: `w3${id}${style === 'day' ? 'd' : 'n'}`, style, school, id, s }
  t.accent = s.accent[style]
  t.accentL = s.accentL[style]
  t.bg = style === 'day' ? s.dayBg : s.nightBg
  return t
}

export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 7
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}
const f1 = n => Math.round(n * 100) / 100

/* ============================== 几何路径 ============================== */
const circleD = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`
const ellipseD = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`
const rectD = (x, y, w, h, r = 0) => {
  if (!r) return `M${f1(x)} ${f1(y)}h${f1(w)}v${f1(h)}h${f1(-w)}Z`
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)
  return `M${f1(x + rr)} ${f1(y)}h${f1(w - 2 * rr)}a${rr} ${rr} 0 0 1 ${rr} ${rr}v${f1(h - 2 * rr)}a${rr} ${rr} 0 0 1 ${-rr} ${rr}h${f1(-(w - 2 * rr))}a${rr} ${rr} 0 0 1 ${-rr} ${-rr}v${f1(-(h - 2 * rr))}a${rr} ${rr} 0 0 1 ${rr} ${-rr}Z`
}
const star4D = (r, k = r * 0.24) => `M0 ${f1(-r)}Q${f1(k * 0.5)} ${f1(-k * 0.5)} ${f1(r)} 0Q${f1(k * 0.5)} ${f1(k * 0.5)} 0 ${f1(r)}Q${f1(-k * 0.5)} ${f1(k * 0.5)} ${f1(-r)} 0Q${f1(-k * 0.5)} ${f1(-k * 0.5)} 0 ${f1(-r)}Z`
const star5D = r => {
  let d = ''
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.44 : r; d += `${i ? 'L' : 'M'}${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)}` }
  return d + 'Z'
}
const gearD = (r, teeth = 10, inner = 0.76, hole = 0.34) => {
  const n = teeth * 4; let d = ''
  for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n - Math.PI / 2, rr = (i % 4 < 2) ? r : r * inner; d += `${i ? 'L' : 'M'}${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)}` }
  d += 'Z'
  if (hole) { const hr = r * hole; d += `M${f1(-hr)} 0a${f1(hr)} ${f1(hr)} 0 1 0 ${f1(2 * hr)} 0a${f1(hr)} ${f1(hr)} 0 1 0 ${f1(-2 * hr)} 0Z` }
  return d
}
const pointAt = (x, y, deg, len) => [x + Math.sin(deg * Math.PI / 180) * len, y - Math.cos(deg * Math.PI / 180) * len]

/* ============================== 工具库 ============================== */
export function makeKit(t) {
  const day = t.style === 'day'
  const p = t.p
  const col = k => (t[k] !== undefined ? t[k] : k)

  const P = (d, fill, o = {}) => {
    const c = col(fill)
    if (day) {
      const sw = o.sw ?? 2.3
      const st = o.noInk ? '' : ` stroke="${o.s ? col(o.s) : t.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`
      const op = o.op != null ? ` fill-opacity="${o.op}"` : ''
      const dash = o.dash ? ` stroke-dasharray="${o.dash}"` : ''
      const even = o.evenodd ? ' fill-rule="evenodd"' : ''
      let out = `<path d="${d}" fill="${c}"${op}${st}${dash}${even}/>`
      if (o.hatch !== false && !o.noInk) out += `<path d="${d}" fill="url(#${p}-hatch)" opacity="${o.hatchOp ?? 0.55}"${even}/>`
      return out
    }
    const sw = o.sw ?? 2
    const st = o.noStroke ? 'none' : (o.s ? col(o.s) : c)
    const op = o.op ?? 0.26
    const dash = o.dash ? ` stroke-dasharray="${o.dash}"` : ''
    const even = o.evenodd ? ' fill-rule="evenodd"' : ''
    return `<path d="${d}" fill="${c}" fill-opacity="${op}" stroke="${st}" stroke-width="${sw}" stroke-opacity="${o.so ?? 0.95}" stroke-linejoin="round" stroke-linecap="round"${dash}${even}/>`
  }

  const L = (d, c = 'ink', sw, o = {}) => {
    const w = sw ?? (day ? 2.3 : 2)
    return `<path d="${d}" fill="none" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`
  }
  const G = (tr, inner) => `<g${tr ? ` transform="${tr}"` : ''}>${inner}</g>`
  const at = (x, y, rot = 0, s = 1, inner = '') => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f1(rot)})` : ''}${s !== 1 ? ` scale(${f1(s)})` : ''}">${inner}</g>`

  /* ---- 基础图形 ---- */
  const circle = (x, y, r, fill, o = {}) => P(circleD(x, y, r), fill, o)
  const ell = (x, y, rx, ry, fill, o = {}) => P(ellipseD(x, y, rx, ry), fill, o)
  const rect = (x, y, w, h, r, fill, o = {}) => P(rectD(x, y, w, h, r), fill, o)
  const ln = (x1, y1, x2, y2, c, sw, o = {}) => L(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, c, sw, o)
  const ring = (x, y, r, c, sw, o = {}) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="${col(c)}" stroke-width="${sw ?? 2}"${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.cap ? ` stroke-linecap="${o.cap}"` : ''}/>`
  const ellRing = (x, y, rx, ry, rot, c, sw, o = {}) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})" fill="none" stroke="${col(c)}" stroke-width="${sw ?? 2}"${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`

  /* ---- 光晕 / 星星 ---- */
  const halo = (x, y, r, key = 'accent', op = 0.7) => day ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${p}-h-${key === 'accent' ? 'accent' : key})" opacity="${op}"/>`
  const star4 = (x, y, r, fill = 'gold', rot = 0, o = {}) => at(x, y, rot, 1, P(star4D(r), fill, { sw: o.sw ?? (day ? 1.8 : 1.6), hatch: false, ...o }))
  const star5 = (x, y, r, fill = 'gold', rot = 0, o = {}) => at(x, y, rot, 1, P(star5D(r), fill, { sw: o.sw ?? (day ? 1.9 : 1.7), ...o }))
  const spark = (x, y, r, fill = 'gold', o = {}) => {
    if (day) return at(x, y, 0, 1, P(star4D(r), fill, { sw: 1.1, hatch: false, s: o.s || 'ink' }) + `<circle cx="${x}" cy="${y}" r="${f1(r * 0.22)}" fill="${t.ink}" opacity=".55"/>`)
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 2.2)}" fill="${col(fill)}" opacity=".12"/>` + at(x, y, 0, 1, P(star4D(r), fill, { sw: 1.2, hatch: false, so: 0.9, op: 0.85, noStroke: true }) + `<circle cx="${x}" cy="${f1(y)}" r="${f1(r * 0.24)}" fill="#fff" opacity=".95"/>`)
  }
  const dot = (x, y, r, c = 'ink', op = 0.6) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col(c)}" opacity="${op}"/>`
  const rays = (x, y, r1, r2, n = 12, c = 'gold', sw, o = {}) => {
    let s = ''
    for (let i = 0; i < n; i++) {
      const a = (o.start ?? 0) + i * 360 / n, q = o.lenAlt && i % 2 ? r1 + (r2 - r1) * 0.62 : r2
      const [x1, y1] = pointAt(x, y, a, r1), [x2, y2] = pointAt(x, y, a, q)
      s += ln(x1, y1, x2, y2, c, sw ?? (day ? 2.2 : 2), { op: o.op ?? 0.95 })
    }
    return s
  }

  /* ---- 装饰 ---- */
  const tape = (x, y, w, h, rot = 0, fill = 'goldL') => {
    if (day) return at(x, y, rot, 1,
      `<path d="M${-w / 2} ${-h / 2}l${w} 0l-1.4 ${h}l${-w + 2.8} 0Z" fill="${col(fill)}" fill-opacity=".72" stroke="${t.ink}" stroke-width="1.2" stroke-opacity=".45"/>` +
      L(`M${-w / 2 + 3} 0H${w / 2 - 3}`, 'ink', 1, { op: 0.2 }))
    return at(x, y, rot, 1, P(rectD(-w / 2, -h / 2, w, h, 1.5), fill, { op: 0.32, sw: 1.5, hatch: false }))
  }
  const page = (x, y, w, h, rot = 0, fill = 'paper', o = {}) => {
    const f = Math.min(w, h) * 0.24
    const d = `M${-w / 2} ${-h / 2}H${w / 2}V${f1(h / 2 - f)}L${f1(w / 2 - f)} ${h / 2}H${-w / 2}Z`
    const fold = `M${w / 2} ${f1(h / 2 - f)}L${f1(w / 2 - f)} ${f1(h / 2 - f)}L${f1(w / 2 - f)} ${h / 2}Z`
    const n = o.lines ?? 3
    let lines = ''
    if (o.lines !== false) for (let i = 0; i < n; i++) {
      const yy = -h / 2 + (i + 1) * h / (n + 1)
      lines += L(`M${f1(-w / 2 + 5)} ${f1(yy)}H${f1(w / 2 - 9 - (i === n - 1 ? f : 0))}`, o.lineC || 'ink', 1.3, { op: o.lineOp ?? (day ? 0.34 : 0.5) })
    }
    return at(x, y, rot, 1,
      P(d, fill, { op: o.op ?? (day ? 1 : 0.42), sw: o.sw ?? 2, hatch: o.hatch ?? true }) + lines +
      P(fold, o.foldC || fill, { op: day ? 1 : 0.55, sw: 1.7, hatch: false }))
  }
  const book = (x, y, w, h, rot = 0, fill = 'blue', o = {}) => at(x, y, rot, 1,
    P(rectD(-w / 2, -h / 2, w, h, 3), fill, { sw: o.sw ?? 2.2, op: o.op }) +
    P(rectD(-w / 2, -h / 2, w * 0.2, h, 2.5), o.spine || fill, { sw: 2, op: day ? 0.75 : 0.5 }) +
    L(`M${f1(-w / 2 + w * 0.2 + 4)} ${f1(-h / 2 + 9)}H${f1(w / 2 - 5)}M${f1(-w / 2 + w * 0.2 + 4)} ${f1(-h / 2 + 15)}H${f1(w / 2 - 10)}`, 'ink', 1.3, { op: 0.4 }) +
    P(rectD(-w * 0.16, h * 0.1, w * 0.56, h * 0.17, 1.5), o.tagC || 'goldL', { sw: 1.5, hatch: false, op: day ? 1 : 0.45 }))
  const note = (x, y, w, h, rot = 0, fill = 'sky', o = {}) => {
    let s = ''
    if (day) s += at(3, 4, 0, 1, P(rectD(-w / 2, -h / 2, w, h, 3), 'ink', { op: 0.16, noInk: true, noStroke: true, hatch: false }))
    s += P(rectD(-w / 2, -h / 2, w, h, 3), fill, { op: o.op ?? (day ? 0.92 : 0.34), sw: o.sw ?? 2, hatch: o.hatch ?? true, dash: o.dash })
    const n = o.lines ?? 3
    if (o.lines !== false) for (let i = 0; i < n; i++) {
      const yy = -h / 2 + (i + 1.4) * h / (n + 1.4)
      s += L(`M${f1(-w / 2 + 7)} ${f1(yy)}H${f1(w / 2 - (i === 0 ? w * 0.28 : 8))}`, o.lineC || 'ink', 1.4, { op: o.lineOp ?? (day ? 0.4 : 0.55) })
    }
    return at(x, y, rot, 1, s)
  }
  const ribbon = (d, c, sw, o = {}) => day
    ? L(d, c, sw, o) + L(d, 'white', Math.max(1, (sw || 2) * 0.28), { op: 0.35 })
    : `<g opacity=".22"><path d="${d}" fill="none" stroke="${col(c)}" stroke-width="${(sw || 2) * 3.2}" stroke-linecap="round" stroke-linejoin="round"/></g>` + L(d, c, sw, o) + L(d, 'white', Math.max(1, (sw || 2) * 0.3), { op: 0.75 })

  /* ---- 机械 / 天体 ---- */
  const gear = (x, y, r, teeth = 10, fill = 'gold', rot = 0, o = {}) => at(x, y, rot, 1,
    P(gearD(r, teeth, o.inner ?? 0.76, o.hole ?? 0.34), fill, { evenodd: true, op: o.op, sw: o.sw ?? 2.1 }) +
    (o.hub === false ? '' : circle(0, 0, r * (o.hubR ?? 0.2), o.hubFill || fill, { sw: 1.9, hatch: false, op: o.hubOp ?? (day ? 1 : 0.6) })))
  const planet = (x, y, r, fill = 'blue', o = {}) => {
    const rx = o.rx ?? r * 1.6, ry = o.ry ?? r * 0.42, rot = o.rot ?? -18, ringC = o.ringC || fill
    const back = o.ring ? `<ellipse cx="0" cy="0" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${col(ringC)}" stroke-width="${o.rsw ?? 2.4}" stroke-opacity="${day ? 0.9 : 0.8}"/>` : ''
    const front = o.ring ? `<path d="M${f1(-rx)} 0A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(rx)} 0" fill="none" stroke="${col(ringC)}" stroke-width="${o.rsw ?? 2.4}" stroke-linecap="round"/>` : ''
    const band = o.band ? L(`M${f1(-r * 0.8)} ${f1(-r * 0.06)}Q0 ${f1(-r * 0.36)} ${f1(r * 0.8)} ${f1(-r * 0.06)}M${f1(-r * 0.84)} ${f1(r * 0.32)}Q0 ${f1(r * 0.06)} ${f1(r * 0.84)} ${f1(r * 0.32)}`, o.bandC || 'ink', 1.7, { op: 0.5 }) : ''
    const hi = L(`M${f1(-r * 0.55)} ${f1(-r * 0.4)}Q${f1(-r * 0.32)} ${f1(-r * 0.72)} ${f1(r * 0.02)} ${f1(-r * 0.74)}`, 'white', Math.max(1.6, r * 0.11), { op: 0.78 })
    return at(x, y, rot, 1, back + circle(0, 0, r, fill, { op: o.op ?? (day ? 1 : 0.55), sw: o.sw ?? 2.3 }) + band + hi + front)
  }
  const sun = (x, y, r, fill = 'gold', o = {}) => {
    let s = ''
    if (!day) s += halo(x, y, r * 2.1, o.haloKey || 'gold', o.haloOp ?? 0.75)
    s += rays(x, y, r * 1.16, r * (o.ray ?? 1.55), o.n ?? 12, o.rayC || fill, o.rsw, { lenAlt: o.lenAlt, start: o.start, op: o.rayOp })
    s += circle(x, y, r, fill, { op: o.op ?? (day ? 1 : 0.5), sw: o.sw ?? 2.4 })
    if (o.inner !== false) s += circle(x, y, r * 0.72, o.innerC || 'goldL', { op: day ? 1 : 0.42, sw: 1.8 })
    return s
  }
  const cloud = (x, y, s, fill = 'paper', o = {}) => at(x, y, o.rot || 0, s,
    P(`M-40 10C-46 -2 -36 -14 -22 -12C-18 -30 4 -34 12 -18C28 -26 44 -12 40 2C48 12 34 20 22 16L-22 16C-34 20 -42 16 -40 10Z`, fill, { op: o.op ?? (day ? 1 : 0.4), sw: o.sw ?? 2.2 }) +
    L(`M-18 6C-8 -2 4 8 14 0C20 -4 26 2 30 4`, o.lineC || 'ink', 1.5, { op: o.lineOp ?? 0.4 }))
  const moon = (x, y, r, fill = 'paper', o = {}) => at(x, y, o.rot || -14, 1,
    circle(0, 0, r, fill, { op: day ? 1 : 0.55, sw: 2.1 }) + circle(r * 0.36, -r * 0.18, r * 0.82, o.cut || (day ? 'bg' : 'charcoal'), { op: 1, noInk: true, hatch: false, sw: 0, noStroke: false }))

  /* ---- 自然 / 植物 ---- */
  const leaf = (x, y, rot = 0, s = 1, fill = 'mint', o = {}) => at(x, y, rot, s,
    P(`M0 0C-15 -11 -15 -30 0 -42C15 -30 15 -11 0 0Z`, fill, { op: o.op ?? (day ? 1 : 0.42), sw: o.sw ?? 2.1 }) +
    L(`M0 -3V-37`, o.veinC || 'ink', 1.4, { op: o.veinOp ?? 0.55 }) +
    (o.veins ? L(`M0 -14L-7 -20M0 -14L7 -20M0 -24L-5 -29M0 -24L5 -29`, o.veinC || 'ink', 1.1, { op: 0.45 }) : ''))
  const sprout = (x, y, s = 1, fill = 'mint', fill2 = 'mintL') => at(x, y, 0, s,
    L(`M0 0Q-3 -14 0 -28`, fill, 3) +
    leaf(-1, -16, -52, 0.68, fill) + leaf(1, -22, 48, 0.72, fill2) + leaf(0, -28, -2, 0.54, fill) +
    circle(0, -32, 2.4, 'goldL', { sw: 1.4, hatch: false }))
  const tree = (x, y, s = 1, trunkC = 'brown', leafC = 'mint', o = {}) => {
    let inner = ''
    inner += L(`M-13 2C-28 8 -36 14 -48 28M13 2C28 8 36 14 48 28M0 4V26`, trunkC, 5.2)
    inner += P(`M-13 0C-8 -22 -10 -42 0 -60C10 -42 8 -22 13 0Z`, trunkC, { sw: 2.2 })
    inner += L(`M0 -48C-18 -62 -32 -68 -48 -84M0 -52C16 -64 32 -68 46 -86M0 -56C-8 -76 -6 -94 0 -110M-4 -70C-22 -80 -28 -96 -32 -108M6 -72C22 -82 30 -96 34 -106`, trunkC, 4.2)
    const blobs = o.blobs || [[-40, -92, 24], [34, -94, 26], [0, -120, 28], [-16, -82, 19], [20, -82, 20], [58, -80, 16], [-60, -78, 16], [-8, -132, 16], [22, -126, 16]]
    for (const [bx, by, br] of blobs) inner += circle(bx, by, br, leafC, { op: o.leafOp ?? (day ? 1 : 0.36), sw: 2.1 })
    for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 16 + (i % 3) * 12; inner += L(`M${f1(Math.cos(a) * r * 0.4)} ${f1(-96 + Math.sin(a) * r * 0.3)}q4 -4 8 0`, o.leafC || 'ink', 1.3, { op: 0.3 }) }
    if (o.fruit) for (const [fx, fy, fr] of o.fruit) inner += circle(fx, fy, fr, 'gold', { sw: 1.8 }) + circle(fx - fr * 0.3, fy - fr * 0.3, fr * 0.28, 'goldL', { sw: 1, hatch: false })
    return at(x, y, 0, s, inner)
  }
  const seed = (x, y, s = 1, rot = 0, fill = 'mint') => at(x, y, rot, s,
    P(`M-20 0C-20 -17 -8 -25 4 -25C18 -25 24 -13 22 0C20 15 10 24 -2 24C-14 24 -20 12 -20 0Z`, fill, { sw: 2.2 }) +
    L(`M2 -23C-2 -8 4 8 0 22`, 'ink', 1.6, { op: 0.55 }) + L(`M6 -12C10 -6 10 4 6 12`, 'white', 1.3, { op: 0.5 }))

  /* ---- 道具 ---- */
  const key = (x, y, s = 1, rot = 0, fill = 'gold') => at(x, y, rot, s,
    P(`M-26 -9a9 9 0 1 0 0 18a9 9 0 1 0 0 -18ZM-26 -4.6a4.6 4.6 0 1 1 0 9.2a4.6 4.6 0 1 1 0 -9.2Z`, fill, { evenodd: true, sw: 2.1 }) +
    P(rectD(-18, -3.2, 42, 6.4, 2), fill, { sw: 2 }) + P(rectD(10, 3, 5, 8, 1), fill, { sw: 2 }) + P(rectD(18, 3, 5, 6, 1), fill, { sw: 2 }) +
    L(`M-8 0H4`, 'white', 1.5, { op: 0.7 }))
  const lock = (x, y, s = 1, rot = 0, fill = 'gold') => at(x, y, rot, s,
    L(`M-9 -2V-12a9 9 0 0 1 18 0V-2`, fill, 4.4) +
    P(rectD(-17, -2, 34, 27, 5), fill, { sw: 2.2 }) +
    circle(0, 9, 3.6, 'charcoal', { sw: 1.4, hatch: false, op: day ? 0.9 : 0.9 }) +
    P(rectD(-1.5, 10, 3, 8, 1.2), 'charcoal', { sw: 1.2, hatch: false, op: day ? 0.9 : 0.9 }) +
    L(`M-10 0H-4`, 'white', 1.4, { op: 0.5 }))
  const chain = (x1, y1, x2, y2, n = 5, fill = 'gold', o = {}) => {
    const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, len = Math.hypot(x2 - x1, y2 - y1), seg = len / n
    let out = ''
    for (let i = 0; i < n; i++) {
      const cx = x1 + (x2 - x1) * (i + 0.5) / n, cy = y1 + (y2 - y1) * (i + 0.5) / n, rx = seg * 0.6, ry = seg * 0.3
      if (i % 2 === 0) out += at(cx, cy, ang, 1, P(ellipseD(0, 0, rx, ry), fill, { sw: 2, hatch: false, op: day ? 1 : 0.45 }))
      else out += at(cx, cy, ang, 1, `<ellipse rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${col(fill)}" stroke-width="${day ? 4.6 : 4}" stroke-linecap="round"/>` +
        (day ? `<ellipse rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${t.ink}" stroke-width="1.3" stroke-dasharray="2 3" opacity=".55"/>` : `<ellipse rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="#fff" stroke-width="1" opacity=".45"/>`))
    }
    return out
  }
  const chainQ = (x0, y0, cx, cy, x1, y1, n = 6, fill = 'gold') => {
    let out = ''
    for (let i = 0; i < n; i++) {
      const tt = (i + 0.5) / n, u = 1 - tt
      const px = u * u * x0 + 2 * u * tt * cx + tt * tt * x1, py = u * u * y0 + 2 * u * tt * cy + tt * tt * y1
      const dx = 2 * u * (cx - x0) + 2 * tt * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * tt * (y1 - cy)
      const ang = Math.atan2(dy, dx) * 180 / Math.PI, seg = Math.hypot(x1 - x0, y1 - y0) / n, rx = Math.max(6, seg * 0.55), ry = Math.max(3, seg * 0.28)
      if (i % 2 === 0) out += at(px, py, ang, 1, P(ellipseD(0, 0, rx, ry), fill, { sw: 2, hatch: false, op: day ? 1 : 0.45 }))
      else out += at(px, py, ang, 1, `<ellipse rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${col(fill)}" stroke-width="${day ? 4.4 : 3.8}" stroke-linecap="round"/>` + (day ? `<ellipse rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${t.ink}" stroke-width="1.3" stroke-dasharray="2 3" opacity=".55"/>` : ''))
    }
    return out
  }
  const crystal = (x, y, w, h, rot = 0, fill = 'lilac', o = {}) => at(x, y, rot, 1,
    P(`M0 ${f1(-h / 2)}L${f1(w * 0.42)} ${f1(-h * 0.18)}L${f1(w * 0.3)} ${f1(h / 2)}L${f1(-w * 0.3)} ${f1(h / 2)}L${f1(-w * 0.42)} ${f1(-h * 0.18)}Z`, fill, { op: o.op ?? (day ? 1 : 0.4), sw: o.sw ?? 2.2 }) +
    L(`M0 ${f1(-h / 2)}V${f1(h / 2)}M${f1(-w * 0.42)} ${f1(-h * 0.18)}L0 ${f1(h * 0.08)}L${f1(w * 0.42)} ${f1(-h * 0.18)}`, 'white', 1.3, { op: day ? 0.8 : 0.55 }))
  const cube = (x, y, s = 1, rot = 0, fill = 'blue', o = {}) => {
    const w = s * 0.866, sw = o.sw ?? (day ? 2.2 : 1.9)
    const top = `M0 ${f1(-s)}L${f1(w)} ${f1(-s / 2)}L0 0L${f1(-w)} ${f1(-s / 2)}Z`, left = `M${f1(-w)} ${f1(-s / 2)}L0 0L0 ${f1(s)}L${f1(-w)} ${f1(s / 2)}Z`, right = `M${f1(w)} ${f1(-s / 2)}L0 0L0 ${f1(s)}L${f1(w)} ${f1(s / 2)}Z`
    const op = o.op ?? (day ? 0.95 : 0.34)
    return at(x, y, rot, 1,
      P(top, fill, { op, sw }) + (day ? `<path d="${top}" fill="#fff" opacity=".26"/>` : '') +
      P(left, fill, { op: day ? op : op * 1.1, sw }) + P(right, fill, { op: day ? op : op * 0.62, sw }) +
      (day ? `<path d="${right}" fill="${t.ink}" opacity=".13"/>` : '') +
      (!day ? L(`M0 0V${f1(s)}`, 'white', 1, { op: 0.35 }) : ''))
  }
  const feather = (x, y, s = 1, rot = 0, fill = 'coral', o = {}) => at(x, y, rot, s,
    P(`M0 0C-14 -15 -12 -38 2 -54C14 -36 13 -14 0 0Z`, fill, { op: o.op ?? (day ? 1 : 0.42), sw: 2.2 }) +
    L(`M0 -2C0 -20 2 -38 2 -52`, o.spine || 'ink', 1.8, { op: 0.7 }) +
    L(`M1 -40L9 -44M1 -30L11 -34M1 -20L9 -24M0 -40L-7 -44M0 -30L-8 -34M0 -20L-7 -24`, o.spine || 'ink', 1.1, { op: 0.45 }) +
    L(`M0 0L0 9`, 'gold', 2.6))
  const scissors = (x, y, s = 1, rot = 0, fill = 'silver', handleC = 'coral') => at(x, y, rot, s,
    P(`M-2 -2L32 -13L34 -8L0 4Z`, fill, { sw: 2, hatch: false, op: day ? 1 : 0.55 }) +
    P(`M-2 2L32 13L34 8L0 -4Z`, fill, { sw: 2, hatch: false, op: day ? 1 : 0.55 }) +
    `<circle cx="-24" cy="11" r="7.5" fill="none" stroke="${col(handleC)}" stroke-width="3.6"/>` +
    `<circle cx="-24" cy="-11" r="7.5" fill="none" stroke="${col(handleC)}" stroke-width="3.6"/>` +
    L(`M-17 6L-4 1M-17 -6L-4 -1`, handleC, 3.2, { op: 0.9 }) +
    circle(0, 0, 2.8, 'gold', { sw: 1.4, hatch: false }))
  const mirror = (x, y, w, h, rot = 0, fill = 'sky', o = {}) => at(x, y, rot, 1,
    P(`M0 ${-h / 2}L${w / 2} 0L0 ${h / 2}L${-w / 2} 0Z`, fill, { op: o.op ?? (day ? 0.9 : 0.3), sw: 2.4 }) +
    L(`M0 ${-h / 2 + 9}L${w / 2 - 8} 0L0 ${h / 2 - 9}L${-w / 2 + 8} 0Z`, 'ink', 1.6, { op: 0.5 }) +
    L(`M${-w * 0.12} ${-h * 0.28}L${w * 0.1} ${-h * 0.34}M${-w * 0.16} ${-h * 0.16}L${-w * 0.04} ${-h * 0.2}`, 'white', 2.4, { op: 0.85 }) +
    L(`M${-w * 0.04} ${h * 0.2}L${w * 0.16} ${h * 0.12}M${w * 0.04} ${h * 0.32}L${w * 0.14} ${h * 0.28}`, 'white', 1.7, { op: 0.55 }))
  const bolt = (x, y, s = 1, rot = 0, fill = 'gold') => at(x, y, rot, s,
    P(`M8 -44L-18 2L-2 2L-12 44L20 -8L4 -8Z`, fill, { sw: 2.2, hatch: false }) +
    L(`M3 -28L-8 0L4 0`, 'white', 1.5, { op: 0.6 }))
  const atom = (x, y, s = 1, fill = 'coral', core = 'gold', rot = 0) => at(x, y, rot, s,
    ellRing(0, 0, 46, 17, 0, fill, 2.4) + ellRing(0, 0, 46, 17, 60, fill, 2.4) + ellRing(0, 0, 46, 17, 120, fill, 2.4) +
    circle(0, 0, 7.5, core, { sw: 2 }) + circle(-2, -2.5, 2.4, 'white', { sw: 0.8, hatch: false }) +
    circle(40, -4, 3.4, core, { sw: 1.5, hatch: false }) + circle(-24, -31, 3.4, 'blue', { sw: 1.5, hatch: false }) + circle(-22, 32, 3.4, 'mint', { sw: 1.5, hatch: false }))
  const eye = (x, y, w, h, c1 = 'coral', c2 = 'white', rot = 0) => at(x, y, rot, 1,
    P(`M${-w / 2} 0Q0 ${-h} ${w / 2} 0Q0 ${h} ${-w / 2} 0Z`, c2, { sw: 2.4 }) +
    circle(0, 0, Math.min(h * 0.62, w * 0.28), c1, { sw: 2.2 }) +
    circle(0, 0, Math.min(h * 0.3, w * 0.14), 'charcoal', { sw: 1.6, hatch: false, op: 0.92 }) +
    circle(-Math.min(h * 0.2, w * 0.09), -Math.min(h * 0.2, w * 0.09), 2.6, 'white', { sw: 0.8, hatch: false }) +
    L(`M${-w * 0.36} ${-h * 0.52}Q0 ${-h * 0.78} ${w * 0.36} ${-h * 0.52}`, 'ink', 2.2, { op: 0.75 }))
  const blackhole = (x, y, r, fill = 'plum', o = {}) => {
    let s = ''
    for (let i = 0; i < 3; i++) {
      const rr = r * (1.25 + i * 0.26), a0 = (i * 100 + 20) * Math.PI / 180, a1 = a0 + 1.5
      s += L(`M${f1(Math.cos(a0) * rr)} ${f1(Math.sin(a0) * rr)}A${f1(rr)} ${f1(rr)} 0 0 1 ${f1(Math.cos(a1) * rr)} ${f1(Math.sin(a1) * rr)}`, o.accent || 'coral', 3.2 - i * 0.5, { op: 0.75 - i * 0.15, cap: 'round' })
    }
    s += circle(0, 0, r * 1.22, 'gold', { sw: 2.6, hatch: false, op: day ? 1 : 0.5 })
    s += circle(0, 0, r, fill, { sw: 2.6, op: day ? 1 : 0.82 })
    s += circle(0, 0, r * 0.58, 'charcoal', { sw: 2, op: 0.95 })
    s += ellRing(0, 0, r * 1.75, r * 0.5, -16, o.accent || 'coral', 2.6, { dash: '7 6' })
    return at(x, y, 0, 1, s)
  }
  const clock = (x, y, r, rot = 0, fill = 'gold', o = {}) => {
    let s = ''
    if (o.crown) s += P(rectD(-r * 0.16, -r * 1.24, r * 0.32, r * 0.32, 3), fill, { sw: 2 }) + `<circle cx="0" cy="${f1(-r * 1.34)}" r="${f1(r * 0.14)}" fill="none" stroke="${col(fill)}" stroke-width="3"/>`
    s += circle(0, 0, r, fill, { op: o.op ?? (day ? 1 : 0.5), sw: 2.4 })
    s += circle(0, 0, r * 0.79, o.dial || 'paper', { op: day ? 1 : 0.62, sw: 1.9 })
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r1 = r * 0.64, r2 = r * 0.73; s += L(`M${f1(Math.sin(a) * r1)} ${f1(-Math.cos(a) * r1)}L${f1(Math.sin(a) * r2)} ${f1(-Math.cos(a) * r2)}`, o.tickC || 'ink', i % 3 ? 1.3 : 2.2, { op: 0.75 }) }
    const [ha, ma, sa] = o.hands || [40, 120]
    const hand = (ang, len, w, c) => { const [hx, hy] = pointAt(0, 0, ang, len); return L(`M0 0L${f1(hx)} ${f1(hy)}`, c, w) }
    if (o.beads) { const [hx, hy] = pointAt(0, 0, ha, r * 0.4); s += circle(hx, hy, 2.8, 'coral', { sw: 1.4, hatch: false }) }
    s += hand(ha, r * 0.42, 3, o.handC || 'ink') + hand(ma, r * 0.6, 2.4, o.handC || 'ink')
    if (sa != null) s += hand(sa, r * 0.66, 1.6, o.secondC || 'coral')
    s += circle(0, 0, r * 0.07, o.pinC || 'coral', { sw: 1.5, hatch: false })
    return at(x, y, rot, 1, s)
  }
  const shuttle = (x, y, s = 1, rot = 0, fill = 'blue', c2 = 'gold', flame = 'coral') => {
    let inner = ''
    if (flame) inner += L(`M-30 0C-46 0 -54 -3 -66 -2M-30 3C-44 5 -50 8 -60 9`, flame, 2.8, { op: 0.9 }) + `<circle cx="-33" cy="1" r="5.5" fill="${col(flame)}" opacity=".8"/>`
    inner += P(`M-16 -6L2 -25L-14 -26L-28 -8Z`, fill, { sw: 2.1 })
    inner += P(`M-16 6L2 25L-14 26L-28 8Z`, fill, { sw: 2.1 })
    inner += P(`M-24 -3L-36 -15L-40 -10L-30 -1Z`, c2, { sw: 2 })
    inner += P(`M36 0L10 -9L-18 -9L-28 -3L-18 7L10 9Z`, 'paper', { sw: 2.2, op: day ? 1 : 0.5 })
    inner += P(`M20 -1L8 -8L-2 -8L2 -1Z`, fill, { sw: 1.9, op: day ? 1 : 0.6 })
    inner += L(`M12 -3Q20 -4 27 -1`, c2, 2.2)
    inner += circle(-12, 0, 4.2, c2, { sw: 1.8, hatch: false, op: day ? 1 : 0.7 })
    return at(x, y, rot, s, inner)
  }
  const comet = (x, y, s = 1, rot = 0, fill = 'gold') => at(x, y, rot, s,
    L(`M-6 0H-54M-4 -5L-40 -8M-4 5L-44 8`, fill, 2.6, { op: 0.55 }) +
    L(`M-8 0H-48`, 'white', 1.2, { op: 0.6 }) +
    star4(0, 0, 9, fill, 0, { sw: 1.8 }) + circle(0, 0, 2.4, 'white', { sw: 0.8, hatch: false }))
  const meteor = (x, y, s = 1, rot = 0, fill = 'gold') => at(x, y, rot, s,
    L(`M-10 -6L-52 -16M-12 0H-58M-10 6L-52 16`, fill, 3, { op: 0.55 }) +
    L(`M-12 0H-50`, 'white', 1.2, { op: 0.55 }) +
    P(`M-12 -8L2 -14L14 -4L10 10L-4 14L-13 4Z`, fill, { sw: 2.1 }) +
    circle(-2, 0, 2.6, 'coralD', { sw: 1.3, hatch: false }) + circle(6, -4, 1.4, 'goldL', { sw: 0.8, hatch: false }))
  const magnifier = (x, y, s = 1, rot = 0, rim = 'gold', glass = 'sky') => at(x, y, rot, s,
    L(`M17 17L38 38`, rim, 7) + L(`M17 17L38 38`, 'ink', 1.6, { op: 0.45 }) +
    circle(0, 0, 24, rim, { sw: 2.4 }) + circle(0, 0, 19, glass, { op: day ? 0.55 : 0.25, sw: 2 }) +
    L(`M-12 -6Q-9 -14 -1 -15`, 'white', 2.2, { op: 0.85 }))
  const funnel = (x, y, w, h, rot = 0, fill = 'sky') => at(x, y, rot, 1,
    P(`M${-w / 2} ${-h / 2}H${w / 2}L${f1(w * 0.16)} ${h / 2}H${-w * 0.16}Z`, fill, { sw: 2.3 }) +
    L(`M${-w / 2 + 5} ${-h / 2 + 8}H${w / 2 - 5}`, 'ink', 1.5, { op: 0.45 }) +
    L(`M${-w * 0.16} ${h / 2}H${w * 0.16}`, 'ink', 1.5, { op: 0.45 }))
  const honeycomb = (x, y, cols = 4, rows = 5, r = 12, fill = 'lilac', rot = 0, o = {}) => {
    let s = ''
    const hstep = r * 1.72, vstep = r * 1.5, dx = r * 0.86
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const cx = (i - (cols - 1) / 2) * hstep + (j % 2 ? dx : 0), cy = (j - (rows - 1) / 2) * vstep
      let d = ''
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; d += `${k ? 'L' : 'M'}${f1(cx + Math.cos(a) * r * 0.92)} ${f1(cy + Math.sin(a) * r * 0.92)}` }
      const on = ((i * 3 + j * 5 + (o.seed || 0)) % (o.every || 3)) === 0
      s += `<path d="${d}Z" fill="${on ? col(o.fillOn || fill) : 'none'}" fill-opacity="${on ? (day ? 0.85 : 0.45) : 0}" stroke="${col(on ? (o.strokeOn || 'gold') : fill)}" stroke-width="${on ? 2 : 1.8}" stroke-linejoin="round" opacity=".92"/>`
    }
    return at(x, y, rot, 1, s)
  }
  const shield = (x, y, s = 1, rot = 0, fill = 'blue', c2 = 'white') => at(x, y, rot, s,
    P(`M0 -28C10 -24 20 -22 26 -22V2C26 18 14 28 0 34C-14 28 -26 18 -26 2V-22C-20 -22 -10 -24 0 -28Z`, fill, { sw: 2.2 }) +
    P(`M0 -21C8 -18 15 -16.5 19 -16.5V2C19 13 10 21 0 26C-10 21 -19 13 -19 2V-16.5C-15 -16.5 -8 -18 0 -21Z`, c2, { sw: 1.7, op: day ? 1 : 0.35 }) +
    L(`M-8 0L-2 7L9 -6`, fill, 3.2))
  const sword = (x, y, s = 1, rot = 0, blade = 'silver', hilt = 'gold') => at(x, y, rot, s,
    P(`M0 -38L7 -28V10H-7V-28Z`, blade, { sw: 2.1, hatch: false, op: day ? 1 : 0.55 }) +
    L(`M0 -30V8`, 'white', 1.4, { op: 0.65 }) +
    P(rectD(-15, 10, 30, 6, 2), hilt, { sw: 2 }) + P(rectD(-4, 16, 8, 14, 2), 'brown', { sw: 2 }) + circle(0, 33, 4.5, hilt, { sw: 1.8, hatch: false }))
  const heart = (x, y, s = 1, rot = 0, fill = 'coral', o = {}) => at(x, y, rot, s,
    P(`M0 28C-36 6 -38 -24 -14 -26C-5 -26 0 -20 0 -12C0 -20 5 -26 14 -26C38 -24 36 6 0 28Z`, fill, { op: o.op ?? (day ? 1 : 0.45), sw: 2.3 }) +
    (o.gear ? gear(0, -2, o.gear, 8, o.gearC || 'gold', 8, { sw: 1.9, op: day ? 1 : 0.6 }) : '') +
    L(`M-19 -11Q-17 -19 -8 -19`, 'white', 2.6, { op: 0.75 }))
  const bandage = (x, y, w, h, rot = 0, fill = 'peach') => at(x, y, rot, 1,
    P(rectD(-w / 2, -h / 2, w, h, h * 0.42), fill, { sw: 2.1 }) +
    P(rectD(-h * 0.55, -h / 2 + 2, h * 1.1, h - 4, 3), 'white', { sw: 1.5, op: 0.9 }) +
    dot(-h * 0.3, -h * 0.16, 1.5, 'ink', 0.5) + dot(h * 0.3, -h * 0.16, 1.5, 'ink', 0.5) + dot(-h * 0.3, h * 0.18, 1.5, 'ink', 0.5) + dot(h * 0.3, h * 0.18, 1.5, 'ink', 0.5))
  const plane = (x, y, s = 1, rot = 0, fill = 'lilac', o = {}) => at(x, y, rot, s,
    P(`M-36 -10L38 0L-10 10L-24 26L-14 8Z`, fill, { op: o.op ?? (day ? 1 : 0.45), sw: 2.2 }) +
    L(`M-36 -10L-10 10M-10 10L-14 8`, 'ink', 1.5, { op: 0.55 }) +
    P(`M-10 10L-24 26L-14 8Z`, 'white', { op: day ? 0.65 : 0.25, sw: 1.8 }))
  const radio = (x, y, s = 1, rot = 0, fill = 'lilac') => at(x, y, rot, s,
    L(`M10 -26L26 -60`, 'gold', 3.4) + circle(27, -62, 4, 'gold', { sw: 1.8, hatch: false }) +
    P(rectD(-44, -26, 88, 60, 8), fill, { sw: 2.3 }) +
    P(rectD(-36, -18, 38, 44, 5), 'paper', { sw: 1.8, op: day ? 1 : 0.4 }) +
    L(`M-31 -8H-3M-31 0H-3M-31 8H-3M-31 16H-3`, 'ink', 1.8, { op: 0.55 }) +
    circle(22, -4, 11, 'paper', { op: day ? 1 : 0.45, sw: 1.8 }) + L(`M22 -4L28 -9`, 'coral', 2.2) + circle(22, -4, 2, 'coral', { sw: 1, hatch: false }) +
    circle(14, 20, 3, 'gold', { sw: 1.4, hatch: false }) + circle(24, 20, 3, 'gold', { sw: 1.4, hatch: false }))
  const scale = (x, y, s = 1, fill = 'gold', o = {}) => at(x, y, 0, s,
    P(rectD(-30, 46, 60, 10, 3), fill, { sw: 2.1 }) + P(rectD(-4, -46, 8, 94, 2), fill, { sw: 2.1 }) +
    P(rectD(-62, -48, 124, 8, 4), fill, { sw: 2.1 }) + circle(0, -44, 7, 'goldL', { sw: 2 }) +
    L(`M-54 -44L-54 -12M-54 -44L-78 -6M-54 -44L-30 -6M54 -44L54 -12M54 -44L30 -6M54 -44L78 -6`, fill, 1.8, { op: 0.85 }) +
    P(`M-84 -6A30 12 0 0 0 -24 -6Z`, fill, { sw: 2.1 }) + P(`M24 -6A30 12 0 0 0 84 -6Z`, fill, { sw: 2.1 }))
  const eraser = (x, y, w, h, rot = 0, fill = 'pink', band = 'lilac') => at(x, y, rot, 1,
    P(rectD(-w / 2, -h / 2, w, h, h * 0.16), fill, { sw: 2.3 }) +
    P(rectD(-w / 2, h * 0.08, w * 0.9, h * 0.42, h * 0.14), 'white', { sw: 1.8, op: day ? 0.85 : 0.4 }) +
    P(rectD(-w * 0.34, -h / 2, w * 0.36, h, 2), band, { sw: 2, op: day ? 0.95 : 0.5 }) +
    L(`M${-w * 0.3} -h * 0.22H${-w * 0.02}`.replace('-h * 0.22', `${f1(-h * 0.22)}`), 'white', 2.2, { op: 0.7 }) +
    L(`M${-w / 2 + 6} ${f1(-h * 0.3)}H${f1(-w * 0.38)}`, 'white', 2.2, { op: 0.6 }) +
    P(rectD(w * 0.3, -h * 0.12, w * 0.22, h * 0.24, 2), 'paper', { sw: 1.6, hatch: false, op: day ? 0.9 : 0.4 }))
  const stairs = (x, y, levels, o = {}) => {
    let s = ''
    for (let i = 0; i < levels.length; i++) {
      const [x0, x1, yy, colKey] = levels[i]
      s += P(rectD(x0, yy - 4, x1 - x0, 8, 4), colKey, { sw: 2 }) + L(`M${x0 + 6} ${yy}H${x1 - 6}`, 'white', 1.2, { op: 0.4 })
    }
    return s
  }
  const envelope = (x, y, s = 1, rot = 0, fill = 'paper') => at(x, y, rot, s,
    P(rectD(-13, -9, 26, 18, 2), fill, { sw: 1.9, op: day ? 1 : 0.5 }) + L(`M-13 -9L0 2L13 -9`, 'ink', 1.6, { op: 0.6 }))
  const iceCrystal = (x, y, w, h, rot = 0, fill = 'sky') => crystal(x, y, w, h, rot, fill, { op: day ? 0.92 : 0.38 })
  const snow = (x, y, r, c = 'sky', sw = 1.8) => {
    let s = ''
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; s += L(`M${f1(x - Math.cos(a) * r)} ${f1(y - Math.sin(a) * r)}L${f1(x + Math.cos(a) * r)} ${f1(y + Math.sin(a) * r)}`, c, sw, { op: 0.8 }) }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s += L(`M${f1(x + Math.cos(a) * r * 0.62)} ${f1(y + Math.sin(a) * r * 0.62)}l${f1(Math.cos(a + 0.8) * r * 0.28)} ${f1(Math.sin(a + 0.8) * r * 0.28)}`, c, sw * 0.8, { op: 0.7 }) }
    return s
  }
  const hand = (x, y, s = 1, rot = 0, fill = 'peach', cuff = 'mint', flip = 1) => at(x, y, rot, s,
    `<g transform="scale(${flip} 1)">` +
    P(`M0 0C8 -12 24 -16 36 -10C46 -6 52 2 48 10C44 16 34 16 28 12C22 20 10 22 2 18Z`, fill, { sw: 2.2 }) +
    L(`M14 2C20 4 26 4 32 2M16 10C22 12 26 12 30 10`, 'ink', 1.3, { op: 0.4 }) +
    P(rectD(-8, -10, 12, 30, 4), cuff, { sw: 2 }) +
    L(`M24 -8C32 -10 40 -4 40 2`, 'ink', 1.3, { op: 0.35 }) +
    `</g>`)
  const arrow = (x1, y1, x2, y2, c = 'gold', sw = 2.4, o = {}) => {
    const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI
    return L(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, c, sw, { dash: o.dash, op: o.op }) +
      at(x2, y2, a, 1, L(`M-9 -5L0 0L-9 5`, c, sw, { op: o.op }))
  }

  return {
    t, day, p, col, f1, P, L, G, at, circle, ell, rect, ln, ring, ellRing, halo, star4, star5, spark, dot, rays,
    tape, page, note, book, ribbon, gear, planet, sun, cloud, moon, leaf, sprout, tree, seed, key, lock, chain, chainQ, crystal,
    cube, feather, scissors, mirror, bolt, atom, eye, blackhole, clock, shuttle, comet, meteor, magnifier, funnel, honeycomb,
    shield, sword, heart, bandage, plane, radio, scale, eraser, stairs, envelope, iceCrystal, snow, hand, arrow,
    star4D, star5D, gearD, rectD, circleD, ellipseD,
  }
}
