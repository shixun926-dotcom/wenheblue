// 星海拾忆 · 第四弹「失序图书馆」· 其余十二只小怪（400×400 透明底，五态 × 双风格）
// 01 左括萤 / 右括蛾 · 03 赤卒雀 / 玄车龟 · 04 旧影鹭 / 游标鱼
// 05 前置铃 / 后置铃 · 06 续期貂 / 惰删雪兔 · 07 引文蛛 / 孤页鸢
import { actorHelpers, f } from './w4lib.mjs'

const eyeStd = (k, x, y, r = 7, px = 0) => k.circle(x, y, r, 'white', { sw: 1.8, hatch: false }) + k.circle(x + px, y, r * 0.46, 'charcoal', { sw: 0.8, hatch: false })
const eyeX = (k, x, y, r = 7, c = 'coral') => k.L(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, c, 3)
const eyeLine = (k, x, y, r = 7, c = 'gray') => k.L(`M${x - r} ${y}H${x + r}`, c, 3)
const hitStar = (k, x, y, c = 'coralL') => k.rays(x, y, 15, 54, 9, c, 3, { op: 0.85 }) + k.star4(x, y, 13, 'white', 0, { sw: 1.8 })
const atkArc = (k, d, c = 'coral') => k.L(d, c, 5.5, { op: 0.85 }) + k.L(d, 'white', 1.8, { op: 0.7 })
const dust = (k, x, y, s = 0.5) => k.cloud(x, y, s, 'gray', { op: k.day ? 0.3 : 0.18 })

/* ============================== 01 左括萤 ============================== */
export function drawLuoying(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G } = k
  const day = k.day
  const { glow, seg, shadow, pin } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-4, -12, -2], attack: [10, 4, 5], hit: [-12, 2, -8], death: [0, 0, 0] }[state]
  let s = shadow(200 + px * 0.5, 362, 74, 12)

  // 半圈提灯（左括号 '(' 形灯）
  const lamp = (x, y, sc, rot = 0, lit = true) => at(x, y, rot, sc,
    L('M0 -40V-58', day ? 'ink' : 'goldL', 2.6) + circle(0, -60, 4.6, 'gold', { sw: 1.6, hatch: false }) +
    L('M0 -40C-26 -34 -26 14 0 20', day ? 'ink' : 'goldL', 6.4) +
    L('M0 -40C-26 -34 -26 14 0 20', day ? 'coralL' : 'goldL', 3.4, { op: 0.95 }) +
    (lit ? L('M0 -34C-18 -28 -18 10 0 14', day ? 'goldL' : 'gold', 4, { op: 0.9 }) : '') +
    circle(0, -10, 6, lit ? 'goldL' : 'gray', { sw: 1.6, hatch: false }))

  if (!dead) {
    let b = ''
    // 翅膀
    if (chg || atk) {
      b += at(-20, -40, -38, 1, P('M0 0C-34 -22 -64 -6 -70 26C-44 16 -20 14 4 8Z', day ? 'sky' : 'mintL', { sw: 2.2, op: day ? 0.7 : 0.3 }) + L('M-58 18L-6 4', 'ink', 1.4, { op: 0.35 }))
      b += at(20, -40, 38, 1, P('M0 0C34 -22 64 -6 70 26C44 16 20 14 -4 8Z', day ? 'sky' : 'mintL', { sw: 2.2, op: day ? 0.7 : 0.3 }) + L('M58 18L6 4', 'ink', 1.4, { op: 0.35 }))
    } else {
      b += at(-18, -34, -28, 1, P('M0 0C-28 -16 -48 -2 -52 22C-32 14 -14 12 4 8Z', day ? 'sky' : 'mintL', { sw: 2.2, op: day ? 0.7 : 0.3 }))
      b += at(18, -34, 28, 1, P('M0 0C28 -16 48 -2 52 22C32 14 14 12 -4 8Z', day ? 'sky' : 'mintL', { sw: 2.2, op: day ? 0.7 : 0.3 }))
    }
    // 身体：炭色圆腹 + 荧光尾灯
    b += ell(0, 0, 34, 38, day ? 'charcoal' : 'charcoal', { sw: 2.6, op: day ? 0.95 : 0.75 })
    b += ell(0, 16, 22, 20, day ? 'mint' : 'mint', { sw: 2, op: day ? 0.9 : 0.38 })
    b += ell(0, 18, 13, 12, day ? 'mintL' : 'mintL', { sw: 1.4, op: day ? 0.95 : 0.6, hatch: false })
    // 触须
    b += L('M-10 -36C-18 -52 -28 -56 -34 -54', day ? 'ink' : 'mintL', 2.6) + circle(-35, -54, 4, 'goldL', { sw: 1.4, hatch: false })
    b += L('M10 -36C18 -52 26 -54 32 -50', day ? 'ink' : 'mintL', 2.6) + circle(33, -50, 4, 'goldL', { sw: 1.4, hatch: false })
    // 脸
    if (hit) b += eyeX(k, -11, -8, 6) + eyeX(k, 11, -8, 6)
    else {
      b += circle(-11, -8, 6.4, 'white', { sw: 1.6, hatch: false }) + circle(11, -8, 6.4, 'white', { sw: 1.6, hatch: false })
      b += circle(-9, -7, 2.8, 'charcoal', { sw: 0.8, hatch: false }) + circle(13, -7, 2.8, 'charcoal', { sw: 0.8, hatch: false })
    }
    // 提灯挂钩与灯
    b += at(k.day ? -36 : -34, -30, -28, 1, '') + L('M-30 -34C-44 -40 -50 -28 -44 -20', day ? 'ink' : 'goldL', 2.4)
    if (atk) b += lamp(52, -6, 1.06, 26)
    else if (chg) b += lamp(-46, -18, 0.92, -10)
    else b += lamp(-44, -24, 0.9, -4)
    if (chg) { b += halo(-46, 6, 54, 'gold', 0.7) + ellRing(-46, 4, 34, 32, 0, 'goldL', 2, { dash: '4 5', op: 0.9 }) }
    s += at(204 + px, 250 + py, pr, 1, b)
  } else {
    // 阵亡：灯落地上、虫身侧翻
    s += at(112, 342, 86, 0.86, L('M0 -40C-26 -34 -26 14 0 20', 'gray', 5) + L('M0 -40C-26 -34 -26 14 0 20', day ? 'coralL' : 'goldL', 2.6, { op: 0.6 }) + circle(0, -10, 5, 'gray', { sw: 1.4, hatch: false }))
    s += at(212, 338, 90, 0.86, ell(0, 0, 34, 38, 'charcoal', { sw: 2.4, op: 0.7 }) + ell(0, 16, 22, 20, 'gray', { sw: 1.8, op: 0.5 }) + eyeLine(k, -11, -8, 6) + eyeLine(k, 11, -8, 6) + L('M-10 -36C-18 -46 -26 -48 -32 -46', 'gray', 2.4))
    s += at(306, 344, 8, 0.9, P('M0 0C-28 -16 -48 -2 -52 22C-32 14 -14 12 4 8Z', 'gray', { sw: 2, op: 0.5 }))
    s += dust(k, 168, 312, 0.42) + spark(88, 306, 4, 'goldL') + star4(304, 304, 5, 'gold', 0, { op: 0.7 })
  }

  if (chg) { s += spark(126, 168, 4, 'goldL') + spark(298, 190, 4, 'white') + star4(104, 282, 5, 'mintL', 0, { sw: 1.4 }) }
  if (atk) {
    s += atkArc(k, 'M290 236Q342 268 340 318', 'mint') + rays(342, 316, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(342, 316, 11, 'white', 0, { sw: 1.6 })
    s += L('M100 232L66 224M110 258L78 262', 'white', 2.2, { op: 0.4 })
  }
  if (hit) s += hitStar(k, 200, 248, 'mintL') + spark(116, 196, 4, 'goldL') + spark(300, 280, 3.4, 'white')
  if (!dead && !hit) s += spark(300, 176, 3.4, 'goldL') + spark(96, 206, 3, 'mintL')
  return s
}

