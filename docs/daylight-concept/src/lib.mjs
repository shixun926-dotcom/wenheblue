// 白昼航行手账 · SVG 工具库（零依赖 ESM）
// 统一视觉语法：奶油纸底 + 墨褐勾线 + 珊瑚红/灰蓝/薄荷/金黄纸片 + 斜排线阴影 + 胶带/订口/印章/纸屑

export const C = {
  paper: '#FFF9EA', paper2: '#F5EAD3', cream: '#FFEFD2', ink: '#33241A', ink2: '#5C4938',
  coral: '#C2492F', coralL: '#EE8A66', peach: '#F6B58E', gold: '#D99B3E', goldL: '#F3D48A',
  blue: '#6E93A8', blueL: '#A9CDD9', blueD: '#4B7B95', indigo: '#273F65', indigoL: '#4B6494',
  indigoM: '#3B5688', mint: '#7FC8A9', mintD: '#3F8B70', mintL: '#B4E0CB', lilac: '#A98BC0',
  plum: '#6B5B95', charcoal: '#443B34', graphite: '#7B7068', kraft: '#D9B98A', sand: '#E7C58B',
  tan: '#C9A06A', wax: '#B9C0C4', white: '#FFFFFF'
};

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const HATCH = [
  ['ink', '#33241A', .30], ['coral', '#C2492F', .42], ['coralL', '#E0674A', .42], ['peach', '#D97C4E', .40],
  ['gold', '#B87B26', .45], ['goldL', '#D9A143', .5], ['blue', '#4F7C96', .42], ['blueL', '#6E9DB2', .45],
  ['mint', '#3F8B70', .42], ['mintL', '#5DAE8B', .45], ['indigo', '#1E3457', .4], ['indigoL', '#3B5688', .45],
  ['lilac', '#7E5E9C', .42], ['char', '#2A211B', .52], ['cream', '#FFF9EA', .62], ['kraft', '#9C7444', .42]
];

/** 每个 SVG 独立命名空间 defs（id 前缀 ns，避免多个内联 SVG 冲突） */
export function defs(ns, seed = 7, extra = '') {
  const pats = HATCH.map(([k, c, o]) =>
    `<pattern id="${ns}-h-${k}" width="6.4" height="6.4" patternUnits="userSpaceOnUse" patternTransform="rotate(36)"><line x1="0" y1="0" x2="0" y2="6.4" stroke="${c}" stroke-opacity="${o}" stroke-width="1.6"/></pattern>`
  ).join('');
  return `<defs>${pats}` +
    `<pattern id="${ns}-grid" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M13 0H0V13" fill="none" stroke="#4F7C96" stroke-opacity=".45" stroke-width="1.1"/></pattern>` +
    `<pattern id="${ns}-rule" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 10H10" stroke="#5F87A0" stroke-opacity=".42" stroke-width="1.2"/></pattern>` +
    `<pattern id="${ns}-dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#33241A" fill-opacity=".3"/></pattern>` +
    `<filter id="${ns}-wob" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".024" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.1" xChannelSelector="R" yChannelSelector="G"/></filter>` +
    `<filter id="${ns}-wobS" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="${seed + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" xChannelSelector="R" yChannelSelector="G"/></filter>` +
    `<filter id="${ns}-soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>` +
    extra + `</defs>`;
}

/* ============================== 基础形状 ============================== */
export const S = {
  /** 墨线 path */
  p(d, fill = 'none', sw = 3.4, ex = '') {
    return `<path d="${d}" fill="${fill}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
  },
  /** 无填充墨线 */
  n(d, sw = 3, ex = '') {
    return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
  },
  /** 彩色线（纸片内的铅笔线等，无墨边） */
  cl(d, color, sw = 3.4, ex = '') {
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
  },
  c(cx, cy, r, fill, sw = 3.2, ex = '') {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${C.ink}" stroke-width="${sw}" ${ex}/>`;
  },
  e(cx, cy, rx, ry, fill, sw = 3.2, ex = '') {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${C.ink}" stroke-width="${sw}" ${ex}/>`;
  },
  r(x, y, w, h, fill, rx = 6, sw = 3.2, ex = '') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${C.ink}" stroke-width="${sw}" ${ex}/>`;
  },
  g(transform, inner, ex = '') {
    return `<g transform="${transform}" ${ex}>${inner}</g>`;
  }
};

