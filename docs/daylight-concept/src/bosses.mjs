// 白昼航行手账 · 八位首领（SVG 生成）
// 接口沿用原版：canvas 400×400、class="boss-svg b-0..b-7"、aria-label、透明底
import { C, defs, S, sh, shRect, hat, tape, star, cross, xstar, dash, orbit, orbitE, tube, confetti, scratch, aura, clearStamp, bubbles, rng } from './lib.mjs';

const sw = 3.8;

function bossSvg(ns, idx, aria, seed, inner) {
  return `<svg width="400" height="400" class="boss-svg b-${idx} dl-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${aria}">` +
    defs(ns, seed) + `<g filter="url(#${ns}-wob)">${inner}</g></svg>`;
}

/* ============================== B0 熔核巨龙 ============================== */
function dragon() {
  const ns = 'dragon';
  let g = orbit(202, 204, 152, C.gold, .3, '5 10') + orbit(202, 204, 138, C.coral, .18, '2 12');
  // 熔核光晕
  g += aura(ns, 206, 244, 62, C.goldL);
  let f = '';
  // 橙色描图纸翼（三层）
  const wing = (d, fill, key, cracks, creases, tip) =>
    `<g opacity=".93">${sh(ns, d, fill, key, sw)}<path d="${creases}" stroke="${C.cream}" stroke-width="2.4" stroke-dasharray="4 7" fill="none" stroke-linecap="round"/>` +
    `<path d="${cracks}" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" fill="none" class="dl-crack" opacity=".55"/></g>` +
    tape(tip[0], tip[1], 28, 10, tip[2], 'rgba(240,196,120,.86)');
  f += `<g class="dl-sway" style="--ox:226px;--oy:200px;--amp:2.4deg;--dur:4.6s">`;
  f += wing('M224 186 L304 94 L330 158 L252 206 Z', C.peach, 'coralL', 'M262 148 l16 10 -8 12 16 10', 'M230 190 L318 112 M238 196 L324 142', [306, 104, 38]);
  f += wing('M232 198 L342 152 L342 208 L256 220 Z', C.coralL, 'coral', 'M282 184 l14 8 -6 10', 'M240 204 L334 170', [334, 158, 58]);
  f += wing('M234 210 L334 232 L298 268 L228 228 Z', '#F3C7A2', 'goldL', 'M276 236 l12 4 -4 10 10 4', 'M240 220 L318 244', [322, 236, 80]);
  f += `</g>`;
  // 尾
  f += sh(ns, 'M270 254 C300 272 326 270 346 250 C330 282 302 296 272 280 Z', C.charcoal, 'char', sw);
  // 炭笔躯干
  f += sh(ns, 'M148 236 C146 190 184 162 228 168 C266 174 290 208 280 248 C268 288 222 298 182 286 C160 278 148 258 148 236 Z', C.charcoal, 'char', sw);
  // 腹部纸鳞
  f += `<path d="M176 270 q22 12 46 2 M182 282 q22 10 42 0" stroke="${C.cream}" stroke-width="2.4" opacity=".45" fill="none" stroke-linecap="round"/>`;
  // 腿爪
  f += sh(ns, 'M168 282 L152 306 L178 310 L190 286 Z', C.goldL, 'goldL', 3) + sh(ns, 'M232 288 L232 312 L258 306 L252 282 Z', C.goldL, 'goldL', 3);
  // 龙首（朝左）
  f += sh(ns, 'M166 202 C138 176 102 172 78 190 C62 202 58 218 68 230 L88 238 L84 252 C110 260 142 254 162 240 Z', C.charcoal, 'char', sw);
  // 角：白金色折纸
  f += sh(ns, 'M92 178 L76 134 L118 168 Z', C.goldL, 'goldL', 3.2) + sh(ns, 'M116 170 L114 128 L142 166 Z', C.paper, 'goldL', 3.2);
  // 眼与鼻孔、牙
  f += `<circle cx="116" cy="198" r="8" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.6"/><circle cx="113" cy="198" r="4" fill="${C.ink}"/><circle cx="74" cy="214" r="3.4" fill="${C.coral}"/>`;
  f += `<path d="M92 176 l18 8" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`;
  f += `<path d="M86 250 l6 10 7 -10 M102 254 l6 9 7 -9" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
  // 龙首与躯干之间的炭笔裂纹
  f += `<path d="M150 218 l14 -8 -6 -12 14 -8 M170 236 l16 -6 -4 -12" stroke="${C.coralL}" stroke-width="3" stroke-linecap="round" fill="none" class="dl-crack"/>`;
  // 胸口反应炉
  f += `<g class="dl-core" style="--ox:206px;--oy:244px">` +
    S.c(206, 244, 36, C.gold, 4.4) + hat(ns, 'goldL', 'M206 208 A36 36 0 1 1 205.9 208 Z') +
    S.c(206, 244, 25, C.coralL, 3) + S.c(206, 244, 19, C.coral, 2.4) +
    `<g class="dl-spin" style="--ox:206px;--oy:244px;--dur:8s"><path d="M206 244 L198 226 L212 226 Z M206 244 L226 240 L220 253 Z M206 244 L214 263 L200 261 Z M206 244 L187 250 L192 237 Z M206 244 L196 228 L206 224 Z" fill="${C.goldL}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/></g>` +
    S.c(206, 244, 6, C.paper, 2.4) + `</g>`;
  // 炉边铆钉与灼痕
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; f += S.c(206 + Math.cos(a) * 36, 244 + Math.sin(a) * 36, 2.8, C.paper, 1.8); }
  f += `<path d="M174 250 l-20 8 -10 -4 M176 262 l-18 14 -12 2 M238 250 l22 6 8 -4 M236 264 l20 12 10 4" stroke="${C.coralL}" stroke-width="3.2" stroke-linecap="round" fill="none" class="dl-crack"/>`;
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-30px">${f}</g>`;
  g += scratch(['M104 154 l30 36 -16 16 24 30', 'M262 186 l24 30 -12 12 18 24']);
  g += confetti(201, [C.peach, C.coralL, C.goldL, C.charcoal, C.paper], 200, 208, 150, 22);
  g += clearStamp(326, 326);
  return bossSvg(ns, 0, '熔核巨龙 · 递归之翼 · 白昼手账', 201, g);
}