/* ============================== 01 右括蛾 ============================== */
export function drawYoue(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-4, -10, -2], attack: [12, -4, 5], hit: [-12, 2, -8], death: [0, 0, 0] }[state]
  let s = shadow(200 + px * 0.5, 360, 78, 12)

  // 合翅：两片翼合成 ')' 圆环
  const wing = (side) => {
    const m = side < 0 ? -1 : 1
    let g = P(`M0 -52C${m * 46} -66 ${m * 84} -34 ${m * 82} 6C${m * 80} 44 ${m * 44} 68 0 56Z`, day ? (side < 0 ? 'sky' : 'lilacL') : (side < 0 ? 'blueL' : 'lilacL'), { sw: 2.6, op: day ? 0.95 : 0.36 })
    g += L(`M0 -44C${m * 34} -52 ${m * 62} -30 ${m * 64} 4`, day ? 'ink' : 'white', 1.8, { op: 0.45 })
    g += circle(m * 42, 4, 13, day ? 'paper' : 'gold', { sw: 2, hatch: false, op: day ? 1 : 0.55 }) + circle(m * 42, 4, 6, day ? 'coral' : 'coralL', { sw: 1.4, hatch: false })
    g += L(`M${m * 62} 30L${m * 30} 46M${m * 50} 44L${m * 20} 54`, day ? 'ink' : 'white', 1.4, { op: 0.35 })
    return g
  }
  if (!dead) {
    let b = ''
    if (chg || atk) {
      b += at(-10, 0, chg ? -14 : atk ? -30 : 0, chg ? 0.94 : 0.88, wing(-1))
      b += at(10, 0, chg ? 14 : atk ? 24 : 0, chg ? 0.94 : 0.88, wing(1))
    } else {
      // 合翅成 ')' 弧
      b += at(-4, 0, 0, 1, P('M-26 -58C26 -64 44 -28 40 4C36 38 8 58 -20 60C14 44 22 20 18 -2C14 -24 2 -42 -26 -58Z', day ? 'sky' : 'blueL', { sw: 2.6, op: day ? 0.95 : 0.4 }))
      b += at(4, 0, 0, 1, P('M-26 -58C26 -64 44 -28 40 4C36 38 8 58 -20 60C14 44 22 20 18 -2C14 -24 2 -42 -26 -58Z', day ? 'lilacL' : 'lilacL', { sw: 2.6, op: day ? 0.95 : 0.4 }))
      b += L('M10 -46C40 -40 48 -10 44 16C40 36 26 48 8 54', day ? 'ink' : 'white', 1.6, { op: 0.45 })
    }
    // 身体（绒白蛾身，分节）
    b += P('M-15 -44C-19 -18 -17 24 -10 54C-4 60 4 60 10 54C17 24 19 -18 15 -44C8 -50 -8 -50 -15 -44Z', day ? 'paper' : 'paper', { sw: 2.4, op: day ? 1 : 0.75 })
    for (let i = 0; i < 4; i++) b += L(`M-13 ${-24 + i * 18}Q0 ${-18 + i * 18} 13 ${-24 + i * 18}`, day ? 'ink' : 'ink', 1.8, { op: 0.45 })
    // 羽状触角
    b += L('M-8 -46C-16 -64 -26 -72 -38 -72', day ? 'ink' : 'goldL', 2.4) + L('M-22 -62L-28 -70M-28 -68L-36 -78M-14 -54L-24 -54', day ? 'ink' : 'goldL', 1.6, { op: 0.8 })
    b += L('M8 -46C16 -64 26 -72 38 -72', day ? 'ink' : 'goldL', 2.4) + L('M22 -62L28 -70M28 -68L36 -78M14 -54L24 -54', day ? 'ink' : 'goldL', 1.6, { op: 0.8 })
    // 眼与绒毛领
    if (hit) b += eyeX(k, -7, -28, 5) + eyeX(k, 7, -28, 5)
    else {
      b += circle(-7, -28, 5.6, 'charcoal', { sw: 1.4, hatch: false }) + circle(7, -28, 5.6, 'charcoal', { sw: 1.4, hatch: false })
      b += circle(-9, -30, 1.8, 'white', { sw: 0.6, hatch: false }) + circle(5, -30, 1.8, 'white', { sw: 0.6, hatch: false })
    }
    b += L('M-12 -15Q0 -9 12 -15', day ? 'coral' : 'coralL', 2.2, { op: 0.85 })
    if (chg) { b += halo(0, -6, 92, 'lilac', 0.5) + ellRing(0, 2, 76, 60, 0, 'lilacL', 2.2, { dash: '5 6', op: 0.85 }) }
    s += at(200 + px, 230 + py, pr, 1, b)
  } else {
    // 阵亡：翅膀碎成纸片飘落，蛾身落于地面
    s += at(200, 334, 86, 0.86, P('M-15 -44C-19 -18 -17 24 -10 54C-4 60 4 60 10 54C17 24 19 -18 15 -44C8 -50 -8 -50 -15 -44Z', 'paper', { sw: 2.2, op: 0.75 }) + eyeLine(k, -7, -28, 5) + eyeLine(k, 7, -28, 5) + L('M-13 -8Q0 -2 13 -8', 'gray', 1.8))
    s += at(110, 310, -36, 0.8, P('M0 -52C-46 -66 -84 -34 -82 6C-80 44 -44 68 0 56Z', 'gray', { sw: 2, op: 0.4 }) + circle(-42, 4, 12, 'gray', { sw: 1.6, op: 0.6 }))
    s += at(300, 322, 28, 0.74, P('M0 -52C46 -66 84 -34 82 6C44 68 0 56Z', 'gray', { sw: 2, op: 0.4 }))
    s += at(92, 214, -24, 0.6, P('M0 -40C30 -48 46 -20 40 6C20 32 0 30 -10 10Z', day ? 'lilacL' : 'lilac', { sw: 1.8, op: 0.6 }))
    s += dust(k, 164, 300, 0.4) + spark(72, 276, 4, 'lilacL') + spark(340, 272, 3.4, 'white') + star4(58, 240, 5, 'gold', 0, { op: 0.7 })
  }

  if (chg) { s += spark(108, 140, 4, 'lilacL') + spark(306, 132, 4, 'goldL') + star4(86, 306, 5, 'lilacL', 0, { sw: 1.4 }) }
  if (atk) {
    s += atkArc(k, 'M298 196Q352 222 360 280', 'lilac') + atkArc(k, 'M290 224Q336 248 342 292', 'sky')
    s += rays(358, 282, 12, 34, 8, 'lilacL', 2.4, { op: 0.9 }) + star4(358, 282, 11, 'white', 0, { sw: 1.6 })
    s += circle(268, 192, 4, day ? 'sky' : 'lilacL', { sw: 1.4, hatch: false }) + circle(300, 170, 3.4, day ? 'lilac' : 'white', { sw: 1.2, hatch: false }) + circle(322, 206, 3, day ? 'coral' : 'lilacL', { sw: 1.2, hatch: false })
  }
  if (hit) s += hitStar(k, 200, 220, 'lilacL') + spark(112, 164, 4, 'white') + spark(304, 300, 3.4, 'goldL')
  if (!dead && !hit) s += spark(322, 184, 3.4, 'lilacL') + spark(86, 300, 3, 'goldL')
  return s
}

/* ============================== 03 赤卒雀 ============================== */
export function drawSparrow(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, feather } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-5, -7, -3], attack: [8, -3, 4], hit: [-13, 2, -8], death: [0, 8, 10] }[state]
  let s = shadow(200 + px * 0.4, 360, 86, 13)

  // 折扇尾：spread 0 收拢 → 1 展开
  const fan = (x, y, rot, spread, sc = 1) => {
    let g = ''
    const n = 6
    for (let i = 0; i < n; i++) {
      const a = -64 + i * 128 / (n - 1)
      const aa = a * (0.18 + 0.82 * spread)
      const rr = 86 * (1 - Math.abs(a) / 160)
      g += at(0, 0, aa, 1,
        P(`M0 0C-12 -18 -12 ${-rr * 0.6} 0 ${-rr}C12 ${-rr * 0.6} 12 -18 0 0Z`, i % 2 ? (day ? 'coralL' : 'coral') : (day ? 'coral' : 'coralL'), { sw: 2.2, op: day ? 0.95 : 0.5 }) +
        L(`M0 -6V${-rr + 8}`, day ? 'ink' : 'white', 1.6, { op: 0.45 }))
    }
    g += circle(0, 0, 9, 'gold', { sw: 2, hatch: false })
    return at(x, y, rot, sc, g)
  }

  if (!dead) {
    let b = ''
    b += fan(46, -70, atk ? -40 : chg ? -18 : 24, chg ? 0.95 : atk ? 0.8 : 0.34, atk ? 1.08 : 1)
    // 脚
    b += seg('M-18 0L-22 10M-10 0L-8 10M18 0L22 10M10 0L8 10', 'gold', 5)
    // 朱红鸟身
    b += P('M-56 -14C-64 -56 -40 -98 0 -104C38 -98 60 -58 52 -16C44 -2 24 4 0 4C-24 4 -46 -2 -56 -14Z', day ? 'coral' : 'coral', { sw: 2.6, op: day ? 1 : 0.5 })
    b += P('M-30 -22C-34 -52 -20 -72 0 -76C20 -72 34 -52 30 -22C16 -12 -16 -12 -30 -22Z', day ? 'goldL' : 'coralL', { sw: 2, op: day ? 0.95 : 0.4, hatch: false })
    b += L('M-24 -34Q0 -26 24 -34M-20 -48Q0 -40 20 -48', day ? 'coralD' : 'coralD', 1.8, { op: 0.5 })
    // 侧翼
    b += P('M-44 -54C-22 -70 12 -68 30 -44C10 -30 -22 -34 -44 -54Z', day ? 'gold' : 'gold', { sw: 2.2, op: day ? 0.95 : 0.5 })
    b += L('M-34 -48C-14 -54 4 -52 18 -44', 'ink', 1.6, { op: 0.4 })
    // 头：棋子圆头
    b += circle(0, -132, 30, day ? 'coral' : 'coral', { sw: 2.6, op: day ? 1 : 0.52 })
    b += P('M-20 -152C-14 -166 14 -166 20 -152C10 -146 -10 -146 -20 -152Z', 'gold', { sw: 2.2, op: day ? 1 : 0.6 })
    // 冠羽（三根）
    b += L('M-6 -160C-10 -178 -16 -186 -22 -190', day ? 'coralD' : 'goldL', 4) + L('M0 -162C0 -182 2 -190 4 -196', day ? 'coralD' : 'goldL', 4) + L('M6 -160C12 -176 18 -182 24 -186', day ? 'coralD' : 'goldL', 4)
    b += circle(-22, -190, 3.6, 'gold', { sw: 1.4, hatch: false }) + circle(4, -196, 3.6, 'gold', { sw: 1.4, hatch: false }) + circle(24, -186, 3.6, 'gold', { sw: 1.4, hatch: false })
    // 喙
    b += P('M28 -134L52 -126L28 -118Z', day ? 'gold' : 'gold', { sw: 2.4, op: day ? 1 : 0.6 })
    if (hit) b += eyeX(k, 10, -134, 6) + eyeX(k, 22, -134, 6)
    else {
      b += circle(12, -136, 7, 'white', { sw: 1.6, hatch: false }) + circle(14, -136, 3.2, 'charcoal', { sw: 0.8, hatch: false })
      b += circle(24, -136, 3.2, 'white', { sw: 1, hatch: false }) + circle(25, -136, 1.6, 'charcoal', { sw: 0.6, hatch: false })
    }
    if (chg) { b += halo(0, -60, 96, 'coral', 0.5) + ellRing(0, -40, 76, 16, 0, 'goldL', 2.2, { dash: '6 6', op: 0.85 }) + rays(0, -196, 22, 40, 8, 'goldL', 2.2, { op: 0.6 }) }
    s += at(200 + px, 338 + py, pr, 1, b)
  } else {
    // 阵亡：扇骨散落、雀身侧卧
    s += at(196, 334, 84, 0.86,
      P('M-56 -14C-64 -56 -40 -98 0 -104C38 -98 60 -58 52 -16C44 -2 24 4 0 4C-24 4 -46 -2 -56 -14Z', 'coral', { sw: 2.4, op: 0.8 }) +
      circle(0, -132, 30, 'coral', { sw: 2.4, op: 0.8 }) + P('M28 -134L52 -126L28 -118Z', 'gold', { sw: 2.2, op: 0.8 }) +
      eyeLine(k, 12, -136, 7) + eyeLine(k, 24, -136, 4))
    for (const [fx, fy, fr, fc] of [[78, 296, -44, 'coral'], [112, 316, -12, 'coralL'], [300, 324, 32, 'coral'], [336, 306, 60, 'coralL'], [260, 346, 176, 'coral']]) {
      s += at(fx, fy, fr, 0.72, P('M0 0C-12 -18 -12 -52 0 -72C12 -52 12 -18 0 0Z', fc, { sw: 2, op: 0.75 }) + L('M0 -6V-62', 'ink', 1.4, { op: 0.4 }))
    }
    s += dust(k, 148, 304, 0.42) + spark(70, 262, 4, 'goldL') + spark(344, 266, 3.4, 'white') + star4(52, 236, 5, 'gold', 0, { op: 0.7 })
  }

  if (chg) { s += spark(104, 134, 4, 'goldL') + spark(310, 150, 4, 'coralL') + star4(82, 300, 5, 'goldL', 0, { sw: 1.4 }) }
  if (atk) {
    s += atkArc(k, 'M302 186Q358 212 366 270', 'coral') + atkArc(k, 'M294 214Q340 240 344 284', 'goldL')
    s += rays(364, 272, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(364, 272, 11, 'white', 0, { sw: 1.6 })
    s += feather(300, 160, 0.7, 40, 'coralL') + feather(330, 144, 0.6, 64, 'goldL')
    s += L('M94 234L58 228M102 260L68 264', 'white', 2.2, { op: 0.4 })
  }
  if (hit) s += hitStar(k, 198, 200, 'coralL') + feather(130, 130, 0.8, -40, 'coralL') + feather(280, 126, 0.7, 50, 'gold') + spark(310, 300, 3.4, 'white')
  if (!dead && !hit) s += spark(328, 196, 3.4, 'goldL') + spark(72, 300, 3, 'white')
  return s
}

