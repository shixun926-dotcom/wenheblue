// 星海拾忆 · 第四弹「失序图书馆」· 全量素材构建脚本
// 运行：node docs/card-concept-d/src/build.mjs
// 产出：frontend/src/assets/wave4/ 下的区域背景 / 角色五态 / 卡牌卡画与外溢层 / 遗物 + JSON 清单 + 检视台 data.js
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SCHOOLS } from '../../card-concept-c/src/kit.mjs'
import { actorSvg, ANCHORS, STATES } from './actors.mjs'
import { actorSvgFrom } from './w4lib.mjs'
import { region01Bg } from './region01.mjs'
import { regionBgSvg } from './region02.mjs'
import { REGION_BGS_A } from './regions-a.mjs'
import { REGION_BGS_B } from './regions-b.mjs'
import { BOSSES } from './actors-boss.mjs'
import { MINIONS } from './actors-mini.mjs'
import { CARD111, art111, extra111 } from './card111.mjs'
import { CARDS_A } from './cards-a.mjs'
import { CARDS_B } from './cards-b.mjs'
import { CARDS_C } from './cards-c.mjs'
import { cardSvg, extraSvg } from './cardlib.mjs'
import { RELICS, relicSvg } from './relics.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../../..')
const out = path.join(root, 'frontend/src/assets/wave4')
const docs = path.join(root, 'docs/card-concept-d')
const SINCE = '2026-12-19'
const PREFIX = '../../frontend/src/assets/wave4/'

const mkdir = (d) => fs.mkdirSync(d, { recursive: true })
const write = (rel, data) => { const abs = path.join(out, rel); mkdir(path.dirname(abs)); fs.writeFileSync(abs, data); return rel }

let bytes = 0
const add = (rel, svg) => { bytes += svg.length; return write(rel, svg) }

/* ============================== 区域表 ============================== */
const REGION_META = [
  {
    id: '01', school: 'java', title: '括号峡谷', subtitle: 'BRACKET CANYON', topic: '栈与配对', number: '01',
    night: '星夜版两岸是镜像的月牙形山崖，湖面倒映未闭合的光弧，雾里只露出下一对括号。',
    day: '白昼版用橙色书签、铅笔括号和折起的页角记下这一页，雾中只露出下一对括号。',
  },
  {
    id: '02', school: 'spring', title: '回收温室', subtitle: 'REACHABILITY GREENHOUSE', topic: '可达性与引用', number: '02',
    night: '荧光根须从根星原点牵引六只悬浮花盆；右上两只失去连接的灰蓝花盆彼此相连也点不亮，枝梢枯萎。',
    day: '压花标本页：图钉标签「根」压住红线，红线牵到六只纸杯花盆的图钉上；右上两只褪色花盆只与彼此相连，铅笔注「连不到根 → 枯萎」。',
    palette: {
      night: ['#0b2d28', '#061b1d', '#02100f', '#63e6b0', '#ffd27a', '#ff8f6b'],
      day: ['#fdf8ea', '#f6efdd', '#ebe2c8', '#4a9d6e', '#c2492f', '#d99b3e'],
    },
  },
  {
    id: '03', school: 'common', title: '红黑棋海', subtitle: 'RED-BLACK CHESS SEA', topic: '平衡树', number: '03',
    night: '星夜版是浮在墨色海上的朱红与玄黑棋岛，潮汐沿树枝爬升，虚线先画出下一步旋转。',
    day: '白昼版以棋谱纸、朱砂印和炭笔连线组成，虚线节点提示下一步的旋转，从左到右的键序保持不变。',
  },
  {
    id: '04', school: 'mysql', title: '版本盐湖', subtitle: 'VERSION SALT LAKE', topic: '多版本读取', number: '04',
    night: '星夜版层层水面映出不同年代的城堡，旧版本用虚线、当前版本用实线，回放的数字从水面浮起。',
    day: '白昼版用三张半透明描图纸叠出同一座钟楼，分别标上 v1、v2、v3，旧版本只用铅笔虚线。',
  },
  {
    id: '05', school: 'spring', title: '注解钟楼', subtitle: 'ANNOTATION BELFRY', topic: '生命周期与回调', number: '05',
    night: '星夜版是翡翠色悬钟与纵向升降梯，三枚注解气泡悬在钟侧，声纹一圈圈荡开。',
    day: '白昼版用铜铃、便签和手绘流程箭头串成一张立体贺卡，三片注解便签贴满钟身。',
  },
  {
    id: '06', school: 'redis', title: '过期雪原', subtitle: 'EXPIRED SNOWFIELD', topic: 'TTL 与惰性清理', number: '06',
    night: '星夜版是极光下的冰封邮局，时刻刻在冰面，信封随风飘散，过期与清除分得清清楚楚。',
    day: '白昼版是浅紫信封、日期戳与渐淡的水彩雪花，褪色的信只剩灰蓝剪影。',
  },
  {
    id: '07', school: 'common', title: '装订尽头', subtitle: 'BINDING END', topic: '依赖与拓扑顺序', number: '07',
    night: '星夜版七道银色书脊汇入一座空心天球，纸页依次落位组成星图。',
    day: '白昼版让前六区的纸材围成装订台，最后一页留白，盖的章是本局最常用的知识系别。',
  },
]

