// 星海拾忆 · 第四弹「失序图书馆」· 卡牌 102–110（Java）与 112–121（MySQL）
import { KAI, redThread, pinDot, tagText, kNote, accents, cardSvg, extraSvg, finishCard } from './cardlib.mjs'

/* ============================== Java 102–110 ============================== */
const JAVA = [
  {
    id: 102, name: '入栈', school: 'java', cost: 0, type: '技能', rarity: '普通', artKey: 'push-stack',
    main: '压 1 张手牌到抽牌堆顶 · 下次抽到它减 1 费',
    effect: '把一张手牌压到抽牌堆顶，下一次抽到它时减 1 费。',
    brief: '栈顶插入，一片红书签压在最上层',
    tags: ['栈', '后进先出', '栈顶插入', '牌堆顶'],
    fxNight: '红书签牌从上方压落，书签丝带垂过牌堆，顶端金箭头指示「压入」。',
    fxDay: '水彩红书签垂在纸牌堆正面，铅笔箭头与「压到最上层」小注。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, ribbon, halo } = k
      let s = ''
      if (!day) s += halo(180, 132, 106, 'coral', 0.55) + halo(180, 88, 60, 'gold', 0.35) + halo(60, 190, 70, 'blue', 0.25)
      const cols = day ? ['kraft', 'sand', 'paper', 'cream'] : ['plum', 'blueD', 'charcoal', 'charcoal']
      for (let i = 3; i >= 0; i--) {
        const y = 182 - i * 17
        s += at(180, y, i % 2 ? 2.5 : -2.5, 1,
          P(rectD(-86, -11, 172, 22, 5), cols[i], { sw: 2.2, op: day ? 1 : 0.5 }) +
          L('M-68 0H60', day ? 'ink' : 'white', 1.4, { op: 0.3 }))
      }
      s += at(180, 112, -5, 1,
        P(rectD(-44, -30, 88, 60, 6), day ? 'paper' : 'charcoal', { sw: 2.4, op: day ? 1 : 0.72 }) +
        L('M-30 -14H28M-30 -2H28M-30 10H10', day ? 'ink' : 'white', 1.6, { op: 0.4 }))
      s += ribbon('M180 84V208L193 194L206 208V84', day ? 'coral' : 'coral', 8) + circle(193, 89, 5, 'gold', { sw: 1.6, hatch: false })
      s += at(180, 52, 0, 1, L('M0 -16V14M-9 4L0 15L9 4', day ? 'ink' : 'goldL', 3.6, { op: 0.9 }))
      s += day ? kNote(k, 232, 148, '压到最上层', { fs: 14 }) : spark(112, 74, 3.6, 'goldL') + spark(268, 64, 3, 'white')
      return s
    },
  },
  {
    id: 103, name: '出栈', school: 'java', cost: 1, type: '技能', rarity: '普通', artKey: 'pop-stack',
    main: '抽牌顶 1 张 · 若为本轮放回牌再抽 1',
    effect: '抽顶部一张牌，若是本轮放回的牌，再抽一张。',
    brief: '后进先出，弹簧托出最上层书页',
    tags: ['栈', '弹出', '后进先出', '抽牌'],
    fxNight: '弹簧从牌堆顶托起最上方书页，第二张虚影跟在后面表示追加抽牌。',
    fxDay: '铅笔弹簧托出画着横线的纸页，页码签与「最后进 → 最先出」批注。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, halo, ring } = k
      let s = ''
      if (!day) s += halo(180, 120, 100, 'blue', 0.45) + halo(160, 80, 60, 'mint', 0.3)
      // 下方牌堆
      const cols = day ? ['kraft', 'sand', 'paper'] : ['plum', 'blueD', 'charcoal']
      for (let i = 2; i >= 0; i--) {
        const y = 190 - i * 17
        s += at(160, y, i % 2 ? 2 : -2, 1, P(rectD(-82, -11, 164, 22, 5), cols[i], { sw: 2.2, op: day ? 1 : 0.52 }) + L('M-64 0H58', day ? 'ink' : 'white', 1.4, { op: 0.3 }))
      }
      // 弹簧
      let spring = 'M160 132'
      const n = 5
      for (let i = 0; i < n; i++) { const y = 124 - i * 12; spring += `L${i % 2 ? 194 : 126} ${y}L160 ${y - 6}` }
      s += day ? L(spring, 'ink', 6) + L(spring, day ? 'blue' : 'blue', 3.2) : L(spring, 'blueL', 4.2, { op: 0.95 })
      // 被托起的顶页
      s += at(160, 72, -8, 1,
        P(rectD(-56, -40, 112, 74, 6), day ? 'paper' : 'sky', { sw: 2.6, op: day ? 1 : 0.6 }) +
        L('M-40 -22H38M-40 -6H38M-40 10H16', day ? 'ink' : 'white', 1.8, { op: 0.42 }) +
        at(34, 4, 14, 1, P('M0 0H22V34H0Z', day ? 'coral' : 'coral', { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.9 })))
      s += at(160, 30, 0, 1, L('M0 -12V8M-7 0L0 9L7 0', day ? 'ink' : 'mintL', 3.2, { op: 0.85 }))
      // 追加抽的虚影页
      s += at(282, 76, 10, 0.8, P(rectD(-40, -30, 80, 58, 5), day ? 'sky' : 'blue', { sw: 2.2, dash: '6 5', op: day ? 0.55 : 0.4 }) + L('M-26 -12H26M-26 2H20', day ? 'ink' : 'white', 1.6, { op: 0.4 }))
      s += day ? kNote(k, 250, 148, '本轮放回 → 再抽 1', { fs: 13 }) + ring(264, 70, 44, 'coral', 1.8, { dash: '5 5', op: 0.6 }) : star4(282, 84, 8, 'mintL', 0, { sw: 1.4 }) + spark(292, 48, 3.4, 'white')
      return s
    },
  },
  {
    id: 104, name: '短路求值', school: 'java', cost: 0, type: '技能', rarity: '稀有', artKey: 'short-circuit',
    main: '目标已有易伤 → 抽 2；否则仅施加 1 次易伤',
    effect: '若目标已有易伤，直接抽两张；否则只施加 1 次易伤。',
    brief: '左侧条件决定是否经过右侧灯泡',
    tags: ['短路求值', '条件运算符', '逻辑或', '易伤'],
    fxNight: '左侧条件菱形亮起，上方电路经亮灯泡直通出口；下方支路被虚线跳过、灯泡熄灭。',
    fxDay: '铅笔电路两分支：上支路灯泡点亮并打勾，下支路用虚线划掉并标「跳过」。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, rays, halo } = k
      let s = ''
      if (!day) s += halo(180, 92, 96, 'gold', 0.5) + halo(70, 128, 70, 'coral', 0.35)
      // 条件菱形
      s += at(66, 128, 0, 1,
        P('M0 -34L44 0L0 34L-44 0Z', day ? 'coralL' : 'coral', { sw: 2.4, op: day ? 1 : 0.55 }) +
        `<text x="0" y="7" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${day ? '#7a2312' : '#3a1410'}">||</text>`)
      const wire = (d, c, w = 4) => day ? L(d, 'ink', w + 2.6) + L(d, c, w) : L(d, c, w, { op: 0.95 })
      // 上支路（经过亮灯泡）
      s += wire('M110 122C140 100 160 98 180 98H236C262 98 272 110 286 122', day ? 'coral' : 'coral')
      // 下支路（虚线、被跳过）
      s += L('M110 134C140 158 160 166 180 166H236C262 166 272 144 286 134', day ? 'gray' : 'gray', 3.4, { dash: '7 6', op: 0.75 })
      // 出口节点
      s += circle(292, 128, 12, day ? 'gold' : 'gold', { sw: 2.2, hatch: false }) + circle(292, 128, 4.4, 'paper', { sw: 1.2, hatch: false })
      // 上灯泡（亮）
      const bulb = (x, y, lit) => at(x, y, 0, 1,
        circle(0, 0, 19, lit ? (day ? 'goldL' : 'gold') : (day ? '#cfd6dc' : 'gray'), { sw: 2.4, op: day ? 1 : (lit ? 0.7 : 0.35) }) +
        P(rectD(-9, 17, 18, 13, 3), lit ? 'gold' : 'gray', { sw: 2, op: day ? 1 : 0.5 }) +
        L('M-7 -4Q0 -12 7 -6', 'white', 2.2, { op: lit ? 0.85 : 0.35 }))
      s += bulb(176, 84, true)
      if (!day) s += halo(176, 84, 52, 'gold', 0.75) + rays(176, 84, 24, 40, 10, 'goldL', 2, { op: 0.75 })
      else s += rays(176, 84, 24, 38, 10, day ? 'goldD' : 'goldL', 2, { op: 0.8 })
      // 下灯泡（被跳过）
      s += bulb(176, 174, false)
      s += day ? L('M158 156L194 192M194 156L158 192', 'gray', 3.2, { op: 0.85 }) : L('M158 156L194 192M194 156L158 192', 'gray', 3, { op: 0.8 })
      // 标注
      s += day
        ? kNote(k, 150, 46, '已有易伤 ✓ 抽 2', { fs: 14, c: '#3f7f4a' }) + kNote(k, 226, 196, '否则跳过', { fs: 13, c: '#8a8f96' })
        : `<text x="196" y="46" text-anchor="middle" font-family="${KAI}" font-size="14" fill="#ffe9b0">直通 · 抽 2</text>` + `<text x="226" y="196" text-anchor="middle" font-family="${KAI}" font-size="13" fill="#b9c7e8" opacity=".8">短路跳过</text>`
      s += spark(250, 74, 3.2, day ? 'goldD' : 'goldL') + star4(316, 84, 6, day ? 'coral' : 'white', 0, { sw: 1.2 })
      return s
    },
  },
  {
    id: 105, name: '深拷贝', school: 'java', cost: 2, type: '技能', rarity: '史诗', artKey: 'deep-copy',
    main: '复制 1 张普通技能 · 副本临时费用独立',
    effect: '复制一张普通技能到手中，副本的临时费用独立计算。',
    brief: '两本同样的书各有一把独立小锁',
    tags: ['深拷贝', '对象复制', '独立引用', '临时费用'],
    fxNight: '两本同款蓝皮册并排，各自挂一把异色小锁；中间虚线复制弧带星芒与「副本」小签。',
    fxDay: '两册同封面的手账各扣一把铜锁 / 蓝锁，炭笔复制箭头与「各算各的」注记。',
    scene(k) {
      const { day, P, L, at, circle, rectD, star4, spark, halo, book, lock } = k
      let s = ''
      if (!day) s += halo(104, 128, 92, 'blue', 0.45) + halo(262, 128, 92, 'lilac', 0.45)
      const bk = (x, fill, rot, rc) => at(x, 126, rot, 1,
        book(0, 0, 94, 118, 0, fill, { sw: 2.6, spine: day ? 'blueD' : 'navy', tagC: 'goldL' }) +
        L('M18 -30H36M18 -20H36M18 -10H30', day ? 'ink' : 'white', 1.8, { op: 0.4 }) +
        lock(12, 44, 0.92, 0, rc))
      s += bk(106, day ? 'sky' : 'blue', -4, day ? 'gold' : 'goldL')
      s += bk(256, day ? 'sky' : 'blue', 5, day ? 'blue' : 'sky')
      // 复制弧与星
      s += redThread(k, 'M154 122C168 96 196 96 210 122', 3) + redThread(k, 'M154 132C168 160 196 160 210 132', 3)
      s += day ? L('M184 100l6 6l10 -12M184 164l6 -6l10 12', 'ink', 2.6, { op: 0.8 }) : star4(182, 112, 9, 'white', 0, { sw: 1.6 }) + spark(182, 148, 4, 'goldL')
      s += day ? kNote(k, 180, 200, '两本同样的书 · 两把各管各的锁', { fs: 14, anchor: 'middle' }) : tagText(k, 182, 186, '副本', { fs: 12, w: 46, h: 22, fill: 'charcoal' })
      s += day ? kNote(k, 66, 70, '原件', { fs: 13 }) + kNote(k, 282, 70, '副本', { fs: 13 }) : spark(76, 62, 3.2, 'goldL') + spark(338, 66, 3.2, 'white')
      return s
    },
  },
  {
    id: 106, name: '弱引用', school: 'java', cost: 0, type: '技能', rarity: '普通', artKey: 'weak-ref',
    main: '标记 1 张手牌 · 本轮不用则移出本场并抽 1',
    effect: '标记一张手牌，本轮不用则回合末移出本场并抽一张。',
    brief: '虚线风筝随回收风飘远',
    tags: ['弱引用', 'WeakReference', '垃圾回收', '自动移出'],
    fxNight: '虚线纸鸢被回收风卷向右上，线头只剩一圈松开的荧光钩，牌位淡成灰点。',
    fxDay: '虚线轮廓的纸鸢飘远，风筝线用点线画到最后断开，风纹铅笔线渐淡。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, halo, cloud, ribbon } = k
      let s = ''
      if (!day) s += halo(258, 74, 92, 'lilac', 0.4) + halo(66, 176, 70, 'gray', 0.3)
      // 风线
      for (let i = 0; i < 3; i++) s += L(`M${44 + i * 14} ${150 - i * 30}C${110 + i * 10} ${120 - i * 30} ${150 + i * 8} ${148 - i * 30} ${196 + i * 6} ${118 - i * 30}`, day ? (i === 2 ? 'gray' : 'blue') : (i === 2 ? 'gray' : 'blueL'), 2.4 - i * 0.3, { op: 0.55 - i * 0.12, dash: i === 2 ? '5 6' : '' })
      // 虚线纸鸢
      s += at(254, 78, 18, 1,
        P('M0 -42L30 -8L0 34L-30 -8Z', day ? 'sky' : 'lilacL', { sw: 2.4, dash: '7 5', op: day ? 0.6 : 0.35 }) +
        L('M0 -42V34M-30 -8H30', day ? 'gray' : 'white', 2, { dash: '5 5', op: 0.7 }))
      // 点线尾巴到断点
      s += ribbon('M236 104C190 128 150 158 112 170', day ? 'gray' : 'gray', 2.2) + L('M236 104C190 128 150 158 112 170', 'white', 1, { dash: '3 7', op: 0.6 })
      // 断掉的钩与残牌
      s += at(96, 176, 0, 1, P('M0 -8V8a8 8 0 0 0 16 0V2', day ? 'silver' : 'gray', { sw: 3.6 }))
      s += at(60, 168, -8, 1, P(rectD(-22, -16, 44, 32, 4), day ? 'paper' : 'charcoal', { sw: 2, dash: '5 5', op: day ? 0.7 : 0.45 }) + L('M-12 -4H12M-12 4H6', day ? 'gray' : 'gray', 1.6, { op: 0.6 }))
      s += day ? kNote(k, 96, 214, '本轮不用 → 回合末移出并抽 1', { fs: 13, anchor: 'middle' }) : `<text x="112" y="214" text-anchor="middle" font-family="${KAI}" font-size="13" fill="#b9c7e8">不用 · 自动移出</text>`
      s += spark(310, 150, 3.4, day ? 'goldD' : 'lilacL') + star4(322, 94, 5, day ? 'lilac' : 'white', 0, { sw: 1.2 })
      return s
    },
  },
  {
    id: 107, name: '迭代器', school: 'java', cost: 1, type: '技能', rarity: '稀有', artKey: 'iterator',
    main: '依次查看牌顶 3 张 · 取 1 张，余者顺序不变',
    effect: '逐张查看牌顶三张，拿走一张，其余顺序不变。',
    brief: '游标灯笼沿三格脚印移动',
    tags: ['迭代器', 'Iterator', '遍历', '顺序不变'],
    fxNight: '提灯游标悬在第二格脚印上方投下光锥，三枚脚印依次亮起又保持原序。',
    fxDay: '铅笔小灯笼的光圈照着三格脚印，便签注「只看 · 拿一张 · 序不变」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, rays } = k
      let s = ''
      if (!day) s += halo(180, 96, 96, 'gold', 0.45)
      // 牌顶三张（底部小牌）
      for (let i = 0; i < 3; i++) {
        s += at(118 + i * 56, 196, i === 1 ? 0 : (i ? 4 : -4), 1,
          P(rectD(-22, -14, 44, 28, 4), i === 1 ? (day ? 'paper' : 'goldL') : (day ? 'paper' : 'charcoal'), { sw: 2, op: day ? 1 : (i === 1 ? 0.6 : 0.55) }) +
          L('M-12 -3H12M-12 4H6', day ? 'ink' : 'white', 1.4, { op: 0.45 }))
      }
      // 三格脚印
      for (let i = 0; i < 3; i++) {
        const x = 110 + i * 70, y = 152
        const on = i === 1
        s += at(x, y, -8, 1,
          ell(0, 0, 12, 17, on ? (day ? 'coralL' : 'coral') : (day ? 'sand' : 'charcoal'), { sw: 2.2, op: day ? 0.95 : (on ? 0.6 : 0.6) }) +
          circle(-8, -22, 4.4, on ? (day ? 'coral' : 'coralL') : (day ? 'sand' : 'gray'), { sw: 1.4, hatch: false }) +
          circle(0, -26, 4, on ? (day ? 'coral' : 'coralL') : (day ? 'sand' : 'gray'), { sw: 1.4, hatch: false }) +
          circle(8, -22, 3.4, on ? (day ? 'coral' : 'coralL') : (day ? 'sand' : 'gray'), { sw: 1.2, hatch: false }))
        if (i < 2) s += L(`M${x + 22} 152H${x + 44}M${x + 38} 146L${x + 45} 152L${x + 38} 158`, day ? 'ink' : 'goldL', 2.4, { op: 0.6 })
      }
      // 游标灯笼（悬在第二格）
      s += L('M180 30V58', day ? 'ink' : 'goldL', 2.4) + L('M180 92C198 74 208 100 202 122', day ? 'ink' : 'goldL', 3.6, { op: 0.9 })
      s += at(180, 78, 0, 1,
        P(rectD(-24, -20, 48, 44, 8), day ? 'gold' : 'gold', { sw: 2.4, op: day ? 1 : 0.6 }) +
        P(rectD(-17, -13, 34, 30, 5), day ? 'goldL' : 'white', { sw: 1.8, op: day ? 0.95 : 0.75 }) +
        circle(0, 2, 8, day ? 'coral' : 'coralL', { sw: 1.6, hatch: false }) +
        L('M-32 -20H32', day ? 'ink' : 'goldL', 3.2) + circle(0, -26, 5, 'coral', { sw: 1.6, hatch: false }))
      if (!day) s += halo(180, 82, 64, 'gold', 0.7)
      // 光锥
      s += P('M-20 0L-56 52H56L20 0Z', day ? 'gold' : 'goldL', { sw: 0, noInk: true, noStroke: true, hatch: false, op: day ? 0.16 : 0.12 })
      // 光锥画在局部，改为在灯笼下方直接画
      s = s.replace(P('M-20 0L-56 52H56L20 0Z', day ? 'gold' : 'goldL', { sw: 0, noInk: true, noStroke: true, hatch: false, op: day ? 0.16 : 0.12 }), '')
      s += at(180, 100, 0, 1, P('M-20 0H20L52 46H-52Z', day ? 'gold' : 'goldL', { sw: 0, noInk: true, noStroke: true, hatch: false, op: day ? 0.14 : 0.1 }))
      s += day ? tagText(k, 262, 70, '只看 · 取 1 · 序不变', { fs: 12, w: 148, h: 24, fill: 'sky', c: '#235f72', rot: -4 }) : tagText(k, 270, 74, 'next()', { fs: 12, kai: false, w: 62, h: 22, fill: 'charcoal', c: '#ffe9b0', rot: 4 })
      s += spark(96, 84, 3.4, day ? 'goldD' : 'goldL') + star4(304, 176, 5, day ? 'coral' : 'white', 0, { sw: 1.2 })
      return s
    },
  },
  {
    id: 108, name: '异常抛出', school: 'java', cost: 1, type: '技能', rarity: '稀有', artKey: 'throw-exception',
    main: '付 1 生命抽 1 · 本轮有异常捕获则免付',
    effect: '付 1 生命抽 1 张，若本轮有异常捕获则免付。',
    brief: '抛物线上的红色信封落入接网',
    tags: ['异常', 'throw', 'try-catch', '代价'],
    fxNight: '红信封沿发光虚线抛物线飞向右下接网，起点处一枚珊瑚星标代价，网口星芒绽开。',
    fxDay: '炭笔抛物线画着红色信封，落点是一面粉铅网兜，左上角小注「代价 1 生命」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, rays, halo, ribbon } = k
      let s = ''
      if (!day) s += halo(70, 150, 76, 'coral', 0.4) + halo(276, 118, 86, 'mint', 0.3)
      // 抛物线轨迹
      s += L('M70 156C120 34 226 40 282 120', day ? 'ink' : 'goldL', 3, { dash: '8 6', op: 0.75 })
      s += at(70, 156, 0, 1, circle(0, 0, 10, day ? 'coral' : 'coral', { sw: 2.2 }) + L('M-4 -4L4 4M4 -4L-4 4', 'white', 2))
      // 起点代价小星
      s += rays(70, 156, 16, 30, 8, day ? 'coral' : 'coralL', 1.8, { op: 0.7 })
      // 红信封（半空）
      s += at(186, 62, -24, 1,
        P(rectD(-26, -17, 52, 34, 4), day ? 'coral' : 'coral', { sw: 2.4, op: day ? 1 : 0.7 }) +
        L('M-26 -17L0 2L26 -17', day ? 'ink' : 'white', 1.8, { op: 0.6 }) + circle(0, 2, 4.4, 'gold', { sw: 1.4, hatch: false }))
      // 接网（右下）
      s += at(284, 132, -16, 1,
        L('M0 0C8 22 20 38 44 46', day ? 'brown' : 'gold', 5) +
        P('M-42 -6C-42 -26 0 -34 36 -24C48 -20 52 -8 50 6C48 24 28 34 6 32C-16 30 -42 18 -42 -6Z', day ? 'paper' : 'mint', { sw: 2.6, op: day ? 0.95 : 0.35 }) +
        ell(2, 2, 38, 22, day ? 'sky' : 'mintD', { sw: 2, op: day ? 0.8 : 0.5, hatch: false }) +
        L('M-32 -6L30 14M-28 8L36 20M-20 -16L30 -6M-30 20L22 -2M2 -26L4 28M-18 -22L-14 26', day ? 'ink' : 'white', 1.6, { op: 0.5 }))
      s += day ? L('M250 176l5 5l10 -12', 'ink', 2.6, { op: 0.8 }) : rays(286, 130, 14, 34, 8, 'mintL', 2.4, { op: 0.85 }) + star4(286, 130, 10, 'white', 0, { sw: 1.5 })
      s += day ? kNote(k, 56, 206, '付 1 生命（有 catch 则免）', { fs: 13 }) : tagText(k, 104, 202, 'try → catch', { fs: 12, w: 98, h: 22, fill: 'charcoal', c: '#c6ffe3' })
      s += spark(136, 108, 3.2, day ? 'coral' : 'white') + spark(238, 50, 3, day ? 'goldD' : 'goldL')
      return s
    },
  },
  {
    id: 109, name: '泛型边界', school: 'java', cost: 1, type: '能力', rarity: '史诗', artKey: 'generic-bound',
    main: '声明攻击 / 技能 · 之后 2 次抽到该类型各减 1 费',
    effect: '声明攻击或技能，接下来两次抽到该类型时各减 1 费。',
    brief: '带类型孔位的几何模板',
    tags: ['泛型', '类型参数', '上界', '减费'],
    fxNight: '金属模板上的 T 形孔位透出三种备选几何体，虚线边界弧兜住它们，两个小灯位表示两次减费。',
    fxDay: '牛皮纸镂空模板压在几何纸片上，铅笔弧线画上界，贴「T extends」便签。',
    scene(k) {
      const { day, P, L, at, circle, rectD, star4, spark, halo, tagText: _t } = k
      let s = ''
      if (!day) s += halo(180, 122, 104, 'gold', 0.42) + halo(118, 140, 56, 'coral', 0.3)
      // 镂空后的备选形状（先画在孔下）
      s += at(126, 136, -8, 1, P('M-30 -34H30V30H-30Z', day ? 'goldL' : 'gold', { sw: 2.2, op: day ? 1 : 0.55 }))
      s += at(180, 122, 0, 1, circle(0, 0, 38, day ? 'mintL' : 'mint', { sw: 2.2, op: day ? 1 : 0.5 }))
      s += at(232, 132, 10, 1, P('M0 -36L34 26H-34Z', day ? 'coralL' : 'coral', { sw: 2.2, op: day ? 1 : 0.5 }))
      // 金属模板（带孔）
      const outer = 'M-88 -66H88V66H-88Z', hole = 'M-46 -38H46V10H-46Z'
      s += at(180, 116, -3, 1,
        P(outer + hole, day ? '#c9c2b4' : 'charcoal', { sw: 2.6, op: day ? 0.94 : 0.62, evenodd: true }) +
        L('M-76 -54H76M-76 54H76', day ? 'ink' : 'silver', 1.8, { op: 0.35, even: true }) +
        circle(-76, -54, 4, 'silver', { sw: 1.4, hatch: false }) + circle(76, -54, 4, 'silver', { sw: 1.4, hatch: false }) +
        circle(-76, 54, 4, 'silver', { sw: 1.4, hatch: false }) + circle(76, 54, 4, 'silver', { sw: 1.4, hatch: false }) +
        L('M-46 -38H46V10H-46Z', day ? 'coral' : 'coralL', 2.6, { dash: '6 4', op: 0.9 }))
      // T 标
      s += tagText(k, 180, 22, 'T', { fs: 18, w: 34, h: 28, fill: day ? 'coral' : 'coral', c: day ? '#fffaf0' : '#fff5ea', rot: -3 })
      // 上界虚线弧与箭头
      s += L('M92 68C150 26 230 26 276 72', day ? 'ink' : 'goldL', 2.6, { dash: '7 6', op: 0.8 }) + at(276, 72, 30, 1, L('M-9 -6L0 0L-9 6', day ? 'ink' : 'goldL', 2.8))
      // 两个减费灯位
      for (let i = 0; i < 2; i++) s += at(310, 92 + i * 26, 0, 1, circle(0, 0, 9, day ? 'gold' : 'gold', { sw: 2, hatch: false }) + circle(0, 0, 3.4, 'paper', { sw: 1.2, hatch: false }) + L('M-17 0H-7', day ? 'ink' : 'goldL', 3))
      s += day ? kNote(k, 180, 208, '声明后 2 次抽到该类型各减 1 费', { fs: 13, anchor: 'middle' }) : `<text x="180" y="208" text-anchor="middle" font-family="${KAI}" font-size="13" fill="#ffe9b0">T extends 攻击 / 技能</text>`
      s += spark(74, 76, 3.4, day ? 'goldD' : 'goldL') + star4(308, 160, 6, day ? 'coral' : 'white', 0, { sw: 1.2 })
      return s
    },
  },
  {
    id: 110, name: '尾递归', school: 'java', cost: 1, type: '能力', rarity: '史诗', artKey: 'tail-recursion',
    main: '下回合重复上一张普通技能的非抽牌效果 1 次',
    effect: '下回合重复上一张普通技能的非抽牌效果一次，本场一次。',
    brief: '箭头折回同一层台阶',
    tags: ['尾递归', '尾调用', '循环', '重复一次'],
    fxNight: '虚线箭头从最高一级台阶折回，绕成回环落回同一层，尾尖发亮；只表重复，不承诺栈帧优化。',
    fxDay: '铅笔台阶上的金色回折箭头，便签注「折回同一层 · 再走一遍」。',
    scene(k) {
      const { day, P, L, at, circle, rectD, star4, spark, rays, halo } = k
      let s = ''
      if (!day) s += halo(180, 148, 100, 'gold', 0.42) + halo(238, 84, 70, 'coral', 0.35)
      // 四级台阶
      const steps = [[70, 190, 52], [118, 176, 52], [166, 162, 52], [214, 148, 52]]
      for (let i = 0; i < steps.length; i++) {
        const [x, y, w] = steps[i]
        s += P(rectD(x, y, w, 26, 4), day ? (i === 2 ? 'goldL' : 'sand') : (i === 2 ? 'gold' : 'charcoal'), { sw: 2.2, op: day ? 1 : (i === 2 ? 0.55 : 0.55) }) +
          P(rectD(x, y, 18, 26, 3), day ? 'kraft' : 'plum', { sw: 1.8, op: day ? 0.9 : 0.5, hatch: false })
        if (i === 2) s += circle(x + 36, y - 12, 7, day ? 'coral' : 'coralL', { sw: 1.8, hatch: false })
      }
      // 基准底线
      s += L('M56 216H292', day ? 'ink' : 'white', 2.4, { op: 0.4, dash: '8 6' })
      // 回折箭头：从右上最高处绕回第三级
      const loop = 'M270 140C298 86 236 44 176 56C120 68 112 110 190 128'
      s += day ? L(loop, 'ink', 8, { op: 0.9 }) + L(loop, 'gold', 5) : L(loop, 'goldL', 6, { op: 0.95 }) + L(loop, 'white', 1.6, { op: 0.6 })
      s += at(192, 128, 16, 1, P('M0 0L-14 -7V7Z', day ? 'gold' : 'goldL', { sw: 2, hatch: false }))
      s += day ? L('M186 116l6 7l8 -10', 'coral', 3) : star4(190, 128, 9, 'white', 0, { sw: 1.5 })
      s += day ? kNote(k, 74, 56, '折回同一层 · 再走一遍', { fs: 14 }) : tagText(k, 100, 62, '同一层台阶', { fs: 12, w: 92, h: 22, fill: 'charcoal', c: '#ffe9b0', rot: -3 })
      s += day ? kNote(k, 236, 214, '非抽牌效果 ×1', { fs: 13 }) : spark(300, 154, 3.2, 'goldL') + spark(74, 96, 3, 'white')
      return s
    },
  },
]