/* ============================== 03 玄车龟 ============================== */
export function drawTurtle(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-4, -4, -2], attack: [8, -2, 3], hit: [-10, 2, -6], death: [0, 4, 6] }[state]
  let s = shadow(200 + px * 0.4, 362, 110, 14)

  // 背上的石砚（含墨池与笔）
  const inkstone = (x, y, rot = 0, sc = 1) => at(x, y, rot, sc,
    P('M-40 -12L40 -12L46 4H-46Z', day ? 'charcoal' : 'charcoal', { sw: 2.4, op: day ? 0.95 : 0.8 }) +
    P('M-34 -12H34V-24H-34Z', day ? 'silver' : 'silver', { sw: 2.2, op: day ? 1 : 0.35, hatch: false }) +
    ell(0, -3, 24, 8, 'charcoal', { sw: 1.6, op: 0.95, hatch: false }) +
    ell(-4, -4, 14, 4, day ? 'blueL' : 'blue', { sw: 1.2, op: day ? 0.6 : 0.75, hatch: false }) +
    L('M14 -10L44 -56', day ? 'brown' : 'gold', 3.4) + P('M40 -60L48 -46L44 -56Z', 'gold', { sw: 1.6 }))

  if (!dead) {
    let b = ''
    // 腿（玄色短足）
    b += seg('M-66 -12L-72 8M-44 -6L-48 12M40 -8L46 12M64 -16L72 6', 'charcoal', 9)
    // 龟壳（玄黑 + 金纹）
    b += at(0, -52, 0, 1,
      P('M-88 -6C-88 -54 -50 -74 0 -74C50 -74 88 -54 88 -6C60 10 -60 10 -88 -6Z', day ? 'charcoal' : 'charcoal', { sw: 2.8, op: day ? 0.96 : 0.86 }) +
      P('M-72 -8C-70 -44 -42 -60 0 -60C42 -60 70 -44 72 -8C48 4 -48 4 -72 -8Z', day ? 'ink' : 'plum', { sw: 2, op: day ? 0.35 : 0.6, hatch: false }) +
      L('M-52 -26L-26 -52M0 -30V-60M52 -26L26 -52M-26 -8V-52M26 -8V-52M-26 -8H26', day ? 'gold' : 'goldL', 2.4, { op: 0.75 }) +
      L('M-78 -6C-54 6 54 6 78 -6', day ? 'gold' : 'goldL', 2.4, { op: 0.7 }))
    // 头颈
    const neck = atk ? 'M-72 -44C-96 -46 -112 -44 -128 -50' : chg ? 'M-72 -44C-96 -50 -112 -62 -124 -72' : 'M-72 -44C-98 -40 -114 -32 -128 -28'
    b += seg(neck, 'charcoal', 14)
    b += circle(atk ? -132 : chg ? -128 : -132, atk ? -52 : chg ? -76 : -28, 17, day ? 'charcoal' : 'charcoal', { sw: 2.4, op: day ? 0.96 : 0.86 })
    if (hit) b += eyeX(k, atk ? -140 : -138, atk ? -56 : chg ? -80 : -32, 5, 'coralL')
    else b += circle(atk ? -138 : -136, atk ? -56 : chg ? -80 : -32, 4.4, day ? 'goldL' : 'gold', { sw: 1.2, hatch: false })
    b += L(atk ? 'M-148 -48L-162 -46' : 'M-148 -24L-164 -22', day ? 'ink' : 'coralL', 2.2, { op: 0.7 })
    // 石砚架在背上
    b += inkstone(6, -118, chg ? -5 : 0, chg ? 1.06 : 1)
    if (chg) {
      b += halo(0, -70, 110, 'blue', 0.55) + ellRing(0, -74, 96, 66, 0, 'blueL', 2.6, { dash: '8 6', op: 0.9 })
      b += ring(0, -74, 12, 'blueL', 2.4, { dash: '3 5', op: 0.9 })
    }
    s += at(204 + px, 338 + py, pr, 1, b)
  } else {
    // 阵亡：四脚朝天，石砚倾倒、墨汁淌出
    s += ell(200, 352, 96, 12, 'charcoal', { sw: 0, noInk: true, noStroke: true, hatch: false, op: day ? 0.3 : 0.5 })
    s += at(196, 330, 176, 0.92,
      P('M-88 -6C-88 -54 -50 -74 0 -74C50 -74 88 -54 88 -6C60 10 -60 10 -88 -6Z', day ? 'charcoal' : 'charcoal', { sw: 2.6, op: day ? 0.9 : 0.7 }) +
      L('M-52 -26H52M-26 -8V-52M26 -8V-52', 'gold', 2.2, { op: 0.5 }) +
      seg('M-66 -12L-72 8M-44 -6L-48 12M40 -8L46 12M64 -16L72 6', 'charcoal', 8) +
      circle(0, -84, 16, 'charcoal', { sw: 2.2, op: 0.8 }) + eyeLine(k, -5, -86, 5, 'gray') + eyeLine(k, 6, -86, 5, 'gray'))
    s += at(298, 322, 32, 0.86, P('M-40 -12L40 -12L46 4H-46Z', 'charcoal', { sw: 2.2, op: 0.8 }) + P('M-34 -12H34V-24H-34Z', 'silver', { sw: 2, op: 0.5 }) + ell(0, -3, 24, 8, 'charcoal', { op: 0.8, hatch: false }))
    s += ell(282, 350, 54, 9, day ? 'charcoal' : 'plum', { sw: 1.6, op: 0.55, hatch: false })
    s += dust(k, 130, 316, 0.4) + spark(78, 300, 4, 'goldL') + spark(346, 268, 3.4, 'white')
  }

  if (chg) { s += spark(100, 178, 4, 'blueL') + spark(314, 164, 4, 'goldL') }
  if (atk) {
    s += atkArc(k, 'M142 316Q110 286 74 274', 'blue') + atkArc(k, 'M128 296Q102 274 72 264', 'charcoal')
    s += rays(72, 270, 12, 34, 8, 'blueL', 2.4, { op: 0.9 }) + star4(72, 270, 11, 'white', 0, { sw: 1.6 })
    s += ell(104, 322, 12, 4, day ? 'charcoal' : 'plum', { sw: 1.2, op: 0.6, hatch: false }) + ell(86, 332, 8, 3, day ? 'charcoal' : 'plum', { sw: 1.2, op: 0.5, hatch: false })
  }
  if (hit) s += hitStar(k, 198, 214, 'goldL') + spark(118, 148, 4, 'white') + spark(308, 292, 3.4, 'goldL')
  if (!dead && !hit) s += spark(330, 190, 3.4, 'blueL') + spark(70, 288, 3, 'white')
  return s
}

/* ============================== 04 旧影鹭 ============================== */
export function drawHeron(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, feather } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-4, -8, -2], attack: [8, -3, 4], hit: [-12, 2, -7], death: [0, 4, 8] }[state]
  let s = shadow(200 + px * 0.4, 362, 90, 13)

  // 湖面线
  s += ellRing(200, 314, 134, 14, 0, day ? 'blue' : 'blueL', 2, { dash: '7 6', op: 0.6 })

  const heronBody = (mirror = false) => {
    let b = ''
    b += seg('M-4 0V-72', 'gold', 5) + seg('M-4 0L-22 2M-4 0L14 2M-4 0L-4 4', 'gold', 4.4)
    b += P('M-40 -148C-44 -112 -28 -78 4 -74C36 -78 44 -108 30 -138C16 -160 -20 -170 -40 -148Z', day ? 'sky' : 'blueL', { sw: 2.6, op: day ? 0.98 : 0.4 })
    b += P('M-18 -146C-28 -120 -22 -96 0 -88C14 -98 18 -128 6 -148Z', day ? 'white' : 'sky', { sw: 2, op: day ? 0.9 : 0.32, hatch: false })
    b += P('M-34 -108C-6 -100 14 -110 28 -126', 'ink', 1.8, { op: 0.35 })
    // 长颈与头
    const neck = atk ? 'M-30 -146C-58 -160 -84 -168 -108 -164' : chg ? 'M-30 -146C-40 -186 -34 -214 -22 -236' : 'M-30 -146C-36 -180 -28 -206 -16 -224'
    b += seg(neck, day ? 'sky' : 'blueL', 12)
    const hx = atk ? -110 : chg ? -22 : -16, hy = atk ? -164 : chg ? -240 : -230
    b += circle(hx, hy, 13, day ? 'sky' : 'blueL', { sw: 2.4, op: day ? 0.98 : 0.45 })
    b += P(atk ? `M${hx - 8} ${hy - 6}L${hx - 62} ${hy - 2}L${hx - 8} ${hy + 6}Z` : `M${hx - 8} ${hy - 4}L${hx - 56} ${hy + 8}L${hx - 6} ${hy + 8}Z`, day ? 'gold' : 'gold', { sw: 2.2, op: day ? 1 : 0.6 })
    // 冠羽
    b += L(`M${hx + 4} ${hy - 12}C${hx + 18} ${hy - 22} ${hx + 30} ${hy - 22} ${hx + 40} ${hy - 18}`, day ? 'coral' : 'coralL', 3)
    if (hit) b += eyeX(k, hx + 2, hy - 2, 4.4)
    else b += circle(hx + 2, hy - 2, 4, day ? 'charcoal' : 'goldL', { sw: 1.4, hatch: false })
    return b
  }

  /* 倒影（湖面下的虚线旧影） */
  const ghostC = day ? 'blue' : 'blue'
  const ghost = dead ? '' : at(200 + px * 0.4, 344, 0, 1, `<g opacity="${day ? 0.42 : 0.5}" transform="scale(1 -0.82)">` +
    L('M0 -6V-72', ghostC, 2, { dash: '5 5' }) + L('M-40 -148C-44 -112 -28 -78 4 -74C36 -78 44 -108 30 -138', ghostC, 2.4, { dash: '7 6' }) +
    L('M-30 -146C-36 -180 -28 -206 -16 -224', ghostC, 2, { dash: '5 5' }) + `<circle cx="-16" cy="-230" r="12" fill="none" stroke="${k.col(ghostC)}" stroke-width="2" stroke-dasharray="4 4"/>` + '</g>')

  if (!dead) {
    let b = heronBody()
    if (chg) { b += halo(200 + px, 128, 96, 'blue', 0.5) + ellRing(200, 314, 148, 20, 0, 'blueL', 2.2, { dash: '4 6', op: 0.85 }) + rays(178, 80, 22, 40, 8, 'blueL', 2.2, { op: 0.55 }) }
    s += ghost
    s += at(200 + px, 344 + py, pr, 1, b)
  } else {
    s += at(196, 342, 74, 0.88,
      P('M-40 -148C-44 -112 -28 -78 4 -74C36 -78 44 -108 30 -138C16 -160 -20 -170 -40 -148Z', day ? 'sky' : 'blueL', { sw: 2.4, op: 0.7 }) +
      seg('M-30 -146C-44 -166 -54 -176 -66 -178', 'sky', 10) + circle(-68, -178, 12, 'sky', { sw: 2.2, op: 0.7 }) +
      P('M-76 -182L-118 -170L-76 -170Z', 'gold', { sw: 2, op: 0.8 }) + eyeLine(k, -70, -180, 4))
    for (const [fx, fy, fr, fc] of [[110, 300, -50, 'sky'], [140, 318, -18, 'white'], [290, 326, 36, 'sky'], [330, 308, 62, 'white']]) {
      s += feather(fx, fy, 0.8, fr, day ? fc : 'blueL')
    }
    s += L('M92 348C150 338 250 338 312 348', day ? 'blue' : 'blueL', 2, { dash: '6 6', op: 0.5 })
    s += dust(k, 148, 306, 0.4) + spark(78, 300, 4, 'blueL') + spark(342, 286, 3.4, 'white')
  }

  if (chg) { s += spark(132, 150, 4, 'blueL') + spark(304, 190, 4, 'goldL') }
  if (atk) {
    s += atkArc(k, 'M232 178Q258 200 244 244', 'blue') + atkArc(k, 'M226 192Q242 210 234 236', 'blueL')
    s += rays(240, 246, 12, 34, 8, 'blueL', 2.4, { op: 0.9 }) + star4(240, 246, 11, 'white', 0, { sw: 1.6 })
    s += ell(252, 262, 14, 4, day ? 'blue' : 'blueL', { sw: 1.2, op: 0.5, hatch: false }) + ell(270, 276, 9, 3, day ? 'blue' : 'blueL', { sw: 1.2, op: 0.4, hatch: false })
  }
  if (hit) s += hitStar(k, 198, 200, 'blueL') + feather(124, 138, 0.8, -44, day ? 'sky' : 'blueL') + spark(304, 296, 3.4, 'white')
  if (!dead && !hit) s += spark(328, 170, 3.4, 'goldL') + spark(74, 294, 3, 'blueL')
  return s
}

