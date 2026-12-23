// 白昼航行手账 · 三架战机与十二只小怪（SVG 生成）
// 接口沿用原版：canvas 400×400、顺序/ID 不变、data-muzzle / data-hit 锚点不变、透明底
import { C, defs, S, sh, shRect, hat, tape, star, cross, xstar, dash, orbit, orbitE, tube, confetti, scratch, marks, aura, bubbles, rng } from './lib.mjs';

const sw = 3.4;

function wrap(ns, aria, muzzle, hit, seed, inner) {
  return `<svg width="400" height="400" class="fleet-svg dl-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${aria}" data-muzzle="${muzzle}" data-hit="${hit}">` +
    defs(ns, seed) + `<g filter="url(#${ns}-wob)">${inner}</g>` + marks(muzzle, hit) + `</svg>`;
}

/* ============================== F1 折光燕 ============================== */
function swallow() {
  const ns = 'swallow';
  let g = '';
  g += orbit(205, 200, 132, C.indigoL, .3, '4 9');
  // 冲刺尾迹：两笔平行蓝铅笔线
  g += `<g class="dl-trail">${tube('M132 168 C104 152 84 146 56 140', '#5C82C4', 4, 'opacity=".85"')}${tube('M132 232 C104 248 84 254 56 260', '#5C82C4', 4, 'opacity=".85"')}</g>`;
  g += star(58, 118, 9, C.goldL, 14) + star(44, 280, 7, C.coralL, -10);

  let f = '';
  // 燕尾（分叉折纸）
  f += sh(ns, 'M138 190 L88 150 L120 188 L98 200 L138 202 Z', C.indigoL, 'indigo', sw);
  f += sh(ns, 'M138 212 L90 252 L120 214 L98 202 L138 202 Z', C.blueL, 'blue', sw);
  // 上翼（靛蓝折纸）
  f += `<g class="dl-sway" style="--ox:196px;--oy:196px;--amp:3.4deg;--dur:3.4s">` +
    sh(ns, 'M190 194 L232 100 L278 116 L252 178 Z', C.indigoM, 'indigoL', sw) +
    `<path d="M190 194 L256 140" stroke="${C.cream}" stroke-width="2.4" stroke-dasharray="3 6" stroke-linecap="round" fill="none"/>` +
    `<path d="M236 112 L246 142" stroke="${C.ink}" stroke-width="2" opacity=".5" stroke-linecap="round" fill="none"/></g>`;
  // 下翼（灰蓝纸）
  f += `<g class="dl-sway" style="--ox:196px;--oy:204px;--amp:3deg;--dur:3.8s;animation-direction:alternate-reverse">` +
    sh(ns, 'M190 206 L234 300 L280 282 L252 224 Z', C.blue, 'blueL', sw) +
    `<path d="M190 206 L256 260" stroke="${C.cream}" stroke-width="2.4" stroke-dasharray="3 6" stroke-linecap="round" fill="none"/></g>`;
  // 机身折叠长梭
  f += sh(ns, 'M134 190 L280 189 L334 200 L280 211 L134 212 Z', C.paper, 'goldL', sw);
  f += sh(ns, 'M134 212 L280 211 L334 200 L282 221 L146 221 Z', C.goldL, 'goldL', 2.6, 'opacity=".9"');
  f += `<path d="M134 200 H278" stroke="${C.ink}" stroke-width="2" opacity=".45" stroke-linecap="round" fill="none"/>`;
  // 珊瑚红机鼻线
  f += sh(ns, 'M280 191 L334 200 L280 209 L292 200 Z', C.coral, 'coral', 3);
  // 眼与折痕
  f += S.c(264, 196, 5.4, C.paper, 2.6) + S.c(264, 196, 2.6, C.ink, 0);
  f += `<path d="M172 190 L196 176 M172 212 L198 224" stroke="${C.ink}" stroke-width="2" opacity=".4" stroke-linecap="round" fill="none" class="dl-pencil"/>`;
  f += tape(214, 200, 28, 11, -8, 'rgba(240,196,120,.86)');
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:30px">${f}</g>`;
  g += scratch(['M152 136 l26 30 -14 12 22 28']);
  g += confetti(11, [C.indigoL, C.blueL, C.coralL, C.cream, C.goldL], 212, 200, 124, 16);
  return wrap(ns, '折光燕 · 白昼手账', '330,200', '210,200', 11, g);
}

/* ============================== F2 星槌 ============================== */
function hammer() {
  const ns = 'hammer';
  let g = orbit(205, 200, 132, C.gold, .32, '4 9');
  // 厚卡纸尾烟
  g += `<g class="dl-trail dl-bob" style="--d:-.4s">${S.c(56, 184, 9, C.cream, 2.6)}${S.c(38, 198, 6, C.paper2, 2.2)}${S.c(66, 222, 5, C.cream, 2.2)}</g>`;

  const wing = (flip) => {
    const d = flip ? 'M142 228 L132 314 L248 276 L252 240 Z' : 'M142 172 L132 86 L248 124 L252 160 Z';
    const zig = flip ? 'M142 300 l10 -7 -10 -6 10 -6 -10 -6 10 -6' : 'M142 102 l10 7 -10 6 10 6 -10 6 10 6';
    const riv = flip ? [[142, 306], [160, 300], [238, 266], [246, 250]] : [[142, 94], [160, 100], [238, 134], [246, 150]];
    return sh(ns, d, C.kraft, 'kraft', sw) +
      `<path d="${zig}" fill="none" stroke="${C.ink}" stroke-width="2.2" opacity=".45" stroke-linecap="round" stroke-linejoin="round"/>` +
      riv.map(([x, y]) => S.c(x, y, 3.6, C.goldL, 2)).join('');
  };
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:26px">`;
  g += `<g class="dl-sway" style="--ox:150px;--oy:176px;--amp:2.6deg;--dur:4.2s">${wing(false)}</g>`;
  g += `<g class="dl-sway" style="--ox:150px;--oy:224px;--amp:2.6deg;--dur:4.2s;animation-direction:alternate-reverse">${wing(true)}</g>`;
  // 楔形机身
  let f = sh(ns, 'M96 176 L244 150 L330 186 L356 200 L330 214 L244 250 L96 224 L82 200 Z', C.paper, 'goldL', sw);
  f += `<path d="M96 224 L244 250 L330 214 L356 200 L322 210 L246 236 L110 216 Z" fill="${C.goldL}" opacity=".55" class="dl-pencil"/>`;
  // 珊瑚红箭头纹
  f += sh(ns, 'M298 180 L320 190 L338 200 L320 210 L298 220 L310 200 Z', C.coral, 'coral', 2.8);
  // 金色撞角
  f += sh(ns, 'M334 183 L362 200 L334 217 Z', C.gold, 'goldL', sw);
  // 蓝纸盾章
  f += sh(ns, 'M196 178 L224 187 V208 Q224 228 196 238 Q168 228 168 208 V187 Z', C.blue, 'blueL', 3);
  f += star(196, 206, 13, C.cream, 0);
  // 铆钉
  for (const [x, y] of [[122, 184], [144, 180], [122, 218], [144, 222], [260, 168], [260, 234], [274, 174], [274, 228]]) f += S.c(x, y, 3.4, C.goldL, 2);
  f += `<path d="M112 200 H160 M230 196 H286" stroke="${C.ink}" stroke-width="2" opacity=".35" stroke-dasharray="4 5" stroke-linecap="round" fill="none"/>`;
  g += f;
  g += tape(192, 112, 32, 12, 24, 'rgba(150,200,188,.82)');
  g += `</g>`;
  g += scratch(['M176 154 l24 28 -10 14 20 24']);
  g += confetti(22, [C.kraft, C.goldL, C.coralL, C.cream, C.blueL], 204, 200, 126, 16);
  return wrap(ns, '星槌 · 白昼手账', '356,200', '196,200', 22, g);
}

