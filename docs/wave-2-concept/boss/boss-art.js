/* ============================================================================
 * 星海拾忆 · 第二批首领美术生成器（BOSS ATLAS · WAVE 2）
 * 400 × 400 视口 · 透明底 · 纯内联 SVG · 零位图、零外部依赖
 * 05 铸锁双螯（Java 并发）/ 06 层岩巨龟（MySQL 索引）
 * 07 万枝信使（Spring 事件）/ 08 暮色列车（Redis 缓存）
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
  function rays(count, l1, l2, w1, w2, c1, c2) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var L = i % 2 ? l1 : l2, w = i % 2 ? w1 : w2;
      out += '<polygon transform="rotate(' + n(i * 360 / count) + ')" points="' + (-w) + ',0 0,' + (-L) + ' ' + w + ',0 0,0" fill="' + (i % 2 ? c1 : c2) + '"/>';
    }
    return out;
  }
  function fGlow(id, sd) {
    return '<filter id="' + id + '" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="' + sd + '" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  }
  function fBlur(id, sd) {
    return '<filter id="' + id + '" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="' + sd + '"/></filter>';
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

  var STAR = 'M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7 Z';

  /* ==========================================================================
   * 05 铸锁双螯 · Java 并发 —— 星港机械蟹
   * 铁锈红 / 白瓷 / 炽金；左螯高、右螯低；双螯各握半个反向锁扣；腹前摆锤
   * ======================================================================== */
  function forgeClaw() {
    var defs = '<defs>' +
      '<linearGradient id="f-rust" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#e58257"/><stop offset=".42" stop-color="#b9532f"/><stop offset="1" stop-color="#5a1e12"/></linearGradient>' +
      '<linearGradient id="f-shell" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#8f3e27"/><stop offset=".5" stop-color="#5d2317"/><stop offset="1" stop-color="#2b0f0a"/></linearGradient>' +
      '<linearGradient id="f-white" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff9ee"/><stop offset=".55" stop-color="#ecdcc4"/><stop offset="1" stop-color="#b09a7c"/></linearGradient>' +
      '<linearGradient id="f-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset=".5" stop-color="#f3b964"/><stop offset="1" stop-color="#99611f"/></linearGradient>' +
      '<radialGradient id="f-core" cx=".42" cy=".38" r=".66"><stop offset="0" stop-color="#fffdf2"/><stop offset=".3" stop-color="#ffe7a6"/><stop offset=".64" stop-color="#ff9a45"/><stop offset="1" stop-color="#a8481a"/></radialGradient>' +
      '<radialGradient id="f-aura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb056" stop-opacity=".7"/><stop offset=".55" stop-color="#ff7a2f" stop-opacity=".24"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="f-beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6d8"/><stop offset=".35" stop-color="#ffcf7a"/><stop offset=".75" stop-color="#ff9a45" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></linearGradient>' +
      fGlow('f-glow', 4) + fBlur('f-blur', 3) +
      '</defs>';

    function leg(d, kx, ky) {
      return '<g class="leg">' +
        '<path d="' + d + '" fill="none" stroke="#1a0a07" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="' + d + '" fill="none" stroke="url(#f-rust)" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#ffe2c2" stroke-width="1.8" stroke-linecap="round" opacity=".5" transform="translate(-1.5 -2.5)"/>' +
        '<circle cx="' + kx + '" cy="' + ky + '" r="5.4" fill="url(#f-gold)" stroke="#2a1208" stroke-width="1.4"/>' +
        '<circle cx="' + (kx - 1.4) + '" cy="' + (ky - 1.6) + '" r="1.4" fill="#fff6da"/>' +
        '</g>';
    }
    var legs =
      leg('M270 288 L296 316 L300 348', 296, 316) +
      leg('M286 270 L326 292 L340 326', 326, 292) +
      leg('M294 248 L334 262 L360 294', 334, 262);

    var chains =
      '<g class="chains">' +
      '<g class="chain chain--a"><path d="M180 174 C164 158 146 148 128 142" fill="none" stroke="#1a0a07" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M180 174 C164 158 146 148 128 142" fill="none" stroke="url(#f-gold)" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="6 5"/></g>' +
      '<g class="chain chain--b"><path d="M170 266 C158 276 146 284 132 290" fill="none" stroke="#1a0a07" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M170 266 C158 276 146 284 132 290" fill="none" stroke="url(#f-gold)" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="6 5"/></g>' +
      '</g>';

    var rivets = '';
    for (var k = 0; k < 7; k++) {
      var rx = 168 + k * 23, ry = 236 + Math.sin(k / 6 * Math.PI) * 7;
      rivets += '<circle class="rivet" cx="' + rx + '" cy="' + n(ry) + '" r="3.7" fill="url(#f-white)" stroke="#3a1a10" stroke-width="1.3" style="--i:' + k + '"/>';
    }

    var shell =
      '<g class="shell">' +
      '<g class="shell-low">' +
      '<path d="M148 228 C192 250 288 250 326 232 C320 272 288 298 232 300 C180 298 154 272 148 228 Z" fill="url(#f-white)" stroke="#1c0b08" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M160 264 C194 284 272 284 312 258" fill="none" stroke="#8a3a24" stroke-width="2" opacity=".45"/>' +
      '<path d="M186 248 L190 288 M226 254 L228 296 M268 252 L268 292" fill="none" stroke="#8a3a24" stroke-width="1.8" opacity=".5"/>' +
      '<path d="M178 290 C200 296 250 296 276 288" fill="none" stroke="#ffe9d2" stroke-width="1.6" opacity=".6"/>' +
      '</g>' +
      '<g class="shell-top">' +
      '<path d="M148 228 C150 188 184 160 232 158 C284 156 318 184 326 230 C288 248 192 248 148 228 Z" fill="url(#f-shell)" stroke="#1c0b08" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M164 212 C176 184 202 168 236 165" fill="none" stroke="#ffd9b0" stroke-width="6" stroke-linecap="round" opacity=".28"/>' +
      '<path d="M188 163 C180 186 178 212 182 240 M238 158 C238 184 240 214 246 244 M284 168 C290 192 294 216 296 240" fill="none" stroke="#1c0b08" stroke-width="2" opacity=".55"/>' +
      '<path d="M150 226 C192 246 288 246 324 229" fill="none" stroke="url(#f-gold)" stroke-width="4" opacity=".85"/>' +
      rivets +
      '<path d="M158 222 C160 202 172 188 190 182 L202 196 C188 200 178 212 174 228 Z" fill="url(#f-white)" stroke="#1c0b08" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<g class="eye eye--a" transform="translate(170 208)"><circle r="8.6" fill="url(#f-gold)" stroke="#1c0b08" stroke-width="2"/><circle class="pupil" r="4.2" fill="#fff7d6"/><circle cx="1.2" cy="1" r="2" fill="#ffc266"/></g>' +
      '<g class="eye eye--b" transform="translate(190 197)"><circle r="7.6" fill="url(#f-gold)" stroke="#1c0b08" stroke-width="2"/><circle class="pupil" r="3.7" fill="#fff7d6"/><circle cx="1" cy="1" r="1.8" fill="#ffc266"/></g>' +
      '</g>' +
      '</g>';

    function pincerBody() {
      return '<path d="M10 -26 C-10 -36 -38 -30 -50 -12 L-50 10 C-38 28 -10 34 10 24 C18 10 18 -12 10 -26 Z" fill="url(#f-rust)" stroke="#1c0b08" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M2 -18 C-14 -26 -32 -22 -42 -10 L-42 2 C-30 -8 -14 -12 2 -8 Z" fill="url(#f-white)" opacity=".82"/>' +
        '<circle cx="-8" cy="-10" r="3.2" fill="url(#f-gold)" stroke="#2a1208" stroke-width="1"/>' +
        '<circle cx="-8" cy="12" r="3.2" fill="url(#f-gold)" stroke="#2a1208" stroke-width="1"/>' +
        '<path d="M-40 8 C-58 8 -78 2 -98 -4 L-100 8 C-78 16 -56 22 -36 22 Z" fill="url(#f-rust)" stroke="#1c0b08" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M-46 14 C-62 14 -78 10 -94 4" fill="none" stroke="#ffe2c2" stroke-width="1.6" opacity=".5"/>' +
        '<g transform="translate(-36 -18)"><g class="jaw">' +
        '<path d="M2 -4 C-16 -22 -40 -28 -64 -20 L-62 -8 C-40 -13 -20 -6 -4 8 Z" fill="url(#f-rust)" stroke="#1c0b08" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M-8 -9 C-24 -21 -42 -25 -60 -20" fill="none" stroke="url(#f-gold)" stroke-width="2.2" opacity=".85"/>' +
        '<circle r="4.8" fill="url(#f-gold)" stroke="#2a1208" stroke-width="1.4"/>' +
        '</g></g>' +
        '<circle r="12" fill="url(#f-gold)" stroke="#1c0b08" stroke-width="2.4"/>' +
        '<circle r="4.6" fill="#5a1e12"/>';
    }

    var upperClaw =
      '<g transform="translate(192 186)"><g class="claw claw--up">' +
      '<path d="M4 -8 C-18 -22 -42 -34 -64 -50 L-78 -38 C-54 -24 -28 -8 -2 8 Z" fill="url(#f-rust)" stroke="#1c0b08" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-6 -7 C-24 -18 -42 -30 -60 -42" fill="none" stroke="#ffe2c2" stroke-width="1.8" opacity=".5"/>' +
      '<path d="M-26 -24 C-38 -32 -50 -40 -60 -46 L-68 -36 C-56 -28 -44 -20 -32 -12 Z" fill="url(#f-white)" opacity=".86" stroke="#1c0b08" stroke-width="1.6"/>' +
      '<g transform="translate(-68 -46)">' + pincerBody() + '</g>' +
      '</g></g>';

    var lowerClaw =
      '<g transform="translate(190 256)"><g class="claw claw--low">' +
      '<path d="M2 -9 C-16 0 -36 12 -58 22 L-68 36 C-48 32 -24 20 2 10 Z" fill="url(#f-rust)" stroke="#1c0b08" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-8 -2 C-26 6 -42 16 -58 26" fill="none" stroke="#ffe2c2" stroke-width="1.8" opacity=".5"/>' +
      '<path d="M-22 6 C-34 12 -46 18 -56 24 L-62 32 C-50 26 -38 20 -26 14 Z" fill="url(#f-white)" opacity=".86" stroke="#1c0b08" stroke-width="1.6"/>' +
      '<g transform="translate(-64 34) scale(1 -1)">' + pincerBody() + '</g>' +
      '</g></g>';

    var pendulum =
      '<g transform="translate(156 252)"><g class="pend">' +
      '<circle r="7" fill="url(#f-gold)" stroke="#1c0b08" stroke-width="2"/>' +
      '<path d="M0 0 L-6 72" fill="none" stroke="#1a0a07" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M0 0 L-6 72" fill="none" stroke="url(#f-gold)" stroke-width="3.8" stroke-linecap="round"/>' +
      '<circle cx="-6" cy="78" r="18" fill="url(#f-rust)" stroke="#1c0b08" stroke-width="2.8"/>' +
      '<circle cx="-6" cy="78" r="11.5" fill="url(#f-core)"/>' +
      '<circle cx="-6" cy="78" r="18" fill="none" stroke="#ffe0a8" stroke-width="1.6" stroke-dasharray="3 5" opacity=".7"/>' +
      '<circle cx="-12" cy="72" r="3" fill="#fff8e6" opacity=".7"/>' +
      '</g></g>';

    function lockArc(dir) {
      var d = dir > 0 ? 'M-19 0 A19 19 0 0 1 19 0' : 'M-19 0 A19 19 0 0 0 19 0';
      return '<path d="' + d + '" fill="none" stroke="#1a0a07" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="url(#f-gold)" stroke-width="6.2" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#fff8e6" stroke-width="1.6" stroke-linecap="round" opacity=".8" transform="translate(-1 -1.5)"/>' +
        '<circle cx="' + (dir > 0 ? -19 : 19) + '" cy="0" r="5" fill="url(#f-gold)" stroke="#1c0b08" stroke-width="1.8"/>' +
        '<circle cx="' + (dir > 0 ? 19 : -19) + '" cy="0" r="5" fill="url(#f-gold)" stroke="#1c0b08" stroke-width="1.8"/>';
    }
    var lockUp = '<g transform="translate(34 120)"><g class="lock lock--up">' + lockArc(1) + '</g></g>';
    var lockDown = '<g transform="translate(36 308)"><g class="lock lock--down">' + lockArc(-1) + '</g></g>';

    var sparks = '<g class="sparks">' +
      [[192, 186, 0], [190, 256, 1], [334, 262, 2], [326, 292, 3]].map(function (p) {
        return '<path class="jspark" d="' + STAR + '" fill="#ffe3a8" style="--x:' + p[0] + 'px;--y:' + p[1] + 'px;--i:' + p[2] + '"/>';
      }).join('') + '</g>';

    var fx = '<g class="fx-crab">' +
      '<g transform="translate(78 204)">' +
      '<circle class="clash-core" r="14" fill="#fff6da"/>' +
      '<path class="shock-arc" d="M0 -30 A30 30 0 0 0 0 30" fill="none" stroke="#ffe9b8" stroke-width="5" stroke-linecap="round"/>' +
      '<path class="shock-arc" d="M0 -48 A48 48 0 0 0 0 48" fill="none" stroke="#ffbe6a" stroke-width="3.6" stroke-linecap="round"/>' +
      '<path class="shock-arc" d="M0 -68 A68 68 0 0 0 0 68" fill="none" stroke="#ff8f45" stroke-width="2.6" stroke-linecap="round"/>' +
      '</g>' +
      '</g>';

    var burst = '<g class="burst" transform="translate(218 228)">' +
      '<circle class="burst-core" r="26" fill="#fff6e2"/>' +
      '<g class="burst-rays">' + rays(16, 80, 118, 5, 8, '#ffbe6a', '#ffe9c4') + '</g>' +
      '<circle class="burst-ring" r="44" fill="none" stroke="#ffe9c4" stroke-width="3.2" opacity=".85"/>' +
      '</g>';

    return '<svg class="boss-svg b-0" viewBox="0 0 400 400" xmlns="' + NS + '" role="img" aria-label="铸锁双螯 · Java 并发">' +
      defs + halo('#ffb46e', '#ffe9c4') +
      '<g class="figure"><g class="actor">' + legs + chains + shell + upperClaw + lowerClaw + pendulum + lockUp + lockDown + sparks + '</g>' + fx + burst + '</g></svg>';
  }

  /* ==========================================================================
   * 06 层岩巨龟 · MySQL 索引 —— 背负三层蓝晶档案城的巨龟
   * 钴蓝 / 砂金 / 冰白；厚重梯形与低重心；顶层一颗星，底层叶片横向串联
   * ======================================================================== */
  function strataTurtle() {
    var defs = '<defs>' +
      '<linearGradient id="t-shell" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#3f7ce8"/><stop offset=".45" stop-color="#2351b4"/><stop offset="1" stop-color="#0c1c4e"/></linearGradient>' +
      '<linearGradient id="t-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6fbff"/><stop offset=".55" stop-color="#d3e6fb"/><stop offset="1" stop-color="#8fb2dd"/></linearGradient>' +
      '<linearGradient id="t-tier" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#63a0f8"/><stop offset=".45" stop-color="#2f66d4"/><stop offset="1" stop-color="#15357e"/></linearGradient>' +
      '<linearGradient id="t-head" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#bfe0ff"/><stop offset=".5" stop-color="#5d90e0"/><stop offset="1" stop-color="#1e438f"/></linearGradient>' +
      '<linearGradient id="t-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c8"/><stop offset=".5" stop-color="#ecc079"/><stop offset="1" stop-color="#9a6a2a"/></linearGradient>' +
      '<radialGradient id="t-aura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7fc8ff" stop-opacity=".62"/><stop offset=".55" stop-color="#3f8cff" stop-opacity=".22"/><stop offset="1" stop-color="#3f8cff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="t-core" cx=".42" cy=".38" r=".66"><stop offset="0" stop-color="#ffffff"/><stop offset=".36" stop-color="#c9f1ff"/><stop offset=".72" stop-color="#4fa8ff"/><stop offset="1" stop-color="#17409c"/></radialGradient>' +
      '<linearGradient id="t-beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#a9e2ff"/><stop offset=".72" stop-color="#3f9bff" stop-opacity=".8"/><stop offset="1" stop-color="#2f6fe0" stop-opacity="0"/></linearGradient>' +
      fGlow('t-glow', 4) + fBlur('t-blur', 3) +
      '</defs>';

    function leg(x, y, w, h) {
      var b = y + h;
      return '<g class="leg">' +
        '<path d="M' + x + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w - 6) + ' ' + b + ' L' + (x - 8) + ' ' + b + ' Z" fill="url(#t-shell)" stroke="#071430" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M' + (x + 5) + ' ' + (y + 6) + ' L' + (x + w - 8) + ' ' + (y + 6) + ' L' + (x + w - 13) + ' ' + (b - 8) + ' L' + (x + 1) + ' ' + (b - 8) + ' Z" fill="#8fc0ff" opacity=".22"/>' +
        '<path d="M' + (x - 6) + ' ' + (b - 18) + ' L' + (x - 28) + ' ' + (b - 9) + ' L' + (x - 6) + ' ' + (b - 2) + ' Z" fill="url(#t-gold)" stroke="#3a2408" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M' + (x - 2) + ' ' + (b - 26) + ' L' + (x - 20) + ' ' + (b - 18) + ' L' + (x - 2) + ' ' + (b - 12) + ' Z" fill="url(#t-ice)" stroke="#0a1c44" stroke-width="1.4" stroke-linejoin="round"/>' +
        '</g>';
    }
    var farLegs = '<g opacity=".74">' + leg(156, 328, 34, 36) + leg(300, 328, 34, 36) + '</g>';
    var nearLegs = leg(124, 332, 44, 42) + leg(276, 332, 44, 42);

    var tail = '<path class="tail" d="M340 314 L376 330 L342 338 Z" fill="url(#t-shell)" stroke="#071430" stroke-width="2.8" stroke-linejoin="round"/>';

    var studsSvg = [[132, 331], [164, 339], [196, 344], [228, 345], [260, 344], [292, 340], [322, 332]].map(function (p) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2" fill="url(#t-gold)" stroke="#3a2408" stroke-width="1.2"/>';
    }).join('');

    var shell =
      '<g class="shell">' +
      '<path d="M106 306 C106 256 150 224 226 220 C302 224 348 256 348 306 C348 336 300 352 226 352 C152 352 106 336 106 306 Z" fill="url(#t-shell)" stroke="#071430" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M114 300 C144 272 190 260 228 258 C270 260 316 274 342 300" fill="none" stroke="#9cc6ff" stroke-width="2.2" opacity=".35"/>' +
      '<path d="M154 234 C142 272 138 312 146 340 M204 222 C196 268 196 316 202 350 M262 222 C272 268 276 314 270 348" fill="none" stroke="#0a1c48" stroke-width="2.4" opacity=".6"/>' +
      '<path d="M112 322 C160 350 296 352 342 320" fill="none" stroke="url(#t-gold)" stroke-width="3.4" opacity=".8"/>' +
      '<g>' + studsSvg + '</g>' +
      '<g class="cracks" fill="none" stroke="#c9ecff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path class="crack" d="M180 244 L196 262 L188 276 L208 292"/>' +
      '<path class="crack" d="M264 262 L250 278 L262 296 L254 316"/>' +
      '<path class="crack" d="M204 300 L222 314 L218 332"/>' +
      '</g>' +
      '</g>';

    var head = '<g transform="translate(130 300)"><g class="head">' +
      '<path d="M0 -10 C-16 -14 -32 -20 -46 -27 L-34 8 C-22 8 -8 10 8 16 Z" fill="url(#t-head)" stroke="#071430" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M-38 -28 C-58 -32 -82 -26 -94 -12 C-102 -2 -98 12 -82 18 C-62 26 -34 22 -22 6 L-22 -16 Z" fill="url(#t-head)" stroke="#071430" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-86 12 C-68 22 -42 22 -26 14 L-28 22 C-46 30 -72 28 -88 20 Z" fill="url(#t-ice)" opacity=".9" stroke="#071430" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M-92 3 C-80 7 -68 7 -58 3" fill="none" stroke="#071430" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M-62 -26 C-50 -22 -40 -14 -34 -4" fill="none" stroke="#cfe9ff" stroke-width="2" opacity=".55" stroke-linecap="round"/>' +
      '<g class="eye" transform="translate(-68 -10)"><circle r="7.6" fill="#0a1c44" stroke="url(#t-gold)" stroke-width="2"/><circle class="pupil" r="3.6" fill="#ffe9b8"/><circle cx="1.2" cy="-1.2" r="1.4" fill="#fffdf2"/></g>' +
      '<circle cx="-92" cy="-5" r="1.8" fill="#0a1c44"/>' +
      '</g></g>';

    function tier(k, cy, wb, wt, h, topH, nWin) {
      var face = 'M' + (-wb) + ' 0 L' + (-wt) + ' ' + (-h) + ' L' + wt + ' ' + (-h) + ' L' + wb + ' 0 Z';
      var top = 'M' + (-wt) + ' ' + (-h) + ' L' + (-wt + 8) + ' ' + (-h - topH) + ' L' + (wt - 8) + ' ' + (-h - topH) + ' L' + wt + ' ' + (-h) + ' Z';
      var wins = '';
      for (var i = 0; i < nWin; i++) {
        var wx = nWin === 1 ? 0 : -wt * 0.5 + i * (wt / (nWin - 1)) - 5;
        wins += '<path class="tier__win" d="M' + n(wx) + ' ' + (-h + 7) + ' h10 v9 h-10 Z" fill="url(#t-gold)" stroke="#3a2408" stroke-width="1" style="--w:' + (i + (k - 1) * 2) + '"/>';
      }
      return '<g transform="translate(228 ' + cy + ')"><g class="tier tier--' + k + '" style="--t:' + (k - 1) + '">' +
        '<path d="' + face + '" fill="url(#t-tier)" stroke="#071430" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M' + (-wb) + ' 0 L' + (-wt) + ' ' + (-h) + ' L' + (-wt + wt * 0.5) + ' ' + (-h) + ' L' + (-wb + wb * 0.5) + ' 0 Z" fill="#9ccbff" opacity=".2"/>' +
        '<path d="M' + n(wt * 0.34) + ' ' + (-h) + ' L' + n(wb * 0.36) + ' 0" fill="none" stroke="#071430" stroke-width="2" opacity=".45"/>' +
        '<path d="' + top + '" fill="url(#t-ice)" stroke="#071430" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M' + (-wt) + ' ' + (-h) + ' H' + wt + '" fill="none" stroke="#f0faff" stroke-width="2.2" opacity=".75"/>' +
        wins +
        '<path class="tier__glint" d="M' + (-wb + 6) + ' -3 L' + (-wt + 5) + ' ' + (-h + 3) + ' L' + (wt - 6) + ' ' + (-h + 3) + '" fill="none" stroke="#d9f1ff" stroke-width="2.2" opacity=".5" stroke-linecap="round"/>' +
        '</g></g>';
    }

    var leafNodes = [156, 182, 208, 234, 260, 286].map(function (x, i) {
      return '<g transform="translate(' + x + ' 216)"><path class="leaf-node" d="M0 -6.5 L8 0 L0 6.5 L-8 0 Z" fill="url(#t-gold)" stroke="#3a2408" stroke-width="1.4" style="--i:' + i + '"/></g>';
    }).join('');
    var leafChain = '<g class="leaf-chain">' +
      '<path d="M142 216 H300" fill="none" stroke="#eaf6ff" stroke-width="1.8" opacity=".55" stroke-dasharray="3 3"/>' + leafNodes + '</g>';

    var cityStar = '<g transform="translate(228 100)"><g class="city-star">' +
      '<circle r="30" fill="url(#t-aura)"/>' +
      '<path d="M-12 24 L-2 12 M12 24 L2 12" fill="none" stroke="url(#t-gold)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<circle r="18" fill="none" stroke="#dff3ff" stroke-width="1.4" stroke-dasharray="3 4" opacity=".7"/>' +
      '<path class="star" d="M0 -15 Q2 -2 15 0 Q2 2 0 15 Q-2 2 -15 0 Q-2 -2 0 -15 Z" fill="url(#t-gold)" stroke="#3a2408" stroke-width="1.4"/>' +
      '<path d="M0 -6 Q1 -1 6 0 Q1 1 0 6 Q-1 1 -6 0 Q-1 -1 0 -6 Z" fill="#fffdf2"/>' +
      '</g></g>';

    var city = '<g class="city">' +
      tier(1, 224, 84, 72, 30, 8, 3) +
      tier(2, 190, 58, 48, 30, 8, 3) +
      tier(3, 156, 36, 28, 28, 7, 2) +
      leafChain +
      '</g>' + cityStar;

    var fx = '<g class="fx-sweep">' +
      '<rect class="sweep-beam" x="6" y="186" width="142" height="7" rx="3.5" fill="url(#t-beam)" style="--i:0"/>' +
      '<rect class="sweep-beam" x="6" y="199" width="142" height="6" rx="3" fill="url(#t-beam)" style="--i:1"/>' +
      '<rect class="sweep-beam" x="6" y="212" width="142" height="5" rx="2.5" fill="url(#t-beam)" style="--i:2"/>' +
      '<circle class="muzzle-flash" cx="148" cy="202" r="13" fill="#eaf7ff"/>' +
      '</g>';

    var burst = '<g class="burst" transform="translate(228 204)">' +
      '<circle class="burst-core" r="26" fill="#f2fbff"/>' +
      '<g class="burst-rays">' + rays(16, 84, 122, 5, 8, '#8fd4ff', '#ffe2a6') + '</g>' +
      '<circle class="burst-ring" r="46" fill="none" stroke="#eaf6ff" stroke-width="3.2" opacity=".85"/>' +
      '</g>';

    return '<svg class="boss-svg b-1" viewBox="0 0 400 400" xmlns="' + NS + '" role="img" aria-label="层岩巨龟 · MySQL 索引">' +
      defs + halo('#7fc8ff', '#ffe2a6') +
      '<g class="figure"><g class="actor">' + farLegs + nearLegs + tail + shell + head + city + fx + '</g>' + burst + '</g></svg>';
  }

  /* ==========================================================================
   * 07 万枝信使 · Spring 事件 —— 白釉金属与绿晶枝条的星鹿
   * 孔雀绿 / 月白 / 琥珀；非对称树冠鹿角，三枚可拆卸小铃；细长身躯
   * ======================================================================== */
  function branchMessenger() {
    var defs = '<defs>' +
      '<linearGradient id="m-body" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#f8fffb"/><stop offset=".5" stop-color="#d6f2e6"/><stop offset="1" stop-color="#7fb3a4"/></linearGradient>' +
      '<linearGradient id="m-crystal" gradientUnits="userSpaceOnUse" x1="0" y1="16" x2="0" y2="126"><stop offset="0" stop-color="#d9fff0"/><stop offset=".45" stop-color="#4fe0b4"/><stop offset="1" stop-color="#0e6f5e"/></linearGradient>' +
      '<linearGradient id="m-amber" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset=".5" stop-color="#ffbd5c"/><stop offset="1" stop-color="#a25f1a"/></linearGradient>' +
      '<radialGradient id="m-core" cx=".4" cy=".36" r=".68"><stop offset="0" stop-color="#ffffff"/><stop offset=".34" stop-color="#ffe6a4"/><stop offset=".7" stop-color="#ffab45"/><stop offset="1" stop-color="#a55a18"/></radialGradient>' +
      '<radialGradient id="m-aura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".7"/><stop offset=".55" stop-color="#ffb45c" stop-opacity=".22"/><stop offset="1" stop-color="#ffb45c" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="m-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9ff5d2" stop-opacity=".6"/><stop offset="1" stop-color="#3fd2a4" stop-opacity="0"/></radialGradient>' +
      fGlow('m-glowf', 3.2) + fBlur('m-blur', 3) +
      '</defs>';

    function leg(d, jx, jy, hoof, dim) {
      return '<g class="leg"' + (dim ? ' opacity=".72"' : '') + '>' +
        '<path d="' + d + '" fill="none" stroke="#06231f" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="' + d + '" fill="none" stroke="url(#m-body)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="' + jx + '" cy="' + jy + '" r="5" fill="url(#m-amber)" stroke="#2a1806" stroke-width="1.6"/>' +
        '<circle cx="' + (jx - 1.3) + '" cy="' + (jy - 1.3) + '" r="1.4" fill="#fff6da"/>' +
        '<path d="M' + (hoof[0] - 7) + ' ' + (hoof[1] - 3) + ' L' + (hoof[0] + 6) + ' ' + (hoof[1] - 1) + ' L' + (hoof[0] + 5) + ' ' + (hoof[1] + 9) + ' L' + (hoof[0] - 9) + ' ' + (hoof[1] + 7) + ' Z" fill="url(#m-amber)" stroke="#2a1806" stroke-width="1.8" stroke-linejoin="round"/>' +
        '</g>';
    }
    var legs =
      leg('M166 262 L146 298 L152 342', 146, 298, [152, 342], true) +
      leg('M224 274 L242 304 L228 344', 242, 304, [228, 344], true) +
      leg('M184 258 L200 288 L178 304', 200, 288, [178, 304], false) +
      leg('M240 266 L266 292 L272 326', 266, 292, [272, 326], false);

    var deer =
      '<g class="deer">' +
      /* 尾叶 */
      '<path d="M246 250 C260 240 274 234 288 234 C280 248 266 256 250 260 Z" fill="url(#m-crystal)" stroke="#06231f" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M248 258 C262 254 274 256 284 262 C272 270 258 270 248 264 Z" fill="url(#m-body)" stroke="#06231f" stroke-width="2" stroke-linejoin="round"/>' +
      /* 躯干与颈 */
      '<path d="M156 208 C176 190 212 192 232 212 C250 230 254 256 246 276 C226 288 194 284 176 264 C160 248 152 226 156 208 Z" fill="url(#m-body)" stroke="#06231f" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M172 214 C190 202 214 206 228 222" fill="none" stroke="#8fe9cf" stroke-width="1.8" opacity=".7" stroke-linecap="round"/>' +
      '<path d="M186 268 C204 280 224 280 238 270" fill="none" stroke="#52c7a6" stroke-width="2" opacity=".65" stroke-linecap="round"/>' +
      '<path d="M156 212 C142 196 132 172 128 148 L152 142 C158 166 168 186 182 202 Z" fill="url(#m-body)" stroke="#06231f" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M144 196 C136 178 132 164 130 152" fill="none" stroke="#52c7a6" stroke-width="1.8" opacity=".7" stroke-linecap="round"/>' +
      /* 头（枢轴在颈顶） */
      '<g transform="translate(140 146)"><g class="head">' +
      '<path d="M-26 -34 C-22 -50 -8 -60 6 -62 C4 -48 -6 -36 -18 -30 Z" fill="url(#m-crystal)" stroke="#06231f" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M-18 -38 C-14 -48 -4 -54 2 -56" fill="none" stroke="#eafff6" stroke-width="1.4" opacity=".7" stroke-linecap="round"/>' +
      '<path d="M-8 2 C-24 10 -48 4 -60 -10 C-68 -22 -62 -34 -48 -38 C-34 -42 -18 -36 -8 -22 L-6 -10 Z" fill="url(#m-body)" stroke="#06231f" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M-60 -10 C-66 -18 -68 -24 -64 -28 L-44 -24 L-40 -10 Z" fill="#e9fff7" opacity=".6"/>' +
      '<g class="eye" transform="translate(-40 -22)"><circle r="5.8" fill="#093a33" stroke="#ffe6a8" stroke-width="1.6"/><circle class="pupil" r="2.7" fill="#ffd27a"/><circle cx="1" cy="-1" r="1.1" fill="#fffdf2"/></g>' +
      '<circle cx="-60" cy="-14" r="2" fill="#0f6f62"/>' +
      '</g></g>' +
      '</g>';

    /* 鹿角：非对称树冠 */
    var antlers = [
      ['M118 112 C112 92 118 72 132 58', 7],
      ['M118 90 C104 80 94 68 86 50 C84 44 82 40 78 34', 5],
      ['M94 68 C90 58 88 50 91 38', 3.4],
      ['M132 58 C136 44 142 32 152 24', 5],
      ['M136 46 C148 40 160 36 170 28', 3.4],
      ['M134 62 C160 54 186 54 212 44 C232 36 250 32 268 24', 5.5],
      ['M186 53 C202 60 220 62 238 54', 3.4],
      ['M212 44 C224 38 238 34 252 30', 3.4],
      ['M140 70 C160 76 180 80 200 78', 4],
      ['M172 78 C186 86 198 88 214 86', 3]
    ];
    var antlerSvg = '<g class="antlers" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<g stroke="#06231f">' + antlers.map(function (p) { return '<path d="' + p[0] + '" stroke-width="' + (p[1] + 4) + '"/>'; }).join('') + '</g>' +
      '<g stroke="url(#m-crystal)">' + antlers.map(function (p) { return '<path d="' + p[0] + '" stroke-width="' + p[1] + '"/>'; }).join('') + '</g>' +
      '</g>';

    var leafSpec = [
      [78, 34, -24], [91, 38, 10], [152, 24, 8], [170, 28, 26], [268, 24, 30],
      [252, 30, -12], [238, 54, 44], [214, 86, 66], [200, 78, 52]
    ];
    var leafSvg = '<g class="leaves">' + leafSpec.map(function (p, i) {
      var tx = 18 + (i % 4) * 10 + (i % 2 ? 10 : 0);
      var ty = -38 - (i % 3) * 14 - (i % 2 ? 8 : 0);
      var rot = 80 + i * 37;
      return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><path class="twig-leaf" d="M0 -8 L6 0 L0 9 L-6 0 Z" fill="' + (i % 2 ? '#5fe3bb' : '#c9ffec') + '" stroke="#06231f" stroke-width="1.4" stroke-linejoin="round" style="--i:' + i + ';--rot0:' + p[2] + 'deg;--tx:' + tx + 'px;--ty:' + ty + 'px;--rot:' + rot + 'deg"/>' +
        (i === 4 ? '<path d="M0 6 C2 10 4 12 8 14" fill="none" stroke="#bfe8da" stroke-width="2" stroke-linecap="round"/>' : '') + '</g>';
    }).join('') + '</g>';

    function bell(bx, by, topY, k) {
      return '<g transform="translate(' + bx + ' ' + by + ')"><g class="bell" style="--i:' + k + ';transform-origin:0 ' + topY + 'px">' +
        '<path d="M0 ' + topY + ' L0 -7" fill="none" stroke="#e9c27c" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path class="bell__body" d="M-9 -6 C-9 2 -12 6 -12 9 L12 9 C12 6 9 2 9 -6 C9 -12 -9 -12 -9 -6 Z" fill="url(#m-amber)" stroke="#2a1806" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M-6 -1 C-4 4 -4 6 -5 8" fill="none" stroke="#fff6da" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>' +
        '<circle class="bell__clap" cx="0" cy="12" r="3" fill="#ffe9b8" stroke="#2a1806" stroke-width="1.2"/>' +
        '<circle cx="0" cy="-11" r="2.4" fill="none" stroke="#ffe6a8" stroke-width="1.6"/>' +
        '</g></g>';
    }
    var bells = '<g class="bells">' + bell(98, 94, -21, 0) + bell(162, 84, -28, 1) + bell(232, 66, -28, 2) + '</g>';

    var veins = '<g class="veins" fill="none" stroke="#86f7d2" stroke-width="2.4" stroke-linecap="round" filter="url(#m-glowf)">' +
      '<path class="vein" d="M172 222 C162 204 148 178 134 150 C128 136 122 124 116 112" style="--i:0"/>' +
      '<path class="vein" d="M118 112 C112 92 118 72 132 58 C142 50 148 40 152 28" style="--i:1"/>' +
      '<path class="vein" d="M134 60 C158 54 182 54 206 46 C226 40 246 32 264 26" style="--i:2"/>' +
      '<path class="vein" d="M118 90 C106 80 96 68 88 50" style="--i:3"/>' +
      '</g>';

    var chest = '<g transform="translate(172 222)">' +
      '<circle class="chest-aura" r="28" fill="url(#m-aura)"/>' +
      '<g class="chest-core"><circle r="8" fill="url(#m-core)" stroke="#2a1806" stroke-width="2"/><circle r="13" fill="none" stroke="#ffe6a8" stroke-width="1.6" stroke-dasharray="3 4"/></g>' +
      '</g>';

    var fx = '<g class="fx-bell">' +
      [[98, 94, 0], [162, 84, 1], [232, 66, 2]].map(function (p) {
        return '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' +
          '<circle class="bell-wave" r="14" fill="none" stroke="#ffe3a6" stroke-width="3.6" style="--i:' + p[2] + '"/>' +
          '<circle class="bell-wave bell-wave--b" r="14" fill="none" stroke="#9ff5d2" stroke-width="2.4" style="--i:' + p[2] + '"/>' +
          '</g>';
      }).join('') + '</g>';

    var burst = '<g class="burst" transform="translate(188 116)">' +
      '<circle class="burst-core" r="24" fill="#f4fff9"/>' +
      '<g class="burst-rays">' + rays(16, 82, 118, 5, 8, '#9ff5d2', '#ffe6a8') + '</g>' +
      '<circle class="burst-ring" r="42" fill="none" stroke="#eafff6" stroke-width="3.2" opacity=".85"/>' +
      '</g>';

    return '<svg class="boss-svg b-2" viewBox="0 0 400 400" xmlns="' + NS + '" role="img" aria-label="万枝信使 · Spring 事件">' +
      defs + halo('#8aefbc', '#ffe6a8') +
      '<g class="figure"><g class="actor">' + legs + deer + antlers + leafSvg + bells + veins + chest + fx + '</g>' + burst + '</g></svg>';
  }

  /* ==========================================================================
   * 08 暮色列车 · Redis 缓存 —— 沿弯月轨道疾驰的幽紫星际列车
   * 紫罗兰 / 银白 / 玫红；车头朝左，三节水晶车厢向右上渐小；尾灯为沙漏
   * ======================================================================== */
  function duskTrain() {
    var defs = '<defs>' +
      '<linearGradient id="r-loco" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#9a70ff"/><stop offset=".45" stop-color="#5b36bf"/><stop offset="1" stop-color="#22125c"/></linearGradient>' +
      '<linearGradient id="r-silver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcff"/><stop offset=".5" stop-color="#c6cdee"/><stop offset="1" stop-color="#7b86b8"/></linearGradient>' +
      '<linearGradient id="r-coach" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#c3a8ff"/><stop offset=".45" stop-color="#7a55e2"/><stop offset="1" stop-color="#35217e"/></linearGradient>' +
      '<linearGradient id="r-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0f8"/><stop offset=".5" stop-color="#ff9cc4"/><stop offset="1" stop-color="#b83a72"/></linearGradient>' +
      '<radialGradient id="r-rose" cx=".42" cy=".38" r=".68"><stop offset="0" stop-color="#fff6fb"/><stop offset=".4" stop-color="#ffb0d2"/><stop offset=".8" stop-color="#e0488a"/><stop offset="1" stop-color="#7a1c48"/></radialGradient>' +
      '<radialGradient id="r-aura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff9cc4" stop-opacity=".7"/><stop offset=".55" stop-color="#c56bff" stop-opacity=".24"/><stop offset="1" stop-color="#8a5cff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="r-beam" gradientUnits="userSpaceOnUse" x1="46" y1="300" x2="-30" y2="300"><stop offset="0" stop-color="#fff4fa"/><stop offset=".4" stop-color="#ff9cc4"/><stop offset="1" stop-color="#ff6fae" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="r-track" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dfe4ff"/><stop offset=".5" stop-color="#9aa6e0"/><stop offset="1" stop-color="#5d4aa8"/></linearGradient>' +
      fGlow('r-glow', 4) + fBlur('r-blur', 3) +
      '</defs>';

    var railD = 'M4 356 C90 358 190 352 246 306 C292 268 326 222 360 186 C374 170 386 156 398 140';
    var studs = [[50, 355.4], [110, 354.6], [166, 348.6], [212, 333], [250, 302], [286, 266], [318, 230], [346, 196], [372, 166], [390, 146]].map(function (p) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2"/>';
    }).join('');
    var track = '<g class="track">' +
      '<path d="M16 374 C126 362 238 322 324 244 C352 218 376 186 396 150 L398 166 C372 210 330 254 274 296 C206 340 112 372 20 386 Z" fill="url(#r-track)" opacity=".2"/>' +
      '<path d="' + railD + '" fill="none" stroke="#140a33" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="' + railD + '" fill="none" stroke="url(#r-track)" stroke-width="4.6" stroke-linecap="round"/>' +
      '<path d="M8 366 C96 368 196 362 252 316 C298 278 332 232 366 196 C380 180 392 166 400 152" fill="none" stroke="#c9b8ff" stroke-width="2.4" opacity=".5" stroke-dasharray="14 8"/>' +
      '<g fill="#f4f6ff" opacity=".75">' + studs + '</g>' +
      '</g>';

    function coach(k, cx, cy, rot, w, h) {
      var winW = k === 3 ? 10 : 14, winH = k === 3 ? 9 : 12;
      var wins = [-w * 0.44, w * 0.3].map(function (wx, i) {
        return '<rect class="win" x="' + n(wx) + '" y="' + n(-h * 0.48) + '" width="' + winW + '" height="' + winH + '" rx="4" fill="url(#r-glass)" stroke="#2a1660" stroke-width="1.4" style="--w:' + (i + (k - 1) * 2) + '"/>';
      }).join('');
      var wheels = [-w * 0.55, w * 0.55].map(function (wx) {
        var wr = k === 3 ? 6 : 7;
        return '<circle cx="' + n(wx) + '" cy="' + (h + 5) + '" r="' + wr + '" fill="#241556" stroke="url(#r-silver)" stroke-width="2.4"/>' +
          '<circle cx="' + n(wx) + '" cy="' + (h + 5) + '" r="2.2" fill="#e9d9ff"/>';
      }).join('');
      return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')"><g class="coach coach--' + k + '">' +
        '<path d="M' + (-w - 3) + ' ' + (h - 2) + ' H' + (w + 3) + '" fill="none" stroke="#e9d9ff" stroke-width="2.4" opacity=".55" stroke-linecap="round"/>' +
        '<path d="M' + (-w + 6) + ' ' + (-h) + ' L0 ' + (-h - 12) + ' L' + (w - 6) + ' ' + (-h) + ' Z" fill="url(#r-silver)" stroke="#140a33" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M' + (-w) + ' ' + (-h + 2) + ' L' + (-w + 4) + ' ' + (-h) + ' L' + (w - 4) + ' ' + (-h) + ' L' + w + ' ' + (-h + 2) + ' L' + (w - 2) + ' ' + h + ' L' + (-w + 2) + ' ' + h + ' Z" fill="url(#r-coach)" stroke="#140a33" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M' + (-w + 6) + ' ' + (-h + 5) + ' V' + (h - 4) + '" fill="none" stroke="#f0e8ff" stroke-width="2" opacity=".45" stroke-linecap="round"/>' +
        '<path d="M' + (-w + 3) + ' ' + (h - 4) + ' H' + (w - 3) + ' M' + (-w + 3) + ' ' + (-h + 3) + ' H' + (w - 3) + '" fill="none" stroke="#ffb6d6" stroke-width="1.8" opacity=".7" stroke-linecap="round"/>' +
        wins +
        '<circle class="lamp-dot" cx="' + (-w + 3) + '" cy="' + (h - 10) + '" r="2.2" fill="#ffb6d6" style="--w:' + (k - 1) + '"/>' +
        wheels +
        '</g></g>';
    }
    var coach3 = coach(3, 298, 228, -32, 26, 16);
    var coach2 = coach(2, 238, 276, -22, 31, 19);
    var coach1 = coach(1, 172, 305, -8, 36, 22);

    var couples = '<g class="couples" fill="none" stroke="#e2dcff" stroke-width="4" stroke-linecap="round">' +
      '<path class="couple" d="M132 310 L146 310"/>' +
      '<path class="couple" d="M206 300 L220 290"/>' +
      '<path class="couple" d="M266 264 L278 240"/>' +
      '</g>';

    var loco = '<g class="loco">' +
      '<g class="loco-ghost" fill="none" stroke="#ffb6d6" stroke-width="2.4">' +
      '<path d="M60 304 C62 284 82 276 112 276 L152 280 L156 328 L64 328 Z" opacity=".55"/>' +
      '<path d="M82 304 C84 284 104 276 134 276 L174 280 L178 328 L86 328 Z" opacity=".3"/>' +
      '</g>' +
      '<path d="M38 304 C40 280 64 270 102 270 L110 280 L110 330 L54 330 C44 324 36 316 38 304 Z" fill="url(#r-loco)" stroke="#140a33" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M104 276 L142 278 L146 330 L102 332 Z" fill="url(#r-loco)" stroke="#140a33" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M100 274 L146 276 L144 266 L104 264 Z" fill="url(#r-silver)" stroke="#140a33" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path class="win" d="M112 284 L130 285 L130 302 L112 302 Z" fill="url(#r-glass)" stroke="#2a1660" stroke-width="1.6" style="--w:0"/>' +
      '<path d="M64 273 C58 292 58 312 64 329 M88 271 C82 290 82 314 88 330" fill="none" stroke="#e2d8ff" stroke-width="2" opacity=".5"/>' +
      '<path d="M42 306 C60 296 88 294 108 296" fill="none" stroke="#f0e8ff" stroke-width="2.6" opacity=".6" stroke-linecap="round"/>' +
      '<path d="M38 304 L18 318 L24 332 L54 330 Z" fill="url(#r-silver)" stroke="#140a33" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M84 270 L88 250 L104 250 L106 270 Z" fill="url(#r-loco)" stroke="#140a33" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M82 250 L108 250 L105 243 L85 243 Z" fill="url(#r-silver)" stroke="#140a33" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M112 270 C112 260 128 260 128 270 Z" fill="url(#r-silver)" stroke="#140a33" stroke-width="2"/>' +
      '<g transform="translate(86 338)"><g class="wheel wheel--main">' +
      '<circle r="16" fill="#1a1046" stroke="url(#r-silver)" stroke-width="3.4"/>' +
      '<g stroke="#cfc4ff" stroke-width="2.2" opacity=".8"><path d="M0 -11 V11 M-11 0 H11 M-7.8 -7.8 L7.8 7.8 M7.8 -7.8 L-7.8 7.8"/></g>' +
      '<circle r="4" fill="url(#r-silver)"/>' +
      '</g></g>' +
      '<g transform="translate(128 340)"><g class="wheel wheel--small">' +
      '<circle r="11" fill="#1a1046" stroke="url(#r-silver)" stroke-width="3"/>' +
      '<path d="M0 -7 V7 M-7 0 H7" stroke="#cfc4ff" stroke-width="2" opacity=".8"/>' +
      '<circle r="3" fill="url(#r-silver)"/>' +
      '</g></g>' +
      '<path d="M86 338 L128 340" fill="none" stroke="#d9d0ff" stroke-width="3" stroke-linecap="round"/>' +
      '<g transform="translate(46 300)"><g class="lamp">' +
      '<circle r="14" fill="url(#r-aura)"/>' +
      '<circle r="6.6" fill="url(#r-rose)" stroke="#2a1030" stroke-width="2"/>' +
      '<circle cx="-1.6" cy="-1.8" r="2" fill="#fff6fb"/>' +
      '</g></g>' +
      '<g class="puffs" fill="#e9e2ff">' +
      '<circle class="puff" cx="96" cy="236" r="5" style="--i:0"/>' +
      '<circle class="puff" cx="92" cy="228" r="4" style="--i:1"/>' +
      '<circle class="puff" cx="100" cy="232" r="3.4" style="--i:2"/>' +
      '</g>' +
      '</g>';

    var hourglass = '<g class="hourglass-wrap" transform="translate(340 196)">' +
      '<circle class="hg-aura" r="26" fill="url(#r-aura)"/>' +
      '<path class="hg-arm" d="M-22 20 L-6 8" fill="none" stroke="url(#r-silver)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<g class="hourglass">' +
      '<path d="M-8 -14 C-8 -5 -2 -2 0 0 C-2 2 -8 5 -8 14 H8 C8 5 2 2 0 0 C2 -2 8 -5 8 -14 Z" fill="#2a1550" stroke="#e2d4ff" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path class="sand-top" d="M-6 -12 C-6 -6 -2 -3 0 -1 C2 -3 6 -6 6 -12 Z" fill="url(#r-rose)"/>' +
      '<path class="sand-bot" d="M-6.4 13 C-4 7 4 7 6.4 13 Z" fill="url(#r-rose)"/>' +
      '<path class="sand-stream" d="M0 0 V11" fill="none" stroke="#ffd0e2" stroke-width="1.6" stroke-dasharray="1.6 2.2"/>' +
      '<path d="M-12 -16 H12 M-12 16 H12" fill="none" stroke="url(#r-silver)" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M-10 -16 V-10 M10 -16 V-10 M-10 16 V10 M10 16 V10" fill="none" stroke="url(#r-silver)" stroke-width="2" stroke-linecap="round"/>' +
      '</g>' +
      '</g>';

    var fx = '<g class="fx-train">' +
      '<path class="loco-beam" d="M34 300 L0 280 L0 320 Z" fill="url(#r-beam)"/>' +
      '<g transform="translate(34 300)"><g class="loco-flare">' +
      '<circle r="30" fill="url(#r-aura)"/>' +
      rays(8, 30, 46, 2.4, 4.2, '#ff9cc4', '#ffe9f5') +
      '<circle r="9" fill="#fff4fa"/>' +
      '</g></g>' +
      '<g class="speed-lines" fill="none" stroke-linecap="round">' +
      '<path class="dash" d="M170 288 H252" stroke="#ffb6d6" stroke-width="3" style="--i:0"/>' +
      '<path class="dash" d="M182 302 H262" stroke="#f4f0ff" stroke-width="2.4" style="--i:1"/>' +
      '<path class="dash" d="M164 316 H240" stroke="#b79bff" stroke-width="3" style="--i:2"/>' +
      '<path class="dash" d="M196 278 H258" stroke="#ffb6d6" stroke-width="2" style="--i:3"/>' +
      '</g>' +
      '<circle class="light-point" cx="36" cy="304" r="9" fill="#fff2f9"/>' +
      '</g>';

    var burst = '<g class="burst" transform="translate(46 303)">' +
      '<circle class="burst-core" r="24" fill="#fff4fa"/>' +
      '<g class="burst-rays">' + rays(14, 80, 116, 5, 8, '#ff9cc4', '#e9dcff') + '</g>' +
      '<circle class="burst-ring" r="42" fill="none" stroke="#ffe6f2" stroke-width="3.2" opacity=".85"/>' +
      '</g>';

    return '<svg class="boss-svg b-3" viewBox="0 0 400 400" xmlns="' + NS + '" role="img" aria-label="暮色列车 · Redis 缓存">' +
      defs + halo('#c9a6ff', '#ffb6d6') +
      '<g class="figure"><g class="actor">' + track + hourglass + couples + coach3 + coach2 + coach1 + loco + fx + '</g>' + burst + '</g></svg>';
  }

  var builders = [forgeClaw, strataTurtle, branchMessenger, duskTrain];

  var bosses = [
    { index: 0, no: '05', slug: 'forge-claw', name: '铸锁双螯', epithet: 'Java 并发', region: '星港船坞', accent: '#ffb46e', accent2: '#ffe9c4', tag: '常规首领 · Java 并发', hidden: false },
    { index: 1, no: '06', slug: 'strata-turtle', name: '层岩巨龟', epithet: 'MySQL 索引', region: '层岩回廊', accent: '#7fc8ff', accent2: '#ffe2a6', tag: '常规首领 · MySQL 索引', hidden: false },
    { index: 2, no: '07', slug: 'branch-messenger', name: '万枝信使', epithet: 'Spring 事件', region: '翠枝星原', accent: '#8aefbc', accent2: '#ffe6a8', tag: '常规首领 · Spring 事件', hidden: false },
    { index: 3, no: '08', slug: 'dusk-train', name: '暮色列车', epithet: 'Redis 缓存', region: '暮色月台', accent: '#c9a6ff', accent2: '#ffb6d6', tag: '常规首领 · Redis 缓存', hidden: false }
  ];

  function render(i) {
    var idx = Math.max(0, Math.min(builders.length - 1, Number(i) || 0));
    return builders[idx]();
  }

  window.StarBossArt = { bosses: bosses, render: render };
})();