/* ============================== MySQL 112–121 ============================== */
const MYSQL = [
  {
    id: 112, name: '去重查询', school: 'mysql', cost: 0, type: '技能', rarity: '普通', artKey: 'distinct',
    main: '重名牌每名保留 1 张 · 每弃 1 张得 1 数据',
    effect: '手中每种重名牌保留一张，其余弃掉，每弃一张得 1 数据。',
    brief: '重叠底片合成一幅图',
    tags: ['DISTINCT', '去重', '底片叠印', '数据'],
    fxNight: '两张半透明底片交叠成一幅清晰的树形图，第三张重影被虚线剥离并淡出，金色星标浮现。',
    fxDay: '两张描图底片叠印出同一棵树，被抽走的多余一张只剩虚线框，橡皮屑在旁。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, tape, tree, cloud } = k
      let s = ''
      if (!day) s += halo(150, 120, 100, 'blue', 0.45) + halo(210, 120, 80, 'lilac', 0.35)
      const film = (x, y, rot, fill, dash, ghost) => at(x, y, rot, 1,
        P(rectD(-64, -74, 128, 148, 6), fill, { sw: 2.4, dash, op: day ? (ghost ? 0.3 : 0.62) : (ghost ? 0.16 : 0.3) }) +
        P('M-56 -60H56V34H-56', fill, { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.15 }) +
        (ghost
          ? L('M-20 20C-20 2 -8 -8 4 -8C16 -8 28 4 28 20M4 20V-2M4 4L-8 -8M4 4L16 -8', day ? 'gray' : 'gray', 2.4, { dash: '5 4', op: 0.8 }) +
            L('M-28 -56l10 10M-18 -56l-10 10M20 -56l10 10M30 -56l-10 10', day ? 'gray' : 'gray', 2.2, { op: 0.7 })
          : tree(4, 24, 0.44, day ? 'brown' : 'goldL', day ? 'mint' : 'mint', { blobs: [[-30, -58, 16], [26, -58, 17], [0, -80, 19], [-14, -44, 13], [16, -44, 13]] })) +
        L('M-56 -66H56M-56 62H56', day ? 'ink' : 'white', 1.6, { op: 0.4 }) +
        [0, 1, 2, 3, 4].map(i => circle(-52 + i * 26, -70, 2.6, day ? 'ink' : 'white', { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.6 })).join(''))
      s += film(122, 118, -9, day ? 'sky' : 'blue', null, false)
      s += film(196, 122, 8, day ? 'sky' : 'blue', null, false)
      // 交叠区高亮
      s += at(160, 120, 0, 1, ell(0, 0, 26, 60, day ? 'gold' : 'goldL', { sw: 0, noInk: true, noStroke: true, hatch: false, op: day ? 0.18 : 0.14 }))
      s += film(286, 102, 18, day ? 'gray' : 'gray', '7 6', true)
      s += L('M240 96C252 84 262 78 272 74', day ? 'ink' : 'goldL', 2.4, { dash: '5 4', op: 0.7 })
      if (!day) s += halo(160, 118, 62, 'gold', 0.55) + star4(160, 118, 9, 'white', 0, { sw: 1.5 })
      else s += L('M150 118l7 7l12 -14', 'ink', 3)
      s += day ? kNote(k, 122, 214, '同名的只留一张 · 其余弃掉换数据', { fs: 13 }) : tagText(k, 104, 210, 'DISTINCT', { fs: 12, kai: false, w: 84, h: 22, fill: 'charcoal', c: '#c8f2ff' })
      s += day ? tape(96, 44, 36, 11, -26, 'goldL') : spark(64, 66, 3.2, 'goldL') + spark(322, 176, 3, 'white')
      return s
    },
  },
  {
    id: 113, name: '降序排列', school: 'mysql', cost: 1, type: '技能', rarity: '普通', artKey: 'order-desc',
    main: '看牌顶 4 张 · 按原费用从高到低排，首张减 1 费',
    effect: '查看牌顶四张，按原费用从高到低排列，首张减 1 费。',
    brief: '四格蓝水晶阶梯',
    tags: ['ORDER BY', '降序', '索引排序', '减费'],
    fxNight: '四根蓝水晶柱由高到低排成台阶，顶端各悬一枚光点，金色斜箭头压向最高那根。',
    fxDay: '四根天蓝水晶棒错落成下行阶梯，铅笔箭头与「最高的那张 −1 费」标注。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, halo, crystal } = k
      let s = ''
      if (!day) s += halo(180, 140, 110, 'blue', 0.45)
      // 底座
      s += P(rectD(54, 186, 252, 18, 5), day ? 'sand' : 'charcoal', { sw: 2.2, op: day ? 1 : 0.5 })
      const hs = [104, 82, 60, 40], xs = [94, 150, 206, 262]
      for (let i = 0; i < 4; i++) {
        const h = hs[i], topY = 182 - h
        s += at(xs[i], 182 - h / 2, 0, 1,
          P(`M-19 ${h / 2}L-23 ${-h / 2 + 12}L0 ${-h / 2}L23 ${-h / 2 + 12}L19 ${h / 2}Z`, day ? ['blueL', 'sky', 'sky', 'blueL'][i] : ['blue', 'blueL', 'blue', 'blueL'][i], { sw: 2.4, op: day ? (i ? 0.9 : 1) : 0.42 }) +
          P(`M0 ${h / 2}L-23 ${-h / 2 + 12}L0 ${-h / 2}Z`, 'white', { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.25 }) +
          L(`M-14 ${-h / 2 + 26}V${h / 2 - 10}M10 ${-h / 2 + 30}V${h / 2 - 16}`, 'white', 1.6, { op: 0.45 }))
        s += at(xs[i], topY - 14, 0, 1, circle(0, 0, 7, i === 0 ? (day ? 'coral' : 'coralL') : (day ? 'gold' : 'goldL'), { sw: 1.8, hatch: false }))
        if (!day) s += halo(xs[i], 178 - h / 2, 46, 'blue', 0.35)
      }
      // 斜箭头
      s += L('M86 66C150 52 220 66 270 122', day ? 'ink' : 'goldL', 3.4, { dash: '8 6', op: 0.85 }) + at(270, 122, 40, 1, L('M-10 -7L0 0L-10 7', day ? 'ink' : 'goldL', 3.2))
      // 最高的减费星
      s += at(72, 62, 0, 1, circle(0, 0, 15, day ? 'coral' : 'coral', { sw: 2.2, hatch: false }) + L('M0 -8V8', 'white', 3))
      s += day ? kNote(k, 94, 42, '最高的首张 −1 费', { fs: 13 }) : tagText(k, 264, 68, 'DESC −1', { fs: 12, kai: false, w: 74, h: 22, fill: 'charcoal', c: '#c8f2ff', rot: 4 })
      s += spark(300, 148, 3.2, day ? 'goldD' : 'goldL') + star4(56, 132, 5, day ? 'coral' : 'white', 0, { sw: 1.2 })
      return s
    },
  },
  {
    id: 114, name: '条件筛选', school: 'mysql', cost: 1, type: '技能', rarity: '普通', artKey: 'where-filter',
    main: '看牌顶 5 张 · 选 1 张费用 ≤ 1 的牌入手，未命中得 2 数据',
    effect: '从牌顶五张选一张费用不高于 1 的牌入手，未命中得 2 数据。',
    brief: '穿过尺寸筛网的小书签',
    tags: ['WHERE', '筛选', '条件', '未命中补偿'],
    fxNight: '珊瑚书签从左上落入发光的筛网，只有小尺寸书签穿过网眼落向右下，大尺寸被格线挡住淡出。',
    fxDay: '牛皮筛框网格里，一张小书签穿过网眼，掉不出来的一堆留在框内，旁注「费 ≤ 1」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, tape, ribbon } = k
      let s = ''
      if (!day) s += halo(180, 116, 104, 'blue', 0.42) + halo(252, 168, 60, 'mint', 0.28)
      // 筛框
      s += at(180, 114, -6, 1,
        P(rectD(-74, -58, 148, 116, 8), day ? 'kraft' : 'charcoal', { sw: 2.6, op: day ? 1 : 0.6 }) +
        P(rectD(-62, -46, 124, 92, 4), day ? 'paper' : 'blueD', { sw: 2, op: day ? 0.5 : 0.35, hatch: false }) +
        L('M-42 -46V46M-21 -46V46M0 -46V46M21 -46V46M42 -46V46M-62 -23H62M-62 0H62M-62 23H62', day ? 'ink' : 'blueL', 2, { op: 0.6 }) +
        L('M74 -20C94 -20 102 0 74 6', day ? 'ink' : 'goldL', 5) +
        circle(-64, -48, 4, 'gold', { sw: 1.4, hatch: false }) + circle(64, 48, 4, 'gold', { sw: 1.4, hatch: false }))
      // 落入的书签（左上方）
      const mark = (x, y, rot, sc, fill, bright) => at(x, y, rot, sc,
        P('M-14 -30H14V30L0 18L-14 30Z', fill, { sw: 2.2, op: day ? 1 : (bright ? 0.7 : 0.35) }) +
        circle(0, -18, 3.4, day ? 'paper' : 'white', { sw: 1.2, hatch: false, op: 0.9 }) +
        L('M-7 -8H7', day ? 'ink' : 'white', 1.6, { op: 0.4 }))
      s += mark(78, 54, -24, 1.05, day ? 'coral' : 'coral', true)
      s += L('M94 74C110 92 118 106 130 120', day ? 'ink' : 'gold', 2.4, { dash: '6 5', op: 0.7 })
      // 框内被挡住的大书签（虚线）
      s += mark(186, 110, 8, 0.94, day ? 'sand' : 'gray', false)
      s += L('M166 92l12 12M178 92l-12 12', day ? 'gray' : 'gray', 2.4, { op: 0.8 })
      // 穿过网眼的小书签（右下）
      s += mark(256, 178, 30, 0.74, day ? 'mint' : 'mintL', true)
      if (!day) s += halo(256, 178, 46, 'mint', 0.55) + star4(256, 178, 9, 'white', 0, { sw: 1.4 })
      else s += raysSmall(k, 256, 178)
      s += day ? tape(58, 40, 38, 11, -28, 'goldL') : '' 
      s += day ? kNote(k, 70, 212, '费用 ≤ 1 的才过得去', { fs: 13 }) : tagText(k, 92, 206, 'WHERE cost <= 1', { fs: 12, kai: false, w: 122, h: 22, fill: 'charcoal', c: '#c8f2ff' })
      s += day ? kNote(k, 252, 214, '未命中 +2 数据', { fs: 12 }) : spark(316, 150, 3, 'white') + spark(70, 150, 3.2, 'goldL')
      return s
    },
  },
  {
    id: 115, name: '空值替代', school: 'mysql', cost: 0, type: '技能', rarity: '稀有', artKey: 'coalesce',
    main: '无备用卡 → 抽 1 张普通牌；有则取回备用卡',
    effect: '若没有寄存的备用卡，则抽一张普通牌；已有备用卡时将其取回。',
    brief: '空白表格覆上备用字条，备用卡来自 116',
    tags: ['COALESCE', 'IFNULL', '空值', '备用卡'],
    fxNight: '灰色表格里一格空着只剩虚线，一张发光字条从上方盖下来填满空格，箭头指向「取回」。',
    fxDay: '空白表格的空格上覆一条牛皮备用字条，橡皮屑与铅笔注「NULL → 备用字条」。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, halo, tape, ribbon } = k
      let s = ''
      if (!day) s += halo(176, 140, 104, 'blue', 0.42) + halo(176, 70, 66, 'gold', 0.35)
      // 表格
      s += at(166, 140, -3, 1,
        P(rectD(-92, -72, 184, 144, 6), day ? 'paper' : 'charcoal', { sw: 2.6, op: day ? 1 : 0.6 }) +
        P(rectD(-92, -72, 184, 28, 6), day ? 'blue' : 'blueD', { sw: 2.2, op: day ? 0.9 : 0.55 }) +
        L('M-92 -44H92M-92 0H92M-92 36H92M-30 -72V72M30 -72V72', day ? 'ink' : 'white', 2, { op: 0.5 }) +
        L('M-80 -58H-44M-12 -58H30M44 -58H80', 'white', 1.8, { op: 0.6 }) +
        L('M-22 -22H22M-22 -14H10M-22 14H22M42 14H80M-22 52H18', day ? 'ink' : 'white', 1.6, { op: 0.35 }))
      // 空格（NULL）
      s += at(136, 132, -3, 1, P(rectD(-28, -16, 56, 32, 3), day ? 'sky' : 'charcoal', { sw: 2, dash: '6 5', op: day ? 0.7 : 0.8, hatch: false }))
      s += day ? kNote(k, 136, 144, 'NULL', { fs: 13, c: '#8a8f96', anchor: 'middle', rot: -3 }) : `<text x="136" y="142" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="700" fill="#93a4c8" transform="rotate(-3 136 136)">NULL</text>`
      // 覆盖上来的备用字条
      s += at(178, 84, 7, 1,
        P('M-52 -22H52V22H-52Z', day ? 'goldL' : 'gold', { sw: 2.4, op: day ? 1 : 0.62 }) +
        L('M-40 -8H40M-40 4H20', day ? 'ink' : '#3a2606', 2, { op: 0.55 }) +
        circle(-40, 0, 3, day ? 'coral' : 'coral', { sw: 1.2, hatch: false }))
      s += ribbon('M178 106V150L188 140L198 150V106', day ? 'coral' : 'coralL', 4.4)
      s += at(178, 44, 0, 1, L('M0 -10V10M-8 2L0 11L8 2', day ? 'ink' : 'goldL', 3.2, { op: 0.85 }))
      if (!day) s += halo(178, 84, 62, 'gold', 0.55)
      s += day ? tape(262, 60, 38, 11, 22, 'coralL') : '' 
      s += day ? kNote(k, 84, 216, '空格覆上备用字条（来自 116 临时视图）', { fs: 12 }) : tagText(k, 94, 212, 'COALESCE(值, 备用)', { fs: 12, kai: false, w: 138, h: 22, fill: 'charcoal', c: '#ffe9b0' })
      s += spark(300, 158, 3.2, day ? 'goldD' : 'goldL') + star4(306, 96, 6, day ? 'coral' : 'white', 0, { sw: 1.2 })
      return s
    },
  },
  {
    id: 116, name: '临时视图', school: 'mysql', cost: 1, type: '技能', rarity: '稀有', artKey: 'temp-view',
    main: '寄存 1 张手牌作备用卡 · 抽 2；下回合取回',
    effect: '从手牌寄存一张作为备用卡，再抽两张。下回合自动取回，手满则放牌顶。',
    brief: '透明窗口下保留原始表格',
    tags: ['CREATE VIEW', '临时视图', '寄存', '备用卡'],
    fxNight: '一块半透明蓝玻璃窗浮在原表上方，窗后表格清晰可见；四角挂点发光，虚线连着底下的原始表格。',
    fxDay: '透明描图纸窗口盖在牛皮表格上，窗框胶带固定，底层的表线透过玻璃仍可读。',
    scene(k) {
      const { day, P, L, at, circle, rectD, spark, star4, halo, tape, ribbon, eye } = k
      let s = ''
      if (!day) s += halo(170, 140, 104, 'blue', 0.42) + halo(250, 90, 58, 'sky', 0.3)
      // 原始表格（底层，偏下）
      s += at(182, 150, -2, 1,
        P(rectD(-86, -58, 172, 116, 6), day ? 'kraft' : 'paper', { sw: 2.6, op: day ? 1 : 0.62 }) +
        L('M-86 -32H86M-86 4H86M-86 32H86M-30 -58V58M32 -58V58', day ? 'ink' : 'ink', 2, { op: 0.55 }) +
        L('M-76 -46H-38M-22 -46H22M42 -46H76M-76 -16H-38M-22 -16H22M-76 16H-38M42 16H76M-20 44H24', day ? 'ink' : 'ink', 1.6, { op: 0.38 }))
      // 透明窗口（上层，偏上左）
      s += at(150, 100, 4, 1,
        P(rectD(-72, -48, 144, 96, 8), day ? 'sky' : 'sky', { sw: 3, op: day ? 0.42 : 0.22 }) +
        L('M-72 -48H72V48H-72Z', day ? 'ink' : 'sky', 2.6, { op: 0.85 }) +
        L('M-56 -34H20M-56 -22H-10', 'white', 3.4, { op: 0.7 }) +
        L('M-60 30L-34 6M-40 40L-16 16', 'white', 2, { op: 0.45 }) +
        circle(-66, -42, 4.4, 'gold', { sw: 1.4, hatch: false }) + circle(66, 42, 4.4, 'gold', { sw: 1.4, hatch: false }))
      // 悬吊虚线
      s += L('M92 44L84 108M210 46L228 100', day ? 'ink' : 'sky', 2, { dash: '5 5', op: 0.55 })
      // 标签
      s += day ? tagText(k, 262, 64, '窗口下的原表还在', { fs: 12, w: 134, h: 24, fill: 'paper', c: '#5a3d10', rot: 4, sw: 1.6 })
        : tagText(k, 264, 62, 'VIEW', { fs: 12, kai: false, w: 56, h: 22, fill: 'charcoal', c: '#c8f2ff', rot: 4 })
      // 寄存小牌角标
      s += at(252, 152, 14, 1, P(rectD(-20, -26, 40, 52, 4), day ? 'paper' : 'sky', { sw: 2.2, op: day ? 1 : 0.55 }) + star4(0, -8, 7, day ? 'coral' : 'coralL', 0, { sw: 1.3 }) + L('M-10 6H10M-10 14H4', day ? 'ink' : 'white', 1.4, { op: 0.45 }))
      s += day ? tape(62, 48, 36, 11, -24, 'goldL') + kNote(k, 78, 210, '寄存 1 张 · 抽 2 · 下回合取回', { fs: 12 }) : spark(70, 70, 3.2, 'goldL') + spark(310, 178, 3, 'white')
      return s
    },
  },
  {
    id: 117, name: '联合去重', school: 'mysql', cost: 1, type: '技能', rarity: '稀有', artKey: 'union-distinct',
    main: '手牌与弃牌各选 1 张 · 同名合成 1 张本场强化牌',
    effect: '分别从手牌与弃牌选一张，若同名则合成一张本场强化牌。',
    brief: '两圈重叠处出现一枚金色印章',
    tags: ['UNION', '去重合并', '交集', '强化牌'],
    fxNight: '珊瑚环与蓝环相交，交叠的叶形区域镀金，中央一枚金色星印压住结合处，两侧标签一明一暗。',
    fxDay: '两枚水彩圆环交叠处盖一枚金色圆章，炭笔把两张同名牌签牵到章下。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ring, tagText: _t } = k
      let s = ''
      if (!day) s += halo(132, 124, 84, 'coral', 0.42) + halo(228, 124, 84, 'blue', 0.42) + halo(180, 124, 50, 'gold', 0.55)
      // 两个圆（宽环）
      s += at(132, 124, 0, 1, circle(0, 0, 68, day ? 'coralL' : 'coral', { sw: 3.4, op: day ? 0.42 : 0.22 }) + ring(0, 0, 68, day ? 'coral' : 'coralL', 4.4, { op: 0.9 }))
      s += at(228, 124, 0, 1, circle(0, 0, 68, day ? 'blueL' : 'blue', { sw: 3.4, op: day ? 0.42 : 0.22 }) + ring(0, 0, 68, day ? 'blue' : 'blueL', 4.4, { op: 0.9 }))
      // 交叠叶形高亮
      s += P('M180 72C204 92 204 156 180 176C156 156 156 92 180 72Z', day ? 'gold' : 'gold', { sw: 2.2, op: day ? 0.55 : 0.35 })
      // 金色印章
      s += at(180, 124, -8, 1,
        circle(0, 0, 24, day ? 'gold' : 'gold', { sw: 2.6, op: day ? 1 : 0.6 }) +
        circle(0, 0, 17, 'none', { sw: 0, noInk: true, noStroke: true, hatch: false }) + ring(0, 0, 17, day ? '#7a4d08' : '#3a2606', 1.8, { dash: '3 4', op: 0.75 }) +
        star4(0, 0, 10, day ? 'paper' : 'paper', 0, { sw: 1.2 }))
      // 两侧小牌签
      s += at(72, 66, -16, 1, P(rectD(-24, -16, 48, 32, 4), day ? 'paper' : 'charcoal', { sw: 2, op: day ? 1 : 0.6 }) + L('M-12 -4H12M-12 4H8', day ? 'ink' : 'white', 1.6, { op: 0.45 }) + circle(14, -8, 3.4, 'coral', { sw: 1.2, hatch: false }))
      s += at(286, 70, 14, 1, P(rectD(-24, -16, 48, 32, 4), day ? 'paper' : 'charcoal', { sw: 2, op: day ? 1 : 0.6 }) + L('M-12 -4H12M-12 4H8', day ? 'ink' : 'white', 1.6, { op: 0.45 }) + circle(14, -8, 3.4, 'blue', { sw: 1.2, hatch: false }))
      s += L('M92 78C120 88 140 100 158 112M270 80C246 90 226 102 204 112', day ? 'ink' : 'goldL', 2, { dash: '5 4', op: 0.65 })
      s += day ? kNote(k, 110, 210, '手牌', { fs: 13 }) + kNote(k, 244, 210, '弃牌 · 同名 → 合成强化', { fs: 12.6 }) : spark(86, 166, 3.2, 'goldL') + spark(286, 176, 3, 'white')
      return s
    },
  },
  {
    id: 118, name: '锁等待', school: 'mysql', cost: 1, type: '技能', rarity: '史诗', artKey: 'lock-wait',
    main: '目标攻击延至下轮 · 此前击破则取消',
    effect: '目标本轮攻击延迟至下轮；若此前击破目标则取消。',
    brief: '卡在闸门前的蓝色钟摆',
    tags: ['行锁', '锁等待', '延迟攻击', '取消'],
    fxNight: '闸门落锁，蓝色钟摆停在门前半摆处，摆锤下方的虚线弧示意被按下的那一轮，门上挂蓝色微光。',
    fxDay: '墨线闸门挂铜锁，蓝色钟摆斜停在门槛前，炭笔注「下一轮再动」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ring, clock } = k
      let s = ''
      if (!day) s += halo(258, 110, 86, 'blue', 0.45) + halo(96, 140, 70, 'gray', 0.28)
      // 地面线
      s += L('M36 200H324', day ? 'ink' : 'white', 2.2, { op: 0.35 })
      // 闸门（右侧）
      s += at(252, 118, 0, 1,
        P(rectD(-46, -86, 16, 170, 4), day ? 'charcoal' : 'charcoal', { sw: 2.4, op: 0.95 }) +
        P(rectD(30, -86, 16, 170, 4), day ? 'charcoal' : 'charcoal', { sw: 2.4, op: 0.95 }) +
        P(rectD(-42, -78, 86, 14, 3), day ? 'gold' : 'gold', { sw: 2.2, op: day ? 1 : 0.55 }) +
        L('M-30 -34V78M-18 -34V78M-6 -34V78M6 -34V78M18 -34V78M30 -34V78', day ? 'silver' : 'silver', 6, { op: 0.7 }) +
        P('M-50 -94L-34 -108L50 -108L50 -92Z', day ? 'blueD' : 'blueD', { sw: 2.2, op: 0.8 }) +
        // 挂锁
        P(rectD(-20, -6, 40, 34, 6), day ? 'gold' : 'blue', { sw: 2.4, op: day ? 1 : 0.6 }) +
        L('M-11 -6V-18a11 11 0 0 1 22 0V-6', day ? 'ink' : 'blueL', 5.4) +
        circle(0, 10, 5, 'charcoal', { sw: 1.4, hatch: false }) + P(rectD(-2, 12, 4, 10, 1.4), 'charcoal', { sw: 1.2, hatch: false }))
      // 钟摆（左侧，斜停在门前）
      s += L('M100 34V88', day ? 'ink' : 'blueL', 5, { op: 0.9 })
      s += at(100, 88, 0, 1, clock(0, 0, 30, 0, day ? 'blue' : 'blue', { hands: [18, 96], dial: day ? 'sky' : 'blueD', secondC: 'coral' }))
      s += L('M100 118L142 178', day ? 'ink' : 'blueL', 5.2) + at(146, 184, 0, 1, circle(0, 0, 16, day ? 'blue' : 'blue', { sw: 2.4 }) + circle(-4, -4, 4, 'white', { sw: 1.2, hatch: false, op: 0.7 }))
      // 被按下的虚线摆弧 + 箭头
      s += L('M100 120C112 168 154 196 196 182', day ? 'ink' : 'blueL', 2.8, { dash: '7 6', op: 0.8 }) + at(196, 182, -8, 1, L('M-10 -6L0 0L-10 6', day ? 'ink' : 'blueL', 2.8))
      if (!day) s += halo(150, 180, 50, 'blue', 0.5) + star4(146, 184, 8, 'white', 0, { sw: 1.4 })
      s += day ? kNote(k, 70, 216, '本轮先别动 → 下轮才攻击', { fs: 12.6 }) : tagText(k, 86, 212, 'LOCK WAIT', { fs: 11, kai: false, w: 84, h: 22, fill: 'charcoal', c: '#c8f2ff' })
      s += spark(306, 60, 3.2, day ? 'blue' : 'blueL') + spark(56, 70, 3, day ? 'goldD' : 'goldL')
      return s
    },
  },
  {
    id: 119, name: '撤销日志', school: 'mysql', cost: 1, type: '技能', rarity: '史诗', artKey: 'undo-log',
    main: '撤回本轮最近一次属性增减 · 抽 1',
    effect: '撤回本轮最近一次属性增减，抽一张，不恢复生命和能量。',
    brief: '卷轴沿笔迹反向收卷',
    tags: ['undo log', '回滚', '撤销', '日志'],
    fxNight: '发光卷轴沿着一道珊瑚笔迹向左逆向收卷，卷芯回旋成金色小涡，笔迹被卷走的部分变成虚线。',
    fxDay: '牛皮卷轴从右端顺着铅笔线往回卷起，未卷的线渐渐变淡，便签写「只撤属性 · 不回血」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ribbon, ring } = k
      let s = ''
      if (!day) s += halo(146, 126, 100, 'blue', 0.4) + halo(64, 116, 56, 'gold', 0.35)
      // 笔迹（从左向右：被卷走的部分虚线，右侧实线）
      s += L('M56 150C94 96 140 176 186 108C208 76 244 84 280 100', day ? 'ink' : 'coral', 5, { op: 0.85 })
      s += L('M56 150C94 96 140 176 186 108C208 76 244 84 280 100', day ? 'coral' : 'coralL', 2.6, { op: 0.7 })
      s += L('M62 150C98 100 140 172 182 112', day ? 'gray' : 'blueL', 2.2, { dash: '6 6', op: 0.75 })
      // 卷轴（在左侧卷起）
      s += at(104, 108, -6, 1,
        P('M-16 -46H44V46H-16Z', day ? 'paper' : 'cream', { sw: 2.4, op: day ? 1 : 0.65 }) +
        L('M-4 -34H32M-4 -22H32M-4 -10H24M-4 2H32M-4 14H24M-4 26H30', day ? 'ink' : 'ink', 1.6, { op: 0.45 }) +
        ell(-16, 0, 14, 46, day ? 'kraft' : 'gold', { sw: 2.4, op: day ? 1 : 0.55 }) +
        ell(-16, 0, 7, 22, day ? 'paper' : 'cream', { sw: 1.8, op: 1, hatch: false }) +
        ell(-16, 0, 3, 8, day ? 'kraft' : 'gold', { sw: 1.4, op: 0.9, hatch: false }))
      // 反向箭头（从右指向卷轴）
      s += day ? L('M222 152C186 168 148 168 112 154', 'ink', 4, { dash: '9 6', op: 0.8 }) + at(108, 153, 188, 1, L('M-10 -7L0 0L-10 7', 'ink', 3.6))
        : L('M222 152C186 168 148 168 112 154', 'goldL', 4, { dash: '9 6', op: 0.85 }) + at(108, 153, 188, 1, L('M-10 -7L0 0L-10 7', 'goldL', 3.6))
      if (!day) s += halo(96, 110, 56, 'gold', 0.5) + star4(104, 108, 8, 'white', 0, { sw: 1.4 })
      s += day ? kNote(k, 212, 186, '只撤属性增减', { fs: 13 }) + kNote(k, 222, 66, '不恢复生命与能量', { fs: 12.6, c: '#8a8f96' })
        : tagText(k, 270, 62, 'undo → 回滚', { fs: 12, w: 92, h: 22, fill: 'charcoal', c: '#c8f2ff', rot: 3 })
      s += spark(304, 146, 3.2, day ? 'coral' : 'white') + spark(48, 66, 3, day ? 'goldD' : 'goldL')
      return s
    },
  },
  {
    id: 120, name: '范围锁', school: 'mysql', cost: 2, type: '技能', rarity: '史诗', artKey: 'range-lock',
    main: '标记相邻 2 名敌人 · 下回合它们不能获得新增益',
    effect: '标记两个相邻敌人，下一回合禁止它们获得新增益。',
    brief: '两枚界标与横跨空隙的蓝丝带',
    tags: ['间隙锁', '范围锁', '区间', '禁增益'],
    fxNight: '两枚发光界标钉在左右，一条蓝丝带横跨中间的空隙并打结，结心星光示意区间被整体罩住。',
    fxDay: '两枚旗形界标之间牵一条蓝色丝带蝴蝶结，中间用铅笔虚线标出「这段空隙被锁住」。',
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ribbon, ring } = k
      let s = ''
      if (!day) s += halo(180, 118, 110, 'blue', 0.42)
      // 区间底色
      s += P('M110 94H250V164H110Z', day ? 'sky' : 'blue', { sw: 0, noInk: true, noStroke: true, hatch: true, op: day ? 0.45 : 0.14 })
      s += L('M110 88V172M250 88V172', day ? 'ink' : 'blueL', 2, { dash: '6 5', op: 0.65 })
      // 两枚界标
      const post = (x, flip) => at(x, 172, 0, 1,
        P(rectD(-5, -98, 10, 104, 3), day ? 'kraft' : 'gold', { sw: 2.4, op: day ? 1 : 0.6 }) +
        P(rectD(-10, -108, 20, 12, 3), day ? 'coral' : 'coral', { sw: 2, op: day ? 1 : 0.6 }) +
        at(0, -78, 0, 1, P(flip ? 'M0 -22L30 -14V10L0 14Z' : 'M0 -22L-30 -14V10L0 14Z', day ? 'coral' : 'coralL', { sw: 2.2, op: day ? 0.95 : 0.55 }) +
          circle(flip ? 8 : -8, -4, 5, day ? 'paper' : 'coralD', { sw: 1.4, hatch: false })) +
        ell(0, 2, 16, 5, day ? 'kraft' : 'charcoal', { sw: 2 }))
      s += post(110, false) + post(250, true)
      // 蓝丝带横跨 + 中央蝴蝶结
      s += ribbon('M110 120C150 138 210 138 250 120', day ? 'blue' : 'blue', 7)
      s += at(180, 130, 0, 1,
        P('M0 0C-16 -20 -40 -14 -38 4C-28 14 -12 8 0 0Z', day ? 'blue' : 'blueL', { sw: 2.2, op: day ? 0.95 : 0.6 }) +
        P('M0 0C16 -20 40 -14 38 4C28 14 12 8 0 0Z', day ? 'blue' : 'blueL', { sw: 2.2, op: day ? 0.95 : 0.6 }) +
        circle(0, 0, 9, day ? 'blueD' : 'blue', { sw: 2 }))
      s += ribbon('M-8 8C-16 26 -12 40 -20 52M8 8C16 26 12 40 20 52', day ? 'blue' : 'blue', 5)
      if (!day) s += halo(180, 130, 58, 'blue', 0.55) + star4(180, 130, 10, 'white', 0, { sw: 1.4 })
      else s += L('M168 130l8 8l14 -16', 'ink', 3)
      s += day ? kNote(k, 180, 214, '相邻两名敌人 · 下回合都不能拿新增益', { fs: 12.6, anchor: 'middle' }) : tagText(k, 180, 210, 'FOR UPDATE · 区间锁定', { fs: 11.5, kai: false, w: 146, h: 22, fill: 'charcoal', c: '#c8f2ff' })
      s += spark(66, 70, 3.2, day ? 'goldD' : 'goldL') + spark(300, 74, 3, day ? 'coral' : 'white')
      return s
    },
  },
  {
    id: 121, name: '事务提交', school: 'mysql', cost: 2, type: '技能', rarity: '传说', artKey: 'commit',
    main: '本回合临时数据转为常驻 · 每 2 点抽 1，最多 3 张',
    effect: '把本回合获得的临时数据转为常驻本场的数据；每转 2 点抽一张，最多三张。',
    brief: '签字后褪色的铅笔数字变成墨迹',
    tags: ['COMMIT', '事务', '持久化', '临时数据'],
    fxNight: '左侧灰虚线数字在签字笔划过之后，于右侧凝成发光的实心墨迹数字，底部金印一闪。',
    fxDay: '铅笔写的浅灰数字被钢笔墨迹重新描实，签名横线落下，金色火漆章盖在右下角。',
    extra(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ribbon, ring, tape } = k
      let s = ''
      const loop = 'M-22 372C-30 478 -2 570 92 604C186 636 318 626 398 584C430 566 438 520 428 474'
      if (day) {
        s += ribbon(loop, 'gold', 3.4) + ribbon('M-18 496C8 540 44 568 96 588', 'coral', 2.8)
        for (const [x, y, r] of [[-2, 548, 11], [398, 584, 10]]) s += at(x, y, 0, 1, circle(0, 0, r, 'gold', { sw: 2.2 }) + circle(0, 0, r * 0.44, 'paper', { sw: 1.4, hatch: false }))
        s += at(428, 474, 0, 1, circle(0, 0, 12, 'coral', { sw: 2.2 }) + star4(0, 0, 5.5, 'goldL', 0, { sw: 1.2 }))
        s += tape(408, 404, 44, 12, 74, 'coralL') + tape(14, 540, 42, 11, -64, 'goldL')
        s += at(24, 566, -34, 1.06, P('M0 0L24 -6L18 8L28 16L4 14Z', 'gold', { sw: 2 }) + star4(10, 5, 5, 'coral', 0, { sw: 1.1 }))
        s += at(390, 568, 34, 1.06, P('M0 0L-24 -6L-18 8L-28 16L-4 14Z', 'gold', { sw: 2 }) + star4(-10, 5, 5, 'coral', 0, { sw: 1.1 }))
        s += star4(424, 448, 13, 'goldL', 10, { sw: 2 }) + circle(18, 612, 9, 'coralL', { sw: 1.8 })
        s += spark(32, 512, 4, 'gold') + spark(404, 616, 4, 'gold') + spark(412, 300, 3.4, 'coral')
        s += `<text x="428" y="494" text-anchor="middle" font-family="${KAI}" font-size="15" font-weight="700" fill="#a56b1f" opacity=".9" transform="rotate(90 428 494)">已提交</text>`
      } else {
        s += ribbon(loop, 'gold', 3.4) + ribbon('M-20 498C6 542 42 570 94 590', 'coralL', 2.6)
        for (const [x, y, r] of [[0, 548, 10], [398, 584, 9]]) s += at(x, y, 0, 1, halo(0, 0, ifR(r), 'gold', 0.8) + circle(0, 0, r, 'gold', { sw: 2 }) + circle(0, 0, r * 0.4, 'white', { sw: 1, hatch: false }))
        s += at(428, 474, 0, 1, halo(0, 0, 36, 'coral', 0.6) + circle(0, 0, 10, 'coral', { sw: 1.8 }) + star4(0, 0, 5.5, 'white', 0, { sw: 1.1 }))
        s += star4(424, 446, 10, 'goldL', 10, { sw: 1.4 }) + star4(18, 614, 8, 'coralL', 0, { sw: 1.3 })
        s += at(22, 566, -34, 1, sproutMini(k)) + at(392, 566, 34, 1, sproutMini(k))
        s += spark(34, 502, 4, 'goldL') + spark(408, 610, 3.6, 'coral') + spark(412, 300, 3.4, 'white')
        s += L('M420 320Q436 336 428 354M20 384Q4 400 12 418', 'goldL', 1.8, { dash: '3 7', op: 0.5 })
        s += `<text x="428" y="496" text-anchor="middle" font-family="${KAI}" font-size="15" font-weight="700" fill="#ffe9b0" opacity=".9" transform="rotate(90 428 496)">已提交</text>`
      }
      return s
    },
    scene(k) {
      const { day, P, L, at, circle, ell, rectD, spark, star4, halo, ribbon, ring } = k
      let s = ''
      if (!day) s += halo(110, 116, 88, 'gray', 0.3) + halo(244, 120, 96, 'gold', 0.5)
      // 左：褪色铅笔数字（虚线轮廓）
      s += at(104, 112, -4, 1,
        P(rectD(-52, -42, 104, 84, 6), day ? 'paper' : 'charcoal', { sw: 2.2, dash: '6 5', op: day ? 0.8 : 0.5, hatch: false }) +
        `<text x="0" y="18" text-anchor="middle" font-family="Georgia, serif" font-size="52" font-weight="700" fill="${day ? '#b9b0a2' : '#93a4c8'}" opacity=".75">12</text>` +
        L('M-30 28H30', day ? 'gray' : 'gray', 1.8, { dash: '4 4', op: 0.6 }))
      s += day ? kNote(k, 104, 170, '临时数据', { fs: 12.5, anchor: 'middle', c: '#8a8f96' }) : `<text x="104" y="170" text-anchor="middle" font-family="${KAI}" font-size="12.5" fill="#b9c7e8" opacity=".8">临时数据</text>`
      // 中间箭头
      s += L('M166 116C182 100 198 100 212 116M166 128C182 146 198 146 212 130', day ? 'ink' : 'goldL', 3.4, { op: 0.8 }) + at(214, 116, 26, 1, L('M-9 -6L0 0L-9 6', day ? 'ink' : 'goldL', 3))
      // 右：墨迹数字（实心）+ 签字横线
      s += at(262, 104, 3, 1,
        P(rectD(-58, -46, 116, 92, 7), day ? 'paper' : 'cream', { sw: 2.8, op: day ? 1 : 0.9 }) +
        circle(-44, -32, 4, 'gold', { sw: 1.4, hatch: false }) + circle(44, -32, 4, 'gold', { sw: 1.4, hatch: false }) +
        `<text x="-4" y="16" text-anchor="middle" font-family="Georgia, serif" font-size="56" font-weight="700" fill="${day ? '#2d2118' : '#2a1c3a'}">12</text>` +
        ribbon('M-40 34C-14 30 14 40 42 30M-40 42C-6 38 10 48 30 40M-40 50C-16 46 4 56 24 48M22 40C28 34 36 38 34 46M30 36C38 32 42 40 38 48', day ? 'coral' : 'blueD', 2.6) +
        L('M22 30C36 24 48 36 42 52', day ? 'ink' : 'blueD', 2.4))
      if (!day) s += halo(258, 100, 74, 'gold', 0.6) + star4(312, 76, 9, 'white', 0, { sw: 1.5 })
      else s += circle(309, 138, 15, day ? 'gold' : 'gold', { sw: 2.4 }) + star4(309, 138, 7, 'paper', 0, { sw: 1.2 })
      s += day ? kNote(k, 262, 180, '落笔成墨 · 常驻', { fs: 12.5, anchor: 'middle' }) : `<text x="262" y="180" text-anchor="middle" font-family="${KAI}" font-size="12.5" fill="#ffe9b0">签字 → 常驻</text>`
      s += day ? L('M64 196C120 206 190 206 288 194', 'ink', 1.6, { dash: '5 6', op: 0.3 }) : tagText(k, 180, 204, 'COMMIT', { fs: 12, kai: false, w: 74, h: 22, fill: 'charcoal', c: '#ffe9b0', rot: -2 })
      s += accents(k, 'x')
      s += spark(232, 44, 3.4, day ? 'goldD' : 'goldL') + spark(150, 66, 3, day ? 'coral' : 'white')
      return s
    },
  },
]
function raysSmall(k, x, y) { return k.spark(x + 18, y - 16, 3.4, k.day ? 'mint' : 'mintL') + k.star4(x - 16, y + 14, 5, k.day ? 'gold' : 'white', 0, { sw: 1.2 }) }
function ifR(r) { return r * 2.6 }
function sproutMini(k) {
  return k.leaf(0, 0, -50, 0.9, k.day ? 'mint' : 'mint') + k.leaf(4, 2, 46, 0.86, k.day ? 'mintL' : 'mintL') + k.L('M2 4V22', k.day ? 'mintD' : 'mintD', 3)
}

export const CARDS_A = [...JAVA, ...MYSQL].map(finishCard)
export { cardSvg, extraSvg }