/* ============================== F3 织星梭 ============================== */
function weaver() {
  const ns = 'weaver';
  let g = orbit(200, 200, 128, C.mintD, .32, '3 8');
  // 拖出的线头与星珠
  g += `<g class="dl-trail">${tube('M150 214 C118 242 96 196 62 214 C46 222 36 238 22 234', C.mint, 4.4)}` +
    star(64, 204, 9, C.gold, 12) + S.c(102, 232, 5, C.coral, 2.4) + S.c(38, 236, 4, C.cream, 2.2) + `</g>`;

  let f = '';
  // 纸尾翼
  f += sh(ns, 'M150 154 L126 118 L176 146 Z', C.goldL, 'goldL', sw);
  f += sh(ns, 'M150 246 L126 282 L176 254 Z', C.goldL, 'goldL', sw);
  // 线轴挡板
  f += shRect(ns, 136, 144, 24, 112, C.cream, 'blueL', 9, sw);
  f += shRect(ns, 232, 144, 24, 112, C.cream, 'blueL', 9, sw);
  // 薄荷绿线团
  f += shRect(ns, 160, 152, 72, 96, C.mint, 'mint', 6, sw);
  for (const y of [170, 188, 206, 224, 240]) {
    f += `<path d="M160 ${y} Q196 ${y - 9} 232 ${y}" fill="none" stroke="${C.ink}" stroke-width="2.2" opacity=".4" stroke-linecap="round"/>`;
  }
  // 轴孔
  f += S.c(196, 200, 13, C.cream, sw) + S.c(196, 200, 6, C.gold, 2.4);
  // 金梭针
  f += sh(ns, 'M250 184 C282 178 312 188 336 200 C312 212 282 222 250 216 C264 204 264 196 250 184 Z', C.gold, 'goldL', sw);
  f += S.c(304, 200, 5, C.cream, 2.4);
  // 穿过星点的绣线
  f += tube('M230 162 C266 136 300 160 320 192', C.mint, 4);
  f += star(282, 150, 8, C.cream, 18) + S.c(318, 174, 5, C.coral, 2.4);
  f += tape(196, 146, 26, 10, 0, 'rgba(240,196,120,.85)');
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:28px">${f}</g>`;
  g += scratch(['M168 132 l20 24 -12 12 18 22']);
  g += confetti(33, [C.mint, C.mintL, C.goldL, C.coralL, C.cream], 204, 200, 122, 16);
  return wrap(ns, '织星梭 · 白昼手账', '326,200', '200,200', 33, g);
}

/* ============================== M01 断链虫 ============================== */
function chain() {
  const ns = 'chain';
  let g = orbit(198, 200, 126, C.ink, .16, '2 11');
  const clip = (x, y, len, rot, col, key, delay) => {
    const shape = 'M-6 -13 H18 A13 13 0 0 1 18 13 H-22 A10 10 0 0 1 -22 -7 H12 A5.5 5.5 0 0 1 12 4 H-10';
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${(len / 64).toFixed(2)})"><g class="dl-part dl-jig" style="--d:${delay}s;--ox:0px;--oy:0px;--amp:2.2deg">` +
      `<path d="${shape}" fill="none" stroke="${C.ink}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${shape}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${shape}" fill="none" stroke="url(#${ns}-h-${key})" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `</g></g>`;
  };
  let f = '';
  f += clip(276, 234, 58, -22, C.coralL, 'coral', 0);
  f += clip(206, 206, 66, 10, C.goldL, 'gold', .15);
  f += clip(126, 178, 80, -14, C.blueL, 'blue', .3);
  // 连接小环
  f += S.c(244, 216, 7, C.gold, 2.6) + S.c(168, 194, 7, C.coralL, 2.6);
  // 头部表情（朝左）
  f += S.c(104, 166, 7.5, C.cream, 2.6) + S.c(101, 166, 3.4, C.ink, 0);
  f += S.c(124, 172, 7.5, C.cream, 2.6) + S.c(121, 172, 3.4, C.ink, 0);
  f += `<path d="M96 156 l12 5 M132 160 l-12 6" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  // 断口小星星（断开的回形针头）
  f += xstar(84, 204, 8, C.coral, 20) + xstar(300, 266, 6, C.blueL, 0);
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-24px">${f}</g>`;
  g += scratch(['M112 130 l20 26 -12 14 16 24'], 5);
  g += confetti(41, [C.goldL, C.blueL, C.coralL, C.cream, C.wax], 196, 198, 118, 14);
  return wrap(ns, '断链虫 · 白昼手账', '22,192', '196,188', 41, g);
}