/* ============================== 04 游标鱼 ============================== */
export function drawCursorfish(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G } = k
  const day = k.day
  const { glow, seg, shadow, pin } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-4, -10, -2], attack: [12, -4, 5], hit: [-10, 0, -6], death: [0, 0, 0] }[state]
  let s = shadow(200 + px * 0.5, 330, 92, 12)

  const tab = (x, y, rot, sc, txt = 'v2') => at(x, y, rot, sc,
    P('M-20 -13H20V13H-20L-28 0Z', day ? 'goldL' : 'gold', { sw: 2.2, op: day ? 1 : 0.55 }) +
    circle(-18, 0, 3.2, 'paper', { sw: 1.3, hatch: false }) +
    `<text x="4" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="17" font-weight="700" fill="${day ? '#6b4a12' : '#3a2606'}">${txt}</text>`)

  if (!dead) {
    let b = ''
    // 尾鳍（游标箭头形）
    b += at(-64, 0, 0, 1, P('M0 0L-46 -34L-32 0L-46 34Z', day ? 'lilac' : 'lilac', { sw: 2.4, op: day ? 0.9 : 0.5 }) + L('M-36 -22L-10 0L-36 22', 'ink', 1.6, { op: 0.4 }))
    // 鱼身（半透明蓝，带鳞）
    b += P('M-70 0C-54 -48 20 -56 74 -6C80 2 80 4 72 8C22 56 -54 46 -70 0Z', day ? 'sky' : 'blueD', { sw: 2.6, op: day ? 0.95 : 0.55 })
    b += P('M-48 -2C-28 -32 20 -34 56 -6C22 12 -26 16 -48 -2Z', day ? 'white' : 'blueL', { sw: 2, op: day ? 0.65 : 0.3, hatch: false })
    for (let i = 0; i < 3; i++) b += L(`M${-30 + i * 22} ${-22 + i * 4}q8 10 0 20`, day ? 'ink' : 'white', 1.6, { op: 0.35 })
    // 背鳍与腹鳍
    b += P('M-22 -44C-6 -72 22 -72 36 -42Z', day ? 'coral' : 'coral', { sw: 2.2, op: day ? 0.9 : 0.5 })
    b += P('M-16 40C-2 62 18 62 28 40Z', day ? 'coralL' : 'coralL', { sw: 2.2, op: day ? 0.9 : 0.45 })
    // 眼
    if (hit) b += eyeX(k, 42, -6, 7)
    else b += circle(42, -6, 11, 'white', { sw: 2, hatch: false }) + circle(44, -6, 5, 'charcoal', { sw: 1, hatch: false }) + circle(41, -9, 1.8, 'white', { sw: 0.6, hatch: false })
    b += L('M58 4Q66 2 68 8', day ? 'ink' : 'coralL', 2.2, { op: 0.7 })
    // 嘴衔版本页签
    if (atk) {
      b += at(140, -24, -20, 1.1, tab(0, 0, 0, 1)) + L('M72 -4C92 -10 108 -16 118 -20', day ? 'ink' : 'goldL', 2.2, { dash: '5 4', op: 0.8 })
    } else if (chg) {
      b += tab(92, -24, -16, 1.08) + halo(78, -6, 60, 'gold', 0.65) + ellRing(86, -14, 40, 24, -12, 'goldL', 2.2, { dash: '5 5', op: 0.9 })
    } else {
      b += tab(86, 2, 6, 0.94)
    }
    s += at(178 + px, 232 + py, pr, 1, b)
  } else {
    // 阵亡：鱼翻白肚漂浮、页签松脱
    s += at(182, 226, 168, 0.92,
      P('M-70 0C-54 -48 20 -56 74 -6C80 2 80 4 72 8C22 56 -54 46 -70 0Z', 'paper', { sw: 2.4, op: 0.8 }) +
      P('M-70 0C-54 -48 20 -56 74 -6C80 2 80 4 72 8C22 56 -54 46 -70 0Z', 'blue', { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.18 }) +
      at(-64, 0, 0, 1, P('M0 0L-46 -34L-32 0L-46 34Z', 'lilac', { sw: 2.2, op: 0.6 })) +
      eyeLine(k, 42, -6, 8) + L('M58 4H68', 'gray', 2.2))
    s += at(300, 326, 14, 1, tab(0, 0, 0, 0.9))
    s += dust(k, 122, 300, 0.4) + spark(82, 274, 4, 'goldL') + spark(338, 282, 3.4, 'white') + ell(300, 350, 30, 5, day ? 'blue' : 'blueL', { sw: 1.2, op: 0.35, hatch: false })
  }

  if (chg) { s += spark(92, 140, 4, 'goldL') + spark(310, 150, 4, 'blueL') + star4(74, 296, 5, 'blueL', 0, { sw: 1.4 }) }
  if (atk) {
    s += atkArc(k, 'M268 178Q312 196 328 238', 'blue') + atkArc(k, 'M262 200Q298 216 308 248', 'goldL')
    s += rays(326, 240, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(326, 240, 11, 'white', 0, { sw: 1.6 })
    s += ell(96, 262, 14, 4, day ? 'blue' : 'blueL', { sw: 1.2, op: 0.45, hatch: false }) + L('M84 226L48 220M92 252L58 256', 'white', 2.2, { op: 0.4 })
  }
  if (hit) s += hitStar(k, 192, 214, 'blueL') + spark(110, 160, 4, 'white') + spark(306, 292, 3.4, 'goldL')
  if (!dead && !hit) s += spark(320, 172, 3.4, 'goldL') + spark(72, 296, 3, 'blueL')
  return s
}

/* ============================== 05 前置铃 ============================== */
export function drawPrebell(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, shield } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-4, -6, -2], attack: [8, -2, 4], hit: [-12, 2, -7], death: [0, 10, 12] }[state]
  let s = shadow(200 + px * 0.4, 356, 84, 13)

  // 花瓣（黄铜小花）
  const petals = (n, r, fill, sw = 2.4) => {
    let g = ''
    for (let i = 0; i < n; i++) g += at(0, 0, i * 360 / n, 1, P(`M0 -8C-15 -22 -13 -${r - 6} 0 -${r}C13 -${r - 6} 15 -22 0 -8Z`, fill, { sw }))
    return g
  }

  if (!dead) {
    let b = ''
    // 茎与两片叶
    b += seg('M0 0C-4 -40 4 -70 0 -96', 'mint', 6)
    b += P('M2 -22C-26 -36 -44 -24 -50 -2C-28 -6 -10 -10 2 -22Z', day ? 'mint' : 'mint', { sw: 2.2, op: day ? 0.9 : 0.45 })
    b += P('M0 -40C22 -56 42 -46 48 -26C26 -28 10 -30 0 -40Z', day ? 'mintL' : 'mintL', { sw: 2.2, op: day ? 0.9 : 0.4 })
    // 花冠后层花瓣
    b += at(0, -112, 0, 1, petals(8, 62, day ? 'gold' : 'gold', 2.2))
    b += at(0, -112, 22.5, 1, petals(8, 50, day ? 'goldL' : 'amber', 2.2))
    // 铃身（花心）
    b += at(0, -112, 0, 1,
      circle(0, 0, 26, day ? 'goldL' : 'gold', { sw: 2.4, op: day ? 1 : 0.55 }) +
      circle(0, 0, 17, day ? 'gold' : 'goldL', { sw: 1.8, op: day ? 0.85 : 0.35, hatch: false }) +
      circle(0, 0, 6, 'coral', { sw: 1.6, hatch: false }))
    // 花萼与叶
    b += at(-16, -64, -40, 0.9, '') + P('M-34 -66C-48 -86 -40 -104 -22 -112C-20 -94 -22 -78 -34 -66Z', day ? 'mintL' : 'mintL', { sw: 2, op: day ? 0.9 : 0.4 })
    // 前置护盾徽（胸前的盾）
    if (chg || atk) {
      b += at(atk ? 96 : 0, atk ? -128 : -150, atk ? 14 : 0, atk ? 1.16 : 1.02, shield(0, 0, 1.1, 0, day ? 'gold' : 'gold', 'goldL'))
      b += at(atk ? 96 : 0, atk ? -128 : -150, 0, 1, '') + halo(atk ? 96 : 0, atk ? -128 : -140, 70, 'gold', 0.65)
      if (chg) b += ellRing(0, -140, 58, 20, 0, 'goldL', 2.2, { dash: '5 5', op: 0.9 })
    } else {
      b += at(0, -52, 0, 0.62, shield(0, 0, 1, 0, day ? 'goldL' : 'coralL', 'paper'))
    }
    if (hit) b += L('M-26 -112L-14 -100L-24 -86', day ? 'ink' : 'white', 2.4)
    if (atk) b += rays(110, 244, 12, 34, 8, 'goldL', 2.4, { op: 0.9 })
    s += at(200 + px, 350 + py, pr, 1, b)
  } else {
    // 阵亡：花瓣散落，只剩折茎与枯叶
    s += at(200, 352, 0, 1,
      seg('M0 0C-4 -34 2 -56 -8 -72', 'gray', 5) +
      P('M-8 -70C-26 -84 -40 -72 -44 -54C-28 -58 -16 -60 -8 -70Z', 'gray', { sw: 2, op: 0.6 }) +
      P('M0 -30C-24 -42 -40 -32 -46 -12C-26 -16 -10 -18 0 -30Z', 'gray', { sw: 2, op: 0.55 }))
    for (const [fx, fy, fr, fc] of [[96, 330, -40, 'gold'], [134, 344, 12, 'goldL'], [276, 340, 44, 'amber'], [318, 326, 78, 'goldL'], [240, 348, 150, 'gold']]) {
      s += at(fx, fy, fr, 0.8, P('M0 -8C-15 -22 -13 -56 0 -62C13 -56 15 -22 0 -8Z', fc, { sw: 2, op: 0.8 }))
    }
    s += at(308, 340, 0, 0.86, circle(0, 0, 22, 'gold', { sw: 2.2, op: 0.7 }) + circle(0, 0, 6, 'coral', { sw: 1.4, op: 0.8 }))
    s += dust(k, 140, 302, 0.4) + spark(76, 286, 4, 'goldL') + spark(344, 286, 3.4, 'white')
  }

  if (chg) { s += halo(200, 190, 96, 'gold', 0.45) + spark(110, 146, 4, 'goldL') + spark(300, 158, 4, 'white') }
  if (atk) {
    s += rays(296, 220, 14, 40, 9, 'goldL', 2.8, { op: 0.9 }) + star4(296, 220, 13, 'white', 0, { sw: 1.8 })
    s += atkArc(k, 'M236 212Q272 228 292 262', 'gold')
    s += L('M88 244L52 238M96 270L62 274', 'white', 2.2, { op: 0.4 })
  }
  if (hit) s += hitStar(k, 196, 234, 'goldL') + spark(118, 168, 4, 'white') + spark(296, 300, 3.4, 'goldL')
  if (!dead && !hit) s += spark(310, 168, 3.4, 'goldL') + spark(82, 292, 3, 'white')
  return s
}