/** 排线阴影层（放在形状之上、同 d） */
export function hat(ns, key, d, ex = '') {
  return `<path d="${d}" fill="url(#${ns}-h-${key})" ${ex}/>`;
}

/** 带墨线 + 排线阴影的纸片 */
export function sh(ns, d, fill, key = '', sw = 3.4, ex = '') {
  return S.p(d, fill, sw, ex) + (key ? hat(ns, key, d, ex) : '');
}

/** 矩形纸片（可带排线） */
export function shRect(ns, x, y, w, h, fill, key = '', rx = 6, sw = 3.2, ex = '') {
  const d = `M${x + rx} ${y}H${x + w - rx}Q${x + w} ${y} ${x + w} ${y + rx}V${y + h - rx}Q${x + w} ${y + h} ${x + w - rx} ${y + h}H${x + rx}Q${x} ${y + h} ${x} ${y + h - rx}V${y + rx}Q${x} ${y} ${x + rx} ${y}Z`;
  return S.r(x, y, w, h, fill, rx, sw, ex) + (key ? hat(ns, key, d, ex) : '');
}

/** 纸胶带 */
export function tape(x, y, w, h, rot = 0, fill = 'rgba(240,196,120,.84)', ex = '') {
  return `<g transform="translate(${x} ${y}) rotate(${rot})" ${ex}>` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${fill}" stroke="${C.ink}" stroke-width="1.5" stroke-dasharray="2 3"/>` +
    `<path d="M${-w / 2 + 2} ${-h / 2 + 2}L${w / 2 - 2} ${h / 2 - 2}M${w / 2 - 2} ${-h / 2 + 2}L${-w / 2 + 2} ${h / 2 - 2}" stroke="rgba(255,255,255,.35)" stroke-width="1.4"/></g>`;
}

/** 手绘四角星 */
export function star(x, y, r, fill = C.gold, rot = 0, sw = 2.4) {
  const k = (r / 6).toFixed(3);
  return `<path d="M0 -6.4C.7 -2 1.6 -1 5.9 0 1.6 1 .7 2 0 6.4-.7 2-1.6 1-5.9 0-1.6-1-.7-2 0-6.4Z" transform="translate(${x} ${y}) rotate(${rot}) scale(${k})" fill="${fill}" stroke="${C.ink}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
}

/** 十字星芒（无填充） */
export function cross(x, y, r, color = C.ink, sw = 2.4, rot = 0, ex = '') {
  return `<path d="M${-r} 0H${r}M0 ${-r}V${r}" transform="translate(${x} ${y}) rotate(${rot})" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" fill="none" ${ex}/>`;
}

/** 填充的十字/星芒（实心四角短芒） */
export function xstar(x, y, r, fill = C.gold, rot = 0, sw = 2) {
  const d = `M-${r} 0Q-${r * .22} -${r * .22} 0 -${r}Q${r * .22} -${r * .22} ${r} 0Q${r * .22} ${r * .22} 0 ${r}Q-${r * .22} ${r * .22} -${r} 0Z`;
  return `<path d="${d}" transform="translate(${x} ${y}) rotate(${rot})" fill="${fill}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

/** 手绘虚线 */
export function dash(d, sw = 2.4, color = C.ink, pattern = '3 7', ex = '') {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="${pattern}" stroke-linecap="round" ${ex}/>`;
}

/** 虚线椭圆 / 圆轨道 */
export function orbit(cx, cy, r, color = C.ink, op = .26, pattern = '4 9', sw = 2.2) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${sw}" stroke-dasharray="${pattern}" stroke-linecap="round"/>`;
}
export function orbitE(cx, cy, rx, ry, color = C.ink, op = .26, pattern = '4 9', sw = 2.2, rot = 0) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${sw}" stroke-dasharray="${pattern}" stroke-linecap="round"/>`;
}

