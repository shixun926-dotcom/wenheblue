// 白昼航行手账 · 航线跨页（八景 × 横/竖）
// 每张：奶油纸底 + 远景防远层 dl-far / 近景边缘层 dl-near / 守卫提示层 dl-guard；中央留空、底部渐隐
import { C, defs, sh, tape, star, xstar, dash } from './lib.mjs';

const INK = C.ink, PAPER = C.paper;

/* ---------- 通用小工具 ---------- */
const T = (x, y, rot, inner, sc = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">${inner}</g>`;
const lin = (id, x1, y1, x2, y2, stops) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient>`;
const rad = (id, stops, cx = '.5', cy = '.5', r = '.6') =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</radialGradient>`;
const note = (x, y, text, rot = 0, size = 24, anchor = 'start', color = C.ink2, op = .75, ls = 3) =>
  `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" text-anchor="${anchor}" font-family="'KaiTi','STKaiti','Kaiti SC',serif" font-size="${size}" font-weight="700" fill="${color}" opacity="${op}" letter-spacing="${ls}">${esc(text)}</text>`;
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
const pencilArrow = (x, y, rot, len, label) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 H${len}" stroke="${C.ink}" stroke-width="2.4" stroke-dasharray="1 7" stroke-linecap="round" fill="none"/><path d="M${len} 0 l-12 -7 M${len} 0 l-12 7" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" fill="none"/>` + (label ? note(6, -8, label, 0, 17, 'start', C.ink2, .65, 2) : '') + `</g>`;

const cloudD = 'M-150 22 C-174 -18 -126 -52 -84 -36 C-66 -80 4 -88 30 -46 C72 -68 130 -38 118 8 C152 10 160 46 120 54 H-128 C-168 52 -174 28 -150 22 Z';
function cloud(ns, x, y, sc = 1, flip = false) {
  const f = flip ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${sc * f} ${sc})" opacity=".93"><path d="${cloudD}" fill="${PAPER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="${cloudD}" fill="url(#${ns}-h-blueL)"/>` +
    `<path d="M-96 22 q22 -18 46 -6 M-40 4 q24 -16 50 -2 M34 26 q22 -12 44 0" stroke="${INK}" stroke-width="2.2" opacity=".35" fill="none" stroke-linecap="round"/></g>`;
}
function bubble(x, y, r, col = '#BFE0EA') {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" fill-opacity=".45" stroke="${INK}" stroke-width="2.4"/><path d="M${x - r * .5} ${y - r * .35} a${r * .55} ${r * .55} 0 0 1 ${r * .5} -${r * .4}" fill="none" stroke="${PAPER}" stroke-width="2.4" stroke-linecap="round"/>`;
}
function dandelion(x, y, r = 16) {
  let s = `<g transform="translate(${x} ${y})" class="dl-float-soft">`;
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    s += `<path d="M0 0 L${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}" stroke="${C.ink2}" stroke-width="1.8" stroke-linecap="round" opacity=".55"/><circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="2.6" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/>`;
  }
  s += `<circle r="3.4" fill="${C.goldL}" stroke="${C.ink}" stroke-width="1.8"/></g>`;
  return s;
}
function leafRubbing(x, y, sc, rot, col = C.mint, vein = C.mintD) {
  const d = 'M0 0 C40 -56 130 -64 168 0 C130 64 40 56 0 0 Z';
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" opacity=".8"><path d="${d}" fill="${col}" fill-opacity=".55" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M6 0 H160 M38 -6 L66 -26 M66 -6 L96 -32 M96 -4 L124 -26 M38 6 L66 26 M66 6 L96 32 M96 4 L124 26" stroke="${vein}" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>`;
}

/** 外框：纸底、颗粒、暗角、页脚渐隐（返回 {defsExtra, base, fade, meta}） */
function frame(ns, W, H, seed, grad, blobs, opt = {}) {
  const extra = `<defs>${grad}<filter id="${ns}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" stitchTiles="stitch" seed="${seed}"/><feColorMatrix type="saturate" values="0"/></filter>${lin(ns + '-fade', 0, 0, 0, 1, [[0, PAPER, 0], [.55, PAPER, .55], [1, PAPER, .96]])}</defs>`;
  const base = `<rect width="${W}" height="${H}" fill="url(#${ns}-bg)"/>` +
    (blobs || '') +
    `<g opacity=".55">${ruleLines(ns, W, H)}</g>`;
  const grain = `<rect width="${W}" height="${H}" filter="url(#${ns}-grain)" opacity=".2" style="mix-blend-mode:multiply"/>` +
    `<rect width="${W}" height="${H}" fill="url(#${ns}-vig)"/>`;
  const fadeH = Math.round(H * .32);
  const fade = `<rect y="${H - fadeH}" width="${W}" height="${fadeH}" fill="url(#${ns}-fade)"/>`;
  return { extra, base, grain, fade };
}
function ruleLines(ns, W, H) {
  // 纸边横线：只在四周很淡
  let s = '';
  for (let y = 54; y < H; y += 46) s += `<path d="M0 ${y} H${W}" stroke="#7FA0B5" stroke-opacity=".12" stroke-width="1.2"/>`;
  return s;
}

function finish(ns, W, H, inner, extraDefs) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="dl-bg dl-svg" preserveAspectRatio="xMidYMid slice">` +
    defs(ns, 31) + extraDefs + inner + `</svg>`;
  return svg;
}

/* ============================================================
 * 01 曙光环带
 * ========================================================== */
