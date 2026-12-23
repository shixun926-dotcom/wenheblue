// 星海拾忆 · 第四弹「失序图书馆」· 卡牌 122–131（Spring）与 132–141（Redis）
import { KAI, redThread, pinDot, tagText, kNote, accents, cardSvg, extraSvg, finishCard } from './cardlib.mjs'

/* ============================== Spring 122–131 ============================== */
const SPRING = [
  {
    id: 122, name: '候选组件', school: 'spring', cost: 1, type: '能力', rarity: '普通', artKey: 'candidate-bean',
    main: '二选一：本场火力 +1 或装甲 +1（守上限）',
    effect: '二选一，本场火力 +1 或装甲 +1，遵守加成上限。',
    brief: '两个芽点共用一只花盆',
    tags: ['@Component', '候选', '二选一', '加成上限'],
    fxNight: '陶盆里伸出两株幼芽：左芽顶着珊瑚火力星，右芽托着蓝色小盾，两条虚线候选取其一。',
    fxDay: '一只牛皮花盆两株嫩芽，左贴「火力 +1」、右贴「装甲 +1」两张小签，铅笔圈出其一。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, sprout, shield, leaf } = k
      let s = ''
      if (!day) s += halo(132, 62, 64, 'coral', 0.45) + halo(228, 62, 64, 'blue', 0.45)
      // 花盆（底部居中）
      s += at(180, 40, 0, 1,
        P('M-58 60H58L44 124Q41 134 30 134H-30Q-41 134 -44 124Z', day ? 'kraft' : 'paper', { sw: 2.6, op: day ? 1 : 0.32 }) +
        P('M-64 50H64V66H-64Z', day ? 'coralL' : 'coral', { sw: 2.4, op: day ? 0.95 : 0.45 }) +
        L('M-44 132H44', 'gold', 2.2, { op: 0.6 }) +
        L('M-36 84H36L28 116H-28Z', day ? 'ink' : 'white', 1.4, { dash: '4 4', op: 0.35 }))
      // 两株候选芽
      s += sprout(148, 104, 1.35, day ? 'mint' : 'mint', day ? 'mintL' : 'mintL')
      s += sprout(212, 104, 1.35, day ? 'leaf' : 'leaf', day ? 'mintL' : 'mintL')
      // 火力星 / 装甲盾
      s += at(130, 54, -8, 1, circle(0, 0, 16, day ? 'coral' : 'coral', { sw: 2.2, hatch: false }) + star4(0, 0, 9, 'paper', 0, { sw: 1.2 }))
      s += at(230, 56, 8, 1, shield(0, 0, 0.62, 0, day ? 'blue' : 'blue', 'paper'))
      // 中间候选弧
      s += L('M180 94C170 84 156 76 142 70M180 94C190 84 204 76 218 70', day ? 'ink' : 'goldL', 2.4, { dash: '6 5', op: 0.75 })
      s += at(180, 100, 0, 1, circle(0, 0, 12, day ? 'gold' : 'gold', { sw: 2.2, hatch: false }) + `<text x="0" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="15" font-weight="700" fill="#3a2606">?</text>`)
      if (!day) s += halo(180, 100, 40, 'gold', 0.55)
      s += day ? tagText(k, 96, 196, '火力 +1', { fs: 12, w: 62, h: 22, fill: 'coralL', c: '#5a1810', rot: -4 }) + tagText(k, 264, 196, '装甲 +1', { fs: 12, w: 62, h: 22, fill: 'sky', c: '#1b4a5a', rot: 4 })
        : tagText(k, 96, 198, '攻击 +1', { fs: 11.5, w: 66, h: 22, fill: 'charcoal', c: '#ffc2a8' }) + tagText(k, 264, 198, '装甲 +1', { fs: 11.5, w: 66, h: 22, fill: 'charcoal', c: '#bfeaff' })
      s += day ? kNote(k, 180, 214, '只能选一个 · 不超上限', { fs: 12.5, anchor: 'middle' }) : spark(64, 66, 3.2, 'goldL') + spark(304, 70, 3, 'white')
      return s
    },
  },
  {
    id: 123, name: '首选装配', school: 'spring', cost: 0, type: '技能', rarity: '普通', artKey: 'primary-bean',
    main: '指定 1 组件 · 本轮只攻击生命最低的敌人',
    effect: '指定一个组件，本轮它只攻击生命最低的敌人。',
    brief: '一朵压着金星的绿花',
    tags: ['@Primary', '首选', '集火', '最低生命'],
    fxNight: '翠绿花朵被一朵金色星形镇纸压住花心，星芒余辉化作箭头指向右下的低血标记。',
    fxDay: '墨线绿花心口压一颗厚金星，铅笔箭头牵向「血最少的那只」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, star5, rays, halo, leaf } = k
      let s = ''
      if (!day) s += halo(178, 118, 104, 'mint', 0.45) + halo(178, 96, 60, 'gold', 0.4)
      // 花茎叶
      s += L('M180 130V204', day ? 'mintD' : 'mint', 6)
      s += at(150, 178, -42, 1.15, leaf(0, 0, 0, 1, day ? 'mint' : 'mint', { veins: true }))
      s += at(212, 184, 42, 1.15, leaf(0, 0, 0, 1, day ? 'mintL' : 'mintL', { veins: true }))
      // 绿花
      for (let i = 0; i < 8; i++) s += at(180, 118, i * 45 + 22, 1, P('M0 -6C-20 -24 -16 -56 0 -62C16 -56 20 -24 0 -6Z', i % 2 ? (day ? 'mint' : 'mint') : (day ? 'leaf' : 'mintL'), { sw: 2.2, op: day ? 0.95 : 0.42 }))
      s += circle(180, 118, 24, day ? 'mintL' : 'leaf', { sw: 2.4, op: day ? 0.95 : 0.45 })
      // 压在花心的金星
      s += at(180, 110, -10, 1.3, star5(0, 0, 26, day ? 'gold' : 'gold', 0, { sw: 2.6, op: day ? 1 : 0.62 }) + circle(0, 0, 8, 'goldL', { sw: 1.6, hatch: false }))
      s += day ? L('M148 126C160 140 200 140 214 126', 'ink', 2.4, { op: 0.6 }) : star4(180, 110, 14, 'white', 0, { sw: 1.5 })
      // 指向低血目标
      s += L('M252 140C278 150 294 162 304 180', day ? 'ink' : 'goldL', 2.8, { dash: '7 5', op: 0.8 }) + at(304, 180, 30, 1, L('M-9 -6L0 0L-9 6', day ? 'ink' : 'goldL', 3))
      s += at(304, 194, 0, 1, circle(0, 0, 14, day ? 'coralL' : 'coral', { sw: 2.2, hatch: false }) + L('M0 -7V7M-7 0H7', day ? '#7a2312' : '#fff5ea', 3))
      s += day ? kNote(k, 66, 66, '只打血最少的', { fs: 14 }) : tagText(k, 84, 60, '最低生命', { fs: 12, w: 64, h: 22, fill: 'charcoal', c: '#c6ffe3', rot: -3 })
      s += spark(300, 88, 3.4, day ? 'goldD' : 'goldL') + spark(62, 160, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 124, name: '限定符', school: 'spring', cost: 0, type: '技能', rarity: '普通', artKey: 'qualifier',
    main: '标记 1 名敌人 · 本回合组件只追踪它',
    effect: '标记敌人，本回合的组件只追踪它，手动攻击仍可切换。',
    brief: '绿线把同名标签牵到唯一插座',
    tags: ['@Qualifier', '限定符', '追踪', '标记'],
    fxNight: '三枚写着同名的标签悬在左侧，只有一条发光的绿线接到右侧唯一亮起的插座，另两个插座灰暗。',
    fxDay: '牛皮小牌用绿铅笔线牵到唯一插孔，其余两孔打上浅灰叉，旁注「本回合都追它」。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, halo, redThread: _r } = k
      let s = ''
      if (!day) s += halo(252, 124, 86, 'mint', 0.45)
      // 三个同名标签
      const label = (x, y, rot, lit) => at(x, y, rot, 1,
        P('M-46 -16H34L46 0L34 16H-46Z', lit ? (day ? 'mintL' : 'mint') : (day ? 'sand' : 'charcoal'), { sw: 2.2, op: day ? (lit ? 1 : 0.8) : (lit ? 0.55 : 0.45) }) +
        circle(-36, 0, 3.4, lit ? (day ? 'mintD' : 'mintD') : 'gray', { sw: 1.2, hatch: false }) +
        `<text x="-6" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="700" fill="${day ? '#1f4d33' : (lit ? '#083a26' : '#93a4c8')}">svc</text>`)
      s += label(92, 72, -4, true) + label(98, 124, 3, false) + label(92, 176, -2, false)
      // 三个插座（右侧）：只有中间亮
      const sock = (x, y, lit) => at(x, y, 0, 1,
        P(rectD(-20, -24, 40, 48, 8), lit ? (day ? 'goldL' : 'gold') : (day ? 'sand' : 'charcoal'), { sw: 2.4, op: day ? 1 : (lit ? 0.6 : 0.45) }) +
        circle(0, 0, 9, lit ? (day ? 'sky' : 'mintL') : (day ? 'paper' : 'charcoal'), { sw: 2, op: 1, hatch: false }) +
        L('M-6 -10H6', day ? 'ink' : 'ink', 1.6, { op: 0.5 }) +
        (lit ? '' : L('M-9 -9L9 9M9 -9L-9 9', day ? 'gray' : 'gray', 2.2, { op: 0.75 })))
      s += sock(286, 46, false) + sock(286, 124, true) + sock(286, 202, false)
      // 绿线
      const wire = day ? L('M132 72C180 56 214 92 252 116', 'ink', 7, { op: 0.85 }) + L('M132 72C180 56 214 92 252 116', day ? 'mint' : 'mint', 4)
        : L('M132 72C180 56 214 92 252 116', 'mintL', 6, { op: 0.95 }) + L('M132 72C180 56 214 92 252 116', 'white', 1.6, { op: 0.55 })
      s += wire
      s += L('M132 124C180 124 210 124 252 124', day ? 'gray' : 'gray', 2.2, { dash: '5 5', op: 0.55 }) + L('M132 176C180 176 210 150 252 132', day ? 'gray' : 'gray', 2.2, { dash: '5 5', op: 0.55 })
      if (!day) s += halo(286, 124, 44, 'mint', 0.6) + star4(286, 124, 9, 'white', 0, { sw: 1.4 })
      else s += L('M274 124l8 8l14 -16', 'ink', 3)
      s += day ? kNote(k, 60, 218, '同名标签只牵到唯一插座', { fs: 12.6 }) : tagText(k, 100, 212, 'name → 唯一插座', { fs: 11.5, kai: false, w: 106, h: 22, fill: 'charcoal', c: '#c6ffe3' })
      s += spark(304, 72, 3.2, day ? 'goldD' : 'goldL') + spark(64, 160, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 125, name: '懒初始化', school: 'spring', cost: 1, type: '能力', rarity: '稀有', artKey: 'lazy-init',
    main: '本轮不产组件 · 下次首次用技能时生成 2 个',
    effect: '本轮不产组件，下次首次使用技能时生成两个。',
    brief: '种子等到水滴落下才发芽',
    tags: ['@Lazy', '懒加载', '延迟初始化', '首次使用'],
    fxNight: '一粒种子卧在土上，斜上方一滴发光水珠将落未落，种子上方的芽影只以虚线预告，滴点处才算数。',
    fxDay: '种子躺在泥土格线上等雨，蓝色水珠用铅笔线牵着，虚线的幼芽旁注「等第一滴水才长」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, seed, sprout, leaf } = k
      let s = ''
      if (!day) s += halo(124, 68, 62, 'blue', 0.5) + halo(190, 152, 70, 'mint', 0.4)
      // 地面与土垄
      s += L('M56 192H304', day ? 'ink' : 'white', 2.4, { op: 0.4 })
      s += ell(190, 176, 96, 26, day ? 'kraft' : 'plum', { sw: 2.4, op: day ? 0.9 : 0.5 })
      s += L('M112 172C150 162 230 162 268 172', 'ink', 1.6, { op: 0.35, dash: '5 5' })
      // 种子
      s += at(190, 152, -16, 1.25, seed(0, 0, 1, 0, day ? 'mint' : 'mint', {}))
      s += L('M196 140q10 -4 18 2', 'ink', 2, { op: 0.5 })
      // 上方水滴
      s += at(124, 62, 0, 1, P('M0 -26C10 -12 18 0 18 10A18 18 0 1 1 -18 10C-18 0 -10 -12 0 -26Z', day ? 'sky' : 'blue', { sw: 2.4, op: day ? 0.95 : 0.55 }) + L('M-7 8Q-8 14 -2 18', 'white', 2.4, { op: 0.8 }))
      s += L('M124 88C124 112 132 136 152 150', day ? 'ink' : 'blueL', 2.4, { dash: '6 5', op: 0.75 })
      // 虚线芽影
      s += at(190, 138, 0, 1.15, `<g opacity="${day ? 0.5 : 0.55}">` +
        L('M0 0Q-3 -14 0 -28', 'mint', 3, { dash: '5 4' }) +
        L('M-1 -16C-8 -26 -20 -28 -26 -22C-18 -14 -8 -12 -1 -16ZM1 -22C8 -32 20 -34 26 -28C18 -20 8 -18 1 -22Z', 'mintL', 2.6, { dash: '4 4' }) + '</g>')
      s += day ? circle(160, 148, 4.4, 'mint', { sw: 1.4, hatch: false }) + circle(161, 154, 3.4, 'mint', { sw: 1.2, hatch: false }) : spark(156, 150, 3.4, 'mintL')
      // 状态注
      s += L('M214 112C244 96 268 86 288 78', day ? 'ink' : 'goldL', 2.4, { dash: '6 5', op: 0.7 })
      s += at(292, 76, -22, 1, circle(0, 0, 17, day ? 'gold' : 'gold', { sw: 2.2, hatch: false }) + `<text x="0" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="17" font-weight="700" fill="#3a2606">2</text>`)
      if (!day) s += halo(124, 60, 46, 'blue', 0.65)
      s += day ? kNote(k, 74, 218, '本轮不产 · 首用技能时长出 2 个', { fs: 12.6 }) : tagText(k, 96, 214, 'LAZY · 等第一滴水', { fs: 11.5, kai: false, w: 122, h: 22, fill: 'charcoal', c: '#c6ffe3' })
      s += spark(286, 140, 3.2, day ? 'blue' : 'white') + star4(66, 128, 5, day ? 'coral' : 'white', 0, { sw: 1.2 })
      return s
    },
  },
  {
    id: 126, name: '构造参数', school: 'spring', cost: 1, type: '能力', rarity: '稀有', artKey: 'constructor-args',
    main: '耗 1 组件 + 2 数据 · 本场扫描 +1，下回合起多抽 1（限一次）',
    effect: '消耗 1 组件与 2 数据，本场扫描 +1，从下回合开始额外抽一张，限一次。',
    brief: '两个零件插入构造图纸',
    tags: ['构造器注入', '构造参数', '扫描', '额外抽牌'],
    fxNight: '蓝格图纸上开着两个凹槽，一枚齿轮与一枚绿色插头正沿虚线滑入槽位，右上扫描星标加一。',
    fxDay: '蓝晒图纸上的两个卡槽，齿轮与插销用铅笔箭头指示装进去，胶带固定纸角。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, gear, tape, crystal } = k
      let s = ''
      if (!day) s += halo(180, 122, 100, 'mint', 0.38) + halo(240, 150, 56, 'blue', 0.35)
      // 蓝晒图纸
      s += at(178, 128, -3, 1,
        P(rectD(-94, -68, 188, 136, 5), day ? 'sky' : 'blueD', { sw: 2.6, op: day ? 0.9 : 0.42 }) +
        L('M-94 -46H94M-94 -22H94M-94 2H94M-94 26H94M-94 50H94M-70 -68V68M-46 -68V68M-22 -68V68M2 -68V68M26 -68V68M50 -68V68M74 -68V68', day ? 'ink' : 'white', 1.2, { op: 0.22 }) +
        // 两个凹槽
        P('M-62 -58H-8V-10H-62Z', day ? 'paper' : 'charcoal', { sw: 2.2, dash: '6 4', op: 0.9, hatch: false }) +
        P('M18 8H74V54H18Z', day ? 'paper' : 'charcoal', { sw: 2.2, dash: '6 4', op: 0.9, hatch: false }))
      // 待装零件：齿轮 → 上左槽；插头 → 下右槽
      s += at(102, 44, 0, 1.12, gear(0, 0, 24, 9, day ? 'gold' : 'gold', 12, { sw: 2.2, hubFill: 'coral' }))
      s += L('M112 62C104 74 92 82 80 86', day ? 'ink' : 'mintL', 3, { dash: '6 5', op: 0.8 }) + at(78, 87, 150, 1, L('M-9 -6L0 0L-9 6', day ? 'ink' : 'mintL', 3))
      s += at(258, 168, 0, 1,
        P(rectD(-26, -16, 40, 32, 6), day ? 'mint' : 'mint', { sw: 2.4, op: day ? 1 : 0.55 }) +
        P(rectD(10, -8, 22, 16, 3), day ? 'gold' : 'gold', { sw: 2, op: day ? 1 : 0.6 }) + L('M16 -3V3M22 -3V3', 'ink', 2))
      s += L('M226 152C208 140 192 128 176 114', day ? 'ink' : 'mintL', 3, { dash: '6 5', op: 0.8 }) + at(173, 111, -140, 1, L('M-9 -6L0 0L-9 6', day ? 'ink' : 'mintL', 3))
      // 扫描 +1 与多抽 1
      s += at(322, 62, 6, 1, circle(0, 0, 20, day ? 'gold' : 'gold', { sw: 2.4, hatch: false }) + star4(0, 0, 10, 'paper', 0, { sw: 1.2 }) + `<text x="0" y="26" text-anchor="middle" font-family="${KAI}" font-size="13" font-weight="700" fill="${day ? '#6b4a12' : '#ffe9b0'}">扫描 +1</text>`)
      s += at(314, 168, -4, 1, P(rectD(-26, -30, 38, 48, 4), day ? 'paper' : 'paper', { sw: 2, op: day ? 1 : 0.6 }) + L('M24 -16C40 -10 40 8 24 12', day ? 'ink' : 'white', 2.4) + L('M-16 -16H0M-16 -6H0M-16 4H-6', 'ink', 1.6, { op: 0.45 }) + `<text x="40" y="6" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="700" fill="${day ? '#a8391f' : '#c6ffe3'}">+1</text>`)
      if (!day) s += halo(322, 62, 46, 'gold', 0.55)
      s += day ? tape(88, 46, 38, 11, -26, 'goldL') + tape(276, 204, 38, 11, 20, 'coralL') + kNote(k, 92, 220, '耗 1 组件 + 2 数据 · 限一次', { fs: 12.4 })
        : tagText(k, 96, 216, '装配 → 多抽 1 · 限一次', { fs: 11.5, w: 136, h: 22, fill: 'charcoal', c: '#c6ffe3' })
      s += spark(70, 70, 3.2, day ? 'goldD' : 'goldL') + spark(290, 130, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 127, name: '作用域结束', school: 'spring', cost: 0, type: '技能', rarity: '稀有', artKey: 'scope-end',
    main: '撤销自己 1 项临时属性 · 按撤销量抽牌（最多 2）',
    effect: '撤销自己一项临时属性，按撤销量抽牌，最多两张。',
    brief: '圈内树叶随边界擦除而落下',
    tags: ['作用域', '生命周期', '撤销', '临时属性'],
    fxNight: '虚线圆圈边界正在擦除：上缘还亮、下缘变淡，圈内两片叶子正穿过断口飘落，卷起的擦痕像橡皮尾迹。',
    fxDay: '铅笔画的圆圈缺了一截，圈里的绿叶顺着缺口掉出来，旁注「出圈就撤掉」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, leaf, eraser } = k
      let s = ''
      if (!day) s += halo(150, 118, 88, 'mint', 0.4)
      // 虚线作用域圈（下半渐隐）
      s += at(150, 122, 0, 1,
        `<circle r="74" fill="none" stroke="${k.col(day ? 'mint' : 'mintL')}" stroke-width="3.4" stroke-dasharray="10 8" opacity=".85"/>` +
        `<circle r="74" fill="${k.col(day ? 'mintL' : 'mint')}" fill-opacity="${day ? 0.28 : 0.12}" stroke="none"/>`)
      // 缺口（下右）
      s += P('M186 170C202 176 216 188 222 198C210 196 194 188 184 180Z', day ? 'paper' : 'charcoal', { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.9 })
      // 圈内残留叶与掉出的叶
      s += at(124, 92, -30, 1.05, leaf(0, 0, 0, 1, day ? 'mint' : 'mint', { veins: true }))
      s += at(168, 120, 40, 0.92, leaf(0, 0, 0, 1, day ? 'leaf' : 'mintL', { veins: true }))
      s += at(198, 174, 96, 1, leaf(0, 0, 0, 1, day ? 'mint' : 'mint', { veins: true }))
      s += at(232, 206, 132, 0.9, leaf(0, 0, 0, 1, day ? 'mintL' : 'leaf', { veins: true }))
      s += L('M180 158C196 168 212 184 226 198', day ? 'ink' : 'white', 2.2, { dash: '5 5', op: 0.55 })
      // 擦除的橡皮与碎屑
      s += at(258, 96, 34, 0.86, eraser(0, 0, 64, 34, 0, day ? 'pink' : 'lilac', day ? 'lilac' : 'coral'))
      s += L('M206 86C214 70 232 58 250 54', day ? 'ink' : 'lilacL', 3, { dash: '7 6', op: 0.7 })
      s += circle(268, 128, 3.4, day ? 'gray' : 'lilacL', { sw: 1.2, hatch: false }) + circle(282, 142, 2.6, day ? 'gray' : 'white', { sw: 1, hatch: false }) + circle(250, 122, 2.8, day ? 'gray' : 'lilacL', { sw: 1, hatch: false })
      s += day ? kNote(k, 74, 220, '出圈 → 撤销该属性，按量抽牌', { fs: 12.6 }) : tagText(k, 96, 216, '出圈 · 撤销 1 项', { fs: 11.5, w: 100, h: 22, fill: 'charcoal', c: '#c6ffe3' })
      if (!day) s += halo(198, 174, 44, 'mint', 0.55) + spark(86, 70, 3.2, 'goldL') + spark(304, 190, 3, 'white')
      else s += spark(80, 66, 3.4, 'goldD') + star4(310, 186, 5, 'coral', 0, { sw: 1.2 })
      return s
    },
  },
  {
    id: 128, name: '环绕通知', school: 'spring', cost: 2, type: '能力', rarity: '史诗', artKey: 'around-advice',
    main: '下张技能前施加 1 次易伤 · 结算后抽 1',
    effect: '下张技能前施加 1 次易伤，结算后抽一张。',
    brief: '两瓣叶子夹住一枚齿轮',
    tags: ['@Around', 'AOP', '环绕通知', '前置 / 后置'],
    fxNight: '两片发光藤叶从左右包住中央齿轮，形成环绕括号；上方前置星标写「前」，下方后置星标写「后」，虚线弧绕过齿轮。',
    fxDay: '藤蔓画成一对括号把铜齿轮夹在中间，左上贴「前 · 易伤」、右下贴「后 · 抽 1」两张便签。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, gear, leaf, ribbon } = k
      let s = ''
      if (!day) s += halo(180, 122, 104, 'mint', 0.42) + halo(180, 122, 56, 'gold', 0.35)
      // 齿轮
      s += at(180, 122, 12, 1.1, gear(0, 0, 46, 10, day ? 'gold' : 'gold', 0, { sw: 2.4, hubFill: day ? 'coral' : 'coralL', hubR: 0.3 }))
      s += circle(180, 122, 16, day ? 'paper' : 'charcoal', { sw: 2.2 })
      s += star4(180, 122, 9, day ? 'coral' : 'goldL', 0, { sw: 1.3 })
      // 左右包夹的藤叶（两片大叶弯成环绕弧）
      const vineL = 'M136 36C74 62 60 128 96 184C108 198 128 204 146 200'
      const vineR = 'M224 36C286 62 300 128 264 184C252 198 232 204 214 200'
      s += L(vineL, day ? 'mintD' : 'mint', 5.4, { op: 0.95 }) + L(vineR, day ? 'mintD' : 'mint', 5.4, { op: 0.95 })
      if (!day) s += halo(180, 122, 96, 'mint', 0.28)
      s += at(118, 92, -58, 0.92, leaf(0, 0, 0, 1, day ? 'mint' : 'mint', { veins: true }))
      s += at(242, 92, 58, 0.92, leaf(0, 0, 0, 1, day ? 'mint' : 'mint', { veins: true }))
      s += at(114, 156, -120, 0.84, leaf(0, 0, 0, 1, day ? 'mintL' : 'mintL', { veins: true }))
      s += at(246, 156, 120, 0.84, leaf(0, 0, 0, 1, day ? 'mintL' : 'mintL', { veins: true }))
      // 环绕方向弧 + 前后标记
      s += L('M84 74C60 102 58 142 80 172', day ? 'ink' : 'goldL', 2.4, { dash: '7 6', op: 0.7 }) + at(80, 174, 150, 1, L('M-8 -5L0 0L-8 5', day ? 'ink' : 'goldL', 2.8))
      s += at(180, 34, 0, 1, tagText(k, 0, 0, day ? '前 · 易伤 +1' : '前 · 易伤', { fs: 12, w: day ? 84 : 68, h: 24, fill: day ? 'coralL' : 'charcoal', c: day ? '#5a1810' : '#ffc2a8' }))
      s += at(180, 218, 0, 1, tagText(k, 0, 0, day ? '后 · 抽 1' : '后 · 抽 1', { fs: 12, w: 70, h: 24, fill: day ? 'sky' : 'charcoal', c: day ? '#1b4a5a' : '#bfeaff' }))
      if (!day) s += spark(182, 34, 3.2, 'goldL') + spark(182, 216, 3, 'white')
      return s
    },
  },
  {
    id: 129, name: '事件队列', school: 'spring', cost: 1, type: '能力', rarity: '史诗', artKey: 'event-queue',
    main: '记录本回合前 2 次得数据 · 回合末每次生成 1 组件',
    effect: '记录本回合前两次获得数据的事件，回合末每次生成 1 组件。',
    brief: '种子排队沿水渠进入温室',
    tags: ['ApplicationEvent', '事件队列', '发布订阅', '组件'],
    fxNight: '一条发光的小水渠从左侧蜿蜒流进薄荷玻璃温室，三粒发光的种子沿线排成一列依次漂入，温室冒出一颗小齿轮。',
    fxDay: '钢笔水渠从纸边拐进温室小门，三颗种子排在渠里依次进门，门口便签写「先进先出」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, seed, gear } = k
      let s = ''
      if (!day) s += halo(256, 108, 96, 'mint', 0.42) + halo(110, 152, 60, 'gold', 0.32)
      // 水渠（蜿蜒）
      const ch = 'M40 180C72 150 96 192 130 172C162 152 180 120 212 128C236 134 240 120 248 112'
      s += L(ch, day ? 'ink' : 'blue', 22, { op: 0.35 }) + L(ch, day ? 'blueL' : 'blueL', 14, { op: 0.75 })
      s += L(ch, 'white', 3, { dash: '10 9', op: 0.6 })
      // 排队种子
      const seeds = [[70, 166, -10, '1'], [116, 180, 8, '2'], [160, 156, -4, '3']]
      for (const [x, y, r, n] of seeds) {
        s += at(x, y, r, 0.5, seed(0, 0, 1, 0, day ? 'mint' : 'gold', { rm: n }))
        s += at(x, y - 26, 0, 1, circle(0, 0, 9, day ? 'paper' : 'charcoal', { sw: 1.8, hatch: false, op: day ? 1 : 0.85 }) +
          `<text x="0" y="4" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="700" fill="${day ? '#286849' : '#ffe9b0'}">${n}</text>`)
      }
      // 温室
      s += at(258, 116, 0, 1,
        P('M-42 0H42V54H-42Z', day ? 'mintL' : 'mint', { sw: 2.4, op: day ? 0.82 : 0.32, hatch: false }) +
        P('M-48 -2L0 -48L48 -2Z', day ? 'mintL' : 'mint', { sw: 2.4, op: day ? 0.82 : 0.32, hatch: false }) +
        L('M-42 0H42V54H-42ZM-48 -2L0 -48L48 -2ZM0 -48V54M-22 -2V54M22 -2V54M-42 22H42', day ? 'ink' : 'white', 2.2, { op: 0.7 }) +
        P(rectD(-13, 26, 26, 28, 2), day ? 'paper' : 'charcoal', { sw: 2, op: 0.9 }))
      s += at(258, 146, 0, 0.9, gear(0, 0, 12, 8, day ? 'gold' : 'goldL', 0, { sw: 1.8, hubFill: 'coral' }))
      s += L('M208 112C220 108 228 108 236 110', day ? 'ink' : 'mintL', 2.4, { dash: '5 4', op: 0.8 }) + at(238, 110, 10, 1, L('M-8 -5L0 0L-8 5', day ? 'ink' : 'mintL', 2.6))
      s += L('M270 150C280 172 264 190 286 204', day ? 'ink' : 'mintL', 2.4, { dash: '6 5', op: 0.7 }) + at(288, 206, -150, 1, circle(0, 0, 13, day ? 'gold' : 'gold', { sw: 2.2, hatch: false }) + L('M0 -5L7 4H-7Z', day ? 'paper' : 'charcoal', 1.2))
      if (!day) s += halo(258, 110, 76, 'mint', 0.5) + star4(258, 72, 8, 'white', 0, { sw: 1.4 })
      s += day ? tagText(k, 96, 62, '前 2 次得数据 · 各记一次', { fs: 12, w: 150, h: 24, fill: 'goldL', c: '#5a3d10', rot: -3 }) + kNote(k, 104, 220, '回合末：每次生成 1 组件', { fs: 12.4 })
        : tagText(k, 106, 60, 'QUEUE · 先进先出', { fs: 11.5, kai: false, w: 116, h: 22, fill: 'charcoal', c: '#c6ffe3', rot: -3 }) + `<text x="120" y="220" text-anchor="middle" font-family="${KAI}" font-size="12.4" fill="#ffe9b0">回合末每次 → 1 组件</text>`
      s += spark(60, 100, 3.2, day ? 'goldD' : 'goldL') + spark(318, 190, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 130, name: '销毁回调', school: 'spring', cost: 1, type: '能力', rarity: '史诗', artKey: 'destroy-callback',
    main: '本场下次主动消耗组件时 · 每个回收 1 数据（最多 5）',
    effect: '本场下一次主动消耗组件时，每个回收 1 数据，最多 5 点。',
    brief: '拆下的旧叶脉变成蓝色晶片',
    tags: ['@PreDestroy', '销毁回调', '资源回收', '数据'],
    fxNight: '左侧褪色的旧叶只剩发光叶脉骨架，沿虚线箭头拆解成右侧三枚蓝水晶碎片，碎片间升起数据光点。',
    fxDay: '干枯的叶脉标本旁摆着几枚天蓝晶片，铅笔箭头与「用完 → 拆件回收」便签。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, leaf, crystal } = k
      let s = ''
      if (!day) s += halo(100, 126, 80, 'mint', 0.4) + halo(258, 120, 90, 'blue', 0.5)
      // 旧叶脉骨架（左）
      s += at(100, 132, -14, 1,
        P('M0 0C-40 -32 -44 -86 0 -122C44 -86 40 -32 0 0Z', day ? 'sand' : 'charcoal', { sw: 2.4, op: day ? 0.85 : 0.45 }) +
        L('M0 -4V-116M0 -30L-28 -46M0 -30L28 -46M0 -54L-24 -70M0 -54L24 -70M0 -78L-16 -92M0 -78L16 -92M0 -12L-14 -2M0 -12L14 -2', day ? 'ink' : 'mintL', 2.6, { op: 0.85 }) +
        L('M0 -20V-110', day ? 'paper' : 'white', 1.6, { op: 0.6 }))
      // 拆解箭头
      s += L('M156 112C176 96 196 96 210 112', day ? 'ink' : 'goldL', 3.2, { dash: '8 6', op: 0.85 }) + at(212, 114, 24, 1, L('M-10 -6L0 0L-10 6', day ? 'ink' : 'goldL', 3.2))
      s += at(184, 82, 0, 1, `<text text-anchor="middle" font-family="${KAI}" font-size="13" font-weight="700" fill="${day ? '#6b5747' : '#ffe9b0'}">拆件</text>`)
      // 蓝色晶片（右）
      s += at(238, 110, -14, 1, crystal(0, 0, 30, 52, 0, day ? 'blue' : 'blue', { op: day ? 0.88 : 0.45 }))
      s += at(282, 132, 16, 1, crystal(0, 0, 26, 44, 0, day ? 'blueL' : 'blueL', { op: day ? 0.88 : 0.42 }))
      s += at(262, 166, -6, 1, crystal(0, 0, 20, 32, 0, day ? 'sky' : 'sky', { op: day ? 0.88 : 0.42 }))
      if (!day) s += halo(258, 130, 70, 'blue', 0.6)
      // 数据光点
      s += at(320, 72, 0, 1, circle(0, 0, 15, day ? 'gold' : 'gold', { sw: 2.2, hatch: false }) + `<text x="0" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="15" font-weight="700" fill="#3a2606">+1</text>`)
      s += L('M298 82C288 92 280 100 276 108', day ? 'ink' : 'goldL', 2.2, { dash: '5 4', op: 0.7 })
      s += at(88, 196, 0, 1, circle(0, 0, 13, day ? 'goldL' : 'mintL', { sw: 2, hatch: false }) + star4(0, 0, 6, day ? 'coral' : 'mint', 0, { sw: 1.1 }))
      s += day ? kNote(k, 110, 214, '每个消耗掉的组件 → 回收 1 数据（至多 5）', { fs: 12.2 }) : tagText(k, 110, 212, 'DESTROY → 回收', { fs: 11.5, kai: false, w: 112, h: 22, fill: 'charcoal', c: '#bfeaff' })
      s += spark(70, 74, 3.2, day ? 'goldD' : 'white') + spark(300, 190, 3, day ? 'blue' : 'white')
      return s
    },
  },
  {
    id: 131, name: '容器重建', school: 'spring', cost: 3, type: '技能', rarity: '传说', artKey: 'context-rebuild',
    main: '重置额外属性与组件 · 按撤销量重分至多 5 点火力 / 装甲（每场一次）',
    effect: '重置全部额外属性和组件，按撤销量重新分配最多 5 点火力或装甲，本场一次。',
    brief: '玻璃温室摊成零件图再合拢',
    tags: ['refresh', '容器重建', '重置', '重新分配'],
    fxNight: '玻璃温室先摊成七块发光线框零件，沿金色弧线重新收拢，合拢瞬间星芒从屋脊炸开。',
    fxDay: '描图纸上的温室被拆成屋顶、框架、底座几片，铅笔箭头把它们合回一座薄荷玻璃房。',
    extra(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ribbon, tape, leaf } = k
      let s = ''
      const loop = 'M-24 366C-34 470 -4 566 90 602C186 636 318 628 398 588C432 570 440 522 430 476'
      if (day) {
        s += ribbon(loop, 'mintD', 3.4) + ribbon('M-20 494C8 540 46 568 100 590', 'gold', 2.8)
        for (const [x, y, r] of [[-2, 544, 11], [397, 588, 10]]) s += at(x, y, 0, 1, circle(0, 0, r, 'gold', { sw: 2.2 }) + circle(0, 0, r * 0.44, 'paper', { sw: 1.4, hatch: false }))
        s += at(430, 476, 0, 1, circle(0, 0, 12, 'mint', { sw: 2.2 }) + star4(0, 0, 5.5, 'paper', 0, { sw: 1.2 }))
        s += tape(410, 406, 44, 12, 74, 'coralL') + tape(14, 540, 42, 11, -64, 'goldL')
        s += at(22, 566, -34, 1.05, leaf(0, 0, 0, 0.9, 'mint', { veins: true }) + leaf(10, 8, 96, 0.7, 'mintL'))
        s += at(392, 566, 34, 1.05, leaf(0, 0, 0, 0.9, 'mintL', { veins: true }) + leaf(-10, 8, -96, 0.7, 'leaf'))
        s += star4(426, 448, 13, 'goldL', 10, { sw: 2 }) + circle(18, 612, 9, 'coralL', { sw: 1.8 })
        s += spark(30, 512, 4, 'gold') + spark(404, 614, 4, 'gold') + spark(412, 300, 3.4, 'coral')
        s += `<text x="430" y="494" text-anchor="middle" font-family="${KAI}" font-size="15" font-weight="700" fill="#286849" opacity=".9" transform="rotate(90 430 494)">重建</text>`
      } else {
        s += ribbon(loop, 'mint', 3.4) + ribbon('M-20 496C8 540 46 568 98 590', 'goldL', 2.6)
        for (const [x, y, r] of [[0, 546, 10], [397, 588, 9]]) s += at(x, y, 0, 1, halo(0, 0, r * 2.6, 'mint', 0.8) + circle(0, 0, r, 'mint', { sw: 2 }) + circle(0, 0, r * 0.4, 'white', { sw: 1, hatch: false }))
        s += at(430, 476, 0, 1, halo(0, 0, 36, 'gold', 0.6) + circle(0, 0, 10, 'gold', { sw: 1.8 }) + star4(0, 0, 5.5, 'white', 0, { sw: 1.1 }))
        s += star4(426, 446, 10, 'goldL', 10, { sw: 1.4 }) + star4(18, 614, 8, 'mintL', 0, { sw: 1.3 })
        s += at(22, 566, -34, 1, circle(0, 0, 16, 'mint', { sw: 2, op: 0.5 }) + star4(0, 0, 8, 'white', 0, { sw: 1.2 }))
        s += at(392, 566, 34, 1, circle(0, 0, 16, 'gold', { sw: 2, op: 0.5 }) + star4(0, 0, 8, 'white', 0, { sw: 1.2 }))
        s += spark(32, 504, 4, 'goldL') + spark(408, 612, 3.6, 'mintL') + spark(412, 300, 3.4, 'white')
        s += L('M422 320Q438 336 430 354M20 384Q4 400 12 418', 'mintL', 1.8, { dash: '3 7', op: 0.5 })
        s += `<text x="430" y="496" text-anchor="middle" font-family="${KAI}" font-size="15" font-weight="700" fill="#c6ffe3" opacity=".9" transform="rotate(90 430 496)">重建</text>`
      }
      return s
    },
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, gear, tape } = k
      let s = ''
      if (!day) s += halo(180, 122, 104, 'mint', 0.45) + halo(180, 100, 64, 'gold', 0.38)
      // 摊开的玻璃温室零件（左、上、下）
      const part = (x, y, rot, d, fill) => at(x, y, rot, 1, P(d, fill, { sw: 2.2, op: day ? 0.8 : 0.35 }) + L(d, day ? 'ink' : 'white', 1.8, { op: 0.45 }))
      s += part(86, 92, -16, 'M-38 24L0 -30L38 24Z', day ? 'mintL' : 'mint')
      s += part(64, 156, 8, 'M-26 -22H26V44H-26Z', day ? 'mintL' : 'mint')
      s += part(104, 206, -6, 'M-36 -8H36V16H-36Z', day ? 'kraft' : 'charcoal')
      s += part(268, 84, 14, 'M-24 -30H24V30H-24Z', day ? 'sky' : 'mint')
      s += part(292, 150, -8, 'M0 -26L32 -6L0 14L-32 -6Z', day ? 'sky' : 'mint')
      // 中央合拢的温室
      s += at(180, 132, 0, 1.18,
        P('M-44 0H44V52H-44Z', day ? 'mintL' : 'mint', { sw: 2.6, op: day ? 0.85 : 0.34 }) +
        P('M-50 -2L0 -50L50 -2Z', day ? 'sky' : 'sky', { sw: 2.6, op: day ? 0.8 : 0.32 }) +
        L('M-44 0H44V52H-44ZM-50 -2L0 -50L50 -2ZM0 -50V52M-22 -2V52M22 -2V52M-44 24H44', day ? 'ink' : 'white', 2.4, { op: 0.7 }) +
        P(rectD(-12, 26, 24, 26, 2), day ? 'paper' : 'charcoal', { sw: 2, op: 0.9 }))
      // 合拢箭头
      for (const d of ['M128 100C144 108 154 116 160 124', 'M136 204C150 188 156 174 160 162', 'M236 94C220 102 208 112 200 120', 'M240 152C226 150 214 148 204 146']) {
        s += L(d, day ? 'ink' : 'goldL', 2.6, { dash: '6 5', op: 0.8 })
      }
      s += at(180, 68, 0, 1, circle(0, 0, 15, day ? 'gold' : 'gold', { sw: 2.2, hatch: false }) + `<text x="0" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="700" fill="#3a2606">5</text>`)
      s += at(250, 200, 0, 0.8, gear(0, 0, 12, 8, day ? 'gold' : 'goldL', 0, { sw: 1.8, hubFill: 'coral' }))
      if (!day) s += halo(180, 120, 78, 'mint', 0.55) + star4(180, 84, 11, 'white', 0, { sw: 1.6 })
      else s += L('M160 92l8 8l14 -16', 'ink', 3) + tape(88, 46, 38, 11, -28, 'goldL') + tape(280, 52, 38, 11, 24, 'coralL')
      s += day ? kNote(k, 92, 222, '重置额外属性与组件 · 按撤销量重分至多 5 点', { fs: 12.2 }) : tagText(k, 100, 218, 'refresh() · 整场一次', { fs: 11.5, kai: false, w: 116, h: 22, fill: 'charcoal', c: '#c6ffe3' })
      s += spark(62, 70, 3.2, day ? 'goldD' : 'goldL') + spark(310, 196, 3, day ? 'coral' : 'white')
      return s
    },
  },
]