/* ============================== M02 雾隐侦察机 ============================== */
function mist() {
  const ns = 'mist';
  let g = orbit(200, 180, 126, C.blueD, .2, '3 9');
  // 橡皮擦抹掉的尾迹
  g += `<g class="dl-trail">${dash('M302 160 h26 M316 186 h22 M300 230 h24 M304 254 h16', 3.6, C.ink, '1 9', 'opacity=".0"')}` +
    `<path d="M306 162 h22 M318 190 h18 M300 228 h20" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" opacity=".3"/>` +
    `${S.c(342, 178, 3.4, C.cream, 2)}${S.c(338, 238, 2.8, C.cream, 2)}</g>`;
  let f = '';
  // 单目蝠翼（折纸）
  f += `<g class="dl-sway" style="--ox:210px;--oy:170px;--amp:3deg;--dur:3.2s">` +
    sh(ns, 'M204 160 C236 118 268 94 306 86 C296 108 292 126 296 140 C280 132 268 134 258 142 C276 152 288 164 292 180 C262 172 230 168 204 170 Z', C.indigoL, 'indigo', sw) +
    `<path d="M210 164 C236 142 256 126 286 104 M212 166 C246 162 268 160 284 168" stroke="${C.cream}" stroke-width="2.2" stroke-dasharray="3 6" fill="none" stroke-linecap="round"/></g>`;
  f += `<g class="dl-sway" style="--ox:210px;--oy:182px;--amp:3deg;--dur:3.2s;animation-direction:alternate-reverse">` +
    sh(ns, 'M204 192 C236 234 268 258 306 266 C296 244 292 226 296 212 C280 220 268 218 258 210 C276 200 288 188 292 172 C262 180 230 184 204 182 Z', C.blue, 'blueL', sw) +
    `<path d="M210 188 C236 210 256 226 286 248 M212 186 C246 190 268 192 284 184" stroke="${C.cream}" stroke-width="2.2" stroke-dasharray="3 6" fill="none" stroke-linecap="round"/></g>`;
  // 橡皮擦机身（左端为擦头）
  let body = '';
  body += shRect(ns, -36, -31, 70, 62, C.cream, 'goldL', 9, sw);
  body += sh(ns, 'M-60 -25 L-36 -31 V31 L-60 25 Q-68 0 -60 -25 Z', C.blueL, 'blue', sw);
  body += `<path d="M-40 -30 V30 M-22 -30 V30" stroke="${C.ink}" stroke-width="2" opacity=".35" fill="none"/>`;
  // 纸套标签线
  body += `<path d="M-6 -14 H22 M-6 0 H22 M-6 14 H12" stroke="${C.ink}" stroke-width="2.6" opacity=".55" stroke-linecap="round" fill="none"/>`;
  // 单目镜头
  body += S.c(-47, -2, 15, C.cream, 3.2) + S.c(-47, -2, 7.4, C.ink, 0) + S.c(-49.5, -4.5, 2.4, C.paper, 0) + `<circle cx="-47" cy="-2" r="11.5" fill="none" stroke="${C.coral}" stroke-width="2" stroke-dasharray="4 5"/>`;
  body += tape(12, -28, 26, 10, 14, 'rgba(240,196,120,.86)');
  f += `<g transform="translate(204 176) rotate(-4)">${body}</g>`;
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-26px">${f}</g>`;
  g += scratch(['M154 142 l22 26 -12 12 18 24'], 5);
  g += confetti(52, [C.blueL, C.indigoL, C.cream, C.coralL, C.wax], 196, 178, 116, 14);
  return wrap(ns, '雾隐侦察机 · 白昼手账', '144,176', '186,176', 52, g);
}

/* ============================== M03 栈影 ============================== */
function stack() {
  const ns = 'stack';
  let g = orbit(200, 196, 128, C.coral, .18, '3 10');
  // 三片便签薄刃：自后向前逐层下移，左端削尖
  const note = (x, y, rot, fill, key, delay, opt = {}) => {
    const w = 156, h = 58;
    const d = `M-20 ${h / 2} L4 0 H${w - 8} Q${w} 0 ${w} 8 V${h - 8} Q${w} ${h} ${w - 8} ${h} H4 Z`;
    let s = `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="dl-part dl-slide" style="--d:${delay}s;--ox:0px;--oy:0px;--amp:1.8deg">`;
    s += sh(ns, d, fill, key, sw);
    // 折角
    s += `<path d="M${w - 20} 0 L${w} 20 L${w - 8} 22 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
    // 便签横线
    for (const yy of [18, 32, 46]) s += `<path d="M18 ${yy} H${w - 34}" stroke="${C.ink}" stroke-width="2" opacity=".3" stroke-linecap="round" fill="none"/>`;
    if (opt.face) {
      s += `<path d="M42 26 q9 7 18 0 M92 26 q9 7 18 0 M68 40 q10 6 20 0" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      s += `<circle cx="42" cy="38" r="6" fill="${C.coralL}" opacity=".55"/><circle cx="110" cy="38" r="6" fill="${C.coralL}" opacity=".55"/>`;
    }
    s += tape(w - 26, 2, 30, 11, -6, opt.tape || 'rgba(240,196,120,.86)');
    s += `</g></g>`;
    return s;
  };
  let f = '';
  f += note(158, 108, -22, C.goldL, 'gold', 0);
  f += note(142, 162, -22, C.coralL, 'coral', .14);
  f += note(124, 216, -22, C.blueL, 'blue', .28, { face: true, tape: 'rgba(150,200,188,.8)' });
  // 薄刃寒光
  f += xstar(62, 172, 9, C.cream, 10) + xstar(92, 252, 7, C.cream, -14);
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-24px">${f}</g>`;
  g += scratch(['M120 136 l22 26 -12 12 18 24'], 5);
  g += confetti(63, [C.goldL, C.coralL, C.blueL, C.cream, C.gold], 196, 200, 116, 14);
  return wrap(ns, '栈影 · 白昼手账', '45,291', '178,224', 63, g);
}

