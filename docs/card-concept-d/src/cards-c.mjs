// 星海拾忆 · 第四弹「失序图书馆」· 卡牌 142–151（星海通用 · 复习与跨系协作）
import { KAI, redThread, pinDot, tagText, kNote, accents, cardSvg, extraSvg, finishCard } from './cardlib.mjs'

const COMMON = [
  {
    id: 142, name: '边注', school: 'common', cost: 0, type: '技能', rarity: '普通', artKey: 'margin-note',
    main: '标记刚答过的一题 · 战后入回顾清单 · 抽 1（每战一次）',
    effect: '标记刚答过的一道题，战后加入回顾清单，抽一张，每战一次。',
    brief: '页边贴着小小金色问号，主动回忆',
    tags: ['边注', '主动回忆', '回顾清单', '每战一次'],
    fxNight: '墨色书页右缘贴着一枚发光的金色问号签，红丝线从题干牵到页边，角上闪出一粒勾选星。',
    fxDay: '米色书页页边贴一张圆问号贴纸，红铅笔从题干画弧指到页边，旁注「课后回顾」。',
    scene(k) {
      const { day, P, L, at, circle, ring, rectD, spark, star4, halo } = k
      let s = ''
      if (!day) s += halo(180, 122, 104, 'gold', 0.5) + halo(248, 82, 54, 'coral', 0.4)
      // 摊开的书页
      s += at(174, 124, -2, 1,
        P(rectD(-96, -84, 192, 168, 8), day ? 'paper' : 'charcoal', { sw: 2.8, op: day ? 1 : 0.66 }) +
        L('M74 -70V70', day ? 'red' : 'coral', 2.4, { op: 0.6 }) +
        L('M-78 -52H58M-78 -30H48M-78 -8H62M-78 14H36M-78 36H56M-78 58H28', day ? 'ink' : 'white', 1.8, { op: 0.34 }) +
        // 题干圈注
        ring(-22, -30, 24, day ? 'coral' : 'coralL', 2.4, { dash: '6 5', op: 0.85 }))
      // 页边的金色问号贴
      s += circle(252, 78, 17, day ? 'goldL' : 'gold', { sw: 2.6, op: day ? 1 : 0.82 })
      s += `<text x="252" y="86" text-anchor="middle" font-family="Georgia, serif" font-size="24" font-weight="700" fill="${day ? '#5a3d10' : '#3a2606'}">?</text>`
      s += L('M198 100C214 86 228 78 238 78', day ? 'ink' : 'coralL', 2.4, { dash: '5 4', op: 0.8 })
      s += pinDot(k, 104, 50, 6, day ? 'coral' : 'goldL')
      s += star4(250, 126, 7, day ? 'gold' : 'goldL', 10, { sw: 1.4 })
      s += day ? kNote(k, 180, 222, '页边贴问号 · 战后加入回顾清单', { fs: 12.5, anchor: 'middle' }) : tagText(k, 180, 218, '答过一题 → 回顾', { fs: 11.5, w: 118, h: 22, fill: 'charcoal', c: '#fff0c4' })
      s += spark(78, 64, 3.2, day ? 'goldD' : 'white') + spark(300, 176, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 143, name: '校对', school: 'common', cost: 1, type: '技能', rarity: '普通', artKey: 'proofread',
    main: '抽 1 道错题 · 答对回收 1 张普通弃牌（无错题则正常出题并抽 1）',
    effect: '从本局错题抽一道，答对回收一张普通弃牌，无错题则正常出题并抽牌。',
    brief: '红笔把错字圈进放大镜，纠错学习',
    tags: ['错题', '纠错', '回收', '普通弃牌'],
    fxNight: '暗色稿纸上一处红色叉号被金框放大镜圈住，镜中变成一枚亮起的对勾，右下返回的弃牌带着回弧。',
    fxDay: '米色稿纸上红笔圈住错处，放大镜把圈内放大成一枚对勾，便签写「答对 → 取回一张」。',
    scene(k) {
      const { day, P, L, at, circle, ring, rectD, spark, star4, halo, magnifier, ribbon } = k
      let s = ''
      if (!day) s += halo(164, 120, 100, 'gold', 0.45) + halo(236, 108, 60, 'coral', 0.45)
      // 稿纸
      s += at(160, 124, -3, 1,
        P(rectD(-84, -76, 168, 152, 8), day ? 'paper' : 'charcoal', { sw: 2.8, op: day ? 1 : 0.66 }) +
        L('M-64 -50H60M-64 -26H42M-64 -2H64M-64 22H34M-64 46H56', day ? 'ink' : 'white', 1.8, { op: 0.34 }))
      // 错处的红圈与叉
      s += ring(118, 86, 24, day ? 'red' : 'coral', 3, { op: 0.9 })
      s += L('M108 76L128 96M128 76L108 96', day ? 'red' : 'coral', 3.4)
      s += ring(118, 86, 31, day ? 'coral' : 'goldL', 1.8, { dash: '5 5', op: 0.55 })
      // 放大镜（镜中是修正后的对勾）
      s += magnifier(232, 108, 1.12, -12, day ? 'gold' : 'goldL', day ? 'sky' : 'navy')
      s += L('M224 110L231 117L242 101', day ? 'mintD' : 'mintL', 4)
      if (!day) s += halo(232, 106, 44, 'mint', 0.6)
      // 被回收的普通弃牌
      s += at(292, 178, 10, 1,
        P(rectD(-22, -30, 44, 60, 5), day ? 'paper' : 'cream', { sw: 2.2, op: day ? 1 : 0.72 }) +
        L('M-13 -12H13M-13 0H13M-13 12H5', day ? 'ink' : 'charcoal', 1.6, { op: 0.45 }) +
        L('M-13 25H13', day ? 'ink' : 'charcoal', 1.6, { op: 0.3 }))
      s += ribbon('M236 152C252 168 268 172 280 168', day ? 'coral' : 'goldL', 3)
      s += at(282, 167, 176, 1, L('M-7 -6L0 0L-7 6', day ? 'coral' : 'goldL', 3))
      s += day ? kNote(k, 180, 222, '错题 → 答对 → 取回一张普通弃牌', { fs: 12.4, anchor: 'middle' }) : tagText(k, 180, 218, '错题重做 → 回收', { fs: 11.5, w: 118, h: 22, fill: 'charcoal', c: '#ffd9c4' })
      s += spark(64, 58, 3.2, day ? 'goldD' : 'white') + spark(300, 84, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 144, name: '抽样', school: 'common', cost: 1, type: '技能', rarity: '普通', artKey: 'sample',
    main: '展示 3 张手牌 · 选 1 入手 · 其余洗回',
    effect: '随机展示三张牌，选一张入手，其余洗回。',
    brief: '从星砂瓶里舀出三颗星，抽样与总体',
    tags: ['抽样', '随机', '三选一', '洗回'],
    fxNight: '星砂瓶里舀起三张星点卡片摊在右上，两粒星被虚线引回瓶中洗回，只留下一张金边卡。',
    fxDay: '玻璃瓶盛着金砂，小勺舀出三张画星的小卡，两条铅笔虚线把其中两张送回瓶口。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ring } = k
      let s = ''
      if (!day) s += halo(134, 138, 88, 'gold', 0.5) + halo(266, 92, 60, 'coral', 0.4)
      // 星砂瓶
      s += at(126, 140, -6, 1,
        P('M-16 -52H16V-32H16V10Q16 34 -6 34H-18Q-32 34 -32 14V-32Z', day ? 'sky' : 'blue', { sw: 2.8, op: day ? 0.45 : 0.28 }) +
        P('M-16 -56H16V-44H-16Z', day ? 'gold' : 'gold', { sw: 2.2, op: day ? 0.95 : 0.7 }) +
        P('M-28 8Q-14 2 0 10Q10 16 14 8V10Q14 31 -6 31H-18Q-29 31 -29 16Z', day ? 'sand' : 'sand', { sw: 1.8, op: day ? 0.95 : 0.5 }) +
        L('M-22 -14V-4', 'white', 2.2, { op: 0.6 }))
      for (const [x, y, r] of [[118, 152, 4.4], [136, 162, 3.2], [108, 164, 3]]) s += star4(x, y, r, day ? 'gold' : 'goldL', 0, { sw: 1.1 })
      // 三张摊开的卡
      const cards = [[218, 98, -14, 'coral', true], [258, 80, 4, 'blue', false], [292, 104, 18, 'mint', false]]
      for (const [x, y, rot, c, pick] of cards) {
        s += at(x, y, rot, 1,
          P(rectD(-24, -30, 48, 62, 6), day ? 'paper' : 'cream', { sw: 2.2, op: day ? 1 : 0.72 }) +
          (pick ? L('M-24 -30H24V32H-24Z', day ? 'coral' : 'goldL', 3.2, { op: 0.9 }) : '') +
          star4(0, -4, 13, day ? c : c, 0, { sw: 1.8 }) +
          L('M-13 18H13', day ? 'ink' : 'charcoal', 1.6, { op: 0.4 }))
      }
      if (!day) s += halo(216, 96, 40, 'coral', 0.55)
      // 两张洗回
      s += L('M248 116C222 132 184 140 150 134', day ? 'ink' : 'goldL', 2.2, { dash: '5 5', op: 0.7 })
      s += L('M284 138C244 156 192 158 156 144', day ? 'ink' : 'goldL', 2.2, { dash: '5 5', op: 0.6 })
      s += at(196, 128, 14, 1, L('M-8 -5L0 0L-8 5', day ? 'ink' : 'goldL', 2.4, { op: 0.8 })) + at(214, 152, 168, 1, L('M-8 -5L0 0L-8 5', day ? 'ink' : 'goldL', 2.4, { op: 0.8 }))
      s += at(216, 140, 0, 1, circle(0, 0, 12, day ? 'goldL' : 'gold', { sw: 2, hatch: false }) + L('M-5 0L-1 4L6 -4', day ? 'mintD' : 'charcoal', 2.6))
      s += day ? kNote(k, 180, 220, '三选一 · 其余两张洗回牌库', { fs: 12.4, anchor: 'middle' }) : tagText(k, 186, 206, '2 张洗回', { fs: 11.4, w: 76, h: 21, fill: 'charcoal', c: '#c6ffe3' })
      s += spark(72, 72, 3.2, day ? 'goldD' : 'white') + spark(318, 60, 3, day ? 'blue' : 'white')
      return s
    },
  },
  {
    id: 145, name: '交换律', school: 'common', cost: 0, type: '技能', rarity: '稀有', artKey: 'commutate',
    main: '交换额外火力与额外装甲 · 基础属性不变',
    effect: '交换额外火力和额外装甲，基础属性不变。',
    brief: '两只等大的金色托盘，交换变量',
    tags: ['交换律', '交换', '额外属性', '基础不变'],
    fxNight: '等大的两只金盘各盛一颗珊瑚火力星与一面蓝盾，交叉金弧把两团光互换位置，底座锁着「基础」。',
    fxDay: '两只金箔托盘分别托着火苗牌与盾牌，铅笔交叉箭头把它们对调，底下一行小注「基础值不动」。',
    scene(k) {
      const { day, P, L, at, circle, rectD, shield, star4, spark, halo, lock, ribbon } = k
      let s = ''
      if (!day) s += halo(112, 128, 70, 'coral', 0.5) + halo(250, 128, 70, 'blue', 0.5) + halo(180, 100, 54, 'gold', 0.4)
      // 支点横梁
      s += at(180, 58, 0, 1, circle(0, 0, 10, day ? 'gold' : 'gold', { sw: 2.4, hatch: false }) + L('M0 -10V-22', day ? 'ink' : 'goldL', 3))
      s += L('M70 74L290 46', day ? 'ink' : 'goldL', 5) + L('M70 74L290 46', day ? 'gold' : 'white', 1.6, { op: 0.5 })
      // 吊绳与托盘
      const pan = (x, y, tx, ty) => at(x, y, 0, 1,
        L(`M0 -26L${tx - x} ${ty - y - 26}`, day ? 'ink' : 'white', 1.6, { op: 0.4 }) +
        P('M-44 0A44 17 0 0 0 44 0Z', day ? 'goldL' : 'gold', { sw: 2.6, op: day ? 0.96 : 0.58 }) +
        L('M-36 -3H36', day ? 'ink' : 'charcoal', 1.6, { op: 0.3 }))
      s += pan(108, 138, 82, 72) + pan(252, 122, 278, 48)
      // 左盘：火力星；右盘：装甲盾
      s += at(108, 112, -6, 1, circle(0, 0, 20, day ? 'coral' : 'coral', { sw: 2.4, hatch: false }) + star4(0, 0, 11, 'paper', 0, { sw: 1.3 }))
      s += at(252, 96, 6, 1, shield(0, 0, 0.72, 0, day ? 'blue' : 'blue', 'paper'))
      // 交叉交换弧
      s += ribbon('M138 104C160 76 204 68 232 86', day ? 'gold' : 'goldL', 3.4) + at(234, 90, 56, 1, L('M-8 -5L0 0L-8 5', day ? 'gold' : 'goldL', 3))
      s += ribbon('M232 126C210 152 162 156 132 138', day ? 'coral' : 'coralL', 3.4) + at(128, 134, 236, 1, L('M-8 -5L0 0L-8 5', day ? 'coral' : 'coralL', 3))
      s += at(180, 92, 0, 1, circle(0, 0, 16, day ? 'paper' : 'charcoal', { sw: 2.4, op: day ? 1 : 0.85 }) + `<text x="0" y="6" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="700" fill="${day ? '#33241a' : '#ffe9c4'}">⇄</text>`)
      // 底座：基础属性不动
      s += at(180, 190, 0, 1, P(rectD(-70, -16, 140, 30, 7), day ? 'kraft' : 'charcoal', { sw: 2.4, op: day ? 0.95 : 0.8 }) + lock(-42, 0, 0.5, 0, day ? 'gold' : 'goldL') + `<text x="10" y="6" text-anchor="middle" font-family="${KAI}" font-size="15" font-weight="700" fill="${day ? '#3a2606' : '#ffe9b0'}">基础值不动</text>`)
      s += day ? kNote(k, 180, 222, '只换「额外」部分 · 基础火力 / 装甲保持', { fs: 12.2, anchor: 'middle' }) : tagText(k, 180, 220, '额外互换 · 基础不变', { fs: 11.4, w: 120, h: 22, fill: 'charcoal', c: '#fff0c4' })
      s += spark(72, 96, 3.2, day ? 'goldD' : 'white') + spark(304, 108, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 146, name: '断点续读', school: 'common', cost: 1, type: '技能', rarity: '稀有', artKey: 'bookmark-resume',
    main: '标记 1 张手牌位置 · 下轮放回原位并减 1 费',
    effect: '标记手牌位置，下轮把一张保留牌放回该位置并减 1 费。',
    brief: '书脊上的燕尾书签，保存执行位置',
    tags: ['书签', '断点', '恢复位置', '减费'],
    fxNight: '皮面书脊上一枚珊瑚燕尾书签闪闪发光，金虚线在书脊刻出一个卡位，回旋箭头把书签送回原位并亮起「-1」。',
    fxDay: '牛皮书脊夹着红色燕尾丝带，铅笔画出的空卡位旁有回旋箭头与「-1 费」小签。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, halo, ribbon, star4 } = k
      let s = ''
      if (!day) s += halo(180, 120, 96, 'gold', 0.45) + halo(180, 150, 56, 'coral', 0.5)
      // 皮面书脊
      s += at(180, 124, 0, 1,
        P(rectD(-36, -96, 72, 192, 8), day ? 'brown' : 'coralD', { sw: 2.8, op: day ? 0.96 : 0.5 }) +
        L('M-26 -64H26M-26 -8H26M-26 48H26', day ? 'gold' : 'goldL', 3.2, { op: 0.8 }) +
        L('M-36 -98H36', day ? 'ink' : 'white', 2, { op: 0.4 }))
      // 书位刻槽（虚线空位）
      s += at(180, 108, 0, 1, P(rectD(-46, -30, 92, 56, 8), day ? 'paper' : 'charcoal', { sw: 0, hatch: false, op: day ? 0.9 : 0.8 }) + P(rectD(-46, -30, 92, 56, 8), 'none', { s: day ? 'coral' : 'goldL', sw: 2.6, dash: '7 6', op: 0.9, hatch: false }))
      // 燕尾书签
      s += P('M168 -86H192V64L180 50L168 64Z', day ? 'coral' : 'coral', { sw: 2.6, op: day ? 0.98 : 0.75 })
      s += L('M180 -76V40', day ? 'paper' : 'white', 1.8, { op: 0.55 }) + star4(180, -40, 8, day ? 'goldL' : 'gold', 0, { sw: 1.4 })
      // 回旋箭头与减费
      s += ribbon('M232 132C252 112 252 84 226 72', day ? 'gold' : 'goldL', 3.4) + at(222, 70, -40, 1, L('M-8 -5L0 0L-8 5', day ? 'gold' : 'goldL', 3))
      s += at(248, 146, 8, 1, circle(0, 0, 19, day ? 'gold' : 'gold', { sw: 2.4, hatch: false }) + `<text x="0" y="7" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="700" fill="#3a2606">-1</text>`)
      if (!day) s += halo(252, 150, 46, 'gold', 0.6)
      s += at(108, 148, -8, 1, P(rectD(-34, -22, 68, 44, 6), day ? 'paper' : 'cream', { sw: 2.2, op: day ? 1 : 0.75 }) + L('M-22 -8H22M-22 6H10', day ? 'ink' : 'charcoal', 1.6, { op: 0.45 }) + circle(-26, 0, 4, day ? 'coral' : 'gold', { sw: 1.4, hatch: false }))
      s += L('M132 108C150 100 164 100 178 106', day ? 'ink' : 'goldL', 2.2, { dash: '5 4', op: 0.7 })
      s += day ? kNote(k, 180, 226, '下轮放回同一位置 · 该牌 -1 费', { fs: 12.2, anchor: 'middle' }) : tagText(k, 122, 208, '原位放回 · -1 费', { fs: 11.2, w: 104, h: 21, fill: 'charcoal', c: '#fff0c4' })
      s += spark(64, 76, 3.2, day ? 'goldD' : 'white') + spark(310, 86, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 147, name: '最小代价', school: 'common', cost: 1, type: '技能', rarity: '稀有', artKey: 'min-cost',
    main: '看手中费用最低的 2 张 · 选 1 张本轮免费打出',
    effect: '查看手中费用最低的两张，选一张本轮免费打出。',
    brief: '两条标有权重的山路，局部贪心选择',
    tags: ['最小代价', '贪心', '免费打出', '二选一'],
    fxNight: '两座薄荷色山丘各伸出一条带费用签的山路，左侧较矮的那条被红丝线一路牵到山顶免费的亮星。',
    fxDay: '两座水彩小山，两条铅笔山路各挂一枚费用牌，红铅笔圈住较低的一条，山顶插着「免费」金旗。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, halo, ribbon } = k
      let s = ''
      if (!day) s += halo(180, 150, 100, 'mint', 0.42) + halo(198, 64, 46, 'gold', 0.55)
      // 两座山
      s += P('M46 202Q104 96 162 202Z', day ? 'mintL' : 'mintD', { sw: 2.6, op: day ? 0.92 : 0.4 })
      s += P('M150 202Q228 64 310 202Z', day ? 'mint' : 'mint', { sw: 2.6, op: day ? 0.92 : 0.42 })
      // 雪顶
      s += P('M84 148Q104 122 122 146Q106 140 96 150Q90 144 84 148Z', day ? 'paper' : 'white', { sw: 1.8, op: 0.85 })
      s += P('M210 114Q228 90 246 112Q232 106 224 116Q216 108 210 114Z', day ? 'paper' : 'white', { sw: 1.8, op: 0.8 })
      // 两条山路（虚线）
      s += L('M128 200C112 176 142 164 124 142C116 132 122 122 134 118', day ? 'ink' : 'goldL', 3, { dash: '7 5', op: 0.8 })
      s += L('M224 198C214 172 250 158 236 130C230 114 216 96 206 82', day ? 'ink' : 'white', 2.4, { dash: '5 6', op: 0.5 })
      // 费用牌
      s += at(140, 160, 6, 1, circle(0, 0, 15, day ? 'coral' : 'coral', { sw: 2.2, hatch: false }) + `<text x="0" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="700" fill="#fffaf0">1</text>`)
      s += at(246, 152, -6, 1, circle(0, 0, 15, day ? 'blue' : 'blue', { sw: 2.2, hatch: false }) + `<text x="0" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="700" fill="#fffaf0">2</text>`)
      // 红丝线选中较便宜的一条到山顶
      s += redThread(k, 'M140 144C132 126 140 112 152 100C164 88 180 74 194 64', 3)
      s += spark(198, 60, 5, day ? 'goldD' : 'goldL')
      // 山顶免费旗
      s += at(198, 56, 0, 1, L('M0 4V-26', day ? 'ink' : 'goldL', 3) + P('M0 -26H26L20 -18L26 -10H0Z', day ? 'gold' : 'gold', { sw: 2.2, op: day ? 1 : 0.7 }))
      if (!day) s += halo(210, 42, 34, 'gold', 0.6)
      s += day ? tagText(k, 198, 34, '免费', { fs: 10.5, w: 30, h: 16, fill: 'goldL', c: '#5a3d10' }) : ''
      s += day ? kNote(k, 180, 224, '只看眼前最便宜的一步 · 本轮免费打出', { fs: 12.2, anchor: 'middle' }) : tagText(k, 94, 210, '选费用最低 · 本轮免费', { fs: 11.2, w: 128, h: 22, fill: 'charcoal', c: '#c6ffe3' })
      s += spark(62, 84, 3.2, day ? 'goldD' : 'white') + spark(300, 96, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 148, name: '二分定位', school: 'common', cost: 1, type: '技能', rarity: '史诗', artKey: 'binary-search',
    main: '从按费用排好的牌库预览里选 1 个费用 · 取回 1 张相符牌',
    effect: '从按费用排列的牌库预览中选一个费用，取回一张相符牌。',
    brief: '每次对折缩小一半纸面，有序是前提',
    tags: ['二分查找', '有序', '折半', '取回'],
    fxNight: '七张按费用排好的小牌一字排开，珊瑚 / 金 / 薄荷三道括号逐层减半，聚光落在中间费用为 2 的那张。',
    fxDay: '按 0 到 5 排好的七张小卡上，三道铅笔括号把范围对半折小，红圈圈住费用 2 的取回目标。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, halo, ribbon } = k
      let s = ''
      if (!day) s += halo(180, 152, 100, 'blue', 0.42) + halo(178, 150, 44, 'gold', 0.6)
      // 背景折页
      s += at(258, 118, 4, 1, P('M0 -46L62 -38V44L0 52Z', day ? 'paper' : 'cream', { sw: 2.2, op: day ? 0.85 : 0.35 }) + L('M0 -46L62 -38', day ? 'ink' : 'white', 1.6, { op: 0.4, dash: '5 4' }))
      // 七张有序小牌
      const costs = [0, 1, 1, 2, 3, 4, 5]
      costs.forEach((c, i) => {
        const x = 66 + i * 37, pick = i === 3
        s += at(x, 154, (i - 3) * 1.2, 1,
          P(rectD(-15, -26, 30, 52, 5), pick ? (day ? 'goldL' : 'gold') : (day ? 'paper' : 'cream'), { sw: 2.2, op: pick ? (day ? 1 : 0.86) : (day ? 1 : 0.55) }) +
          `<text x="0" y="6" text-anchor="middle" font-family="Georgia, serif" font-size="17" font-weight="700" fill="${day ? '#33241a' : '#2a1c3a'}">${c}</text>` +
          L('M-8 16H8', day ? 'ink' : 'charcoal', 1.4, { op: 0.35 }))
      })
      // 三个逐层减半的括号
      const br = (x0, x1, y, c, sw) => P(`M${x0} ${y + 8}V${y}H${x1}V${y + 8}`, 'none', { s: day ? c : c, sw, op: 0.85, hatch: false })
      s += br(48, 288, 114, 'coral', 3) + br(66, 196, 94, 'gold', 3) + br(103, 178, 74, 'mint', 3)
      s += P('M151 70V58M151 78L140 92M151 78L162 92', 'none', { s: day ? 'mintD' : 'mintL', sw: 2.4, op: 0.85, hatch: false })
      s += at(151, 50, 0, 1, circle(0, 0, 12, day ? 'gold' : 'gold', { sw: 2.2, hatch: false }) + L('M-5 0L-1 4L6 -4', day ? 'mintD' : 'charcoal', 2.4))
      // 取回的牌
      s += L('M174 156C204 140 232 140 256 152', day ? 'ink' : 'goldL', 2.6, { dash: '6 5', op: 0.8 })
      s += at(276, 150, 8, 1, P(rectD(-15, -26, 30, 52, 5), day ? 'coral' : 'coral', { sw: 2.2, op: day ? 0.95 : 0.7 }) + `<text x="0" y="7" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="700" fill="#fffaf0">2</text>`)
      s += day ? kNote(k, 180, 222, '前提：牌按费用有序 · 每次对半缩小范围', { fs: 12.2, anchor: 'middle' }) : tagText(k, 180, 214, '有序 → 对半 → 取回', { fs: 11.2, w: 116, h: 22, fill: 'charcoal', c: '#ffe9b0' })
      s += spark(44, 68, 3.2, day ? 'goldD' : 'white') + spark(320, 72, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 149, name: '滑动窗口', school: 'common', cost: 1, type: '能力', rarity: '史诗', artKey: 'sliding-window',
    main: '跟踪最近 3 张出牌 · 三张系别各异就抽 1（每回合至多 2 次）',
    effect: '跟踪最近三张出牌，每次三张系别各异就抽一张，每回合最多两次。',
    brief: '三格镂空尺沿纸带滑动',
    tags: ['滑动窗口', '最近三张', '系别各异', '每回合两次'],
    fxNight: '一条六格纸带排着四系色块，金色三窗尺框住三格互不相同的系别，尺外两道箭头左右滑动，右侧亮起抽牌星。',
    fxDay: '铅笔纸带分成六格涂上四色，牛皮三格镂空尺套住三格，左右箭头表示滑动，旁注「每格只留最近三张」。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, halo, ribbon } = k
      let s = ''
      if (!day) s += halo(180, 128, 104, 'gold', 0.42) + halo(118, 128, 50, 'mint', 0.4)
      // 纸带底座
      s += at(180, 142, -1, 1,
        P(rectD(-150, -30, 300, 56, 8), day ? 'paper' : 'charcoal', { sw: 2.8, op: day ? 1 : 0.72 }) +
        L('M-146 -30V-10M146 18V38', day ? 'ink' : 'white', 1.8, { op: 0.3 }))
      // 六格色块（四系）
      const cells = ['coral', 'blue', 'mint', 'lilac', 'coral', 'blue']
      cells.forEach((c, i) => {
        const x = 54 + i * 42
        s += at(x, 140, 0, 1,
          P(rectD(-17, -20, 34, 34, 5), c, { sw: 2.2, op: day ? 0.92 : 0.55 }) +
          circle(0, -3, 4.4, 'white', { sw: 1, hatch: false, op: 0.75 }))
      })
      // 三格镂空尺
      const rx0 = 54 + 2 * 42 - 22, rw = 3 * 42 + 10
      s += at(rx0 + rw / 2, 140, -1, 1,
        P(rectD(-rw / 2, -30, rw, 54, 9), 'none', { s: day ? 'gold' : 'goldL', sw: 4.4, op: 0.95, hatch: false }) +
        P(rectD(-rw / 2, -30, rw, 54, 9), 'none', { s: day ? 'ink' : 'white', sw: 1.2, op: 0.35, hatch: false }) +
        P(rectD(-rw / 6 - 2, -30, 4, 54, 2), day ? 'gold' : 'goldL', { sw: 1.4, op: 0.95, hatch: false }) +
        P(rectD(rw / 6 - 2, -30, 4, 54, 2), day ? 'gold' : 'goldL', { sw: 1.4, op: 0.95, hatch: false }) +
        circle(-rw / 2, 32, 5, day ? 'gold' : 'goldL', { sw: 1.6, hatch: false }) + circle(rw / 2, 32, 5, day ? 'gold' : 'goldL', { sw: 1.6, hatch: false }))
      // 左右滑动箭头
      s += ribbon('M96 176H60', day ? 'ink' : 'goldL', 3.2) + at(54, 176, 0, 1, L('M8 -6L0 0L8 6', day ? 'ink' : 'goldL', 3.2))
      s += ribbon('M266 176H302', day ? 'ink' : 'goldL', 3.2) + at(308, 176, 0, 1, L('M-8 -6L0 0L-8 6', day ? 'ink' : 'goldL', 3.2))
      // 三张系别各异 → 抽 1
      s += at(178, 82, 0, 1, circle(0, 0, 17, day ? 'gold' : 'gold', { sw: 2.4, hatch: false }) + star4(0, 0, 9, day ? 'paper' : 'charcoal', 0, { sw: 1.2 }))
      s += L('M178 100C176 112 170 122 160 130', day ? 'ink' : 'goldL', 2.2, { dash: '4 4', op: 0.7 })
      s += at(232, 82, 0, 1, circle(0, 0, 15, day ? 'coral' : 'coral', { sw: 2.2, hatch: false }) + `<text x="0" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="15" font-weight="700" fill="#fffaf0">+1</text>`)
      if (!day) s += halo(232, 82, 34, 'coral', 0.55)
      // 每回合两次计数点
      for (let i = 0; i < 2; i++) s += at(300 + i * 18, 54, 0, 1, circle(0, 0, 6, i === 0 ? (day ? 'gold' : 'goldL') : (day ? 'paper' : 'charcoal'), { sw: 1.8, hatch: false }))
      s += day ? kNote(k, 180, 224, '只记最近三张出牌 · 三系各异抽 1 · 每回合至多两次', { fs: 11.8, anchor: 'middle' }) : tagText(k, 180, 216, '窗口只留最近 3 张 · 2 次/回合', { fs: 10.8, w: 150, h: 21, fill: 'charcoal', c: '#ffd9c4' })
      s += spark(46, 66, 3.2, day ? 'goldD' : 'white') + spark(318, 112, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 150, name: '状态快照', school: 'common', cost: 2, type: '技能', rarity: '史诗', artKey: 'snapshot',
    main: '记录当前额外属性 · 下回合开始恢复记录值（每场一次）',
    effect: '记录当前额外属性，下回合开始恢复记录值。本场一次，不复制生命、能量或牌。',
    brief: '透明幻灯片覆盖战机仪表盘',
    tags: ['快照', '恢复', '额外属性', '每场一次'],
    fxNight: '透明蓝幻灯片覆上仪表盘，两枚指针被定格成发光虚影，右上回旋箭头指向下回合，底色小字「不带走生命与牌」。',
    fxDay: '一张描图纸幻灯叠在仪表盘上，抄下两枚指针位置，回旋铅笔箭头旁注「下回合开始恢复原值」。',
    scene(k) {
      const { day, P, L, at, circle, ring, rectD, spark, star4, halo, ribbon } = k
      let s = ''
      if (!day) s += halo(150, 134, 96, 'blue', 0.42) + halo(248, 98, 56, 'gold', 0.5)
      // 仪表盘
      s += at(150, 138, -2, 1,
        P(rectD(-88, -64, 176, 128, 12), day ? 'charcoal' : 'charcoal', { sw: 2.8, op: day ? 0.94 : 0.8 }) +
        circle(-42, -4, 26, day ? 'paper' : 'charcoal', { sw: 2.2, op: 1 }) + ring(-42, -4, 19, day ? 'coral' : 'coralL', 2, { op: 0.7, dash: '4 4' }) +
        L('M-42 -4L-30 -16', day ? 'coral' : 'coralL', 3) + circle(-42, -4, 3.4, 'gold', { sw: 1.4, hatch: false }) +
        circle(42, -4, 26, day ? 'paper' : 'charcoal', { sw: 2.2, op: 1 }) + ring(42, -4, 19, day ? 'blue' : 'blueL', 2, { op: 0.7, dash: '4 4' }) +
        L('M42 -4L52 -18', day ? 'blue' : 'blueL', 3) + circle(42, -4, 3.4, 'gold', { sw: 1.4, hatch: false }) +
        `<text x="-42" y="42" text-anchor="middle" font-family="${KAI}" font-size="13" font-weight="700" fill="#ffe9b0">额外火力</text>` +
        `<text x="42" y="42" text-anchor="middle" font-family="${KAI}" font-size="13" font-weight="700" fill="#ffe9b0">额外装甲</text>` +
        L('M-76 -50H76', 'gold', 1.6, { op: 0.4 }) + circle(-36, -46, 3, 'gold', { sw: 1.2, hatch: false }) + circle(36, -46, 3, 'gold', { sw: 1.2, hatch: false }))
      // 透明幻灯片（抄录的虚影）
      s += at(228, 100, 8, 1,
        P(rectD(-62, -44, 124, 88, 8), day ? 'sky' : 'blue', { sw: 2.4, op: day ? 0.38 : 0.24 }) +
        P(rectD(-62, -44, 124, 88, 8), 'none', { s: day ? 'blueD' : 'blueL', sw: 2, op: 0.8, hatch: false, dash: '7 5' }) +
        circle(-30, -2, 17, 'none', { s: day ? 'ink' : 'blueL', sw: 1.8, op: 0.6, hatch: false, dash: '3 3' }) +
        circle(30, -2, 17, 'none', { s: day ? 'ink' : 'blueL', sw: 1.8, op: 0.6, hatch: false, dash: '3 3' }) +
        L('M-30 -2L-21 -11M30 -2L38 -12', day ? 'coral' : 'coralL', 2.4, { op: 0.85 }) +
        L('M-52 -34H52', day ? 'ink' : 'white', 2, { op: 0.4, dash: '5 4' }))
      if (!day) s += halo(228, 100, 64, 'blue', 0.55)
      // 闪光
      s += star4(282, 58, 12, day ? 'goldL' : 'goldL', 10, { sw: 1.8 })
      // 回旋恢复箭头
      s += ribbon('M262 158C252 176 232 186 208 184', day ? 'gold' : 'goldL', 3.2) + at(202, 184, 250, 1, L('M-8 -5L0 0L-8 5', day ? 'gold' : 'goldL', 3))
      // 被排除的三样
      const no = (x, txt) => at(x, 208, 0, 1, P(rectD(-24, -10, 48, 20, 5), day ? 'paper' : 'charcoal', { sw: 1.8, op: day ? 0.95 : 0.8 }) + `<text x="0" y="4.5" text-anchor="middle" font-family="${KAI}" font-size="11.5" font-weight="700" fill="${day ? '#6b5747' : '#b9c7e8'}">${txt}</text>`)
      s += L('M142 196L118 196', day ? 'ink' : 'white', 1.6, { op: 0.35, dash: '4 4' })
      s += no(292, '不复制')
      s += day ? kNote(k, 180, 228, '只记额外属性 · 下回合开始恢复 · 本场一次', { fs: 11.8, anchor: 'middle' }) : tagText(k, 180, 228, '快照 → 下回合恢复（1/场）', { fs: 10.8, w: 142, h: 21, fill: 'charcoal', c: '#bfeaff' })
      return s
    },
  },
  {
    id: 151, name: '终章索引', school: 'common', cost: 3, type: '技能', rarity: '传说', artKey: 'final-index',
    main: '从已用四系各选 1 张普通弃牌放牌顶 · 按点选顺序抽 2（每场一次）',
    effect: '从本战已用的四个知识系各选一张普通弃牌放到牌顶，按点选顺序抽两张，本场一次。',
    brief: '四种书签展开成整张航线，倒排索引由标签找到原文',
    tags: ['倒排索引', '终章', '四系', '按序抽牌'],
    fxNight: '四枚书签（珊瑚 / 蓝 / 薄荷 / 紫）从书脊向四方展开成一张航线，倒排索引的发光标签线把每枚书签连回原文，航线尽头亮起终章金星。',
    fxDay: '四张彩签钉在航线图四角，红铅笔把标签逐条牵回原文卡，航线末端盖着一枚「终章」金印。',
    extra(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ribbon, tape, ring } = k
      let s = ''
      const loop = 'M-24 366C-34 472 -4 566 92 602C190 636 318 626 398 586C432 570 440 520 430 474'
      if (day) {
        s += ribbon(loop, 'coral', 3.4) + ribbon('M-20 482C8 530 46 560 102 586', 'gold', 2.8)
        for (const [x, y, r, c] of [[-2, 540, 12, 'coral'], [397, 584, 11, 'blue'], [430, 474, 12, 'goldL'], [98, 588, 11, 'mint']]) {
          s += at(x, y, 0, 1, circle(0, 0, r, c, { sw: 2.2 }) + circle(0, 0, r * 0.42, 'paper', { sw: 1.4, hatch: false }))
        }
        s += tape(408, 400, 46, 13, 74, 'coralL') + tape(14, 538, 44, 12, -64, 'goldL')
        // 四角书签
        for (const [x, y, c, rot] of [[30, 560, 'coralL', -28], [384, 544, 'sky', 24], [58, 470, 'mintL', -18], [366, 470, 'lilacL', 18]]) {
          s += at(x, y, rot, 1, P(rectD(-9, -18, 18, 34, 3), c, { sw: 2 }) + L('M0 -12V10', 'ink', 1.4, { op: 0.35 }))
        }
        // 终章金印
        s += at(300, 604, -8, 1, circle(0, 0, 26, 'goldL', { sw: 2.4 }) + ring(0, 0, 20, 'coral', 2, { dash: '4 4', op: 0.8 }) + star4(0, 0, 11, 'coral', 0, { sw: 1.4 }))
        s += star4(430, 430, 13, 'goldL', 10, { sw: 2 }) + spark(30, 505, 4, 'gold') + spark(404, 612, 4, 'gold') + spark(412, 300, 3.4, 'coral')
        s += `<text x="430" y="508" text-anchor="middle" font-family="${KAI}" font-size="15" font-weight="700" fill="#8a5a1c" opacity=".9" transform="rotate(90 430 508)">终章</text>`
      } else {
        s += ribbon(loop, 'coral', 3.6) + ribbon('M-20 486C8 534 46 562 100 588', 'goldL', 2.8)
        for (const [x, y, r, c] of [[0, 544, 11, 'coral'], [397, 584, 10, 'blue'], [430, 474, 11, 'gold'], [100, 588, 10, 'mint']]) {
          s += at(x, y, 0, 1, halo(0, 0, r * 2.8, c, 0.8) + circle(0, 0, r, c, { sw: 2 }) + circle(0, 0, r * 0.4, 'white', { sw: 1, hatch: false }))
        }
        for (const [x, y, c, rot] of [[28, 566, 'coral', -28], [386, 548, 'blue', 24], [56, 470, 'mint', -18], [366, 466, 'lilac', 18]]) {
          s += at(x, y, rot, 1, halo(0, 0, 30, c, 0.6) + P(rectD(-8, -17, 16, 32, 3), c, { sw: 1.8, op: 0.8 }) + L('M0 -11V9', 'white', 1.4, { op: 0.6 }))
        }
        s += at(300, 604, -8, 1, halo(0, 0, 44, 'gold', 0.7) + circle(0, 0, 24, 'gold', { sw: 2.2, op: 0.8 }) + star4(0, 0, 11, 'white', 0, { sw: 1.2 }))
        s += star4(430, 428, 11, 'goldL', 10, { sw: 1.4 }) + star4(18, 500, 8, 'coralL', 0, { sw: 1.3 })
        s += spark(32, 506, 4, 'white') + spark(408, 612, 3.6, 'goldL') + spark(412, 300, 3.4, 'lilacL')
        s += L('M422 304Q438 320 430 338M20 384Q4 400 12 418', 'goldL', 1.8, { dash: '3 7', op: 0.55 })
        s += `<text x="430" y="510" text-anchor="middle" font-family="${KAI}" font-size="15" font-weight="700" fill="#ffe9b0" opacity=".9" transform="rotate(90 430 510)">终章</text>`
      }
      return s
    },
    scene(k) {
      const { day, P, L, at, circle, ring, rectD, spark, star4, halo, ribbon, pinDot } = k
      let s = ''
      if (!day) s += halo(180, 122, 104, 'gold', 0.48) + halo(104, 96, 50, 'coral', 0.42) + halo(256, 96, 50, 'blue', 0.42)
      // 底图：摊开的航线图
      s += at(180, 128, -2, 1,
        P(rectD(-104, -84, 208, 158, 8), day ? 'paper' : 'charcoal', { sw: 2.8, op: day ? 1 : 0.68 }) +
        ring(-58, 6, 46, day ? 'gold' : 'goldL', 1.6, { dash: '4 6', op: 0.4 }) + ring(58, 6, 46, day ? 'gold' : 'goldL', 1.6, { dash: '4 6', op: 0.4 }) +
        L('M-86 -60H86M-86 -46H40', day ? 'ink' : 'white', 1.6, { op: 0.3 }))
      // 航线：四枚书签 → 中央终章星
      const ends = [[110, 94, 'coral', 'Java'], [252, 90, 'blue', 'MySQL'], [112, 168, 'mint', 'Spring'], [250, 170, 'lilac', 'Redis']]
      for (const [x, y, c, label] of ends) {
        s += redThread(k, `M${x} ${y}C${(x + 180) / 2} ${(y + 122) / 2 - 10} ${(x + 180) / 2} 122 180 122`, 2.6, c === 'lilac' ? 'lilac' : c)
      }
      s += at(180, 122, 0, 1, circle(0, 0, 26, day ? 'gold' : 'gold', { sw: 2.6, hatch: false }) + star4(0, 0, 15, day ? 'paper' : 'charcoal', 0, { sw: 1.4 }))
      if (!day) s += halo(180, 122, 50, 'gold', 0.7)
      for (const [x, y, c, label] of ends) {
        s += at(x, y, 0, 1,
          P(rectD(-26, -34, 52, 68, 6), day ? 'paper' : 'cream', { sw: 2.2, op: day ? 1 : 0.78 }) +
          P(rectD(-8, -40, 16, 16, 3), c, { sw: 1.8, op: 0.95 }) +
          `<text x="0" y="11" text-anchor="middle" font-family="Georgia, serif" font-size="11.5" font-weight="700" fill="${day ? '#33241a' : '#2a1c3a'}">${label}</text>` +
          L('M-16 -12H16', day ? 'ink' : 'charcoal', 1.4, { op: 0.4 }))
      }
      s += day ? '' : tagText(k, 180, 48, 'INDEX → 四系各 1 张', { fs: 11, w: 118, h: 20, fill: 'charcoal', c: '#ffe9b0' })
      s += day ? kNote(k, 180, 222, '四系各选 1 张放牌顶 · 按点选顺序抽 2 · 本场一次', { fs: 11.6, anchor: 'middle' }) : tagText(k, 180, 216, '按点选顺序抽 2 · 1/场', { fs: 10.8, w: 128, h: 21, fill: 'charcoal', c: '#fff0c4' })
      s += spark(64, 66, 3.6, day ? 'goldD' : 'white') + spark(304, 190, 3.2, day ? 'coral' : 'white') + star4(320, 60, 7, day ? 'gold' : 'goldL', 0, { sw: 1.3 })
      return s
    },
  },
]

export const CARDS_C = COMMON.map(finishCard)
export { cardSvg, extraSvg }
