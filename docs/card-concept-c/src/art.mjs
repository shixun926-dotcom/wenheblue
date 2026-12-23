import { makeKit, theme, rng, HALO_KEYS } from './kit.mjs'
import { SCENES } from './scenes-index.mjs'

export function makeDefs(t) {
  const p = t.p
  if (t.style === 'day') {
    return `<defs>
<linearGradient id="${p}-bg" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${t.bg[0]}"/><stop offset=".55" stop-color="${t.bg[1]}"/><stop offset="1" stop-color="${t.bg[2]}"/></linearGradient>
<pattern id="${p}-hatch" width="5" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.7"/></pattern>
<pattern id="${p}-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r=".8" fill="${t.ink}" opacity=".2"/></pattern>
<filter id="${p}-rough" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".026" numOctaves="2" seed="${t.id}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.1" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs>`
  }
  let halos = ''
  for (const k of HALO_KEYS) {
    const c = k === 'accent' ? t.accent : t[k]
    halos += `<radialGradient id="${p}-h-${k}"><stop offset="0" stop-color="${c}" stop-opacity=".8"/><stop offset=".45" stop-color="${c}" stop-opacity=".26"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
  }
  return `<defs>
<linearGradient id="${p}-bg" x1="0" y1="0" x2=".65" y2="1"><stop offset="0" stop-color="${t.bg[0]}"/><stop offset=".55" stop-color="${t.bg[1]}"/><stop offset="1" stop-color="${t.bg[2]}"/></linearGradient>
${halos}
</defs>`
}

export function bgLayer(k, t) {
  const p = t.p
  if (t.style === 'day') {
    return `<rect width="360" height="242" fill="url(#${p}-bg)"/>
<ellipse cx="76" cy="44" rx="96" ry="58" fill="${t.accent}" opacity=".10"/>
<ellipse cx="302" cy="204" rx="92" ry="54" fill="${t.gold}" opacity=".11"/>
<ellipse cx="206" cy="126" rx="130" ry="78" fill="${t.white}" opacity=".28"/>
<rect width="360" height="242" fill="url(#${p}-dots)" opacity=".6"/>
<g fill="none" stroke="${t.ink}" stroke-opacity=".16" stroke-width="1.3" stroke-linecap="round"><path d="M10 36Q36 16 64 22"/><path d="M298 32Q322 18 348 30"/><path d="M18 214Q42 196 66 204"/><path d="M300 216Q326 200 346 212"/></g>
<g fill="${t.accent}" opacity=".28"><path d="M24 62l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2z"/><path d="M336 66l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z"/><path d="M332 196l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6z"/></g>`
  }
  const r = rng(t.id * 7 + 3)
  let stars = ''
  for (let i = 0; i < 34; i++) {
    const x = 10 + r() * 340, y = 8 + r() * 226, rr = 0.35 + r() * 1.15, op = 0.25 + r() * 0.6
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(2)}" fill="#fff" opacity="${op.toFixed(2)}"/>`
  }
  for (let i = 0; i < 6; i++) {
    const x = 20 + r() * 320, y = 14 + r() * 210, rr = 1.4 + r() * 1.9
    stars += k.star4(x, y, rr, i % 2 ? 'gold' : 'white', r() * 30, { noStroke: true, op: 0.6 + r() * 0.3, so: 0.55 })
  }
  const constellation = (pts, c) => `<g><polyline points="${pts.map(v => v.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.1"/>${pts.map(v => `<circle cx="${v[0]}" cy="${v[1]}" r="1.5" fill="${c}" opacity=".7"/>`).join('')}</g>`
  return `<rect width="360" height="242" fill="url(#${p}-bg)"/>
${k.halo(66, 52, 120, 'accent', 0.85)}
${k.halo(300, 198, 120, 'gold', 0.45)}
${k.halo(196, 30, 96, 'blue', 0.35)}
${stars}
${constellation([[22, 30], [54, 46], [40, 78], [82, 92], [118, 72]], t.accentL)}
${constellation([[240, 26], [266, 44], [252, 72], [288, 88]], t.ink)}`
}

export function artSvg(card, style) {
  const t = theme(style, card.school, card.id)
  const k = makeKit(t)
  const key = card.art || card.artKey
  const scene = SCENES[key]
  if (!scene) throw new Error('missing scene ' + key)
  const inner = scene(k, t, style, card.id)
  const defs = makeDefs(t)
  const bg = bgLayer(k, t)
  const wrapped = style === 'day'
    ? `<g class="w3-scene" filter="url(#${t.p}-rough)">${inner}</g>`
    : `<g class="w3-scene">${inner}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 242" preserveAspectRatio="xMidYMid slice" class="w3-art" data-id="${card.id}" data-style="${style}" aria-hidden="true" focusable="false">${defs}${bg}${wrapped}</svg>`
}
