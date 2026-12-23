// Redis 系 · 紫电回响（82–91）
export const REDIS = {
  lazydelete(k) {
    const { halo, star4, ring, eraser, L, dot, spark } = k
    let s = halo(180, 110, 122, 'lilac', 0.62)
    s += star4(90, 62, 8, 'lilac', 10) + star4(118, 84, 6, 'lilacL', 0) + star4(76, 100, 7, 'lilac', -8) + star4(104, 124, 5, 'lilacL', 0) + star4(68, 146, 5, 'lilac', 8)
    // 被擦去的虚影
    s += ring(230, 136, 6, 'lilac', 1.6, { dash: '3 3', op: 0.7 }) + ring(250, 148, 4.5, 'lilacL', 1.4, { dash: '3 3', op: 0.55 }) + ring(266, 158, 3.4, 'lilac', 1.2, { dash: '2 3', op: 0.45 })
    s += eraser(190, 112, 98, 48, -24, 'pink', 'lilac')
    s += L('M118 144L94 154M128 154L110 164M108 132L88 140', 'lilacD', 2.2, { op: 0.6 })
    s += dot(148, 162, 2.4, 'lilac', 0.75) + dot(162, 172, 1.8, 'lilacD', 0.65) + dot(128, 168, 1.6, 'lilacL', 0.7)
    s += spark(258, 80, 4, 'gold') + spark(62, 80, 3, 'white') + spark(288, 178, 3, 'lilacL')
    return s
  },

  timeddelete(k) {
    const { halo, circle, L, clock, bolt, spark } = k
    let s = halo(180, 112, 126, 'lilac', 0.6)
    s += L('M112 82Q104 66 116 52M248 82Q256 66 244 52', 'gold', 2.2, { dash: '3 4', op: 0.8 })
    s += circle(144, 58, 10, 'lilacL', { sw: 2.2 }) + circle(216, 58, 10, 'lilacL', { sw: 2.2 })
    s += L('M138 50L128 40M222 50L232 40', 'lilac', 2.4)
    s += clock(180, 124, 50, -6, 'lilac', { crown: true, hands: [0, 55, null], beads: true, handC: 'ink', pinC: 'gold' })
    s += bolt(180, 98, 0.5, 2, 'gold') + bolt(206, 114, 0.4, 66, 'gold')
    s += L('M152 180L138 190M208 180L222 190', 'lilac', 4.4)
    s += spark(86, 130, 4, 'gold') + spark(274, 148, 4, 'lilacL') + spark(100, 86, 3, 'white')
    return s
  },

  pierce(k) {
    const { halo, P, L, star4, bolt, rect, spark } = k
    let s = halo(208, 112, 130, 'lilac', 0.6) + halo(88, 162, 58, 'gold', 0.48)
    // 三层玻璃
    const panes = [[186, 52, 184], [212, 58, 186], [238, 66, 178]]
    for (const [x, y0, y1] of panes) {
      s += P(`M${x - 14} ${y0}L${x + 22} ${y0 + 12}L${x + 14} ${y1}L${x - 22} ${y1 - 12}Z`, 'sky', { op: k.day ? 0.5 : 0.22, sw: 2.2 })
      s += L(`M${x - 4} ${y0 + 10}L${x - 8} ${y0 + 40}M${x + 8} ${y1 - 30}L${x + 6} ${y1 - 14}`, 'white', 2.2, { op: 0.75 })
    }
    // 击穿裂点
    s += star4(190, 90, 8, 'white', 0, { noStroke: true, op: 0.95 }) + star4(216, 120, 7, 'white', 0, { noStroke: true, op: 0.9 }) + star4(240, 148, 7, 'white', 0, { noStroke: true, op: 0.9 })
    // 碎玻璃
    s += P('M160 68L172 62L176 74L164 78Z', 'sky', { sw: 1.7, op: 0.7 }) + P('M260 92L270 86L276 98L266 102Z', 'sky', { sw: 1.7, op: 0.7 })
    s += P('M262 168L274 160L280 174L268 180Z', 'sky', { sw: 1.7, op: 0.7 }) + P('M146 128L156 120L160 134L150 138Z', 'blueL', { sw: 1.7, op: 0.7 })
    // 闪电主束
    s += bolt(204, 106, 1.72, 22, 'gold')
    // 三张已抽的牌（攻击 +8 条件）
    s += k.at(74, 162, -18, 1, rect(-11, -15, 22, 30, 3, 'lilacL', { sw: 2 }))
    s += k.at(92, 156, -6, 1, rect(-11, -15, 22, 30, 3, 'blueL', { sw: 2 }))
    s += k.at(110, 152, 8, 1, rect(-11, -15, 22, 30, 3, 'goldL', { sw: 2 }))
    s += spark(64, 84, 4, 'gold') + spark(296, 82, 3, 'white') + spark(156, 188, 3, 'lilac') + star4(304, 148, 5, 'gold', 10)
    return s
  },

  avalanche(k) {
    const { halo, P, L, crystal, spark, star4 } = k
    let s = halo(156, 116, 132, 'lilac', 0.66) + halo(252, 166, 84, 'gold', 0.4)
    // 山脉
    s += P('M52 194L110 74L164 194Z', 'lilacD', { sw: 2.4, op: k.day ? 1 : 0.36 })
    s += P('M98 104L110 74L126 106L116 100L108 110L102 102Z', 'white', { op: 0.9, sw: 1.6 })
    s += L('M110 78L124 108L112 120L132 144L120 154L142 182', 'ink', 2, { op: 0.5 })
    s += P('M126 194L182 94L238 194Z', 'lilac', { sw: 2.4, op: k.day ? 1 : 0.4 })
    s += P('M168 122L182 94L198 122L188 116L180 126L174 116Z', 'white', { op: 0.9, sw: 1.6 })
    s += L('M182 98L192 124L182 136L198 158L190 168L204 186', 'ink', 2, { op: 0.5 })
    s += L('M48 194H240', 'ink', 2.6, { op: 0.65 })
    // 崩塌的水晶
    s += crystal(216, 82, 26, 48, 28, 'lilacL') + crystal(252, 114, 30, 56, -24, 'lilac') + crystal(282, 156, 24, 42, 36, 'lilacL')
    s += crystal(196, 148, 18, 34, -40, 'sky') + crystal(118, 146, 16, 28, 32, 'lilacL')
    // 碎屑
    s += P('M234 54l10 -6 4 10 -9 5Z', 'white', { sw: 1.6, op: 0.85 }) + P('M268 88l8 -6 4 8 -7 5Z', 'white', { sw: 1.6, op: 0.75 }) + P('M144 116l8 -4 3 8 -7 4Z', 'white', { sw: 1.5, op: 0.7 })
    s += L('M198 58L186 42M228 68L222 48M262 94L268 72', 'white', 2.2, { op: 0.65 })
    s += spark(302, 58, 4, 'gold') + spark(62, 126, 4, 'lilacL') + star4(306, 196, 5, 'gold', 0)
    return s
  },

  bloom(k) {
    const { halo, honeycomb, ribbon, star4, L, spark } = k
    let s = halo(180, 112, 124, 'lilac', 0.55) + halo(228, 112, 76, 'gold', 0.45)
    s += honeycomb(228, 112, 4, 5, 13, 'lilac', -6, { every: 3, seed: 2, fillOn: 'gold', strokeOn: 'gold' })
    s += ribbon('M42 38L196 104', 'gold', 4)
    s += ribbon('M224 124L318 168', 'lilac', 4)
    s += star4(84, 60, 8, 'gold', 10) + star4(120, 76, 5, 'lilacL', 0) + star4(160, 94, 4, 'gold', 0)
    s += star4(270, 152, 8, 'gold', 0) + star4(292, 164, 6, 'lilacL', 0) + star4(306, 140, 5, 'goldL', 0)
    s += L('M220 106l8 8M228 106l-8 8M242 136l8 8M250 136l-8 8', 'coral', 2.2)
    s += L('M288 108l6 6M294 108l-6 6', 'coral', 2.2)
    s += spark(96, 158, 4, 'lilac') + spark(278, 62, 3, 'white') + spark(64, 96, 3, 'lilacL')
    return s
  },

  publish(k) {
    const { halo, L, ring, plane, envelope, star4, spark } = k
    let s = halo(160, 102, 112, 'lilac', 0.58) + halo(288, 74, 60, 'gold', 0.52)
    s += L('M36 186C44 140 80 152 92 118C100 96 116 84 134 92', 'lilac', 2.4, { dash: '6 6', op: 0.8 })
    s += envelope(64, 166, 0.95, -18, 'paper') + envelope(88, 134, 0.82, -10, 'lilacL')
    s += plane(150, 94, 1.55, -14, 'lilac')
    s += ring(288, 74, 27, 'gold', 2.4, { dash: '6 5', op: 0.9 }) + ring(288, 74, 18, 'lilac', 2, { op: 0.7 }) + ring(288, 74, 9, 'goldL', 2)
    s += L('M196 82Q240 60 262 68', 'gold', 1.8, { dash: '3 5', op: 0.8 })
    s += star4(288, 74, 6, 'gold', 0)
    s += spark(238, 122, 4, 'lilacL') + spark(64, 76, 3, 'white') + star4(306, 126, 5, 'gold', 0)
    return s
  },

  subscribe(k) {
    const { halo, radio, star4, spark, rays, L } = k
    let s = halo(150, 132, 110, 'lilac', 0.55) + halo(276, 68, 66, 'gold', 0.55)
    s += radio(146, 136, 1.55, -4, 'lilac')
    s += rays(278, 66, 22, 36, 10, 'gold', 2, { op: 0.8 })
    s += star4(278, 66, 15, 'gold', 0) + spark(278, 66, 7, 'white')
    s += L('M258 86Q234 98 214 106', 'gold', 2.4, { dash: '5 5', op: 0.85 }) + L('M254 66Q226 68 204 86', 'lilacL', 2.2, { dash: '4 5', op: 0.8 }) + L('M276 96Q256 114 232 120', 'lilacL', 2, { dash: '4 5', op: 0.65 })
    s += star4(112, 84, 6, 'gold', 10) + spark(212, 152, 4, 'lilacL') + spark(68, 110, 3, 'white')
    return s
  },

  skiplist(k) {
    const { halo, P, rectD, L, circle, arrow, star4, spark } = k
    let s = halo(180, 118, 126, 'lilac', 0.58)
    const lv = [[56, 304, 178, 'lilacD'], [78, 282, 148, 'lilac'], [112, 248, 118, 'lilacL'], [152, 218, 88, 'gold']]
    for (const [x0, x1, y, c] of lv) {
      s += P(rectD(x0, y - 4, x1 - x0, 8, 4), c, { sw: 2 })
      s += L(`M${x0 + 8} ${y}H${x1 - 8}`, 'white', 1.2, { op: 0.4 })
    }
    // 节点
    const nodes = [[70, 178, 'lilacL'], [110, 178, 'gold'], [150, 178, 'lilacL'], [190, 178, 'gold'], [230, 178, 'lilacL'], [270, 178, 'lilacL'], [294, 178, 'lilac'],
      [90, 148, 'lilacL'], [130, 148, 'lilacL'], [170, 148, 'gold'], [212, 148, 'lilacL'], [250, 148, 'lilacL'], [274, 148, 'lilac'],
      [122, 118, 'lilacL'], [160, 118, 'gold'], [200, 118, 'lilacL'], [236, 118, 'lilacL'], [160, 88, 'lilacL'], [188, 88, 'gold'], [212, 88, 'lilacL']]
    for (const [x, y, c] of nodes) s += circle(x, y, 3.6, c, { sw: 1.6, hatch: false })
    // 上升指针
    s += L('M110 174V152M160 144V122M188 114V92', 'gold', 2, { op: 0.9, dash: '3 3' })
    // 跳跃星路
    s += arrow(110, 172, 128, 150, 'gold', 2.2) + arrow(160, 142, 180, 122, 'gold', 2.2) + arrow(196, 112, 196, 94, 'gold', 2.2)
    s += star4(188, 70, 13, 'goldL', 8) + spark(188, 70, 5, 'white')
    s += spark(56, 104, 4, 'lilacL') + spark(304, 116, 3, 'white') + star4(46, 152, 5, 'lilac', 10)
    return s
  },

  evict(k) {
    const { halo, sun, ellRing, L, planet, star4, spark, coralL } = k
    let s = halo(176, 116, 122, 'lilac', 0.58) + halo(282, 82, 62, 'gold', 0.45)
    s += sun(170, 118, 16, 'gold', { n: 10, ray: 1.5, rsw: 2 })
    s += ellRing(170, 118, 50, 18, -12, 'lilacL', 1.8, { op: 0.8 }) + ellRing(170, 118, 84, 28, -12, 'lilac', 2, { dash: '6 6', op: 0.75 }) + ellRing(170, 118, 118, 38, -12, 'lilacD', 1.6, { dash: '3 7', op: 0.55 })
    s += planet(224, 142, 10, 'lilacL', { rot: -10, op: k.day ? 1 : 0.55 })
    s += L('M246 98Q258 88 268 82M254 106Q264 96 274 90', 'gold', 3, { op: 0.75 })
    s += planet(284, 74, 19, 'blue', { band: true, rot: -10 })
    s += L('M234 86l8 10M244 82l8 10', 'coral', 2.6)
    s += star4(304, 56, 6, 'gold', 10) + spark(96, 152, 4, 'gold') + spark(68, 84, 3, 'white') + star4(306, 140, 5, 'gold', 0)
    return s
  },

  timefreeze(k, t, style) {
    const { day, halo, ring, clock, chainQ, iceCrystal, snow, L, spark, star4, circle, star4D } = k
    let s = halo(180, 116, 144, 'lilac', 0.85) + halo(180, 116, 102, 'gold', 0.4)
    s += ring(180, 116, 86, 'sky', 1.8, { dash: '8 6', op: 0.75 }) + ring(180, 116, 98, 'lilacL', 1.4, { dash: '2 9', op: 0.6 })
    // 怀表链
    s += chainQ(168, 48, 112, 52, 64, 154, 8, day ? 'silver' : 'gold')
    // 怀表
    s += clock(180, 116, 52, -10, day ? 'silver' : 'gold', { crown: true, hands: [358, 357, 0], handC: 'ink', secondC: 'coral', dial: 'paper' })
    // 冰晶
    s += iceCrystal(92, 164, 30, 64, -28, 'sky') + iceCrystal(122, 52, 26, 54, -34, 'sky') + iceCrystal(252, 60, 28, 58, 30, 'blueL') + iceCrystal(272, 156, 32, 62, 22, 'sky') + iceCrystal(226, 190, 22, 42, 44, 'blueL')
    s += snow(74, 86, 8, 'sky') + snow(292, 112, 9, 'blueL') + snow(232, 210, 6, 'sky') + snow(130, 190, 5, 'lilacL')
    s += spark(138, 86, 4, 'white') + spark(234, 72, 4, 'white') + spark(152, 168, 4, 'lilacL') + star4(308, 64, 5, 'sky', 10)
    if (day) s += L('M76 60Q96 44 124 40', 'ink', 1.3, { dash: '4 4', op: 0.4 }) + circle(126, 38, 2.6, 'silver', { sw: 1.4, hatch: false })
    return s
  },
}