/* ============================== M04 幽灵进程 ============================== */
function ghost() {
  const ns = 'ghost';
  let g = orbit(202, 200, 128, C.blueD, .22, '4 9');
  // 漂浮墨渍
  g += `<circle cx="316" cy="140" r="9" fill="${C.ink}" opacity=".7" class="dl-bob" style="--d:-.5s"/>` +
    `<circle cx="336" cy="216" r="6" fill="${C.ink}" opacity=".55" class="dl-bob" style="--d:-1.2s"/>` +
    `<circle cx="70" cy="150" r="5" fill="${C.blueD}" opacity=".5" class="dl-bob" style="--d:-.9s"/>`;
  let f = '';
  const cloak = 'M204 86 C148 86 114 134 118 196 L116 288 C134 270 150 272 162 290 C176 308 192 306 204 282 C216 300 234 302 250 286 C262 270 280 268 298 286 L290 196 C292 134 258 86 204 86 Z';
  f += sh(ns, cloak, 'rgba(207,227,234,.66)', 'blueL', sw);
  // 硫酸纸折线与网格感
  f += `<path d="M132 236 L286 190 M126 190 L284 148 M140 150 L270 116" stroke="${C.cream}" stroke-width="2.4" stroke-dasharray="4 7" opacity=".9" fill="none" stroke-linecap="round"/>`;
  f += `<path d="M204 90 V276" stroke="${C.ink}" stroke-width="2" opacity=".22" stroke-dasharray="3 7" fill="none"/>`;
  // 墨迹五官
  f += `<g class="dl-core" style="--ox:200px;--oy:170px">` +
    `<path d="M166 160 q8 -16 24 -4 q4 10 -8 14 q-14 2 -16 -10 Z" fill="${C.ink}"/>` +
    `<path d="M218 158 q10 -14 24 -2 q2 10 -10 13 q-14 2 -14 -11 Z" fill="${C.ink}"/>` +
    `<path d="M178 174 q2 16 -4 26 M232 172 q-2 14 4 24" stroke="${C.ink}" stroke-width="4" stroke-linecap="round" fill="none"/>` +
    `<ellipse cx="202" cy="212" rx="8" ry="11" fill="${C.ink}"/>` +
    `</g>`;
  // 斗篷下摆墨滴
  f += `<path d="M150 270 q-4 14 4 22 M250 268 q6 12 0 22" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>`;
  f += tape(204, 88, 30, 11, 0, 'rgba(240,196,120,.85)');
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-24px">${f}</g>`;
  g += scratch(['M150 122 l28 34 -14 14 22 28'], 5);
  g += confetti(74, [C.blueL, C.cream, C.indigoL, C.wax, C.blueD], 200, 196, 118, 14);
  return wrap(ns, '幽灵进程 · 白昼手账', '112,180', '196,196', 74, g);
}

/* ============================== M05 索引猎手 ============================== */
function hunter() {
  const ns = 'hunter';
  let g = orbit(200, 190, 128, C.gold, .24, '3 9');
  let f = '';
  // 索引卡扇形翼
  const card = (x, y, rot, fill, key) => `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    shRect(ns, -46, -21, 92, 42, fill, key, 5, sw) +
    `<path d="M-36 -8 H34 M-36 2 H34 M-36 12 H18" stroke="${C.ink}" stroke-width="2" opacity=".35" stroke-linecap="round" fill="none"/>` +
    `<path d="M-32 -21 V21" stroke="${C.coral}" stroke-width="2" opacity=".6" fill="none"/></g>`;
  f += `<g class="dl-sway" style="--ox:244px;--oy:176px;--amp:2.6deg;--dur:3.6s">` +
    card(270, 136, -26, C.paper, 'goldL') + card(280, 168, -6, C.goldL, 'goldL') + card(274, 202, 15, C.peach, 'coralL') + `</g>`;
  // 尾羽纸条
  f += sh(ns, 'M238 226 L318 236 L304 248 L234 238 Z', C.blueL, 'blue', 2.8);
  f += sh(ns, 'M236 240 L306 258 L292 268 L230 252 Z', C.paper, 'goldL', 2.8);
  // 腿爪
  f += tube('M190 236 L186 266 M186 266 l-10 8 M186 266 l4 11 M222 240 L224 270 M224 270 l-8 9 M224 270 l9 8', C.gold, 4);
  // 身体：带横线的索引卡
  let body = '';
  body += shRect(ns, -58, -44, 116, 88, C.cream, 'goldL', 10, sw);
  body += `<path d="M-40 -16 H44 M-40 4 H44 M-40 24 H24" stroke="${C.blueD}" stroke-width="2.4" opacity=".55" stroke-linecap="round" fill="none"/>`;
  body += `<path d="M-30 -44 V44" stroke="${C.coral}" stroke-width="2.6" opacity=".65" fill="none"/>`;
  f += `<g transform="translate(194 198) rotate(-6)">${body}</g>`;
  // 字母检索签（头冠）
  const tab = (x, y, rot, letter, fill, key) => `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    `<g class="dl-part dl-jig" style="--d:-.2s;--ox:0px;--oy:0px;--amp:3deg">` +
    shRect(ns, -14, -13, 28, 26, fill, key, 5, 2.8) + `<text x="0" y="5" text-anchor="middle" font-family="'Ink Free','KaiTi',serif" font-size="16" font-weight="700" fill="${C.ink}">${letter}</text></g></g>`;
  f += tab(160, 100, -16, 'A', C.coralL, 'coral');
  f += tab(194, 90, -2, 'B', C.goldL, 'gold');
  f += tab(228, 98, 12, 'C', C.blueL, 'blue');
  // 头与钩喙
  f += S.c(148, 152, 35, C.cream, sw);
  f += `<path d="M132 128 q14 -8 28 0" stroke="${C.ink}" stroke-width="2.6" opacity=".4" fill="none" stroke-linecap="round"/>`;
  f += sh(ns, 'M116 146 C96 142 80 152 70 172 C90 164 106 166 122 162 Z', C.gold, 'goldL', sw);
  f += S.c(140, 142, 9, C.paper, 2.8) + S.c(137, 143, 5, C.ink, 0);
  f += `<path d="M126 130 l20 6" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-24px">${f}</g>`;
  g += scratch(['M154 128 l22 28 -12 12 16 24'], 5);
  g += confetti(85, [C.goldL, C.coralL, C.blueL, C.cream, C.gold], 196, 192, 118, 14);
  return wrap(ns, '索引猎手 · 白昼手账', '82,168', '190,186', 85, g);
}