/* ============================== B1 深渊守卫 ============================== */
function warden() {
  const ns = 'warden';
  let g = orbit(200, 196, 146, C.blueD, .3, '5 10');
  g += aura(ns, 200, 150, 70, C.blueL);
  g += bubbles([[70, 130, 8], [334, 118, 6], [348, 244, 7], [60, 260, 6], [300, 316, 5], [86, 318, 5]], C.paper, 2.4);
  let f = '';
  // 吊环与顶阀
  f += tube('M200 42 C176 42 176 70 200 70 C224 70 224 42 200 42', C.gold, 6);
  f += shRect(ns, 182, 68, 36, 20, C.gold, 'goldL', 6, sw);
  // 钟形穹顶（浅蓝纸）
  const dome = 'M118 198 C114 120 154 80 200 80 C246 80 286 120 282 198 Z';
  f += sh(ns, dome, '#CFE3EA', 'blueL', sw);
  // 穹顶分瓣线
  f += `<path d="M200 82 V198 M152 92 C136 128 130 164 130 198 M248 92 C264 128 270 164 270 198" fill="none" stroke="${C.ink}" stroke-width="2.4" opacity=".4" stroke-linecap="round"/>`;
  f += tape(200, 84, 32, 12, 0, 'rgba(240,196,120,.86)');
  // 黄铜箍圈
  f += shRect(ns, 102, 192, 196, 36, C.gold, 'goldL', 11, 4.2);
  for (const x of [122, 160, 200, 240, 278]) f += S.c(x, 210, 4.2, C.paper, 2.2);
  // 裙座
  f += sh(ns, 'M140 228 H260 L278 264 H122 Z', C.paper, 'blueL', sw);
  f += `<path d="M146 240 H254 M138 252 H262" stroke="${C.ink}" stroke-width="2.2" opacity=".35" stroke-dasharray="4 6" fill="none" stroke-linecap="round"/>`;
  // 中央黄铜舷窗
  f += `<g class="dl-core" style="--ox:200px;--oy:148px">` +
    S.c(200, 148, 46, C.gold, 4.4) + hat(ns, 'goldL', 'M200 102 A46 46 0 1 1 199.9 102 Z') +
    `<circle cx="200" cy="148" r="33" fill="#BFE0EA" stroke="${C.ink}" stroke-width="3.4"/>` +
    `<path d="M168 156 q10 -10 20 0 t20 0 t16 0 V181 H168 Z" fill="${C.blueD}" opacity=".55"/>` +
    `<path d="M174 146 q10 -10 20 0 t20 0 t14 0" fill="none" stroke="${C.cream}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>` +
    // 窗内小水母剪影
    `<path d="M196 134 q12 -2 14 8 q-4 4 -8 4 q-4 0 -8 -4 q0 -6 2 -8Z" fill="${C.coralL}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M198 146 q-2 8 2 12 M204 146 q2 8 -2 12" stroke="${C.coralL}" stroke-width="2.4" stroke-linecap="round" fill="none"/>` +
    `<circle cx="188" cy="134" r="3.8" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6" opacity=".85"/>` +
    `</g>`;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + .39; f += S.c(200 + Math.cos(a) * 39.5, 148 + Math.sin(a) * 39.5, 3.8, C.paper, 2); }
  // 侧舷窗
  for (const x of [134, 266]) {
    f += S.c(x, 152, 15, C.gold, 3.2) + `<circle cx="${x}" cy="152" r="8" fill="#BFE0EA" stroke="${C.ink}" stroke-width="2.4"/>`;
  }
  // 潮线（蓄力上升）
  f += `<g class="dl-rise">` + `<path d="M126 238 q10 -9 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="${C.blueD}" stroke-width="3.6" stroke-linecap="round"/>` + `</g>`;
  f += `<path d="M166 222 q4 6 0 10 M234 220 q-4 6 0 10" stroke="${C.blueD}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".6"/>`;
  // 海星贴纸与藤壶
  f += star(272, 244, 9, C.coralL, 12) + star(120, 200, 7, C.goldL, -8);
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-14px">${f}</g>`;
  g += scratch(['M150 116 l28 34 -14 14 22 28', 'M252 176 l22 28 -12 12 16 22']);
  g += confetti(202, [C.goldL, C.blueL, C.paper, C.coralL, C.blueD], 200, 196, 148, 22);
  g += clearStamp(326, 330);
  return bossSvg(ns, 1, '深渊守卫 · 潮汐档案馆 · 白昼手账', 202, g);
}

