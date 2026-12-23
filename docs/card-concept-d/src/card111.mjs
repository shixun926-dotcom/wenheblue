// 星海拾忆 · 第四弹「失序图书馆」· 卡牌 111「可达性分析」（Java · 2 费 · 传说 · 技能）
// 卡画 360×242：从一颗根星沿红线点亮相连节点；外溢层 480×664（-40 -40 480 664），不遮挡费用与牌名。
import { makeKit, theme } from '../../card-concept-c/src/kit.mjs'
import { makeDefs, bgLayer } from '../../card-concept-c/src/art.mjs'

const LIT = [
  [152, 72, 'cubeB'],
  [216, 148, 'card'],
  [254, 84, 'cubeG'],
  [312, 130, 'star'],
]
const GHOST = [[266, 198], [330, 170]]
const THREADS = [
  'M92 118C112 92 128 80 152 72',
  'M96 138C132 154 178 158 216 148',
  'M98 124C142 96 210 90 254 84',
  'M100 132C162 132 250 128 312 130',
]

function drawThread(k, d, w = 3.4) {
  const { day, L } = k
  if (day) return L(d, 'ink', w + 1.8, { op: 0.5 }) + L(d, 'red', w) + L(d, 'coralL', w * 0.3, { op: 0.65 })
  return `<g opacity=".3"><path d="${d}" fill="none" stroke="${k.col('coral')}" stroke-width="${w * 3.4}" stroke-linecap="round"/></g>` +
    L(d, 'coral', w) + L(d, 'white', w * 0.3, { op: 0.7 })
}

function drawPin(k, x, y, r = 6.5, c = 'coral') {
  const { day, L, at, t } = k
  if (day) {
    return at(x, y, 0, 1,
      L(`M0 0L2 ${r * 3.2}`, 'silver', 2.2) +
      `<circle r="${r}" fill="${k.col(c)}" stroke="${t.ink}" stroke-width="1.8"/><circle cx="${-r * 0.3}" cy="${-r * 0.3}" r="${r * 0.32}" fill="#fff" opacity=".7"/>`)
  }
  return at(x, y, 0, 1,
    `<circle r="${r * 1.9}" fill="${k.col(c)}" opacity=".24"/><circle r="${r}" fill="${k.col(c)}" stroke="#fff" stroke-width="1.4"/><circle r="${r * 0.32}" fill="#fff" opacity=".85"/>`)
}