/* ============================== M06 晶格哨兵 ============================== */
function lattice() {
  const ns = 'lattice';
  let g = orbit(200, 200, 134, C.blueD, .28, '4 9');
  // 漂浮方格纸屑
  g += `<g class="dl-bob" style="--d:-.3s"><rect x="66" y="108" width="18" height="18" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.4" transform="rotate(18 75 117)"/></g>`;
  g += `<g class="dl-bob" style="--d:-1s"><rect x="322" y="142" width="16" height="16" fill="${C.coralL}" stroke="${C.ink}" stroke-width="2.4" transform="rotate(-14 330 150)"/></g>`;
  g += `<g class="dl-bob" style="--d:-1.7s"><rect x="312" y="286" width="20" height="20" fill="${C.goldL}" stroke="${C.ink}" stroke-width="2.4" transform="rotate(10 322 296)"/></g>`;
  let f = '';
  const top = 'M200 108 L282 152 L200 198 L118 152 Z';
  const left = 'M118 152 L200 198 V292 L118 248 Z';
  const right = 'M282 152 L200 198 V292 L282 248 Z';
  // 三面：方格纸折成的立方体
  f += sh(ns, top, C.cream, 'goldL', 3.8) + `<path d="${top}" fill="url(#${ns}-grid)" opacity=".8"/>`;
  f += sh(ns, left, '#8FBACB', 'blue', 3.8) + `<path d="${left}" fill="url(#${ns}-grid)" opacity=".55"/>`;
  f += sh(ns, right, C.blueD, 'indigo', 3.8) + `<path d="${right}" fill="url(#${ns}-grid)" opacity=".4"/>`;
  // 内折线
  f += dash('M200 198 V292 M200 108 V198', 2, C.ink, '3 6', 'opacity=".5"');
  // 折起的小纸角
  f += `<g class="dl-part dl-jig" style="--d:-.4s;--ox:122px;--oy:152px">` + sh(ns, 'M118 152 L150 124 L164 146 Z', C.goldL, 'goldL', 2.8) + `</g>`;
  f += `<g class="dl-part dl-jig" style="--d:-.9s;--ox:280px;--oy:152px">` + sh(ns, 'M282 152 L296 130 L264 132 Z', C.coralL, 'coral', 2.8) + `</g>`;
  f += `<g class="dl-part dl-jig" style="--d:-1.3s;--ox:240px;--oy:270px">` + sh(ns, 'M236 266 L262 274 L248 288 Z', C.mint, 'mint', 2.8) + `</g>`;
  // 菱形眼（前左面）
  f += `<g class="dl-core" style="--ox:160px;--oy:226px">` + sh(ns, 'M160 208 L176 226 L160 244 L144 226 Z', C.cream, '', 3) + `<path d="M160 218 L166 226 L160 234 L154 226 Z" fill="${C.ink}"/>` + `</g>`;
  // 铆点
  for (const [x, y] of [[200, 128], [148, 160], [252, 160], [146, 262], [254, 262]]) f += S.c(x, y, 2.8, C.ink, 0);
  f += tape(160, 132, 30, 11, -28, 'rgba(240,196,120,.86)');
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-22px">${f}</g>`;
  g += scratch(['M136 176 l24 26 -12 12 18 22'], 5);
  g += confetti(96, [C.blueL, C.blue, C.cream, C.goldL, C.coralL], 200, 200, 122, 16);
  return wrap(ns, '晶格哨兵 · 白昼手账', '104,208', '200,196', 96, g);
}

/* ============================== M07 日蚀兽 ============================== */
function eclipse() {
  const ns = 'eclipse';
  let g = orbit(200, 204, 122, C.charcoal, .22, '3 9');
  // 炭笔碎屑
  g += bubbles([[72, 132, 5], [334, 128, 4], [342, 266, 5], [66, 282, 4]], C.charcoal, 2);
  let f = '';
  // 炭笔毛球：锯齿外轮廓
  const cx = 200, cy = 206, r = rng(707);
  let pts = '';
  const N = 26;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, rad = i % 2 ? 66 + r() * 8 : 82 + r() * 8;
    pts += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rad).toFixed(1)} ${(cy + Math.sin(a) * rad).toFixed(1)}`;
  }
  pts += 'Z';
  f += sh(ns, pts, C.charcoal, 'char', 3.8);
  // 耳朵/角
  f += sh(ns, 'M154 146 L158 104 L192 132 Z', C.charcoal, 'char', sw);
  f += sh(ns, 'M246 146 L242 104 L208 132 Z', C.charcoal, 'char', sw);
  // 炭笔乱线
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2, rr = 40 + r() * 28;
    f += `<path d="M${(cx - 20 + Math.cos(a) * rr * .4).toFixed(0)} ${(cy + Math.sin(a) * rr * .4).toFixed(0)} q22 -18 44 4 q-18 20 -34 0" fill="none" stroke="${C.cream}" stroke-width="2.2" opacity=".22" stroke-linecap="round"/>`;
  }
  // 新月眼
  f += `<g class="dl-core" style="--ox:204px;--oy:192px">` +
    `<path d="M204 158 A34 34 0 1 0 224 224 A26 26 0 1 1 204 158 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>` +
    `<circle cx="208" cy="194" r="5.6" fill="${C.ink}"/><circle cx="206" cy="192" r="1.8" fill="${C.paper}"/></g>`;
  // 纸片獠牙
  f += sh(ns, 'M168 246 L184 274 L198 246 Z', C.paper, '', 2.8);
  f += sh(ns, 'M208 244 L222 270 L236 242 Z', C.paper, '', 2.8);
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-22px">${f}</g>`;
  g += scratch(['M146 152 l24 30 -14 12 20 26'], 5);
  g += confetti(107, [C.charcoal, C.graphite, C.paper, C.coralL, C.goldL], 200, 204, 120, 16);
  return wrap(ns, '日蚀兽 · 白昼手账', '92,200', '224,200', 107, g);
}