/* ============================== B2 虚空编译者 ============================== */
function compiler() {
  const ns = 'compiler';
  let g = orbit(200, 200, 148, C.indigoL, .34, '5 10');
  g += aura(ns, 200, 200, 74, C.goldL);
  let f = '';
  // 七个折页槽位（缺第 2 位 → 右上缺口）
  const total = 7, skip = 1;
  let ring = '';
  for (let i = 0; i < total; i++) {
    const a = -90 + i * (360 / total);
    if (i === skip) {
      ring += `<g transform="rotate(${a + 360 / total} 200 200)"><g transform="translate(200 200)"><rect x="-17" y="-136" width="34" height="56" rx="3" fill="rgba(255,249,234,.5)" stroke="${C.coral}" stroke-width="3" stroke-dasharray="5 6"/></g></g>`;
      continue;
    }
    const col = [C.paper, C.goldL, C.cream, C.blueL][i % 4], key = ['goldL', 'gold', 'goldL', 'blue'][i % 4];
    ring += `<g transform="rotate(${a} 200 200)"><g transform="translate(200 200)">` +
      sh(ns, 'M-18 -136 L18 -130 L16 -78 L-16 -84 Z', col, key, 3) +
      `<path d="M2 -133 L16 -129 L12 -110 Z" fill="${C.indigoM}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M-9 -114 H7 M-9 -102 H4" stroke="${C.ink}" stroke-width="2" opacity=".45" stroke-linecap="round" fill="none"/>` +
      `</g></g>`;
  }
  f += `<g class="dl-spin" style="--ox:200px;--oy:200px;--dur:60s">${ring}</g>`;
  // 缺口处的溢散纸屑
  f += xstar(324, 86, 9, C.coralL, 14) + xstar(344, 118, 6, C.goldL, -10);
  // 巨型括号纸带
  const bracketL = 'M122 86 C86 86 88 124 88 152 C88 176 78 192 58 200 C78 208 88 224 88 248 C88 276 86 314 122 314';
  const bracketR = 'M278 86 C314 86 312 124 312 152 C312 176 322 192 342 200 C322 208 312 224 312 248 C312 276 314 314 278 314';
  f += tube(bracketL, C.indigoM, 15) + tube(bracketR, C.indigoM, 15);
  f += `<path d="M100 130 v28 M100 250 v30 M300 130 v28 M300 250 v30" stroke="${C.cream}" stroke-width="2.6" stroke-dasharray="4 6" opacity=".7" stroke-linecap="round" fill="none"/>`;
  f += tape(104, 96, 28, 11, -40, 'rgba(240,196,120,.86)') + tape(296, 300, 28, 11, -42, 'rgba(150,200,188,.82)');
  // 中央竖瞳
  f += `<g class="dl-core" style="--ox:200px;--oy:200px">` +
    sh(ns, 'M156 200 Q200 148 244 200 Q200 252 156 200 Z', C.paper, 'goldL', 4.2) +
    `<ellipse cx="200" cy="200" rx="13" ry="36" fill="${C.indigo}" stroke="${C.ink}" stroke-width="3.2"/>` +
    `<ellipse cx="200" cy="200" rx="5" ry="26" fill="${C.cream}"/>` +
    `<circle cx="184" cy="186" r="5" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/>` +
    `</g>`;
  // 散落折角
  f += sh(ns, 'M148 288 L182 282 L170 306 Z', C.coralL, 'coral', 3) + sh(ns, 'M252 288 L222 282 L236 306 Z', C.goldL, 'goldL', 3);
  f += `<path d="M200 258 V292 M186 278 H214" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 5" fill="none" opacity=".5"/>`;
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-10px">${f}</g>`;
  g += scratch(['M128 148 l28 34 -14 14 22 28']);
  g += confetti(203, [C.indigoL, C.paper, C.coralL, C.goldL, C.indigoM], 200, 200, 150, 22);
  g += clearStamp(330, 326);
  return bossSvg(ns, 2, '虚空编译者 · 缺失的第七面 · 白昼手账', 203, g);
}