function scene(k, t, style) {
  const { day, P, L, at, circle, ell, rectD, ring, ellRing, cube, page, leaf, sprout, star4, star5, spark, rays, halo, tape, cloud } = k
  const KAI = `KaiTi, STKaiti, 'Kaiti SC', FangSong, serif`
  let s = ''
  if (!day) {
    s += halo(80, 134, 104, 'coral', 0.6) + halo(238, 96, 108, 'gold', 0.32) + halo(316, 186, 70, 'blue', 0.26)
  }
  // 根星（原点）
  s += halo(80, 134, 56, 'gold', day ? 0 : 0.5)
  s += ring(80, 134, 36, day ? 'ink' : 'goldL', 1.8, { dash: '4 6', op: day ? 0.3 : 0.7 })
  // 根须小卷
  const tend = ['M66 148C52 156 48 170 38 172', 'M72 152C64 168 66 180 58 190', 'M80 154C82 168 78 178 86 186']
  for (const d of tend) s += day ? L(d, 'red', 2.2, { op: 0.85 }) : L(d, 'coral', 2.4, { op: 0.9 })
  if (day) {
    s += circle(80, 134, 20, 'coral', { sw: 2.4, op: 0.92 }) + star5(80, 134, 15, 'goldL', -8, { sw: 2 })
    s += at(46, 196, -6, 1,
      P(rectD(-19, -13, 38, 26, 4), 'kraft', { sw: 2.2 }) +
      circle(-12, 0, 2.6, 'paper', { sw: 1.4, hatch: false }) +
      `<text x="4" y="7" text-anchor="middle" font-family="${KAI}" font-size="19" font-weight="700" fill="#33241a">根</text>`)
    s += L('M60 186Q52 190 48 196', 'ink', 1.6, { op: 0.55 })
  } else {
    s += circle(80, 134, 20, 'coral', { op: 0.55, sw: 2.6 }) + circle(80, 134, 11, 'goldL', { op: 0.8, sw: 2 })
    s += star4(80, 134, 13, 'white', 0, { sw: 1.6 })
  }
  // 红线
  THREADS.forEach((d, i) => { s += drawThread(k, d, i === 1 ? 3.8 : 3.4) })
  // 幽灵节点的「断线」
  s += (day ? L('M324 138C336 146 338 160 330 170', 'gray', 2, { dash: '4 5', op: 0.7 })
    : L('M324 138C336 146 338 160 330 170', 'gray', 2, { dash: '4 5', op: 0.7 }))
  s += L('M256 196C250 186 250 176 256 164', 'gray', 1.8, { dash: '3 5', op: 0.45 })

  // 可达节点
  for (const [x, y, kind] of LIT) {
    s += halo(x, y, 34, kind === 'cubeB' ? 'blue' : 'gold', day ? 0 : 0.55)
    if (day) {
      s += circle(x, y, 24, '#fffaf0', { sw: 1.6, op: 0.9, dash: '4 4' })
      if (kind === 'cubeB') s += cube(x, y + 2, 15, 0, 'sky')
      if (kind === 'cubeG') s += cube(x, y + 2, 16, 0, 'goldL')
      if (kind === 'card') s += at(x, y, -7, 1, P(rectD(-15, -19, 30, 38, 4), 'paper', { sw: 2.2 }) + star4(0, -3, 8, 'coral', 0, { sw: 1.4 }) + L('M-8 9H8', 'ink', 1.4, { op: 0.5 }))
      if (kind === 'star') s += star5(x, y, 17, 'coralL', 8, { sw: 2.2 }) + circle(x, y, 5, 'goldL', { sw: 1.4, hatch: false })
      s += drawPin(k, x, y - 1, 5.2, kind === 'cubeB' ? 'blue' : 'coral')
      // 小勾
      s += L(`M${x + 17} ${y - 19}l5 5l9 -10`, 'mintD', 2.6)
    } else {
      s += ring(x, y, 25, 'goldL', 1.6, { dash: '3 6', op: 0.65 })
      if (kind === 'cubeB') s += cube(x, y, 17, 0, 'blue', { op: 0.5 })
      if (kind === 'cubeG') s += cube(x, y, 18, 0, 'gold', { op: 0.55 })
      if (kind === 'card') s += at(x, y, -6, 1, P(rectD(-15, -19, 30, 38, 4), 'paper', { op: 0.4, sw: 2.2 }) + star4(0, -3, 8, 'coral', 0, { sw: 1.4 }))
      if (kind === 'star') s += star4(x, y, 15, 'coralL', 8, { sw: 1.8 }) + circle(x, y, 4.4, 'white', { sw: 1.2, hatch: false })
      s += spark(x + 22, y - 20, 3.4, 'white') + spark(x - 20, y + 17, 2.8, 'goldL')
    }
  }
  // 不可达（幽灵 + 垃圾）节点
  GHOST.forEach(([x, y], i) => {
    const r = i ? 12 : 14
    if (day) {
      s += `<circle cx="${x}" cy="${y}" r="${r + 8}" fill="#a9b4bf" opacity=".22"/>`
      s += circle(x, y, r, 'paper', { sw: 2, op: 0.55, dash: '5 4' }) + circle(x, y, r * 0.42, 'gray', { sw: 1.4, op: 0.7, dash: '2 3' })
      s += L(`M${x - 9} ${y - 9}l18 18M${x + 9} ${y - 9}l-18 18`, 'gray', 2.4, { op: 0.85 })
    } else {
      s += ring(x, y, r, 'gray', 1.8, { dash: '4 5', op: 0.8 }) + ring(x, y, r * 0.5, 'gray', 1.4, { op: 0.5 })
      s += cloud(x, y - 2, 0.34, 'gray', { op: 0.22 })
      s += L(`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`, 'gray', 2.2, { op: 0.85 })
    }
  })
  // 远离的碎屑（垃圾对象）
  s += at(300, 214, 0, 1, circle(0, 0, 3, 'gray', { sw: 1.2, op: 0.55 })) + at(338, 134, 0, 1, cube(0, 0, 7, 0, 'gray', { op: 0.35 })) + circle(284, 150, 2.6, 'gray', { op: 0.5 })

  // 白昼：胶带、纸角与铅笔注
  if (day) {
    s += tape(34, 40, 44, 13, -30, 'coralL') + tape(316, 46, 40, 12, 26, 'goldL')
    s += L('M118 196Q160 208 204 200', 'ink', 1.6, { dash: '4 6', op: 0.35 })
    s += `<text x="128" y="190" font-family="${KAI}" font-size="14" fill="#6b5747" opacity=".8">沿红线逐个点亮</text>`
    s += `<text x="256" y="230" font-family="${KAI}" font-size="13" fill="#7c6853" opacity=".75">不可达 · 不可回收</text>`
    s += L('M170 34l9 -8l9 8M196 30l6 -6l6 6', 'goldD', 2, { op: 0.7 })
  } else {
    s += star4(36, 40, 7, 'goldL', 10) + star4(330, 208, 6, 'gold', 0) + spark(120, 214, 4, 'white') + spark(288, 46, 4, 'goldL') + spark(200, 30, 3.4, 'white')
    s += L('M34 214Q70 226 104 218', 'white', 1.6, { dash: '4 8', op: 0.3 })
  }
  // 根星上方的小星芒
  s += star4(112, 44, 6, day ? 'gold' : 'goldL', 10, { sw: 1.4 }) + spark(232, 28, 3.6, day ? 'gold' : 'white') + spark(344, 76, 3.2, day ? 'coral' : 'white')
  return s
}