/* ============================== 05 后置铃 ============================== */
export function drawPostbell(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, heart, clock } = k
  const day = k.day
  const { glow, seg, shadow } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-4, -8, -2], attack: [8, -3, 4], hit: [-12, 2, -7], death: [0, 10, 10] }[state]
  let s = shadow(200 + px * 0.4, 352, 86, 13)

  // 倒扣茶杯：杯口朝下、杯底/碟子朝上
  const cup = (x, y, rot, sc, steam = true) => at(x, y, rot, sc,
    P('M-14 -10H14V-20Q14 -24 10 -24H-10Q-14 -24 -14 -20V-10Z', day ? 'gold' : 'goldL', { sw: 2.2, op: day ? 1 : 0.55 }) +
    P('M-44 -12C-44 -40 -34 -66 -18 -74H18C34 -66 44 -40 44 -12Z', day ? 'paper' : 'lilacL', { sw: 2.6, op: day ? 1 : 0.4 }) +
    P('M-40 -16C-40 -40 -31 -60 -18 -68', 'white', 3, { noInk: true, noStroke: true, hatch: false, op: 0.55 }) +
    ell(0, -12, 44, 10, day ? 'lilac' : 'lilac', { sw: 2.4, op: day ? 0.92 : 0.5, hatch: false }) +
    ell(0, -12, 32, 6, day ? 'paper' : 'lilacL', { sw: 1.6, op: day ? 0.9 : 0.3, hatch: false }) +
    P('M24 -52C40 -52 46 -40 40 -30C36 -24 28 -24 26 -30', day ? 'paper' : 'lilacL', { sw: 4.4, op: day ? 1 : 0.42 }) +
    at(0, 0, 0, 1, '') +
    (steam ? L('M-12 -80C-18 -94 -6 -100 -12 -114M8 -80C2 -94 14 -100 8 -114', day ? 'mintD' : 'mintL', 2.6, { op: 0.75 }) : ''))

  if (!dead) {
    let b = ''
    // 杯身小脚（三只）
    b += seg('M-22 0L-26 8M0 4V12M22 0L26 8', 'gold', 4.4)
    b += cup(0, -64, chg ? -4 : atk ? 16 : 0, 1, chg || atk)
    // 碟上爱心（后置治疗）
    if (chg) { b += heart(0, -158, 0.62, 0, 'coral', { op: day ? 1 : 0.65 }) + halo(0, -130, 82, 'mint', 0.55) + ellRing(0, -64, 62, 60, 0, 'mintL', 2.2, { dash: '5 6', op: 0.85 }) }
    else if (atk) {
      b += heart(74, -112, 0.6, 14, 'coral', { op: day ? 1 : 0.65 })
      b += halo(70, -110, 56, 'coral', 0.5)
    } else b += heart(48, -126, 0.44, 10, 'coralL', { op: day ? 0.95 : 0.55 })
    // 杯壁弧纹
    b += L('M-32 -36C-20 -30 20 -30 32 -36', day ? 'lilacD' : 'white', 2, { op: 0.45 })
    if (hit) b += L('M-22 -62L-8 -50L-18 -36', day ? 'ink' : 'white', 2.4)
    s += at(200 + px, 342 + py, pr, 1, b)
  } else {
    // 阵亡：杯子碎裂、碟子滚落
    s += at(120, 336, -16, 0.86, P('M-44 -12C-44 -40 -34 -66 -18 -74H-2L-10 -50L-24 -40L-6 -12Z', day ? 'paper' : 'lilacL', { sw: 2.4, op: 0.75 }) + ell(0, -12, 44, 10, 'lilac', { sw: 2.2, op: 0.6 }))
    s += at(252, 332, 24, 0.8, P('M-40 -12C-40 -40 -30 -64 -16 -72H14L22 -46L8 -30L16 -10Z', day ? 'paper' : 'lilacL', { sw: 2.4, op: 0.75 }))
    s += at(316, 340, 0, 0.9, ell(0, 0, 44, 10, 'lilac', { sw: 2.2, op: 0.6 }) + ell(0, 0, 32, 6, 'paper', { sw: 1.6, op: 0.5 }))
    s += at(196, 322, 10, 0.8, P('M-18 -4L4 -18L18 -8L12 10L-6 14Z', day ? 'gold' : 'goldL', { sw: 2, op: 0.7 }))
    s += dust(k, 158, 300, 0.42) + spark(84, 294, 4, 'mintL') + spark(340, 296, 3.4, 'white')
  }

  if (chg) { s += spark(110, 156, 4, 'mintL') + spark(302, 172, 4, 'coralL') + star4(84, 296, 5, 'goldL', 0, { sw: 1.4 }) }
  if (atk) {
    s += atkArc(k, 'M254 256Q298 272 318 310', 'coral') + atkArc(k, 'M250 276Q282 290 296 318', 'goldL')
    s += rays(316, 312, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(316, 312, 11, 'white', 0, { sw: 1.6 })
    s += heart(344, 268, 0.46, 18, 'coralL', { op: day ? 1 : 0.7 })
    s += L('M92 238L56 232M100 264L66 268', 'white', 2.2, { op: 0.4 })
  }
  if (hit) s += hitStar(k, 198, 250, 'lilacL') + spark(112, 180, 4, 'white') + spark(302, 300, 3.4, 'coralL')
  if (!dead && !hit) s += spark(312, 160, 3.4, 'mintL') + spark(78, 294, 3, 'coralL')
  return s
}

/* ============================== 06 续期貂 ============================== */
export function drawRenewmink(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, envelope, key } = k
  const day = k.day
  const { glow, seg, shadow, thread } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-5, -8, -3], attack: [10, -2, 5], hit: [-12, 2, -8], death: [0, 6, 8] }[state]
  let s = shadow(200 + px * 0.4, 352, 98, 13)

  // 沙漏尾（细长、两端金盖）
  const glassTail = (x, y, rot, sc) => at(x, y, rot, sc,
    L('M0 -34L0 -24', 'gold', 5) + L('M0 24L0 34', 'gold', 5) +
    P('M-4 -26H4L14 0L4 26H-4L-14 0Z', day ? 'sky' : 'lilac', { sw: 2.2, op: day ? 0.6 : 0.35 }) +
    P('M-3 -14H3L9 0H-9Z', day ? 'lilac' : 'goldL', { sw: 1.4, op: day ? 0.75 : 0.7, hatch: false }) +
    P('M-3 12H3L9 0H-9Z', day ? 'gold' : 'goldL', { sw: 1.4, op: day ? 0.8 : 0.6, hatch: false }) +
    L('M0 -22V22', 'white', 1.2, { op: 0.55 }) + circle(0, -34, 4, 'gold', { sw: 1.6, hatch: false }))

  if (!dead) {
    let b = ''
    // 长身（雾紫 + 白腹）
    b += P('M-48 -58C-14 -86 44 -84 70 -52C88 -30 78 2 46 14C10 26 -36 20 -62 2C-84 -12 -76 -42 -48 -58Z', day ? 'lilac' : 'lilac', { sw: 2.6, op: day ? 0.95 : 0.48 })
    b += P('M-40 -18C-8 -2 34 -2 58 -18C52 4 20 16 -8 14C-28 12 -42 2 -40 -18Z', day ? 'paper' : 'lilacL', { sw: 2, op: day ? 0.9 : 0.3, hatch: false })
    // 尾（沙漏）从右后伸出
    b += glassTail(88, -34, chg ? 34 : atk ? -30 : 26, chg ? 1.05 : 0.94)
    // 颈与头（左侧）
    b += seg('M-58 -44C-76 -56 -84 -72 -86 -84', 'lilac', 22)
    b += circle(-90, -96, 24, day ? 'lilac' : 'lilac', { sw: 2.6, op: day ? 0.98 : 0.5 })
    b += at(-108, -102, 0, 1, P('M0 -14C4 -22 0 -28 -6 -28C-12 -28 -14 -20 -12 -14Z', day ? 'lilacD' : 'lilacD', { sw: 2 }) + P('M0 -14C4 -22 0 -28 -6 -28C-12 -28 -14 -20 -12 -14Z', day ? 'paper' : 'white', { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.85 }))
    b += at(-86, -120, 0, 1, '') + L('M-96 -118L-102 -136M-84 -120L-84 -138', day ? 'lilacD' : 'lilacL', 3.4)
    if (hit) b += eyeX(k, -88, -98, 6)
    else b += circle(-88, -98, 6, 'white', { sw: 1.6, hatch: false }) + circle(-90, -98, 2.8, 'charcoal', { sw: 0.8, hatch: false })
    b += circle(-98, -88, 3.4, 'charcoal', { sw: 1, hatch: false }) + L('M-104 -84H-112M-104 -80H-110', 'white', 1.6, { op: 0.7 })
    // 金项圈
    b += L('M-76 -74C-66 -66 -52 -66 -44 -74', 'gold', 5) + circle(-60, -62, 5, 'goldL', { sw: 1.6, hatch: false })
    // 环绕的信封
    b += at(10, 8, -8, 1.4, envelope(0, 0, 1, 0, 'paper'))
    if (chg) {
      b += halo(6, -20, 86, 'gold', 0.55)
      b += at(10, -70, 0, 1.2, `<circle r="20" fill="${k.col(day ? 'gold' : 'goldL')}" opacity=".22" stroke="${k.col(day ? 'gold' : 'goldL')}" stroke-width="2.4"/><path d="M-8 0H8M0 -8V8" stroke="${k.col(day ? 'ink' : 'goldL')}" stroke-width="3" stroke-linecap="round"/>`)
      b += ellRing(88, -34, 46, 22, 0, 'goldL', 2.2, { dash: '5 5', op: 0.9 })
    }
    s += at(200 + px, 300 + py, pr, 0.96, b)
  } else {
    // 阵亡：仰卧、沙漏停转
    s += at(196, 330, 186, 0.88,
      P('M-48 -58C-14 -86 44 -84 70 -52C88 -30 78 2 46 14C10 26 -36 20 -62 2C-84 -12 -76 -42 -48 -58Z', day ? 'lilac' : 'lilac', { sw: 2.4, op: 0.7 }) +
      circle(-90, -96, 24, 'lilac', { sw: 2.4, op: 0.7 }) + eyeLine(k, -88, -98, 6) +
      glassTail(88, -34, 60, 0.9))
    s += at(126, 340, -12, 1.1, envelope(0, 0, 1, 0, 'paper')) + at(288, 338, 16, 1, envelope(0, 0, 1, 0, day ? 'paper' : 'lilacL'))
    s += dust(k, 150, 300, 0.4) + spark(78, 290, 4, 'goldL') + spark(338, 276, 3.4, 'white')
  }

  if (chg) { s += spark(110, 162, 4, 'goldL') + spark(304, 180, 4, 'lilacL') }
  if (atk) {
    s += atkArc(k, 'M300 196Q352 222 360 274', 'lilac') + atkArc(k, 'M294 224Q338 248 342 286', 'goldL')
    s += rays(358, 276, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(358, 276, 11, 'white', 0, { sw: 1.6 })
    s += L('M92 240L56 234M100 266L66 270', 'white', 2.2, { op: 0.4 })
  }
  if (hit) s += hitStar(k, 196, 208, 'lilacL') + spark(112, 160, 4, 'white') + spark(304, 292, 3.4, 'goldL')
  if (!dead && !hit) s += spark(326, 172, 3.4, 'goldL') + spark(70, 290, 3, 'lilacL')
  return s
}