/* ============================== Redis 132–141 ============================== */
const REDIS = [
  {
    id: 132, name: '剩余寿命', school: 'redis', cost: 0, type: '技能', rarity: '普通', artKey: 'ttl',
    main: '查看目标毒层 · 若只剩 1 层则补到 3 层',
    effect: '查看目标中毒层数，若只剩 1 层，补到 3 层。',
    brief: '一滴紫墨悬在沙漏颈部',
    tags: ['TTL', '剩余寿命', '倒计时', '补毒'],
    fxNight: '紫晶沙漏的细颈处悬着一滴将落未落的紫墨，下腔只剩一点墨面，瓶颈泛起 TTL 微光。',
    fxDay: '玻璃沙漏里一滴紫墨卡在颈部，下腔浅薄一层，铅笔注「只剩 1 滴 → 补到 3」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, crystal } = k
      let s = ''
      if (!day) s += halo(180, 124, 100, 'lilac', 0.5)
      // 沙漏上下盖
      s += P(rectD(110, 32, 140, 14, 4), day ? 'gold' : 'gold', { sw: 2.4, op: day ? 1 : 0.6 }) + P(rectD(110, 202, 140, 14, 4), day ? 'gold' : 'gold', { sw: 2.4, op: day ? 1 : 0.6 })
      s += P('M118 46H122V202H118Z', day ? 'goldL' : 'goldL', { sw: 1.8, op: 0.7 }) + P('M238 46H242V202H238Z', day ? 'goldL' : 'goldL', { sw: 1.8, op: 0.7 })
      // 玻璃
      s += P('M128 46H232C232 80 206 104 188 108V134C206 138 232 162 232 202H128C128 162 154 138 172 134V108C154 104 128 80 128 46Z', day ? 'sky' : 'sky', { sw: 2.6, op: day ? 0.35 : 0.16 })
      s += L('M128 46H232C232 80 206 104 188 108V134C206 138 232 162 232 202H128C128 162 154 138 172 134V108C154 104 128 80 128 46Z', day ? 'ink' : 'blueL', 2.6)
      // 上腔残墨 + 下腔薄层墨
      s += P('M136 54H224C222 74 204 92 190 100H170C156 92 138 74 136 54Z', day ? 'lilac' : 'lilac', { sw: 1.6, op: day ? 0.75 : 0.5 })
      s += P('M132 198C136 176 160 160 180 154C200 160 224 176 228 198Z', day ? 'lilac' : 'lilac', { sw: 1.8, op: day ? 0.8 : 0.55 })
      s += L('M136 188C158 178 202 178 224 188', 'white', 2.2, { op: 0.55 })
      // 颈部悬滴
      s += at(180, 120, 0, 1, P('M0 -14C6 -6 10 0 10 6A10 10 0 1 1 -10 6C-10 0 -6 -6 0 -14Z', day ? 'lilacD' : 'lilacL', { sw: 2, op: day ? 0.95 : 0.85 }) + L('M-4 4Q-5 8 -1 10', 'white', 2, { op: 0.8 }))
      s += day ? L('M196 116l8 -6M198 126l10 2', 'ink', 1.8, { dash: '3 3', op: 0.5 }) : star4(180, 120, 8, 'white', 0, { sw: 1.4 })
      if (!day) s += halo(180, 124, 62, 'lilac', 0.6)
      // 刻度提示 1→3
      s += at(276, 92, 4, 1, tagText(k, 0, 0, '1 → 3', { fs: 13, w: 56, h: 24, fill: day ? 'goldL' : 'charcoal', c: day ? '#5a3d10' : '#ead8ff' }))
      s += L('M262 100C250 106 240 110 228 114', day ? 'ink' : 'goldL', 2.2, { dash: '5 4', op: 0.7 })
      s += day ? kNote(k, 78, 222, '只剩 1 层 → 补到 3 层', { fs: 12.6 }) : tagText(k, 100, 220, 'TTL 只剩 1 → 3', { fs: 11.5, w: 96, h: 22, fill: 'charcoal', c: '#ead8ff' })
      s += at(268, 166, 0, 1, circle(0, 0, 10, day ? 'lilac' : 'lilac', { sw: 2, hatch: false }) + circle(0, 0, 3.6, 'paper', { sw: 1.2, hatch: false }))
      s += spark(92, 76, 3.2, day ? 'goldD' : 'goldL') + spark(300, 190, 3, day ? 'lilac' : 'white')
      return s
    },
  },
  {
    id: 133, name: '惰性过期', school: 'redis', cost: 1, type: '技能', rarity: '普通', artKey: 'lazy-expire',
    main: '挂 2 回合标记 · 下次命中才爆 3 层毒，过期则移除',
    effect: '挂一个两回合标记，下次命中才引爆成 3 层毒，过期则移除。',
    brief: '封蜡在被触碰时裂开',
    tags: ['惰性过期', 'Lazy Expire', '封蜡', '引爆'],
    fxNight: '一封盖着紫色火漆的信封静静躺着，一枚发光图钉轻触封蜡，裂纹沿蜡面绽开，缝里透出毒光。',
    fxDay: '牛皮信封上的火漆印被指尖一按裂开几道墨线，便签写「不碰不爆 · 过期就清」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, rays, halo, envelope, ribbon } = k
      let s = ''
      if (!day) s += halo(164, 128, 84, 'lilac', 0.45) + halo(224, 116, 56, 'mint', 0.35)
      // 信封（横放）
      s += at(156, 130, -6, 1.6,
        P(rectD(-52, -34, 104, 68, 5), day ? 'cream' : 'paper', { sw: 2.6, op: day ? 1 : 0.66 }) +
        L('M-52 -34L0 4L52 -34', day ? 'ink' : 'ink', 2, { op: 0.55 }) +
        L('M-20 -12H18M-12 0H12', day ? 'ink' : 'ink', 1.6, { op: 0.4 }))
      // 火漆封蜡（中心偏右）
      s += at(206, 116, 0, 1,
        circle(0, 0, 26, day ? 'lilac' : 'lilac', { sw: 2.6, op: day ? 0.95 : 0.6 }) +
        circle(2, 2, 26, day ? 'lilacD' : 'lilacD', { sw: 2, op: day ? 0.55 : 0.45 }) +
        circle(0, 0, 18, day ? 'lilac' : 'lilacL', { sw: 2, op: day ? 0.95 : 0.45 }) +
        star4(0, 0, 9, day ? 'paper' : 'paper', 0, { sw: 1.2 }))
      // 裂纹
      s += L('M196 100L204 110L198 118L208 124M214 104L210 114L218 122', day ? 'ink' : 'white', 2.6) + L('M202 126L194 132L200 138', day ? 'ink' : 'white', 2.2)
      // 触碰的图钉
      s += pinDot(k, 232, 96, 7, 'mint')
      s += L('M232 104C226 108 220 112 214 118', day ? 'ink' : 'mintL', 2.4, { dash: '4 4', op: 0.75 })
      // 2 回合刻度小钟
      s += at(90, 74, -6, 1, circle(0, 0, 22, day ? 'paper' : 'charcoal', { sw: 2.2, hatch: false }) + circle(0, 0, 16, 'none', { sw: 0, noInk: true, noStroke: true, hatch: false }) + L('M0 0V-12M0 0L10 4', day ? 'coral' : 'coralL', 2.6) + `<text x="0" y="36" text-anchor="middle" font-family="${KAI}" font-size="13" font-weight="700" fill="${day ? '#5b3f8e' : '#ead8ff'}">2 回合</text>`)
      if (!day) s += halo(206, 116, 52, 'lilac', 0.6) + rays(206, 116, 30, 44, 8, 'mintL', 2, { op: 0.7 }) + spark(236, 144, 4, 'mintL')
      else s += rays(206, 116, 30, 42, 8, 'goldD', 1.8, { op: 0.65 })
      // 毒滴
      s += at(266, 172, 0, 1, P('M0 -14C7 -5 11 1 11 8A11 11 0 1 1 -11 8C-11 1 -7 -5 0 -14Z', day ? 'mintD' : 'mintL', { sw: 2, op: day ? 0.9 : 0.7 }) + L('M-4 12H4', 'ink', 2, { op: 0.7 }))
      s += day ? tagText(k, 92, 62, '不碰不爆 · 过期就清', { fs: 11.5, w: 118, h: 22, fill: 'paper', c: '#5b3f8e', rot: -3 }) : tagText(k, 100, 208, '命中 → 3 层毒', { fs: 11.5, w: 84, h: 22, fill: 'charcoal', c: '#c6ffe3' })
      s += day ? kNote(k, 268, 212, '过期则移除', { fs: 12, c: '#8a8f96' }) : spark(72, 160, 3.2, 'goldL')
      return s
    },
  },
  {
    id: 134, name: '集合交集', school: 'redis', cost: 1, type: '技能', rarity: '普通', artKey: 'sinter',
    main: '找出手牌与弃牌共有的牌名 · 取回 1 张对应弃牌',
    effect: '找出手牌与弃牌共有的一种牌名，取回一张对应弃牌。',
    brief: '重叠圆环夹住同一颗星',
    tags: ['SINTERSTORE', '交集', 'SINTER', '取回'],
    fxNight: '珊瑚环与紫环相交，交叠的叶形区被星辉填满，同一颗金星被两环同时夹在正中。',
    fxDay: '两枚水彩圆环交叠处托着一颗金箔星，两边的便签分别写「手牌」与「弃牌」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, star5, halo, ring, ribbon } = k
      let s = ''
      if (!day) s += halo(130, 122, 82, 'coral', 0.42) + halo(230, 122, 82, 'lilac', 0.42)
      s += at(130, 122, 0, 1, circle(0, 0, 66, day ? 'coralL' : 'coral', { sw: 3.4, op: day ? 0.35 : 0.18 }) + ring(0, 0, 66, day ? 'coral' : 'coralL', 4.6, { op: 0.92 }))
      s += at(230, 122, 0, 1, circle(0, 0, 66, day ? 'lilacL' : 'lilac', { sw: 3.4, op: day ? 0.35 : 0.18 }) + ring(0, 0, 66, day ? 'lilacD' : 'lilacL', 4.6, { op: 0.92 }))
      s += P('M180 70C206 92 206 152 180 174C154 152 154 92 180 70Z', day ? 'gold' : 'gold', { sw: 2.2, op: day ? 0.5 : 0.3 })
      // 中央星星
      s += at(180, 122, -8, 1.2, star5(0, 0, 26, day ? 'gold' : 'goldL', 0, { sw: 2.4, op: day ? 1 : 0.7 }) + circle(0, 0, 7, day ? 'coral' : 'coral', { sw: 1.4, hatch: false }))
      s += L('M96 104C118 96 140 100 158 110M264 104C242 96 220 100 202 110', day ? 'ink' : 'goldL', 2.2, { dash: '6 5', op: 0.75 })
      if (!day) s += halo(180, 122, 60, 'gold', 0.65) + star4(180, 122, 12, 'white', 0, { sw: 1.4 })
      s += at(72, 186, -4, 1, tagText(k, 0, 0, '手牌', { fs: 13, kai: true, w: 48, h: 24, fill: day ? 'coralL' : 'charcoal', c: day ? '#5a1810' : '#ffc2a8' }))
      s += at(288, 186, 4, 1, tagText(k, 0, 0, '弃牌', { fs: 13, kai: true, w: 48, h: 24, fill: day ? 'lilacL' : 'charcoal', c: day ? '#3b2a5c' : '#ead8ff' }))
      s += day ? kNote(k, 180, 216, '同名 → 取回弃牌里的一张', { fs: 12.6, anchor: 'middle' }) : tagText(k, 180, 212, 'SINTER · 共有牌名', { fs: 11.5, kai: false, w: 124, h: 22, fill: 'charcoal', c: '#fff0c4' })
      s += spark(64, 62, 3.2, day ? 'goldD' : 'white') + spark(300, 66, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 135, name: '列表左推', school: 'redis', cost: 0, type: '技能', rarity: '稀有', artKey: 'lpush',
    main: '把 1 张手牌放到队首 · 抽队尾 1 张',
    effect: '把手中一张牌放到队首，抽队尾一张牌。',
    brief: '双头纸轨，一端推入另一端滑出',
    tags: ['LPUSH', 'RPOP', '双端列表', '队首 / 队尾'],
    fxNight: '一条两端开槽的发光纸轨横贯画面，左端红牌被推入、右端蓝牌顺势滑出，三节车厢节点保持线性顺序。',
    fxDay: '牛皮纸导轨上左塞右滑，珊瑚色与蓝色两张牌带着铅笔速度线，旁注「一头进一头出」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, tape } = k
      let s = ''
      if (!day) s += halo(92, 122, 70, 'coral', 0.42) + halo(268, 122, 70, 'blue', 0.42)
      // 纸轨
      s += P(rectD(62, 134, 236, 26, 8), day ? 'kraft' : 'charcoal', { sw: 2.6, op: day ? 1 : 0.6 })
      s += L('M84 147H276', day ? 'ink' : 'white', 2.2, { dash: '8 7', op: 0.5 })
      // 中间三节节点
      for (let i = 0; i < 3; i++) {
        s += at(140 + i * 40, 118, 0, 1,
          P(rectD(-14, -18, 28, 34, 5), day ? (i === 1 ? 'goldL' : 'paper') : (i === 1 ? 'gold' : 'paper'), { sw: 2.2, op: day ? 1 : (i === 1 ? 0.55 : 0.42) }) +
          circle(0, 18, 5, day ? 'charcoal' : 'silver', { sw: 1.6, hatch: false }))
      }
      // 左端推入的珊瑚牌
      s += at(86, 104, -10, 1,
        P(rectD(-30, -38, 60, 76, 6), day ? 'coral' : 'coral', { sw: 2.6, op: day ? 1 : 0.6 }) +
        star4(0, -16, 8, day ? 'paper' : 'goldL', 0, { sw: 1.2 }) + L('M-16 4H16M-16 14H10', day ? 'ink' : 'white', 1.8, { op: 0.5 }))
      s += L('M34 112C44 114 50 118 56 122M30 96C44 98 54 104 60 110', day ? 'ink' : 'coralL', 2.6, { op: 0.8 }) + at(60, 124, 20, 1, L('M-8 -5L0 0L-8 5', day ? 'ink' : 'coralL', 2.8))
      // 右端滑出的天蓝牌
      s += at(290, 100, 12, 1,
        P(rectD(-28, -36, 56, 72, 6), day ? 'sky' : 'blue', { sw: 2.6, op: day ? 1 : 0.55 }) +
        star4(0, -14, 7, day ? 'coral' : 'white', 0, { sw: 1.2 }) + L('M-14 6H14M-14 16H8', day ? 'ink' : 'white', 1.8, { op: 0.5 }))
      s += L('M320 92C310 94 302 98 294 104M326 108C314 110 304 114 296 118', day ? 'ink' : 'blueL', 2.6, { op: 0.8 }) + at(294, 104, 196, 1, L('M-8 -5L0 0L-8 5', day ? 'ink' : 'blueL', 2.8))
      // 方向标签
      s += at(74, 60, -6, 1, tagText(k, 0, 0, 'LPUSH · 队首', { fs: 11.5, w: 84, h: 22, fill: day ? 'coralL' : 'charcoal', c: day ? '#5a1810' : '#ffc2a8' }))
      s += at(284, 58, 6, 1, tagText(k, 0, 0, 'RPOP · 队尾', { fs: 11.5, w: 86, h: 22, fill: day ? 'sky' : 'charcoal', c: day ? '#1b4a5a' : '#bfeaff' }))
      s += at(180, 196, 0, 1, `<text text-anchor="middle" font-family="${KAI}" font-size="13" font-weight="700" fill="${day ? '#6b5747' : '#ffe9b0'}">左进 · 右出 · 顺序不变</text>`)
      if (!day) s += halo(86, 104, 50, 'coral', 0.5) + halo(290, 100, 48, 'blue', 0.5) + spark(180, 66, 3.2, 'goldL')
      else s += tape(236, 178, 36, 11, 14, 'goldL') + spark(178, 62, 3.2, 'goldD')
      return s
    },
  },
  {
    id: 136, name: '最近最少使用', school: 'redis', cost: 1, type: '技能', rarity: '稀有', artKey: 'lru',
    main: '移出 1 张最久未用的手牌 · 本场不再抽到，抽 2',
    effect: '移出手中最久未使用的牌，本场不再抽到，随后抽两张。',
    brief: '最旧邮戳被橡皮擦抹去',
    tags: ['LRU', '最近最少使用', '淘汰', '移出本场'],
    fxNight: '一枚盖着旧日期的邮戳印正在被淡紫橡皮擦去，擦过处只剩虚线轮廓与飘散的星屑，旁边两张新牌亮起。',
    fxDay: '牛皮标签上的旧邮戳被粉橡皮擦得只剩半个虚圈，碎屑落在旁，铅笔注「最久没用 → 移出本场」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, eraser, tape } = k
      let s = ''
      if (!day) s += halo(158, 120, 86, 'lilac', 0.42) + halo(280, 122, 60, 'mint', 0.3)
      // 旧标签牌
      s += at(146, 122, -6, 1,
        P('M-68 -48H68V48H-68Z', day ? 'kraft' : 'charcoal', { sw: 2.6, op: day ? 1 : 0.62 }) +
        circle(-54, -34, 4, day ? 'paper' : 'gold', { sw: 1.4, hatch: false }) +
        L('M-40 24H44', day ? 'ink' : 'white', 1.6, { dash: '5 5', op: 0.35 }))
      // 邮戳（后一半残留）
      s += at(140, 118, -12, 1,
        `<circle r="34" fill="none" stroke="${k.col(day ? 'coral' : 'coralL')}" stroke-width="3.4" opacity=".85"/>` +
        `<circle r="24" fill="none" stroke="${k.col(day ? 'coral' : 'coralL')}" stroke-width="2" stroke-dasharray="4 4" opacity=".8"/>` +
        L('M-10 2H10M0 -8V12', day ? 'coral' : 'coralL', 3, { op: 0.85 }))
      s += at(140, 118, -12, 1, `<path d="M-36 -26A44 44 0 0 1 40 -6L40 40L-36 40Z" fill="${k.col(day ? 'kraft' : 'charcoal')}" opacity="${day ? 0.96 : 0.95}"/>`)
      s += L('M178 94L186 102L178 110L186 118M172 112L180 120', day ? 'coral' : 'coralL', 2.4, { dash: '4 4', op: 0.85 })
      // 橡皮
      s += at(232, 112, 20, 1.06, eraser(0, 0, 78, 40, 0, day ? 'pink' : 'lilac', day ? 'lilac' : 'coral'))
      // 碎屑
      s += circle(196, 152, 4, day ? 'gray' : 'lilacL', { sw: 1.2, hatch: false }) + circle(214, 164, 3, day ? 'gray' : 'white', { sw: 1, hatch: false }) + circle(240, 160, 3.6, day ? 'pink' : 'lilacL', { sw: 1, hatch: false }) + circle(262, 150, 2.8, day ? 'gray' : 'white', { sw: 1, hatch: false })
      // 两张新牌（抽 2）
      s += at(296, 108, 14, 1, P(rectD(-18, -26, 36, 52, 4), day ? 'paper' : 'mint', { sw: 2.2, op: day ? 1 : 0.5 }) + star4(0, -8, 6, day ? 'mint' : 'paper', 0, { sw: 1.1 }))
      s += at(322, 126, 24, 1, P(rectD(-16, -24, 32, 48, 4), day ? 'paper' : 'mintL', { sw: 2.2, op: day ? 1 : 0.45 }) + L('M-8 -6H8M-8 2H4', day ? 'ink' : 'white', 1.4, { op: 0.45 }))
      s += L('M276 96C282 92 288 92 294 96', day ? 'ink' : 'mintL', 2.2, { dash: '4 4', op: 0.7 })
      if (!day) s += halo(296, 108, 46, 'mint', 0.55) + spark(196, 140, 4, 'white')
      s += day ? tape(74, 62, 36, 11, -26, 'goldL') + kNote(k, 78, 214, '最久未用 → 移出本场 · 再抽 2 张', { fs: 12.4 })
        : tagText(k, 96, 212, 'LRU → 移出本场 · 抽 2', { fs: 11.5, w: 126, h: 22, fill: 'charcoal', c: '#ead8ff' })
      s += spark(66, 168, 3.2, day ? 'goldD' : 'white') + spark(322, 70, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 137, name: '低频淘汰', school: 'redis', cost: 1, type: '技能', rarity: '稀有', artKey: 'lfu',
    main: '从弃牌找使用次数最低的 2 张 · 任选 1 张暂时移出，抽 1',
    effect: '从弃牌中找使用次数最低的两张，任选一张暂时移出，再抽一张。',
    brief: '计数最少的灯泡被摘下',
    tags: ['LFU', '最少使用', '计数', '淘汰'],
    fxNight: '一串四枚灯泡悬在灯线上，三枚明亮各带计数刻痕，最左一枚黯淡无光、被虚线挂钩轻轻提走，旁边掉出一张新牌。',
    fxDay: '纸灯串上三只亮灯泡底部标着计数刻痕，最暗的一只被铅笔箭头摘下，便签写「计数最少 → 先摘它」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, rays, halo, ribbon } = k
      let s = ''
      if (!day) s += halo(230, 110, 86, 'gold', 0.42)
      // 灯线
      s += L('M44 70C110 100 250 100 316 68', day ? 'ink' : 'white', 3.4, { op: 0.6 })
      const bulb = (x, y, lit, n) => at(x, y, 0, 1,
        L('M0 -22V-8', day ? 'ink' : 'white', 3) +
        circle(0, 8, 20, lit ? (day ? 'goldL' : 'gold') : (day ? '#cfd6dc' : 'charcoal'), { sw: 2.4, op: day ? 1 : (lit ? 0.7 : 0.55) }) +
        P(rectD(-9, 26, 18, 12, 3), lit ? (day ? 'gold' : 'goldL') : 'gray', { sw: 2, op: day ? 1 : 0.6 }) +
        L('M-8 2Q0 -6 8 0', 'white', 2.2, { op: lit ? 0.85 : 0.3 }) +
        // 计数刻痕
        L(lit ? 'M-14 48h6M-4 48h6M6 48h6' : 'M-10 48h6', lit ? (day ? 'coral' : 'coralL') : (day ? 'gray' : 'gray'), 3, { op: 0.9 }) +
        `<text x="0" y="66" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="700" fill="${lit ? (day ? '#a8391f' : '#ffc2a8') : (day ? '#8a8f96' : '#93a4c8')}">${n}</text>`)
      s += bulb(90, 96, false, 1)
      s += bulb(150, 110, true, 3)
      s += bulb(212, 112, true, 5)
      s += bulb(274, 100, true, 2)
      // 被摘下的钩子
      s += L('M90 40C82 22 70 16 56 12', day ? 'ink' : 'silver', 3, { dash: '6 5', op: 0.8 })
      s += at(52, 10, -30, 1, L('M0 0V14a7 7 0 0 0 14 0V6', day ? 'silver' : 'silver', 4))
      s += L('M60 158C52 140 60 122 74 118', day ? 'ink' : 'gray', 2.4, { dash: '5 5', op: 0.6 })
      if (!day) { s += halo(150, 118, 60, 'gold', 0.5) + halo(212, 120, 60, 'gold', 0.5) + halo(90, 104, 44, 'gray', 0.4) + star4(90, 104, 8, 'gray', 0, { sw: 1.4 }) }
      // 移出标记与抽取新牌
      s += L('M90 176C76 196 78 206 96 210', day ? 'gray' : 'gray', 2.4, { dash: '5 5', op: 0.7 })
      s += at(302, 176, 8, 1, P(rectD(-22, -30, 44, 60, 5), day ? 'paper' : 'paper', { sw: 2.2, op: day ? 1 : 0.7 }) + star4(0, -10, 7, day ? 'mint' : 'mint', 0, { sw: 1.2 }) + L('M-12 6H12M-12 16H4', day ? 'ink' : 'ink', 1.6, { op: 0.45 }))
      s += L('M282 168C272 160 262 150 254 136', day ? 'ink' : 'mintL', 2.4, { dash: '5 5', op: 0.75 })
      s += at(320, 190, 0, 1, `<text x="0" y="0" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="700" fill="${day ? '#286849' : '#c6ffe3'}">+1</text>`)
      s += day ? kNote(k, 82, 226, '计数最少的被摘下 · 任选一张暂时移出 · 抽 1', { fs: 12 }) : tagText(k, 98, 222, 'LFU → 暂时移出 · 抽 1', { fs: 11.5, w: 130, h: 22, fill: 'charcoal', c: '#fff0c4' })
      s += spark(330, 76, 3.2, day ? 'goldD' : 'goldL')
      return s
    },
  },
  {
    id: 138, name: '延迟队列', school: 'redis', cost: 1, type: '技能', rarity: '史诗', artKey: 'delay-queue',
    main: '把 1 张手牌排到 2 回合后免费入手（到达当轮费用为 0）',
    effect: '把一张手牌排到两回合后免费入手，费用只在到达当轮为零。',
    brief: '写着时间的纸飞机绕钟飞行',
    tags: ['延迟队列', 'Delayed Queue', '定时', '免费'],
    fxNight: '一只纸飞机载着小钟面沿虚线轨道绕大钟盘旋两圈，机翼上标着「2」，到达处星芒亮起。',
    fxDay: '紫色纸飞机拖着铅笔轨道线绕钟飞，机身上写「+2 回合」，旁注「到点免费」。',
    scene(k) {
      const { day, P, L, at, circle, ell, ellRing, rectD, spark, star4, halo, clock, plane, ribbon } = k
      let s = ''
      if (!day) s += halo(180, 122, 100, 'lilac', 0.42) + halo(240, 80, 56, 'gold', 0.35)
      // 大钟
      s += at(180, 122, 0, 1, clock(0, 0, 62, 0, day ? 'lilac' : 'lilac', { hands: [40, 200], dial: day ? 'paper' : 'cream', crown: true, secondC: 'coral' }))
      // 盘旋虚线轨道
      s += ellRing(180, 122, 134, 52, -12, day ? 'ink' : 'goldL', 2.6, { dash: '9 8', op: 0.75 })
      s += ellRing(180, 122, 104, 38, -12, day ? 'lilac' : 'lilacL', 2.2, { dash: '7 7', op: 0.65 })
      // 纸飞机（轨道右上）
      s += at(282, 66, -26, 1.18, plane(0, 0, 1, 0, day ? 'lilacL' : 'lilac', { op: day ? 1 : 0.62 }))
      // 机翼小钟与数字
      s += at(282, 80, 0, 0.82, circle(0, 0, 15, day ? 'paper' : 'cream', { sw: 2, hatch: false }) + L('M0 0V-8M0 0L7 3', day ? 'lilacD' : 'coral', 2.4) + circle(0, 0, 2.6, 'coral', { sw: 1, hatch: false }))
      s += at(312, 42, 4, 1, tagText(k, 0, 0, '2 回合', { fs: 12, w: 54, h: 22, fill: day ? 'goldL' : 'charcoal', c: day ? '#5a3d10' : '#ffe9b0' }))
      // 到达点（左上）星芒
      s += at(70, 86, 0, 1, circle(0, 0, 20, day ? 'mint' : 'mint', { sw: 2.4, op: day ? 0.9 : 0.55 }) + `<text x="0" y="6" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="700" fill="${day ? 'paper' : '#062e1f'}">0</text>`)
      if (!day) s += halo(70, 86, 48, 'mint', 0.6) + star4(70, 86, 10, 'white', 0, { sw: 1.4 })
      else s += L('M58 66l6 6l10 -12', 'ink', 2.6)
      s += L('M92 92C106 100 112 104 120 108', day ? 'ink' : 'mintL', 2.2, { dash: '5 4', op: 0.75 })
      s += day ? kNote(k, 84, 222, '排到 2 回合后 · 到达当轮费用为 0 · 只免那一次', { fs: 12 }) : tagText(k, 104, 218, 'delay 2 → 到手免费', { fs: 11.5, w: 118, h: 22, fill: 'charcoal', c: '#ead8ff' })
      s += spark(310, 168, 3.2, day ? 'goldD' : 'goldL') + spark(60, 160, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 139, name: '位图签到', school: 'redis', cost: 1, type: '能力', rarity: '史诗', artKey: 'bitmap',
    main: '本战首次打出不同费用的牌点亮一格 · 0–3 费四格全亮抽 3',
    effect: '本战每次首次打出不同费用的牌点亮一格，点满 0 至 3 费共四格时抽三张。',
    brief: '四颗只有亮灭两态的信号灯',
    tags: ['SETBIT', '位图', 'BITCOUNT', '签到'],
    fxNight: '2×2 面板上四盏信号灯分别标着 0、1、2、3：三盏亮着暖金、一盏熄成暗灰，每盏只留亮灭两种状态。',
    fxDay: '四格仪表箱里三盏灯已点亮、灯丝画成 1，一格尚暗标 0，旁边贴着「全亮 → 抽 3」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, rays, halo, bolt } = k
      let s = ''
      if (!day) s += halo(112, 96, 70, 'gold', 0.42) + halo(250, 148, 70, 'gold', 0.3)
      // 面板
      s += at(180, 124, -2, 1,
        P(rectD(-100, -74, 200, 148, 12), day ? 'charcoal' : 'charcoal', { sw: 2.8, op: day ? 0.94 : 0.72 }) +
        L('M-88 -60H88M-88 60H88', day ? 'goldL' : 'gold', 2, { op: 0.35 }) +
        circle(-88, -60, 5, 'silver', { sw: 1.6, hatch: false }) + circle(88, -60, 5, 'silver', { sw: 1.6, hatch: false }) +
        circle(-88, 60, 5, 'silver', { sw: 1.6, hatch: false }) + circle(88, 60, 5, 'silver', { sw: 1.6, hatch: false }))
      // 四盏灯：0,1,2 亮；3 未亮
      const lamp = (x, y, n, on) => at(x, y, 0, 1,
        circle(0, 0, 19, on ? (day ? 'goldL' : 'gold') : (day ? '#4a4238' : '#241d40'), { sw: 2.4, op: day ? 1 : (on ? 0.8 : 0.9) }) +
        (on ? L('M-9 -1C-5 -13 5 -13 9 -1C5 5 -5 5 -9 -1Z', '#fffaf0', 2.8, { op: 0.8 }) : L('M-8 3H8', day ? 'gray' : 'gray', 2.8, { op: 0.6 })) +
        `<text x="0" y="34" text-anchor="middle" font-family="Georgia, serif" font-size="12.5" font-weight="700" fill="${day ? '#fbe6b4' : (on ? '#fff0c4' : '#93a4c8')}">${n} 费 · ${on ? 1 : 0}</text>`)
      s += lamp(134, 100, 0, true) + lamp(226, 100, 1, true) + lamp(134, 158, 2, true) + lamp(226, 158, 3, false)
      if (!day) { s += halo(134, 100, 50, 'gold', 0.65) + halo(226, 100, 50, 'gold', 0.65) + halo(134, 158, 50, 'gold', 0.65) }
      else { s += rays(134, 100, 24, 34, 10, 'goldD', 1.8, { op: 0.7 }) + rays(226, 100, 24, 34, 10, 'goldD', 1.8, { op: 0.7 }) + rays(134, 158, 24, 34, 10, 'goldD', 1.8, { op: 0.7 }) }
      // 顶部位串
      s += at(180, 56, 0, 1, tagText(k, 0, 0, '1 1 1 0', { fs: 13, w: 72, h: 24, fill: day ? 'paper' : 'charcoal', c: day ? '#2d2118' : '#ffe9b0' }))
      // 右侧 抽 3 徽章
      s += at(306, 86, 8, 1, circle(0, 0, 24, day ? 'coral' : 'coral', { sw: 2.6, hatch: false }) + `<text x="0" y="7" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#fffaf0">3</text>`)
      s += L('M286 96C274 94 264 88 254 80', day ? 'ink' : 'coralL', 2.4, { dash: '5 4', op: 0.8 })
      s += day ? kNote(k, 74, 222, '不同费用首次打出各亮 1 格 · 0–3 费全亮抽 3', { fs: 12 }) : tagText(k, 96, 218, 'SETBIT → 全亮抽 3', { fs: 11.5, w: 116, h: 22, fill: 'charcoal', c: '#fff0c4' })
      s += spark(62, 150, 3.2, day ? 'goldD' : 'white') + spark(330, 164, 3, day ? 'coral' : 'goldL')
      return s
    },
  },
  {
    id: 140, name: '原子交换', school: 'redis', cost: 1, type: '技能', rarity: '史诗', artKey: 'atom-swap',
    main: '一次性交换 2 名敌人的毒层 · 仅 1 个目标时改为 +1 层毒',
    effect: '一次性交换两名敌人的毒层，不存在第二个目标时改为增加 1 层毒。',
    brief: '两只密封墨水瓶同时换位',
    tags: ['原子操作', '交换', '毒层', '单目标回退'],
    fxNight: '左紫右蓝两只密封墨水瓶被两道交叉的金色弧箭同时托起，瓶塞未开、瓶身同位对调，中间星环一闪。',
    fxDay: '两只软木塞墨水瓶骑着交叉铅笔箭头互换位置，瓶底拖出速度线，注「同时换 · 不丢不多」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, crystal, ribbon } = k
      let s = ''
      if (!day) s += halo(104, 122, 76, 'lilac', 0.45) + halo(258, 122, 76, 'blue', 0.45) + halo(180, 122, 50, 'gold', 0.45)
      // 交叉弧箭（上下两条）
      s += ribbon('M140 70C172 42 216 58 246 104', day ? 'gold' : 'gold', 5.4)
      s += at(248, 108, 70, 1, L('M-11 -6L0 0L-11 6', day ? 'gold' : 'goldL', 3.6))
      s += ribbon('M228 176C196 204 144 188 116 142', day ? 'coral' : 'coral', 5.4)
      s += at(113, 136, 70, 1, L('M-11 -6L0 0L-11 6', day ? 'coral' : 'coralL', 3.6))
      // 墨水瓶函数
      const bottle = (x, y, rot, fill, tag) => at(x, y, rot, 1,
        // 瓶身
        P('M-30 -18H30V26C30 36 22 42 12 42H-12C-22 42 -30 36 -30 26Z', day ? fill : fill, { sw: 2.8, op: day ? 0.95 : 0.55 }) +
        ell(-10, 6, 8, 16, 'white', { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.35 }) +
        // 瓶颈与木塞
        P('M-14 -34H14V-18H-14Z', day ? 'silver' : 'silver', { sw: 2.4, op: day ? 1 : 0.5 }) +
        P('M-16 -52H16V-34H-16Z', day ? 'brown' : 'brown', { sw: 2.4, op: day ? 1 : 0.6 }) +
        L('M-12 -18H12', day ? 'ink' : 'white', 2, { op: 0.5 }) +
        // 标签
        P(rectD(-20, -4, 40, 24, 4), day ? 'paper' : 'charcoal', { sw: 1.8, op: day ? 1 : 0.7 }) +
        `<text x="0" y="13" text-anchor="middle" font-family="${KAI}" font-size="14" font-weight="700" fill="${day ? '#33241a' : '#ffe9b0'}">${tag}</text>`)
      s += bottle(96, 128, -8, day ? 'lilac' : 'lilac', '毒 a')
      s += bottle(266, 116, 8, day ? 'blue' : 'blue', '毒 b')
      // 交换后的残影（虚线）
      s += at(266, 124, 8, 0.86, P('M-30 -18H30V26C30 36 22 42 12 42H-12C-22 42 -30 36 -30 26Z', 'none', { sw: 2.2, dash: '5 5', op: day ? 0.4 : 0.35 }))
      s += at(96, 136, -8, 0.86, P('M-30 -18H30V26C30 36 22 42 12 42H-12C-22 42 -30 36 -30 26Z', 'none', { sw: 2.2, dash: '5 5', op: day ? 0.4 : 0.35 }))
      // 中央同时星
      s += at(180, 122, 0, 1, circle(0, 0, 17, day ? 'gold' : 'gold', { sw: 2.4, hatch: false }) + star4(0, 0, 9, day ? 'paper' : 'charcoal', 0, { sw: 1.2 }))
      if (!day) s += halo(180, 122, 52, 'gold', 0.65)
      s += day ? kTag(k, 180, 206, '同时换 · 不丢不多', 'paper', '#5b3f8e') : tagText(k, 180, 202, '同时 · 一次完成', { fs: 11.5, w: 94, h: 22, fill: 'charcoal', c: '#fff0c4' })
      s += day ? kNote(k, 180, 224, '只有一个目标时：改为 +1 层毒', { fs: 12, anchor: 'middle' }) : tagText(k, 288, 184, '仅 1 个 → +1 毒', { fs: 11, w: 80, h: 20, fill: 'charcoal', c: '#c6ffe3' })
      s += spark(62, 62, 3.2, day ? 'goldD' : 'goldL') + spark(314, 60, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 141, name: '时间轮', school: 'redis', cost: 3, type: '技能', rarity: '传说', artKey: 'time-wheel',
    main: '未来三回合：依次 抽 2 → 能量 +1 → 所有敌人中毒 +2（每场一次）',
    effect: '未来三回合依次触发抽两张、能量 +1、所有敌人中毒 +2，本场一次。',
    brief: '三格紫色转盘，每格一枚任务签',
    tags: ['时间轮', 'Timing Wheel', '定时调度', '三回合'],
    fxNight: '紫色三格转盘由外圈刻度驱动，三格各钉一枚任务签（抽牌 / 能量 / 毒），指针正滑向第一格，三颗未来刻点依次点亮。',
    fxDay: '描图纸剪出的三格紫转盘，三枚牛皮任务签用金钉固定，铅笔箭头标出「第 1 / 2 / 3 回合」。',
    extra(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ribbon, tape, gear } = k
      let s = ''
      const loop = 'M-24 368C-34 472 -4 566 92 602C188 636 318 626 398 586C432 568 440 520 430 474'
      if (day) {
        s += ribbon(loop, 'lilacD', 3.4) + ribbon('M-20 494C8 540 46 566 100 588', 'gold', 2.8)
        for (const [x, y, r] of [[-2, 544, 11], [397, 586, 10]]) s += at(x, y, 0, 1, circle(0, 0, r, 'gold', { sw: 2.2 }) + circle(0, 0, r * 0.44, 'paper', { sw: 1.4, hatch: false }))
        s += at(430, 474, 0, 1, circle(0, 0, 12, 'lilac', { sw: 2.2 }) + star4(0, 0, 5.5, 'paper', 0, { sw: 1.2 }))
        s += tape(410, 404, 44, 12, 74, 'coralL') + tape(14, 540, 42, 11, -64, 'goldL')
        s += at(24, 564, -34, 1, P('M0 0L24 -6L18 8L28 16L4 14Z', 'lilac', { sw: 2 }) + star4(10, 5, 5, 'goldL', 0, { sw: 1.1 }))
        s += at(388, 566, 34, 1, P('M0 0L-24 -6L-18 8L-28 16L-4 14Z', 'lilac', { sw: 2 }) + star4(-10, 5, 5, 'goldL', 0, { sw: 1.1 }))
        s += star4(426, 446, 13, 'goldL', 10, { sw: 2 }) + circle(18, 612, 9, 'coralL', { sw: 1.8 })
        s += spark(30, 512, 4, 'gold') + spark(404, 614, 4, 'gold') + spark(412, 300, 3.4, 'coral')
        s += `<text x="430" y="494" text-anchor="middle" font-family="${KAI}" font-size="15" font-weight="700" fill="#5b3f8e" opacity=".9" transform="rotate(90 430 494)">三轮</text>`
      } else {
        s += ribbon(loop, 'lilac', 3.4) + ribbon('M-20 496C8 540 46 566 98 588', 'goldL', 2.6)
        for (const [x, y, r] of [[0, 546, 10], [397, 586, 9]]) s += at(x, y, 0, 1, halo(0, 0, r * 2.6, 'lilac', 0.85) + circle(0, 0, r, 'lilac', { sw: 2 }) + circle(0, 0, r * 0.4, 'white', { sw: 1, hatch: false }))
        s += at(430, 474, 0, 1, halo(0, 0, 36, 'gold', 0.6) + circle(0, 0, 10, 'gold', { sw: 1.8 }) + star4(0, 0, 5.5, 'white', 0, { sw: 1.1 }))
        s += star4(426, 444, 10, 'goldL', 10, { sw: 1.4 }) + star4(18, 614, 8, 'lilacL', 0, { sw: 1.3 })
        s += at(22, 566, -34, 1, halo(0, 0, 34, 'lilac', 0.6) + circle(0, 0, 10, 'lilac', { sw: 1.8 }) + star4(0, 0, 5, 'white', 0, { sw: 1.1 }))
        s += at(392, 566, 34, 1, halo(0, 0, 34, 'lilac', 0.6) + circle(0, 0, 10, 'lilac', { sw: 1.8 }) + star4(0, 0, 5, 'white', 0, { sw: 1.1 }))
        s += at(22, 344, 0, 0.6, gear(0, 0, 22, 10, 'lilacL', 0, { sw: 2, op: 0.5 }))
        s += spark(32, 502, 4, 'goldL') + spark(408, 610, 3.6, 'lilacL') + spark(412, 300, 3.4, 'white')
        s += L('M422 320Q438 336 430 354M20 384Q4 400 12 418', 'lilacL', 1.8, { dash: '3 7', op: 0.5 })
        s += `<text x="430" y="496" text-anchor="middle" font-family="${KAI}" font-size="15" font-weight="700" fill="#ead8ff" opacity=".9" transform="rotate(90 430 496)">三轮</text>`
      }
      return s
    },
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, gear, bolt, ribbon, tape } = k
      let s = ''
      if (!day) s += halo(180, 122, 104, 'lilac', 0.5) + halo(180, 122, 58, 'gold', 0.35)
      // 外圈齿轮刻度
      s += at(180, 122, 8, 1, gear(0, 0, 82, 16, day ? 'lilacD' : 'plum', 0, { sw: 2.4, op: day ? 0.95 : 0.7, hubR: 0.12, hole: 0.9 }))
      // 三格扇区（紫深浅交替）
      for (let i = 0; i < 3; i++) {
        const a0 = i * 120 - 90, a1 = a0 + 120
        const r1 = 64, rad = (a) => a * Math.PI / 180
        const [x0, y0] = [180 + Math.cos(rad(a0)) * r1, 122 + Math.sin(rad(a0)) * r1], [x1, y1] = [180 + Math.cos(rad(a1)) * r1, 122 + Math.sin(rad(a1)) * r1]
        s += P(`M180 122L${x0} ${y0}A${r1} ${r1} 0 0 1 ${x1} ${y1}Z`, day ? ['lilacL', 'lilac', 'lilacD'][i] : ['lilac', 'lilacD', 'plum'][i], { sw: 2.4, op: day ? 0.9 : 0.55 })
      }
      s += circle(180, 122, 20, day ? 'gold' : 'gold', { sw: 2.6, hatch: false }) + circle(180, 122, 8, day ? 'paper' : 'charcoal', { sw: 1.8, hatch: false })
      // 三枚任务签（位于三格扇区中心）
      const task = (ang, txt, icon) => {
        const cx = 180 + Math.cos(ang * Math.PI / 180) * 38, cy = 122 + Math.sin(ang * Math.PI / 180) * 38
        return at(cx, cy, ang + 90, 1,
          P(rectD(-15, -22, 30, 44, 5), day ? 'paper' : 'cream', { sw: 2, op: day ? 1 : 0.88 }) +
          circle(0, -13, 3, 'gold', { sw: 1.2, hatch: false }) +
          icon +
          `<text x="0" y="17" text-anchor="middle" font-family="${KAI}" font-size="11" font-weight="700" fill="#33241a">${txt}</text>`)
      }
      const icoCard = L('M-8 -6H8V6H-8Z', '#d9553a', 2.2) + L('M-4 -2H4M-4 2H2', '#d9553a', 1.6)
      const icoBolt = P('M2 -9L-5 1H0L-2 9L5 -1H0Z', '#d99b3e', { sw: 1.2, hatch: false })
      const icoDrop = P('M0 -9C4 -3 6 0 6 3A6 6 0 1 1 -6 3C-6 0 -4 -3 0 -9Z', '#3f8e73', { sw: 1.2, hatch: false })
      s += task(-30, '抽 2', icoCard) + task(90, '能量 +1', icoBolt) + task(210, '毒 +2', icoDrop)
      // 指针（指向第一格 · 抽 2）
      s += L('M180 122L226 66', day ? 'coral' : 'goldL', 4.4, { op: 0.9 }) + at(180, 122, 0, 1, '')
      s += at(178, 122, 0, 1, '') + L('M180 122L162 74', day ? 'ink' : 'white', 3.2, { op: 0.55 })
      // 三个未来刻点
      for (let i = 0; i < 3; i++) s += at(58 + i * 22, 34, 0, 1, circle(0, 0, 6, i === 0 ? (day ? 'coral' : 'gold') : (day ? 'paper' : 'charcoal'), { sw: 1.6, hatch: false, op: 1 }))
      s += L('M56 50C58 62 62 72 70 82', day ? 'ink' : 'goldL', 2, { dash: '4 4', op: 0.6 })
      if (!day) s += halo(180, 122, 72, 'lilac', 0.55) + star4(228, 62, 9, 'white', 0, { sw: 1.5 })
      else s += L('M218 68l7 7l12 -14', 'ink', 3) + tape(266, 40, 36, 11, 22, 'goldL') + tape(288, 190, 36, 11, -20, 'coralL')
      s += day ? kNote(k, 92, 226, '未来三回合依次：抽 2 → 能量 +1 → 全体毒 +2 · 每场一次', { fs: 11.8 }) : tagText(k, 100, 222, '轮转三轮 · 每场一次', { fs: 11.4, w: 100, h: 22, fill: 'charcoal', c: '#ead8ff' })
      s += spark(306, 136, 3.2, day ? 'goldD' : 'goldL') + spark(62, 176, 3, day ? 'coral' : 'white')
      return s
    },
  },
]
/* 补一个未在 139 解构的小标签（避免重复定义） */
function kTag(k, x, y, txt, fill, color) { return k.at(x, y, 0, 1, k.P(k.rectD(-txt.length * 5.2 - 12, -12, txt.length * 10.4 + 24, 24, 5), fill, { sw: 1.8 }) + `<text x="0" y="4.5" text-anchor="middle" font-family="${KAI}" font-size="12.4" font-weight="700" fill="${color}">${txt}</text>`) }

export const CARDS_B = [...SPRING, ...REDIS].map(finishCard)
