// Spring 系 · 翡翠织界（72–81）
export const SPRING = {
  beandef(k) {
    const { halo, leaf, gear, P, L, spark } = k
    let s = halo(180, 114, 118, 'mint', 0.62)
    s += leaf(132, 172, -48, 1.5, 'mint') + leaf(228, 172, 48, 1.5, 'mintL')
    s += gear(180, 116, 28, 10, 'gold', 8)
    s += P('M172 56C116 72 106 154 170 180C138 142 138 96 172 56Z', 'mint', { sw: 2.4 })
    s += P('M188 56C244 72 254 154 190 180C222 142 222 96 188 56Z', 'mintD', { sw: 2.4 })
    s += L('M180 58Q174 44 182 32', 'brown', 3.4) + leaf(182, 34, -32, 0.82, 'leaf')
    s += spark(106, 74, 4, 'gold') + spark(258, 128, 4, 'gold') + spark(86, 140, 3, 'mintD') + spark(268, 64, 3, 'white')
    return s
  },

  inject(k) {
    const { halo, heart, circle, ring, ellRing, L, arrow, hand, star4, spark, P } = k
    let s = halo(188, 114, 124, 'mint', 0.62) + halo(176, 66, 62, 'gold', 0.6)
    // 机械心脏（中心开槽）
    s += heart(188, 130, 1.68, -2, 'mintL', {})
    s += circle(188, 126, 16, 'charcoal', { sw: 2.2, op: 0.85 }) + ring(188, 126, 16, 'gold', 2.4) + ellRing(188, 126, 25, 25, 0, 'mint', 1.6, { dash: '4 5', op: 0.7 })
    s += circle(124, 110, 4, 'gold', { sw: 1.6, hatch: false }) + circle(252, 110, 4, 'gold', { sw: 1.6, hatch: false }) + circle(188, 178, 4, 'gold', { sw: 1.6, hatch: false })
    // 光球
    s += circle(176, 66, 14, 'goldL', { sw: 2.2 }) + circle(171, 61, 4.6, 'white', { sw: 1.2, hatch: false })
    s += ellRing(176, 66, 25, 10, -18, 'gold', 1.8, { dash: '4 5', op: 0.8 })
    s += star4(200, 50, 6, 'gold', 10)
    // 双手
    s += hand(120, 72, 0.92, 10, 'peach', 'mint', 1)
    s += hand(232, 70, 0.92, -8, 'peach', 'mint', -1)
    // 光球入槽轨迹
    s += arrow(177, 86, 187, 104, 'gold', 2.4, { dash: '4 4' })
    s += L('M156 118Q170 130 172 146','mint',1.6,{op:.5}) + spark(142, 148, 4, 'mint') + spark(236, 150, 4, 'gold') + spark(88, 116, 3, 'white')
    return s
  },

  singleton(k) {
    const { halo, tree, leaf, circle, L, ellRing, spark, star4 } = k
    let s = halo(178, 96, 116, 'gold', 0.66) + halo(178, 150, 90, 'mint', 0.4)
    s += tree(178, 198, 1.1, 'brown', 'leaf')
    s += circle(178, 52, 14, 'gold', { sw: 2.3 }) + circle(173, 48, 4.6, 'goldL', { sw: 1.4, hatch: false })
    s += L('M178 38Q184 28 194 26', 'brown', 2.8) + leaf(194, 27, 48, 0.62, 'mintD')
    s += ellRing(178, 52, 34, 12, -18, 'gold', 2, { dash: '4 5', op: 0.8 })
    s += star4(146, 34, 6, 'gold', 10) + spark(124, 58, 4, 'gold') + spark(242, 52, 4, 'gold') + spark(84, 118, 3, 'white')
    return s
  },

  prototype(k) {
    const { halo, G, P, L, dot, sprout, arrow, star4, spark } = k
    let s = halo(180, 114, 122, 'mint', 0.6)
    s += P('M124 190Q180 162 236 190Q208 200 180 200Q152 200 124 190Z', 'kraft', { sw: 2.3 })
    s += dot(156, 190, 2, 'brown', 0.6) + dot(184, 186, 1.8, 'brown', 0.55) + dot(208, 190, 2, 'brown', 0.6)
    s += L('M180 38V196', 'gold', 2, { dash: '6 6', op: 0.8 })
    s += G('translate(148 178) scale(1.7 1.7)', sprout(0, 0, 1, 'mint', 'mintL'))
    s += G('translate(212 178) scale(-1.7 1.7)', sprout(0, 0, 1, 'mintL', 'leaf'))
    s += star4(142, 86, 6, 'gold', 8) + star4(218, 86, 6, 'gold', -8)
    s += arrow(160, 100, 198, 100, 'gold', 2, { dash: '4 4' })
    s += arrow(200, 118, 162, 118, 'coralL', 2, { dash: '4 4' })
    s += spark(84, 90, 4, 'gold') + spark(280, 132, 4, 'mint') + spark(110, 160, 3, 'white')
    return s
  },

  conditional(k) {
    const { halo, scale, shield, sword, spark, star4 } = k
    let s = halo(180, 108, 124, 'gold', 0.55) + halo(118, 88, 56, 'blue', 0.5) + halo(244, 80, 50, 'coral', 0.45)
    s += scale(180, 118, 1.15, 'gold')
    s += shield(118, 86, 0.95, -6, 'blue', 'white')
    s += sword(242, 74, 0.92, 10, 'silver', 'gold')
    s += star4(180, 52, 6, 'gold', 0) + spark(86, 66, 4, 'blue') + spark(280, 58, 4, 'coral') + spark(180, 190, 3, 'white')
    return s
  },

  proxy(k) {
    const { halo, L, P, circle, dot, shield, star4, spark, tape } = k
    let s = halo(180, 110, 118, 'mint', 0.6)
    s += L('M180 38V60M140 46H220', 'brown', 3)
    s += L('M180 60L160 76M180 60L200 76M180 60V74', 'ink', 1.3, { dash: '3 4', op: 0.55 })
    // 半透明残影
    s += k.at(162, 114, -4, 1, P('M-18 10H18L26 50H-26Z', 'sky', { op: k.day ? 0.22 : 0.14, dash: '5 4', sw: 1.8 }) + circle(0, -14, 16, 'sky', { op: k.day ? 0.25 : 0.16, dash: '5 4', sw: 1.8 }))
    s += k.at(198, 114, 4, 1, P('M-18 10H18L26 50H-26Z', 'mint', { op: k.day ? 0.22 : 0.14, dash: '5 4', sw: 1.8 }) + circle(0, -14, 16, 'mint', { op: k.day ? 0.25 : 0.16, dash: '5 4', sw: 1.8 }))
    // 守护人偶
    s += L('M162 106L146 132L136 140M198 106L214 132L224 140', 'mint', 5.5)
    s += circle(134, 142, 6, 'mintL', { sw: 2.2 }) + circle(226, 142, 6, 'mintL', { sw: 2.2 })
    s += P('M158 102H202L212 156H148Z', 'mint', { sw: 2.4, op: k.day ? 0.72 : 0.38 })
    s += L('M166 116H194L198 148H162Z', 'white', 1.6, { op: 0.55, dash: '3 4' })
    s += circle(180, 82, 17, 'mintL', { sw: 2.4, op: k.day ? 0.86 : 0.42 })
    s += dot(174, 80, 2.2, 'ink', 0.7) + dot(186, 80, 2.2, 'ink', 0.7) + L('M175 88Q180 92 185 88', 'ink', 1.6, { op: 0.7 })
    s += shield(180, 128, 0.52, 0, 'gold', 'white')
    s += star4(180, 60, 6, 'gold', 0) + spark(110, 76, 5, 'gold') + spark(252, 152, 4, 'white') + spark(262, 82, 3, 'mint')
    return s
  },

  propagate(k) {
    const { halo, tree, planet, L, spark, star4, circle } = k
    let s = halo(180, 118, 132, 'mint', 0.56) + halo(252, 162, 58, 'blue', 0.45) + halo(286, 110, 46, 'gold', 0.45)
    s += tree(140, 186, 0.86, 'brown', 'mint', { blobs: [[-34, -86, 20], [28, -88, 22], [0, -108, 22], [-12, -72, 16], [16, -72, 16], [46, -72, 12], [-50, -72, 12]] })
    s += L('M142 186C176 192 202 184 232 168', 'gold', 3.6) + L('M146 182C180 156 224 138 274 114', 'gold', 3.2) + L('M146 176C170 150 196 112 224 72', 'gold', 3)
    s += L('M142 186C176 192 202 184 232 168', 'white', 1.2, { op: 0.6 }) + L('M146 182C180 156 224 138 274 114', 'white', 1.2, { op: 0.55 })
    s += planet(254, 164, 20, 'blueL', { band: true, rot: -10, op: k.day ? 1 : 0.55 })
    s += planet(286, 108, 12, 'gold', { rot: -14, op: k.day ? 1 : 0.6 })
    s += circle(238, 64, 11, 'mintL', { sw: 2.2, op: k.day ? 1 : 0.5 })
    s += star4(238, 64, 6, 'gold', 0)
    s += spark(172, 170, 4, 'gold') + spark(212, 140, 4, 'gold') + spark(190, 108, 3, 'white') + spark(304, 142, 3, 'mint')
    return s
  },

  pointcut(k) {
    const { halo, ribbon, leaf, star4, ring, spark, dot } = k
    let s = halo(180, 116, 122, 'mint', 0.58)
    const v1 = 'M64 190C112 156 148 132 180 116C214 100 250 82 298 44'
    const v2 = 'M72 46C114 76 150 98 180 116C212 136 246 156 298 188'
    s += ribbon(v1, 'mint', 4.4) + ribbon(v2, 'mintD', 4.4)
    s += leaf(98, 170, -72, 0.82, 'mint') + leaf(132, 146, 28, 0.82, 'mintL') + leaf(240, 96, 64, 0.82, 'mint') + leaf(280, 64, -30, 0.76, 'leaf')
    s += leaf(104, 62, 74, 0.82, 'mintL') + leaf(142, 92, -24, 0.82, 'mint') + leaf(236, 146, 122, 0.82, 'mintD') + leaf(278, 174, -58, 0.76, 'leaf')
    s += ribbon('M42 36L322 196', 'gold', 3.2)
    s += ring(180, 116, 42, 'mint', 1.4, { dash: '2 7', op: 0.6 })
    s += star4(180, 116, 21, 'goldL', 0) + spark(180, 116, 9, 'white')
    s += ring(180, 116, 30, 'coral', 2.2, { dash: '5 5', op: 0.85 })
    s += dot(130, 134, 3, 'gold', 0.9) + dot(248, 92, 3, 'gold', 0.9) + spark(72, 96, 4, 'mint') + spark(288, 134, 4, 'gold')
    return s
  },

  refresh(k) {
    const { halo, P, L, ell, leaf, circle, spark, star4, ribbon, arrow } = k
    let s = halo(182, 114, 120, 'mint', 0.58)
    s += P('M136 142H228L216 190H148Z', 'coralL', { sw: 2.4 })
    s += P('M130 130H234V146H130Z', 'coral', { sw: 2.4 })
    s += ell(182, 194, 54, 8, 'brown', { sw: 2.2 })
    s += L('M182 132L176 144L186 152L176 164L184 174L178 190', 'ink', 2.6, { op: 0.85 })
    s += P('M238 180L258 170L266 184L246 194Z', 'coralL', { sw: 2.2 }) + L('M246 184L256 178', 'ink', 1.2, { op: 0.4 })
    s += L('M178 132C176 112 186 96 190 76', 'mintD', 4.2)
    s += leaf(178, 118, -48, 1.0, 'mint') + leaf(186, 102, 44, 1.05, 'mintL') + leaf(188, 86, -36, 0.86, 'mint') + leaf(190, 76, 6, 0.8, 'leaf')
    s += circle(191, 68, 4.8, 'gold', { sw: 1.6, hatch: false }) + spark(194, 58, 4, 'gold')
    s += L('M138 90A48 48 0 0 1 212 70', 'gold', 2.4, { dash: '5 5', op: 0.85 }) + arrow(212, 70, 218, 66, 'gold', 2.2)
    s += L('M226 150A48 48 0 0 1 152 172', 'gold', 2.4, { dash: '5 5', op: 0.7 })
    s += star4(112, 108, 6, 'gold', 8) + spark(258, 106, 4, 'mint') + spark(72, 74, 3, 'white')
    return s
  },

  worldtree(k, t, style) {
    const { day, halo, ring, tree, gear, circle, leaf, page, tape, L, spark, star4, dot, ell } = k
    let s = halo(190, 108, 148, 'mint', 0.9) + halo(190, 98, 104, 'gold', 0.42)
    // 机械星球
    s += gear(190, 214, 68, 18, 'gold', 4, { hole: 0.86, hub: false, op: day ? 1 : 0.45 })
    s += circle(190, 214, 57, 'blueD', { sw: 2.6, op: day ? 0.95 : 0.5 })
    s += L('M140 190Q190 176 240 190M150 204Q190 194 230 204', 'ink', 1.6, { op: 0.45 })
    s += circle(152, 196, 4, 'gold', { sw: 1.6, hatch: false }) + circle(228, 194, 4, 'gold', { sw: 1.6, hatch: false }) + circle(190, 182, 3.4, 'gold', { sw: 1.5, hatch: false })
    s += gear(164, 200, 10, 7, 'goldL', 0) + gear(214, 200, 9, 7, 'goldL', 10)
    // 世界树
    s += tree(190, 162, 1.0, 'brown', 'mint', { fruit: [[-30, -98, 6], [18, -114, 6], [42, -88, 5], [-8, -80, 5], [0, -132, 6]], blobs: [[-44, -92, 25], [38, -94, 27], [0, -120, 29], [-18, -82, 19], [22, -82, 20], [62, -80, 16], [-64, -78, 16], [-8, -134, 16], [24, -128, 16]] })
    s += star4(190, 114, 6, 'gold', 0)
    // 漂浮叶片
    s += leaf(96, 112, -40, 0.8, 'mint') + leaf(288, 128, 40, 0.8, 'mintL') + leaf(72, 168, -60, 0.7, 'leaf')
    s += spark(116, 56, 4, 'gold') + spark(272, 64, 4, 'gold') + spark(86, 86, 3, 'white') + spark(310, 96, 3, 'mint')
    if (day) {
      // 植物观察笔记：标本卡、手写日期线、刚发芽的机械种子
      s += page(82, 152, 46, 58, -8, 'paper', { lines: false })
      s += leaf(80, 174, -14, 0.68, 'mint') + leaf(88, 166, 46, 0.5, 'mintL')
      s += tape(82, 124, 26, 8, -10, 'mintL') + L('M68 140H94M68 178H90', 'ink', 1.2, { op: 0.45 })
      s += page(296, 150, 42, 54, 8, 'paper', { lines: false })
      s += gear(296, 154, 11, 8, 'gold', 10) + L('M296 164V176', 'mintD', 2.4) + leaf(296, 174, -40, 0.42, 'leaf') + leaf(296, 174, 40, 0.42, 'mintL')
      s += tape(296, 124, 24, 8, 8, 'goldL') + L('M280 172H310', 'ink', 1.2, { op: 0.45 })
      s += L('M108 132Q146 114 170 96', 'ink', 1.3, { dash: '4 4', op: 0.45 }) + dot(172, 94, 2.6, 'coral', 0.85)
    } else {
      s += ring(190, 100, 98, 'mintL', 1.4, { dash: '3 8', op: 0.5 }) + ring(190, 104, 80, 'gold', 1.2, { dash: '1 6', op: 0.45 })
      s += star4(104, 60, 5, 'mintL', 10) + star4(286, 56, 5, 'gold', -10)
    }
    return s
  },
}