const paletteOf = (school) => {
  const s = SCHOOLS[school]
  return {
    night: [...s.nightBg, s.accent.night, s.accentL.night, '#ffd27a'],
    day: [...s.dayBg, s.accent.day, s.accentL.day, '#d99b3e'],
  }
}

const BG_FN = {
  '01': (style, aspect) => region01Bg(style, aspect),
  '02': (style, aspect) => regionBgSvg(style, aspect),
  '03': (style, aspect) => REGION_BGS_A['03'](style, aspect),
  '04': (style, aspect) => REGION_BGS_A['04'](style, aspect),
  '05': (style, aspect) => REGION_BGS_B['05'](style, aspect),
  '06': (style, aspect) => REGION_BGS_B['06'](style, aspect),
  '07': (style, aspect) => REGION_BGS_B['07'](style, aspect),
}

let bgCount = 0
const regions = REGION_META.map((m) => {
  const backgrounds = []
  for (const aspect of ['land', 'port']) {
    for (const style of ['night', 'day']) {
      const svg = BG_FN[m.id](style, aspect)
      const rel = add(`region-${m.id}/${style}/bg-${aspect}.svg`, svg)
      backgrounds.push({ aspect, style, file: rel, w: aspect === 'land' ? 1600 : 900, h: aspect === 'land' ? 900 : 1600 })
      bgCount++
    }
  }
  return {
    ...m, key: `region-${m.id}`,
    palette: m.palette || paletteOf(m.school),
    backgrounds, units: [],
  }
})
const regionById = Object.fromEntries(regions.map(r => [r.id, r]))

