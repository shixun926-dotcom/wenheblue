// 星海拾忆 · 第四弹「失序图书馆」· 首轮角色素材（400×400 透明底，五态）
// 领主：根系园丁（02 回收温室）；小怪：牵线瓢虫 / 弱引用兰
// 与 docs/card-concept-c/src/kit.mjs 共用同一套双风格画笔（星夜=发光描边+半透填色；白昼=墨线+彩铅排线）
import { makeKit, theme } from '../../card-concept-c/src/kit.mjs'
import { makeDefs } from '../../card-concept-c/src/art.mjs'

export const STATES = ['idle', 'charge', 'attack', 'hit', 'death']

function helpers(k) {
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
  return { glow, seg, shadow, thread, pin }
}

/* ============================== 首领 · 根系园丁 ============================== */
export function drawGardener(k, style, state) {
  const { P, L, at, circle, ell, rectD, ring, ellRing, gear, leaf, sprout, star4, spark, rays, halo, scissors, cloud, crystal, G } = k
  const day = k.day
  const { glow, seg, shadow } = helpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-5, -7, -3], attack: [6, -3, 3], hit: [-13, 2, -7], death: [-2, 14, 9] }[state]

  let s = shadow(200 + px * 0.4, 367, 96, 15)

  /* ---- 身体（局部坐标：脚底 y=0，上方为负） ---- */
  let b = ''
  /* 背后根须（随身体姿态一起变换） */
  const roots = [
    'M-46 -22C-78 -24 -92 -6 -116 -10C-134 -14 -146 -26 -162 -28',
    'M-42 -12C-70 -2 -84 8 -106 10',
  ]
  for (const d of roots) {
    b += glow(d, 'mint', 5.4, dead ? 0.08 : (chg ? 0.42 : 0.24))
    b += seg(d, dead ? 'gray' : (chg ? 'mintL' : 'mint'), dead ? 3 : 4.6)
  }
  if (!dead) b += leaf(-120, -10, -64, 0.46, 'mintL') + leaf(-106, 10, -100, 0.38, 'mint')
  const rRoot = atk ? 'M44 -12C84 -22 126 -40 158 -44' : 'M44 -12C66 -8 80 2 98 4'
  b += glow(rRoot, 'mint', 4.6, dead ? 0.08 : (chg ? 0.4 : 0.22)) + seg(rRoot, dead ? 'gray' : 'mint', dead ? 2.6 : 4)
  if (!dead) b += leaf(atk ? 158 : 98, atk ? -44 : 4, atk ? 60 : 100, 0.42, 'mintL')

  // 轮与底盘
  b += gear(-40, -15, 16, 8, day ? 'charcoal' : 'silver', 8, { sw: 2, hubFill: 'gold' })
  b += gear(40, -15, 16, 8, day ? 'charcoal' : 'silver', -6, { sw: 2, hubFill: 'gold' })
  b += P('M-62 -42H62Q66 -42 66 -36V-32Q66 -22 56 -22H-56Q-66 -22 -66 -32V-36Q-66 -42 -62 -42Z', 'kraft', { sw: 2.2, op: day ? 1 : 0.42 })
  // 花盆躯干
  b += P('M-56 -42L-62 -126Q-63 -150 -44 -150H44Q63 -150 62 -126L56 -42Z', 'paper', { sw: 2.5, op: day ? 1 : 0.34 })
  b += P('M-57 -58L-58 -42H58L57 -58Z', 'kraft', { sw: 1.8, op: day ? 0.9 : 0.35, hatch: false })
  // 围裙
  b += P('M-40 -52L-46 -130Q-46 -144 -34 -144H34Q46 -144 46 -130L40 -52Z', 'mint', { sw: 2.2, op: day ? 0.92 : 0.3 })
  b += P('M-25 -86H25V-60Q25 -54 19 -54H-19Q-25 -54 -25 -60Z', 'mintL', { sw: 1.8, op: day ? 0.95 : 0.28, hatch: false })
  b += L('M-19 -66Q0 -58 19 -66', 'ink', 1.4, { op: .45 })
  // 胸章
  b += circle(0, -108, 16, 'paper', { sw: 2, hatch: false })
  b += ring(0, -108, 12, 'gold', 1.6, { dash: '2.5 2.5', op: .9 })
  if (!dead) b += sprout(0, -103, 0.44, 'mint', 'mintL')
  if (chg) b += halo(0, -108, 34, 'mint', 0.7)

  // 左臂 + 小盆芽
  b += seg('M-58 -134L-92 -100L-98 -68', 'silver', 7)
  b += circle(-58, -134, 10, 'gold', { sw: 2 })
  if (!dead) {
    b += at(-112, -48, 0, 1,
      P('M-14 -12H14L10 12Q9 16 5 16H-5Q-9 16 -10 12Z', 'kraft', { sw: 2 }) +
      P('M-16 -16H16V-9H-16Z', 'coralL', { sw: 2, op: day ? 0.95 : 0.42 }) +
      sprout(0, -15, 0.5, 'mint', 'mintL'))
  } else {
    b += at(-86, -8, -68, 1,
      P('M-14 -12H14L10 12Q9 16 5 16H-5Q-9 16 -10 12Z', 'kraft', { sw: 2, op: 0.8 }) +
      P('M-16 -16H16V-9H-16Z', 'coralL', { sw: 2, op: 0.7 }))
  }

  // 右臂 + 修枝剪
  const armR = {
    idle: [[96, -92], [102, -68], -24, 1.34],
    charge: [[96, -112], [108, -142], -62, 1.38],
    attack: [[102, -112], [118, -98], 4, 1.42],
    hit: [[88, -84], [84, -58], 50, 1.26],
    death: [[88, -80], [82, -36], 80, 1.2],
  }[state]
  const [el, hn, srot, ssc] = armR
  if (!dead) {
    b += seg(`M60 -134L${el[0]} ${el[1]}L${hn[0]} ${hn[1]}`, 'silver', 7)
    b += circle(hn[0], hn[1], 8, 'peach', { sw: 2 })
    b += scissors(hn[0], hn[1], ssc, srot, 'silver', 'coral')
  } else {
    b += seg('M60 -134L88 -84L74 -42', 'silver', 7)
    b += at(112, -10, 74, 1.3, scissors(0, 0, 1, 0, 'silver', 'coral'))
  }
  b += circle(60, -134, 10, 'gold', { sw: 2 })

  // 颈、书签飘带
  b += P(rectD(-13, -170, 26, 22, 6), 'silver', { sw: 2 })
  b += P('M-24 -168H-10V-134L-17 -140L-24 -134Z', 'coral', { sw: 1.8, op: day ? 0.95 : 0.58 })

  // 玻璃罩后层
  if (!dead) {
    b += P('M-46 -178C-46 -246 -26 -270 0 -270C26 -270 46 -246 46 -178Z', 'sky', { op: day ? 0.28 : 0.14, sw: 2.6 })
    if (chg || atk) b += halo(0, -208, 76, 'mint', 0.65)
  }
  // 脸
  b += P(rectD(-23, -216, 46, 36, 11), 'charcoal', { sw: 2.2, op: day ? 0.95 : 0.72 })
  if (hit) {
    b += L('M-15 -205L-5 -195M-5 -205L-15 -195M5 -205L15 -195M15 -205L5 -195', 'coral', 2.6)
  } else if (dead) {
    b += L('M-15 -198H-5M5 -198H15', 'gray', 2.6) + L('M-17 -212L-9 -206M-9 -212L-17 -206', 'gray', 2, { op: .6 })
  } else {
    const eyeC = chg ? 'mintL' : 'white'
    b += circle(-9, -198, 5.4, eyeC, { sw: 1.4, hatch: false }) + circle(9, -198, 5.4, eyeC, { sw: 1.4, hatch: false })
    b += circle(-8, -197, 2.4, 'charcoal', { sw: 0.8, hatch: false }) + circle(10, -197, 2.4, 'charcoal', { sw: 0.8, hatch: false })
  }
  // 头顶幼芽
  if (dead) b += at(-2, -222, 78, 0.62, L('M0 0Q2 -12 -2 -20', 'gray', 3) + leaf(-1, -12, 30, 0.7, 'gray'))
  else b += sprout(0, -218, chg || atk ? 0.78 : 0.62, 'mint', 'mintL')

  // 罩前层高光、底座环、顶钮
  if (!dead) {
    b += L('M-34 -196C-34 -230 -22 -252 -6 -260', 'white', 3.6, { op: .72 })
    b += L('M-24 -200C-24 -222 -17 -240 -8 -248', 'white', 1.8, { op: .45 })
    b += P(rectD(-50, -186, 100, 12, 5), 'gold', { sw: 2.2, op: day ? 1 : 0.55 })
    b += circle(0, -275, 7, 'gold', { sw: 2, hatch: false })
    if (hit) b += L('M12 -256L4 -230L16 -218M4 -230L-8 -224', day ? 'ink' : 'white', 2.2, { op: .9 })
    if (chg) b += ring(0, -208, 52, 'mintL', 2, { dash: '4 6', op: .8 })
  }

  s += at(200 + px, 362 + py, pr, 1, b)

  /* ---- 状态特效（全局坐标） ---- */
  if (chg) {
    s += halo(196, 182, 120, 'mint', 0.5)
    s += ellRing(196, 362, 100, 19, 0, 'mint', 2.2, { dash: '7 7', op: 0.8 })
    s += rays(194, 92, 34, 56, 9, 'mintL', 2.2, { op: 0.6 })
    for (let i = 0; i < 4; i++) s += star4(84 + i * 68, 62 + (i % 2) * 20, 4 + (i % 2), 'mintL', 0, { sw: 1.4 })
    s += spark(112, 304, 4, 'mintL') + spark(286, 320, 4, 'gold')
  }
  if (atk) {
    s += '<g opacity=".9">' + L('M318 148Q406 194 382 302', 'coral', 5.5, { op: 0.85 }) + L('M318 148Q406 194 382 302', 'white', 1.8, { op: 0.7 }) + '</g>'
    s += L('M338 176Q394 214 372 282', 'mintL', 3.2, { dash: '9 6', op: 0.8 })
    s += rays(378, 270, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(378, 270, 11, 'white', 0, { sw: 1.6 })
    s += L('M74 236L36 232M80 266L44 268', 'white', 2.2, { op: 0.4 })
  }
  if (hit) {
    s += rays(190, 244, 16, 58, 10, 'coralL', 3, { op: 0.85 }) + star4(190, 244, 15, 'white', 0, { sw: 1.8 })
    s += leaf(116, 168, -50, 0.68, 'mint') + leaf(292, 196, 42, 0.62, 'mintL') + leaf(272, 332, 116, 0.58, 'leaf')
    s += circle(126, 292, 4, 'gold', { sw: 1.4, hatch: false }) + circle(298, 318, 3.4, 'silver', { sw: 1.4, hatch: false })
  }
  if (dead) {
    s += cloud(258, 130, 0.62, 'gray', { op: day ? 0.32 : 0.2 }) + cloud(316, 172, 0.46, 'gray', { op: day ? 0.26 : 0.16 })
    s += crystal(236, 86, 14, 22, 28, 'sky') + crystal(276, 122, 11, 18, -32, 'blueL') + crystal(306, 158, 12, 20, 54, 'sky') + crystal(164, 96, 9, 16, -20, 'blueL')
    s += leaf(128, 348, -74, 0.7, 'mint') + leaf(286, 352, 96, 0.62, 'leaf') + leaf(318, 344, 70, 0.48, 'mintL')
    s += circle(104, 354, 4, 'gold', { sw: 1.4, hatch: false }) + circle(304, 358, 3.4, 'silver', { sw: 1.4, hatch: false })
    s += spark(238, 108, 4, 'white') + spark(322, 224, 3.4, 'goldL') + spark(86, 300, 3, 'gray')
  }
  if (!dead && !hit) s += spark(84, 148, 3.4, 'mintL') + spark(322, 128, 3, 'gold')
  return s
}

