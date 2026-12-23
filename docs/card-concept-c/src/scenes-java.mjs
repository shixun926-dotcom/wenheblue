// Java 系 · 赤焰星轨（52–61）
export const JAVA = {
  polymorph(k) {
    const { halo, star5, star4, spark, P, L, gear, circle, arrow, planet } = k
    let s = halo(180, 110, 128, 'coral', 0.7)
    s += L('M54 192Q180 154 306 192', 'coral', 2, { op: 0.35, dash: '3 7' })
    s += arrow(180, 84, 112, 130, 'coral', 2.6, { dash: '5 5' })
    s += arrow(180, 84, 180, 128, 'gold', 2.6, { dash: '5 5' })
    s += arrow(180, 84, 248, 130, 'blue', 2.6, { dash: '5 5' })
    s += star5(180, 60, 27, 'coral', -8)
    s += circle(180, 60, 9, 'coralL', { sw: 1.8 })
    s += spark(216, 42, 5, 'gold') + spark(140, 44, 4, 'gold')
    s += planet(104, 158, 21, 'coralL', { band: true, rot: -12 })
    s += P('M180 138L207 182H153Z', 'gold', { sw: 2.4 }) + L('M180 150V170', 'ink', 1.5, { op: 0.4 })
    s += gear(250, 158, 22, 8, 'blue', 8) + circle(250, 158, 8, 'blueL', { sw: 1.8 })
    s += spark(128, 184, 4, 'coral') + spark(228, 190, 4, 'gold') + spark(294, 132, 3, 'blue')
    return s
  },

  override(k) {
    const { halo, ribbon, star4, spark, feather } = k
    let s = halo(180, 100, 130, 'coral', 0.65)
    s += ribbon('M50 170Q148 68 312 120', 'gold', 4.6)
    s += ribbon('M64 130Q168 52 304 86', 'coral', 3.2)
    s += feather(132, 198, 2.1, 24, 'coral')
    s += feather(228, 198, 2.1, -24, 'coralD')
    s += star4(184, 86, 17, 'gold', 8) + spark(184, 86, 7, 'white')
    s += spark(88, 112, 4, 'gold') + spark(282, 146, 4, 'coral') + spark(60, 70, 3, 'gold')
    return s
  },

  gc(k) {
    const { halo, gear, blackhole, page, L, spark, cube } = k
    let s = halo(238, 118, 112, 'coral', 0.6)
    for (let i = 0; i < 4; i++) s += L(`M58 ${62 + i * 24}Q150 ${68 + i * 12} 210 ${118}`, 'coralD', 2.2, { dash: '4 7', op: 0.5 })
    s += gear(240, 118, 53, 12, 'coral', 10, { op: k.day ? 1 : 0.35 })
    s += blackhole(240, 118, 30, 'plum', { accent: 'gold' })
    s += page(92, 62, 28, 21, -18, 'paper', { lines: 1 })
    s += page(70, 104, 23, 18, 14, 'coralL', { lines: 1 })
    s += page(96, 144, 26, 20, 28, 'goldL', { lines: 1 })
    s += page(132, 90, 23, 18, -8, 'paper', { lines: 1 })
    s += page(126, 132, 21, 16, 18, 'coralL', { lines: 1 })
    s += cube(160, 112, 9, 14, 'blue')
    s += spark(176, 82, 4, 'gold') + spark(162, 154, 3, 'white')
    return s
  },

  reflect(k) {
    const { halo, ribbon, mirror, star4, spark } = k
    let s = halo(180, 112, 130, 'blue', 0.55)
    s += ribbon('M34 52L158 98', 'coral', 4)
    s += ribbon('M34 86L156 112', 'coral', 4)
    s += mirror(180, 114, 88, 130, -5, 'sky')
    s += ribbon('M202 108L326 70', 'gold', 4)
    s += ribbon('M204 120L326 162', 'blue', 3.6)
    s += star4(160, 100, 12, 'gold', 10) + spark(160, 100, 6, 'white')
    s += star4(204, 116, 13, 'gold', -6) + spark(204, 116, 6, 'white')
    s += spark(74, 68, 4, 'coral') + spark(298, 120, 4, 'blue')
    return s
  },

  enum(k) {
    const { halo, P, L, star5, spark, gear } = k
    let s = halo(180, 108, 130, 'coral', 0.65)
    // 3 rows x 4 lit stars, arranged on an orbit grid
    const rows = [[84, 4], [140, 5], [196, 4]]
    rows.forEach(([y, n], ri) => {
      for (let i = 0; i < n; i++) {
        const x = 180 + (i - (n - 1) / 2) * 40 + (ri === 1 ? 0 : (ri === 0 ? 10 : -10))
        const big = ri === 1 && (i === 1 || i === 3)
        s += `<circle cx="${x}" cy="${y}" r="${big ? 18 : 13}" fill="none" stroke="${k.col('coral')}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".55"/>`
        s += star5(x, y, big ? 15 : 11, i % 2 ? 'gold' : 'coral', -90 + i * 6)
        s += L(`M${x} ${y - (big ? 26 : 20)}V${y - (big ? 20 : 15)}M${x - (big ? 8 : 6)} ${y - (big ? 24 : 18)}L${x - (big ? 4 : 3)} ${y - (big ? 20 : 15)}M${x + (big ? 8 : 6)} ${y - (big ? 24 : 18)}L${x + (big ? 4 : 3)} ${y - (big ? 20 : 15)}`, 'gold', 1.8, { op: 0.85 })
      }
    })
    // row connectors
    s += L('M58 84H302M58 140H302M62 196H300', 'coral', 1.4, { op: 0.3, dash: '2 6' })
    s += spark(58, 60, 4, 'gold') + spark(306, 166, 4, 'coral') + gear(60, 160, 9, 7, 'gold', 10)
    return s
  },

  assert(k) {
    const { halo, planet, P, circle, L, star4, spark } = k
    let s = halo(182, 116, 122, 'coral', 0.62)
    s += planet(180, 120, 42, 'blue', { ring: true, ringC: 'gold', band: true, rot: -14, rx: 66, ry: 16 })
    s += P('M172 50H192L187 126H177Z', 'coral', { sw: 2.6 })
    s += circle(182, 146, 10, 'coral', { sw: 2.6 })
    s += L('M182 158L160 172L146 176M182 158L200 174L216 170M182 160V184', 'gold', 3.2)
    s += star4(146, 176, 7, 'gold') + star4(216, 170, 6, 'gold') + star4(182, 186, 7, 'gold')
    s += spark(118, 74, 4, 'gold') + spark(252, 86, 4, 'coral') + spark(244, 160, 3, 'white')
    return s
  },

  atomic(k) {
    const { halo, ring, ellRing, atom, spark } = k
    let s = halo(180, 116, 122, 'coral', 0.65)
    s += ring(180, 116, 72, 'gold', 1.6, { dash: '2 7', op: 0.75 }) + ring(180, 116, 60, 'coral', 1.4, { op: 0.4 })
    s += ellRing(180, 116, 88, 31, 22, 'gold', 1.6, { op: 0.55, dash: '6 6' })
    s += atom(180, 116, 1.5, 'coral', 'gold')
    s += spark(72, 58, 5, 'gold') + spark(292, 176, 4, 'coral') + spark(286, 62, 4, 'white')
    return s
  },

  interrupt(k) {
    const { halo, ribbon, star4, spark, circle, scissors, ellRing } = k
    let s = halo(180, 112, 130, 'gold', 0.55)
    s += ellRing(180, 112, 130, 64, -10, 'coral', 1.6, { dash: '3 8', op: 0.5 })
    s += ribbon('M24 126C64 100 92 152 130 128C150 116 160 108 174 104M196 112C222 122 250 96 292 122C306 130 318 132 334 126', 'gold', 3.6)
    s += star4(182, 107, 13, 'white', 0, { noStroke: true, op: 0.95 }) + spark(168, 96, 5, 'coral') + spark(196, 118, 5, 'coral')
    s += circle(62, 124, 3.6, 'coral', { sw: 1.6, hatch: false }) + circle(248, 108, 3.2, 'coral', { sw: 1.6, hatch: false }) + circle(300, 124, 3, 'gold', { sw: 1.5, hatch: false })
    s += scissors(206, 112, 1.4, 158, 'silver', 'coral')
    s += spark(78, 82, 3, 'gold') + spark(286, 158, 3, 'coral')
    return s
  },

  vthread(k) {
    const { halo, comet, shuttle, spark, L } = k
    let s = halo(180, 112, 136, 'coral', 0.6) + halo(258, 156, 86, 'gold', 0.45)
    s += L('M40 40L320 196M60 50L300 190M40 70L280 196', 'coral', 1.2, { op: 0.28, dash: '2 9' })
    const list = [[118, 58, 1.35, 4, 'gold'], [168, 88, 1.1, 2, 'coralL'], [214, 120, 1.2, 6, 'gold'], [252, 148, 1.0, 2, 'coralL'], [268, 78, 1.15, 8, 'gold']]
    for (const [x, y, sc, rot, c] of list) s += comet(x, y, sc, rot, c)
    const small = [[74, 96, 0.68, 4], [104, 128, 0.6, 0], [136, 160, 0.7, 2], [154, 68, 0.62, 0], [236, 58, 0.66, 4], [294, 118, 0.6, 2], [302, 170, 0.64, 0], [78, 162, 0.55, 0]]
    for (const [x, y, sc, rot] of small) s += comet(x, y, sc, rot, 'gold')
    s += shuttle(172, 116, 0.78, -16, 'coral', 'gold', 'coralL')
    s += spark(206, 74, 4, 'gold') + spark(126, 178, 3, 'white') + spark(300, 54, 3, 'gold')
    return s
  },

  vmawake(k, t, style) {
    const { day } = k
    const { halo, rays, gear, circle, eye, L, ring, tape, spark, arrow } = k
    let s = halo(180, 116, 152, 'gold', 0.95) + halo(180, 116, 112, 'coral', 0.7)
    s += rays(180, 116, 72, 106, 20, 'gold', 4, { lenAlt: true })
    s += rays(180, 116, 76, 96, 20, 'coral', 3, { start: 9, lenAlt: true })
    s += gear(180, 116, 68, 18, 'coralD', 0, { hole: 0.64, hub: false, op: day ? 1 : 0.4 })
    s += circle(180, 116, 53, 'gold', { sw: 2.6, op: day ? 1 : 0.55 })
    s += circle(180, 116, 43, 'goldL', { sw: 2, op: day ? 1 : 0.5 })
    s += gear(180, 116, 35, 12, 'coral', 12, { hole: 0.56, hub: false })
    s += eye(180, 116, 58, 25, 'coral', 'white')
    s += L('M132 98Q180 62 228 98', 'plum', 5, { op: 0.9 }) + L('M136 132Q180 164 224 132', 'plum', 4, { op: 0.8 })
    s += gear(96, 72, 15, 8, 'gold', -12) + gear(270, 164, 13, 8, 'coralL', 10) + gear(276, 68, 10, 7, 'goldL', 0)
    if (day) {
      s += ring(180, 116, 74, 'ink', 1.4, { dash: '4 5', op: 0.45 }) + L('M180 30V202M96 116H264', 'ink', 1.2, { op: 0.3 })
      s += tape(116, 62, 46, 13, -28, 'coral') + tape(252, 150, 44, 12, 22, 'coral')
    } else {
      s += ring(180, 116, 90, 'coralL', 1.6, { dash: '7 8', op: 0.7 })
      s += arrow(262, 52, 270, 38, 'coralL', 2, { dash: '4 4' })
    }
    s += spark(84, 150, 5, 'gold') + spark(300, 104, 4, 'white') + spark(62, 96, 3, 'coral')
    return s
  },
}