/* ============================== 角色五态（21 单位） ============================== */
const CAST_META = {
  gardener: {
    id: 'gardener', region: '02', name: '根系园丁', role: 'boss', title: '首领 · 02 回收温室', element: 'spring', school: 'spring', seed: 301,
    look: '透明园艺罩头盔的修枝机器人：玻璃钟罩里一株幼芽与深色面屏，围裙上别着发芽胸章，右手修枝剪、左手小盆芽，轮式底盘拖出荧光根须。',
    mechanic: '每两轮连上一名护卫，沿连线吸取护盾；击破中间节点后，失去根连接的花盆在回合末枯萎。',
    states: {
      idle: '待机：修枝剪垂在身侧，根须贴地，罩内幼芽微亮。',
      charge: '蓄力：身体后仰上抬，修枝剪举起张开，玻璃罩亮起薄荷光环，脚下浮出虚线反应圈。',
      attack: '攻击：前倾挥剪斩出珊瑚弧光，右侧根须绷直前探。',
      hit: '受击：后仰失衡，面屏变成叉眼，玻璃罩出现裂纹，叶片与螺栓震飞。',
      death: '阵亡：玻璃罩碎裂飞散，头顶幼芽枯萎，面屏熄灭，机身歪倒，掉落的剪子与小盆留在原地。',
    },
  },
  ladybug: {
    id: 'ladybug', region: '02', name: '牵线瓢虫', role: 'minion', title: '小怪 · 02 回收温室', element: 'spring', school: 'spring', seed: 302,
    look: '朱红半圆甲壳上三点墨斑，背上驮着金线卷轴，尾部牵出一根发亮的线，线头系着红色图钉。',
    mechanic: '替首领向另一名护卫延伸连线。',
    states: {
      idle: '待机：线头松弛垂地并卷成小圈，卷轴微微旋转。',
      charge: '蓄力：身体下压，卷轴外圈出现金色旋转虚线，线段绷直。',
      attack: '攻击：线头笔直弹出，末端的图钉在目标处闪出星芒。',
      hit: '受击：整只翻开肚皮朝天，六足朝天乱蹬，线头垂落。',
      death: '阵亡：甲壳裂成两半，头和空卷轴滚落两侧，线散成螺旋。',
    },
  },
  orchid: {
    id: 'orchid', region: '02', name: '弱引用兰', role: 'minion', title: '小怪 · 02 回收温室', element: 'redis', school: 'redis', seed: 303,
    look: '吊在挂钩上的白盆吊兰：半透明薄荷与淡紫带状叶用虚线描出幽灵边，盆底垂着气生根，右侧细线吊着一枚补给信封标签。',
    mechanic: '像半透明吊兰，失去连接时掉落一张临时补给。',
    states: {
      idle: '待机：叶片自然下垂，气生根尖挂着微光小点，吊牌轻晃。',
      charge: '蓄力：叶心向上提亮，盆口浮出两圈虚线光环，节点星点亮。',
      attack: '攻击：一条气生根甩成鞭状抽向右下，线端在目标处绽开星芒。',
      hit: '受击：吊盆向右摆荡，叶片与花瓣四散，吊牌甩起。',
      death: '阵亡：盆内只剩残影虚线，盆身倾斜，补给信封落在左下的页面上。',
    },
  },
}

const ALL_UNITS = [
  ...['gardener', 'ladybug', 'orchid'].map(id => {
    const m = CAST_META[id]
    return { ...m, anchors: ANCHORS[id], legacy: true }
  }),
  ...BOSSES.map(b => ({ id: b.id, region: b.region, name: b.name, role: b.role, title: b.title, element: b.element, school: b.school, seed: b.seed, anchors: b.anchors, look: b.look, mechanic: b.mechanic, states: b.states, fn: b.fn })),
  ...MINIONS.map(b => ({ id: b.id, region: b.region, name: b.name, role: b.role, title: b.title, element: b.element, school: b.school, seed: b.seed, anchors: b.anchors, look: b.look, mechanic: b.mechanic, states: b.states, fn: b.fn })),
].sort((a, b) => (a.region + a.role + a.id).localeCompare(b.region + b.role + b.id))

let actorCount = 0
const units = ALL_UNITS.map((u) => {
  const files = {}
  for (const style of ['night', 'day']) {
    files[style] = {}
    for (const state of STATES) {
      const svg = u.legacy ? actorSvg(u.id, style, state) : actorSvgFrom({ id: u.id, seed: u.seed, school: u.school, draw: u.fn }, style, state)
      files[style][state] = add(`region-${u.region}/${style}/${u.id}-${state}.svg`, svg)
      actorCount++
    }
  }
  const rec = {
    id: u.id, region: u.region, name: u.name, role: u.role, title: u.title, element: u.element, school: u.school,
    schoolName: SCHOOLS[u.school].name, schoolTitle: SCHOOLS[u.school].title,
    seed: u.seed, anchors: u.anchors, look: u.look, mechanic: u.mechanic, states: u.states,
    statesList: STATES, files,
  }
  regionById[u.region].units.push({ id: u.id, name: u.name, role: u.role, anchors: u.anchors })
  return rec
})

