// 星海拾忆 · 第四弹「失序图书馆」· 卡牌卡画 / 外溢层包装与共用小件
// 卡画 360×242（.w3-art），外溢层 480×664（-40 -40 480 664，.w3-extra-svg）
import { makeKit, theme, SCHOOLS } from '../../card-concept-c/src/kit.mjs'
import { makeDefs, bgLayer } from '../../card-concept-c/src/art.mjs'

export const KAI = `KaiTi, STKaiti, 'Kaiti SC', FangSong, serif`
const escT = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** 卡面红线（白昼墨线压红铅笔；星夜发红光丝） */
export function redThread(k, d, w = 3.2, c = 'coral') {
  const { day, L } = k
  if (day) return L(d, 'ink', w + 1.8, { op: 0.5 }) + L(d, c === 'coral' ? 'red' : c, w) + L(d, 'coralL', w * 0.3, { op: 0.6 })
  return `<g opacity=".3"><path d="${d}" fill="none" stroke="${k.col(c)}" stroke-width="${w * 3.4}" stroke-linecap="round"/></g>` + L(d, c, w) + L(d, 'white', w * 0.3, { op: 0.7 })
}

/** 图钉 */
export function pinDot(k, x, y, r = 6, c = 'coral') {
  const { day, L, at, t } = k
  if (day) {
    return at(x, y, 0, 1,
      L(`M0 0L2 ${r * 3.2}`, 'silver', 2.2) +
      `<circle r="${r}" fill="${k.col(c)}" stroke="${t.ink}" stroke-width="1.8"/><circle cx="${-r * 0.3}" cy="${-r * 0.3}" r="${r * 0.32}" fill="#fff" opacity=".7"/>`)
  }
  return at(x, y, 0, 1,
    `<circle r="${r * 1.9}" fill="${k.col(c)}" opacity=".24"/><circle r="${r}" fill="${k.col(c)}" stroke="#fff" stroke-width="1.4"/><circle r="${r * 0.32}" fill="#fff" opacity=".85"/>`)
}

/** 便签式文字条（小标签） */
export function tagText(k, x, y, txt, o = {}) {
  const { P, L, at, rectD, circle } = k
  const fs = o.fs ?? 14, w = o.w ?? (txt.length * fs + 20), h = o.h ?? 24
  const fill = o.fill ?? (k.day ? 'goldL' : 'charcoal')
  const tc = o.c ?? (k.day ? '#5a3d10' : '#ffe9b0')
  return at(x, y, o.rot ?? 0, 1,
    P(rectD(-w / 2, -h / 2, w, h, 5), fill, { sw: o.sw ?? 1.8, op: k.day ? (o.op ?? 0.95) : (o.op ?? 0.75), hatch: false }) +
    (o.hole ? circle(-w / 2 + 9, 0, 2.4, k.day ? 'paper' : 'gold', { sw: 1.1, hatch: false }) : '') +
    `<text x="${o.hole ? 4 : 0}" y="${fs * 0.36}" text-anchor="middle" font-family="${o.kai ? KAI : 'Georgia, serif'}" font-size="${fs}" font-weight="${o.weight ?? 700}" fill="${tc}">${escT(txt)}</text>`)
}

/** 手写小注（铅笔 / 淡墨） */
export function kNote(k, x, y, str, o = {}) {
  const c = o.c ?? (k.day ? '#6b5747' : '#fff0c4')
  return `<text x="${x}" y="${y}" text-anchor="${o.anchor ?? 'start'}" font-family="${KAI}" font-size="${o.fs ?? 14}" font-weight="${o.weight ?? 600}" fill="${c}" opacity="${o.op ?? 0.85}"${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''}>${escT(str)}</text>`
}

/** 白昼胶带 / 星夜小星点：成对出现 */
export function accents(k, style) {
  const { day, tape, star4, spark, L } = k
  if (day) {
    return tape(38, 42, 44, 13, -30, 'coralL') + tape(318, 46, 40, 12, 26, 'goldL') +
      L('M22 212Q46 198 70 206M300 212Q324 198 346 210', 'ink', 1.5, { op: 0.22 })
  }
  return star4(34, 38, 6, 'goldL', 10, { sw: 1.2 }) + star4(330, 204, 5, 'gold', 0, { sw: 1.2 }) +
    spark(118, 30, 3.2, 'white') + spark(300, 50, 3, 'goldL') + L('M28 204Q58 216 86 210', 'white', 1.4, { dash: '4 8', op: 0.28 })
}

/** 卡画 SVG 包装 */
export function cardSvg(def, style) {
  const t = theme(style, def.school, def.id)
  const k = makeKit(t)
  const inner = def.scene(k, style)
  const wrapped = style === 'day' ? `<g class="w3-scene" filter="url(#${t.p}-rough)">${inner}</g>` : `<g class="w3-scene">${inner}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 242" preserveAspectRatio="xMidYMid slice" class="w3-art" data-id="${def.id}" data-style="${style}" data-key="${def.artKey}" aria-hidden="true" focusable="false">${makeDefs(t)}${bgLayer(k, t)}${wrapped}</svg>`
}

/** 传说外溢层 SVG 包装 */
export function extraSvg(def, style) {
  const t = theme(style, def.school, def.id)
  const k = makeKit(t)
  const inner = def.extra(k, style)
  const wrap = style === 'day' ? `<g filter="url(#${t.p}-rough)">${inner}</g>` : `<g>${inner}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 480 664" class="w3-extra-svg" data-key="${def.artKey}" data-style="${style}" aria-hidden="true" focusable="false">${makeDefs(t)}${wrap}</svg>`
}

/** 汇总字段：学校名、标题、稀有度 */
export function finishCard(raw) {
  const s = SCHOOLS[raw.school]
  return {
    ...raw,
    schoolName: s.name, schoolTitle: s.title,
    legendary: raw.rarity === '传说',
    sub: raw.sub ?? raw.effect,
  }
}