/* ============================== B3 停摆钟鲸 ============================== */
function gearPath(cx, cy, rOut, rIn, teeth, rot = 0) {
  let d = '';
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = rot + i / n * Math.PI * 2;
    const rr = [rOut, rOut, rIn, rIn][i % 4];
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
  }
  return d + 'Z';
}
function clockwhale() {
  const ns = 'clockwhale';
  let g = orbit(200, 200, 150, C.blueD, .26, '5 10');
  // 铅笔屑
  for (const [x, y, r, d] of [[64, 118, 12, -.2], [340, 134, 10, -.8], [356, 276, 12, -1.4], [56, 296, 10, -1.9]]) {
    g += `<g transform="translate(${x} ${y}) rotate(${r})"><g class="dl-bob" style="--d:${d}s"><path d="M-18 0 C-10 -10 2 -8 12 -2 C4 4 -4 6 0 12 C-8 10 -12 6 -18 0Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/></g></g>`;
  }
  let f = '';
  // 尾（透明描图纸）
  const bodyD = 'M92 226 C92 172 130 132 192 124 C254 118 302 152 314 196 C316 214 312 228 300 238 C280 254 244 260 200 258 L176 258 C140 258 104 248 92 226 Z';
  f += sh(ns, 'M312 196 C338 178 356 160 372 138 C368 170 368 204 380 238 C352 230 330 220 310 222 Z', 'rgba(207,227,234,.62)', 'blueL', sw);
  f += sh(ns, bodyD, 'rgba(207,227,234,.62)', 'blueL', sw);
  // 描图纸的虚线与折痕
  f += `<path d="M112 244 L300 152 M132 252 L306 176 M116 190 L286 228" stroke="${C.cream}" stroke-width="2.6" stroke-dasharray="5 8" fill="none" stroke-linecap="round" opacity=".9"/>`;
  f += `<path d="M206 132 L214 250 M240 140 L242 250" stroke="${C.blueD}" stroke-width="2.2" stroke-dasharray="3 8" fill="none" opacity=".5"/>`;
  // 肋骨刻度（下半身）
  for (const [x, y, l] of [[128, 240, 16], [146, 248, 15], [252, 252, 14], [272, 244, 14], [290, 236, 12]]) {
    f += `<path d="M${x} ${y} l${-l * .35} ${l}" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" opacity=".5" fill="none"/>`;
  }
  // 闭眼
  f += `<path d="M108 206 q9 9 18 0" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="102" cy="220" r="6" fill="${C.coralL}" opacity=".6"/>`;
  f += `<path d="M98 232 q10 8 22 4" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".6"/>`;
  // 背鳍：表冠齿轮
  f += `<g class="dl-spin" style="--ox:206px;--oy:116px;--dur:26s">` +
    sh(ns, gearPath(206, 116, 44, 34, 12, .13), C.gold, 'goldL', sw) +
    S.c(206, 116, 15, C.cream, 3) + S.c(206, 116, 5, C.ink, 0) +
    `</g>`;
  // 表冠三尖
  f += `<path d="M170 76 L166 46 L184 64 L192 40 L202 62 L212 40 L220 64 L238 48 L234 78 Z" fill="${C.goldL}" stroke="${C.ink}" stroke-width="3.4" stroke-linejoin="round"/>`;
  f += S.c(192, 42, 4, C.coralL, 2) + S.c(202, 34, 4, C.coralL, 2) + S.c(212, 38, 4, C.coralL, 2);
  // 腹部钟面
  f += S.c(190, 198, 62, C.gold, 4.4) + hat(ns, 'goldL', 'M190 136 A62 62 0 1 1 189.9 136 Z');
  f += `<circle cx="190" cy="198" r="50" fill="${C.paper}" stroke="${C.ink}" stroke-width="3.6"/>`;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const r1 = i % 3 === 0 ? 38 : 42, r2 = 47;
    f += `<path d="M${(190 + Math.cos(a) * r1).toFixed(1)} ${(198 + Math.sin(a) * r1).toFixed(1)} L${(190 + Math.cos(a) * r2).toFixed(1)} ${(198 + Math.sin(a) * r2).toFixed(1)}" stroke="${C.ink}" stroke-width="${i % 3 === 0 ? 3.4 : 2.2}" stroke-linecap="round"/>`;
  }
  // 停住的指针（还缺 3 个刻度点）
  f += `<g class="dl-sway" style="--ox:190px;--oy:198px;--amp:1.2deg;--dur:5s">${tube('M190 198 L164 176', C.ink, 5)}${tube('M190 198 L226 172', C.ink, 3.8)}</g>`;
  f += `<path d="M190 198 L208 214 L216 206" stroke="${C.coral}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  f += S.c(190, 198, 6.4, C.gold, 2.6);
  // 钟面裂纹
  f += `<path d="M232 158 l8 12 -6 10 M148 224 l-8 10 4 8" stroke="${C.coral}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".8"/>`;
  f += tape(296, 168, 28, 11, 62, 'rgba(240,196,120,.86)');
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-18px">${f}</g>`;
  g += scratch(['M252 148 l26 32 -14 14 22 26']);
  g += confetti(204, [C.blueL, C.cream, C.goldL, C.indigoL, C.wax], 200, 200, 150, 22);
  g += clearStamp(332, 328);
  return bossSvg(ns, 3, '停摆钟鲸 · 星海尽头 · 白昼手账', 204, g);
}