function dawnRing(ns, W, H, V) {
  const seed = 101;
  const lx = V ? W * .5 : W * .7, ly = V ? H * .17 : H * .22;
  const grad = lin(ns + '-bg', 0, 0, 0, 1, [[0, '#F9D6A2'], [.34, '#FCE7C4'], [.68, '#FFF3DE'], [1, '#FFF9EA']]) +
    rad(ns + '-vig', [[.55, '#7A4A22', 0], [1, '#7A4A22', .16]]);
  const blobs = `<g filter="url(#${ns}-soft)"><ellipse cx="${lx}" cy="${ly}" rx="${W * .22}" ry="${H * .2}" fill="#F6B36B" opacity=".55"/><ellipse cx="${W * .1}" cy="${H * .3}" rx="${W * .16}" ry="${H * .18}" fill="#F2A26B" opacity=".3"/><ellipse cx="${W * .9}" cy="${H * .26}" rx="${W * .12}" ry="${H * .16}" fill="#F3C58C" opacity=".35"/></g>`;
  const { extra, base, grain, fade } = frame(ns, W, H, seed, grad, blobs);
  const ringS = V ? 1.05 : 1.5;

  // 远景：日出圆盘 + 圆规三环 + 排线云
  let far = `<g class="dl-far">`;
  far += `<circle cx="${lx}" cy="${ly}" r="${120 * ringS}" fill="#F9C27C" opacity=".75" filter="url(#${ns}-soft)"/>`;
  far += T(lx, ly, -14, `<g><ellipse rx="${230 * ringS}" ry="${64 * ringS}" fill="none" stroke="${C.coral}" stroke-width="3.6" stroke-dasharray="10 9" stroke-linecap="round" opacity=".7"/>` +
    `<ellipse rx="${176 * ringS}" ry="${48 * ringS}" fill="none" stroke="${C.gold}" stroke-width="3.2" stroke-linecap="round" opacity=".75"/>` +
    `<ellipse rx="${124 * ringS}" ry="${33 * ringS}" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-dasharray="3 8" stroke-linecap="round" opacity=".6"/></g>`);
  far += `<circle cx="${lx}" cy="${ly}" r="${86 * ringS}" fill="#FBE3B6" stroke="${C.ink}" stroke-width="3.6"/>`;
  far += `<path d="M${lx - 86 * ringS} ${ly} A${86 * ringS} ${86 * ringS} 0 0 1 ${lx + 86 * ringS} ${ly} Z" fill="#F3A45E" stroke="${C.ink}" stroke-width="3.6" stroke-linejoin="round"/>`;
  // 地平弧线
  far += `<path d="M0 ${H * (V ? .37 : .46)} Q${W * .5} ${H * (V ? .34 : .4)} ${W} ${H * (V ? .38 : .47)}" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-dasharray="3 9" opacity=".45"/>`;
  far += cloud(ns, V ? W * .14 : W * .13, H * (V ? .24 : .2), V ? .62 : .85, false);
  far += cloud(ns, V ? W * .86 : W * .9, H * (V ? .07 : .12), V ? .48 : .62, true);
  far += cloud(ns, W * .06, H * (V ? .33 : .36), V ? .38 : .5, true);
  far += `</g>`;

  // 近景边缘：撕纸山丘、纸胶带、手写注
  let near = `<g class="dl-near">`;
  if (V) {
    near += `<path d="M0 ${H * .92} Q${W * .22} ${H * .86} ${W * .42} ${H * .93} T${W * .82} ${H * .9} L${W} ${H * .86} V${H} H0 Z" fill="${C.peach}" opacity=".55" stroke="${INK}" stroke-width="3.2"/>`;
    near += `<path d="M0 ${H * .95} Q${W * .3} ${H * .9} ${W * .58} ${H * .96} T${W} ${H * .93} V${H} H0 Z" fill="${C.kraft}" opacity=".6" stroke="${INK}" stroke-width="3.2"/>`;
  } else {
    near += `<path d="M0 ${H * .86} Q${W * .09} ${H * .76} ${W * .2} ${H * .88} T${W * .42} ${H * .9} V${H} H0 Z" fill="${C.peach}" opacity=".5" stroke="${INK}" stroke-width="3.4"/>`;
    near += `<path d="M${W} ${H * .84} Q${W * .92} ${H * .74} ${W * .82} ${H * .88} T${W * .6} ${H * .92} V${H} H${W} Z" fill="${C.kraft}" opacity=".55" stroke="${INK}" stroke-width="3.4"/>`;
  }
  near += T(W * .06, H * .08, -8, tape(0, 0, 72, 22, 0, 'rgba(240,196,120,.8)'), V ? .9 : 1);
  near += T(W * .94, H * .1, 10, tape(0, 0, 64, 20, 0, 'rgba(150,200,188,.78)'), V ? .9 : 1);
  near += star(W * .09, H * .18, 9, C.goldL, 12) + star(W * .92, H * .3, 8, C.coralL, -10);
  near += note(V ? W * .06 : W * .04, V ? H * .045 : H * .07, '曙光环带 · 第一站', -2, V ? 24 : 30);
  near += note(W * .04, H * (V ? .885 : .94), '日出 05:34 · 三环同框，远山用淡杏色', -1.2, V ? 20 : 25, 'start', C.ink2, .72, 2);
  near += note(W * .96, H * (V ? .885 : .95), 'P.01', 0, V ? 22 : 28, 'end', C.ink2, .55, 2);
  near += pencilArrow(W * .78, H * (V ? .96 : .965), 180, V ? 110 : 180, '');
  near += `</g>`;

  // 守卫提示层：橙色描图纸翼膜从环带钻出 + 炭笔裂纹
  let guard = `<g class="dl-guard" opacity=".85">`;
  const gx = V ? W * .74 : W * .86, gy = V ? H * .32 : H * .34, gs = V ? .78 : 1.05;
  guard += T(gx, gy, 0, `<g>` +
    `<path d="M-10 -40 L124 -128 L150 -40 Z" fill="#F6B58E" fill-opacity=".82" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    `<path d="M0 10 L160 -58 L146 26 Z" fill="#F3C7A2" fill-opacity=".85" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    `<path d="M-6 44 L132 74 L78 120 Z" fill="#EE8A66" fill-opacity=".8" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    `<path d="M44 -84 l18 16 -12 14 20 12 M62 -16 l20 8 -8 14 16 8" fill="none" stroke="${C.coral}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="-12" cy="18" r="36" fill="#FFEBD0" stroke="${INK}" stroke-width="3.4" stroke-dasharray="5 7"/>` +
    `</g>`, gs);
  guard += `<ellipse cx="${V ? W * .5 : W * .7}" cy="${H * (V ? .5 : .55)}" rx="${W * .26}" ry="${H * .2}" fill="none" stroke="${C.coral}" stroke-width="2.8" stroke-dasharray="4 11" stroke-linecap="round" opacity=".55"/>`;
  guard += note(V ? W * .56 : W * .76, V ? H * .385 : H * .46, '守卫 · 熔核巨龙', 0, V ? 19 : 23, 'middle', C.coral, .8, 3);
  guard += `</g>`;

  const inner = base
    + `<g filter="url(#${ns}-wob)">${far}</g>`
    + fade
    + `<g filter="url(#${ns}-wob)">${near}</g>`
    + `<g filter="url(#${ns}-wob)">${guard}</g>`
    + grain;
  return finish(ns, W, H, inner, extra);
}

/* ============================================================
 * 02 深海星云
 * ========================================================== */