/* ============================== M08 数据水母 ============================== */
function jelly() {
  const ns = 'jelly';
  let g = orbit(200, 158, 128, C.blueD, .2, '3 9');
  g += bubbles([[58, 112, 7], [334, 96, 5], [348, 220, 6], [62, 272, 4], [320, 312, 4]], C.cream, 2.2);
  // 书签触须
  const t = (d, col, delay, amp) => `<g class="dl-sway" style="--ox:${d === 1 ? 132 : 0}px;--d:${delay}s;--amp:${amp}deg;--dur:4.4s">${tube(d, col, 9)}</g>`;
  const t0 = (top, d, col, delay, amp) => `<g class="dl-sway" style="--ox:${top[0]}px;--oy:${top[1]}px;--d:${delay}s;--amp:${amp}deg;--dur:4.4s">${tube(d, col, 9)}<circle cx="${d.split(' ').slice(-2)[0]}" cy="${d.split(' ').slice(-2)[1]}" r="4.2" fill="${C.goldL}" stroke="${C.ink}" stroke-width="2"/></g>`;
  let f = '';
  f += t0([132, 198], 'M132 198 C120 232 146 256 128 288 C118 306 124 320 128 332', C.lilac, 0, 6);
  f += t0([164, 204], 'M164 204 C158 240 178 262 162 296 C156 312 162 324 166 336', C.coralL, -.6, 5);
  f += t0([200, 206], 'M200 206 C198 246 216 270 200 302 C194 318 200 330 204 340', C.goldL, -1.2, 6);
  f += t0([236, 204], 'M236 204 C242 240 222 264 238 296 C244 312 238 326 234 336', C.mint, -1.8, 5);
  f += t0([268, 198], 'M268 198 C280 232 254 258 270 288 C278 306 272 320 268 332', '#8FB9D6', -2.4, 6);
  // 三角伞盖（灰蓝纸）
  const bell = 'M200 80 C152 82 110 138 104 196 C138 216 170 214 200 204 C230 214 262 216 296 196 C290 138 248 82 200 80 Z';
  f += sh(ns, bell, C.blueL, 'blueL', 3.6);
  f += `<path d="${bell}" fill="url(#${ns}-grid)" opacity=".4"/>`;
  // 伞骨
  f += `<path d="M200 84 C176 118 148 160 132 200 M200 84 C190 126 176 170 168 206 M200 84 V204 M200 84 C210 126 224 170 232 206 M200 84 C224 118 252 160 268 200" fill="none" stroke="${C.ink}" stroke-width="2.2" opacity=".38" stroke-linecap="round"/>`;
  // 表情
  f += `<circle cx="176" cy="156" r="5.4" fill="${C.ink}"/><circle cx="224" cy="156" r="5.4" fill="${C.ink}"/>`;
  f += `<path d="M190 170 q10 8 20 0" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  f += `<circle cx="158" cy="172" r="7" fill="${C.coralL}" opacity=".6"/><circle cx="242" cy="172" r="7" fill="${C.coralL}" opacity=".6"/>`;
  f += tape(200, 80, 30, 11, 0, 'rgba(240,196,120,.86)');
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-22px">${f}</g>`;
  g += scratch(['M158 116 l24 28 -12 12 18 24'], 5);
  g += confetti(118, [C.blueL, C.lilac, C.coralL, C.goldL, C.mint, C.cream], 200, 190, 122, 16);
  return wrap(ns, '数据水母 · 白昼手账', '200,208', '200,152', 118, g);
}