export function art111(style) {
  const t = theme(style, 'java', 111)
  const k = makeKit(t)
  const inner = scene(k, t, style)
  const wrapped = style === 'day' ? `<g class="w3-scene" filter="url(#${t.p}-rough)">${inner}</g>` : `<g class="w3-scene">${inner}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 242" preserveAspectRatio="xMidYMid slice" class="w3-art" data-id="111" data-style="${style}" data-key="reachability" aria-hidden="true" focusable="false">${makeDefs(t)}${bgLayer(k, t)}${wrapped}</svg>`
}

/* ============================== 外溢层（不遮挡费用珠与牌名） ============================== */
function extraScene(k, t, style) {
  const { day, P, L, at, circle, cube, leaf, sprout, star4, star5, spark, tape, ring } = k
  let s = ''
  const thread = (d, c = 'coral', w = 3) => day
    ? L(d, 'ink', w + 1.8, { op: 0.5 }) + L(d, 'red', w)
    : `<g opacity=".3"><path d="${d}" fill="none" stroke="${k.col(c)}" stroke-width="${w * 3.4}" stroke-linecap="round"/></g>` + L(d, c, w) + L(d, 'white', w * 0.3, { op: 0.7 })
  if (day) {
    // 底部红线回环 + 图钉 + 金箔星
    s += thread('M-24 372C-14 470 16 566 86 598C170 632 310 630 396 594C424 582 434 548 428 520', 'coral', 3)
    s += thread('M-20 470C4 512 36 548 84 576', 'coral', 2.4)
    s += at(86, 598, 0, 1, circle(0, 0, 13, 'coral', { sw: 2.2 }) + circle(0, 0, 6, 'paper', { sw: 1.6, hatch: false }))
    s += at(396, 594, 0, 1, circle(0, 0, 11, 'gold', { sw: 2.2 }) + circle(0, 0, 5, 'paper', { sw: 1.4, hatch: false }))
    s += at(420, 518, 0, 1, circle(0, 0, 12, 'goldL', { sw: 2.2 }) + star4(0, 0, 6, 'coral', 0, { sw: 1.2 }))
    s += tape(408, 402, 46, 13, 74, 'coralL') + tape(14, 536, 44, 12, -64, 'goldL')
    // 左下与右下纸叶、纸星
    s += at(22, 562, -34, 1.1, leaf(0, 0, 28, 0.92, 'mint') + leaf(10, 8, 104, 0.72, 'mintL'))
    s += at(390, 566, 34, 1.05, leaf(0, 0, -28, 0.9, 'mint') + leaf(-10, 8, -104, 0.7, 'leaf'))
    s += star5(428, 452, 16, 'goldL', 10, { sw: 2 }) + circle(428, 452, 5, 'coral', { sw: 1.4, hatch: false })
    s += star5(20, 608, 12, 'coralL', -8, { sw: 1.8 })
    s += L('M420 340Q434 356 426 372M22 380Q6 396 14 414', 'ink', 1.6, { dash: '4 5', op: 0.4 })
    s += spark(30, 508, 4, 'gold') + spark(404, 614, 4, 'gold') + spark(414, 300, 3.4, 'coral')
    s += `<text x="428" y="492" text-anchor="middle" font-family="KaiTi, STKaiti, serif" font-size="15" font-weight="700" fill="#c2492f" opacity=".85" transform="rotate(90 428 492)">可达</text>`
  } else {
    // 星夜：红金根轨沿卡框外侧回环，节点发光
    s += thread('M-22 330C-30 430 -4 540 96 586C188 624 310 622 398 586C432 570 438 520 430 470', 'coral', 3.2)
    s += thread('M-22 500C4 540 40 566 90 586', 'gold', 2.4)
    s += at(90, 586, 0, 1, `<circle r="24" fill="${k.col('coral')}" opacity=".2"/><circle r="10" fill="${k.col('coral')}" stroke="#fff" stroke-width="1.4"/><circle r="3.2" fill="#fff" opacity=".85"/>`)
    s += at(398, 586, 0, 1, `<circle r="22" fill="${k.col('gold')}" opacity=".2"/><circle r="9" fill="${k.col('gold')}" stroke="#fff" stroke-width="1.4"/>`)
    s += at(430, 470, 0, 1, `<circle r="20" fill="${k.col('goldL')}" opacity=".22"/><circle r="8" fill="${k.col('goldL')}" stroke="#fff" stroke-width="1.3"/>` + star4(0, 0, 6, 'white', 0, { noStroke: true, op: 0.8, so: 0.5 }))
    s += star4(428, 390, 8, 'goldL', 10, { sw: 1.4 }) + star4(16, 268, 7, 'coralL', 0, { sw: 1.4 })
    s += at(20, 552, -34, 1.05, sprout(0, 0, 0.9, 'mint', 'mintL'))
    s += at(392, 560, 34, 1, sprout(0, 0, 0.86, 'mint', 'mintL'))
    s += star4(20, 606, 7, 'gold', 0, { sw: 1.4 }) + spark(432, 548, 4.4, 'goldL') + spark(34, 498, 4, 'white') + spark(408, 610, 3.6, 'coral')
    s += L('M422 300Q438 318 430 336M20 380Q4 396 12 412', 'goldL', 1.8, { dash: '3 7', op: 0.55 })
  }
  return s
}