/* ============================== 06 惰删雪兔 ============================== */
export function drawLazyhare(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, snow, envelope } = k
  const day = k.day
  const { glow, seg, shadow, thread } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-4, -6, -2], attack: [8, -2, 4], hit: [-12, 2, -7], death: [0, 10, 10] }[state]
  let s = shadow(200 + px * 0.4, 356, 88, 13)

  // 灰色剪影信封（虚线、打叉）
  const ghostLetter = (x, y, rot, sc) => at(x, y, rot, sc,
    P(rectD(-30, -20, 60, 40, 4), day ? '#c3c7cf' : 'gray', { sw: 2.2, dash: '5 4', op: day ? 0.55 : 0.3 }) +
    L('M-30 -20L0 4L30 -20', day ? 'gray' : 'gray', 2, { dash: '4 4', op: 0.75 }) +
    L('M-8 -8L8 8M8 -8L-8 8', day ? 'gray' : 'white', 2.4, { op: 0.8 }))

  if (!dead) {
    let b = ''
    // 长耳（随状态摆动）
    const ear = (x, y, rot) => at(x, y, rot, 1,
      P('M0 0C-14 -12 -16 -64 0 -92C16 -64 14 -12 0 0Z', day ? 'paper' : 'silver', { sw: 2.4, op: day ? 1 : 0.6 }) +
      P('M0 -8C-7 -20 -8 -60 0 -78C8 -60 7 -20 0 -8Z', day ? 'pink' : 'pink', { sw: 1.6, op: day ? 0.85 : 0.4, hatch: false }))
    b += ear(-20, -108, chg ? -12 : hit ? -34 : atk ? 18 : -6) + ear(14, -110, chg ? 10 : hit ? -16 : atk ? 30 : 6)
    // 身体（雪白团子）
    b += ell(0, -40, 54, 52, day ? 'paper' : 'silver', { sw: 2.6, op: day ? 1 : 0.55 })
    b += ell(-2, -26, 34, 32, day ? 'white' : 'white', { sw: 2, op: day ? 0.9 : 0.28, hatch: false })
    // 头
    b += circle(0, -92, 34, day ? 'paper' : 'silver', { sw: 2.6, op: day ? 1 : 0.58 })
    if (hit) b += eyeX(k, -12, -96, 6) + eyeX(k, 12, -96, 6)
    else {
      b += circle(-12, -96, 5.4, day ? 'charcoal' : 'gold', { sw: 1.4, hatch: false }) + circle(12, -96, 5.4, day ? 'charcoal' : 'gold', { sw: 1.4, hatch: false })
      b += circle(-14, -98, 1.8, 'white', { sw: 0.6, hatch: false }) + circle(10, -98, 1.8, 'white', { sw: 0.6, hatch: false })
    }
    b += P('M-4 -84L0 -80L4 -84Z', 'pink', { sw: 1.6 }) + L('M-6 -76Q0 -72 6 -76', 'ink', 1.8, { op: 0.55 })
    b += circle(-24, -82, 6, day ? 'pink' : 'pink', { sw: 1.2, hatch: false, op: 0.55 }) + circle(24, -82, 6, day ? 'pink' : 'pink', { sw: 1.2, hatch: false, op: 0.55 })
    // 小爪
    b += seg('M-24 4L-28 12M-12 6L-10 14M22 4L28 12M12 6L12 14', 'silver', 6)
    // 抱着的灰色信封剪影
    if (atk) b += ghostLetter(96, -70, 10, 1.1) + L('M44 -72C62 -80 76 -80 86 -76', day ? 'gray' : 'gray', 2.2, { dash: '5 4', op: 0.7 })
    else b += ghostLetter(0, -44, chg ? -6 : 4, chg ? 1.12 : 1)
    // 前爪抱住
    b += ell(-34, -42, 14, 10, day ? 'paper' : 'silver', { sw: 2 }) + ell(34, -42, 14, 10, day ? 'paper' : 'silver', { sw: 2 })
    if (chg) { b += halo(0, -56, 96, 'sky', 0.5) + ellRing(0, -46, 66, 66, 0, 'sky', 2.2, { dash: '5 6', op: 0.9 }) + snow(120, 140, 10, day ? 'lilac' : 'sky') + snow(286, 164, 9, day ? 'lilac' : 'sky') }
    s += at(200 + px, 336 + py, pr, 1, b)
  } else {
    // 阵亡：兔身趴平，灰色信封飘起
    s += at(196, 326, 90, 0.9,
      ell(0, -40, 54, 52, day ? 'paper' : 'silver', { sw: 2.4, op: 0.8 }) +
      circle(0, -92, 34, day ? 'paper' : 'silver', { sw: 2.4, op: 0.8 }) +
      at(-20, -108, -38, 0.9, P('M0 0C-14 -12 -16 -64 0 -92C16 -64 14 -12 0 0Z', day ? 'paper' : 'silver', { sw: 2.2, op: 0.8 })) +
      at(14, -110, -20, 0.9, P('M0 0C-14 -12 -16 -64 0 -92C16 -64 14 -12 0 0Z', day ? 'paper' : 'silver', { sw: 2.2, op: 0.8 })) +
      eyeLine(k, -12, -96, 6) + eyeLine(k, 12, -96, 6))
    s += at(296, 180, 18, 1.05, ghostLetter(0, 0, 0, 1)) + L('M250 236C270 214 282 200 292 190', day ? 'gray' : 'white', 1.8, { dash: '4 5', op: 0.45 })
    s += L('M70 300C58 284 78 270 66 254M58 300C46 284 64 270 54 256', day ? 'ink' : 'white', 2, { op: 0.35 })
    s += dust(k, 138, 302, 0.42) + snow(334, 316, 9, day ? 'lilac' : 'sky') + spark(76, 286, 4, 'sky') + spark(344, 252, 3.4, 'white')
  }

  if (chg) { s += spark(102, 148, 4, 'white') + spark(310, 150, 4, 'sky') }
  if (atk) {
    s += atkArc(k, 'M270 200Q322 224 334 278', 'sky') + atkArc(k, 'M264 228Q306 250 312 290', 'lilac')
    s += rays(332, 282, 12, 34, 8, 'sky', 2.4, { op: 0.9 }) + star4(332, 282, 11, 'white', 0, { sw: 1.6 })
    s += snow(360, 246, 8, day ? 'lilac' : 'sky')
    s += L('M86 242L50 236M94 268L60 272', 'white', 2.2, { op: 0.4 })
  }
  if (hit) s += hitStar(k, 198, 214, 'sky') + snow(122, 136, 8, 'sky') + spark(304, 300, 3.4, 'white')
  if (!dead && !hit) s += spark(326, 178, 3.4, 'sky') + spark(74, 292, 3, 'white')
  return s
}

/* ============================== 07 引文蛛 ============================== */
export function drawCitespider(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, book, arrow } = k
  const day = k.day
  const { glow, seg, shadow, thread } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-4, -6, -2], attack: [8, -4, 4], hit: [-10, 2, -6], death: [0, 0, 0] }[state]
  let s = shadow(200 + px * 0.5, 356, 92, 13)

  // 索引线腿：带箭头与页码小签
  const leg = (x0, y0, cx, cy, x1, y1, c, tag) => {
    const d = `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`
    return thread(d, c, 3) + arrow(x1, y1, x1 + (x1 - cx) * 0.18, y1 + (y1 - cy) * 0.18, c, 2.6, { op: 0.9 }) +
      at(x1 - 14, y1 - 4, 0, 1, P(rectD(-12, -8, 24, 16, 3), day ? 'paper' : 'charcoal', { sw: 1.6, op: day ? 1 : 0.7 }) + `<text x="0" y="4.5" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="700" fill="${day ? k.t.coral : k.col('goldL')}">${tag}</text>`)
  }

  if (!dead) {
    let b = ''
    const legs = [
      [-30, -92, -70, -150, -118, -144, 'coral', '12'],
      [-34, -80, -88, -100, -132, -84, 'gold', '24'],
      [-34, -64, -84, -52, -128, -26, 'coral', '36'],
      [-28, -52, -62, -12, -96, 12, 'gold', '48'],
    ]
    for (const [x0, y0, cx, cy, x1, y1, c, tag] of legs) b += leg(x0, y0, cx, cy, x1, y1, c, tag)
    for (const [x0, y0, cx, cy, x1, y1, c, tag] of legs) b += leg(-x0, y0, -cx, cy, -x1, y1, c, tag)
    // 腹部（书页）
    b += at(0, 0, 0, 1,
      P('M-46 -60C-46 -100 -24 -118 0 -118C24 -118 46 -100 46 -60C46 -28 30 -8 0 -4C-30 -8 -46 -28 -46 -60Z', day ? 'paper' : 'silver', { sw: 2.6, op: day ? 1 : 0.36 }) +
      L('M0 -114V-8', day ? 'ink' : 'white', 2, { op: 0.4 }) +
      L('M-36 -92H-8M-38 -78H-8M-36 -64H-8M-32 -50H-10M8 -92H36M8 -78H38M8 -64H36M10 -50H32', day ? 'ink' : 'white', 1.6, { op: 0.45 }) +
      circle(0, -114, 6, 'gold', { sw: 1.6, hatch: false }))
    // 头胸部
    b += circle(-2, -40, 30, day ? 'coral' : 'coral', { sw: 2.6, op: day ? 0.95 : 0.5 })
    b += circle(-2, -40, 13, day ? 'coralL' : 'coralL', { sw: 2, op: day ? 0.9 : 0.4, hatch: false })
    // 多眼
    if (hit) b += eyeX(k, -14, -34, 5) + eyeX(k, 6, -34, 5)
    else {
      for (const [ex, ey, er] of [[-16, -38, 4.4], [4, -38, 4.4], [-22, -28, 3.2], [10, -28, 3.2]]) b += circle(ex, ey, er, day ? 'charcoal' : 'goldL', { sw: 1.2, hatch: false })
    }
    // 螯肢
    b += seg('M-12 -14L-22 4M6 -14L16 4', 'silver', 5)
    // 吐丝（攻击时向右射出带方向的索引线）
    if (atk) {
      b += thread('M16 -44C90 -70 156 -58 208 -20', 'coral', 3.6) + arrow(208, -20, 230, -6, 'coral', 3.4, { op: 0.95 }) +
        at(228, -4, -6, 1, P('M0 -14L12 0L0 14L-4 0Z', day ? 'coral' : 'coralL', { sw: 2, op: day ? 1 : 0.7 }))
    } else if (chg) {
      b += thread('M16 -44C60 -70 100 -74 130 -56', 'gold', 3) + at(132, -56, 0, 1, circle(0, 0, 9, 'gold', { sw: 2, hatch: false }))
      b += thread('M-22 -50C-70 -70 -110 -66 -140 -40', 'goldL', 2.6) + at(-142, -40, 0, 1, circle(0, 0, 8, 'goldL', { sw: 2, hatch: false }))
      b += halo(0, -54, 100, 'gold', 0.5) + ellRing(0, -54, 72, 70, 0, 'goldL', 2.2, { dash: '6 6', op: 0.9 })
    } else {
      b += thread('M16 -44C48 -56 76 -50 98 -30', 'goldL', 2.4)
      b += thread('M-22 -52C-58 -70 -92 -68 -120 -48', day ? 'coral' : 'coralL', 2.2, { op: 0.7 })
    }
    s += at(200 + px, 288 + py, pr, 0.98, b)
  } else {
    // 阵亡：书页腹裂开，腿蜷曲散落，索引线垂地
    s += at(198, 330, 0, 0.9,
      P('M-46 -60C-46 -100 -24 -118 0 -118C24 -118 46 -100 46 -60C46 -28 30 -8 0 -4C-30 -8 -46 -28 -46 -60Z', 'paper', { sw: 2.4, op: 0.75 }) +
      L('M-30 -90L-6 -64M-6 -90L-30 -64M6 -90L30 -64M30 -90L6 -64', day ? 'gray' : 'gray', 2.2, { dash: '4 4', op: 0.7 }) +
      circle(0, -56, 22, 'coral', { sw: 2.4, op: 0.65 }) + eyeLine(k, -10, -56, 5, 'gray') + eyeLine(k, 8, -56, 5, 'gray'))
    for (const [ax, ay, bx, by, cx, cy] of [[96, 300, 70, 330, 40, 342], [122, 326, 148, 344, 176, 350], [300, 318, 330, 336, 356, 340], [280, 344, 252, 352, 226, 354]]) {
      s += L(`M${ax} ${ay}Q${bx} ${by} ${cx} ${cy}`, day ? 'gray' : 'gray', 2.6, { dash: '5 4', op: 0.65 })
    }
    s += at(108, 316, 16, 0.8, book(0, 0, 22, 28, 0, 'coral', { sw: 2 })) + at(300, 330, -14, 0.8, P(rectD(-12, -9, 24, 18, 3), 'paper', { sw: 1.8, op: 0.8 }))
    s += dust(k, 152, 306, 0.42) + spark(76, 286, 4, 'goldL') + spark(342, 284, 3.4, 'white')
  }

  if (chg) { s += spark(100, 156, 4, 'goldL') + spark(306, 160, 4, 'white') }
  if (atk) {
    s += rays(352, 190, 12, 36, 8, 'coralL', 2.6, { op: 0.9 }) + star4(352, 190, 12, 'white', 0, { sw: 1.7 })
    s += L('M94 240L58 234M102 266L68 270', 'white', 2.2, { op: 0.4 })
  }
  if (hit) s += hitStar(k, 198, 244, 'goldL') + spark(116, 176, 4, 'white') + spark(304, 296, 3.4, 'goldL')
  if (!dead && !hit) s += spark(324, 166, 3.4, 'goldL') + spark(78, 288, 3, 'white')
  return s
}

