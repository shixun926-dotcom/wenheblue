// 六张传说卡的「突破卡框」外溢层（viewBox -40 -40 480 664，与卡面 400×584 对齐）
import { makeKit, theme } from './kit.mjs'

const map = {
  vmawake: (k, style) => {
    const { ring, L, tape, gear, spark, star4 } = k
    if (style === 'day') {
      return ring(-6, 44, 46, 'ink', 1.6, { dash: '5 6', op: 0.5 }) + L('M-20 108Q200 -64 420 108', 'ink', 1.6, { dash: '6 7', op: 0.55 }) +
        tape(36, 16, 58, 15, -32, 'coral') + tape(366, 22, 56, 15, 28, 'coral') +
        gear(380, 42, 22, 9, 'goldL', 12) + gear(20, 86, 16, 8, 'coralL', -8) +
        spark(10, 8, 5, 'gold') + spark(392, 8, 4, 'coral') + L('M300 4l8 -14M316 8l4 -16', 'ink', 1.4, { op: 0.5 })
    }
    return gear(-6, 38, 40, 12, 'coral', 10, { op: 0.45 }) + gear(410, 46, 34, 10, 'gold', 0, { op: 0.5 }) +
      gear(-4, 100, 22, 9, 'gold', 14) + gear(408, 100, 18, 8, 'coralL', 8) +
      L('M-16 150Q-22 30 88 -12', 'coralL', 2.4, { dash: '7 8', op: 0.75 }) + L('M312 -14Q428 -4 430 120', 'gold', 2.4, { dash: '7 8', op: 0.75 }) +
      spark(-6, 46, 6, 'gold') + spark(404, 36, 5, 'white') + star4(392, 566, 7, 'coralL', 10)
  },

  rebuild: (k, style) => {
    const { page, P, tape, cube, L, spark, star4 } = k
    if (style === 'day') {
      return page(-6, 150, 46, 58, -12, 'paper', { lines: false }) + page(402, 430, 42, 54, 12, 'blueL', { lines: false }) +
        P('M342 10L384 34L348 52Z', 'blueL', { sw: 2.2 }) + P('M58 520L20 540L60 560Z', 'goldL', { sw: 2 }) +
        tape(24, 34, 50, 14, -34, 'blueL') + tape(372, 520, 50, 14, 26, 'goldL') +
        cube(392, 34, 16, 0, 'blueL') + cube(412, 62, 11, 0, 'goldL') + spark(24, 520, 4, 'gold')
    }
    return cube(394, 26, 17, 0, 'blue') + cube(414, 58, 12, 0, 'blueL') + cube(-8, 496, 13, 0, 'blue') + cube(414, 502, 10, 0, 'goldL') +
      L('M330 8Q396 -22 426 40', 'blueL', 2, { dash: '6 6', op: 0.8 }) + L('M16 520Q-20 560 20 610', 'blue', 2, { dash: '6 6', op: 0.7 }) +
      spark(384, 10, 5, 'gold') + spark(10, 520, 4, 'white') + star4(408, 470, 6, 'gold', 10)
  },

  worldtree: (k, style) => {
    const { L, leaf, tape, spark, circle, star4 } = k
    const day = style === 'day'
    const vL = 'M16 566C2 520 26 480 12 440C0 404 24 368 12 330C2 296 24 258 12 220C2 186 22 150 12 112C4 82 20 56 12 20'
    const vR = 'M384 566C398 520 374 480 388 440C400 404 376 368 388 330C398 296 376 258 388 220C398 186 378 150 388 112C396 82 380 56 388 20'
    let s = L(vL, 'brown', 4.4) + L(vL, 'mint', 2.2, { op: 0.85 }) + L(vR, 'brown', 4.4) + L(vR, 'mint', 2.2, { op: 0.85 })
    const lv = [[14, 522, -70, 0.9, 'mint'], [18, 478, -40, 0.8, 'mintL'], [6, 428, -64, 0.9, 'mint'], [16, 384, -36, 0.82, 'mintL'], [8, 334, -66, 0.9, 'leaf'], [18, 288, -40, 0.82, 'mint'], [8, 238, -64, 0.9, 'mintL'], [18, 192, -42, 0.82, 'mint'], [10, 144, -62, 0.86, 'leaf'], [18, 100, -38, 0.8, 'mintL'], [12, 58, -56, 0.8, 'mint']]
    for (const [x, y, rot, sc, c] of lv) {
      s += leaf(x, y, rot, sc, c)
      s += leaf(400 - x, y + 6, -rot, sc, c === 'leaf' ? 'mintL' : (c === 'mint' ? 'mintL' : 'mint'))
    }
    s += circle(8, 310, 5, 'gold', { sw: 1.6 }) + circle(394, 268, 5, 'gold', { sw: 1.6 }) + circle(10, 118, 4.4, 'gold', { sw: 1.6 }) + circle(392, 462, 4.4, 'gold', { sw: 1.6 })
    if (day) {
      s += tape(24, 80, 30, 10, -10, 'mintL') + tape(372, 134, 30, 10, 12, 'goldL') + spark(8, 560, 4, 'gold') + spark(392, 20, 4, 'gold')
    } else {
      s += spark(6, 500, 4, 'mintL') + spark(394, 420, 4, 'gold') + star4(392, 28, 5, 'mintL', 10) + star4(8, 168, 5, 'gold', -10)
    }
    return s
  },

  timefreeze: (k, style) => {
    const { iceCrystal, snow, L, ring, ellRing, spark, star4, circle } = k
    let s = iceCrystal(10, 26, 30, 56, -32, 'sky') + iceCrystal(392, 18, 32, 60, 28, 'blueL') + iceCrystal(8, 556, 30, 52, -24, 'lilacL') + iceCrystal(394, 546, 34, 58, 22, 'sky')
    s += snow(30, 300, 10, 'sky') + snow(374, 250, 11, 'blueL') + snow(368, 480, 8, 'lilacL') + snow(28, 196, 8, 'sky')
    if (style === 'day') {
      s += ring(402, 2, 46, 'silver', 2.4, { op: 0.95 }) + L('M330 -4Q200 -22 60 2', 'ink', 1.3, { dash: '5 6', op: 0.45 })
      for (let i = 0; i < 6; i++) s += ellRing(402, 96 + i * 26, 13, 7, 80, 'silver', 2.4, { op: 0.95 })
      s += circle(402, 252, 6, 'silver', { sw: 2 }) + spark(20, 8, 5, 'silver') + spark(388, 590, 4, 'sky')
    } else {
      s += L('M366 14L410 -18', 'gold', 8) + L('M366 14L410 -18', 'white', 2, { op: 0.6 }) + circle(366, 14, 7, 'gold', { sw: 2 })
      s += spark(26, 84, 5, 'white') + spark(380, 90, 5, 'sky') + star4(16, 468, 6, 'lilacL', 10)
    }
    return s
  },

  resonance: (k, style) => {
    const { ribbon, L, G, star4, tape, spark } = k
    const trails = [
      ['M-26 164Q-34 26 92 -18', 'coral', [-4, 44, 11]],
      ['M306 -18Q436 -6 434 128', 'blue', [414, 30, 11]],
      ['M438 426Q442 566 322 610', 'mint', [406, 574, 11]],
      ['M-34 432Q-26 572 82 612', 'lilac', [-4, 570, 11]],
    ]
    let s = ''
    for (const [d, c, [x, y, r]] of trails) {
      if (style === 'day') {
        s += G('translate(-2 3)', L(d, c, 2.2, { op: 0.5 })) + G('translate(3 2)', L(d, c, 2, { op: 0.45 })) + ribbon(d, c, 5)
      } else {
        s += `<g opacity=".3"><path d="${d}" fill="none" stroke="${k.col(c)}" stroke-width="12" stroke-linecap="round"/></g>` + ribbon(d, c, 4.2)
      }
      s += star4(x, y, r, c, 8, { sw: 2 })
    }
    if (style === 'day') s += tape(30, 24, 34, 10, -18, 'coral') + tape(366, 540, 34, 10, 14, 'blueL') + spark(398, 152, 5, 'gold')
    else s += spark(10, 120, 5, 'white') + spark(408, 470, 5, 'gold') + star4(388, 250, 6, 'mint', 10)
    return s
  },

  dawn: (k, style) => {
    const { rays, cloud, L, tape, star4, spark } = k
    if (style === 'day') {
      return rays(392, 10, 24, 60, 12, 'gold', 3.2, { op: 0.9 }) +
        cloud(58, 16, 0.7, 'paper', { op: 0.95 }) + cloud(398, 316, 0.72, 'paper', { op: 0.95 }) +
        tape(18, 558, 46, 13, 22, 'goldL') + tape(372, 22, 44, 12, -24, 'gold') +
        star4(388, 558, 8, 'gold', 0) + spark(34, 34, 5, 'gold') + spark(384, 388, 4, 'gold')
    }
    return L('M330 -8Q400 -40 444 14', 'gold', 3, { op: 0.85 }) + L('M350 -16Q410 -38 442 -2', 'goldL', 2.2, { op: 0.8 }) +
      cloud(46, 18, 0.72, 'paper', { op: 0.5 }) + cloud(400, 280, 0.68, 'paper', { op: 0.4 }) +
      star4(388, 26, 7, 'goldL', 10) + spark(30, 560, 5, 'gold') + spark(412, 560, 4, 'white') + star4(396, 420, 6, 'gold', 0)
  },
}

export function extraSvg(key, style) {
  const schoolOf = { vmawake: 'java', rebuild: 'mysql', worldtree: 'spring', timefreeze: 'redis', resonance: 'common', dawn: 'common' }[key]
  const cid = { vmawake: 61, rebuild: 71, worldtree: 81, timefreeze: 91, resonance: 100, dawn: 101 }[key]
  const t = theme(style, schoolOf, cid)
  const k = makeKit(t)
  const inner = map[key](k, style)
  const wrap = style === 'day' ? `<g filter="url(#${t.p}-rough)">${inner}</g>` : `<g>${inner}</g>`
  // 复用 art 的 defs 片段：把 day 滤镜/夜辉渐变写进来
  let defs = ''
  if (style === 'day') {
    defs = `<defs><filter id="${t.p}-rough" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".026" numOctaves="2" seed="${cid}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.1" xChannelSelector="R" yChannelSelector="G"/></filter><pattern id="${t.p}-hatch" width="5" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.7"/></pattern></defs>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 480 664" class="w3-extra-svg" data-key="${key}" data-style="${style}" aria-hidden="true" focusable="false">${defs}${wrap}</svg>`
}