function deepSea(ns, W, H, V) {
  const seed = 102;
  const grad = lin(ns + '-bg', 0, 0, 0, 1, [[0, '#C7E4EC'], [.4, '#E3F2F3'], [.75, '#F6FAF3'], [1, '#FFF9EA']]) +
    rad(ns + '-vig', [[.55, '#28566A', 0], [1, '#28566A', .16]]);
  const blobs = `<g filter="url(#${ns}-soft)"><ellipse cx="${W * .14}" cy="${H * .26}" rx="${W * .2}" ry="${H * .18}" fill="#8FC7DB" opacity=".5"/><ellipse cx="${W * .88}" cy="${H * .34}" rx="${W * .14}" ry="${H * .2}" fill="#9AD4C8" opacity=".4"/><ellipse cx="${W * .5}" cy="${H * .04}" rx="${W * .34}" ry="${H * .08}" fill="#B8E0EA" opacity=".5"/></g>`;
  const { extra, base, grain, fade } = frame(ns, W, H, seed, grad, blobs);

  let far = `<g class="dl-far">`;
  // 水彩鱼群（虚线剪影）
  const fish = (x, y, s, rot, col) => T(x, y, rot, `<path d="M-30 0 C-14 -18 14 -18 28 0 C14 18 -14 18 -30 0 Z M-30 0 L-46 -12 V12 Z" fill="${col}" fill-opacity=".6" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-dasharray="6 5"/><circle cx="10" cy="-4" r="3" fill="${INK}"/>`, s);
  far += fish(W * .16, H * .19, V ? .8 : 1.05, -8, C.blueL) + fish(W * .26, H * .13, V ? .6 : .8, -14, C.mintL) + fish(W * .84, H * .21, V ? .75 : 1, 12, C.blueL);
  // 气泡串（两侧）
  for (const [fx, fy, r] of [[.08, .32, 20], [.13, .26, 10], [.04, .42, 13], [.92, .28, 17], [.88, .35, 9], [.96, .4, 14], [.1, .62, 8], [.9, .6, 11]]) far += bubble(W * fx, H * fy, r * (V ? 1 : 1.35) * .9);
  // 海草边饰
  for (const side of [0, 1]) {
    const bx = side ? W * .965 : W * .035;
    for (let i = 0; i < 4; i++) {
      const px = bx + (side ? -1 : 1) * i * (V ? 14 : 26), ph = H * (V ? .16 : .2) * (1 - i * .12);
      far += `<path d="M${px} ${H * (V ? .52 : .58)} q${side ? -18 : 18} ${-ph * .3} 0 ${-ph * .55} q${side ? 16 : -16} ${-ph * .3} ${side ? -6 : 6} ${-ph * .45}" fill="none" stroke="${C.mintD}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
    }
  }
  far += `</g>`;

  let near = `<g class="dl-near">`;
  // 标本标签（吊牌）
  const tag = (x, y, rot, label, fill = C.kraft) => T(x, y, rot, `<path d="M-30 0 L10 -22 H96 V22 H10 Z" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><circle cx="2" cy="0" r="5.6" fill="${PAPER}" stroke="${INK}" stroke-width="2.4"/><path d="M20 -4 H80 M20 8 H62" stroke="${INK}" stroke-width="2.2" stroke-dasharray="4 5" fill="none" opacity=".55"/><text x="22" y="4" font-family="'KaiTi',serif" font-size="15" font-weight="700" fill="${INK}" opacity=".85">${esc(label)}</text>`, V ? .82 : 1);
  near += `<path d="M${W * .1} ${H * .03} q40 34 26 84" fill="none" stroke="${INK}" stroke-width="2.2" stroke-dasharray="3 6" opacity=".5"/>`;
  near += tag(W * .13, H * .155, 8, 'No.02 深海', C.cream);
  near += tag(W * .78, H * .13, -6, '潮汐标本', C.peach) + `<path d="M${W * .7} ${H * .02} q52 40 46 74" fill="none" stroke="${INK}" stroke-width="2.2" stroke-dasharray="3 6" opacity=".5"/>`;
  // 海星与贝壳（下角）
  near += T(W * .07, H * (V ? .8 : .86), -14, `<path d="M0 -34 L10 -10 L36 -8 L16 10 L22 36 L0 22 L-22 36 L-16 10 L-36 -8 L-10 -10 Z" fill="${C.coralL}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`, V ? .9 : 1.2);
  near += T(W * .93, H * (V ? .82 : .87), 16, `<path d="M-30 0 A30 30 0 0 1 30 0 Z" fill="${C.goldL}" stroke="${INK}" stroke-width="3.2"/><path d="M0 0 L-18 -24 M0 0 V-30 M0 0 L18 -24" stroke="${INK}" stroke-width="2.2" opacity=".5" fill="none" stroke-linecap="round"/>`, V ? .85 : 1.15);
  // 波浪线
  near += `<path d="M0 ${H * (V ? .9 : .95)} q30 -16 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="${C.blueD}" stroke-width="3" opacity=".35"/>`;
  near += note(V ? W * .07 : W * .04, V ? H * .045 : H * .07, '深海星云 · 水色与气泡', -1.5, V ? 24 : 30);
  near += note(W * .1, H * (V ? .92 : .965), '浅湖蓝晕染 · 气泡沿着页边往上漂', 1, V ? 19 : 24, 'start', C.ink2, .7, 2);
  near += note(W * .95, H * (V ? .92 : .975), 'P.02', 0, V ? 22 : 28, 'end', C.ink2, .55, 2);
  near += `</g>`;

  // 守卫：潜水钟 + 潮线
  let guard = `<g class="dl-guard" opacity=".85">`;
  const gx = V ? W * .78 : W * .86, gy = V ? H * .27 : H * .3, gs = V ? .8 : 1.05;
  guard += T(gx, gy, 0, `<g>` +
    `<path d="M0 -96 a22 22 0 1 1 .1 0" fill="none" stroke="${C.gold}" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M-74 36 C-78 -34 -40 -72 0 -72 C40 -72 78 -34 74 36 Z" fill="#CFE3EA" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    `<rect x="-88" y="30" width="176" height="26" rx="9" fill="${C.goldL}" stroke="${INK}" stroke-width="3.6"/>` +
    `<circle cx="0" cy="-6" r="36" fill="${C.gold}" stroke="${INK}" stroke-width="3.6"/><circle cx="0" cy="-6" r="24" fill="#BFE0EA" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M-30 74 q13 -12 26 0 t26 0 t26 0 t26 0" fill="none" stroke="${C.blueD}" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="M-96 100 q14 -12 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" fill="none" stroke="${C.blueD}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="8 7" opacity=".7"/>` +
    `</g>`, gs);
  guard += bubble(V ? W * .66 : W * .74, V ? H * .21 : H * .22, V ? 12 : 16) + bubble(V ? W * .88 : W * .95, V ? H * .3 : H * .36, V ? 9 : 12);
  guard += note(V ? W * .62 : W * .78, V ? H * .39 : H * .47, '守卫 · 深渊守卫', 0, V ? 19 : 23, 'middle', C.blueD, .85, 3);
  guard += `</g>`;

  const inner = base + `<g filter="url(#${ns}-wob)">${far}</g>` + fade + `<g filter="url(#${ns}-wob)">${near}</g><g filter="url(#${ns}-wob)">${guard}</g>` + grain;
  return finish(ns, W, H, inner, extra);
}

/* ============================================================
 * 03 永夜核心
 * ========================================================== */
function eternalCore(ns, W, H, V) {
  const seed = 103;
  const grad = lin(ns + '-bg', 0, 0, 0, 1, [[0, '#D3E5F0'], [.4, '#E9F3F8'], [.78, '#F7FAF6'], [1, '#FFF9EA']]) +
    rad(ns + '-vig', [[.55, '#1F3558', 0], [1, '#1F3558', .16]]);
  const ex = V ? W * .88 : W * .92, ey = V ? H * .11 : H * .14, es = V ? 1.0 : 1.3;
  const blobs = `<g filter="url(#${ns}-soft)"><ellipse cx="${W * .2}" cy="${H * .22}" rx="${W * .2}" ry="${H * .16}" fill="#A9CDE6" opacity=".45"/><ellipse cx="${W * .72}" cy="${H * .08}" rx="${W * .3}" ry="${H * .08}" fill="#BBD9EC" opacity=".5"/></g>`;
  const { extra, base, grain, fade } = frame(ns, W, H, seed, grad, blobs);

  let far = `<g class="dl-far">`;
  // 右上角靛蓝日蚀
  far += T(ex, ey, 0, `<g>` +
    `<rect x="-88" y="-88" width="176" height="176" rx="10" fill="${C.indigo}" stroke="${INK}" stroke-width="4"/>` +
    `<rect x="-88" y="-88" width="176" height="176" rx="10" fill="url(#${ns}-dots)" opacity=".5"/>` +
    `<circle cx="-6" cy="-4" r="52" fill="none" stroke="${C.goldL}" stroke-width="4" stroke-dasharray="3 7" opacity=".9"/>` +
    `<circle cx="-6" cy="-4" r="38" fill="${C.indigoM}" stroke="${C.goldL}" stroke-width="3.4"/>` +
    `<circle cx="10" cy="-14" r="34" fill="${C.indigo}"/>` +
    `<path d="M-58 86 H58" stroke="${C.goldL}" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round" opacity=".7"/>` +
    `<text x="0" y="118" text-anchor="middle" font-family="'KaiTi',serif" font-size="17" fill="${C.indigo}" opacity=".75" letter-spacing="3">日蚀 · 留白一格</text>` +
    `</g>`, es);
  // 星图虚线连线
  far += `<path d="M${W * .07} ${H * .2} L${W * .2} ${H * .12} L${W * .33} ${H * .24} L${W * .46} ${H * .15} M${W * .64} ${H * .24} L${W * .74} ${H * .33}" fill="none" stroke="${C.indigoL}" stroke-width="2.4" stroke-dasharray="3 8" opacity=".55"/>`;
  for (const [fx, fy, r] of [[.07, .2, 5], [.2, .12, 4], [.33, .24, 5], [.46, .15, 4], [.64, .24, 4.4], [.74, .33, 5], [.12, .43, 3.4], [.9, .43, 3.4]]) far += xstar(W * fx, H * fy, r * (V ? 1 : 1.25), r > 4.5 ? C.goldL : C.paper, 12);
  // 冰蓝弧
  far += `<path d="M${-W * .05} ${H * .48} Q${W * .28} ${H * .3} ${W * .58} ${H * .44}" fill="none" stroke="${C.blueD}" stroke-width="2.6" stroke-dasharray="10 10" opacity=".35"/>`;
  far += `</g>`;

  let near = `<g class="dl-near">`;
  // 左侧页边刻度尺
  if (!V) {
    for (let i = 0; i < 16; i++) near += `<path d="M36 ${H * .2 + i * 26} h${i % 4 === 0 ? 22 : 12}" stroke="${INK}" stroke-width="2.2" opacity=".4" stroke-linecap="round"/>`;
  } else {
    for (let i = 0; i < 14; i++) near += `<path d="M${W * .07 + i * 26} ${H * .965} v${i % 4 === 0 ? -22 : -12}" stroke="${INK}" stroke-width="2.2" opacity=".4" stroke-linecap="round"/>`;
  }
  near += T(W * .055, H * (V ? .92 : .88), -12, `<path d="M0 0 H96 L84 22 H-12 Z" fill="${C.indigoL}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M8 8 H74 M12 15 H60" stroke="${C.paper}" stroke-width="2.2" opacity=".65" stroke-linecap="round"/>`, V ? .8 : 1);
  near += T(W * .94, H * (V ? .9 : .92), 8, tape(0, 0, 64, 22, 0, 'rgba(240,196,120,.8)'), V ? .85 : 1);
  near += note(V ? W * .07 : W * .04, V ? H * .045 : H * .07, '永夜核心 · 折页与括号', -1.4, V ? 24 : 30);
  near += note(W * .05, H * (V ? .9 : .955), '右上角留一小块靛蓝日蚀，其余保持冰蓝纸面', 1, V ? 18 : 23, 'start', C.ink2, .7, 2);
  near += note(W * .95, H * (V ? .9 : .96), 'P.03', 0, V ? 22 : 28, 'end', C.ink2, .55, 2);
  near += `</g>`;

  // 守卫：括号与折页排成星轨（缺一位）
  let guard = `<g class="dl-guard" opacity=".85">`;
  const gx = V ? W * .76 : W * .85, gy = V ? H * .29 : H * .33, gs = V ? .8 : 1.08;
  let pages = '';
  const skip = 1;
  for (let i = 0; i < 7; i++) {
    const a = -90 + i * (360 / 7);
    if (i === skip) { pages += `<g transform="rotate(${a + 360 / 7})"><rect x="-11" y="-88" width="22" height="36" rx="2" fill="none" stroke="${C.coral}" stroke-width="2.6" stroke-dasharray="4 5"/></g>`; continue; }
    pages += `<g transform="rotate(${a})"><path d="M-11 -88 L11 -84 L10 -50 L-10 -54 Z" fill="${i % 2 ? C.cream : C.paper}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/></g>`;
  }
  guard += T(gx, gy, 0, `<g>` +
    `<g class="dl-spin-soft" style="transform-origin:0 0">${pages}</g>` +
    `<path d="M-108 -58 C-126 -58 -124 -30 -124 -14 C-124 -4 -130 2 -140 4 C-130 6 -124 12 -124 22 C-124 38 -126 66 -108 66" fill="none" stroke="${C.indigoM}" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="M108 -58 C126 -58 124 -30 124 -14 C124 -4 130 2 140 4 C130 6 124 12 124 22 C124 38 126 66 108 66" fill="none" stroke="${C.indigoM}" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="M-34 4 Q0 -34 34 4 Q0 42 -34 4 Z" fill="${C.paper}" stroke="${INK}" stroke-width="3.4"/><ellipse cx="0" cy="4" rx="9" ry="24" fill="${C.indigo}" stroke="${INK}" stroke-width="2.4"/>` +
    `</g>`, gs);
  guard += note(V ? W * .58 : W * .74, V ? H * .4 : H * .48, '守卫 · 虚空编译者（缺第七面）', 0, V ? 17 : 22, 'middle', C.indigo, .85, 2);
  guard += `</g>`;

  const inner = base + `<g filter="url(#${ns}-wob)">${far}</g>` + fade + `<g filter="url(#${ns}-wob)">${near}</g><g filter="url(#${ns}-wob)">${guard}</g>` + grain;
  return finish(ns, W, H, inner, extra);
}

/* ============================================================
 * 04 熔铸星港
 * ========================================================== */
function forgePort(ns, W, H, V) {
  const seed = 104;
  const grad = lin(ns + '-bg', 0, 0, 0, 1, [[0, '#F9D2AC'], [.35, '#FCE2C6'], [.7, '#FFF0DC'], [1, '#FFF9EA']]) +
    rad(ns + '-vig', [[.55, '#7A3A1C', 0], [1, '#7A3A1C', .16]]);
  const blobs = `<g filter="url(#${ns}-soft)"><ellipse cx="${W * .82}" cy="${H * .3}" rx="${W * .2}" ry="${H * .2}" fill="#F08A5A" opacity=".4"/><ellipse cx="${W * .12}" cy="${H * .18}" rx="${W * .18}" ry="${H * .14}" fill="#F6B58E" opacity=".45"/></g>`;
  const { extra, base, grain, fade } = frame(ns, W, H, seed, grad, blobs);
  const hx = V ? W * .75 : W * .84, hy = V ? H * .27 : H * .3, hs = V ? .82 : 1.12;

  let far = `<g class="dl-far">`;
  // 对开铁钳闸臂 + 炉口
  far += T(hx, hy, 0, `<g>` +
    `<circle cx="0" cy="14" r="58" fill="#FFD08E" opacity=".9" filter="url(#${ns}-soft)"/>` +
    `<circle cx="0" cy="14" r="38" fill="#F2743A" stroke="${INK}" stroke-width="3.6"/><circle cx="0" cy="14" r="22" fill="#FFE2A6" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M-128 -34 C-110 -98 -30 -112 0 -52 C-26 -56 -48 -38 -52 6 L-90 34 C-112 18 -122 -8 -128 -34 Z" fill="${C.blueD}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>` +
    `<path d="M128 -34 C110 -98 30 -112 0 -52 C26 -56 48 -38 52 6 L90 34 C112 18 122 -8 128 -34 Z" fill="${C.blueD}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>` +
    `<path d="M-96 -66 C-84 -86 -60 -94 -40 -92 M96 -66 C84 -86 60 -94 40 -92" fill="none" stroke="${C.cream}" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round" opacity=".8"/>` +
    `<circle cx="-76" cy="-24" r="5" fill="${C.goldL}" stroke="${INK}" stroke-width="2.2"/><circle cx="-92" cy="-2" r="4" fill="${C.goldL}" stroke="${INK}" stroke-width="2.2"/><circle cx="76" cy="-24" r="5" fill="${C.goldL}" stroke="${INK}" stroke-width="2.2"/><circle cx="92" cy="-2" r="4" fill="${C.goldL}" stroke="${INK}" stroke-width="2.2"/>` +
    `</g>`, hs);
  // 工程草图：蓝线齿轮与标注
  far += T(W * .1, H * .2, -6, `<g opacity=".55" fill="none" stroke="${C.blueD}" stroke-width="2.4">` +
    `<circle r="42" stroke-dasharray="6 5"/><circle r="18"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2; return `<path d="M${(Math.cos(a) * 42).toFixed(1)} ${(Math.sin(a) * 42).toFixed(1)} L${(Math.cos(a) * 56).toFixed(1)} ${(Math.sin(a) * 56).toFixed(1)}"/>`; }).join('') +
    `<path d="M-68 0 H68 M0 -68 V68"/><path d="M-66 24 l8 -4 M66 24 l-8 -4"/></g>`, V ? .85 : 1.1);
  // 吊车
  far += `<path d="M${W * .02} ${H * .46} V${H * .12} L${W * .22} ${H * .12} L${W * .3} ${H * .25}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M${W * .22} ${H * .12} V${H * .2}" stroke="${INK}" stroke-width="2.6" stroke-dasharray="2 5" fill="none"/><rect x="${W * .3 - 12}" y="${H * .25}" width="24" height="18" rx="4" fill="${C.goldL}" stroke="${INK}" stroke-width="3"/>`;
  far += cloud(ns, V ? W * .2 : W * .28, H * (V ? .08 : .08), V ? .45 : .55, false);
  far += `</g>`;

  let near = `<g class="dl-near">`;
  if (!V) {
    near += `<path d="M0 ${H * .88} H${W * .26} L${W * .3} ${H} H0 Z" fill="${C.kraft}" opacity=".55" stroke="${INK}" stroke-width="3.4"/>`;
    near += `<path d="M${W} ${H * .87} H${W * .78} L${W * .72} ${H} H${W} Z" fill="${C.kraft}" opacity=".55" stroke="${INK}" stroke-width="3.4"/>`;
    for (let i = 0; i < 6; i++) near += `<circle cx="${W * .04 + i * W * .04}" cy="${H * .93}" r="4" fill="${C.goldL}" stroke="${INK}" stroke-width="2"/>`;
  } else {
    near += `<path d="M0 ${H * .9} H${W * .3} L${W * .36} ${H} H0 Z" fill="${C.kraft}" opacity=".55" stroke="${INK}" stroke-width="3.4"/>`;
    near += `<path d="M${W} ${H * .9} H${W * .72} L${W * .66} ${H} H${W} Z" fill="${C.kraft}" opacity=".55" stroke="${INK}" stroke-width="3.4"/>`;
  }
  near += T(W * .06, H * .06, -6, tape(0, 0, 68, 22, 0, 'rgba(238,138,102,.7)'), V ? .9 : 1);
  near += note(V ? W * .07 : W * .04, V ? H * .045 : H * .07, '熔铸星港 · 对开闸臂', -1.2, V ? 24 : 30);
  near += note(W * .05, H * (V ? .885 : .955), '铆钉吊车与工程草图，炉口留一点橙红', -1, V ? 19 : 24, 'start', C.ink2, .72, 2);
  near += note(W * .96, H * (V ? .885 : .96), 'P.04', 0, V ? 22 : 28, 'end', C.ink2, .55, 2);
  near += pencilArrow(W * .1, V ? H * .82 : H * .82, 8, 90, '');
  near += `</g>`;

  let guard = `<g class="dl-guard" opacity=".85">`;
  const gx = V ? W * .5 : W * .7, gy = V ? H * .63 : H * .6, gs = V ? .75 : .95;
  guard += T(gx, gy, 0, `<g>` +
    `<path d="M-120 -44 L-24 -58 L14 -36 V36 L-24 58 L-120 44 Z" fill="${C.blueD}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>` +
    `<path d="M-104 -28 L-32 -40 V40 L-104 28 Z" fill="${C.paper}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<path d="M120 -44 L24 -58 L-14 -36 V36 L24 58 L120 44 Z" fill="${C.blueD}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>` +
    `<path d="M104 -28 L32 -40 V40 L104 28 Z" fill="${C.paper}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<circle cx="0" cy="0" r="30" fill="${C.goldL}" stroke="${INK}" stroke-width="3.6"/><circle cx="0" cy="-2" r="8" fill="${INK}"/><path d="M0 6 L-6 22 H6 Z" fill="${INK}"/>` +
    `<ellipse cx="0" cy="76" rx="104" ry="14" fill="none" stroke="${C.coral}" stroke-width="3" stroke-dasharray="7 8" opacity=".8"/>` +
    `</g>`, gs);
  guard += note(V ? W * .5 : W * .7, V ? H * .74 : H * .72, '守卫 · 铸锁双螯（夹合落红印）', 0, V ? 18 : 22, 'middle', C.coral, .85, 2);
  guard += `</g>`;

  const inner = base + `<g filter="url(#${ns}-wob)">${far}</g>` + fade + `<g filter="url(#${ns}-wob)">${near}</g><g filter="url(#${ns}-wob)">${guard}</g>` + grain;
  return finish(ns, W, H, inner, extra);
}

/* ============================================================
 * 05 层岩回廊
 * ========================================================== */
function strata(ns, W, H, V) {
  const seed = 105;
  const grad = lin(ns + '-bg', 0, 0, 0, 1, [[0, '#F1DDB4'], [.4, '#F8EACB'], [.76, '#FDF5E2'], [1, '#FFF9EA']]) +
    rad(ns + '-vig', [[.55, '#6B4A1E', 0], [1, '#6B4A1E', .15]]);
  const blobs = `<g filter="url(#${ns}-soft)"><ellipse cx="${W * .86}" cy="${H * .25}" rx="${W * .18}" ry="${H * .18}" fill="#E7B96B" opacity=".45"/><ellipse cx="${W * .1}" cy="${H * .3}" rx="${W * .16}" ry="${H * .16}" fill="#D9B98A" opacity=".45"/></g>`;
  const { extra, base, grain, fade } = frame(ns, W, H, seed, grad, blobs);

  // 等高线组
  const contour = (cx, cy, sc) => {
    let s = `<g transform="translate(${cx} ${cy}) scale(${sc})" fill="none" stroke="${C.ink}" stroke-width="2.4" opacity=".42">`;
    const shapes = ['M0 0 C36 -46 112 -52 150 -8 C186 34 150 88 84 86 C26 84 -18 54 -6 18 C6 -12 48 -28 86 -12 C118 2 122 40 92 52 C68 62 44 46 48 24', 'M-38 -54 C18 -96 122 -92 176 -34 C224 20 190 108 104 122 C28 132 -52 96 -54 34 C-56 -18 0 -62 64 -52', 'M-84 -14 C-74 -88 30 -132 124 -96 C208 -64 252 18 202 84'];
    shapes.forEach(d => s += `<path d="${d}"/>`);
    s += `</g>`;
    return s;
  };
  const tornStrip = (x, y, w, h, rot, fill, key) => {
    const r = (() => { let s = 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })();
    let d = `M0 0`;
    for (let i = 0; i <= w; i += 22) d += ` L${i + 11} ${(r() * 9 - 4.5).toFixed(1)} L${i + 22} 0`;
    d += ` L${w} ${h}`;
    for (let i = w; i >= 0; i -= 24) d += ` L${i - 12} ${(h + (r() * 10 - 5)).toFixed(1)} L${i - 24} ${h}`;
    d += ' Z';
    return `<g transform="translate(${x} ${y}) rotate(${rot})">${sh(ns, d, fill, key, 3.2)}</g>`;
  };

  let far = `<g class="dl-far">`;
  far += contour(V ? W * .82 : W * .88, H * (V ? .2 : .24), V ? 1.05 : 1.35);
  far += contour(V ? W * .16 : W * .12, H * (V ? .12 : .16), V ? .7 : .9);
  // 层叠撕纸（左缘，竖向）
  const stackX = V ? W * .02 : W * .015, stackY = H * (V ? .3 : .32);
  far += tornStrip(stackX, stackY, V ? 190 : 210, 46, -3, C.sand, 'goldL');
  far += tornStrip(stackX + 14, stackY + 44, V ? 214 : 240, 50, 1.5, C.kraft, 'kraft');
  far += tornStrip(stackX - 4, stackY + 96, V ? 190 : 206, 44, -2, C.peach, 'coralL');
  far += tornStrip(stackX + 10, stackY + 142, V ? 176 : 196, 42, 2, C.cream, 'goldL');
  // 右缘撕纸
  far += tornStrip(V ? W * .76 : W * .86, H * (V ? .3 : .44), V ? 180 : 180, 46, 4, C.sand, 'goldL');
  far += tornStrip(V ? W * .74 : W * .84, H * (V ? .345 : .49), V ? 200 : 200, 44, -2, C.kraft, 'kraft');
  far += `</g>`;

  let near = `<g class="dl-near">`;
  near += T(W * .94, H * (V ? .86 : .9), 8, tape(0, 0, 62, 20, 0, 'rgba(240,196,120,.82)'), V ? .85 : 1);
  near += note(V ? W * .07 : W * .04, V ? H * .045 : H * .07, '层岩回廊 · 撕纸断面', -1.4, V ? 24 : 30);
  near += note(W * .05, H * (V ? .9 : .96), '沙金等高线，断面像层叠的撕纸页', 1, V ? 19 : 24, 'start', C.ink2, .72, 2);
  near += note(W * .96, H * (V ? .9 : .965), 'P.05', 0, V ? 22 : 28, 'end', C.ink2, .55, 2);
  for (let i = 0; i < 3; i++) near += xstar(V ? W * .86 : W * .92, H * (.55 + i * .05), 6, C.goldL, 10);
  near += `</g>`;

  let guard = `<g class="dl-guard" opacity=".85">`;
  const gx = V ? W * .66 : W * .82, gy = V ? H * .27 : H * .3, gs = V ? .78 : 1.04;
  guard += T(gx, gy, 0, `<g>` +
    `<path d="M-112 10 C-112 -72 -58 -120 0 -120 C60 -120 112 -72 112 10 Z" fill="${C.sand}" stroke="${INK}" stroke-width="3.8"/>` +
    `<path d="M-104 -24 H104 M-96 -54 H96 M-78 -82 H78" stroke="${C.ink}" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/>` +
    `<path d="M-112 10 H112 L94 34 H-94 Z" fill="${C.kraft}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    `<rect x="-34" y="-108" width="68" height="46" rx="5" fill="${C.paper}" stroke="${INK}" stroke-width="3"/><path d="M-34 -86 H34 M-11 -108 V-62 M11 -108 V-62" stroke="${INK}" stroke-width="2.2" opacity=".6" fill="none"/>` +
    `<path d="M-50 -14 l-10 22 12 8 -8 16 M54 -30 l12 16 -8 12" stroke="${C.coral}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
    `<path d="M-84 34 L-98 82 H-56 L-48 34 Z M48 34 L56 82 H98 L84 34 Z" fill="${C.kraft}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>` +
    `</g>`, gs);
  guard += note(V ? W * .5 : W * .72, V ? H * .42 : H * .5, '守卫 · 层岩巨龟（破盾沿撕痕剥落）', 0, V ? 17 : 21, 'middle', C.ink2, .85, 2);
  guard += `</g>`;

  const inner = base + `<g filter="url(#${ns}-wob)">${far}</g>` + fade + `<g filter="url(#${ns}-wob)">${near}</g><g filter="url(#${ns}-wob)">${guard}</g>` + grain;
  return finish(ns, W, H, inner, extra);
}

/* ============================================================
 * 06 翠枝星原
 * ========================================================== */
function branch(ns, W, H, V) {
  const seed = 106;
  const grad = lin(ns + '-bg', 0, 0, 0, 1, [[0, '#D6EEDD'], [.4, '#E9F6EA'], [.78, '#F5FAF0'], [1, '#FFF9EA']]) +
    rad(ns + '-vig', [[.55, '#1F5A40', 0], [1, '#1F5A40', .14]]);
  const blobs = `<g filter="url(#${ns}-soft)"><ellipse cx="${W * .12}" cy="${H * .22}" rx="${W * .18}" ry="${H * .2}" fill="#8FD0B0" opacity=".5"/><ellipse cx="${W * .88}" cy="${H * .28}" rx="${W * .16}" ry="${H * .18}" fill="#A9DCC0" opacity=".45"/></g>`;
  const { extra, base, grain, fade } = frame(ns, W, H, seed, grad, blobs);

  let far = `<g class="dl-far">`;
  far += leafRubbing(W * (V ? -.06 : -.04), H * (V ? .2 : .24), V ? 1.05 : 1.35, -28, C.mint, C.mintD);
  far += leafRubbing(W * (V ? .76 : .82), H * (V ? .13 : .16), V ? .95 : 1.15, 26, '#9BD6B8', C.mintD);
  far += leafRubbing(W * (V ? .7 : .78), H * (V ? .25 : .3), V ? .6 : .7, 8, C.mintL, C.mintD);
  far += leafRubbing(W * (V ? -.08 : -.02), H * (V ? .3 : .36), V ? .7 : .85, 18, C.mintL, C.mintD);
  // 藤蔓
  far += `<path d="M${W * .06} 0 C${W * .1} ${H * .1} ${W * .22} ${H * .07} ${W * .3} ${H * .14}" fill="none" stroke="${C.mintD}" stroke-width="3.6" stroke-linecap="round"/>`;
  far += `<path d="M${W * .3} ${H * .14} q-14 -16 -22 -2 q10 12 22 2 M${W * .2} ${H * .09} q4 -18 18 -12 q-2 16 -18 12" fill="${C.mint}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  // 蒲公英星点
  for (const [fx, fy, r] of [[.2, .3, 18], [.32, .1, 13], [.86, .32, 16], [.72, .2, 12], [.1, .56, 12], [.9, .56, 14], [.5, .08, 10]]) far += dandelion(W * fx, H * fy, r * (V ? .85 : 1.1));
  far += `</g>`;

  let near = `<g class="dl-near">`;
  // 压花书签（下角）
  near += T(W * .07, H * (V ? .86 : .9), -14, `<g><rect x="-44" y="-20" width="88" height="40" rx="6" fill="${C.cream}" stroke="${INK}" stroke-width="3"/><circle cx="-18" cy="0" r="10" fill="${C.coralL}" stroke="${INK}" stroke-width="2.4"/><circle cx="8" cy="-4" r="8" fill="${C.goldL}" stroke="${INK}" stroke-width="2.4"/><circle cx="26" cy="6" r="6" fill="${C.lilac}" stroke="${INK}" stroke-width="2.2"/></g>`, V ? .9 : 1.15);
  near += T(W * .93, H * (V ? .9 : .93), 10, tape(0, 0, 66, 22, 0, 'rgba(150,200,188,.82)'), V ? .85 : 1);
  near += note(V ? W * .07 : W * .04, V ? H * .045 : H * .07, '翠枝星原 · 植物拓印', -1.4, V ? 24 : 30);
  near += note(W * .05, H * (V ? .9 : .96), '薄荷绿拓印，星点像飘散的蒲公英', 1, V ? 19 : 24, 'start', C.ink2, .72, 2);
  near += note(W * .96, H * (V ? .9 : .965), 'P.06', 0, V ? 22 : 28, 'end', C.ink2, .55, 2);
  near += `</g>`;

  // 守卫：压花翅 + 叶脉分叉闪电
  let guard = `<g class="dl-guard" opacity=".85">`;
  const gx = V ? W * .7 : W * .84, gy = V ? H * .3 : H * .34, gs = V ? .76 : 1.02;
  const wing = (flip) => `<g transform="${flip ? 'scale(-1 1)' : ''}">` +
    `<path d="M0 0 C-34 -64 -108 -92 -140 -70 C-138 -34 -92 -4 -24 12 Z" fill="${C.mintL}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    `<path d="M-12 4 L-128 -66 M-24 4 L-118 -28 M-34 2 L-88 -46 M-40 0 L-124 -4" fill="none" stroke="${C.mintD}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<circle cx="-92" cy="-44" r="11" fill="${C.coralL}" stroke="${INK}" stroke-width="2.6"/><circle cx="-118" cy="-30" r="8" fill="${C.goldL}" stroke="${INK}" stroke-width="2.4"/>` +
    `<path d="M0 4 C-30 54 -92 86 -128 76 C-114 44 -72 14 -16 2 Z" fill="${C.mint}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" transform="translate(6 6)"/>` +
    `</g>`;
  guard += T(gx, gy, 0, `<g><path d="M0 -8 L-4 70 L10 96 L2 122 L16 154" fill="none" stroke="${C.gold}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="9 7"/>${wing(false)}${wing(true)}<circle cx="0" cy="0" r="18" fill="${C.cream}" stroke="${INK}" stroke-width="3.6"/><circle cx="-5" cy="-2" r="3.4" fill="${INK}"/><circle cx="5" cy="-2" r="3.4" fill="${INK}"/></g>`, gs);
  guard += note(V ? W * .62 : W * .8, V ? H * .47 : H * .54, '守卫 · 万枝信使（叶脉分叉闪电）', 0, V ? 17 : 21, 'middle', C.mintD, .9, 2);
  guard += `</g>`;

  const inner = base + `<g filter="url(#${ns}-wob)">${far}</g>` + fade + `<g filter="url(#${ns}-wob)">${near}</g><g filter="url(#${ns}-wob)">${guard}</g>` + grain;
  return finish(ns, W, H, inner, extra);
}

/* ============================================================
 * 07 暮色月台
 * ========================================================== */
function dusk(ns, W, H, V) {
  const seed = 107;
  const grad = lin(ns + '-bg', 0, 0, 0, 1, [[0, '#DCCFEC'], [.32, '#EFE2F2'], [.68, '#FAF2F4'], [1, '#FFF9EA']]) +
    rad(ns + '-vig', [[.55, '#4B3566', 0], [1, '#4B3566', .15]]);
  const blobs = `<g filter="url(#${ns}-soft)"><ellipse cx="${W * .2}" cy="${H * .2}" rx="${W * .22}" ry="${H * .16}" fill="#C9A9DC" opacity=".5"/><ellipse cx="${W * .82}" cy="${H * .24}" rx="${W * .18}" ry="${H * .16}" fill="#F3B79E" opacity=".45"/></g>`;
  const { extra, base, grain, fade } = frame(ns, W, H, seed, grad, blobs);

  let far = `<g class="dl-far">`;
  // 晚霞条带
  for (const [y, col, op] of [[.1, C.lilac, .4], [.16, C.peach, .4], [.22, C.plum, .22]]) {
    far += `<path d="M0 ${H * y} Q${W * .5} ${H * (y - .05)} ${W} ${H * (y + .01)} V${H * (y + .05)} Q${W * .5} ${H * (y - .01)} 0 ${H * (y + .05)} Z" fill="${col}" opacity="${op}"/>`;
  }
  far += `<circle cx="${V ? W * .24 : W * .16}" cy="${H * (.15)}" r="${V ? 58 : 78}" fill="#F9C7A2" opacity=".85" stroke="${INK}" stroke-width="3.4"/>`;
  // 两条弯轨
  const yy = V ? H * .36 : H * .42;
  far += `<path d="M0 ${yy} C${W * .3} ${yy - 70} ${W * .62} ${yy + 40} ${W} ${yy - 36}" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`;
  far += `<path d="M0 ${yy + 26} C${W * .3} ${yy - 44} ${W * .62} ${yy + 66} ${W} ${yy - 10}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>`;
  for (let i = 1; i < 14; i++) {
    const t = i / 14, x = W * t;
    const y1 = yy - 10 + Math.sin(t * Math.PI * 1.3) * -20, y2 = yy + 16 + Math.sin(t * Math.PI * 1.3) * -20;
    far += `<path d="M${x} ${y1 - 8} l8 16" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`;
  }
  far += `</g>`;

  let near = `<g class="dl-near">`;
  // 票根
  near += T(V ? W * .07 : W * .05, H * (V ? .3 : .3), -10, `<g><rect x="-50" y="-28" width="100" height="56" rx="6" fill="${C.cream}" stroke="${INK}" stroke-width="3.2"/><path d="M24 -28 V28" stroke="${INK}" stroke-width="2.4" stroke-dasharray="4 5"/><text x="-10" y="-2" text-anchor="middle" font-family="'KaiTi',serif" font-size="15" font-weight="700" fill="${INK}">月台 07</text><text x="-10" y="15" text-anchor="middle" font-family="'Ink Free',monospace" font-size="11" fill="${INK}" opacity=".7">ADMIT ONE</text><circle cx="37" cy="-5" r="6" fill="none" stroke="${C.coral}" stroke-width="2.4"/></g>`, V ? .8 : 1);
  // 时刻表（右上）
  near += T(W * (V ? .68 : .77), H * (V ? .1 : .12), 4, `<g><rect x="0" y="0" width="150" height="92" rx="5" fill="${PAPER}" stroke="${INK}" stroke-width="3"/><path d="M12 24 H138 M12 42 H138 M12 60 H138 M12 78 H138 M56 8 V88 M104 8 V88" stroke="${INK}" stroke-width="2" opacity=".4" fill="none"/><text x="12" y="18" font-family="'Ink Free',monospace" font-size="12" fill="${INK}" opacity=".75">DEP · TIME</text><text x="64" y="38" font-family="'Ink Free',monospace" font-size="12" fill="${INK}" opacity=".7">18:40</text><text x="112" y="56" font-family="'Ink Free',monospace" font-size="12" fill="${INK}" opacity=".7">19:05</text><text x="64" y="74" font-family="'Ink Free',monospace" font-size="12" fill="${C.coral}" opacity=".85">20:30</text></g>`, V ? .72 : .95);
  near += T(W * .94, H * (V ? .86 : .9), 8, tape(0, 0, 62, 20, 0, 'rgba(200,180,225,.85)'), V ? .85 : 1);
  near += note(V ? W * .07 : W * .04, V ? H * .955 : H * .965, '暮色月台 · 票根与弯轨 · P.07', 0, V ? 19 : 24, 'start', C.ink2, .7, 2);
  near += note(V ? W * .07 : W * .04, V ? H * .045 : H * .07, '暮色月台 · 淡藕紫晚霞', -1.2, V ? 24 : 30);
  near += `</g>`;

  // 守卫：纸页折痕里驶出的列车（最后一格窗已亮）
  let guard = `<g class="dl-guard" opacity=".88">`;
  const gx = V ? W * .5 : W * .72, gy = V ? H * .62 : H * .62, gs = V ? .74 : .9;
  guard += T(gx, gy, -4, `<g>` +
    `<path d="M-150 44 C-86 32 -20 32 34 46 L30 62 H-146 Z" fill="${C.plum}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    `<rect x="-146" y="-14" width="66" height="56" rx="8" fill="${C.coralL}" stroke="${INK}" stroke-width="3.6"/>` +
    `<rect x="-134" y="0" width="20" height="18" rx="3" fill="${C.cream}" stroke="${INK}" stroke-width="2.6"/><rect x="-108" y="0" width="20" height="18" rx="3" fill="${C.goldL}" stroke="${INK}" stroke-width="2.6"/>` +
    `<rect x="-70" y="-26" width="56" height="68" rx="7" fill="${C.cream}" stroke="${INK}" stroke-width="3.6"/><rect x="-60" y="-12" width="36" height="26" rx="4" fill="${C.blueL}" stroke="${INK}" stroke-width="2.8"/>` +
    `<rect x="0" y="-10" width="62" height="56" rx="7" fill="${C.cream}" stroke="${INK}" stroke-width="3.6"/><rect x="10" y="2" width="18" height="20" rx="3" fill="${C.blueL}" stroke="${INK}" stroke-width="2.6"/><rect x="34" y="2" width="18" height="20" rx="3" fill="${C.coral}" stroke="${INK}" stroke-width="2.6"/>` +
    `<circle cx="-118" cy="46" r="12" fill="${C.goldL}" stroke="${INK}" stroke-width="3.2"/><circle cx="-84" cy="46" r="12" fill="${C.goldL}" stroke="${INK}" stroke-width="3.2"/><circle cx="16" cy="46" r="11" fill="${C.goldL}" stroke="${INK}" stroke-width="3.2"/><circle cx="46" cy="46" r="11" fill="${C.goldL}" stroke="${INK}" stroke-width="3.2"/>` +
    `<circle cx="-142" cy="-40" r="13" fill="${PAPER}" stroke="${INK}" stroke-width="2.8"/><circle cx="-162" cy="-64" r="16" fill="${PAPER}" stroke="${INK}" stroke-width="2.8"/>` +
    `<path d="M70 -74 V74" stroke="${INK}" stroke-width="2.4" stroke-dasharray="5 7" opacity=".5"/>` +
    `</g>`, gs);
  guard += note(V ? W * .5 : W * .7, V ? H * .73 : H * .73, '守卫 · 暮色列车（最后一格窗预告攻击）', 0, V ? 16 : 21, 'middle', C.plum, .9, 2);
  guard += `</g>`;

  const inner = base + `<g filter="url(#${ns}-wob)">${far}</g>` + fade + `<g filter="url(#${ns}-wob)">${near}</g><g filter="url(#${ns}-wob)">${guard}</g>` + grain;
  return finish(ns, W, H, inner, extra);
}

/* ============================================================
 * 08 未登记坐标（隐藏 · 停摆钟鲸）
 * ========================================================== */
function unregClock(ns, W, H, V) {
  const seed = 108;
  const grad = lin(ns + '-bg', 0, 0, 0, 1, [[0, '#E4E7EE'], [.4, '#F0F0F2'], [.78, '#F8F4EC'], [1, '#FFF9EA']]) +
    rad(ns + '-vig', [[.55, '#26243A', 0], [1, '#26243A', .17]]);
  const blobs = `<g filter="url(#${ns}-soft)"><ellipse cx="${W * .5}" cy="${H * .26}" rx="${W * .3}" ry="${H * .18}" fill="#C9D3E6" opacity=".5"/><ellipse cx="${W * .86}" cy="${H * .3}" rx="${W * .14}" ry="${H * .16}" fill="#D9C9E2" opacity=".4"/></g>`;
  const { extra, base, grain, fade } = frame(ns, W, H, seed, grad, blobs);

  let far = `<g class="dl-far">`;
  // 透明描图纸覆盖层
  far += `<g transform="rotate(-2 ${W * .5} ${H * .5})"><rect x="${W * .04}" y="${H * .05}" width="${W * .92}" height="${H * .8}" fill="rgba(255,255,255,.42)" stroke="${C.ink}" stroke-width="2.6" stroke-dasharray="10 8" opacity=".8"/>` +
    `<rect x="${W * .04}" y="${H * .05}" width="${W * .92}" height="${H * .8}" fill="url(#${ns}-grid)" opacity=".18"/></g>`;
  // 逆向星尘（虚线圈 + 反向箭头）
  for (const [fx, fy, r] of [[.18, .24, 30], [.8, .2, 24], [.86, .46, 18], [.12, .5, 20]]) {
    far += `<g transform="translate(${W * fx} ${H * fy})"><circle r="${r}" fill="none" stroke="${C.indigoL}" stroke-width="2.4" stroke-dasharray="4 7" opacity=".5"/><path d="M${r - 8} 0 l-14 -8 M${r - 8} 0 l-14 8" stroke="${C.indigoL}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".6"/></g>`;
  }
  far += `</g>`;

  let near = `<g class="dl-near">`;
  near += T(W * .06, H * .055, -10, tape(0, 0, 78, 24, 0, 'rgba(210,210,220,.85)'), V ? .9 : 1);
  near += T(W * .93, H * .83, 12, tape(0, 0, 70, 22, 0, 'rgba(240,196,120,.75)'), V ? .9 : 1);
  // 铅笔屑
  for (const [fx, fy, r] of [[.08, V ? .74 : .8, -20], [.9, V ? .7 : .76, 30], [.2, V ? .8 : .86, 10]]) {
    near += T(W * fx, H * fy, r, `<path d="M-24 0 C-14 -14 4 -12 16 -2 C6 6 -6 8 0 16 C-10 14 -16 8 -24 0 Z" fill="${C.cream}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`, V ? .85 : 1.05);
  }
  near += note(V ? W * .07 : W * .04, V ? H * .045 : H * .07, '未登记坐标 · 停摆钟鲸', -1.2, V ? 24 : 30);
  near += note(W * .05, H * (V ? .9 : .955), '透明描图纸盖住当前地图 · 秒针停止，铅笔屑同时定格', 1, V ? 17 : 23, 'start', C.ink2, .72, 2);
  near += note(W * .95, H * (V ? .9 : .96), 'HIDDEN', 0, V ? 20 : 24, 'end', C.ink2, .55, 3);
  near += `</g>`;

  let guard = `<g class="dl-guard" opacity=".85">`;
  const gx = V ? W * .5 : W * .52, gy = V ? H * .27 : H * .3, gs = V ? .84 : 1.06;
  guard += T(gx, gy, 0, `<g>` +
    // 表冠背鳍
    `<path d="M-52 -96 L-58 -130 L-34 -108 L-22 -140 L-8 -110 L6 -138 L20 -108 L38 -128 L40 -94 Z" fill="${C.goldL}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>` +
    // 鲸身（描图纸）
    `<path d="M-128 6 C-124 -54 -84 -90 -18 -94 C54 -98 100 -62 112 -16 C116 6 108 22 96 32 C76 48 40 54 -4 52 L-30 52 C-72 52 -112 38 -128 6 Z" fill="rgba(207,227,234,.6)" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>` +
    `<path d="M108 6 C130 -12 150 -30 164 -52 C160 -20 162 12 174 46 C148 38 126 30 108 30 Z" fill="rgba(207,227,234,.6)" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>` +
    `<path d="M-110 22 L88 -52 M-96 36 L92 -26 M-70 46 L60 4" stroke="${C.cream}" stroke-width="2.6" stroke-dasharray="5 8" fill="none" stroke-linecap="round"/>` +
    // 表盘
    `<circle cx="-16" cy="4" r="48" fill="${C.paper}" stroke="${INK}" stroke-width="3.8"/><circle cx="-16" cy="4" r="38" fill="none" stroke="${C.gold}" stroke-width="4" stroke-dasharray="5 5"/>` +
    `<path d="M-16 4 L-40 -18 M-16 4 L20 -20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-16 4 L2 22 L10 14" stroke="${C.coral}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
    `<circle cx="-16" cy="4" r="6" fill="${C.gold}" stroke="${INK}" stroke-width="2.4"/>` +
    // 肋骨刻度
    `<path d="M-70 46 l-6 12 M-44 52 l-4 12 M44 52 l6 12 M70 42 l8 12" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>` +
    `</g>`, gs);
  guard += note(V ? W * .5 : W * .52, V ? H * .43 : H * .48, '隐藏首领 · 停摆钟鲸', 0, V ? 19 : 23, 'middle', C.indigo, .9, 3);
  guard += `</g>`;

  const inner = base + `<g filter="url(#${ns}-wob)">${far}</g>` + fade + `<g filter="url(#${ns}-wob)">${near}</g><g filter="url(#${ns}-wob)">${guard}</g>` + grain;
  return finish(ns, W, H, inner, extra);
}

/* ============================================================
 * 导出：八景 × 横竖共 16 张
 * ========================================================== */
const SCENES = [
  ['dawn-ring', '曙光环带', dawnRing],
  ['deep-sea', '深海星云', deepSea],
  ['eternal-core', '永夜核心', eternalCore],
  ['forge-port', '熔铸星港', forgePort],
  ['strata', '层岩回廊', strata],
  ['branch', '翠枝星原', branch],
  ['dusk', '暮色月台', dusk],
  ['unreg-clock', '未登记坐标', unregClock]
];
const LAND = [1600, 900], PORT = [900, 1600];

export const routes = [];
for (const [id, name, fn] of SCENES) {
  routes.push({ scene: id, name, aspect: 'land', file: `${id}-land.svg`, svg: fn(id + 'L', LAND[0], LAND[1], false) });
  routes.push({ scene: id, name, aspect: 'port', file: `${id}-port.svg`, svg: fn(id + 'P', PORT[0], PORT[1], true) });
}
