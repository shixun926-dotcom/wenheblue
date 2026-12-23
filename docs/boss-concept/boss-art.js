/* ============================================================================
 * 星海拾忆 · 首领美术生成器（BOSS ATLAS）
 * 400 × 400 视口 · 透明底 · 纯内联 SVG · 零位图、零外部依赖
 * 与 docs/card-concept-b 的「搪瓷 + 黄铜嵌线 + 星盘 + 能量核心」同一视觉语法
 * 暴露：window.StarBossArt = { bosses, render(i) }
 * ========================================================================== */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var rad = function (d) { return d * Math.PI / 180; };
  var n = function (v) { return Math.round(v * 10) / 10; };
  function polar(cx, cy, r, deg) {
    return [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  }
  function spark(cx, cy, r, fill, attr) {
    return '<path d="M' + n(cx) + ' ' + n(cy - r) + ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx + r) + ' ' + n(cy) +
      ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx) + ' ' + n(cy + r) + ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx - r) + ' ' + n(cy) +
      ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx) + ' ' + n(cy - r) + ' Z" fill="' + fill + '" ' + (attr || '') + '/>';
  }
  function lcg(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  /* 放射光刺：围绕 (0,0) 的 count 根尖刺 */
  function rays(count, l1, l2, w1, w2, c1, c2) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var L = i % 2 ? l1 : l2, w = i % 2 ? w1 : w2;
      out += '<polygon transform="rotate(' + n(i * 360 / count) + ')" points="' + (-w) + ',0 0,' + (-L) + ' ' + w + ',0 0,0" fill="' + (i % 2 ? c1 : c2) + '"/>';
    }
    return out;
  }

  /* 通用星盘底座：每个首领背后的观测环 */
  function halo(a, b) {
    var ticks = '';
    for (var k = 0; k < 60; k++) {
      var lng = k % 5 === 0;
      var p1 = polar(200, 200, lng ? 187 : 183, k * 6);
      var p2 = polar(200, 200, lng ? 171 : 179, k * 6);
      ticks += '<line x1="' + n(p1[0]) + '" y1="' + n(p1[1]) + '" x2="' + n(p2[0]) + '" y2="' + n(p2[1]) +
        '" stroke="' + a + '" stroke-width="' + (lng ? 1.6 : 1) + '" opacity="' + (lng ? 0.62 : 0.32) + '"/>';
    }
    var stars = '';
    [45, 135, 225, 315].forEach(function (d) {
      var p = polar(200, 200, 152, d);
      stars += spark(p[0], p[1], 4.6, a, 'opacity=".85"');
    });
    return '<g class="halo" aria-hidden="true">' +
      '<circle cx="200" cy="200" r="189" fill="none" stroke="' + a + '" stroke-width="1" opacity=".2"/>' +
      '<circle cx="200" cy="200" r="181" fill="none" stroke="' + b + '" stroke-width="1.2" opacity=".3" stroke-dasharray="2 7"/>' +
      '<circle cx="200" cy="200" r="163" fill="none" stroke="' + a + '" stroke-width="1" opacity=".13"/>' +
      ticks + stars +
      '<g class="halo-spin"><circle cx="200" cy="200" r="173" fill="none" stroke="' + a + '" stroke-width="1.8" stroke-dasharray="52 320" opacity=".55" stroke-linecap="round"/>' +
      '<circle cx="200" cy="200" r="173" fill="none" stroke="' + b + '" stroke-width="1.8" stroke-dasharray="22 560" stroke-dashoffset="150" opacity=".7" stroke-linecap="round"/></g>' +
      '<g class="halo-spin rev"><circle cx="200" cy="200" r="151" fill="none" stroke="' + b + '" stroke-width="1.2" stroke-dasharray="8 18" opacity=".34"/></g>' +
      '</g>';
  }

  /* ==========================================================================
   * 01 熔核巨龙 · 递归之翼
   * ======================================================================== */
  function dragon() {
    var defs = '<defs>' +
      '<linearGradient id="d-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a52"/><stop offset=".5" stop-color="#2a2030"/><stop offset="1" stop-color="#120d18"/></linearGradient>' +
      '<linearGradient id="d-body" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#3d2e46"/><stop offset=".45" stop-color="#231929"/><stop offset="1" stop-color="#0f0a15"/></linearGradient>' +
      '<linearGradient id="d-armor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4458"/><stop offset=".55" stop-color="#33253a"/><stop offset="1" stop-color="#1a1222"/></linearGradient>' +
      '<linearGradient id="d-blade" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#33263c"/><stop offset=".55" stop-color="#6e4c55"/><stop offset="1" stop-color="#ffb15c"/></linearGradient>' +
      '<linearGradient id="d-horn" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2a2030"/><stop offset=".65" stop-color="#8a6a62"/><stop offset="1" stop-color="#ffe9c4"/></linearGradient>' +
      '<linearGradient id="d-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c8"/><stop offset=".5" stop-color="#e4b96e"/><stop offset="1" stop-color="#8a5a22"/></linearGradient>' +
      '<radialGradient id="d-core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffdf2"/><stop offset=".35" stop-color="#ffe9a8"/><stop offset=".7" stop-color="#ff9a3c"/><stop offset="1" stop-color="#a83a12"/></radialGradient>' +
      '<radialGradient id="d-aura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb056" stop-opacity=".75"/><stop offset=".55" stop-color="#ff7a2f" stop-opacity=".26"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="d-beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6d8"/><stop offset=".28" stop-color="#ffc266"/><stop offset=".7" stop-color="#ff7a2f"/><stop offset="1" stop-color="#ff4d1a" stop-opacity="0"/></linearGradient>' +
      '<filter id="d-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="d-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>' +
      '</defs>';

    /* ---- 多层机械翼刃：3 层上翼 + 2 层下翼，每层 3–4 片 ---- */
    function blade(cx, cy, ang, len, w, tier, i, open, dd, ld) {
      return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + ang + ')">' +
        '<g class="blade" style="--i:' + i + ';--tier:' + tier + ';--open:' + open + 'deg;--len:' + len + ';--dd:' + dd + 's;--ld:' + ld + 's">' +
        '<path d="M0 2 L' + n(-w * 0.58) + ' ' + n(-len * 0.22) + ' L' + n(-w * 0.2) + ' ' + n(-len * 0.86) + ' L0 ' + n(-len) + ' L' + n(w * 0.34) + ' ' + n(-len * 0.8) + ' L' + n(w * 0.52) + ' ' + n(-len * 0.2) + ' Z" fill="url(#d-blade)" stroke="#140e19" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M0 ' + n(-len * 0.06) + ' L' + n(-w * 0.24) + ' ' + n(-len * 0.27) + ' L0 ' + n(-len * 0.88) + ' L' + n(w * 0.18) + ' ' + n(-len * 0.24) + ' Z" fill="#ffb15c" opacity=".3" class="blade__glow"/>' +
        '<path d="M0 -6 L0 ' + n(-len * 0.88) + '" stroke="url(#d-brass)" stroke-width="1.6" opacity=".75"/>' +
        '<path d="M0 ' + n(-len) + ' L' + n(w * 0.34) + ' ' + n(-len * 0.8) + ' L' + n(w * 0.5) + ' ' + n(-len * 0.24) + '" fill="none" stroke="#ffe9c4" stroke-width="1.5" opacity=".55"/>' +
        '<path class="blade__light" d="M0 ' + n(-len * 0.07) + ' L' + n(-w * 0.24) + ' ' + n(-len * 0.27) + ' L0 ' + n(-len * 0.9) + ' L' + n(w * 0.18) + ' ' + n(-len * 0.24) + ' Z" fill="#ffe2b0"/>' +
        '<circle cx="0" cy="-10" r="3.2" fill="url(#d-brass)"/>' +
        '</g></g>';
    }
    var tiers = [
      { piv: [272, 240], tier: 3, len: 106, w: 38, angs: [126, 141, 156, 170], open: -2 },
      { piv: [278, 248], tier: 4, len: 82, w: 34, angs: [132, 149, 166], open: 3 },
      { piv: [256, 202], tier: 0, len: 156, w: 48, angs: [16, 31, 46], open: -3 },
      { piv: [254, 209], tier: 1, len: 134, w: 44, angs: [59, 73, 87], open: 2 },
      { piv: [252, 216], tier: 2, len: 110, w: 40, angs: [96, 110, 124], open: 6 }
    ];
    var blades = '', bi = 0;
    tiers.forEach(function (t) {
      t.angs.forEach(function (a) {
        blades += blade(t.piv[0], t.piv[1], a, t.len, t.w, t.tier, bi, t.open,
          n((4 - t.tier) * 0.085 + (bi % 3) * 0.03), n(0.12 + t.tier * 0.07));
        bi++;
      });
    });

    var torso = 'M188 202 C212 164 270 160 306 194 C334 220 330 260 300 282 C272 302 226 300 200 274 C184 256 178 226 188 202 Z';

    /* ---- 胸炉 ---- */
    var bolts = '';
    for (var k = 0; k < 8; k++) {
      var bp = polar(0, 0, 45, k * 45 + 22.5);
      bolts += '<circle cx="' + n(bp[0]) + '" cy="' + n(bp[1]) + '" r="2.4" fill="url(#d-brass)" stroke="#2a1408" stroke-width=".8"/>';
    }
    var rotor = '';
    for (var r = 0; r < 5; r++) {
      rotor += '<path transform="rotate(' + r * 72 + ')" d="M0 -3 C9 -8 16 -15 13 -25 C7 -20 2 -12 0 -3 Z" fill="#ffe2a8" opacity=".62"/>';
    }
    var core =
      '<g class="core-wrap" transform="translate(224 236)">' +
      '<circle class="core-aura" r="58" fill="url(#d-aura)"/>' +
      '<g class="cracks" fill="none" stroke="#ffb15c" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      '<path class="crack" d="M-19 -31 L-27 -40 L-24 -47 L-38 -56"/>' +
      '<path class="crack" d="M21 -31 L28 -39 L36 -38 L44 -50"/>' +
      '<path class="crack" d="M34 14 L44 16 L48 24 L58 22"/>' +
      '<path class="crack" d="M22 31 L29 40 L36 38 L42 50"/>' +
      '<path class="crack" d="M-18 32 L-24 42 L-32 42 L-36 52"/>' +
      '<path class="crack" d="M-35 8 L-44 4 L-50 -4 L-60 -2"/>' +
      '</g>' +
      '<g class="core">' +
      '<circle r="39" fill="#1d1422" stroke="#4d3949" stroke-width="5"/>' +
      bolts +
      '<g filter="url(#d-glow)"><circle class="core-disc" r="30" fill="url(#d-core)"/></g>' +
      '<g class="core-rotor">' + rotor + '</g>' +
      '<circle class="core-white" r="11" fill="#fffdf0"/>' +
      '<circle r="30" fill="none" stroke="#ffe9c4" stroke-width="1.3" opacity=".6"/>' +
      '</g></g>';

    var embers = '';
    [[-18, 12], [8, -4], [22, 18], [-2, 26], [14, -18], [-26, -2], [2, 8], [30, 2]].forEach(function (e, i) {
      embers += '<circle class="ember" cx="224" cy="236" r="' + (i % 3 === 0 ? 2.4 : 1.7) + '" fill="' + (i % 2 ? '#ffd27a' : '#ff9a3c') +
        '" style="--i:' + i + ';--ex:' + e[0] + 'px;--ey:' + e[1] + 'px"/>';
    });

    var body =
      '<g class="wing-arms">' +
      '<path d="M236 214 L262 184 L288 172 L280 198 L256 224 Z" fill="#1a1222" stroke="#3c2c46" stroke-width="2"/>' +
      '<path d="M260 222 L286 236 L300 250 L282 252 L254 242 Z" fill="#1a1222" stroke="#3c2c46" stroke-width="2"/>' +
      '</g>' + blades +
      '<g class="tail">' +
      '<path d="M296 236 C334 246 366 274 374 308 C380 334 366 354 344 360 C360 342 360 318 348 298 C334 276 314 264 288 260 Z" fill="url(#d-body)" stroke="#0f0a15" stroke-width="2.2"/>' +
      '<path d="M358 296 L380 288 L372 310 Z" fill="url(#d-steel)" stroke="#ffb15c" stroke-width="1.2"/>' +
      '<path d="M370 326 L390 328 L374 346 Z" fill="url(#d-steel)" stroke="#ffb15c" stroke-width="1.2"/>' +
      '<path d="M344 352 L362 366 L336 364 Z" fill="url(#d-horn)"/>' +
      '</g>' +
      '<g class="leg leg--hind">' +
      '<path d="M284 270 C304 280 320 298 322 320 L316 342 L338 346 L344 318 C344 292 326 270 304 258 Z" fill="url(#d-steel)" stroke="#0f0a15" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M318 342 L302 356 L292 346 L306 336 Z" fill="url(#d-horn)"/>' +
      '<path d="M326 344 L324 362 L312 352 Z" fill="url(#d-horn)"/>' +
      '<path d="M296 276 C308 286 318 300 322 314" fill="none" stroke="#ffb15c" stroke-width="1.4" opacity=".45"/>' +
      '</g>' +
      '<g class="leg leg--front">' +
      '<path d="M204 260 C196 286 188 306 178 330 L164 348 L190 352 L200 334 C212 312 222 290 226 270 Z" fill="url(#d-steel)" stroke="#0f0a15" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M180 334 L172 354 L160 342 Z" fill="url(#d-horn)"/>' +
      '<path d="M188 344 L180 360 L170 350 Z" fill="url(#d-horn)"/>' +
      '<path d="M218 286 L198 330" fill="none" stroke="#ffb15c" stroke-width="1.4" opacity=".45"/>' +
      '</g>' +
      '<path d="' + torso + '" fill="url(#d-body)" stroke="#0f0a15" stroke-width="2.4"/>' +
      '<path d="M196 202 C218 172 268 166 300 196" fill="none" stroke="#ffb15c" stroke-width="1.8" opacity=".5"/>' +
      '<path d="M214 282 C244 298 274 294 296 280" fill="none" stroke="#ffe9c4" stroke-width="1.3" opacity=".28"/>' +
      '<g class="plate" style="--tx:-22px;--ty:96px;--rot:-34deg;--d:.02s">' +
      '<path d="M206 270 C224 290 256 298 288 288 L294 298 C256 310 218 302 196 278 Z" fill="url(#d-armor)" stroke="#0f0a15" stroke-width="2"/>' +
      '<path d="M210 274 C228 291 256 297 284 290" fill="none" stroke="url(#d-brass)" stroke-width="1.6" opacity=".8"/>' +
      '</g>' +
      '<g class="plate" style="--tx:18px;--ty:104px;--rot:46deg;--d:.1s">' +
      '<path d="M238 290 C258 300 280 300 300 292 L304 302 C280 312 256 310 236 300 Z" fill="url(#d-armor)" stroke="#0f0a15" stroke-width="2"/>' +
      '<path d="M242 294 C260 302 280 302 296 296" fill="none" stroke="url(#d-brass)" stroke-width="1.4" opacity=".75"/>' +
      '</g>' +
      '<path d="M194 198 C170 186 146 164 124 150 L108 188 C136 202 160 226 194 244 Z" fill="url(#d-body)" stroke="#0f0a15" stroke-width="2.2"/>' +
      '<g class="plate" style="--tx:-44px;--ty:74px;--rot:-58deg;--d:.14s">' +
      '<path d="M166 186 L190 168 L202 184 L180 212 Z" fill="url(#d-steel)" stroke="#0f0a15" stroke-width="2"/>' +
      '<path d="M170 188 L190 173 L198 185" fill="none" stroke="#ffb15c" stroke-width="1.5" opacity=".7"/>' +
      '</g>' +
      '<g class="plate" style="--tx:-52px;--ty:62px;--rot:-48deg;--d:.2s">' +
      '<path d="M142 154 L164 146 L170 164 L150 182 Z" fill="url(#d-steel)" stroke="#0f0a15" stroke-width="2"/>' +
      '<path d="M146 157 L163 151" fill="none" stroke="#ffb15c" stroke-width="1.4" opacity=".65"/>' +
      '</g>' +
      '<g class="plate" style="--tx:64px;--ty:78px;--rot:72deg;--d:.06s">' +
      '<path d="M238 186 C260 176 288 182 300 198 L292 226 C272 216 250 214 230 218 C224 204 226 192 238 186 Z" fill="url(#d-armor)" stroke="#0f0a15" stroke-width="2.2"/>' +
      '<path d="M240 190 C260 182 284 186 296 199" fill="none" stroke="url(#d-brass)" stroke-width="1.8" opacity=".9"/>' +
      '<path d="M248 199 H268 V212 H256 V203 H262 V207" fill="none" stroke="#ffb15c" stroke-width="1.5" class="glyph"/>' +
      '<circle cx="281" cy="208" r="2.2" fill="url(#d-brass)"/><circle cx="236" cy="204" r="2" fill="url(#d-brass)"/>' +
      '</g>' +
      '<g class="plate" style="--tx:58px;--ty:36px;--rot:28deg;--d:.16s">' +
      '<path d="M264 248 C286 240 310 244 324 256 L314 276 C298 264 278 260 260 264 Z" fill="url(#d-steel)" stroke="#0f0a15" stroke-width="2"/>' +
      '<path d="M268 252 C286 246 306 249 318 258" fill="none" stroke="url(#d-brass)" stroke-width="1.4" opacity=".75"/>' +
      '</g>' +
      '<g class="plate" style="--tx:46px;--ty:92px;--rot:52deg;--d:.12s">' +
      '<path d="M282 240 C304 238 324 248 332 264 L318 284 C306 268 288 258 268 258 Z" fill="url(#d-steel)" stroke="#0f0a15" stroke-width="2"/>' +
      '<path d="M284 246 C302 246 316 254 324 266" fill="none" stroke="url(#d-brass)" stroke-width="1.4" opacity=".7"/>' +
      '</g>' + core +
      '<g class="head">' +
      '<path d="M138 136 C154 116 176 102 202 92 C182 112 168 132 160 162 Z" fill="url(#d-horn)" stroke="#120d17" stroke-width="2"/>' +
      '<path d="M152 146 C172 134 196 126 220 124 C198 138 178 154 166 182 Z" fill="url(#d-horn)" opacity=".9" stroke="#120d17" stroke-width="2"/>' +
      '<path d="M118 144 C124 126 136 112 152 104 C144 120 138 134 138 148 Z" fill="url(#d-horn)" stroke="#120d17" stroke-width="1.6"/>' +
      '<path d="M150 138 C130 126 104 128 82 140 L46 158 C36 162 36 170 46 173 L92 178 L112 188 L154 186 L166 156 Z" fill="url(#d-body)" stroke="#0f0a15" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M52 160 L84 145 C102 137 122 135 144 141" fill="none" stroke="#ffe9c4" stroke-width="1.6" opacity=".5"/>' +
      '<path d="M114 146 C122 143 130 146 134 154 C128 160 118 160 112 154 Z" fill="url(#d-armor)" stroke="#0f0a15" stroke-width="1.6"/>' +
      '<path d="M150 172 L176 168 L160 190 Z" fill="url(#d-steel)" stroke="#0f0a15" stroke-width="1.8"/>' +
      '<circle cx="104" cy="153" r="11" fill="#ffb15c" opacity=".35" filter="url(#d-blur)"/>' +
      '<path d="M90 153 C96 146 107 144 117 148 C108 156 98 158 90 153 Z" fill="#ffd27a" stroke="#7a2c0c" stroke-width="1.2"/>' +
      '<ellipse cx="104" cy="151" rx="1.9" ry="4.6" fill="#3a1204" transform="rotate(-24 104 151)"/>' +
      '<path d="M56 164 q4 -3 8 0" fill="none" stroke="#120d17" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M58 174 L62 185 L67 175 Z" fill="#ffe9c4"/><path d="M72 176 L76 186 L81 177 Z" fill="#ffe9c4"/><path d="M86 178 L90 187 L95 180 Z" fill="#ffe9c4"/>' +
      '<g class="jaw">' +
      '<path d="M96 182 L142 186 L132 204 C112 209 94 201 86 190 Z" fill="url(#d-steel)" stroke="#0f0a15" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M96 190 C108 196 120 197 130 195" fill="none" stroke="url(#d-brass)" stroke-width="1.4" opacity=".75"/>' +
      '<path d="M92 184 L96 176 L101 186 Z" fill="#ffe9c4"/>' +
      '</g>' +
      '</g>' + embers +
      '<g class="beam-wrap">' +
      '<g class="muzzle"><circle cx="54" cy="165" r="9" fill="#fff3cf" filter="url(#d-glow)"/>' +
      '<path d="M54 143 L58 158 L74 162 L58 167 L54 188 L50 167 L34 162 L50 158 Z" fill="#ffe2a8"/></g>' +
      '<g class="beam"><polygon points="56,157 4,132 4,198 56,177" fill="url(#d-beam)" opacity=".9" filter="url(#d-glow)"/>' +
      '<polygon points="56,161 10,150 10,182 56,172" fill="#fff1cd"/><polygon points="56,165 4,160 4,170 56,169" fill="#fffdf4"/></g>' +
      '</g>';
    var burst = '<g class="burst" transform="translate(224 236)">' +
      '<circle class="burst-core" r="24" fill="#fff8e6"/>' +
      '<g class="burst-rays">' + rays(14, 92, 132, 7, 10, '#ffd27a', '#ff9a3c') + '</g>' +
      '<circle class="burst-ring" r="42" fill="none" stroke="#ffe9c4" stroke-width="3" opacity=".8"/>' +
      '</g>';

    return '<svg class="boss-svg b-0" viewBox="0 0 400 400" xmlns="' + NS + '" role="img" aria-label="熔核巨龙 · 递归之翼">' +
      defs + halo('#ffb15c', '#ffe9c4') +
      '<g class="figure"><g class="actor">' + body + '</g>' + burst + '</g></svg>';
  }

  /* ==========================================================================
   * 02 深渊守卫 · 潮汐档案馆
   * ======================================================================== */
  function warden() {
    var domePath = 'M200 44 C246 44 286 82 298 142 C302 164 302 182 298 196 C270 204 236 208 200 208 C164 208 130 204 102 196 C98 182 98 164 102 142 C114 82 154 44 200 44 Z';
    var defs = '<defs>' +
      '<linearGradient id="w-fiber" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="170"><stop offset="0" stop-color="#e8fdff"/><stop offset=".35" stop-color="#7fe6ff"/><stop offset=".8" stop-color="#3584ff"/><stop offset="1" stop-color="#1f4fd0"/></linearGradient>' +
      '<linearGradient id="w-silver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f9ff"/><stop offset=".45" stop-color="#b9c9e2"/><stop offset="1" stop-color="#5a719b"/></linearGradient>' +
      '<linearGradient id="w-dome" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#bff2ff" stop-opacity=".34"/><stop offset=".45" stop-color="#4aa8ff" stop-opacity=".2"/><stop offset="1" stop-color="#123a8a" stop-opacity=".36"/></linearGradient>' +
      '<linearGradient id="w-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0fdff" stop-opacity=".88"/><stop offset="1" stop-color="#4aa8ff" stop-opacity=".42"/></linearGradient>' +
      '<radialGradient id="w-core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#b8fff4"/><stop offset=".8" stop-color="#3fd8ff"/><stop offset="1" stop-color="#1f6fff" stop-opacity=".3"/></radialGradient>' +
      '<linearGradient id="w-beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#9ffcf0"/><stop offset=".7" stop-color="#3fd0ff"/><stop offset="1" stop-color="#2f7fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="w-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c8"/><stop offset=".5" stop-color="#e4b96e"/><stop offset="1" stop-color="#8a5a22"/></linearGradient>' +
      '<filter id="w-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="w-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.2"/></filter>' +
      '<clipPath id="w-domeclip"><path d="' + domePath + '"/></clipPath>' +
      '</defs>';

    /* ---- 光纤触须 ---- */
    var tentacles = [
      { x: 118, len: 150, amp: 8, aim: 52 },
      { x: 150, len: 164, amp: -6, aim: 48 },
      { x: 184, len: 142, amp: 7, aim: 44 },
      { x: 216, len: 158, amp: -8, aim: 44 },
      { x: 250, len: 146, amp: 7, aim: 48 },
      { x: 282, len: 154, amp: -6, aim: 54 }
    ];
    var tentMarkup = '', beams = '';
    tentacles.forEach(function (t, k) {
      var L = t.len, a = t.amp;
      var d = 'M0 0 C' + (-a) + ' ' + n(L * 0.2) + ' ' + a + ' ' + n(L * 0.36) + ' ' + n(a * 0.4) + ' ' + n(L * 0.52) +
        ' C' + n(-a * 0.5) + ' ' + n(L * 0.68) + ' ' + n(a * 0.5) + ' ' + n(L * 0.84) + ' 0 ' + L;
      tentMarkup += '<g transform="translate(' + t.x + ' 218)">' +
        '<g class="tentacle" style="--i:' + k + ';--gather:' + n((t.x - 200) * 0.2) + 'deg;--aim:' + t.aim + 'deg">' +
        '<g class="tentacle__flex">' +
        '<path d="' + d + '" fill="none" stroke="url(#w-fiber)" stroke-width="8" opacity=".3" filter="url(#w-blur)"/>' +
        '<path d="' + d + '" fill="none" stroke="url(#w-fiber)" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path class="packet" d="' + d + '" fill="none" stroke="#eaffff" stroke-width="2.2" stroke-linecap="round" style="--i:' + k + '"/>' +
        '<circle class="tentacle__tip" cx="0" cy="' + L + '" r="4.2" fill="#d9fff7" filter="url(#w-glow)"/>' +
        '</g></g></g>';
      /* 攻击时触须伸直并偏向玩家（左）：计算末端点 */
      var Lp = L * 0.72, bx = t.x - Lp * Math.sin(rad(t.aim)), by = 218 + Lp * Math.cos(rad(t.aim));
      beams += '<g class="beam" style="--i:' + k + '">' +
        '<rect x="5" y="' + n(by - 1.3) + '" width="' + n(bx - 5) + '" height="2.6" rx="1.3" fill="url(#w-beam)"/>' +
        '<rect x="5" y="' + n(by - 4) + '" width="' + n(bx - 5) + '" height="8" rx="4" fill="url(#w-beam)" opacity=".35" filter="url(#w-blur)"/>' +
        '<circle cx="' + n(bx) + '" cy="' + n(by) + '" r="6.5" fill="#eaffff" filter="url(#w-glow)"/>' +
        '<circle cx="' + n(bx) + '" cy="' + n(by) + '" r="2.6" fill="#ffffff"/>' +
        '</g>';
    });

    /* ---- 数环 ---- */
    function dataRing(cls, r, tilt, dash, color, nodes) {
      var inner = '<circle r="' + r + '" fill="none" stroke="' + color + '" stroke-width="2.2" opacity=".8" stroke-dasharray="' + dash + '"/>' +
        '<circle r="' + (r - 9) + '" fill="none" stroke="' + color + '" stroke-width="1.2" opacity=".4" stroke-dasharray="2 6"/>';
      nodes.forEach(function (deg, i) {
        var p = polar(0, 0, r, deg);
        inner += '<circle cx="' + n(p[0]) + '" cy="' + n(p[1]) + '" r="' + (i % 2 ? 3.2 : 4.2) + '" fill="' + (i % 2 ? '#ffe9b0' : '#eaffff') + '"/>';
      });
      return '<g transform="translate(200 134) rotate(' + tilt + ') scale(1 .4)"><g class="arch-ring ' + cls + '">' + inner + '</g></g>';
    }
    var rings = dataRing('spin-a', 70, 16, '34 10 4 10 22 12', '#bfeaff', [20, 140, 255]) +
      dataRing('spin-b', 50, -12, '18 8 3 8 12 9', '#ffe9b0', [60, 200, 320]) +
      dataRing('spin-c', 33, 36, '12 6 3 6', '#9ffcf0', [0, 120, 240]);

    /* ---- 数据星（阵亡时化为漫天星光） ---- */
    var rnd = lcg(2048), dataStars = '';
    var palette = ['#d9fff7', '#8fe6ff', '#ffe9b0', '#ffffff', '#b8d4ff'];
    for (var s = 0; s < 36; s++) {
      var sx = 118 + rnd() * 164, sy = 62 + rnd() * 132;
      dataStars += '<circle class="data-star" cx="' + n(sx) + '" cy="' + n(sy) + '" r="' + n(1.2 + rnd() * 1.8) +
        '" fill="' + palette[s % palette.length] + '" style="--i:' + s + ';--dx:' + n((rnd() * 2 - 1) * 46) + 'px;--dy:' + n(-(34 + rnd() * 96)) + 'px;--rt:' + n(rnd() * 180) + 'deg;--d:' + n(0.26 + rnd() * 0.4) + 's"/>';
    }

    /* ---- 穹顶碎片 ---- */
    var shards = '';
    for (var q = 0; q < 9; q++) {
      var a1 = -100 + q * 24 + rnd() * 6, a2 = a1 + 18 + rnd() * 7;
      var r1 = 16 + rnd() * 20, r2 = 58 + rnd() * 28;
      function ell(deg, rr) {
        return [200 + rr * 0.96 * Math.sin(rad(deg)), 132 - rr * 0.82 * Math.cos(rad(deg))];
      }
      var p1 = ell(a1, r1), p2 = ell(a2, r1), p3 = ell(a2 - 2, r2), p4 = ell(a1 + 3, r2);
      var mid = (a1 + a2) / 2;
      var tx = Math.sin(rad(mid)) * (64 + rnd() * 52), ty = -Math.cos(rad(mid)) * (48 + rnd() * 54) - 8;
      shards += '<polygon class="dome-shard" points="' + [p1, p2, p3, p4].map(function (p) { return n(p[0]) + ',' + n(p[1]); }).join(' ') +
        '" fill="url(#w-glass)" stroke="#eaffff" stroke-width=".9" style="--tx:' + n(tx) + 'px;--ty:' + n(ty) + 'px;--rot:' + n((rnd() * 2 - 1) * 150) +
        'deg;--d:' + n(rnd() * 0.16) + 's;--k:' + n(0.8 + rnd() * 0.6) + '"/>';
    }

    var sockets = '';
    tentacles.forEach(function (t) {
      sockets += '<path d="M' + (t.x - 9) + ' 216 L' + (t.x + 9) + ' 216 L' + (t.x + 6) + ' 228 L' + (t.x - 6) + ' 228 Z" fill="#0c2248" stroke="#9fdcff" stroke-width="1.1"/>' +
        '<circle cx="' + t.x + '" cy="224" r="2.2" fill="#bff4ff"/>';
    });
    var rivets = '';
    for (var rv = 116; rv <= 284; rv += 21) {
      var ry = 214 - 6 * Math.pow(Math.abs(rv - 200) / 84, 2);
      rivets += '<circle cx="' + rv + '" cy="' + n(ry) + '" r="1.8" fill="#22385f" stroke="#e8f6ff" stroke-width=".6" opacity=".9"/>';
    }

    /* ---- 破碎裂纹 ---- */
    var cracks = '<g class="cracks" fill="none" stroke="#f0feff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      '<path class="crack" d="M200 56 L188 104 L204 130 L184 164 L196 198"/>' +
      '<path class="crack" d="M204 130 L236 118 L252 142 L272 146"/>' +
      '<path class="crack" d="M188 160 L160 180 L148 200"/>' +
      '<path class="crack" d="M188 104 L162 96 L146 108"/>' +
      '</g>';

    var body =
      /* 倾斜黄铜轨道环（在穹顶之后） */
      '<g class="orbit-ring" transform="rotate(-10 200 140)">' +
      '<ellipse cx="200" cy="140" rx="126" ry="40" fill="none" stroke="url(#w-brass)" stroke-width="2.2" opacity=".6" stroke-dasharray="1 7"/>' +
      '<ellipse cx="200" cy="140" rx="134" ry="44" fill="none" stroke="#bfeaff" stroke-width="1" opacity=".3"/>' +
      '<circle cx="74" cy="150" r="3.4" fill="#ffe9b0"/><circle cx="326" cy="132" r="2.8" fill="#bfeaff"/>' +
      '</g>' +
      tentMarkup +
      /* 穹顶内胆（数环 + 核心） */
      '<g clip-path="url(#w-domeclip)">' +
      '<path class="dome-fill" d="' + domePath + '" fill="url(#w-dome)"/>' +
      '<ellipse class="under-glow" cx="200" cy="140" rx="70" ry="58" fill="#4fd8ff" opacity=".22" filter="url(#w-blur)"/>' +
      rings +
      '<circle class="core-orb" cx="200" cy="134" r="16" fill="url(#w-core)" filter="url(#w-glow)"/>' +
      '<circle cx="200" cy="134" r="5" fill="#ffffff"/>' +
      '</g>' +
      /* 穹顶玻璃外壁 */
      '<path class="dome-shell" d="' + domePath + '" fill="none" stroke="#d9f4ff" stroke-width="2.4" opacity=".9"/>' +
      '<g class="dome-ribs" clip-path="url(#w-domeclip)" fill="none" stroke="#bfeaff" stroke-width="1.1" opacity=".3">' +
      '<path d="M200 44 C164 70 132 126 124 204"/><path d="M200 44 C236 70 268 126 276 204"/>' +
      '<path d="M200 44 C180 76 162 136 156 206"/><path d="M200 44 C220 76 238 136 244 206"/>' +
      '<ellipse cx="200" cy="128" rx="68" ry="16"/><ellipse cx="200" cy="166" rx="92" ry="18"/>' +
      '</g>' +
      '<path class="gloss" d="M126 156 C134 102 166 66 204 56 C176 74 150 106 140 158 Z" fill="#eaffff" opacity=".2"/>' +
      cracks +
      shards +
      /* 机械檐口 */
      '<g class="rimband">' +
      '<ellipse cx="200" cy="210" rx="88" ry="9" fill="#3fd8ff" opacity=".4" filter="url(#w-blur)"/>' +
      '<path d="M96 188 C128 200 166 206 200 206 C234 206 272 200 304 188 L308 204 C274 218 236 224 200 224 C164 224 126 218 92 204 Z" fill="url(#w-silver)" stroke="#0a1a38" stroke-width="2.2"/>' +
      '<path d="M100 190 C132 201 168 207 200 207 C232 207 268 201 300 190" fill="none" stroke="#eaffff" stroke-width="1.5" opacity=".7"/>' +
      '<path d="M94 203 C128 217 166 222 200 222 C234 222 272 217 306 203" fill="none" stroke="url(#w-brass)" stroke-width="2" opacity=".85"/>' +
      rivets + sockets +
      '</g>' +
      /* 顶冠 */
      '<g class="crown">' +
      '<path d="M176 58 C182 34 218 34 224 58 L214 66 C206 58 194 58 186 66 Z" fill="url(#w-silver)" stroke="#0a1a38" stroke-width="2"/>' +
      '<path d="M184 52 C192 40 208 40 216 52" fill="none" stroke="#eaffff" stroke-width="1.4" opacity=".8"/>' +
      '<line x1="200" y1="36" x2="200" y2="20" stroke="url(#w-silver)" stroke-width="2.4"/>' +
      '<circle class="crown-orb" cx="200" cy="16" r="4.2" fill="#d9fff7" filter="url(#w-glow)"/>' +
      '<path d="M182 50 C170 40 160 36 150 36" fill="none" stroke="#bfeaff" stroke-width="1.6" opacity=".7"/>' +
      '<path d="M218 50 C230 40 240 36 250 36" fill="none" stroke="#bfeaff" stroke-width="1.6" opacity=".7"/>' +
      '<circle cx="150" cy="36" r="2.6" fill="#ffe9b0"/><circle cx="250" cy="36" r="2.6" fill="#ffe9b0"/>' +
      '</g>' +
      /* 悬浮数据板 */
      '<g transform="translate(74 128) rotate(-14)"><g class="tablet" style="--i:0">' +
      '<rect x="-15" y="-20" width="30" height="40" rx="6" fill="#0d2a55" stroke="#7fe8ff" stroke-width="1.4"/>' +
      '<path d="M-9 -10 H9 M-9 -2 H9 M-9 6 H3" fill="none" stroke="#bff4ff" stroke-width="1.8" opacity=".85"/>' +
      '<path d="M-8 13 H8" fill="none" stroke="#ffe9b0" stroke-width="1.8" opacity=".85"/>' +
      '</g></g>' +
      '<g transform="translate(332 152) rotate(12)"><g class="tablet" style="--i:1">' +
      '<rect x="-13" y="-18" width="26" height="36" rx="5" fill="#0d2a55" stroke="#7fe8ff" stroke-width="1.4"/>' +
      '<path d="M-7 -8 H7 M-7 0 H7 M-7 8 H2" fill="none" stroke="#bff4ff" stroke-width="1.7" opacity=".8"/>' +
      '</g></g>' +
      '<g transform="translate(316 96) rotate(20)"><g class="tablet tablet--sm" style="--i:2">' +
      '<rect x="-10" y="-13" width="20" height="26" rx="4" fill="#0d2a55" stroke="#7fe8ff" stroke-width="1.2"/>' +
      '<path d="M-5 -5 H5 M-5 1 H5 M-5 7 H1" fill="none" stroke="#bff4ff" stroke-width="1.5" opacity=".8"/>' +
      '</g></g>' +
      dataStars +
      /* 攻击：同时发射能量束 */
      '<g class="beams">' + beams + '</g>';
    /* 阵亡：核心爆散 */
    var burst = '<g class="burst burst--cyan" transform="translate(200 134)">' +
      '<circle class="burst-core" r="22" fill="#f0feff"/>' +
      '<g class="burst-rays">' + rays(16, 86, 126, 6, 9, '#9ffcf0', '#bfeaff') + '</g>' +
      '<circle class="burst-ring" r="40" fill="none" stroke="#d9fff7" stroke-width="3" opacity=".85"/>' +
      '</g>';

    return '<svg class="boss-svg b-1" viewBox="0 0 400 400" xmlns="' + NS + '" role="img" aria-label="深渊守卫 · 潮汐档案馆">' +
      defs + halo('#7fe6ff', '#cfe6ff') +
      '<g class="figure"><g class="actor">' + body + '</g>' + burst + '</g></svg>';
  }

  /* ==========================================================================
   * 03 虚空编译者 · 缺失的第七面
   * ======================================================================== */
  function compiler() {
    var defs = '<defs>' +
      '<radialGradient id="v-sclera" cx=".5" cy=".45" r=".65"><stop offset="0" stop-color="#3a1d6e"/><stop offset=".55" stop-color="#1b0d38"/><stop offset="1" stop-color="#080412"/></radialGradient>' +
      '<radialGradient id="v-iris" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#ffd76b"/><stop offset=".8" stop-color="#e09a2e"/><stop offset="1" stop-color="#8a4f12"/></radialGradient>' +
      '<linearGradient id="v-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c8"/><stop offset=".5" stop-color="#f0c66a"/><stop offset="1" stop-color="#8a5a22"/></linearGradient>' +
      '<linearGradient id="v-armor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2ca8"/><stop offset=".5" stop-color="#30145f"/><stop offset="1" stop-color="#120a24"/></linearGradient>' +
      '<linearGradient id="v-mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b3fc2"/><stop offset=".45" stop-color="#3a1a80"/><stop offset="1" stop-color="#120a26"/></linearGradient>' +
      '<linearGradient id="v-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9a8ff" stop-opacity=".8"/><stop offset=".5" stop-color="#5a2ca8" stop-opacity=".4"/><stop offset="1" stop-color="#1b0d38" stop-opacity=".55"/></linearGradient>' +
      '<linearGradient id="v-beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6da"/><stop offset=".25" stop-color="#ffd76b"/><stop offset=".55" stop-color="#b388ff"/><stop offset="1" stop-color="#7a3cff" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="v-void" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#04020a" stop-opacity=".97"/><stop offset=".68" stop-color="#180b34" stop-opacity=".88"/><stop offset="1" stop-color="#3a1a80" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="v-eyeaura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd76b" stop-opacity=".5"/><stop offset=".6" stop-color="#b388ff" stop-opacity=".2"/><stop offset="1" stop-color="#7a3cff" stop-opacity="0"/></radialGradient>' +
      '<filter id="v-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="v-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="v-blur2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
      '</defs>';

    var TWO = Math.PI * 2;
    /* 七等分：0 号位空缺（左上偏向 1:30），其余 6 片 */
    var slots = [];
    for (var k = 0; k < 7; k++) slots.push(-40 + k * 360 / 7);
    var R = 122;

    function shard(a, idx) {
      var sr = (idx % 2 ? 1 : -1) * (14 + idx * 6);
      return '<g transform="rotate(' + n(a) + ') translate(0 -' + R + ')">' +
        '<g class="shard" style="--i:' + idx + ';--sr:' + sr + 'deg;--d:' + n(idx * 0.035) + 's;--k:' + n(0.86 + (idx % 3) * 0.07) + '">' +
        '<path d="M0 -56 L27 -29 L23 23 L0 48 L-23 23 L-27 -29 Z" fill="url(#v-mirror)" stroke="#150a2a" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M0 -56 L-27 -29 L-23 23 L0 48 Z" fill="#ffffff" opacity=".07"/>' +
        '<path d="M0 -56 L27 -29 L23 23 L0 48 Z" fill="#05020c" opacity=".26"/>' +
        '<path d="M0 -43 L16 -25 L13 13 L0 32 L-13 13 L-16 -25 Z" fill="url(#v-glass)" stroke="#c9a8ff" stroke-width="1" stroke-opacity=".55"/>' +
        '<path class="shard__sheen" d="M-15 -16 L15 -40 L15 -28 L-15 -4 Z" fill="#efe2ff" opacity=".26"/>' +
        '<path d="M0 -13 L6.5 -4 L0 7 L-6.5 -4 Z" fill="url(#v-gold)" opacity=".92"/>' +
        '<path d="M0 -8 L0 3" stroke="#22102e" stroke-width="1.6"/>' +
        '<path d="M0 -56 L27 -29" fill="none" stroke="#ffd76b" stroke-width="1.3" opacity=".65"/>' +
        '<circle cx="0" cy="-46" r="2.4" fill="#ffe9b0"/>' +
        '<path class="shard__spark" d="M16 34 l4 -4" stroke="#e9d5ff" stroke-width="1.4" opacity=".7"/>' +
        '</g></g>';
    }
    var shardMarkup = '';
    for (var i = 1; i < 7; i++) shardMarkup += shard(slots[i], i);

    /* 当前位置连线（蓄力时点亮） */
    var linkPts = [];
    for (var l = 1; l < 7; l++) {
      var cp = polar(0, 0, R, slots[l]);
      linkPts.push(n(cp[0]) + ',' + n(cp[1]));
    }
    var links = '<polyline class="mirror-links" points="' + linkPts.join(' ') + '" fill="none" stroke="#ffd76b" stroke-width="1.6" stroke-dasharray="5 6" opacity="0"/>';

    /* 缺失的第七面：虚影 */
    var ghost = '<g transform="rotate(' + n(slots[0]) + ') translate(0 -' + R + ')">' +
      '<path class="ghost-face" d="M0 -56 L27 -29 L23 23 L0 48 L-23 23 L-27 -29 Z" fill="none" stroke="#b388ff" stroke-width="1.6" stroke-dasharray="4 6"/>' +
      '<path class="ghost-mark" d="M0 -20 V20 M-8 0 H8" stroke="#b388ff" stroke-width="1.4" opacity=".7"/>' +
      '</g>';

    /* 引力微粒 */
    var rnd = lcg(777), motes = '';
    for (var m = 0; m < 14; m++) {
      motes += '<circle class="mote" cx="200" cy="200" r="' + n(1.4 + rnd() * 1.6) + '" fill="' + (m % 3 === 0 ? '#ffe9b0' : (m % 3 === 1 ? '#c9a8ff' : '#ffffff')) +
        '" style="--a:' + n(rnd() * 360) + 'deg;--r:' + n(62 + rnd() * 74) + 'px;--i:' + m + ';--md:' + n(rnd() * 2.2) + 's"/>';
    }

    /* 虹膜放射纹 */
    var irisLines = '';
    for (var t = 0; t < 20; t++) {
      var ang = t * 18;
      var x1 = 200 + 11 * Math.sin(rad(ang)), y1 = 200 - 24 * Math.cos(rad(ang));
      var x2 = 200 + 28 * Math.sin(rad(ang)), y2 = 200 - 60 * Math.cos(rad(ang));
      irisLines += '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" stroke="#7a4510" stroke-width="1" opacity=".42"/>';
    }

    var body =
      /* 虚空球体 */
      '<g class="void-bg"><circle cx="200" cy="200" r="116" fill="url(#v-void)"/>' +
      '<circle cx="200" cy="200" r="112" fill="none" stroke="#6b3fc2" stroke-width="1.4" opacity=".45" stroke-dasharray="2 8"/>' +
      '<circle cx="200" cy="200" r="126" fill="none" stroke="#f0c66a" stroke-width="1" opacity=".25"/></g>' +
      '<g class="grav-rings" fill="none">' +
      '<ellipse class="grav-ring" cx="200" cy="200" rx="104" ry="96" stroke="#8b5cf6" stroke-width="1.3" opacity=".45" stroke-dasharray="4 10"/>' +
      '<ellipse class="grav-ring" cx="200" cy="200" rx="88" ry="110" stroke="#f0c66a" stroke-width="1" opacity=".32" stroke-dasharray="18 12" style="animation-delay:-2s"/>' +
      '<ellipse class="grav-ring" cx="200" cy="200" rx="120" ry="80" stroke="#b388ff" stroke-width="1" opacity=".28"/>' +
      '</g>' +
      motes +
      /* 巨大竖瞳 */
      '<g class="void-eye">' +
      '<circle class="eye-aura" cx="200" cy="200" r="96" fill="url(#v-eyeaura)"/>' +
      '<path d="M200 108 C238 130 256 176 248 220 C242 252 222 274 200 290 C178 274 158 252 152 220 C144 176 162 130 200 108 Z" fill="url(#v-sclera)" stroke="url(#v-gold)" stroke-width="3.2"/>' +
      '<g class="eye-glow"><ellipse cx="200" cy="200" rx="32" ry="64" fill="#ffd76b" opacity=".3" filter="url(#v-blur)"/></g>' +
      '<g class="iris" style="transform-origin:200px 200px">' +
      '<ellipse cx="200" cy="200" rx="31" ry="66" fill="url(#v-iris)"/>' +
      irisLines +
      '<ellipse cx="200" cy="200" rx="24" ry="52" fill="none" stroke="#fff3c4" stroke-width="1.2" opacity=".55"/>' +
      '<ellipse cx="200" cy="200" rx="15" ry="34" fill="none" stroke="#8a4f12" stroke-width="1.2" opacity=".55"/>' +
      '</g>' +
      '<ellipse class="pupil" cx="200" cy="200" rx="7.5" ry="55" fill="#07030e" stroke="#ffe9b0" stroke-width="1.6"/>' +
      '<ellipse cx="189" cy="164" rx="3" ry="9" fill="#fff8e0" opacity=".85" transform="rotate(18 189 164)"/>' +
      '<circle cx="210" cy="250" r="2.4" fill="#ffe9b0" opacity=".6"/>' +
      '<path class="lid" d="M150 176 C158 132 180 104 200 98 C222 104 244 132 252 176 C236 142 218 126 200 124 C182 126 164 142 150 176 Z" fill="url(#v-armor)" stroke="#1a0f2c" stroke-width="2.2"/>' +
      '<path class="lid" d="M156 238 C166 272 184 292 200 298 C218 292 236 272 246 238 C230 262 216 274 200 276 C184 274 170 262 156 238 Z" fill="url(#v-armor)" stroke="#1a0f2c" stroke-width="2.2"/>' +
      '<path d="M160 152 C170 126 186 110 200 106" fill="none" stroke="#ffd76b" stroke-width="1.4" opacity=".7"/>' +
      '<path d="M240 152 C230 126 214 110 200 106" fill="none" stroke="#ffd76b" stroke-width="1.4" opacity=".55"/>' +
      '<path d="M170 276 C182 290 192 296 200 298 M230 276 C218 290 208 296 200 298" fill="none" stroke="#ffd76b" stroke-width="1.2" opacity=".5"/>' +
      '</g>' +
      /* 六面悬浮镜片 */
      '<g transform="translate(200 200)">' +
      '<g class="mirror-ring">' + ghost + links + shardMarkup + '</g>' +
      '</g>' +
      /* 攻击：巨型能量炮 */
      '<g class="void-muzzle"><circle cx="166" cy="200" r="18" fill="#ffe9b0" opacity=".8" filter="url(#v-blur)"/></g>' +
      '<g class="beam-void">' +
      '<polygon points="168,174 168,226 4,246 4,154" fill="url(#v-beam)" opacity=".92" filter="url(#v-glow)"/>' +
      '<polygon points="168,190 168,210 4,218 4,182" fill="#fff3c8"/>' +
      '<polygon points="168,198 10,198 10,202 168,203" fill="#ffffff"/>' +
      '</g>' +
      '<g class="void-shock">' +
      '<circle class="vshock" cx="168" cy="200" r="26" fill="none" stroke="#ffe9b0" stroke-width="4" style="--i:0"/>' +
      '<circle class="vshock" cx="168" cy="200" r="26" fill="none" stroke="#b388ff" stroke-width="3.4" style="--i:1"/>' +
      '<circle class="vshock" cx="168" cy="200" r="26" fill="none" stroke="#fff3c8" stroke-width="2.6" style="--i:2"/>' +
      '</g>' +
      '<g class="void-remnant" transform="translate(200 200)">' +
      '<circle r="9" fill="#05030c" stroke="url(#v-gold)" stroke-width="2.2"/>' +
      '<circle r="22" fill="none" stroke="#b388ff" stroke-width="1" opacity=".6"/>' +
      '</g>';
    /* 阵亡：坍缩奇点 */
    var burst = '<g class="burst burst--void" transform="translate(200 200)">' +
      '<circle class="burst-core" r="20" fill="#fff6da"/>' +
      '<g class="burst-rays">' + rays(12, 70, 104, 5, 8, '#ffd76b', '#b388ff') + '</g>' +
      '<circle class="burst-ring" r="34" fill="none" stroke="#ffe9b0" stroke-width="3" opacity=".85"/>' +
      '</g>';

    return '<svg class="boss-svg b-2" viewBox="0 0 400 400" xmlns="' + NS + '" role="img" aria-label="虚空编译者 · 缺失的第七面">' +
      defs + halo('#b388ff', '#ffd76b') +
      '<g class="figure"><g class="actor">' + body + '</g>' + burst + '</g></svg>';
  }

  /* ==========================================================================
   * 04 隐藏首领 · 停摆钟鲸
   * ======================================================================== */
  function clockwhale() {
    var whalePath = 'M48 276 C50 240 80 214 122 208 C170 196 232 198 278 222 C306 236 326 252 342 268 C322 276 304 290 286 308 C250 334 196 342 146 334 C96 326 54 306 48 276 Z';
    var defs = '<defs>' +
      '<linearGradient id="c-body" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#3a55c4"/><stop offset=".45" stop-color="#22388e"/><stop offset="1" stop-color="#0e1745"/></linearGradient>' +
      '<linearGradient id="c-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c8"/><stop offset=".4" stop-color="#e9c27c"/><stop offset=".8" stop-color="#b9863e"/><stop offset="1" stop-color="#6b4520"/></linearGradient>' +
      '<radialGradient id="c-face" cx=".42" cy=".4" r=".75"><stop offset="0" stop-color="#2b449c"/><stop offset=".55" stop-color="#16265f"/><stop offset="1" stop-color="#080e2a"/></radialGradient>' +
      '<linearGradient id="c-fluke" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f6fe0"/><stop offset=".55" stop-color="#22388e"/><stop offset="1" stop-color="#101b52"/></linearGradient>' +
      '<radialGradient id="c-jewel" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#9ff5d2"/><stop offset="1" stop-color="#2fbf95"/></radialGradient>' +
      '<linearGradient id="c-galaxy" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9ff5d2" stop-opacity="0"/><stop offset=".32" stop-color="#b9ffe6" stop-opacity=".55"/><stop offset=".68" stop-color="#7f8cff" stop-opacity=".45"/><stop offset="1" stop-color="#ffe9b0" stop-opacity=".22"/></linearGradient>' +
      '<radialGradient id="c-spark" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff" stop-opacity=".7"/><stop offset="1" stop-color="#9ff5d2" stop-opacity="0"/></radialGradient>' +
      '<filter id="c-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="c-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<filter id="c-blur2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
      '<clipPath id="c-clip"><path d="' + whalePath + '"/></clipPath>' +
      '<clipPath id="c-faceclip"><circle cx="214" cy="150" r="76"/></clipPath>' +
      '</defs>';

    /* 鲸身星图 */
    var rnd = lcg(909), skin = '';
    var skinDots = [[112, 240, 1.6], [136, 254, 1.2], [168, 236, 1.9], [196, 258, 1.3], [228, 240, 1.5], [256, 262, 1.2], [284, 252, 1.6], [154, 292, 1.3], [196, 304, 1.6], [238, 298, 1.2], [272, 286, 1.4], [126, 280, 1.2], [92, 262, 1.5], [306, 272, 1.1]];
    skinDots.forEach(function (d, i) {
      skin += '<circle class="skin-star" cx="' + d[0] + '" cy="' + d[1] + '" r="' + (d[2] + (i % 3) * 0.2) + '" fill="' + (i % 4 === 0 ? '#ffe9b0' : '#eafff4') + '" style="--i:' + i + '"/>';
    });
    skin += '<g class="skin-lines" fill="none" stroke="#cfe0ff" stroke-width=".9" opacity=".38">' +
      '<path d="M112 240 L136 254 L168 236 L196 258"/><path d="M196 258 L228 240 L256 262 L284 252"/><path d="M154 292 L196 304 L238 298 L272 286"/>' +
      '</g>';
    for (var s = 0; s < 10; s++) {
      var sx = 84 + rnd() * 226, sy = 224 + rnd() * 88;
      skin += '<circle class="skin-star" cx="' + n(sx) + '" cy="' + n(sy) + '" r="' + n(0.7 + rnd() * 0.9) + '" fill="#dbe8ff" style="--i:' + (20 + s) + '"/>';
    }

    /* 天文钟刻度与齿轮 */
    var CX = 214, CY = 150;
    var teeth = '';
    for (var t = 0; t < 28; t++) {
      var ta = t * 360 / 28;
      if (t === 6 || t === 7 || t === 8) continue; /* 裂纹处缺齿 */
      var p1 = polar(CX, CY, 95, ta - 3.4), p2 = polar(CX, CY, 104, ta - 2.2), p3 = polar(CX, CY, 104, ta + 2.2), p4 = polar(CX, CY, 95, ta + 3.4);
      teeth += '<polygon points="' + [p1, p2, p3, p4].map(function (p) { return n(p[0]) + ',' + n(p[1]); }).join(' ') + '" fill="url(#c-brass)" stroke="#4a2f12" stroke-width="1"/>';
    }
    var ticks = '';
    for (var k = 0; k < 60; k++) {
      var major = k % 5 === 0;
      var q1 = polar(CX, CY, major ? 70 : 75, k * 6), q2 = polar(CX, CY, 82, k * 6);
      ticks += '<line x1="' + n(q1[0]) + '" y1="' + n(q1[1]) + '" x2="' + n(q2[0]) + '" y2="' + n(q2[1]) + '" stroke="' + (major ? '#fff1c8' : '#e9c27c') + '" stroke-width="' + (major ? 2.4 : 1.1) + '" opacity="' + (major ? 0.95 : 0.65) + '"/>';
    }
    var cardinals = '';
    [0, 90, 180, 270].forEach(function (d) {
      var p = polar(CX, CY, 64, d);
      cardinals += spark(p[0], p[1], 5.2, '#ffe9b0');
    });

    /* 钟面星图 */
    var faceStars = '';
    var fr = lcg(333);
    for (var fs = 0; fs < 12; fs++) {
      var fa = fr() * 360, fd = 14 + fr() * 46;
      var fp = polar(CX, CY, fd, fa);
      faceStars += '<circle cx="' + n(fp[0]) + '" cy="' + n(fp[1]) + '" r="' + n(0.8 + fr() * 1.1) + '" fill="#cfe0ff" opacity="' + n(0.4 + fr() * 0.4) + '"/>';
    }

    /* 银河星带（阵亡） */
    function bez(p0, p1, p2, p3, t) {
      var u = 1 - t;
      return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
    }
    function curve(t) {
      var s1 = [10, 356, 150, 336, 190, 256, 240, 190], s2 = [240, 190, 290, 128, 332, 96, 392, 44];
      return t < 0.5 ? bez([s1[0], s1[1]], [s1[2], s1[3]], [s1[4], s1[5]], [s1[6], s1[7]], t / 0.5)
        : bez([s2[0], s2[1]], [s2[2], s2[3]], [s2[4], s2[5]], [s2[6], s2[7]], (t - 0.5) / 0.5);
    }
    var gstars = '', gr = lcg(1212), gcol = ['#ffffff', '#b9ffe6', '#9ff5d2', '#ffe9b0', '#b9c8ff', '#7f8cff'];
    for (var g = 0; g < 54; g++) {
      var tt = (g + gr() * 0.8) / 54;
      var gp = curve(tt);
      var spread = (gr() * 2 - 1) * (10 + 12 * Math.sin(tt * Math.PI));
      gstars += '<circle class="gstar" cx="' + n(gp[0] + spread) + '" cy="' + n(gp[1] + spread * 0.55) + '" r="' + n(0.9 + gr() * 1.9) +
        '" fill="' + gcol[g % gcol.length] + '" style="--i:' + g + ';--gd:' + n(gr() * 0.5) + 's"/>';
    }

    /* 喷出的星雾 */
    var spout = '<g class="spout">' +
      '<path d="M132 208 C126 184 112 164 92 152 C82 146 74 142 66 140" fill="none" stroke="#9ff5d2" stroke-width="2" opacity=".5" stroke-dasharray="3 6"/>' +
      '<path d="M132 208 C138 182 152 162 172 150" fill="none" stroke="#9ff5d2" stroke-width="1.4" opacity=".3" stroke-dasharray="2 7"/>';
    [[78, 142, 2.2, 0], [66, 138, 1.6, 1], [94, 150, 1.9, 2], [110, 164, 1.5, 3], [152, 160, 1.7, 4], [168, 150, 1.3, 5]].forEach(function (sp) {
      spout += '<circle class="spout-star" cx="' + sp[0] + '" cy="' + sp[1] + '" r="' + sp[2] + '" fill="#eafff4" style="--i:' + sp[3] + '"/>';
    });
    spout += '</g>';

    /* 钟表指针 */
    var hourHand = '<g class="hand hand--hour" style="--a:-62deg">' +
      '<path d="M-5 10 L-3.4 -40 L0 -52 L3.4 -40 L5 10 Z" fill="url(#c-brass)" stroke="#3e260c" stroke-width="1.6"/>' +
      '<path d="M0 -22 L5 -30 L0 -38 L-5 -30 Z" fill="#fff1c8" opacity=".75"/>' +
      '<circle cx="0" cy="0" r="8" fill="url(#c-brass)" stroke="#3e260c" stroke-width="1.6"/>' +
      '</g>';
    var minHand = '<g class="hand hand--min" style="--a:58deg">' +
      '<path d="M-4 12 L-2.8 -64 L0 -76 L2.8 -64 L4 12 Z" fill="url(#c-brass)" stroke="#3e260c" stroke-width="1.6"/>' +
      '<path d="M0 -34 L4 -42 L0 -50 L-4 -42 Z" fill="#fff1c8" opacity=".75"/>' +
      '</g>';

    var body = '<g class="whale">' +
      /* 尾鳍（如一对反向摆动的指针） */
      '<g class="flukes">' +
      '<path d="M342 268 C356 240 374 220 396 206 C388 236 374 262 352 284 Z" fill="url(#c-fluke)" stroke="#0a1238" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M342 268 C356 290 376 310 396 322 C370 324 348 312 328 288 Z" fill="url(#c-fluke)" stroke="#0a1238" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M350 268 C364 248 378 232 392 218" fill="none" stroke="#9ff5d2" stroke-width="1.4" opacity=".55"/>' +
      '<path d="M350 270 C364 288 378 304 392 316" fill="none" stroke="#ffe9b0" stroke-width="1.4" opacity=".5"/>' +
      '<circle cx="344" cy="268" r="5" fill="url(#c-brass)" stroke="#3e260c" stroke-width="1.4"/>' +
      '</g>' +
      /* 胸鳍 */
      '<g class="fin">' +
      '<path d="M166 296 C188 310 208 336 216 364 C192 358 168 342 154 316 Z" fill="url(#c-fluke)" stroke="#0a1238" stroke-width="2.2"/>' +
      '<path d="M168 302 C184 318 196 336 204 354" fill="none" stroke="#9ff5d2" stroke-width="1.3" opacity=".5"/>' +
      '<path d="M160 310 C176 326 186 342 192 356" fill="none" stroke="#ffe9b0" stroke-width="1.2" opacity=".45"/>' +
      '</g>' +
      /* 鲸身 */
      '<path class="whale-body" d="' + whalePath + '" fill="url(#c-body)" stroke="#060b26" stroke-width="2.6"/>' +
      '<g clip-path="url(#c-clip)">' +
      '<ellipse cx="120" cy="238" rx="74" ry="24" fill="#7f9bff" opacity=".18" filter="url(#c-blur)"/>' +
      '<path d="M58 252 C76 224 110 212 148 210" fill="none" stroke="#b9c8ff" stroke-width="2.2" opacity=".5"/>' +
      skin +
      '<g class="pleats" fill="none" stroke="#9ff5d2" stroke-width="1.3" opacity=".34">' +
      '<path d="M72 298 C120 316 180 324 248 320"/><path d="M82 306 C128 322 184 330 244 328"/><path d="M98 314 C138 326 186 334 236 334"/><path d="M118 320 C150 330 186 336 222 338"/>' +
      '</g>' +
      '<g fill="none" stroke="#e9c27c" stroke-width="1" opacity=".26"><path d="M64 286 C116 306 178 316 252 312"/></g>' +
      '</g>' +
      /* 眼与口 */
      '<path d="M56 284 C76 298 100 302 126 298" fill="none" stroke="#060b26" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M62 282 C78 292 98 296 120 294" fill="none" stroke="#9ff5d2" stroke-width="1.2" opacity=".55"/>' +
      '<ellipse cx="96" cy="264" rx="9" ry="8" fill="#0a1130"/>' +
      '<circle cx="96" cy="264" r="5.4" fill="url(#c-jewel)"/>' +
      '<ellipse cx="94.5" cy="262" rx="2.6" ry="3.4" fill="#081026"/><circle cx="98" cy="262" r="1.5" fill="#ffffff"/>' +
      '<path d="M84 256 C90 251 100 250 108 254" fill="none" stroke="#9ff5d2" stroke-width="1.4" opacity=".65" stroke-linecap="round"/>' +
      spout +
      '</g>' +
      /* 背负的天文钟 */
      '<g class="clock">' +
      '<circle class="clock-glow" cx="' + CX + '" cy="' + CY + '" r="112" fill="url(#c-spark)" opacity=".55"/>' +
      teeth +
      '<g class="clock-gear">' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="95" fill="none" stroke="url(#c-brass)" stroke-width="9"/>' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="86" fill="none" stroke="#5c3b14" stroke-width="3"/>' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="76" fill="url(#c-face)" stroke="#f0c66a" stroke-width="2.6"/>' +
      '</g>' +
      '<g clip-path="url(#c-faceclip)">' +
      '<g class="face-stars"><circle cx="' + CX + '" cy="' + CY + '" r="76" fill="none" stroke="#7f9bff" stroke-width="1" opacity=".3" stroke-dasharray="2 6"/>' +
      faceStars + '</g>' +
      '</g>' +
      '<path d="M164 186 L188 168 L206 180 L236 156" fill="none" stroke="#8fa8ff" stroke-width="1" opacity=".35"/>' +
      ticks + cardinals +
      /* 子表盘（月相 / 潮汐） */
      '<g class="subdial">' +
      '<circle cx="' + CX + '" cy="106" r="15" fill="#0b1238" stroke="url(#c-brass)" stroke-width="2.2"/>' +
      '<circle cx="' + CX + '" cy="106" r="10" fill="none" stroke="#e9c27c" stroke-width=".8" stroke-dasharray="1 4"/>' +
      '<circle cx="' + CX + '" cy="106" r="5.2" fill="#d9fff2"/><circle cx="' + CX + '" cy="105.8" r="4.6" fill="#0b1238" transform="translate(2.2 -0.6)"/>' +
      '<circle cx="' + (CX - 7) + '" cy="101" r="1.2" fill="#ffe9b0"/>' +
      '</g>' +
      /* 裂纹与碎片 */
      '<g class="cracks" fill="none" stroke="#d8fff2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" filter="url(#c-blur2)">' +
      '<path class="crack" d="M288 104 L262 126 L268 138 L240 152 L246 164 L222 172"/>' +
      '<path class="crack" d="M240 152 L214 138 L204 124"/>' +
      '<path class="crack" d="M262 126 L258 108"/>' +
      '</g>' +
      '<g class="crack-fragments" fill="url(#c-brass)" stroke="#3e260c" stroke-width="1">' +
      '<polygon class="frag" points="296,92 304,86 308,96 300,102" style="--i:0"/>' +
      '<polygon class="frag" points="284,78 292,74 294,84" style="--i:1"/>' +
      '<polygon class="frag" points="306,110 314,106 314,116" style="--i:2"/>' +
      '</g>' +
      /* 指针 */
      '<g transform="translate(' + CX + ' ' + CY + ')">' + hourHand + minHand +
      '<circle cx="0" cy="0" r="9.5" fill="url(#c-brass)" stroke="#3e260c" stroke-width="1.8"/>' +
      '<circle class="jewel" cx="0" cy="0" r="4.2" fill="url(#c-jewel)"/>' +
      '</g>' +
      /* 背带 */
      '<g class="harness">' +
      '<path d="M148 226 C178 244 252 244 286 222 L290 238 C252 262 174 262 140 242 Z" fill="url(#c-brass)" stroke="#3e260c" stroke-width="2"/>' +
      '<path d="M150 231 C180 247 250 247 284 227" fill="none" stroke="#fff1c8" stroke-width="1.4" opacity=".65"/>' +
      '<circle cx="166" cy="241" r="2.3" fill="#5c3b14"/><circle cx="200" cy="249" r="2.3" fill="#5c3b14"/><circle cx="238" cy="247" r="2.3" fill="#5c3b14"/><circle cx="268" cy="238" r="2.3" fill="#5c3b14"/>' +
      '</g>' +
      '</g>' +
      /* 蓄力/攻击时间环 */
      '<g class="fx-clock">' +
      '<g class="fx-charge" transform="translate(' + CX + ' ' + CY + ')">' +
      '<circle class="pulse-ring" r="92" fill="none" stroke="#b9ffe6" stroke-width="2.4" style="--i:0"/>' +
      '<circle class="pulse-ring" r="92" fill="none" stroke="#ffe9b0" stroke-width="1.8" style="--i:1"/>' +
      '<circle class="pulse-ring" r="92" fill="none" stroke="#b9ffe6" stroke-width="1.4" style="--i:2"/>' +
      '</g>' +
      '<g class="fx-shock" transform="translate(' + CX + ' ' + CY + ')">' +
      '<circle class="shock" r="40" fill="none" stroke="#9ff5d2" stroke-width="3.6" style="--i:0"/>' +
      '<circle class="shock" r="40" fill="none" stroke="#ffe9b0" stroke-width="2.8" style="--i:1"/>' +
      '<circle class="shock" r="40" fill="none" stroke="#7fe6ff" stroke-width="2.2" style="--i:2"/>' +
      '<circle class="shock" r="40" fill="none" stroke="#ffffff" stroke-width="1.6" style="--i:3"/>' +
      '</g>' +
      '</g>' +
      /* 阵亡：化为银河 */
      '<g class="fx-galaxy">' +
      '<path d="M10 356 C150 336 190 256 240 190 C290 128 332 96 392 44" fill="none" stroke="url(#c-galaxy)" stroke-width="44" opacity=".6" filter="url(#c-blur)"/>' +
      '<path d="M10 356 C150 336 190 256 240 190 C290 128 332 96 392 44" fill="none" stroke="#eafff4" stroke-width="2.2" opacity=".5"/>' +
      '<path d="M24 340 C150 320 196 248 246 184 C294 126 330 92 384 50" fill="none" stroke="#ffe9b0" stroke-width="1.2" opacity=".35" stroke-dasharray="2 8"/>' +
      gstars +
      '</g>';
    /* 阵亡闪光 */
    var burst = '<g class="burst burst--mint" transform="translate(' + CX + ' ' + CY + ')">' +
      '<circle class="burst-core" r="22" fill="#f0fff8"/>' +
      '<g class="burst-rays">' + rays(14, 74, 110, 5, 8, '#9ff5d2', '#ffe9b0') + '</g>' +
      '<circle class="burst-ring" r="38" fill="none" stroke="#eafff4" stroke-width="3" opacity=".85"/>' +
      '</g>';

    return '<svg class="boss-svg b-3" viewBox="0 0 400 400" xmlns="' + NS + '" role="img" aria-label="停摆钟鲸 · 星海尽头">' +
      defs + halo('#ffe9b0', '#9ff5d2') +
      '<g class="figure"><g class="actor">' + body + '</g>' + burst + '</g></svg>';
  }

  var builders = [dragon, warden, compiler, clockwhale];

  var bosses = [
    { index: 0, no: '01', slug: 'furnace-dragon', name: '熔核巨龙', epithet: '递归之翼', region: '曙光环带', accent: '#ffb15c', accent2: '#ffe9c4', tag: '常规首领', hidden: false },
    { index: 1, no: '02', slug: 'abyss-warden', name: '深渊守卫', epithet: '潮汐档案馆', region: '深海星云', accent: '#7fe6ff', accent2: '#d9fff7', tag: '常规首领', hidden: false },
    { index: 2, no: '03', slug: 'void-compiler', name: '虚空编译者', epithet: '缺失的第七面', region: '永夜核心', accent: '#b388ff', accent2: '#ffd76b', tag: '常规首领', hidden: false },
    { index: 3, no: '04', slug: 'stopped-clockwhale', name: '停摆钟鲸', epithet: '星海尽头', region: '未登记坐标', accent: '#ffe9b0', accent2: '#9ff5d2', tag: '隐藏首领', hidden: true }
  ];

  function render(i) {
    var idx = Math.max(0, Math.min(builders.length - 1, Number(i) || 0));
    return builders[idx]();
  }

  window.StarBossArt = { bosses: bosses, render: render };
})();