/* ============================== 卡牌 50（102–151） ============================== */
const card111 = {
  ...CARD111,
  schoolName: SCHOOLS.java.name, schoolTitle: SCHOOLS.java.title, legendary: true,
  sub: CARD111.sub,
}
const ALL_CARDS = [...CARDS_A, ...CARDS_B, ...CARDS_C, card111].sort((a, b) => a.id - b.id)
if (ALL_CARDS.length !== 50) throw new Error('卡牌数量应为 50，实际 ' + ALL_CARDS.length)

let cardArtCount = 0, cardExtraCount = 0
const cards = ALL_CARDS.map((c) => {
  const is111 = c.id === 111
  const art = {}
  for (const style of ['night', 'day']) {
    const base = `cards/${style}/${c.id}-${c.artKey}`
    const a = is111 ? art111(style) : cardSvg(c, style)
    add(base + '.svg', a); cardArtCount++
    let extraRel = null
    if (is111 || c.extra) {
      const e = is111 ? extra111(style) : extraSvg(c, style)
      extraRel = add(base + '-extra.svg', e); cardExtraCount++
    }
    art[style] = { art: base + '.svg', extra: extraRel }
  }
  const { scene, extra, ...rest } = c
  return { ...rest, art }
})

/* ============================== 遗物 15（128 / 32 × 双风格） ============================== */
let relicCount = 0
const relics = RELICS.map((r) => {
  const files = {}
  for (const style of ['night', 'day']) {
    files[style] = {}
    for (const size of [128, 32]) {
      files[style][String(size)] = add(`relics/${style}/${r.id}-${size}.svg`, relicSvg(r, style, size))
      relicCount++
    }
  }
  return {
    id: r.id, name: r.name, school: r.school, schoolName: SCHOOLS[r.school].name, schoolTitle: SCHOOLS[r.school].title,
    outline: r.outline, trigger: r.trigger, know: r.know, files,
  }
})

/* ============================== JSON 清单 ============================== */
const regionsJson = {
  wave: 4, name: '失序图书馆', since: SINCE,
  note: '第四弹全量区域素材：7 区域 × 横/竖 × 星夜/白昼 = 28 张背景；units 为各区域驻场角色索引，详细角色见 units.json。',
  anchorsNote: '400×400 画布坐标；muzzle=出手/技能点，hit=受击中心。五态文件名 {id}-{state}.svg；state ∈ idle|charge|attack|hit|death。',
  regions: regions.map(r => ({
    id: r.id, key: r.key, title: r.title, subtitle: r.subtitle, topic: r.topic, number: r.number, school: r.school,
    night: r.night, day: r.day, palette: r.palette, backgrounds: r.backgrounds, units: r.units,
  })),
}
write('regions.json', JSON.stringify(regionsJson, null, 1))

write('units.json', JSON.stringify({
  wave: 4, name: '失序图书馆', since: SINCE,
  note: '21 名单位（7 首领 + 14 小怪）各五态 × 星夜/白昼 = 210 张；画布 400×400 透明底。',
  anchorsNote: 'muzzle=出手/技能点，hit=受击中心；坐标为 400×400 画布像素。',
  states: STATES, units,
}, null, 1))

write('cards.json', JSON.stringify({
  wave: 4, name: '失序图书馆', since: SINCE,
  note: '50 张卡牌（102–151）卡画 360×242 × 双风格 = 100 张；传说 111/121/131/141/151 另有外溢层 480×664 × 双风格 = 10 张。卡面沿用 wave3Cards.css 的 .w3 体系；数值为策划稿初值，接入前需平衡测试。',
  cardCss: 'frontend/src/styles/wave3Cards.css',
  cards,
}, null, 1))

write('relics.json', JSON.stringify({
  wave: 4, name: '失序图书馆', since: SINCE,
  note: '15 件遗物：128×128 细画 + 32×32 简化轮廓 × 星夜/白昼 = 60 张，透明底；星夜用黄铜边与单点发光，白昼用墨线、双色铅笔与纸质阴影。触发时只动一个部件，总时长约 0.45 秒；弱动效模式改用描边替代。',
  sizes: [128, 32], relics,
}, null, 1))

