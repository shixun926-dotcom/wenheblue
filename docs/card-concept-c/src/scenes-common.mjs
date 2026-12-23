// 星海通用 · 琥珀金（92–101）
export const COMMON = {
  stardust(k) {
    const { halo, star4, spark, P, rectD, L, circle, at } = k
    let s = halo(180, 118, 120, 'gold', 0.62)
    s += star4(108, 34, 11, 'gold', 12) + star4(134, 50, 6, 'goldL', 0) + star4(154, 38, 4, 'gold', 8) + star4(162, 58, 3.4, 'goldL', 0)
    s += L('M84 28C112 36 142 44 164 44C172 44 177 46 180 50', 'gold', 2.2, { dash: '4 5', op: 0.85 })
    s += L('M170 36Q178 42 180 50', 'goldL', 2, { op: 0.85 })
    s += star4(180, 30, 9, 'goldL', 8) + spark(180, 30, 5, 'white') + star4(176, 46, 4, 'gold', 0) + star4(186, 54, 3, 'goldL', 0)
    // 玻璃瓶
    const bottle = 'M-13 -42H13V-24C32 -16 38 12 30 32C24 48 12 52 0 52C-12 52 -24 48 -30 32C-38 12 -32 -16 -13 -24Z'
    s += at(180, 124, 0, 1.62,
      P(bottle, 'sky', { op: k.day ? 0.5 : 0.24, sw: 2.3 }) +
      P(rectD(-17, -50, 34, 11, 3), 'sky', { sw: 2.3, op: k.day ? 0.85 : 0.34 }) +
      L('M-9 -36V-14C-22 -6 -26 12 -20 28', 'white', 2.2, { op: 0.65 }) +
      circle(-8, 36, 4.6, 'gold', { sw: 1.4, hatch: false }) + circle(7, 38, 5, 'goldL', { sw: 1.4, hatch: false }) +
      circle(0, 27, 3.6, 'gold', { sw: 1.2, hatch: false }) + star4(-3, 22, 5, 'goldL', 0, { sw: 1.1 }) + star4(10, 26, 3.4, 'gold', 0, { sw: 1 }))
    // 小吊牌
    s += L('M212 72Q236 86 242 112', 'brown', 2) + at(246, 126, 10, 1, P(rectD(-12, -14, 24, 28, 2), 'paper', { sw: 1.8 }) + star4(0, 0, 6, 'gold', 0, { sw: 1.2 }))
    s += spark(100, 108, 4, 'gold') + spark(262, 82, 4, 'white') + spark(88, 152, 3, 'gold')
    return s
  },

  repair(k) {
    const { halo, L, heart, bandage, spark, star4 } = k
    let s = halo(180, 112, 124, 'coral', 0.58)
    s += L('M96 68Q80 110 96 154', 'gold', 2.2, { dash: '5 5', op: 0.75 }) + L('M264 68Q280 110 264 154', 'gold', 2.2, { dash: '5 5', op: 0.75 })
    s += heart(180, 118, 2.05, -4, 'coral', { gear: 15, gearC: 'gold' })
    s += bandage(150, 90, 62, 22, -30, 'peach')
    s += star4(240, 64, 6, 'gold', 10) + spark(96, 68, 4, 'gold') + spark(266, 156, 4, 'white') + spark(112, 156, 3, 'gold')
    return s
  },

  retreat(k) {
    const { halo, ribbon, shuttle, L, spark, star4 } = k
    let s = halo(210, 96, 116, 'gold', 0.45) + halo(140, 150, 92, 'blue', 0.42)
    s += ribbon('M30 190C90 186 122 152 152 124C168 108 182 104 196 104', 'mint', 3.8)
    s += ribbon('M36 198C96 194 128 160 158 132C174 118 188 112 200 112', 'coral', 4.2)
    s += ribbon('M42 206C102 202 134 168 164 140C180 126 194 120 206 118', 'gold', 4.2)
    s += shuttle(226, 90, 1.35, -44, 'blue', 'gold', 'goldL')
    s += L('M262 62L290 42M270 78L300 60M248 50L268 34', 'white', 2, { op: 0.6 })
    s += spark(82, 152, 4, 'coral') + spark(118, 106, 4, 'gold') + spark(288, 112, 4, 'mint') + star4(298, 44, 5, 'gold', 10)
    return s
  },

  supply(k) {
    const { halo, P, rectD, L, star4, spark } = k
    let s = halo(178, 96, 116, 'gold', 0.55) + halo(178, 152, 70, 'blue', 0.4)
    // 降落伞
    const dome = 'M104 94C108 52 140 34 178 34C216 34 248 52 252 94C242 86 232 86 222 94C212 86 198 86 190 94C182 86 170 86 160 94C150 86 136 86 126 94C116 86 110 86 104 94Z'
    s += P(dome, 'paper', { sw: 2.4, op: k.day ? 1 : 0.48 })
    s += L('M178 34C156 48 142 70 140 92', 'coral', 7, { op: 0.7 }) + L('M178 34C162 48 152 70 152 90', 'gold', 5, { op: 0.8 })
    s += L('M178 34C200 48 214 70 216 92', 'coral', 7, { op: 0.7 }) + L('M178 34C194 48 204 70 204 90', 'gold', 5, { op: 0.8 })
    s += L('M112 88L158 128M150 92L166 128M206 92L190 128M244 88L198 128', 'ink', 1.8, { op: 0.7 })
    // 补给箱
    s += P(rectD(150, 130, 58, 46, 4), 'kraft', { sw: 2.4 })
    s += L('M150 146H208M150 160H208M178 130V176', 'ink', 1.6, { op: 0.5 })
    s += P(rectD(166, 130, 5, 46, 1), 'coral', { sw: 1.2, hatch: false, op: 0.85 }) + P(rectD(190, 130, 5, 46, 1), 'coral', { sw: 1.2, hatch: false, op: 0.85 })
    s += star4(180, 152, 9, 'gold', 0, { sw: 1.8 })
    s += spark(92, 60, 4, 'gold') + spark(268, 96, 4, 'white') + star4(270, 162, 5, 'gold', 10) + spark(86, 152, 3, 'blueL')
    return s
  },

  slingshot(k) {
    const { halo, planet, ribbon, star4, rays, L, shuttle, spark } = k
    let s = halo(166, 128, 114, 'blue', 0.6) + halo(272, 68, 66, 'gold', 0.5)
    s += planet(164, 130, 42, 'blue', { band: true, rot: -8, ring: true, ringC: 'gold', rx: 66, ry: 16, op: k.day ? 1 : 0.55 })
    s += ribbon('M36 202C78 192 212 188 232 130C244 96 268 76 304 54', 'gold', 3.2, { dash: '7 5' })
    s += star4(226, 122, 12, 'goldL', 0) + rays(228, 118, 14, 30, 8, 'gold', 2, { op: 0.85 })
    s += L('M238 108l10 -4M240 124l10 4M230 102l4 -10', 'gold', 2.2, { op: 0.8 })
    s += shuttle(270, 72, 1.2, -42, 'blue', 'gold', 'goldL')
    s += spark(66, 190, 4, 'gold') + spark(304, 102, 3, 'white') + star4(294, 134, 5, 'blueL', 10)
    return s
  },

  meteors(k) {
    const { halo, meteor, L, star4, spark } = k
    let s = halo(196, 104, 132, 'gold', 0.6)
    s += L('M70 56L96 74M92 44L116 60M52 98L80 118M278 68L296 82M238 174L260 188M286 108L310 124M128 178L148 192', 'goldL', 2.2, { op: 0.65 })
    s += meteor(236, 114, 1.75, 34, 'gold') + meteor(166, 76, 1.1, 32, 'goldL') + meteor(124, 162, 1.25, 36, 'gold') + meteor(276, 176, 1.0, 34, 'goldL') + meteor(94, 66, 0.8, 34, 'gold')
    s += star4(304, 50, 6, 'gold', 10) + spark(62, 142, 4, 'goldL') + spark(196, 190, 3, 'white') + spark(308, 156, 3, 'gold')
    return s
  },

  overload(k) {
    const { halo, ring, gear, circle, star4, L, bolt, spark, P, rectD, at } = k
    let s = halo(180, 122, 134, 'coral', 0.65) + halo(180, 122, 86, 'gold', 0.6)
    s += ring(180, 122, 66, 'gold', 2.2, { dash: '14 10', op: 0.85 }) + ring(180, 122, 78, 'coral', 1.6, { dash: '4 9', op: 0.6 })
    s += gear(180, 122, 46, 12, 'gold', 6, { hole: 0.66, hub: false })
    s += circle(180, 122, 32, 'coral', { sw: 2.6, op: k.day ? 1 : 0.5 }) + circle(180, 122, 22, 'goldL', { sw: 2.2 })
    s += star4(180, 122, 14, 'white', 0, { sw: 1.6 }) + L('M180 92L174 110L186 118L176 132L184 146M154 110L170 118M208 110L192 118', 'coralD', 2.4, { op: 0.85 })
    s += bolt(110, 84, 0.92, -22, 'gold') + bolt(252, 104, 0.8, 26, 'goldL')
    s += L('M78 140Q70 152 78 164Q86 176 78 188M282 140Q290 152 282 164Q274 176 282 188', 'coral', 2.2, { op: 0.6 })
    s += at(94, 182, 0, 1, P(rectD(-30, -6, 60, 12, 4), 'paper', { sw: 1.8, op: 0.92 }) + P(rectD(-28, -4, 44, 8, 2), 'coral', { sw: 1, hatch: false }) + L('M18 -4V4', 'ink', 1.4))
    s += spark(132, 54, 4, 'gold') + spark(250, 168, 4, 'coral') + spark(300, 82, 3, 'white') + star4(62, 62, 5, 'gold', 10)
    return s
  },

  convert(k) {
    const { halo, arrow, cube, star4, P, L, leaf, circle, spark, at } = k
    let s = halo(120, 150, 82, 'blue', 0.55) + halo(266, 116, 86, 'mint', 0.55)
    s += cube(72, 166, 14, 0, 'blue') + cube(104, 150, 12, 0, 'blueL') + cube(132, 136, 10, 0, 'blue')
    s += arrow(150, 146, 212, 132, 'gold', 2.4, { dash: '5 5' })
    s += star4(168, 118, 11, 'goldL', 8) + star4(184, 106, 7, 'gold', 0) + spark(170, 116, 6, 'white')
    const sprite = (x, y, sc) => at(x, y, 0, sc,
      P('M0 10C-13 10 -17 -2 -12 -10C-8 -18 8 -18 12 -10C17 -2 13 10 0 10Z', 'mint', { sw: 2.1, op: k.day ? 0.95 : 0.45 }) +
      L('M0 -16Q2 -24 8 -26', 'brown', 2.4) + leaf(8, -26, 40, 0.42, 'leaf') + leaf(0, -16, -30, 0.38, 'mintL') +
      circle(-5, -3, 2, 'ink', { sw: 0.8, hatch: false, op: 0.85 }) + circle(5, -3, 2, 'ink', { sw: 0.8, hatch: false, op: 0.85 }) +
      L('M-3 3Q0 6 3 3', 'ink', 1.4, { op: 0.7 }) + L('M-10 8l-4 5M10 8l4 5', 'mintD', 2.2))
    s += sprite(236, 148, 1.15) + sprite(272, 128, 1.0) + sprite(300, 98, 0.86)
    s += spark(210, 82, 4, 'mintL') + spark(60, 108, 4, 'blueL') + star4(322, 146, 5, 'gold', 0)
    return s
  },

  resonance(k, t, style) {
    const { day, halo, ribbon, star4, circle, rays, spark, L, G } = k
    let s = halo(180, 112, 150, 'gold', 0.9) + halo(180, 112, 100, 'white', 0.3)
    const trails = [
      ['M54 62C86 58 128 82 146 100C160 112 168 114 176 112', 'coral', [54, 62, 12]],
      ['M252 34C238 62 214 84 196 96C186 104 178 108 174 108', 'blue', [252, 34, 11]],
      ['M320 150C288 154 252 140 226 124C208 112 194 108 186 110', 'mint', [320, 150, 12]],
      ['M110 194C118 166 142 142 164 126C172 120 176 116 178 114', 'lilac', [110, 194, 11]],
    ]
    for (const [d, c, [x, y, r]] of trails) {
      if (day) {
        // 四色彩铅反复描线
        s += G('translate(-2 3)', L(d, c, 2.2, { op: 0.5 })) + G('translate(3 2)', L(d, c, 2.0, { op: 0.45 }))
        s += ribbon(d, c, 4.4)
      } else {
        s += `<g opacity=".3"><path d="${d}" fill="none" stroke="${k.col(c)}" stroke-width="11" stroke-linecap="round"/></g>`
        s += ribbon(d, c, 3.8)
      }
      s += star4(x, y, r, c, x % 20, { sw: 1.9 })
    }
    // 中心太阳
    s += rays(180, 112, 26, 42, 12, 'gold', 2.4, { op: 0.9 })
    s += circle(180, 112, 22, 'gold', { sw: 2.6, op: day ? 1 : 0.55 }) + circle(180, 112, 14, 'goldL', { sw: 2 })
    s += star4(180, 112, 12, 'white', 0, { sw: 1.6 })
    s += spark(100, 110, 4, 'gold') + spark(236, 74, 4, 'white') + spark(284, 186, 3, 'coral')
    if (day) s += k.tape(120, 48, 34, 10, -18, 'coral') + k.tape(248, 186, 34, 10, 14, 'blueL')
    return s
  },

  dawn(k, t, style) {
    const { day, halo, rays, circle, cloud, ribbon, shuttle, star4, spark, L } = k
    let s = halo(240, 92, 124, 'gold', 0.9) + halo(120, 160, 96, 'blue', 0.35)
    // 初升太阳
    s += rays(240, 92, 36, 66, 16, 'gold', 3, { op: 0.9 })
    s += circle(240, 92, 30, 'gold', { sw: 2.6 }) + circle(240, 92, 21, 'goldL', { sw: 2.2 })
    // 远云
    s += cloud(68, 110, 0.82, 'paper', { op: day ? 0.85 : 0.3 }) + cloud(300, 116, 0.72, 'white', { op: day ? 0.85 : 0.3 })
    // 尾迹与战机
    s += ribbon('M44 200C84 190 100 160 116 132C128 112 142 104 152 100', 'coral', 4.2)
    s += ribbon('M52 206C92 196 108 166 124 138C136 118 148 112 158 108', 'gold', 3.6)
    s += shuttle(156, 110, 1.5, -40, 'coral', 'gold', 'goldL')
    // 云海
    s += cloud(112, 152, 1.0, 'white', { op: 0.95 }) + cloud(274, 148, 0.95, 'paper', { op: 0.95 })
    s += cloud(80, 184, 1.5, 'paper') + cloud(160, 202, 1.8, 'white') + cloud(258, 196, 1.6, 'paper') + cloud(318, 170, 1.1, 'white')
    s += L('M38 206Q88 196 138 206T238 206T332 202', 'gold', 2, { op: 0.5 })
    // 夜空余星
    s += star4(50, 46, 6, 'gold', 10) + spark(96, 34, 4, 'white') + spark(34, 86, 3, 'gold') + spark(182, 30, 3, 'goldL')
    if (day) s += L('M206 62Q222 52 238 56', 'ink', 1.2, { dash: '3 4', op: 0.35 })
    return s
  },
}