/* ============================== B4 铸锁双螯 ============================== */
function claw() {
  const ns = 'claw';
  let g = orbit(200, 200, 150, C.coral, .28, '5 10');
  g += aura(ns, 200, 208, 74, C.goldL);
  let f = '';
  // 单侧活页夹钳（朝左），右侧镜像
  const oneClaw = () => {
    let s = '';
    // 金属线手柄（银色双环）
    s += tube('M-38 -30 C-72 -52 -98 -34 -88 -8', C.wax, 5.4);
    s += tube('M-38 30 C-72 52 -98 34 -88 8', C.wax, 5.4);
    // 钳身：梯形夹体
    s += sh(ns, 'M-64 -34 L8 -46 L44 -26 V26 L8 46 L-64 34 Z', C.blueD, 'indigo', sw);
    s += `<path d="M-52 -22 L0 -32 V32 L-52 22 Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += `<path d="M-42 -10 H-10 M-42 0 H-10 M-42 10 H-22" stroke="${C.ink}" stroke-width="2.2" opacity=".5" stroke-linecap="round" fill="none"/>`;
    // 夹口纸齿
    s += sh(ns, 'M-64 -34 L-92 -26 L-64 -10 Z', C.paper, 'goldL', 3);
    s += sh(ns, 'M-64 34 L-92 26 L-64 10 Z', C.paper, 'goldL', 3);
    // 弹簧铆钉
    for (const [x, y] of [[-34, -20], [-34, 20], [18, -22], [18, 22]]) s += S.c(x, y, 4, C.gold, 2.2);
    s += `<path d="M-22 -4 q10 -8 20 0 M-22 6 q10 8 20 0" stroke="${C.ink}" stroke-width="2.4" opacity=".45" fill="none" stroke-linecap="round"/>`;
    return s;
  };
  f += `<g transform="translate(152 214)"><g class="dl-sway" style="--ox:0px;--oy:0px;--amp:4deg;--dur:3.8s">${oneClaw()}</g></g>`;
  f += `<g transform="translate(400 0) scale(-1 1)"><g transform="translate(152 214)"><g class="dl-sway" style="--ox:0px;--oy:0px;--amp:4deg;--dur:3.8s;animation-direction:alternate-reverse">${oneClaw()}</g></g></g>`;
  // 中央挂锁（蟹身）
  f += tube('M178 180 C178 132 222 132 222 180', C.wax, 7);
  f += shRect(ns, 160, 176, 80, 76, C.gold, 'goldL', 13, 4.2);
  f += `<circle cx="200" cy="204" r="10" fill="${C.ink}"/><path d="M200 210 L193 232 H207 Z" fill="${C.ink}"/>`;
  f += S.c(182, 188, 6, C.paper, 2.4) + S.c(218, 188, 6, C.paper, 2.4) + `<circle cx="180" cy="188" r="2.8" fill="${C.ink}"/><circle cx="216" cy="188" r="2.8" fill="${C.ink}"/>`;
  f += tape(200, 176, 26, 10, 0, 'rgba(240,196,120,.86)');
  // 底部红印（夹合落印）
  f += `<ellipse cx="200" cy="302" rx="104" ry="16" fill="none" stroke="${C.coral}" stroke-width="3" stroke-dasharray="8 8" stroke-linecap="round" opacity=".6"/>`;
  // 活页夹脊（底部）
  f += shRect(ns, 108, 270, 184, 24, C.paper, 'goldL', 9, 3.4);
  for (const x of [146, 200, 254]) {
    f += `<ellipse cx="${x}" cy="270" rx="10" ry="15" fill="none" stroke="${C.ink}" stroke-width="5"/><ellipse cx="${x}" cy="270" rx="10" ry="15" fill="none" stroke="${C.wax}" stroke-width="2.6"/>`;
  }
  // 钳口红印星
  f += xstar(96, 196, 9, C.coralL, 16) + xstar(304, 196, 9, C.coralL, -16);
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-12px">${f}</g>`;
  g += scratch(['M138 150 l28 34 -14 14 22 28']);
  g += confetti(205, [C.goldL, C.coralL, C.blueD, C.paper, C.wax], 200, 208, 150, 22);
  g += clearStamp(332, 330);
  return bossSvg(ns, 4, '铸锁双螯 · Java 并发 · 白昼手账', 205, g);
}

/* ============================== B5 层岩巨龟 ============================== */
function turtle() {
  const ns = 'turtle';
  let g = orbit(202, 204, 150, C.gold, .3, '5 10');
  // 飘散撕纸屑
  g += `<g class="dl-bob" style="--d:-.3s"><path d="M52 150 l16 -6 4 10 -14 6 Z" fill="${C.sand}" stroke="${C.ink}" stroke-width="2.4"/></g>`;
  g += `<g class="dl-bob" style="--d:-1.1s"><path d="M338 246 l14 -5 4 9 -13 6 Z" fill="${C.coralL}" stroke="${C.ink}" stroke-width="2.4"/></g>`;
  let f = '';
  // 腿（撕纸块）
  f += sh(ns, 'M128 252 L112 296 L154 300 L160 260 Z', C.kraft, 'kraft', sw);
  f += sh(ns, 'M244 260 L250 302 L292 296 L276 252 Z', C.kraft, 'kraft', sw);
  f += `<path d="M120 292 l0 8 M136 294 l0 8 M154 294 l0 6 M258 296 l0 8 M276 294 l0 8 M292 292 l0 8" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  // 头颈（朝左）
  f += sh(ns, 'M146 214 C124 208 108 194 96 190 C70 184 50 204 56 230 C62 254 92 260 116 252 C130 248 140 238 148 232 Z', C.sand, 'goldL', sw);
  f += S.c(82, 212, 6.4, C.paper, 2.6) + S.c(80, 212, 3.2, C.ink, 0);
  f += `<path d="M66 236 q10 6 20 2" stroke="${C.ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  f += `<path d="M88 190 l8 -12 6 14" fill="${C.goldL}" stroke="${C.ink}" stroke-width="2.8" stroke-linejoin="round"/>`;
  // 尾巴
  f += sh(ns, 'M304 244 L336 256 L304 264 Z', C.kraft, 'kraft', 3);
  // 背甲：撕纸层岩
  const dome = 'M116 252 C112 162 164 104 214 104 C268 104 312 160 308 252 Z';
  const bands = [
    ['#F3C7A2', 'coralL', 128, 156], [C.goldL, 'gold', 156, 188], [C.sand, 'goldL', 188, 220], [C.kraft, 'kraft', 220, 252]
  ];
  let shell = `<clipPath id="${ns}-dome"><path d="${dome}"/></clipPath><g clip-path="url(#${ns}-dome)">`;
  shell += `<path d="${dome}" fill="${C.sand}"/>`;
  const rr = rng(505);
  for (const [fill, key, y1, y2] of bands) {
    // 撕纸边缘：沿上沿做不规则锯齿
    let d = `M100 ${y1}`;
    for (let x = 100; x <= 320; x += 22) d += ` L${x + 11} ${(y1 + (rr() * 10 - 5)).toFixed(1)} L${x + 22} ${y1}`;
    d += ` V${y2} H100 Z`;
    shell += S.p(d, fill, 2.8) + hat(ns, key, d);
  }
  // 纸层撕裂处的阴影线
  for (const y of [144, 172, 204, 236]) shell += `<path d="M112 ${y} q30 -8 62 2 t70 -2 t72 4" fill="none" stroke="${C.ink}" stroke-width="2.2" opacity=".3" stroke-linecap="round"/>`;
  shell += `</g>`;
  f += shell;
  f += `<path d="${dome}" fill="none" stroke="${C.ink}" stroke-width="4.2" stroke-linejoin="round"/>`;
  // 等高线
  f += `<path d="M140 170 q30 -24 62 -26 M240 140 q22 10 36 30 M134 204 q40 26 80 0 q28 -18 56 2" fill="none" stroke="${C.ink}" stroke-width="2.2" opacity=".35" stroke-linecap="round"/>`;
  // 破盾裂纹
  f += `<path d="M262 120 l-10 22 12 10 -8 18 M170 118 l10 18 -8 10" stroke="${C.coral}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none" class="dl-crack"/>`;
  // 地质标本盒
  f += shRect(ns, 178, 122, 92, 62, C.paper, 'goldL', 7, 3.4);
  const samples = [[C.coralL, 'coral'], [C.blueL, 'blue'], [C.gold, 'goldL'], [C.mint, 'mint'], [C.charcoal, 'char'], [C.lilac, 'lilac']];
  for (let i = 0; i < 6; i++) {
    const cx = 194 + (i % 3) * 30, cy = 138 + Math.floor(i / 3) * 28;
    f += `<rect x="${cx - 13}" y="${cy - 11}" width="26" height="22" rx="3" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.2"/>`;
    f += `<path d="M${cx - 8} ${cy + 5} l5 -10 6 5 4 -7 5 12 Z" fill="${samples[i][0]}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>`;
  }
  f += tape(224, 122, 28, 10, 2, 'rgba(240,196,120,.86)');
  f += `<text x="166" y="176" font-family="'Ink Free','KaiTi',serif" font-size="11" fill="${C.ink}" opacity=".65" letter-spacing="2">STRATA</text>`;
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-24px">${f}</g>`;
  g += scratch(['M156 196 l28 34 -14 14 22 28']);
  g += confetti(206, [C.sand, C.kraft, C.goldL, C.coralL, C.paper], 202, 206, 150, 22);
  g += clearStamp(334, 328);
  return bossSvg(ns, 5, '层岩巨龟 · MySQL 索引 · 白昼手账', 206, g);
}

/* ============================== B6 万枝信使 ============================== */
function flower(x, y, r, petal, center = C.gold, rot = 0) {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 - Math.PI / 2;
    s += `<circle cx="${(Math.cos(a) * r * .62).toFixed(1)}" cy="${(Math.sin(a) * r * .62).toFixed(1)}" r="${(r * .5).toFixed(1)}" fill="${petal}" stroke="${C.ink}" stroke-width="2.4"/>`;
  }
  s += `<circle r="${(r * .4).toFixed(1)}" fill="${center}" stroke="${C.ink}" stroke-width="2.4"/></g>`;
  return s;
}
function messenger() {
  const ns = 'messenger';
  let g = orbit(200, 200, 148, C.mintD, .3, '5 10');
  g += aura(ns, 200, 196, 70, C.mintL);
  // 蒲公英星点
  g += bubbles([[64, 92, 4], [332, 86, 4], [352, 176, 3.4], [50, 250, 3.4], [352, 292, 4], [74, 330, 3.6]], C.cream, 2.2);
  g += xstar(44, 142, 9, C.goldL, 14) + xstar(356, 120, 8, C.goldL, -12) + xstar(346, 240, 7, C.coralL, 8);
  let f = '';
  const wingSet = () => {
    let w = '';
    // 上翼：压花叶脉
    const up = 'M188 196 C140 118 76 82 46 96 C42 134 84 180 152 208 Z';
    w += sh(ns, up, C.mintL, 'mint', sw);
    w += `<path d="M180 190 L62 102 M166 182 L72 138 M152 174 L110 124 M142 168 L74 164 M130 160 L96 128" stroke="${C.mintD}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    w += flower(108, 136, 17, C.coralL, C.gold, -12) + flower(74, 116, 11, C.goldL, C.coral, 20) + flower(148, 168, 11, C.lilac, C.goldL, 8);
    w += `<path d="M70 140 q12 10 26 6 q-8 -12 -26 -6Z" fill="${C.mint}" stroke="${C.ink}" stroke-width="2.2"/>`;
    // 下翼
    const dn = 'M186 212 C144 262 100 302 56 300 C46 266 86 224 148 204 Z';
    w += sh(ns, dn, C.mint, 'mintL', sw);
    w += `<path d="M180 210 L64 296 M164 218 L82 268 M150 226 L110 256 M140 232 L70 282" stroke="${C.paper}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`;
    w += flower(92, 284, 14, C.goldL, C.coral, 10) + flower(136, 246, 10, C.peach, C.gold, -8);
    return w;
  };
  f += `<g class="dl-sway" style="--ox:196px;--oy:204px;--amp:3deg;--dur:4.2s">${wingSet()}</g>`;
  f += `<g transform="translate(400 0) scale(-1 1)"><g class="dl-sway" style="--ox:196px;--oy:204px;--amp:3deg;--dur:4.2s;animation-direction:alternate-reverse">${wingSet()}</g></g>`;
  // 种子荚身体
  f += sh(ns, 'M200 162 C226 184 232 234 212 270 C208 278 192 278 188 270 C168 234 174 184 200 162 Z', C.cream, 'goldL', sw);
  f += `<path d="M184 196 L200 220 L216 196 M200 220 V262" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
  // 珊瑚红信使绶带
  f += tube('M170 222 C192 234 216 220 236 206', C.coral, 7);
  f += sh(ns, 'M236 206 L264 190 L256 212 Z', C.coralL, 'coral', 2.8) + sh(ns, 'M236 206 L258 226 L236 226 Z', C.coral, 'coral', 2.8);
  f += S.c(236, 206, 7, C.gold, 2.6);
  // 头：花心小脸 + 叶帽
  f += sh(ns, 'M172 138 C186 120 214 120 228 138 C216 152 184 152 172 138 Z', C.mintD, 'mint', 3.2) + tape(200, 128, 26, 10, -6, 'rgba(240,196,120,.86)');
  f += S.c(200, 158, 23, C.cream, sw);
  f += S.c(191, 156, 4.6, C.ink, 0) + S.c(209, 156, 4.6, C.ink, 0) + `<path d="M193 167 q7 6 14 0" stroke="${C.ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  f += `<circle cx="180" cy="166" r="4.6" fill="${C.coralL}" opacity=".65"/><circle cx="220" cy="166" r="4.6" fill="${C.coralL}" opacity=".65"/>`;
  // 散落种子（小星）
  f += star(300, 126, 7, C.cream, 18) + star(118, 308, 6, C.cream, -14);
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-18px">${f}</g>`;
  g += scratch(['M126 138 l28 34 -14 14 22 28']);
  g += confetti(207, [C.mintL, C.mint, C.coralL, C.goldL, C.lilac, C.paper], 200, 200, 150, 24);
  g += clearStamp(334, 330);
  return bossSvg(ns, 6, '万枝信使 · Spring 事件 · 白昼手账', 207, g);
}