/* ============================== 07 孤页鸢 ============================== */
export function drawPagekite(k, style, state) {
  const { P, L, at, circle, ell, ellRing, ring, star4, spark, rays, halo, cloud, rectD, G, page, ribbon } = k
  const day = k.day
  const { glow, seg, shadow, thread } = actorHelpers(k)
  const dead = state === 'death', hit = state === 'hit', atk = state === 'attack', chg = state === 'charge'
  const [px, py, pr] = { idle: [0, 0, 0], charge: [-5, -12, -3], attack: [14, 2, 8], hit: [-12, 6, -10], death: [0, 0, 0] }[state]
  let s = shadow(200 + px * 0.6, 352, 66, 10)

  // 纸鸢本体：菱形纸页 + 十字骨架 + 折角 + 线行
  const kite = () => {
    let b = ''
    b += P('M0 -92L66 -16L0 68L-66 -16Z', day ? 'paper' : 'paper', { sw: 2.6, op: day ? 1 : 0.86 })
    b += P('M0 -92L66 -16L0 68L-66 -16Z', day ? 'sky' : 'sky', { sw: 0, noInk: true, noStroke: true, hatch: false, op: day ? 0.22 : 0.14 })
    // 折角
    b += P('M0 68L0 30L-40 10Z', day ? 'sky' : 'blueL', { sw: 2, op: day ? 0.9 : 0.5 })
    // 十字骨架
    b += L('M0 -92V68M-66 -16H66', day ? 'ink' : 'goldL', 2.6, { op: 0.75 })
    b += circle(0, -16, 5, 'coral', { sw: 1.6, hatch: false })
    // 文字线
    b += L('M-30 -30H-8M8 -30H36M-36 -18H-10M10 -18H40M-30 -6H-8M10 -6H34M-22 6H-6', day ? 'ink' : 'ink', 1.8, { op: 0.5 })
    // 下折边卷起的页角
    b += P('M0 30L0 68L40 44Z', day ? 'paper' : 'paper', { sw: 2, op: day ? 1 : 0.8 })
    return b
  }

  if (!dead) {
    let b = ''
    // 飘带尾（两条）
    const t1 = chg ? 'M0 68C-10 96 -30 106 -44 128' : atk ? 'M0 68C22 92 44 104 70 118' : 'M0 68C-8 94 -24 112 -40 122'
    const t2 = chg ? 'M8 68C18 96 36 108 54 124' : atk ? 'M10 68C34 86 56 96 84 104' : 'M8 68C20 94 34 104 46 122'
    b += ribbon(t1, day ? 'coral' : 'coral', 3) + ribbon(t2, day ? 'gold' : 'goldL', 2.8)
    b += at(chg ? -44 : atk ? 70 : -40, chg ? 128 : atk ? 118 : 122, 0, 1, P('M-8 -5L8 0L-8 5Z', 'gold', { sw: 1.4 }))
    // 纸页鸢
    b += at(0, 0, 0, 1, kite())
    // 鸢尾蝴蝶结
    b += at(0, 68, 0, 1, P('M0 0C-14 -12 -26 -6 -24 6C-14 10 -4 6 0 0ZM0 0C14 -12 26 -6 24 6C14 10 4 6 0 0Z', day ? 'coral' : 'coralL', { sw: 2, op: day ? 0.95 : 0.6 }) + circle(0, 0, 4, 'gold', { sw: 1.4, hatch: false }))
    if (chg) { b += halo(0, -16, 100, 'gold', 0.5) + ellRing(0, -16, 86, 86, 0, 'goldL', 2.2, { dash: '6 6', op: 0.9 }) }
    s += at(198 + px, 214 + py, pr, 0.98, b)
  } else {
    // 阵亡：纸页撕成两半、骨架折断
    s += at(140, 250, -28, 0.86, P('M0 -92L66 -16L10 34Z', day ? 'paper' : 'paper', { sw: 2.4, op: 0.85 }) + L('M6 -80L44 -26', day ? 'ink' : 'goldL', 2.2, { op: 0.5 }) + L('M-2 -40H26M6 -26H30', day ? 'ink' : 'ink', 1.8, { op: 0.45 }))
    s += at(268, 284, 34, 0.82, P('M-10 34L-66 -16L0 30Z', day ? 'paper' : 'paper', { sw: 2.4, op: 0.85 }) + L('M-40 -8L-8 26', day ? 'ink' : 'goldL', 2.2, { op: 0.5 }) + L('M-26 -6H-6M-22 6H-4', day ? 'ink' : 'ink', 1.8, { op: 0.45 }))
    s += L('M188 320C230 340 286 344 330 330', day ? 'ink' : 'goldL', 2.4, { dash: '7 6', op: 0.6 })
    s += at(168, 342, 0, 0.86, P('M0 0C-14 -12 -26 -6 -24 6C-14 10 -4 6 0 0ZM0 0C14 -12 26 -6 24 6C14 10 4 6 0 0Z', 'coral', { sw: 2, op: 0.8 }))
    s += dust(k, 200, 292, 0.42) + spark(88, 282, 4, 'goldL') + spark(342, 250, 3.4, 'white') + star4(72, 226, 5, 'gold', 0, { op: 0.7 })
  }

  if (chg) { s += spark(104, 138, 4, 'goldL') + spark(300, 132, 4, 'white') + star4(84, 300, 5, 'goldL', 0, { sw: 1.4 }) }
  if (atk) {
    s += atkArc(k, 'M284 190Q344 214 360 272', 'coral') + atkArc(k, 'M280 218Q328 242 338 286', 'goldL')
    s += rays(358, 274, 12, 34, 8, 'goldL', 2.4, { op: 0.9 }) + star4(358, 274, 11, 'white', 0, { sw: 1.6 })
    s += at(300, 156, 26, 0.6, P('M0 -20L16 0L0 20L-16 0Z', day ? 'paper' : 'paper', { sw: 2, op: 0.85 }))
    s += L('M92 232L56 226M100 258L66 262', 'white', 2.2, { op: 0.4 })
  }
  if (hit) s += hitStar(k, 198, 212, 'coralL') + at(304, 176, 30, 0.62, P('M0 -20L16 0L0 20L-16 0Z', day ? 'sky' : 'sky', { sw: 1.8, op: 0.7 })) + spark(112, 162, 4, 'white')
  if (!dead && !hit) s += spark(322, 170, 3.4, 'goldL') + spark(74, 300, 3, 'white')
  return s
}