/* 首轮兼容：region-02.json / card-111.json 继续产出 */
const r02 = regionById['02']
write('region-02.json', JSON.stringify({
  wave: 4, name: '失序图书馆', region: {
    id: '02', key: 'region-02', title: r02.title, subtitle: r02.subtitle, topic: r02.topic, number: '02',
    night: r02.night, day: r02.day, palette: r02.palette,
  },
  backgrounds: r02.backgrounds,
  cast: units.filter(u => u.region === '02').map(u => ({ id: u.id, name: u.name, role: u.role, anchors: u.anchors, states: u.files })),
  anchorsNote: regionsJson.anchorsNote,
  units: units.filter(u => u.region === '02'),
}, null, 1))

write('card-111.json', JSON.stringify({
  wave: 4, note: '卡牌 111 可达性分析（Java · 2 费 · 传说 · 技能）；卡面沿用 wave3Cards.css 的 .w3 体系。',
  card: cards.find(c => c.id === 111),
}, null, 1))

const manifest = {
  wave: 4, name: '失序图书馆', version: 'full', since: SINCE,
  counts: {
    regions: regions.length, backgrounds: bgCount,
    units: units.length, actorSvg: actorCount,
    cards: cards.length, cardArtSvg: cardArtCount, cardExtraSvg: cardExtraCount,
    relics: relics.length, relicSvg: relicCount,
    totalSvg: bgCount + actorCount + cardArtCount + cardExtraCount + relicCount,
  },
  files: {
    regions: 'region-{01..07}/{night|day}/bg-{land|port}.svg',
    actors: 'region-{01..07}/{night|day}/{unitId}-{idle|charge|attack|hit|death}.svg',
    cardArt: 'cards/{night|day}/{id}-{artKey}.svg',
    cardExtra: 'cards/{night|day}/{id}-{artKey}-extra.svg（111 / 121 / 131 / 141 / 151）',
    relics: 'relics/{night|day}/{id}-{128|32}.svg',
    regionsJson: 'regions.json', unitsJson: 'units.json', cardsJson: 'cards.json', relicsJson: 'relics.json',
    legacy: ['region-02.json', 'card-111.json'],
    cardCss: 'frontend/src/styles/wave3Cards.css（复用，未改动）',
    gallery: 'docs/card-concept-d/index.html',
  },
  notes: [
    '只新增素材：未修改任何既有组件、样式、资源与策划文档；运行时接线由接入方完成。',
    '卡牌数值为策划稿初值，接入前需平衡测试。',
    '角色 400×400 透明底五态；背景横 1600×900 / 竖 900×1600；卡画 360×242，卡面 400×584；遗物 128×128 与 32×32。',
  ],
  bytes: Math.round(bytes / 1024),
}
write('manifest.json', JSON.stringify(manifest, null, 1))

/* ============================== 检视台数据（file:// 可开） ============================== */
const dataJs = `/* 自动生成：node docs/card-concept-d/src/build.mjs */
window.W4_DATA = ${JSON.stringify({
  meta: {
    wave: 4, title: '失序图书馆', round: '全量素材',
    since: SINCE, prefix: PREFIX,
    counts: manifest.counts,
    notes: manifest.notes,
    files: manifest.files,
  },
  regions: regionsJson.regions,
  units,
  cards,
  relics,
}, null, 1)};
`
fs.writeFileSync(path.join(docs, 'data.js'), dataJs)

console.log(`regions ${regions.length} · bg ${bgCount} · units ${units.length} (svg ${actorCount}) · cards ${cards.length} (art ${cardArtCount}, extra ${cardExtraCount}) · relics ${relics.length} (svg ${relicCount}) · total svg ${manifest.counts.totalSvg} · ${(bytes / 1024).toFixed(1)}KB`)
