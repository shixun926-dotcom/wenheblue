// MySQL 系 · 深蓝档案（62–71）
export const MYSQL = {
  primarykey(k) {
    const { halo, star4, spark, note, ellRing, key, circle } = k
    let s = halo(180, 114, 132, 'gold', 0.72) + halo(78, 92, 80, 'blue', 0.5)
    s += note(96, 140, 74, 56, -8, 'blue', { lines: 3, op: k.day ? 0.32 : 0.2, hatch: false })
    s += ellRing(180, 118, 124, 48, -18, 'blueL', 2, { dash: '6 7', op: 0.75 })
    s += ellRing(180, 118, 100, 34, -18, 'blue', 1.6, { dash: '3 6', op: 0.45 })
    s += key(176, 120, 3.25, -24, 'gold')
    s += star4(126, 74, 8, 'gold', 12) + spark(232, 84, 5, 'gold') + spark(268, 152, 4, 'white') + spark(70, 60, 4, 'blue')
    s += circle(110, 178, 3, 'gold', { sw: 1.5, hatch: false })
    return s
  },

  foreignkey(k) {
    const { halo, planet, chainQ, spark, star4 } = k
    let s = halo(110, 108, 94, 'blue', 0.72) + halo(252, 132, 88, 'blue', 0.52)
    s += planet(106, 104, 31, 'blue', { ring: true, ringC: 'gold', band: true, rx: 50, ry: 13, rot: -16 })
    s += planet(254, 134, 23, 'blueL', { ring: true, ringC: 'coralL', rx: 38, ry: 10, rot: -12 })
    s += chainQ(136, 114, 190, 172, 232, 130, 6, 'gold')
    s += spark(186, 152, 5, 'gold') + spark(74, 62, 4, 'gold') + spark(300, 94, 3, 'blue') + star4(300, 166, 5, 'blueL', 10)
    return s
  },

  temptable(k) {
    const { halo, note, tape, cube, spark } = k
    let s = halo(180, 112, 122, 'blue', 0.55)
    s += note(196, 126, 128, 104, 5, 'blueL', { op: k.day ? 0.28 : 0.18, dash: '6 5', lines: 3 })
    s += note(172, 108, 128, 104, -5, 'sky', { op: k.day ? 0.92 : 0.42, lines: 3 })
    s += tape(172, 54, 46, 13, -7, 'goldL')
    s += cube(142, 142, 9, 0, 'blue') + cube(166, 146, 8, 0, 'blueL') + cube(190, 142, 7, 0, 'blue')
    s += spark(234, 160, 4, 'blue') + spark(114, 84, 4, 'gold') + spark(252, 76, 3, 'white')
    return s
  },

  clusterindex(k) {
    const { halo, L, cube, crystal, spark } = k
    let s = halo(180, 120, 132, 'blue', 0.6)
    s += L('M180 178L132 146M180 178L228 146', 'gold', 3)
    s += L('M132 146L98 114M132 146L158 114M228 146L206 114M228 146L262 114', 'blue', 2.6)
    s += L('M94 114H266', 'blueL', 1.6, { dash: '4 5', op: 0.7 })
    s += cube(180, 176, 15, 0, 'gold') + cube(132, 146, 12, 0, 'blue') + cube(228, 146, 12, 0, 'blue')
    s += cube(98, 114, 9, 0, 'blueL') + cube(158, 114, 9, 0, 'blueL') + cube(206, 114, 9, 0, 'blueL') + cube(262, 114, 9, 0, 'blueL')
    s += crystal(98, 90, 12, 18, 0, 'blueL') + crystal(158, 88, 12, 20, 0, 'gold') + crystal(206, 90, 12, 18, 0, 'blueL') + crystal(262, 88, 12, 20, 0, 'gold')
    s += spark(76, 152, 4, 'blue') + spark(284, 146, 4, 'gold') + spark(180, 74, 4, 'white')
    return s
  },

  dataclean(k) {
    const { halo, ribbon, star4, funnel, dot, spark } = k
    let s = halo(180, 112, 122, 'blue', 0.55)
    s += ribbon('M180 26V70', 'blueL', 8, { op: 0.75 })
    s += star4(146, 42, 8, 'gray', 8) + star4(166, 30, 5, 'gold', 0) + star4(196, 32, 7, 'coral', 12) + star4(214, 44, 5, 'gray', 0)
    s += spark(152, 52, 4, 'gold') + spark(210, 56, 3, 'coral')
    s += funnel(180, 96, 120, 52, 0, 'sky')
    s += dot(120, 78, 2.2, 'gray', 0.8) + dot(238, 82, 2, 'coral', 0.75) + dot(144, 104, 1.8, 'gray', 0.7)
    s += ribbon('M180 122V180', 'blueL', 5, { op: 0.8 })
    s += star4(152, 152, 8, 'blueL', 6) + star4(182, 166, 9, 'gold', 0) + star4(208, 154, 7, 'blueL', -8) + star4(170, 192, 5, 'gold', 0) + star4(196, 190, 5, 'blueL', 0)
    s += spark(92, 120, 4, 'blue') + spark(268, 114, 4, 'gold')
    return s
  },

  rowlock(k) {
    const { halo, P, rectD, book, lock, chain, ellRing, spark } = k
    let s = halo(190, 114, 112, 'gold', 0.58)
    s += P(rectD(54, 166, 252, 11, 4), 'brown', { sw: 2.3 })
    s += P(rectD(54, 166, 252, 4, 2), 'kraft', { sw: 1.6, hatch: false, op: 0.8 })
    const books = [[86, 138, 26, 58, -4, 'blueD'], [118, 134, 28, 66, 2, 'blue'], [152, 136, 28, 62, -2, 'gold'], [188, 132, 30, 70, 0, 'blueL'], [224, 138, 26, 58, 3, 'sky'], [254, 140, 26, 56, -3, 'blue']]
    for (const b of books) s += book(...b)
    s += ellRing(190, 134, 31, 43, 0, 'gold', 2.2, { dash: '5 5' })
    s += chain(172, 152, 206, 152, 4, 'gold')
    s += lock(190, 124, 1.25, 0, 'gold')
    s += spark(76, 86, 4, 'gold') + spark(286, 100, 4, 'coral') + spark(224, 74, 3, 'white')
    return s
  },

  migrate(k) {
    const { halo, L, arrow, cube, shuttle, rect, spark, gear } = k
    let s = halo(190, 108, 126, 'blue', 0.55) + halo(280, 138, 64, 'gold', 0.45)
    s += arrow(48, 188, 152, 104, 'gold', 2.4, { dash: '6 6', op: 0.85 })
    s += L('M200 92Q246 84 282 126', 'gold', 2.4, { dash: '6 6', op: 0.85 })
    s += cube(92, 150, 10, 0, 'blue') + cube(114, 134, 9, 0, 'blueL') + cube(136, 120, 8, 0, 'blue')
    s += shuttle(180, 104, 1.25, -20, 'blue', 'gold', 'goldL')
    s += cube(202, 82, 9, 0, 'goldL')
    s += rect(250, 138, 66, 14, 4, 'blueD')
    s += L('M258 138V124M284 138L296 124', 'blueD', 2.2)
    s += cube(272, 124, 10, 0, 'blue') + gear(304, 148, 8, 7, 'gold', 10)
    s += spark(64, 92, 4, 'white') + spark(230, 152, 3, 'gold') + spark(238, 70, 3, 'blue')
    return s
  },

  optimizer(k) {
    const { halo, L, circle, star4, magnifier, spark } = k
    let s = halo(196, 106, 112, 'blue', 0.5)
    s += L('M60 180C88 156 92 132 118 118C136 108 144 92 152 78M118 118C112 102 100 92 92 80M60 180C96 176 128 158 168 148', 'blue', 3)
    s += L('M168 148C196 140 214 122 236 108M168 148C202 158 228 164 262 150', 'blue', 2.4)
    s += star4(152, 78, 7, 'gold', 0) + star4(92, 80, 6, 'blueL', 0) + star4(236, 108, 7, 'gold', 0) + star4(262, 150, 6, 'blueL', 0)
    s += circle(118, 118, 4, 'gold', { sw: 1.5, hatch: false }) + circle(168, 148, 4.5, 'gold', { sw: 1.5, hatch: false }) + circle(60, 180, 5, 'coral', { sw: 1.6, hatch: false })
    s += magnifier(206, 104, 1.55, -28, 'gold', 'sky')
    s += spark(78, 108, 4, 'gold') + spark(286, 110, 3, 'white')
    return s
  },

  shard(k) {
    const { halo, P, ell, L, cube, crystal, spark } = k
    let s = halo(180, 104, 132, 'blue', 0.6)
    // 原始数据库
    s += P('M140 44V74C140 86 220 86 220 74V44Z', 'blue', { sw: 2.4, op: k.day ? 1 : 0.4 })
    s += ell(180, 44, 40, 12, 'blueL', { sw: 2.2 })
    s += L('M140 56Q180 66 220 56M140 68Q180 78 220 68', 'ink', 1.5, { op: 0.45 })
    // 裂缝
    s += L('M166 78L152 96L158 104M180 84V104L172 112M196 78L210 96L204 104', 'coral', 2.6)
    // 四个岛屿
    const isl = [[86, 152, 'blue', 'blueL'], [148, 166, 'blueL', 'blue'], [212, 162, 'blue', 'goldL'], [276, 146, 'gold', 'blueL']]
    for (const [x, y, f1, f2] of isl) {
      s += P(`M${x - 30} ${y + 6}C${x - 26} ${y - 8} ${x - 12} ${y - 10} ${x} ${y - 8}C${x + 14} ${y - 10} ${x + 28} ${y - 6} ${x + 32} ${y + 6}L${x + 20} ${y + 22}H${x - 18}Z`, f1, { sw: 2.2 })
      s += cube(x - 6, y - 14, 8, 0, f2) + crystal(x + 12, y - 12, 8, 14, 8, f2)
      s += L(`M${x - 18} ${y + 12}H${x + 18}`, 'white', 1.4, { op: 0.45 })
      s += L(`M180 86Q${(180 + x) / 2} ${y - 34} ${x} ${y - 22}`, 'gold', 1.8, { dash: '4 5', op: 0.7 })
    }
    // 海面
    s += L('M36 196Q56 190 76 196T116 196T156 196T196 196T236 196T276 196T316 196', 'blueL', 2, { op: 0.55 })
    s += spark(118, 118, 4, 'gold') + spark(246, 114, 3, 'white') + spark(58, 110, 3, 'blue')
    return s
  },

  rebuild(k, t, style) {
    const { day, halo, P, L, book, cube, gear, at, rect, star4, rays, arrow, spark, tape, circle, ellRing } = k
    let s = halo(180, 112, 142, 'blue', 0.85) + halo(266, 82, 90, 'gold', 0.55)
    if (day) {
      // 翻开的立体书
      s += P('M34 174L104 158L104 186L34 200Z', 'blueL', { sw: 2.3 }) + P('M104 158L174 174L174 198L104 186Z', 'paper', { sw: 2.3 })
      s += L('M104 158V186', 'ink', 2.2) + L('M46 178L96 168M46 186L96 176M114 170L164 180M114 178L164 188', 'ink', 1.3, { op: 0.4 })
      for (let i = 0; i < 4; i++) s += P(`M52 ${172 - i * 9}H128V${178 - i * 9}H52Z`, 'paper', { sw: 1.6, op: 0.85 })
      s += tape(104, 196, 42, 11, -4, 'blueL')
    } else {
      s += book(72, 150, 24, 60, -4, 'blueD') + book(96, 154, 24, 54, 2, 'blue') + book(120, 156, 22, 50, -2, 'blueL') + book(90, 122, 26, 48, 3, 'gold')
      s += ellRing(96, 150, 54, 62, -8, 'blueL', 1.6, { dash: '3 8', op: 0.55 })
    }
    // 数据流弧线
    s += arrow(124, 138, 236, 92, 'gold', 2.4, { dash: '6 6', op: 0.85 })
    s += L('M118 102Q190 30 260 88', 'blueL', 2, { dash: '3 7', op: 0.65 })
    // 飞行中的方块
    const cubes = [[142, 110, 10, 'blue'], [162, 96, 9, 'blueL'], [184, 86, 10, 'blue'], [204, 84, 9, 'goldL'], [224, 90, 8, 'blueL']]
    for (const [x, y, sz, c] of cubes) s += cube(x, y, sz, 0, c)
    // 底座齿轮
    s += gear(236, 134, 27, 10, 'gold', 8)
    // 巨炮炮身（由方块与书页拼成）
    s += at(262, 104, -36, 1,
      rect(-32, -17, 66, 34, 9, 'blue', { sw: 2.4, op: day ? 0.95 : 0.45 }) +
      L('M-22 -17V17M-8 -17V17M6 -17V17M20 -17V17', 'ink', 2, { op: 0.42 }) +
      P(`M-32 -17H-18V17H-32Z`, 'goldL', { sw: 2 }) +
      rect(14, -10, 16, 20, 3, 'blueL', { sw: 1.9, op: day ? 0.9 : 0.5 }))
    // 炮口
    s += at(296, 78, -36, 1, circle(0, 0, 16, 'gold', { sw: 2.4 }) + circle(0, 0, 9, 'charcoal', { sw: 2, op: 0.92 }))
    // 炮口星屑
    s += rays(306, 64, 16, 40, 9, 'gold', 2.6, { op: 0.9 })
    s += star4(312, 52, 12, 'goldL', 10) + star4(330, 84, 6, 'gold', 0) + spark(286, 42, 4, 'white')
    s += spark(58, 90, 4, 'blue') + spark(196, 150, 3, 'gold') + star4(80, 66, 6, 'blueL', 12)
    return s
  },
}

function ellRingLocal(k, x, y, rx, ry, rot, c, sw) {
  return k.ellRing(x, y, rx, ry, rot, c, sw, { dash: '3 8', op: 0.55 })
}