export function extra111(style) {
  const t = theme(style, 'java', 111)
  const k = makeKit(t)
  const inner = extraScene(k, t, style)
  const wrap = style === 'day' ? `<g filter="url(#${t.p}-rough)">${inner}</g>` : `<g>${inner}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 480 664" class="w3-extra-svg" data-key="reachability" data-style="${style}" aria-hidden="true" focusable="false">${style === 'day' ? makeDefs(t) : makeDefs(t)}${wrap}</svg>`
}

export const CARD111 = {
  id: 111, name: '可达性分析', school: 'java', schoolName: 'Java', schoolTitle: '赤焰星轨',
  cost: 2, type: '技能', rarity: '传说', legendary: true, priority: true,
  main: '抽 2 · 同系弃牌洗回 3',
  sub: '指定 1 张核心牌，同系弃牌最多 3 张洗回牌库，其余留在弃牌区；抽 2 张。',
  effect: '指定一张核心牌，同系弃牌最多三张洗回牌库，其余留在弃牌区；抽两张。',
  brief: '从一颗根星沿红线点亮相连节点',
  tags: ['可达性分析', 'GC Roots', '引用链', '强引用', '标记-清除'],
  artKey: 'reachability',
  fxNight: '根星亮起后，红线沿卡框外侧回环，逐一点亮相连节点；未连通的幽灵节点在暗处保持灰蓝虚线并淡出。',
  fxDay: '红线从「根」星图钉牵出，图钉与打勾逐个点亮纸片节点；边缘贴着「可达」小注与金箔纸星。',
}