/** 粗描边彩色管状线（双描边：先墨后色） */
export function tube(d, color, w = 8, ex = '') {
  return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>` +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
}

/** 纸片飞屑（阵亡时显形） */
export function confetti(seed, colors, cx = 200, cy = 200, spread = 112, n = 16) {
  const r = rng(seed);
  let s = '<g class="dl-confetti">';
  const list = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, dist = spread * (.5 + r() * .85);
    const dx = (Math.cos(a) * dist).toFixed(0), dy = (Math.sin(a) * dist - 18).toFixed(0);
    const rot = ((r() * 2 - 1) * 340).toFixed(0), tilt = ((r() * 2 - 1) * 40).toFixed(0);
    const x = +(cx + (r() * 2 - 1) * 46).toFixed(1), y = +(cy + (r() * 2 - 1) * 46).toFixed(1);
    const col = colors[i % colors.length];
    const kind = r();
    const style = `--dx:${dx}px;--dy:${dy}px;--r:${rot}deg;--i:${i}`;
    const tf = `transform="rotate(${tilt} ${x} ${y})"`;
    if (kind < .36) {
      const w = 8 + r() * 9, h = 5 + r() * 8;
      list.push(`<rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1.4" fill="${col}" stroke="${C.ink}" stroke-width="1.7" ${tf} style="${style}"/>`);
    } else if (kind < .7) {
      const w = 9 + r() * 9, h = 6 + r() * 8;
      list.push(`<path d="M${x} ${y}l${w.toFixed(1)} ${(h * .35).toFixed(1)}-${(w * .55).toFixed(1)} ${h.toFixed(1)}Z" fill="${col}" stroke="${C.ink}" stroke-width="1.7" stroke-linejoin="round" ${tf} style="${style}"/>`);
    } else {
      list.push(`<circle cx="${x}" cy="${y}" r="${(3 + r() * 3).toFixed(1)}" fill="${col}" stroke="${C.ink}" stroke-width="1.7" style="${style}"/>`);
    }
  }
  return s + list.join('') + '</g>';
}

/** 受击白纸擦痕（初始隐藏，.dl-scratch） */
export function scratch(paths, sw = 6) {
  const inner = paths.map(d => `<path d="${d}"/>`).join('');
  return `<g class="dl-scratch" fill="none" stroke="#FFF9EA" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner}` +
    `<g stroke="${C.ink}" stroke-width="1.3" opacity=".5">${inner}</g></g>`;
}

/** 首领阵亡后的通关印章 */
export function clearStamp(cx = 318, cy = 314, label = '已通行', rot = -8) {
  return `<g class="dl-stamp" transform="translate(${cx} ${cy}) rotate(${rot})">` +
    `<circle r="29" fill="rgba(194,73,47,.12)" stroke="${C.coral}" stroke-width="4.2"/>` +
    `<circle r="22" fill="none" stroke="${C.coral}" stroke-width="1.8" stroke-dasharray="3 4"/>` +
    `<path d="M0 -11l3.3 7 7.6.8-5.6 5.2 1.6 7.5L0 5.4-6.9 9.5l1.6-7.5L-10.9-3.2l7.6-.8Z" fill="${C.coral}"/>` +
    `<text x="0" y="45" text-anchor="middle" font-family="'Ink Free','KaiTi','STKaiti',serif" font-size="13" font-weight="700" fill="${C.coral}" letter-spacing="2">${label}</text></g>`;
}

/** 锚点标记层（炮口 / 命中点，沿用原版接口） */
export function marks(muzzle, hit) {
  const [mx, my] = muzzle.split(',').map(Number);
  const [hx, hy] = hit.split(',').map(Number);
  return `<g class="mk-layer" opacity="0">` +
    `<circle class="mk" cx="${mx}" cy="${my}" r="9"/><path class="mk" d="M${mx - 12} ${my}h24M${mx} ${my - 12}v24"/>` +
    `<circle class="mk mk--hit" cx="${hx}" cy="${hy}" r="9"/><path class="mk mk--hit" d="M${hx - 12} ${hy}h24M${hx} ${hy - 12}v24"/></g>`;
}

/** 强化/能量光晕层（蓄力时点亮） */
export function aura(ns, cx, cy, r, color = C.goldL) {
  return `<g class="dl-aura"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity=".55" filter="url(#${ns}-soft)"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r + 10}" fill="none" stroke="${C.coral}" stroke-width="3" stroke-dasharray="5 9" stroke-linecap="round"/></g>`;
}

/** 纸张颗粒/铅笔噪点（用于背景或大纸片，class 供开关） */
export function grainFilter(ns, freq = .8, id = 'grain') {
  return `<filter id="${ns}-${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>`;
}

/** 飘浮小圆点组 */
export function bubbles(items, color = C.cream, sw = 2.2) {
  return items.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${C.ink}" stroke-width="${sw}" class="dl-bob" style="--d:${-(i * .37).toFixed(2)}s"/>`).join('');
}