/* ============================== 小怪 · 牵线瓢虫 ============================== */
export function drawLadybug(k, style, state) {
  const { P, L, at, circle, ell, rectD, ring, ellRing, leaf, star4, spark, rays, halo, cloud, G } = k
  const day = k.day
  const { glow, seg, shadow, thread, pin } = helpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-6, 2, -2], attack: [14, -4, 4], hit: [-8, 0, 0], death: [0, 0, 0] }[state]

  let s = shadow(198 + px * 0.5, 354, 88, 13)

  /* ---- 线（从卷轴出发，按状态） ---- */
  if (dead) {
    s += thread('M178 330C220 302 300 300 338 332C358 350 332 372 292 366C252 360 242 342 270 334', 'gold', 2.6)
    s += pin(340, 334, 6, 'coral')
  } else if (atk) {
    s += thread('M214 238C272 214 322 216 350 224', 'gold', 3.2)
    s += L('M222 250C276 228 322 228 346 232', 'goldL', 2, { dash: '5 5', op: 0.7 })
  } else if (chg) {
    s += thread('M206 238C250 226 286 234 314 240', 'gold', 2.6)
  } else if (hit) {
    s += thread('M214 246C246 292 286 312 322 338', 'gold', 2.6)
  } else {
    s += thread('M214 236C266 228 300 250 292 290C286 320 250 334 220 328', 'gold', 2.8)
    s += pin(218, 328, 5.5, 'coral')
  }

  /* ---- 身体（局部：脚底 y=0） ---- */
  let b = ''
  b += seg('M-42 -24L-52 0M-22 -16L-28 4M0 -14L2 4M24 -16L30 4M44 -24L54 0', 'charcoal', 5)

  const headAt = (x, y, rot) => at(x, y, rot, 1,
    L('M-10 -14C-14 -26 -14 -32 -12 -38', 'ink', 2.4) + circle(-12, -40, 3.6, 'gold', { sw: 1.4, hatch: false }) +
    L('M8 -14C12 -24 14 -30 14 -36', 'ink', 2.4) + circle(14, -38, 3.6, 'gold', { sw: 1.4, hatch: false }) +
    circle(0, 0, 20, 'charcoal', { sw: 2.4, op: day ? 0.95 : 0.78 }) +
    circle(-8, -5, 5.4, 'white', { sw: 1.2, hatch: false }) + circle(8, -5, 5.4, 'white', { sw: 1.2, hatch: false }) +
    circle(-7, -4, 2.4, 'charcoal', { sw: 0.8, hatch: false }) + circle(9, -4, 2.4, 'charcoal', { sw: 0.8, hatch: false }))

  const spoolAt = (x, y, rot) => at(x, y, rot, 1,
    P(rectD(-26, -13, 52, 26, 5), 'gold', { sw: 2.2, op: day ? 1 : 0.58 }) +
    ell(-27, 0, 6, 13, 'goldL', { sw: 2, hatch: false }) + ell(27, 0, 6, 13, 'goldL', { sw: 2, hatch: false }) +
    L('M-18 -7H18M-18 0H18M-18 7H18', 'brown', 1.6, { op: 0.6 }))

  if (!dead) {
    let body = ''
    body += P('M-62 -18C-62 -84 -30 -112 4 -112C40 -112 64 -84 64 -18C64 -8 56 -4 44 -4H-46C-58 -4 -62 -8 -62 -18Z', 'coral', { sw: 2.6, op: day ? 1 : 0.5 })
    body += L('M2 -110C0 -80 0 -44 2 -6', 'ink', 2, { op: 0.62 })
    body += circle(-28, -74, 13, 'charcoal', { sw: 2, hatch: false }) + circle(30, -78, 12, 'charcoal', { sw: 2, hatch: false })
    body += circle(-18, -38, 10, 'charcoal', { sw: 2, hatch: false }) + circle(40, -40, 8, 'charcoal', { sw: 2, hatch: false })
    body += L('M-46 -62C-42 -86 -24 -100 -6 -102', 'white', 3.4, { op: 0.58 })
    body += spoolAt(-12, -116, -16)
    if (chg) {
      body += ellRing(-8, -118, 36, 14, -16, 'goldL', 2.2, { dash: '5 5', op: 0.9 })
      body += ring(-8, -118, 24, 'white', 1.4, { dash: '3 6', op: 0.55 })
    }
    body += headAt(68, -56, 0)
    if (hit) b += G('translate(0 -64) rotate(166) translate(0 64)', body)
    else b += body
    if (chg) b += halo(-6, -20, 62, 'gold', 0.55)
  } else {
    // 壳裂两半、头与空卷轴散落
    const halfL = P('M-64 -18C-64 -84 -32 -112 2 -112L2 -4H-48C-60 -4 -64 -8 -64 -18Z', 'coral', { sw: 2.6, op: day ? 1 : 0.5 }) +
      circle(-30, -74, 13, 'charcoal', { sw: 2, hatch: false }) + circle(-20, -38, 10, 'charcoal', { sw: 2, hatch: false }) +
      L('M-48 -62C-44 -86 -26 -100 -8 -102', 'white', 3.2, { op: 0.5 })
    const halfR = P('M2 -112C36 -112 62 -84 62 -18C62 -8 54 -4 42 -4H2Z', 'coral', { sw: 2.6, op: day ? 1 : 0.5 }) +
      circle(28, -78, 12, 'charcoal', { sw: 2, hatch: false }) + circle(40, -40, 8, 'charcoal', { sw: 2, hatch: false }) +
      L('M10 -100C26 -96 38 -86 46 -70', 'white', 3, { op: 0.48 })
    b += at(-56, -8, -30, 0.9, halfL) + at(70, -10, 24, 0.86, halfR)
    b += at(112, -16, 28, 0.78, circle(0, 0, 20, 'charcoal', { sw: 2.2, op: day ? 0.95 : 0.75 }) +
      L('M-8 -5L-2 2L-8 9M8 -5L2 2L8 9', 'gray', 2.6) +
      L('M-8 -14C-12 -24 -12 -28 -10 -32M8 -14C10 -22 12 -26 12 -30', 'gray', 2.2))
    b += at(-96, -12, 68, 0.82,
      P(rectD(-25, -12, 50, 24, 5), 'gold', { sw: 2.2, op: day ? 1 : 0.5 }) +
      ell(-25, 0, 5.5, 11, 'goldL', { sw: 1.8, hatch: false }) + ell(25, 0, 5.5, 11, 'goldL', { sw: 1.8, hatch: false }))
  }
  s += at(200 + px, 356 + py, pr, 1, b)

  /* ---- 状态特效 ---- */
  if (chg) {
    s += halo(190, 244, 100, 'gold', 0.45)
    s += ellRing(194, 352, 86, 16, 0, 'goldL', 2.2, { dash: '6 6', op: 0.8 })
    s += spark(326, 232, 4.4, 'goldL') + spark(110, 214, 3.4, 'white')
  }
  if (atk) {
    s += rays(352, 224, 12, 32, 8, 'goldL', 2.4, { op: 0.9 }) + star4(352, 224, 11, 'white', 0, { sw: 1.6 })
    s += pin(352, 226, 6.5, 'coral')
    s += L('M64 250L30 250M74 278L40 282', 'white', 2.2, { op: 0.4 })
  }
  if (hit) {
    s += rays(196, 280, 14, 52, 9, 'coralL', 3, { op: 0.85 }) + star4(196, 280, 13, 'white', 0, { sw: 1.8 })
    s += circle(110, 316, 4, 'gold', { sw: 1.4, hatch: false }) + circle(300, 308, 3.4, 'goldL', { sw: 1.4, hatch: false })
    s += spark(126, 150, 4, 'white') + spark(292, 168, 3.4, 'gold')
  }
  if (dead) {
    s += cloud(268, 262, 0.48, 'gray', { op: day ? 0.3 : 0.18 })
    s += spark(300, 306, 4, 'goldL') + spark(96, 290, 3, 'white') + star4(330, 196, 5, 'gold', 0)
  }
  return s
}

