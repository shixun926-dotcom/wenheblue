// 星海拾忆 · 第四弹「失序图书馆」· 15 件遗物（128×128 细画 + 32×32 简化轮廓 × 双风格）
// 星夜：深色底板 + 黄铜双描边 + 单点发光；白昼：纸质底板 + 墨线 + 双色铅笔 + 阴影。
import { makeKit, theme } from '../../card-concept-c/src/kit.mjs'
import { makeDefs } from '../../card-concept-c/src/art.mjs'

const f = (n) => Math.round(n * 10) / 10

/* 学校 → 单点发光色 */
const GLOW = { java: 'coral', mysql: 'blue', spring: 'mint', redis: 'lilac', common: 'gold' }

/* ============================== 底板 ============================== */
function frame128(k, style, key) {
  const { day, P, L, at, rectD, circle, ring, tape } = k
  if (day) {
    let s = ''
    s += at(2.5, 3.5, 0, 1, P(rectD(-46, -46, 92, 92, 22), 'ink', { op: 0.13, noInk: true, noStroke: true, hatch: false }))
    s += P(rectD(-47, -47, 94, 94, 22), 'paper', { sw: 2.6, op: 1 })
    s += P(rectD(-41, -41, 82, 82, 17), 'none', { s: key, sw: 1.6, op: 0.5, hatch: false, dash: '5 5' })
    s += L('M-34 36H34', key, 2.4, { op: 0.42 })
    s += tape(-34, -42, 26, 9, -24, 'coralL') + tape(34, 42, 22, 8, 22, 'goldL')
    s += ring(-30, -32, 2.2, 'ink', 1.2, { op: 0.32 }) + ring(30, 32, 2.2, 'ink', 1.2, { op: 0.32 })
    return s
  }
  let s = ''
  s += `<rect x="-47" y="-47" width="94" height="94" rx="22" fill="${k.col('charcoal')}" opacity=".9"/>`
  s += `<rect x="-42.5" y="-42.5" width="85" height="85" rx="18" fill="none" stroke="${k.col('goldD')}" stroke-width="1.2" opacity=".7" stroke-dasharray="6 5"/>`
  s += `<path d="${rectD(-47, -47, 94, 94, 22)}" fill="none" stroke="${k.col('gold')}" stroke-width="3.2" stroke-opacity=".92"/>`
  s += `<path d="${rectD(-45.2, -45.2, 90.4, 90.4, 20.4)}" fill="none" stroke="${k.col('goldL')}" stroke-width="1" stroke-opacity=".55"/>`
  for (const [x, y] of [[0, -45.2], [45.2, 0], [0, 45.2], [-45.2, 0]]) {
    s += `<circle cx="${x}" cy="${y}" r="2.6" fill="${k.col('gold')}" stroke="${k.col('charcoal')}" stroke-width="1"/>`
  }
  return s
}

function frame32(k, style, key) {
  const { day, P, at, rectD } = k
  if (day) {
    let s = ''
    s += at(0.8, 1.1, 0, 1, P(rectD(-12.4, -12.4, 24.8, 24.8, 6.4), 'ink', { op: 0.16, noInk: true, noStroke: true, hatch: false }))
    s += P(rectD(-12.4, -12.4, 24.8, 24.8, 6.4), 'paper', { sw: 1.8, op: 1, hatch: false })
    return s
  }
  let s = ''
  s += `<rect x="-12.4" y="-12.4" width="24.8" height="24.8" rx="6.4" fill="${k.col('charcoal')}" opacity=".92"/>`
  s += `<path d="${rectD(-12.4, -12.4, 24.8, 24.8, 6.4)}" fill="none" stroke="${k.col('gold')}" stroke-width="1.9" stroke-opacity=".94"/>`
  return s
}