/* ============================== M09 空指针蜂群 ============================== */
function swarm() {
  const ns = 'swarm';
  let g = orbit(186, 200, 122, C.ink, .16, '2 10');
  // 飞行轨迹
  g += dash('M336 150 C280 124 220 132 176 162', 2.8, C.ink, '2 8', 'opacity=".35"');
  g += dash('M346 218 C290 226 232 224 196 214', 2.8, C.ink, '2 8', 'opacity=".3"');
  g += star(74, 132, 8, C.goldL, 12) + star(64, 272, 6, C.coralL, -8);

  const pin = (x, y, rot, col, key, delay) => {
    const body = `M-15 6 C-17 -28 17 -28 15 6 Z`;
    let s = `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="dl-bob dl-part" style="--d:${delay}s;--ox:0px;--oy:0px;--amp:2deg">`;
    // 纸翅膀
    s += `<ellipse cx="-10" cy="-34" rx="12" ry="6" fill="rgba(255,249,234,.9)" stroke="${C.ink}" stroke-width="2.2" transform="rotate(-24 -10 -34)" class="dl-wing"/>`;
    s += `<ellipse cx="10" cy="-34" rx="12" ry="6" fill="rgba(255,249,234,.9)" stroke="${C.ink}" stroke-width="2.2" transform="rotate(24 10 -34)" class="dl-wing" style="animation-delay:-.1s"/>`;
    // 针尖
    s += tube('M0 8 V42', C.wax, 3.6);
    s += `<path d="M-3.5 40 L0 50 L3.5 40 Z" fill="${C.ink}"/>`;
    // 底座 + 握柄
    s += S.e(0, 8, 17, 6.5, col, 3.2) + hat(ns, key, 'M-17 8 A17 6.5 0 0 1 17 8 A17 6.5 0 0 1 -17 8 Z');
    s += sh(ns, body, col, key, sw);
    s += `<path d="M-8 -16 C-3 -22 3 -22 8 -16" fill="none" stroke="${C.cream}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`;
    // 小眼睛
    s += `<circle cx="-6" cy="-4" r="4" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><circle cx="-7" cy="-4" r="1.8" fill="${C.ink}"/>`;
    s += `<circle cx="6" cy="-4" r="4" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><circle cx="5" cy="-4" r="1.8" fill="${C.ink}"/>`;
    s += `<path d="M-11 -10 l8 3 M11 -10 l-8 3" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
    return s + `</g></g>`;
  };
  let f = '';
  f += pin(134, 172, 102, C.coralL, 'coral', -.2);
  f += pin(190, 206, 88, C.goldL, 'gold', -.9);
  f += pin(142, 242, 116, C.blueL, 'blue', -1.5);
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-24px">${f}</g>`;
  g += scratch(['M118 128 l20 24 -10 12 16 22'], 5);
  g += confetti(129, [C.coralL, C.goldL, C.blueL, C.cream, C.wax], 180, 204, 116, 14);
  return wrap(ns, '空指针蜂群 · 白昼手账', '92,200', '160,200', 129, g);
}

/* ============================== M10 潮汐机甲 ============================== */
function tide() {
  const ns = 'tide';
  let g = orbit(200, 200, 136, C.blueD, .2, '3 9');
  let f = '';
  // 贝壳肩甲（右后）
  f += `<g class="dl-sway" style="--ox:238px;--oy:186px;--amp:2.4deg;--dur:4s">` +
    sh(ns, 'M228 180 C236 118 312 92 356 142 C362 164 350 188 326 198 C310 184 294 188 284 204 C266 188 246 180 228 180 Z', C.peach, 'coralL', sw) +
    `<path d="M238 178 L304 124 M242 180 L326 142 M244 182 L342 166 M246 184 L332 190" stroke="${C.ink}" stroke-width="2.2" opacity=".42" fill="none" stroke-linecap="round"/>` +
    star(244, 180, 8, C.gold, 10) + `</g>`;
  // 短腿
  f += sh(ns, 'M168 264 L156 310 L204 314 L202 272 Z', C.blueL, 'blue', sw);
  f += sh(ns, 'M238 272 L240 314 L284 310 L270 264 Z', C.blueL, 'blue', sw);
  // 瓦楞纸躯干
  let torso = '';
  torso += shRect(ns, -58, -56, 116, 112, C.kraft, 'kraft', 10, 3.8);
  for (const y of [-34, -12, 10, 32]) {
    torso += `<path d="M-50 ${y} q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="${C.ink}" stroke-width="2.4" opacity=".4" stroke-linecap="round"/>`;
  }
  // 水位刻度与潮线
  torso += `<path d="M36 -44 V44" stroke="${C.coral}" stroke-width="3" stroke-dasharray="4 6" stroke-linecap="round" fill="none"/>`;
  for (const y of [-30, -16, -2, 12, 26]) torso += `<path d="M36 ${y} h9" stroke="${C.coral}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".8"/>`;
  torso += `<g class="dl-core" style="--ox:0px;--oy:12px">` + `<path d="M-56 12 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="${C.blueD}" stroke-width="3.6" stroke-linecap="round"/>` + `</g>`;
  torso += S.c(0, -18, 11, C.gold, 3) + S.c(0, -18, 4.5, C.cream, 2.2);
  torso += tape(-40, -52, 26, 10, 12, 'rgba(240,196,120,.86)');
  f += `<g transform="translate(218 216) rotate(-2)">${torso}</g>`;
  // 头部
  let head = shRect(ns, -28, -21, 56, 42, C.cream, 'blueL', 8, sw);
  head += shRect(ns, -20, -4, 42, 13, C.coral, 'coral', 4, 2.6);
  head += `<path d="M-12 2 H10" stroke="${C.ink}" stroke-width="3.6" stroke-linecap="round"/>`;
  f += `<g transform="translate(200 146) rotate(-3)">${head}</g>`;
  f += tube('M212 126 L228 100', C.blueD, 3.4) + star(230, 96, 8, C.goldL, 12);
  // 巨大左臂（不对称）
  f += S.c(178, 186, 15, C.gold, 3.4);
  f += sh(ns, 'M176 178 L124 198 L130 236 L184 224 Z', C.kraft, 'kraft', sw);
  f += S.c(128, 220, 9, C.goldL, 2.6);
  f += sh(ns, 'M128 212 C108 184 60 184 42 214 C26 244 42 284 78 294 C110 302 138 284 142 252 Z', C.cream, 'goldL', 3.8);
  f += `<path d="M62 224 V270 M84 218 V280 M106 218 V274" stroke="${C.ink}" stroke-width="2.6" opacity=".5" stroke-linecap="round" fill="none"/>`;
  for (const [x, y] of [[50, 246], [58, 270], [120, 274], [132, 252]]) f += S.c(x, y, 3.8, C.gold, 2);
  f += sh(ns, 'M116 240 L148 226 L154 252 L126 264 Z', C.peach, 'coral', 2.8);
  // 水滴
  f += `<g class="dl-bob" style="--d:-.5s"><path d="M292 128 q8 12 0 18 q-8 -6 0 -18Z" fill="${C.blueL}" stroke="${C.ink}" stroke-width="2.2"/></g>`;
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-22px">${f}</g>`;
  g += scratch(['M154 138 l24 28 -12 14 18 24'], 5);
  g += confetti(140, [C.kraft, C.goldL, C.coralL, C.blueL, C.cream], 200, 202, 124, 16);
  return wrap(ns, '潮汐机甲 · 白昼手账', '64,246', '198,196', 140, g);
}

/* ============================== M11 镜像螳螂 ============================== */
function mantis() {
  const ns = 'mantis';
  let g = orbit(206, 196, 128, C.mintD, .24, '3 9');
  // 镜像轴
  g += dash('M206 70 V336', 2.6, C.coral, '3 8', 'opacity=".55"');
  g += star(206, 66, 7, C.coralL, 0) + star(206, 340, 6, C.coralL, 0);
  // 剪刀臂（局部坐标：轴心 174,200，朝左）
  const armShape = () => {
    let a = '';
    a += tube('M178 196 L196 184 M178 206 L196 218', C.coralL, 4);
    a += `<circle cx="206" cy="182" r="10" fill="none" stroke="${C.ink}" stroke-width="10"/><circle cx="206" cy="182" r="10" fill="none" stroke="${C.coralL}" stroke-width="5.2"/>`;
    a += `<circle cx="206" cy="220" r="10" fill="none" stroke="${C.ink}" stroke-width="10"/><circle cx="206" cy="220" r="10" fill="none" stroke="${C.coralL}" stroke-width="5.2"/>`;
    a += sh(ns, 'M172 192 L76 136 L92 172 L166 210 Z', '#E3ECEF', 'blueL', 3) +
      `<path d="M172 192 L86 146" stroke="${C.cream}" stroke-width="2.2" opacity=".8" fill="none" stroke-linecap="round"/>`;
    a += sh(ns, 'M172 208 L84 276 L98 242 L166 192 Z', C.goldL, 'goldL', 3) +
      `<path d="M166 206 L92 262" stroke="${C.ink}" stroke-width="2" opacity=".4" fill="none" stroke-linecap="round"/>`;
    a += S.c(174, 200, 7.4, C.gold, 2.8) + S.c(174, 200, 2.6, C.ink, 0);
    return a;
  };
  let f = '';
  f += `<g transform="translate(412 0) scale(-1 1)"><g class="dl-sway" style="--ox:174px;--oy:200px;--amp:7deg;--dur:3.1s;animation-direction:alternate-reverse">${armShape()}</g></g>`;
  f += `<g class="dl-sway" style="--ox:174px;--oy:200px;--amp:7deg;--dur:3.1s">${armShape()}</g>`;
  // 倒三角纸身
  const bodyD = 'M206 140 L286 270 Q206 298 126 270 Z';
  f += sh(ns, bodyD, C.mint, 'mint', 3.8);
  f += `<path d="M206 142 V286" stroke="${C.ink}" stroke-width="2.4" opacity=".4" stroke-dasharray="4 6" fill="none"/>`;
  f += `<path d="M262 248 L284 270 L258 278 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
  f += `<path d="M150 276 Q206 292 262 276" stroke="${C.ink}" stroke-width="2.4" opacity=".35" fill="none"/>`;
  // 头与触角
  f += `<path d="M196 108 q-12 -22 -26 -26 M216 108 q12 -22 26 -26" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  f += S.c(170, 82, 4.4, C.gold, 2.2) + S.c(242, 82, 4.4, C.gold, 2.2);
  f += S.c(206, 124, 22, C.cream, sw);
  f += S.c(197, 121, 4.8, C.ink, 0) + S.c(215, 121, 4.8, C.ink, 0);
  f += `<path d="M200 134 q6 4 12 0" stroke="${C.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  f += tape(206, 140, 28, 11, 0, 'rgba(150,200,188,.85)');
  // 对称反光星
  f += xstar(96, 138, 9, C.cream, 12, 2.2) + xstar(316, 258, 9, C.cream, -12, 2.2) + xstar(120, 280, 6, C.goldL, 0, 2);
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-22px">${f}</g>`;
  g += scratch(['M160 150 l22 28 -12 12 18 24'], 5);
  g += confetti(151, [C.mintL, C.mint, C.coralL, C.cream, C.goldL], 206, 200, 120, 16);
  return wrap(ns, '镜像螳螂 · 白昼手账', '50,186', '196,186', 151, g);
}

/* ============================== M12 失序卫星 ============================== */
function sat() {
  const ns = 'sat';
  let g = '';
  // 失序轨道
  g += `<g class="dl-spin" style="--ox:200px;--oy:206px;--dur:14s"><ellipse cx="200" cy="206" rx="150" ry="46" transform="rotate(-20 200 206)" fill="none" stroke="${C.indigoL}" stroke-opacity=".45" stroke-width="2.4" stroke-dasharray="5 9" stroke-linecap="round"/></g>`;
  g += `<g class="dl-spin" style="--ox:200px;--oy:206px;--dur:22s;animation-direction:reverse"><circle cx="350" cy="206" r="5" fill="${C.coralL}" stroke="${C.ink}" stroke-width="2"/></g>`;
  g += star(64, 150, 7, C.goldL, 10) + star(340, 128, 6, C.coralL, -12);
  let f = '';
  // 太阳能板（横线本纸条）
  const panel = (x, y) => shRect(ns, x, y, 56, 56, C.blueL, 'blue', 4, 3) +
    `<path d="M${x} ${y + 14}h56M${x} ${y + 28}h56M${x} ${y + 42}h56M${x + 28} ${y}v56" stroke="${C.ink}" stroke-width="2" opacity=".45" fill="none"/>`;
  f += `<g transform="rotate(-12 200 206)">` +
    `<path d="M116 206 H158 M242 206 H286" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` +
    panel(58, 178) + panel(288, 178) + `</g>`;
  // 主体纸盒
  let bodyGroup = '';
  bodyGroup += shRect(ns, -46, -40, 92, 80, C.cream, 'goldL', 10, 3.8);
  bodyGroup += shRect(ns, -34, -28, 68, 56, 'none', '', 6, 2.4, 'stroke-dasharray="3 5"');
  bodyGroup += `<circle cx="0" cy="0" r="11" fill="${C.coral}" stroke="${C.ink}" stroke-width="2.8" class="dl-core" style="--ox:0px;--oy:0px"/>`;
  bodyGroup += `<path d="M-22 -30 v-8 h14 v8 M8 30 v8 h14 v-8" fill="none" stroke="${C.ink}" stroke-width="2.8" stroke-linejoin="round"/>`;
  f += `<g transform="translate(200 206) rotate(-12)">${bodyGroup}</g>`;
  // 量角器天线
  f += tube('M172 174 L148 142', C.blueD, 4);
  let prot = '';
  prot += sh(ns, 'M-44 0 A44 44 0 0 1 44 0 Z', C.peach, 'coral', 3.4);
  prot += `<path d="M-27 0 A27 27 0 0 1 27 0" fill="none" stroke="${C.ink}" stroke-width="2" stroke-dasharray="3 5"/>`;
  for (let a = 0; a <= 180; a += 15) {
    const rd = a * Math.PI / 180;
    const r1 = a % 45 === 0 ? 32 : 37, x1 = -Math.cos(rd) * r1, y1 = -Math.sin(rd) * r1, x2 = -Math.cos(rd) * 42, y2 = -Math.sin(rd) * 42;
    prot += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  prot += tape(0, -40, 24, 10, 0, 'rgba(240,196,120,.85)');
  f += `<g transform="translate(148 142) rotate(-18)"><g class="dl-spin" style="--ox:0px;--oy:0px;--dur:9s">${prot}</g></g>`;
  f += S.c(148, 142, 6.4, C.gold, 2.6);
  // 失序信号波
  f += `<g class="dl-twinkle">${dash('M86 104 q-14 16 0 34', 2.6, C.coral, '3 6')}${dash('M70 94 q-22 26 0 54', 2.6, C.coral, '3 6')}</g>`;
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-22px">${f}</g>`;
  g += scratch(['M158 156 l22 28 -12 12 18 24'], 5);
  g += confetti(162, [C.goldL, C.blueL, C.peach, C.coralL, C.cream], 200, 202, 120, 16);
  return wrap(ns, '失序卫星 · 白昼手账', '84,132', '222,198', 162, g);
}

export const fleet = {
  swallow: swallow(),
  hammer: hammer(),
  weaver: weaver(),
  chain: chain(),
  mist: mist(),
  stack: stack(),
  ghost: ghost(),
  hunter: hunter(),
  lattice: lattice(),
  eclipse: eclipse(),
  jelly: jelly(),
  swarm: swarm(),
  tide: tide(),
  mantis: mantis(),
  sat: sat()
};