/* ============================== 小怪 · 弱引用兰 ============================== */
export function drawOrchid(k, style, state) {
  const { P, L, at, circle, ell, rectD, ring, ellRing, leaf, star4, spark, rays, halo, cloud, G } = k
  const day = k.day
  const { glow, shadow, thread, pin } = helpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'

  let s = shadow(200, 364, 82, 12)

  /* ---- 全株（局部：挂点 (0,0)） ---- */
  let b = ''
  // 吊绳与挂钩
  b += L('M0 2V96', day ? 'ink' : 'goldL', 2.6, { dash: day ? '' : '2 4' })
  b += pin(0, 0, 6, 'amber')
  b += circle(0, 62, 4.4, 'gold', { sw: 1.6, hatch: false })

  // 叶组（根部在盆口 y≈98）
  const leavesD = [
    ['M-8 98C-66 94 -112 126 -128 190C-104 152 -66 128 -20 116Z', 'mint', 0.5],
    ['M-10 100C-52 110 -78 150 -84 206C-64 168 -40 140 -14 126Z', 'mintL', 0.56],
    ['M0 100C-6 140 -22 176 -14 232C2 196 12 150 10 112Z', 'lilacL', 0.5],
    ['M8 98C60 92 106 118 128 178C102 146 62 128 18 116Z', 'mint', 0.48],
    ['M10 100C48 106 76 138 88 190C66 158 42 136 14 124Z', 'mintL', 0.54],
    ['M-4 100C-10 78 -4 56 10 44C12 66 10 84 4 100Z', 'lilacL', 0.52],
  ]
  const veins = [
    'M-16 106C-58 118 -88 148 -112 176',
    'M-14 114C-44 126 -64 152 -78 182',
    'M2 110C0 146 -8 180 -12 214',
    'M16 106C58 114 88 138 112 166',
    'M14 114C44 124 64 148 80 176',
    'M0 98C-2 80 2 62 8 50',
  ]
  let leaves = ''
  leavesD.forEach(([d, c, op], i) => {
    leaves += P(d, c, { sw: 2.2, op: day ? op : op * 0.72 })
    if (!day) leaves += glow(d, c, 2.4, 0.16)
    leaves += L(veins[i], 'ink', 1.4, { op: 0.42 })
  })
  if (day) {
    // 半透明：叶缘虚线叠影（白昼的「弱引用」记号）
    leaves += L('M-8 98C-66 94 -112 126 -128 190M8 98C60 92 106 118 128 178M-4 100C-10 78 -4 56 10 44', 'ink', 1.2, { dash: '4 5', op: 0.34 })
  } else {
    leaves += L('M-16 104C-60 112 -94 140 -120 180M16 104C58 110 94 136 118 172', 'white', 1.2, { dash: '3 6', op: 0.4 })
  }

  const pot = P('M-58 96H58L42 148Q39 158 27 158H-27Q-39 158 -42 148Z', 'paper', { sw: 2.5, op: day ? 0.96 : 0.3 }) +
    P('M-62 88H62V102H-62Z', 'kraft', { sw: 2.4, op: day ? 0.95 : 0.42 }) +
    L('M-44 150H44', 'gold', 2, { op: 0.6 }) +
    L('M-48 112L-36 144Q-34 150 -26 150H26Q34 150 36 144L48 112', 'ink', 1.2, { dash: '4 4', op: day ? 0.32 : 0.2 })

  // 气生根（盆底垂下）
  const roots = [
    'M-16 158C-22 190 -8 208 -18 238C-24 256 -12 268 -16 284',
    'M2 158C8 184 0 204 8 228C14 246 6 262 10 274',
    'M18 158C26 182 18 204 26 226',
  ]
  let airRoots = ''
  for (const d of roots) {
    airRoots += day ? L(d, 'brown', 2, { dash: '3 4', op: 0.7 }) : glow(d, 'mint', 2.2, 0.2) + L(d, 'mintL', 2.2, { dash: '3 5', op: 0.85 })
  }
  if (!dead) {
    airRoots += circle(-15, 210, 3.2, 'goldL', { sw: 1.2, hatch: false }) + circle(6, 208, 2.8, 'mintL', { sw: 1.2, hatch: false }) + circle(-17, 268, 2.6, 'mintL', { sw: 1.2, hatch: false })
  }

  // 供纸吊牌（恢复/临时补给）
  const tag = L('M40 138C64 156 78 178 86 200', 'gold', 1.8, { op: 0.8 }) +
    at(92, 214, 12, 1,
      P(rectD(-15, -10, 30, 21, 3), 'paper', { sw: 2, op: day ? 1 : 0.6 }) +
      L('M-15 -10L0 3L15 -10', 'ink', 1.6, { op: 0.65 }) +
      star4(0, 3, 5, 'gold', 0, { sw: 1.2 }))

  if (!dead) {
    if (hit) {
      b += G('rotate(13 0 0)',
        leaves + pot + airRoots + tag)
    } else if (atk) {
      b += leaves + pot + airRoots + tag
    } else {
      b += leaves + pot + airRoots + tag
    }
    if (chg) b += halo(0, 150, 92, 'lilac', 0.5) + halo(0, 210, 56, 'mint', 0.4)
  } else {
    // 阵亡：盆空、叶落、残留虚线轮廓，吊牌掉落
    b += L('M-8 98C-66 94 -112 126 -128 190M8 98C60 92 106 118 128 178M0 100C-6 140 -22 176 -14 232', 'gray', 2, { dash: '5 6', op: 0.4 })
    b += G('rotate(-16 0 0)', pot)
    b += L('M-16 158C-22 186 -12 198 -18 214M2 158C8 180 2 194 8 206', 'gray', 2.2, { dash: '3 5', op: 0.6 })
  }
  s += at(200, 26, 0, 1, b)

  /* ---- 状态特效（全局坐标） ---- */
  if (chg) {
    s += ring(200, 150, 62, 'lilacL', 2, { dash: '4 7', op: 0.7 }) + ring(200, 186, 48, 'mintL', 1.6, { dash: '2 5', op: 0.6 })
    s += spark(122, 142, 4, 'lilacL') + spark(286, 156, 4, 'mintL') + spark(200, 78, 3.4, 'white')
    s += star4(134, 208, 5, 'lilacL', 0, { sw: 1.4 }) + star4(268, 214, 4.4, 'mintL', 0, { sw: 1.4 })
  }
  if (atk) {
    // 一条气生根/长叶甩出鞭击
    const whip = 'M236 156C286 168 322 214 342 274'
    s += glow(whip, 'mint', 4.4, 0.35) + L(whip, 'mint', 4, { op: 0.9 }) + L(whip, 'white', 1.4, { op: 0.6 })
    s += leaf(342, 274, 142, 0.62, 'mintL')
    s += rays(346, 282, 12, 32, 8, 'lilacL', 2.4, { op: 0.9 }) + star4(346, 284, 11, 'white', 0, { sw: 1.6 })
    s += spark(150, 250, 4, 'lilacL') + spark(260, 96, 3.4, 'white')
  }
  if (hit) {
    s += rays(206, 176, 14, 52, 9, 'lilacL', 3, { op: 0.85 }) + star4(206, 176, 13, 'white', 0, { sw: 1.8 })
    s += leaf(96, 282, -58, 0.6, 'mintL') + leaf(304, 298, 64, 0.56, 'mint') + leaf(250, 332, 118, 0.5, 'lilacL')
    s += spark(120, 190, 4, 'white') + spark(288, 120, 3.4, 'mintL')
  }
  if (dead) {
    // 掉落的临时补给信封
    s += at(112, 330, 16, 1.06,
      P(rectD(-19, -12, 38, 25, 3), 'paper', { sw: 2.2, op: day ? 1 : 0.6 }) +
      L('M-19 -12L0 4L19 -12', 'ink', 1.8, { op: 0.65 }) +
      star4(0, 5, 6, 'gold', 0, { sw: 1.4 }))
    s += spark(90, 322, 4, 'goldL') + spark(134, 348, 3.4, 'white')
    s += leaf(272, 346, 76, 0.56, 'mint') + leaf(300, 330, 104, 0.44, 'lilacL')
    s += cloud(252, 300, 0.44, 'gray', { op: day ? 0.28 : 0.16 })
  }
  return s
}

/* ============================== 包装 ============================== */
const PAINTERS = {
  gardener: { fn: drawGardener, seed: 301, school: 'spring' },
  ladybug: { fn: drawLadybug, seed: 302, school: 'spring' },
  orchid: { fn: drawOrchid, seed: 303, school: 'redis' },
}

export function actorSvg(id, style, state) {
  const p = PAINTERS[id]
  if (!p) throw new Error('unknown actor ' + id)
  const t = theme(style, p.school, p.seed)
  const k = makeKit(t)
  const inner = p.fn(k, style, state)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" class="w4-actor" data-id="${id}" data-style="${style}" data-state="${state}" aria-hidden="true" focusable="false">${makeDefs(t)}${inner}</svg>`
}

// 命中锚点（400×400 画布坐标；muzzle=攻击/技能出手点，hit=受击判定中心）
export const ANCHORS = {
  gardener: { muzzle: [377, 272], hit: [200, 250] },
  ladybug: { muzzle: [352, 224], hit: [200, 252] },
  orchid: { muzzle: [346, 282], hit: [200, 190] },
}