/* ============================== 15 件遗物 ============================== */
export const RELICS = [
  {
    id: 'dawn-cup', name: '晨光杯', school: 'common', seed: 501,
    outline: '杯口浮着半颗太阳',
    trigger: '开战时，半颗太阳从杯口升起',
    know: '像程序启动时注入初值',
    draw(k) {
      const { day, P, L, at, circle, ell, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, -14, 36, 'gold', 0.62)
      // 碟
      s += ell(0, 31, 31, 7, day ? 'sky' : 'silver', { sw: 2.2, op: day ? 0.9 : 0.35 })
      s += L('M-20 31Q0 37 20 31', day ? 'ink' : 'white', 1.4, { op: 0.3 })
      // 杯身
      s += P('M-22 -8H22L17 24Q16 31 9 31H-9Q-16 31 -17 24Z', day ? 'white' : 'cream', { sw: 2.6, op: day ? 1 : 0.42 })
      s += L('M-17 21H17', day ? 'coral' : 'coral', 2.6, { op: 0.85 }) + L('M-18 15H18', day ? 'gold' : 'gold', 1.8, { op: 0.7 })
      // 杯把
      s += P('M22 -3C37 -3 39 15 24 17', 'none', { s: day ? 'ink' : 'paper', sw: 4.8, op: day ? 0.95 : 0.45, hatch: false })
      if (day) s += P('M22 -3C37 -3 39 15 24 17', 'none', { s: 'gold', sw: 2, op: 0.85, hatch: false })
      // 杯口
      s += ell(0, -8, 22, 6.6, day ? 'cream' : 'charcoal', { sw: 2.2, op: day ? 1 : 0.85 })
      // 半颗升起的太阳
      s += P('M-13 -8A13 13 0 0 1 13 -8Z', day ? 'goldL' : 'gold', { sw: 2.4, op: day ? 1 : 0.72 })
      s += P('M-6 -8A6 6 0 0 1 6 -8Z', 'white', { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.35 })
      for (const a of [-58, -29, 0, 29, 58]) {
        const rad = a * Math.PI / 180
        s += L(`M${f(Math.sin(rad) * 16.5)} ${f(-8 - Math.cos(rad) * 16.5)}L${f(Math.sin(rad) * 23.5)} ${f(-8 - Math.cos(rad) * 23.5)}`, day ? 'goldD' : 'goldL', 2.2)
      }
      s += spark(20, -26, 3, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L, ell } = k
      let s = ''
      s += ell(0, 10, 7.4, 2.2, day ? 'sky' : 'silver', { sw: 1.3, op: day ? 0.9 : 0.4, hatch: false })
      s += P('M-6 2H6L4.4 9.4Q4 10.4 2.6 10.4H-2.6Q-4 10.4 -4.4 9.4Z', day ? 'white' : 'cream', { sw: 1.6, op: day ? 1 : 0.5, hatch: false })
      s += P('M-4.4 1.4A4.4 4.4 0 0 1 4.4 1.4Z', day ? 'goldL' : 'gold', { sw: 1.5, op: day ? 1 : 0.86, hatch: false })
      s += L('M-8.6 -4V-1.4M8.6 -4V-1.4M0 -7.4V-5', day ? 'goldD' : 'goldL', 1.5)
      return s
    },
  },
  {
    id: 'pulse-keyboard', name: '脉冲键盘', school: 'java', seed: 502,
    outline: '五枚高低错落的键帽',
    trigger: '每出一张亮一格，第五格弹起后归零',
    know: '取模：五格循环计数',
    draw(k) {
      const { day, P, L, at, circle, rectD, halo, spark } = k
      let s = ''
      if (!day) s += halo(28, 4, 28, 'coral', 0.65)
      // 底座
      s += at(0, 19, -2, 1,
        P(rectD(-39, -11, 78, 23, 7), day ? 'navy' : 'charcoal', { sw: 2.6, op: day ? 0.94 : 0.86 }) +
        L('M-31 7H31', day ? 'sky' : 'blueL', 1.6, { op: 0.42, dash: '3 4' }))
      for (let i = 0; i < 4; i++) s += circle(-32 + i * 5.4, 22, 1.9, i < 3 ? (day ? 'goldL' : 'goldL') : (day ? 'gray' : 'gray'), { sw: 1, hatch: false, op: i < 3 ? 0.95 : 0.6 })
      // 五枚键帽
      const keys = [[-29, 5, 0], [-14.5, -9, 1], [0, 1, 2], [14.5, -6, 3], [29, -13, 4]]
      for (const [x, y, i] of keys) {
        const hi = i === 4
        s += at(x, y, 0, 1,
          P(rectD(-5.6, -8, 11.2, 14, 3), hi ? (day ? 'coralL' : 'coral') : (day ? 'paper' : 'navy'), { sw: 2, op: day ? 1 : (hi ? 0.85 : 0.55), s: day ? undefined : (hi ? 'coralL' : 'paper') }) +
          (hi ? spark(0, -2, 3.2, day ? 'goldD' : 'white') : L('M-2.6 -3H2.6', day ? 'ink' : 'paper', 1.4, { op: 0.5 })))
      }
      // 第五格弹起轨迹
      s += L('M29 -24V-19', day ? 'coral' : 'coralL', 2.2, { dash: '3 3' }) + at(29, -30, 0, 1, L('M-5.4 3L0 -3L5.4 3', day ? 'coral' : 'coralL', 2.6))
      return s
    },
    mini(k) {
      const { day, P, L, at, rectD } = k
      let s = ''
      s += P(rectD(-9, 3, 18, 5.6, 1.8), day ? 'navy' : 'charcoal', { sw: 1.5, op: day ? 0.94 : 0.86, hatch: false })
      for (const [x, y, hi] of [[-5.6, 1.6, 0], [0, -0.6, 0], [5.6, -2.6, 1]]) {
        s += P(rectD(x - 2.3, y - 3.4, 4.6, 6, 1.2), hi ? (day ? 'coralL' : 'coral') : (day ? 'paper' : 'navy'), { sw: 1.4, op: 1, hatch: false, s: day ? undefined : 'paper' })
      }
      s += L('M5.6 -6.6V-9', day ? 'coral' : 'coralL', 1.5)
      return s
    },
  },
  {
    id: 'iso-pod', name: '隔离舱', school: 'spring', seed: 503,
    outline: '两片透明蛋壳扣合',
    trigger: '开战时，密封边缘紧扣',
    know: '像独立作用域，内外互不可见',
    draw(k) {
      const { day, P, L, at, circle, rectD, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, -2, 36, 'mint', 0.55)
      // 上下两片透明壳
      s += P('M-27 0A27 27 0 0 1 27 0Z', day ? 'sky' : 'mintL', { sw: 2.6, op: day ? 0.6 : 0.3 })
      s += P('M-27 0A27 27 0 0 0 27 0Z', day ? 'sky' : 'mintL', { sw: 2.6, op: day ? 0.6 : 0.3 })
      // 高光
      s += L('M-18 -9A21 21 0 0 1 -6 -19', 'white', 2.6, { op: day ? 0.9 : 0.7 })
      s += L('M18 9A21 21 0 0 1 6 19', 'white', 2.4, { op: 0.55 })
      // 壳内核心
      s += circle(0, -2, 6.4, day ? 'mint' : 'mintL', { sw: 1.8, op: day ? 0.95 : 0.65 }) + circle(-2, -4, 2, 'white', { sw: 0, noInk: true, noStroke: true, hatch: false, op: 0.65 })
      // 密封中缝
      s += at(0, 0, 0, 1,
        P(rectD(-32, -5.5, 64, 11, 5.5), day ? 'goldL' : 'gold', { sw: 2.4, op: day ? 0.96 : 0.62 }) +
        L('M-24 0H24', day ? 'ink' : 'charcoal', 1.4, { op: 0.4, dash: '4 4' }) +
        circle(-27, 0, 2.2, day ? 'coral' : 'coralL', { sw: 1.2, hatch: false }) + circle(27, 0, 2.2, day ? 'coral' : 'coralL', { sw: 1.2, hatch: false }))
      s += spark(19, -19, 3.2, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L, circle } = k
      let s = ''
      s += P('M-8.4 0A8.4 8.4 0 0 1 8.4 0Z', day ? 'sky' : 'mintL', { sw: 1.6, op: day ? 0.6 : 0.35, hatch: false })
      s += P('M-8.4 0A8.4 8.4 0 0 0 8.4 0Z', day ? 'sky' : 'mintL', { sw: 1.6, op: day ? 0.6 : 0.35, hatch: false })
      s += L('M-9.4 0H9.4', day ? 'goldD' : 'gold', 2.2)
      s += circle(0, -1, 1.8, day ? 'mint' : 'mintL', { sw: 0.9, hatch: false, op: 0.95 })
      return s
    },
  },
  {
    id: 'memory-chip', name: '记忆芯片', school: 'mysql', seed: 504,
    outline: '金手指上长出一片叶子',
    trigger: '触发回复时，点亮一道存储轨迹',
    know: '记忆即写入与读取',
    draw(k) {
      const { day, P, L, at, circle, rectD, leaf, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, 0, 36, 'blue', 0.6)
      // 金手指引脚
      for (let i = 0; i < 4; i++) {
        const y = -14 + i * 12
        s += L(`M-37 ${y}H-24`, day ? 'goldD' : 'gold', 3.4) + L(`M24 ${y}H37`, day ? 'goldD' : 'gold', 3.4)
      }
      // 芯片本体
      s += P(rectD(-24, -14, 48, 48, 6), day ? 'blueD' : 'blueD', { sw: 2.6, op: day ? 0.92 : 0.6 })
      s += P(rectD(-17, -7, 34, 34, 4), 'none', { s: day ? 'sky' : 'blueL', sw: 1.4, op: 0.6, hatch: false, dash: '4 4' })
      s += circle(-19, -9, 2.4, day ? 'goldL' : 'gold', { sw: 1.2, hatch: false })
      // 存储轨迹
      s += L('M-11 18H-3V6H8V0', day ? 'goldL' : 'blueL', 2.4) + circle(-11, 18, 2.8, day ? 'coral' : 'coralL', { sw: 1.2, hatch: false }) + circle(8, 0, 2.8, day ? 'goldL' : 'gold', { sw: 1.2, hatch: false })
      // 顶上长出的叶
      s += leaf(2, -14, 8, 0.52, day ? 'mint' : 'mint', { veins: true }) + leaf(-2, -14, -38, 0.4, day ? 'mintL' : 'mintL')
      s += spark(20, -24, 3, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L, circle, rectD } = k
      let s = ''
      for (let i = 0; i < 2; i++) { const y = -2.4 + i * 5; s += L(`M-9.4 ${y}H-5.6M5.6 ${y}H9.4`, day ? 'goldD' : 'gold', 1.6) }
      s += P(rectD(-5.6, -5.2, 11.2, 10.4, 1.6), day ? 'blueD' : 'blueD', { sw: 1.5, op: day ? 0.94 : 0.7, hatch: false })
      s += L('M-3 2.6H0V0.4H3', day ? 'goldL' : 'blueL', 1.4)
      s += L('M1 -5.4V-8.4M1 -6.2L4 -8.2', day ? 'mint' : 'mint', 1.5)
      return s
    },
  },
  {
    id: 'debug-mirror', name: '调试镜', school: 'java', seed: 505,
    outline: '圆镜内有一枚小叉',
    trigger: '触发时，镜中的叉被擦掉，留下两条路径',
    know: '擦除一个错误分支',
    draw(k) {
      const { day, P, L, at, circle, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, -12, 34, 'coral', 0.58)
      // 手柄
      s += P('M13 13L28 28Q32 33 26 36Q22 38 18 33L3 18Z', day ? 'sand' : 'kraft', { sw: 2.4, op: day ? 1 : 0.5 })
      s += L('M15 28L20 23', day ? 'ink' : 'white', 1.6, { op: 0.45 })
      // 镜框与镜面
      s += circle(0, -11, 27, day ? 'goldL' : 'gold', { sw: 2.6, op: day ? 0.98 : 0.58 })
      s += circle(0, -11, 20.5, day ? 'sky' : 'blue', { sw: 2.2, op: day ? 0.92 : 0.4 })
      s += L('M-13 -20A17 17 0 0 1 -3 -26', 'white', 2.6, { op: 0.8 })
      // 镜中的小叉
      s += L('M-8 -19L8 -3M8 -19L-8 -3', day ? 'coral' : 'coralL', 3.8)
      // 擦出的两条路径
      s += L('M-15 6H-5M5 6H16', day ? 'ink' : 'white', 2, { op: 0.55, dash: '3 3' })
      s += spark(17, -26, 3.4, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L, circle } = k
      let s = ''
      s += P('M4 5.6L8.6 10Q9.8 11.2 8.4 12Q7.4 12.6 6.4 11.4L2 7.4Z', day ? 'sand' : 'kraft', { sw: 1.3, op: day ? 1 : 0.55, hatch: false })
      s += circle(0, -1.4, 7.2, day ? 'goldL' : 'gold', { sw: 1.8, op: 1, hatch: false })
      s += circle(0, -1.4, 4.8, day ? 'sky' : 'blue', { sw: 1.5, op: day ? 0.94 : 0.5, hatch: false })
      s += L('M-2.2 -3.6L2.2 0.8M2.2 -3.6L-2.2 0.8', day ? 'coral' : 'coralL', 1.9)
      return s
    },
  },
  {
    id: 'branch-core', name: '分支核心', school: 'spring', seed: 506,
    outline: '三叉树枝包住骰形晶石',
    trigger: '开局时分出一片纸叶飞向手牌',
    know: '分支：同一处起点走向不同路径',
    draw(k) {
      const { day, P, L, at, circle, crystal, leaf, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, 2, 36, 'mint', 0.58)
      // 三叉树枝
      s += L('M-4 29C-18 19 -27 6 -30 -12', day ? 'brown' : 'kraft', 4.4)
      s += L('M4 29C18 19 27 6 30 -12', day ? 'brown' : 'kraft', 4.4)
      s += L('M0 31V-22', day ? 'brown' : 'kraft', 4.6)
      // 枝头叶片
      s += leaf(-30, -12, -34, 0.5, day ? 'mint' : 'mint') + leaf(30, -12, 34, 0.5, day ? 'mint' : 'mint') + leaf(0, -22, 0, 0.5, day ? 'mintL' : 'mintL')
      // 枝间晶石
      s += crystal(0, 6, 25, 35, 0, day ? 'mintL' : 'mint', { op: day ? 0.92 : 0.6, sw: 2.4 })
      // 飞出的纸叶
      s += at(22, 14, 34, 1, P('M-8 -4Q0 -7 8 -4Q0 -1 -8 -4Z', day ? 'paper' : 'cream', { sw: 1.4, op: day ? 1 : 0.8 }) + L('M-12 -4L-4 -4', day ? 'ink' : 'white', 1.2, { op: 0.4, dash: '2 3' }))
      s += spark(12, -10, 3.2, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L } = k
      let s = ''
      s += L('M-1 9C-5 5 -8 1 -8.6 -3M1 9C5 5 8 1 8.6 -3M0 9.6V-6.6', day ? 'brown' : 'kraft', 1.8)
      s += P('M0 -1L4 3L0 9L-4 3Z', day ? 'mintL' : 'mint', { sw: 1.5, op: day ? 0.94 : 0.72, hatch: false })
      s += L('M-8.6 -3V-5.6M8.6 -3V-5.6M0 -6.6V-9', day ? 'mint' : 'mint', 1.6)
      return s
    },
  },
  {
    id: 'navi-compass', name: '导航仪', school: 'mysql', seed: 507,
    outline: '有缺口的罗盘',
    trigger: '回合开始时，指针归北',
    know: '周期任务：每到整轮回到原点',
    draw(k) {
      const { day, P, L, at, circle, ring, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, 0, 38, 'blue', 0.58)
      // 表壳与表盘
      s += circle(0, 0, 31, day ? 'blueD' : 'navy', { sw: 2.8, op: day ? 0.92 : 0.6 })
      s += circle(0, 0, 25, day ? 'paper' : 'charcoal', { sw: 2.2, op: day ? 1 : 0.85 })
      // 有缺口的罗盘环（右上留口）
      s += `<path d="M22.1 -9.4A24 24 0 1 1 9.4 -22.1" fill="none" stroke="${k.col(day ? 'gold' : 'goldL')}" stroke-width="2.8" stroke-linecap="round"/>`
      // 刻度
      for (const a of [90, 180, 270]) { const rad = a * Math.PI / 180; s += L(`M${f(Math.cos(rad) * 17)} ${f(Math.sin(rad) * 17)}L${f(Math.cos(rad) * 21)} ${f(Math.sin(rad) * 21)}`, day ? 'ink' : 'white', 1.8, { op: 0.55 }) }
      // 指针：北针指向缺口
      s += at(0, 0, 45, 1,
        P('M0 -21L7 0L0 2.4L-7 0Z', day ? 'coral' : 'coral', { sw: 2.2, op: day ? 1 : 0.78 }) +
        P('M0 21L7 0L0 -2.4L-7 0Z', day ? 'blue' : 'blueL', { sw: 2.2, op: day ? 0.95 : 0.62 }) +
        circle(0, 0, 4.4, day ? 'goldL' : 'gold', { sw: 1.8, hatch: false }))
      s += spark(19, -20, 3.2, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, circle } = k
      let s = ''
      s += circle(0, 0, 11, day ? 'blueD' : 'navy', { sw: 1.8, op: day ? 0.94 : 0.7, hatch: false })
      s += `<path d="M5.6 -3.2A6.6 6.6 0 1 1 2.4 -6" fill="none" stroke="${k.col(day ? 'gold' : 'goldL')}" stroke-width="1.6" stroke-linecap="round"/>`
      s += P('M0 -7.4L2.8 1L0 2.2L-2.8 1Z', day ? 'coral' : 'coral', { sw: 1.3, op: 1, hatch: false })
      s += circle(0, 0, 1.4, day ? 'goldL' : 'gold', { sw: 0.8, hatch: false })
      return s
    },
  },
  {
    id: 'rubber-duck', name: '橡皮鸭', school: 'common', seed: 508,
    outline: '鸭嘴夹一张便签',
    trigger: '答错时，便签翻到背面',
    know: '提醒复述错误原因，像小黄鸭调试法',
    draw(k) {
      const { day, P, L, at, circle, halo, spark } = k
      let s = ''
      if (!day) s += halo(-8, -2, 38, 'gold', 0.6)
      s += at(-5, 4, 0, 0.8,
        // 鸭身
        P('M-34 12C-36 0 -24 -8 -9 -8C-4 -8 0 -7 3 -5C8 -18 18 -27 27 -23C34 -19 30 -8 21 -5C29 0 32 10 24 19H-19C-26 19 -32 17 -34 12Z', day ? 'goldL' : 'gold', { sw: 3, op: day ? 1 : 0.66 }) +
        // 翅膀
        L('M-20 4C-11 -3 0 -1 7 6C0 10 -11 10 -20 4Z', day ? 'goldD' : 'charcoal', 2.4, { op: 0.55 }) +
        // 眼
        circle(19, -15, 2.8, day ? 'ink' : 'charcoal', { sw: 1, hatch: false, op: 0.92 }) +
        // 嘴
        P('M28 -12L42 -7L29 -2Z', day ? 'coral' : 'coral', { sw: 2.2, op: day ? 1 : 0.82 }))
      // 嘴里夹的便签
      s += at(30, 6, 12, 1,
        P('M-11 -10H11V8L5 14H-11Z', day ? 'paper' : 'cream', { sw: 2, op: day ? 1 : 0.86 }) +
        P('M5 14V8H11Z', day ? 'cream' : 'sand', { sw: 1.4, op: 1 }) +
        L('M-6 -3H6M-6 2H3', day ? 'ink' : 'charcoal', 1.4, { op: 0.5 }))
      // 背面虚线（翻面）
      s += L('M-22 22H20', day ? 'ink' : 'white', 2, { op: 0.32, dash: '4 4' })
      s += spark(-22, -20, 3, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L, circle } = k
      let s = ''
      s += P('M-8.6 3.4C-9.4 -0.6 -4.6 -3.4 0.4 -2.6C2.4 -6.4 5.6 -8.2 8.2 -6.6C10 -5.2 8.2 -1.8 5.2 -0.8C8.2 1 8.4 5.6 5 7.2H-4.6C-7 7.2 -8.4 6 -8.6 3.4Z', day ? 'goldL' : 'gold', { sw: 1.6, op: day ? 1 : 0.7, hatch: false })
      s += circle(5.2, -4.6, 0.9, day ? 'ink' : 'charcoal', { sw: 0.5, hatch: false, op: 0.9 })
      s += P('M8 -3.4L11.4 -1.8L8.4 -0.6Z', day ? 'coral' : 'coral', { sw: 1.2, op: 1, hatch: false })
      s += P('M8.6 3.2H12.4V8L10.6 10H8.6Z', day ? 'paper' : 'cream', { sw: 1.3, op: 1, hatch: false })
      return s
    },
  },
  {
    id: 'mini-db', name: '数据库', school: 'mysql', seed: 509,
    outline: '三层圆筒抽屉',
    trigger: '触发时，四枚蓝色索引片逐一入槽',
    know: '索引与分层存储',
    draw(k) {
      const { day, P, L, at, ell, rectD, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, 0, 38, 'blue', 0.58)
      const layer = (y, fill, op, edge) =>
        P(`M-26 ${y}v14A26 8 0 0 0 26 ${y + 14}v-14Z`, fill, { sw: 2.2, op }) +
        ell(0, y, 26, 8, fill, { sw: 2.2, op, s: day ? undefined : edge }) +
        L(`M-17 ${y + 9}v6`, day ? 'white' : 'white', 2.4, { op: 0.42 })
      s += layer(8, day ? 'blueD' : 'blueD', day ? 0.92 : 0.55, 'blue')
      s += layer(-6, day ? 'blue' : 'blue', day ? 0.94 : 0.5, 'blueL')
      s += layer(-20, day ? 'sky' : 'navy', day ? 1 : 0.62, 'sky')
      // 顶盖高光
      s += L('M-16 -22Q-6 -26 4 -25', 'white', 2, { op: 0.55 })
      // 四枚索引片入槽
      for (let i = 0; i < 4; i++) {
        const x = -13 + i * 8.6, y = -33 - (i % 2) * 2
        s += at(x, y, i % 2 ? 6 : -5, 1, P(rectD(-3.4, -6, 6.8, 12, 1.6), day ? 'coralL' : 'gold', { sw: 1.6, op: 0.96, hatch: false }))
        s += L(`M${x} -20V${y + 6}`, day ? 'ink' : 'white', 1.2, { op: 0.28, dash: '2 2' })
      }
      s += spark(22, -24, 3, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, ell, L } = k
      let s = ''
      for (let i = 0; i < 3; i++) {
        const y = -4.6 + i * 3.6
        s += P(`M-7.4 ${y}v2.6A7.4 2.2 0 0 0 7.4 ${y + 2.6}v-2.6Z`, i === 2 ? (day ? 'sky' : 'navy') : (day ? 'blue' : 'blue'), { sw: 1.3, op: day ? 0.94 : 0.62, hatch: false })
        s += ell(0, y, 7.4, 2.2, i === 2 ? (day ? 'sky' : 'navy') : (day ? 'blue' : 'blue'), { sw: 1.3, op: day ? 0.94 : 0.62, hatch: false })
      }
      s += P('M-1.4 -10.4H1.4V-7.8H-1.4Z', day ? 'coralL' : 'gold', { sw: 1.1, op: 1, hatch: false })
      return s
    },
  },
  {
    id: 'micro-hangar', name: '微型机库', school: 'spring', seed: 510,
    outline: '火柴盒形折叠机库',
    trigger: '开盖放出一个组件',
    know: '像实例化：盖开时对象才出现',
    draw(k) {
      const { day, P, L, at, circle, rectD, cube, halo, spark } = k
      let s = ''
      if (!day) s += halo(6, -6, 36, 'mint', 0.58)
      // 掀开的盖片
      s += P('M-34 -2L-20 -32L22 -28L28 -2Z', day ? 'mint' : 'mintD', { sw: 2.4, op: day ? 0.86 : 0.5 })
      s += L('M-20 -32L-25 -6M2 -30L2 -4', day ? 'ink' : 'white', 1.4, { op: 0.35, dash: '5 4' })
      // 盒体
      s += P(rectD(-33, -2, 60, 30, 5), day ? 'mintL' : 'mint', { sw: 2.6, op: day ? 0.92 : 0.42 })
      s += P(rectD(-33, -2, 60, 9, 4), day ? 'mint' : 'mintD', { sw: 2.2, op: day ? 0.9 : 0.58 })
      s += L('M-27 12H21', day ? 'ink' : 'white', 1.4, { op: 0.3, dash: '4 4' })
      // 抽屉暗腔
      s += P(rectD(-27, 8, 38, 16, 3), day ? 'charcoal' : 'charcoal', { sw: 2.2, op: day ? 0.9 : 0.9 })
      // 放出的组件
      s += at(18, 12, 8, 1, cube(0, 0, 10, 0, day ? 'coral' : 'coralL', { op: day ? 0.96 : 0.68, sw: 2 }))
      // 火柴头
      s += circle(-30, 22, 4.4, day ? 'coral' : 'coralL', { sw: 1.8, op: day ? 1 : 0.85 })
      s += spark(24, -24, 3.4, day ? 'goldD' : 'white') + spark(-26, -18, 2.6, day ? 'coral' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L } = k
      let s = ''
      s += P('M-9.4 -1.4L-5 -8.6L7.4 -7.4L9.4 -1.4Z', day ? 'mint' : 'mintD', { sw: 1.4, op: day ? 0.86 : 0.55, hatch: false })
      s += P('M-9.4 -1.4H9.4V7.4H-9.4Z', day ? 'mintL' : 'mint', { sw: 1.6, op: day ? 0.94 : 0.5, hatch: false })
      s += P('M-6.4 1.6H5.2V6H-6.4Z', day ? 'charcoal' : 'charcoal', { sw: 1.2, op: 0.9, hatch: false })
      s += P('M2.4 2.6L5.4 3.6L4.4 6.6L1.6 5.4Z', day ? 'coral' : 'coralL', { sw: 1.1, op: 1, hatch: false })
      return s
    },
  },
  {
    id: 'light-blade', name: '光刃', school: 'java', seed: 511,
    outline: '单斜面透明裁纸刀',
    trigger: '命中时，刃口扫过一条加粗线',
    know: '一击斩断：命中结算的瞬间',
    draw(k) {
      const { day, P, L, at, halo, spark } = k
      let s = ''
      if (!day) s += halo(4, -6, 34, 'coral', 0.6)
      // 刀身（透明单斜面）
      s += P('M-22 14L10 -28L24 -18L-8 24Z', day ? 'sky' : 'blueL', { sw: 2.6, op: day ? 0.72 : 0.3 })
      // 刃口加粗线
      s += L('M-22 14L24 -18', day ? 'ink' : 'white', 3.6, { op: day ? 0.85 : 0.7 })
      // 斜面折光
      s += L('M-12 9L16 -24', day ? 'ink' : 'white', 1.4, { op: 0.42, dash: '9 5' })
      // 刀柄
      s += P('M-22 14L-31 25L-21 33L-8 24Z', day ? 'sand' : 'kraft', { sw: 2.4, op: day ? 0.96 : 0.5 })
      s += L('M-25 22L-17 29', day ? 'ink' : 'white', 1.6, { op: 0.45 })
      // 扫过的加粗线
      s += L('M2 -34L30 -22', day ? 'coral' : 'coralL', 3, { op: 0.7, dash: '5 4' })
      s += spark(13, -33, 4, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L } = k
      let s = ''
      s += P('M-6.4 3.4L2.6 -8.4L7 5.4L-2 6.4Z', day ? 'sky' : 'blueL', { sw: 1.5, op: day ? 0.76 : 0.38, hatch: false })
      s += L('M-6.4 4.4L6.8 -6', day ? 'ink' : 'white', 1.8)
      s += P('M-6.4 4.4L-9 7.6L-6.2 10L-2.6 6.6Z', day ? 'sand' : 'kraft', { sw: 1.3, op: day ? 0.96 : 0.55, hatch: false })
      return s
    },
  },
  {
    id: 'reflect-mirror', name: '反射镜', school: 'redis', seed: 512,
    outline: '一面六角折镜',
    trigger: '护盾亮起时，折出第二圈细边',
    know: '反射：把一份效果折回自身',
    draw(k) {
      const { day, P, L, at, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, 0, 36, 'lilac', 0.6)
      // 六角折镜
      s += P('M0 -30L26 -15V15L0 30L-26 15V-15Z', day ? 'lilacL' : 'lilac', { sw: 2.8, op: day ? 0.78 : 0.36 })
      // 内折面
      s += P('M0 -22L18 -11V11L0 22L-18 11V-11Z', 'none', { s: day ? 'ink' : 'lilacL', sw: 1.8, op: 0.62, hatch: false })
      // 折线
      s += L('M0 -30V30', day ? 'ink' : 'white', 1.6, { op: 0.5 }) + L('M-26 -15L0 0L26 -15', 'white', 1.4, { op: 0.5 })
      // 第二圈细边（反射）
      s += P('M8 -27L29 -15V14L8 27', 'none', { s: day ? 'gold' : 'goldL', sw: 2, op: 0.85, hatch: false, dash: '5 4' })
      s += spark(-6, -10, 4.2, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L } = k
      let s = ''
      s += P('M0 -9L7.4 -4.6V4.6L0 9L-7.4 4.6V-4.6Z', day ? 'lilacL' : 'lilac', { sw: 1.6, op: day ? 0.82 : 0.46, hatch: false })
      s += L('M0 -9V9M-7.4 -4.6L0 0L7.4 -4.6', day ? 'ink' : 'white', 1.2, { op: 0.5 })
      s += L('M3 7.6L8.4 4.6V-3', day ? 'gold' : 'goldL', 1.5)
      return s
    },
  },
  {
    id: 'repair-bee', name: '维修蜂', school: 'common', seed: 513,
    outline: '带扳手尾针的小蜜蜂',
    trigger: '战后缝补裂口',
    know: '像收尾清理：把残局补好',
    draw(k) {
      const { day, P, L, at, circle, ell, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, 0, 36, 'gold', 0.58)
      // 翅膀
      s += ell(-7, -17, 14, 9.4, day ? 'sky' : 'sky', { sw: 2, op: day ? 0.82 : 0.36 })
      s += ell(10, -19, 12, 8.4, day ? 'sky' : 'sky', { sw: 2, op: day ? 0.82 : 0.36 })
      s += L('M-11 -16L-3 -18M6 -18L14 -20', day ? 'ink' : 'white', 1.3, { op: 0.4 })
      // 蜂身
      s += ell(0, 6, 22, 17, day ? 'goldL' : 'gold', { sw: 2.6, op: day ? 1 : 0.68 })
      // 条纹
      s += ell(-8, 6, 4.6, 14.4, day ? 'charcoal' : 'charcoal', { sw: 1.2, hatch: false, op: 0.85 })
      s += ell(6, 6, 4.6, 14.8, day ? 'charcoal' : 'charcoal', { sw: 1.2, hatch: false, op: 0.85 })
      // 尾针 = 小扳手
      s += at(-25, 14, 38, 1,
        `<path d="M-7 0A7 7 0 1 1 1.6 -6.4" fill="none" stroke="${k.col(day ? 'ink' : 'silver')}" stroke-width="3.2" stroke-linecap="round"/>` +
        L('M0 -5.4V7', day ? 'ink' : 'silver', 3.2))
      // 头 / 眼 / 触角
      s += L('M14 -8C15 -18 19 -24 25 -26', day ? 'ink' : 'goldL', 2.2)
      s += circle(25, -26, 2.4, day ? 'gold' : 'goldL', { sw: 1, hatch: false })
      s += circle(14, -5, 3.2, day ? 'ink' : 'charcoal', { sw: 1.2, hatch: false, op: 0.92 })
      s += spark(24, 0, 3.2, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L, circle, ell } = k
      let s = ''
      s += ell(-2.6, -5, 4.4, 3, day ? 'sky' : 'sky', { sw: 1.2, op: day ? 0.84 : 0.42, hatch: false })
      s += ell(0, 2, 7.2, 5.4, day ? 'goldL' : 'gold', { sw: 1.5, op: day ? 1 : 0.74, hatch: false })
      s += L('M-1.6 -2.4V6.6M2 -2.8V7', day ? 'charcoal' : 'charcoal', 1.6)
      s += L('M-6.6 4.6L-9.6 7.4M-9.6 4.6L-6.6 7.4', day ? 'ink' : 'silver', 1.5)
      s += circle(4.4, -1.6, 1, day ? 'ink' : 'charcoal', { sw: 0.6, hatch: false, op: 0.9 })
      return s
    },
  },
  {
    id: 'fusion-furnace', name: '聚变炉', school: 'redis', seed: 514,
    outline: '两个相向旋转的半圆',
    trigger: '每轮合成一个能量点',
    know: '聚变：两份燃料合成一份能量',
    draw(k) {
      const { day, P, L, at, circle, halo, rays, spark } = k
      let s = ''
      if (!day) s += halo(0, 0, 38, 'lilac', 0.6) + halo(0, 0, 20, 'gold', 0.75)
      // 左半圆（顺时针转 8°）
      s += at(0, 0, 8, 1,
        `<path d="M0 -26A26 26 0 0 0 0 26Z" fill="${k.col(day ? 'lilacL' : 'lilac')}" fill-opacity="${day ? 0.92 : 0.5}" stroke="${k.col(day ? 'ink' : 'lilac')}" stroke-width="2.6" stroke-linejoin="round"/>` +
        L('M-8 -17A18 18 0 0 0 -8 17', 'white', 2, { op: 0.5 }))
      // 右半圆（逆时针转 8°）
      s += at(0, 0, -8, 1,
        `<path d="M0 -26A26 26 0 0 1 0 26Z" fill="${k.col(day ? 'coralL' : 'coral')}" fill-opacity="${day ? 0.92 : 0.5}" stroke="${k.col(day ? 'ink' : 'coral')}" stroke-width="2.6" stroke-linejoin="round"/>` +
        L('M8 -17A18 18 0 0 1 8 17', 'white', 2, { op: 0.5 }))
      // 旋转弧箭
      s += `<path d="M-9 -36Q0 -42 9 -36" fill="none" stroke="${k.col(day ? 'goldD' : 'gold')}" stroke-width="2.4" stroke-linecap="round"/>` +
        at(11, -36, 120, 1, L('M-5 3L0 -3L5 3', day ? 'goldD' : 'gold', 2.2))
      s += `<path d="M9 36Q0 42 -9 36" fill="none" stroke="${k.col(day ? 'goldD' : 'gold')}" stroke-width="2.4" stroke-linecap="round"/>` +
        at(-11, 36, -60, 1, L('M-5 3L0 -3L5 3', day ? 'goldD' : 'gold', 2.2))
      // 中心聚变核
      s += circle(0, 0, 12, day ? 'goldL' : 'gold', { sw: 2.4, op: day ? 1 : 0.8 })
      s += circle(0, 0, 6, day ? 'gold' : 'white', { sw: 1.8, op: day ? 1 : 0.85 })
      s += rays(0, 0, 14, 19, 6, day ? 'goldD' : 'goldL', 2, { op: 0.8 })
      s += spark(20, -20, 3.2, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L, circle } = k
      let s = ''
      s += P('M0 -8.6A8.6 8.6 0 0 0 0 8.6Z', day ? 'lilacL' : 'lilac', { sw: 1.6, op: day ? 0.92 : 0.55, hatch: false })
      s += P('M0 -8.6A8.6 8.6 0 0 1 0 8.6Z', day ? 'coralL' : 'coral', { sw: 1.6, op: day ? 0.92 : 0.55, hatch: false })
      s += circle(0, 0, 3.4, day ? 'goldL' : 'gold', { sw: 1.3, op: 1, hatch: false })
      s += L('M-4.6 -10.4H4.6', day ? 'goldD' : 'gold', 1.4)
      return s
    },
  },
  {
    id: 'overclock-meter', name: '超频仪', school: 'redis', seed: 515,
    outline: '多出一根秒针的表盘',
    trigger: '快针提前一格，送出额外手牌',
    know: '超频：把下一拍提前到现在',
    draw(k) {
      const { day, P, L, at, circle, clock, halo, spark } = k
      let s = ''
      if (!day) s += halo(0, 0, 38, 'gold', 0.58)
      // 表盘（三针：时针、分针、多出的快针）
      s += clock(0, 6, 27, 0, day ? 'gold' : 'gold', { crown: true, hands: [-56, 64, 118], secondC: day ? 'coral' : 'coralL', dial: day ? 'paper' : 'charcoal', op: day ? 1 : 0.68, pinC: 'coral' })
      // 快针提前一格的轨迹
      s += L('M10 -30L26 -36', day ? 'coral' : 'coralL', 2.6, { dash: '4 3' })
      s += `<path d="M26 -36Q36 -36 36 -26" fill="none" stroke="${k.col(day ? 'coral' : 'coralL')}" stroke-width="2.4" stroke-linecap="round"/>`
      s += at(36, -25, 0, 1, L('M-5 -4L0 2L5 -4', day ? 'coral' : 'coralL', 2.4))
      s += spark(-23, -18, 3.2, day ? 'goldD' : 'white')
      return s
    },
    mini(k) {
      const { day, P, L, circle } = k
      let s = ''
      s += circle(0, 1.4, 8.2, day ? 'gold' : 'gold', { sw: 1.6, op: day ? 1 : 0.78, hatch: false })
      s += circle(0, 1.4, 5.8, day ? 'paper' : 'charcoal', { sw: 1.2, op: 1, hatch: false })
      s += L('M0 1.4V-3.4M0 1.4L3.6 3.6M0 1.4L-3 -1', day ? 'ink' : 'white', 1.4)
      s += L('M0 1.4L3.4 -1.4', day ? 'coral' : 'coralL', 1.4)
      s += L('M-2 -9V-7M2 -9V-7', day ? 'goldD' : 'gold', 1.5)
      return s
    },
  },
]

/* ============================== 输出 ============================== */
export function relicSvg(def, style, size = 128) {
  const t = theme(style, def.school, def.seed)
  const k = makeKit(t)
  const key = GLOW[def.school]
  const inner = size === 32
    ? k.at(16, 16, 0, 1, frame32(k, style, key) + def.mini(k, style))
    : k.at(64, 64, 0, 1, frame128(k, style, key) + def.draw(k, style))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="w4-relic" data-id="${def.id}" data-style="${style}" data-size="${size}" aria-hidden="true" focusable="false">${makeDefs(t)}${inner}</svg>`
}

export const RELIC_SIZES = [128, 32]
