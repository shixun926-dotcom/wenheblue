import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CARDS, SCHOOL_TITLES, RARITIES, ARCHETYPES, RESONANCE } from './cards.mjs'
import { SCHOOLS } from './kit.mjs'
import { artSvg } from './art.mjs'
import { extraSvg } from './extras.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../../..')
const outDir = path.join(root, 'frontend/src/assets/wave3')
const docsDir = path.join(root, 'docs/card-concept-c')

fs.mkdirSync(path.join(outDir, 'art/night'), { recursive: true })
fs.mkdirSync(path.join(outDir, 'art/day'), { recursive: true })
fs.mkdirSync(path.join(outDir, 'frames/night'), { recursive: true })
fs.mkdirSync(path.join(outDir, 'frames/day'), { recursive: true })

const cards = CARDS.map(c => ({
  id: c.id, name: c.name, school: c.school, schoolName: SCHOOLS[c.school].name, schoolTitle: SCHOOLS[c.school].title,
  cost: c.cost, type: c.type, rarity: c.rarity, legendary: c.legendary, priority: c.priority,
  main: c.main, sub: c.sub, effect: c.effect, brief: c.brief, tags: c.tags, artKey: c.art,
  ...(c.quote ? { quote: c.quote } : {}), ...(c.fxNight ? { fxNight: c.fxNight, fxDay: c.fxDay } : {}),
}))
fs.writeFileSync(path.join(outDir, 'cards.json'), JSON.stringify({ name: '群星共鸣', count: 50, note: '数值为设计稿初值，接入前需平衡测试', cards }, null, 1))

const art = []
const artNight = {}, artDay = {}
let total = 0
for (const c of cards) {
  const night = artSvg(c, 'night'), day = artSvg(c, 'day')
  art.push({ id: c.id, key: c.artKey, name: c.name, school: c.school, night, day })
  artNight[c.id] = night; artDay[c.id] = day
  fs.writeFileSync(path.join(outDir, `art/night/${c.id}-${c.artKey}.svg`), night)
  fs.writeFileSync(path.join(outDir, `art/day/${c.id}-${c.artKey}.svg`), day)
  total += night.length + day.length
}
fs.writeFileSync(path.join(outDir, 'card-art.json'), JSON.stringify({ note: '360×242 卡画，preserveAspectRatio="xMidYMid slice"；night=星夜版，day=白昼手账', art }))

const legendKeys = cards.filter(c => c.legendary).map(c => ({ id: c.id, key: c.artKey, name: c.name, school: c.school }))
const extras = {}
for (const { id, key } of legendKeys) {
  const night = extraSvg(key, 'night'), day = extraSvg(key, 'day')
  extras[key] = { id, night, day }
  fs.writeFileSync(path.join(outDir, `frames/night/${key}.svg`), night)
  fs.writeFileSync(path.join(outDir, `frames/day/${key}.svg`), day)
}

const manifest = {
  name: '星海拾忆 · 第三弹「群星共鸣」', code: 'wave3', since: '2026-12-19',
  cards: 50, ids: [52, 101], poolBefore: 52, poolAfter: 102,
  note: '新增素材；未修改任何原版卡牌/运行时文件。数值为设计稿初值，接入前需平衡测试。',
  files: {
    cards: 'frontend/src/assets/wave3/cards.json',
    cardArt: 'frontend/src/assets/wave3/card-art.json',
    artDir: 'frontend/src/assets/wave3/art/{night|day}/{id}-{key}.svg',
    framesDir: 'frontend/src/assets/wave3/frames/{night|day}/{key}.svg',
    css: 'frontend/src/styles/wave3Cards.css',
    gallery: 'docs/card-concept-c/index.html',
  },
  canvas: { card: [400, 584], art: [360, 242] },
  styles: ['night', 'day'],
  schools: Object.fromEntries(Object.entries(SCHOOLS).map(([k, v]) => [k, { name: v.name, title: v.title, label: v.label, glyph: v.glyph, accent: v.accent, glow: v.glow }])),
  rarities: RARITIES,
  legends: legendKeys,
  priority: cards.filter(c => c.priority).map(c => c.id),
  archetypes: ARCHETYPES,
  resonance: RESONANCE,
  schoolTitles: SCHOOL_TITLES,
}
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 1))

// 供检视台 file:// 直接打开的数据包（经典脚本，无 fetch、无依赖）
const sortedArt = {}
for (const a of art) sortedArt[a.id] = { night: a.night, day: a.day }
const dataJs = `/* 自动生成：node docs/card-concept-c/src/build.mjs */\nwindow.W3_DATA = ${JSON.stringify({ cards, meta: manifest, art: sortedArt, extras })};\n`
fs.writeFileSync(path.join(docsDir, 'data.js'), dataJs)

console.log(`cards ${cards.length} · art ${art.length * 2} svg (${(total / 1024).toFixed(1)}KB) · extras ${legendKeys.length * 2} · data.js ${(dataJs.length / 1024).toFixed(0)}KB`)