/* ============================== 导出表 ============================== */
export const MINIONS = [
  {
    id: 'luoying', region: '01', name: '左括萤', role: 'minion', title: '小怪 · 01 括号峡谷', element: 'java', school: 'java', seed: 411,
    anchors: { muzzle: [252, 268], hit: [202, 250] }, fn: drawLuoying,
    look: '炭色腹、薄荷荧光尾灯的萤火虫，背上一根弯钩吊着半圈形提灯——灯弧恰是一枚朝左的括号「(」，灯心一颗金珠。',
    mechanic: '隔回合给首领压上一层新壳；只要它还在场，首领的括号壳就多一层要拆。',
    states: {
      idle: '待机：悬停半空，半圈提灯垂在左前轻轻晃动，尾灯泛薄荷光。',
      charge: '蓄力：双翼展开、身体上浮，提灯外浮出金色虚线光环，灯心亮起。',
      attack: '攻击：提灯向前右方摆出，甩出一道薄荷弧光，灯下星芒落在出手点。',
      hit: '受击：虫身侧仰、双眼成叉，提灯向后甩，翅根震出白屑。',
      death: '阵亡：提灯落地只剩灰弧，虫身侧翻、尾灯熄灭，纸翼散落。',
    },
  },
  {
    id: 'youe', region: '01', name: '右括蛾', role: 'minion', title: '小怪 · 01 括号峡谷', element: 'java', school: 'java', seed: 412,
    anchors: { muzzle: [358, 282], hit: [200, 220] }, fn: drawYoue,
    look: '绒白分节的蛾身配两片大翼，收翅时两翼边缘合拢成一段朝右的圆环弧「)」；翼上各一枚纸底珊瑚眼斑，羽状金触角。',
    mechanic: '合翅时补齐圆环；首领每被拆掉一层壳，它就失去 1 点攻击。',
    states: {
      idle: '待机：双翼合拢如右括号弧，眼斑微亮，触角轻颤。',
      charge: '蓄力：双翼向两侧半张，翼面浮出淡紫虚线圆环，触角上挑。',
      attack: '攻击：振翅前扑，紫白弧光扫出，鳞粉与星芒飞散在右侧。',
      hit: '受击：合翅被震开、双眼成叉，翅缘抖落鳞片，身体侧仰。',
      death: '阵亡：双翼褪成灰蓝纸片飘落四角，蛾身横陈地面，只剩一点残星。',
    },
  },
  {
    id: 'sparrow', region: '03', name: '赤卒雀', role: 'minion', title: '小怪 · 03 红黑棋海', element: 'common', school: 'common', seed: 413,
    anchors: { muzzle: [364, 272], hit: [198, 200] }, fn: drawSparrow,
    look: '朱红鸟身配金色胸腹的棋卒雀：圆头是一枚赤色棋子，头顶三根冠羽顶金珠，喙为金锥；尾后一柄六骨折扇，扇骨珊瑚与深红相间。',
    mechanic: '被转到中央时折扇全开进入蓄力；移到哪一格，哪一格就成为当轮挡刀者。',
    states: {
      idle: '待机：折扇半收立在身后，单足轻点，冠羽微颤。',
      charge: '蓄力：折扇完全展开如扇面，冠羽扬起并绽出金光，脚下浮出虚线环。',
      attack: '攻击：扇尾收束前甩，珊瑚与金色弧光扫出，扇骨羽片飞射。',
      hit: '受击：雀身后仰、双眼成叉，折扇震歪，羽片飘落。',
      death: '阵亡：六根扇骨散落一地，雀身侧卧闭眼，金珠滚在两侧。',
    },
  },
  {
    id: 'turtle', region: '03', name: '玄车龟', role: 'minion', title: '小怪 · 03 红黑棋海', element: 'common', school: 'common', seed: 414,
    anchors: { muzzle: [72, 270], hit: [200, 280] }, fn: drawTurtle,
    look: '玄黑龟壳以金线勾出棋盘格纹的乌龟，短足如墨，长颈探向左侧；背上稳压一方石砚，砚池盛墨、斜插一支毛笔。',
    mechanic: '离开中央时给新挡刀者加一层护盾；蓄力时龟甲外浮出蓝色虚线护环。',
    states: {
      idle: '待机：四足着地缓行，石砚稳稳架在龟甲上，长颈平伸。',
      charge: '蓄力：长颈抬起，石砚倾侧、墨池旋转，龟甲外浮出蓝色虚线护环。',
      attack: '攻击：长颈猛探向左下，笔锋带出墨蓝弧光，墨点飞溅。',
      hit: '受击：龟身侧翻，石砚滑斜，头缩一半、眼睛成叉。',
      death: '阵亡：四脚朝天翻壳，石砚倒扣一旁，墨汁摊成一洼。',
    },
  },
  {
    id: 'heron', region: '04', name: '旧影鹭', role: 'minion', title: '小怪 · 04 版本盐湖', element: 'mysql', school: 'mysql', seed: 415,
    anchors: { muzzle: [240, 246], hit: [198, 200] }, fn: drawHeron,
    look: '蓝灰羽的瘦长鹭鸟，单足立于湖面线间，长颈曲起、金喙下垂，头顶一撮珊瑚冠羽；湖面下倒映着一只虚线「旧影」，随它动作复写。',
    mechanic: '在湖面复写上一次攻击；蓄力时倒影轮廓加深，出手落点与上一次相同。',
    states: {
      idle: '待机：单足静立，湖面线环脚下，水下旧影以虚线倒垂。',
      charge: '蓄力：长颈伸直上探，冠羽亮起，倒影外的水纹收紧成圈。',
      attack: '攻击：长颈下探左前，金喙带出蓝白弧光，水面溅起水珠。',
      hit: '受击：全身侧仰、眼睛成叉，颈羽与羽片飘落，倒影散去。',
      death: '阵亡：鹭身倒伏，长喙触地，羽片散于水面，只余一圈残纹。',
    },
  },
  {
    id: 'cursorfish', region: '04', name: '游标鱼', role: 'minion', title: '小怪 · 04 版本盐湖', element: 'mysql', school: 'mysql', seed: 416,
    anchors: { muzzle: [326, 240], hit: [192, 214] }, fn: drawCursorfish,
    look: '天蓝半透明的游标鱼：尾鳍折成一支朝左的鼠标游标箭头，背鳍与腹鳍珊瑚色；嘴前总衔着一枚写着「v2」的金色版本页签。',
    mechanic: '存活时把首领的记录快照提前一轮触发；杀死它，回放就晚一轮。',
    states: {
      idle: '待机：横游半空，嘴衔「v2」页签微晃，尾鳍如游标静悬。',
      charge: '蓄力：页签浮起发亮，鱼身周围泛起金色虚线环。',
      attack: '攻击：张口把页签平射向右侧，牵出金蓝虚线尾迹与弧光。',
      hit: '受击：鱼身翻转、眼睛成叉，背鳍收拢，页签歪到一側。',
      death: '阵亡：鱼腹翻白横漂，页签脱落在右下角，泡沫与残星留场。',
    },
  },
  {
    id: 'prebell', region: '05', name: '前置铃', role: 'minion', title: '小怪 · 05 注解钟楼', element: 'spring', school: 'spring', seed: 417,
    anchors: { muzzle: [296, 220], hit: [196, 234] }, fn: drawPrebell,
    look: '一株薄荷茎叶托起的黄铜小花铃：两圈金瓣环绕珊瑚花心，胸前挂着一面小盾徽——开战时先撑盾再摇铃。',
    mechanic: '敌方攻击前先给队友加盾；蓄力时盾徽升起放大，提示「前置」。',
    states: {
      idle: '待机：茎叶轻摇，花铃低垂，小盾徽贴在茎前。',
      charge: '蓄力：盾徽升到花心上方并放大泛光，花瓣外圈浮出金虚线。',
      attack: '攻击：花铃前倾、盾徽前砸，金色弧光与星芒落在右下。',
      hit: '受击：花茎弯折、花瓣合拢，左侧一片花瓣裂开，露水溅起。',
      death: '阵亡：花瓣散落一地，只剩折茎与枯叶，花心滚到右侧。',
    },
  },
  {
    id: 'postbell', region: '05', name: '后置铃', role: 'minion', title: '小怪 · 05 注解钟楼', element: 'spring', school: 'spring', seed: 418,
    anchors: { muzzle: [316, 312], hit: [198, 250] }, fn: drawPostbell,
    look: '一只倒扣的淡紫杯形铃：杯口朝下、杯底朝上宛如铃纽，碟子倒扣作铃肩，杯耳是一道弯弧，杯口冒着薄荷色热气，碟上浮一颗珊瑚爱心。',
    mechanic: '敌方攻击结束后才给队友治疗；蓄力时杯口爱心亮起、热气成环。',
    states: {
      idle: '待机：杯铃倒扣静立，热气轻袅，爱心停在杯耳旁。',
      charge: '蓄力：杯身上浮微倾，大爱心悬在碟顶，淡紫虚线环自上而下收束。',
      attack: '攻击：杯铃向前倾倒，珊瑚弧光泼出，爱心随星芒飘落右下。',
      hit: '受击：杯身被震出裂纹，身体侧仰，杯耳甩动，蒸汽散开。',
      death: '阵亡：杯壁裂成两半倒向两侧，碟子滚到右下，水汽与残光散尽。',
    },
  },
  {
    id: 'renewmink', region: '06', name: '续期貂', role: 'minion', title: '小怪 · 06 过期雪原', element: 'redis', school: 'redis', seed: 419,
    anchors: { muzzle: [358, 276], hit: [196, 208] }, fn: drawRenewmink,
    look: '雾紫色长身小貂，白腹、金项圈，长尾末端弯成一只双色沙漏（天蓝玻璃、金色上下盖）；前爪环抱着待续期的信封。',
    mechanic: '给最早到期的敌方增益续上一轮；蓄力时头顶浮出金色「+1」圆标与沙漏光环。',
    states: {
      idle: '待机：小貂伏身环抱信封，沙漏尾斜举在右后。',
      charge: '蓄力：沙漏尾竖起并泛出金虚线环，头顶浮出「+1」圆标。',
      attack: '攻击：貂身前探、沙漏尾甩出紫金弧光，信封被顶向右侧。',
      hit: '受击：貂身侧仰、眼睛成叉，沙漏尾歪倒，金项圈震响。',
      death: '阵亡：小貂仰卧在地，沙漏尾停在一旁，信封散落两张。',
    },
  },
  {
    id: 'lazyhare', region: '06', name: '惰删雪兔', role: 'minion', title: '小怪 · 06 过期雪原', element: 'redis', school: 'redis', seed: 420,
    anchors: { muzzle: [332, 282], hit: [198, 214] }, fn: drawLazyhare,
    look: '雪白团子似的雪兔，粉耳内、红鼻头、腮点粉晕，前爪抱着一封灰色虚线剪影信——过期却还没被清走的实体，信封上画着小叉。',
    mechanic: '把过期信封留成灰色剪影；点击检查即清走，不再触发原效果。',
    states: {
      idle: '待机：雪兔团坐抱着灰信，长耳微垂，偶尔抖一下。',
      charge: '蓄力：双耳竖起，怀里灰信微微放大，周围飘起雪花与蓝色虚线环。',
      attack: '攻击：前爪一推，把灰信剪影抛向右侧，带出蓝紫弧光与雪点。',
      hit: '受击：雪兔侧仰、眼睛成叉，双耳向后压，灰信险险滑出。',
      death: '阵亡：雪兔趴平闭眼，灰信剪影脱手飘向右上，雪花散落。',
    },
  },
  {
    id: 'citespider', region: '07', name: '引文蛛', role: 'minion', title: '小怪 · 07 装订尽头', element: 'common', school: 'common', seed: 421,
    anchors: { muzzle: [352, 190], hit: [198, 244] }, fn: drawCitespider,
    look: '腹部是一册摊开书页的蜘蛛：八条腿是八根带箭头与页码小签的索引线，珊瑚色头胸部点着四只金睛，螯肢银灰。',
    mechanic: '吐出带方向的索引线，为其它单位建立前置依赖；攻击时线头带箭头钉出。',
    states: {
      idle: '待机：八足撑地，索引线轻垂，一条金线搭在右前。',
      charge: '蓄力：左右吐出的索引线绷直、末端浮起金环，书页腹外泛出虚线环。',
      attack: '攻击：向右上方射出珊瑚索引线，线头箭头与箭头星芒钉在出手点。',
      hit: '受击：书页腹被震歪、多眼成叉，四条腿向内蜷缩。',
      death: '阵亡：书页腹裂成交叉虚线，足肢散落垂地，页码小签跌落两侧。',
    },
  },
  {
    id: 'pagekite', region: '07', name: '孤页鸢', role: 'minion', title: '小怪 · 07 装订尽头', element: 'common', school: 'common', seed: 422,
    anchors: { muzzle: [358, 274], hit: [198, 212] }, fn: drawPagekite,
    look: '一张折起页角的空白纸页扎成菱形纸鸢：十字竹骨、珊瑚结、尾后两条珊瑚与金色飘带，纸面上留着几行淡墨线。',
    mechanic: '没有前置条件的自由纸页；击破后替玩家解除一条依赖，让首领更早露出书心。',
    states: {
      idle: '待机：纸鸢悬于半空，尾带向后飘垂，纸页轻摆。',
      charge: '蓄力：风筝上提，尾带拉直，纸鸢外浮出金色虚线环。',
      attack: '攻击：纸鸢前扑俯冲，尾带甩出，珊瑚金弧光与星芒扫向右下。',
      hit: '受击：纸鸢被撞歪、飘带打卷，一角撕出小纸片。',
      death: '阵亡：纸页沿对角线撕成两半，一半落左一半落右，线绳垂地。',
    },
  },
]