/* ============================== B7 暮色列车 ============================== */
function train() {
  const ns = 'train';
  let g = orbit(200, 196, 150, C.plum, .28, '5 10');
  // 暮色淡藕紫晚霞
  g += `<ellipse cx="200" cy="196" rx="132" ry="110" fill="${C.lilac}" opacity=".2" filter="url(#${ns}-soft)"/>`;
  // 飞鸟
  g += `<path d="M78 92 q8 -8 14 0 q6 -8 14 0 M292 74 q7 -7 12 0 q5 -7 12 0 M330 102 q5 -5 9 0 q5 -5 9 0" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`;
  g += xstar(64, 62, 8, C.goldL, 12) + xstar(352, 148, 7, C.goldL, -10);
  let f = '';
  // 弯轨
  f += `<path d="M24 316 C130 292 270 292 376 316" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
  f += `<path d="M34 326 C140 304 260 304 366 326" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" opacity=".75"/>`;
  for (let i = 0; i < 13; i++) {
    const x = 44 + i * 26, y = 314 - Math.sin((i / 12) * Math.PI) * 6;
    f += `<path d="M${x} ${y - 3} l6 12" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
  }
  // 纸页折痕（竖向压痕 + 翻页阴影）
  f += `<path d="M252 46 V300" stroke="${C.ink}" stroke-width="2.4" stroke-dasharray="4 8" opacity=".35" fill="none"/>`;
  f += `<path d="M252 56 L290 66 V292 L252 300 Z" fill="${C.paper2}" opacity=".5"/>`;
  // 烟囱与烟团
  f += shRect(ns, 122, 114, 24, 42, C.plum, 'lilac', 5, 3.6) + shRect(ns, 112, 104, 44, 16, C.gold, 'goldL', 6, 3.4);
  f += `<g class="dl-bob" style="--d:-.2s">${S.e(104, 86, 16, 11, C.paper, 2.8)}</g>`;
  f += `<g class="dl-bob" style="--d:-1.1s">${S.e(78, 62, 20, 13, C.paper2, 2.8)}</g>`;
  f += `<g class="dl-bob" style="--d:-2s">${S.e(46, 40, 14, 9, C.paper, 2.4)}</g>`;
  // 锅炉（蒸汽机车前部朝左）
  f += shRect(ns, 104, 158, 128, 62, C.plum, 'lilac', 28, 4);
  f += S.c(114, 189, 30, C.gold, 4.2) + hat(ns, 'goldL', 'M114 159 A30 30 0 1 1 113.9 159 Z') + S.c(114, 189, 15, C.cream, 3) + S.c(114, 189, 5.4, C.ink, 0);
  f += `<path d="M148 172 H218 M148 206 H218" stroke="${C.cream}" stroke-width="2.6" stroke-dasharray="4 6" fill="none" stroke-linecap="round" opacity=".7"/>`;
  f += tape(190, 168, 28, 11, -8, 'rgba(240,196,120,.86)');
  // 驾驶室
  f += shRect(ns, 224, 134, 66, 88, C.cream, 'goldL', 9, 4);
  f += shRect(ns, 216, 124, 82, 15, C.plum, 'lilac', 7, 3.4);
  f += shRect(ns, 238, 148, 38, 34, C.blueL, 'blue', 5, 3) + `<path d="M257 148 V182 M238 165 H276" stroke="${C.ink}" stroke-width="2.4" opacity=".55" fill="none"/>`;
  f += `<circle cx="264" cy="196" r="4" fill="${C.coral}"/>`;
  // 车厢
  f += shRect(ns, 292, 156, 68, 68, C.peach, 'coralL', 9, 4);
  f += shRect(ns, 302, 168, 20, 22, C.cream, '', 4, 2.8);
  f += `<g class="dl-core" style="--ox:338px;--oy:179px">` + shRect(ns, 328, 168, 20, 22, C.coralL, 'coral', 4, 2.8) + `<path d="M332 190 V168" stroke="${C.coral}" stroke-width="3" opacity=".0"/></g>`;
  f += `<path d="M292 204 H360" stroke="${C.ink}" stroke-width="2.4" opacity=".4" stroke-dasharray="4 5" fill="none" stroke-linecap="round"/>`;
  // 黄铜纽扣车轮
  const wheel = (x, y, r) => S.c(x, y, r, C.gold, 4) + hat(ns, 'goldL', `M${x} ${y - r} A${r} ${r} 0 1 1 ${x - .1} ${y - r} Z`) + S.c(x, y, r * .32, C.cream, 2.4);
  for (const [x, r] of [[134, 17], [178, 17], [218, 17], [312, 15], [344, 15]]) f += wheel(x, 252, r);
  f += tube('M134 252 H218', C.gold, 4.4) + tube('M312 252 H344', C.gold, 4.4);
  f += shRect(ns, 110, 228, 252, 10, C.kraft, 'kraft', 4, 3);
  g += `<g class="dl-fig dl-float dl-lunge" style="--lx:-26px">${f}</g>`;
  g += scratch(['M154 142 l28 34 -14 14 22 28']);
  g += confetti(208, [C.lilac, C.plum, C.coralL, C.goldL, C.paper, C.peach], 200, 204, 150, 24);
  g += clearStamp(332, 336);
  return bossSvg(ns, 7, '暮色列车 · Redis 缓存 · 白昼手账', 208, g);
}

export const bosses = [
  { idx: 0, file: 'boss-01-furnace-dragon.svg', svg: dragon() },
  { idx: 1, file: 'boss-02-abyss-warden.svg', svg: warden() },
  { idx: 2, file: 'boss-03-void-compiler.svg', svg: compiler() },
  { idx: 3, file: 'boss-04-stopped-clockwhale.svg', svg: clockwhale() },
  { idx: 4, file: 'boss-05-forge-claw.svg', svg: claw() },
  { idx: 5, file: 'boss-06-strata-turtle.svg', svg: turtle() },
  { idx: 6, file: 'boss-07-branch-messenger.svg', svg: messenger() },
  { idx: 7, file: 'boss-08-dusk-train.svg', svg: train() }
];
