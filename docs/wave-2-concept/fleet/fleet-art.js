/* ============================================================================
 * 星海拾忆 · 战机与小怪美术生成器（STAR FLEET · WAVE 3）
 * 委托：docs/star-fleet-art.md
 * 400 × 400 视口 · 透明底 · 纯内联 SVG · 零位图、零外部依赖
 * 战机三型（朝右）：f-swallow 折光燕 / f-hammer 星槌 / f-weaver 织星梭
 * 小怪十二只（朝左）：m-chain 断链虫 / m-mist 雾隐侦察机 / m-stack 栈影 /
 *   m-ghost 幽灵进程 / m-hunter 索引猎手 / m-lattice 晶格哨兵 / m-eclipse 日蚀兽 /
 *   m-jelly 数据水母 / m-swarm 空指针蜂群 / m-tide 潮汐机甲 /
 *   m-mantis 镜像螳螂 / m-sat 失序卫星
 * 暴露：window.StarFleetArt
 *   = { fighters, minions, renderFighter(i), renderMinion(i), render(kind, i),
 *       get(kind, id) → { meta, svg } }
 * 约定：分组 class 保留 hull / joint / muzzle / core / debris；炮口与命中中心
 *   写在 <svg data-muzzle="x,y" data-hit="x,y"> 及 .mk 标记层；特效与碎片层挂 .fx。
 * ========================================================================== */
(function () {
  'use strict';

  var n = function (v) { return Math.round(v * 10) / 10; };
  var rad = function (d) { return d * Math.PI / 180; };
  function polar(cx, cy, r, deg) {
    return [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  }
  function stops(st) {
    return st.map(function (s) {
      return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>';
    }).join('');
  }
  function lg(id, x1, y1, x2, y2, st) {
    return '<linearGradient id="' + id + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + stops(st) + '</linearGradient>';
  }
  function rg(id, cx, cy, r, st) {
    return '<radialGradient id="' + id + '" cx="' + (cx == null ? '.5' : cx) + '" cy="' + (cy == null ? '.5' : cy) + '" r="' + (r == null ? '.5' : r) + '">' + stops(st) + '</radialGradient>';
  }
  function fGlow(id, sd) {
    return '<filter id="' + id + '" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="' + sd + '" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  }
  function fBlur(id, sd) {
    return '<filter id="' + id + '" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="' + sd + '"/></filter>';
  }
  function spark(cx, cy, r, fill, attr) {
    return '<path d="M' + n(cx) + ' ' + n(cy - r) + ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx + r) + ' ' + n(cy) +
      ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx) + ' ' + n(cy + r) + ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx - r) + ' ' + n(cy) +
      ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx) + ' ' + n(cy - r) + ' Z" fill="' + fill + '" ' + (attr || '') + '/>';
  }
  function starD(cx, cy, r) {
    return 'M' + n(cx) + ' ' + n(cy - r) + ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx + r) + ' ' + n(cy) +
      ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx) + ' ' + n(cy + r) + ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx - r) + ' ' + n(cy) +
      ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(cx) + ' ' + n(cy - r) + ' Z';
  }
  function lcg(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  /* 炮口 / 命中中心标记层（默认隐藏；.show-marks 时显示，导出独立 SVG 不带 CSS 也保持隐藏） */
  function marks(mz, hit) {
    function m(cls, x, y, r, tick) {
      return '<g class="mk ' + cls + '" transform="translate(' + x + ' ' + y + ')">' +
        '<circle r="' + r + '"/><path d="M' + (-tick) + ' 0 H' + (-tick * 0.38) + 'M' + (tick * 0.38) + ' 0 H' + tick +
        'M0 ' + (-tick) + ' V' + (-tick * 0.38) + 'M0 ' + (tick * 0.38) + ' V' + tick + '"/></g>';
    }
    return '<g class="mk-layer" style="opacity:0" aria-hidden="true">' + m('mk--muzzle', mz[0], mz[1], 12, 20) + m('mk--hit', hit[0], hit[1], 4.5, 15) + '</g>';
  }
  function wrap(label, muzzle, hit, defs, body) {
    return '<svg class="fleet-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label +
      '" data-muzzle="' + muzzle.join(',') + '" data-hit="' + hit.join(',') + '">' +
      '<defs>' + defs + '</defs><g class="figure">' + body + '</g>' + marks(muzzle, hit) + '</svg>';
  }
  function shard(d, fill, dx, dy, r, i, extra) {
    return '<path class="shard" d="' + d + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') +
      ' style="--dx:' + dx + 'px;--dy:' + dy + 'px;--r:' + r + 'deg;--i:' + i + '"/>';
  }

  /* ==========================================================================
   * 战机 01 · 折光燕（默认）—— 剪刀形后掠翼 · 中央透光缝 · 白瓷机头 · 双涡轮
   * 朝右。机身 (142..272,174..226)；翼尖左上 (54,86) / 左下 (54,314)；
   * 涡轮 (124,132) / (124,268)；尾焰自 (104,132)/(104,268) 向左喷至 x≈26。
   * ======================================================================== */
  function swallow() {
    var defs =
      lg('fs-wing', 0, 0, .65, 1, [[0, '#5078d2'], [.45, '#22387c'], [1, '#0a1436']]) +
      lg('fs-hull', 0, 0, 0, 1, [[0, '#4a6cc2'], [.5, '#1c2e6b'], [1, '#0c1638']]) +
      lg('fs-white', 0, 0, 0, 1, [[0, '#fffaf0'], [.5, '#ecdfc9'], [1, '#ad9a78']]) +
      lg('fs-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e8b460'], [1, '#8f5c20']]) +
      lg('fs-steel', 0, 0, 0, 1, [[0, '#4562ae'], [.55, '#1a2c60'], [1, '#0a1330']]) +
      lg('fs-flame', 1, 0, 0, 0, [[0, '#ffffff'], [.2, '#cdf7ff'], [.58, '#6ed3ff', .86], [1, '#2f8fe0', 0]]) +
      lg('fs-flamec', 1, 0, 0, 0, [[0, '#ffffff'], [.5, '#eefcff', .95], [1, '#9fe6ff', 0]]) +
      lg('fs-streak', 0, 0, 1, 0, [[0, '#9fe9ff', 0], [.45, '#9fe9ff', .5], [1, '#ffffff', .9]]) +
      rg('fs-aura', .5, .5, .5, [[0, '#b8f2ff', .8], [.5, '#4bb8ff', .28], [1, '#4bb8ff', 0]]) +
      fGlow('fs-glow', 3.2) + fBlur('fs-blur', 2.4);

    function blade(dir) {
      var up = dir === 'up';
      return '<g class="wing wing--' + dir + '">' +
        '<path d="' + (up
          ? 'M220 196 C184 162 132 118 54 86 C46 94 62 112 92 130 C132 156 170 186 198 206 Z'
          : 'M220 204 C184 238 132 282 54 314 C46 306 62 288 92 270 C132 244 170 214 198 194 Z') +
        '" fill="url(#fs-wing)" stroke="#070d22" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="' + (up
          ? 'M206 188 C174 160 126 120 66 93'
          : 'M206 212 C174 240 126 280 66 307') +
        '" fill="none" stroke="url(#fs-gold)" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="' + (up
          ? 'M184 174 C152 146 110 116 82 101'
          : 'M184 226 C152 254 110 284 82 299') +
        '" fill="none" stroke="#dfeaff" stroke-width="1.7" stroke-linecap="round" opacity=".4"/>' +
        '<path d="' + (up
          ? 'M64 98 C78 114 102 132 126 148 M140 160 L152 168'
          : 'M64 302 C78 286 102 268 126 252 M140 240 L152 232') +
        '" fill="none" stroke="#7fe9ff" stroke-width="1.4" stroke-linecap="round" opacity=".45"/>' +
        '<path d="' + (up
          ? 'M54 86 C49 90 52 100 62 104 L78 110 C68 100 60 92 54 86 Z'
          : 'M54 314 C49 310 52 300 62 296 L78 290 C68 300 60 308 54 314 Z') +
        '" fill="url(#fs-white)" stroke="#070d22" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<circle cx="' + (up ? 118 : 118) + '" cy="' + (up ? 142 : 258) + '" r="3" fill="url(#fs-gold)" stroke="#1a1206" stroke-width="1"/>' +
        '</g>';
    }

    function turbine(side, rev) {
      var y = side === 'up' ? 132 : 268, blades = '';
      for (var k = 0; k < 7; k++) {
        blades += '<path d="M0 -2.4 Q5.6 -6 2.2 -13.2 Q-4.6 -10.4 -1.6 -2.4 Z" transform="rotate(' + n(k * 360 / 7) + ')" fill="#d7ebff" opacity=".92"/>';
      }
      return '<g transform="translate(124 ' + y + ')">' +
        '<g class="nacelle nacelle--' + side + '">' +
        /* 固定青白尾焰（局部坐标：喷口在 (−20,0)） */
        '<g transform="translate(-20 0)"><g class="flame flame--' + side + ' fx">' +
        '<circle r="17" cx="-4" fill="url(#fs-aura)" opacity=".55"/>' +
        '<path d="M0 -10 C-20 -15 -46 -11 -78 0 C-48 6 -24 11 0 10 Z" fill="url(#fs-flame)"/>' +
        '<path d="M0 -5 C-16 -8 -34 -6 -52 0 C-34 4 -18 7 0 5 Z" fill="url(#fs-flamec)"/>' +
        '</g></g>' +
        '<g class="turbine turbine--' + side + '">' +
        '<circle r="19.5" fill="url(#fs-steel)" stroke="#050b1c" stroke-width="3"/>' +
        '<circle r="19" fill="none" stroke="url(#fs-gold)" stroke-width="3.6"/>' +
        '<circle r="14.6" fill="#0a1430" stroke="#050b1c" stroke-width="1.6"/>' +
        '<g class="rotor' + (rev ? ' rotor--rev' : '') + '">' + blades + '</g>' +
        '<circle r="5" fill="url(#fs-gold)" stroke="#2a1808" stroke-width="1.4"/><circle r="1.7" fill="#fffceb"/>' +
        '<path d="M-19 -2 L-30 -6 L-30 6 L-19 2 Z" fill="url(#fs-gold)" stroke="#1a1206" stroke-width="1.2"/>' +
        '</g></g></g>';
    }

    var body =
      /* 后掠翼 */
      blade('up') + blade('down') +
      /* 双涡轮（各自带尾焰，独立浮动） */
      turbine('up', false) + turbine('down', true) +
      /* 机身：上下两片半壳，中间一道透光缝 */
      '<g class="hull">' +
      '<g class="shell shell--up">' +
      '<path d="M142 197 C160 178 194 172 232 175 C250 177 264 184 272 191 L272 197 Z" fill="url(#fs-hull)" stroke="#070d22" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M160 189 C178 179 204 176 230 179" fill="none" stroke="url(#fs-white)" stroke-width="2" opacity=".35" stroke-linecap="round"/>' +
      '<path d="M148 195 C166 180 196 174.5 231 177" fill="none" stroke="url(#fs-gold)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M170 190 L204 183 L238 184" fill="none" stroke="#c8f4ff" stroke-width="1.1" opacity=".75"/>' +
      spark(176, 188, 4.2, '#eafcff') + spark(204, 183, 3.2, '#c8f4ff') + spark(238, 184, 2.8, '#c8f4ff') +
      '</g>' +
      '<g class="shell shell--down">' +
      '<path d="M142 203 C160 222 194 228 232 225 C250 223 264 216 272 209 L272 203 Z" fill="url(#fs-hull)" stroke="#070d22" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M148 205 C166 220 196 225.5 231 223" fill="none" stroke="url(#fs-gold)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M170 210 L204 217 L238 216" fill="none" stroke="#c8f4ff" stroke-width="1.1" opacity=".45"/>' +
      spark(188, 214, 2.6, '#c8f4ff') + spark(222, 216, 2.2, '#c8f4ff') +
      '</g>' +
      '</g>' +
      /* 透光缝 + 星核 */
      '<g class="fx slit">' +
      '<path d="M140 200 H276" fill="none" stroke="#8fe8ff" stroke-width="10" opacity=".22" filter="url(#fs-glow)"/>' +
      '<path d="M146 200 H276" fill="none" stroke="#eafcff" stroke-width="2.4" stroke-linecap="round" opacity=".95"/>' +
      '<ellipse cx="206" cy="200" rx="74" ry="15" fill="url(#fs-aura)" opacity=".5"/>' +
      '</g>' +
      '<g class="core">' +
      '<circle cx="224" cy="200" r="17" fill="none" stroke="#9fe9ff" stroke-width="1.6" stroke-dasharray="3 5" opacity=".85"/>' +
      spark(224, 200, 11.5, '#f4feff') +
      '<circle cx="224" cy="200" r="4.2" fill="#ffffff"/>' +
      '<circle cx="164" cy="200" r="2" fill="#eafcff"/><circle cx="192" cy="200" r="1.6" fill="#c8f4ff"/>' +
      '</g>' +
      /* 翼根关节 */
      '<g class="joint">' +
      '<circle cx="210" cy="200" r="9" fill="url(#fs-gold)" stroke="#1a1206" stroke-width="2.2"/>' +
      '<circle cx="210" cy="200" r="3.6" fill="#16234e"/>' +
      '<circle cx="207.4" cy="197.2" r="1.4" fill="#fff8e2"/>' +
      '</g>' +
      /* 白瓷机头（炮口在尖端 330,200） */
      '<g class="hull muzzle nose">' +
      '<path d="M268 186 L279 184 L279 216 L268 214 Z" fill="url(#fs-gold)" stroke="#1a1206" stroke-width="2"/>' +
      '<path d="M279 190 C296 186 314 192 332 200 C314 208 296 214 279 210 Z" fill="url(#fs-white)" stroke="#1a1408" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M287 194.5 C300 192.5 314 195.5 324 199.5" fill="none" stroke="#fffdf7" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M286 205 C300 208.6 312 208.2 326 202.6" fill="none" stroke="#8a7a5e" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="293" cy="200" r="2.2" fill="#22305e" stroke="#0c1226" stroke-width=".8"/>' +
      '<path d="M276.6 196 H284 M276.6 204 H284" fill="none" stroke="#7a4c18" stroke-width="1.3" opacity=".7"/>' +
      '</g>' +
      /* 特效层：炮口辉光、合翼光轨、残影 */
      '<g class="fx muzzle-glow" style="opacity:0">' +
      '<circle cx="333" cy="200" r="22" fill="url(#fs-aura)"/>' +
      spark(333, 200, 15, '#eafcff') +
      '</g>' +
      '<g class="fx trail" style="opacity:0">' +
      '<path d="M2 197 H156" fill="none" stroke="url(#fs-streak)" stroke-width="4.6" stroke-linecap="round"/>' +
      '<path d="M18 184 H128" fill="none" stroke="url(#fs-streak)" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M10 214 H134" fill="none" stroke="url(#fs-streak)" stroke-width="3.2" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M52 200 H176" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '</g>' +
      '<g class="fx ghost" transform="translate(-46 0)" style="opacity:0">' +
      '<path d="M150 200 L204 187 L268 195 L326 200 L268 205 L204 213 Z" fill="#9fe9ff" opacity=".55" filter="url(#fs-blur)"/>' +
      '</g>' +
      /* 碎片层（仅阵亡使用） */
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -10 L26 -4 L22 8 L-4 6 Z', 'url(#fs-white)', -64, -58, -70, 0) +
      shard('M0 -8 L22 0 L12 10 L-8 4 Z', '#7fe9ff', -48, 66, 54, 1) +
      shard('M0 -7 L18 -2 L14 8 L-4 4 Z', 'url(#fs-gold)', 34, -64, 80, 2) +
      shard('M0 -6 L16 0 L10 8 L-6 3 Z', 'url(#fs-white)', 48, 58, -62, 3) +
      shard('M0 -9 L24 -2 L18 8 L-6 5 Z', 'url(#fs-gold)', 82, 22, 96, 4) +
      shard('M0 -6 L14 0 L10 7 L-4 4 Z', '#c8f4ff', 68, -26, -88, 5) +
      '</g>';

    return wrap('折光燕 · 默认战机', [330, 200], [210, 200], defs, body);
  }

  /* ==========================================================================
   * 战机 02 · 星槌（重装）—— 短宽楔形舰体 · 双侧盾板 · 圆形黄铜反应炉
   * 朝右。舰体 (92..300,132..268)，炮管 x 284..354（炮口 356,200），
   * 反应炉 (170,200)，盾板分居上下翼侧，受击时滑向舰首。
   * ======================================================================== */
  function hammer() {
    var defs =
      lg('fh-hull', 0, 0, .3, 1, [[0, '#3e5eb2'], [.5, '#1b2c66'], [1, '#0b1536']]) +
      lg('fh-hull2', 0, 0, .3, 1, [[0, '#2c4792'], [.6, '#14224f'], [1, '#08102a']]) +
      lg('fh-white', 0, 0, 0, 1, [[0, '#fffaf0'], [.5, '#eadcc2'], [1, '#a8946e']]) +
      lg('fh-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e8b460'], [1, '#8f5c20']]) +
      lg('fh-steel', 0, 0, 0, 1, [[0, '#4e6ec0'], [.35, '#2a438c'], [.75, '#15255a'], [1, '#0a1330']]) +
      lg('fh-flame', 1, 0, 0, 0, [[0, '#ffffff'], [.22, '#d6f8ff'], [.6, '#7cdcff', .85], [1, '#2f8fe0', 0]]) +
      lg('fh-flamec', 1, 0, 0, 0, [[0, '#ffffff'], [.5, '#f0fdff', .95], [1, '#a8ecff', 0]]) +
      lg('fh-streak', 0, 0, 1, 0, [[0, '#9fe9ff', 0], [.45, '#9fe9ff', .5], [1, '#ffffff', .9]]) +
      rg('fh-furnace', .45, .42, .62, [[0, '#ffffff'], [.32, '#fff1cf'], [.66, '#ffbf66'], [1, '#b0601f']]) +
      rg('fh-cyan', .45, .42, .62, [[0, '#ffffff'], [.3, '#d9fbff'], [.64, '#63e2ff'], [1, '#1b7fc9']]) +
      rg('fh-aura', .5, .5, .5, [[0, '#ffd98a', .7], [.55, '#ff9f45', .24], [1, '#ff9f45', 0]]) +
      rg('fh-aura-c', .5, .5, .5, [[0, '#b8f4ff', .85], [.55, '#45c8ff', .3], [1, '#45c8ff', 0]]) +
      fGlow('fh-glow', 3.2) + fBlur('fh-blur', 2.2);

    function nozzle(side) {
      var y = side === 'up' ? 178 : 222;
      return '<g transform="translate(94 ' + y + ')"><g class="flame flame--' + side + ' fx">' +
        '<circle r="15" cx="-4" fill="url(#fh-aura)" opacity=".4"/>' +
        '<path d="M0 -9 C-18 -14 -40 -10 -66 0 C-42 6 -20 10 0 9 Z" fill="url(#fh-flame)"/>' +
        '<path d="M0 -4.4 C-14 -7 -30 -5 -46 0 C-30 3 -14 6 0 4.4 Z" fill="url(#fh-flamec)"/>' +
        '</g></g>';
    }
    function shield(dir) {
      var up = dir === 'up';
      return '<g class="shield shield--' + dir + '">' +
        '<path d="' + (up
          ? 'M184 126 L268 110 L306 140 L298 158 L204 164 Z'
          : 'M184 274 L268 290 L306 260 L298 242 L204 236 Z') +
        '" fill="url(#fh-hull2)" stroke="#070d22" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="' + (up
          ? 'M204 130 L264 118 L292 138 L286 148 L212 154 Z'
          : 'M204 270 L264 282 L292 262 L286 252 L212 246 Z') +
        '" fill="url(#fh-white)" opacity=".2"/>' +
        '<path d="' + (up
          ? 'M190 128 L266 114 L300 140'
          : 'M190 272 L266 286 L300 260') +
        '" fill="none" stroke="url(#fh-gold)" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="' + (up ? 'M232 122 L236 156 M262 116 L266 152' : 'M232 278 L236 244 M262 284 L266 248') +
        '" fill="none" stroke="#081026" stroke-width="2" opacity=".7"/>' +
        '<circle cx="' + (up ? 214 : 214) + '" cy="' + (up ? 152 : 248) + '" r="3.2" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="1"/>' +
        '<circle cx="' + (up ? 284 : 284) + '" cy="' + (up ? 144 : 256) + '" r="3.2" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="1"/>' +
        '<path class="fx shield-glow" d="' + (up
          ? 'M184 126 L268 110 L306 140 L298 158 L204 164 Z'
          : 'M184 274 L268 290 L306 260 L298 242 L204 236 Z') +
        '" fill="none" stroke="#8fe8ff" stroke-width="5" opacity="0" filter="url(#fh-glow)"/>' +
        '</g>';
    }

    var bolts = '';
    for (var k = 0; k < 6; k++) {
      var p = polar(170, 200, 34, k * 60 + 30);
      bolts += '<circle cx="' + n(p[0]) + '" cy="' + n(p[1]) + '" r="2.6" fill="#2a1808" stroke="#ffe9b8" stroke-width=".8"/>';
    }

    var body =
      /* 尾焰与喷口 */
      nozzle('up') + nozzle('down') +
      '<g class="joint">' +
      '<rect x="88" y="168" width="18" height="22" rx="4" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="2"/>' +
      '<rect x="88" y="210" width="18" height="22" rx="4" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="2"/>' +
      '<rect x="91" y="175" width="12" height="8" rx="2" fill="#0b1530"/><rect x="91" y="217" width="12" height="8" rx="2" fill="#0b1530"/>' +
      '</g>' +
      /* 楔形舰体：上下两半 */
      '<g class="hull">' +
      '<g class="hull-top">' +
      '<path d="M92 142 C122 134 168 130 206 132 L300 176 L300 197 L92 197 Z" fill="url(#fh-hull)" stroke="#070d22" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M112 146 C142 139 178 136 206 137 L288 175 L288 184 L118 157 Z" fill="#5c82dc" opacity=".32"/>' +
      '<path d="M104 162 C152 156 212 160 286 181" fill="none" stroke="url(#fh-gold)" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M168 135 L164 196 M236 142 L234 196" fill="none" stroke="#081026" stroke-width="2.2" opacity=".6"/>' +
      '<path d="M170 136 L166 196 M238 143 L236 196" fill="none" stroke="#8fb0ff" stroke-width="1" opacity=".35"/>' +
      '<path d="M250 164 L296 182 L296 194 L250 180 Z" fill="url(#fh-white)" stroke="#1a1408" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M256 170 L288 183" fill="none" stroke="#fffdf6" stroke-width="1.6" opacity=".8"/>' +
      '<circle cx="130" cy="152" r="3" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="1"/>' +
      '<circle cx="150" cy="188" r="3" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="1"/>' +
      '</g>' +
      '<g class="hull-bot">' +
      '<path d="M92 258 C122 266 168 270 206 268 L300 224 L300 203 L92 203 Z" fill="url(#fh-hull2)" stroke="#070d22" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M104 238 C152 244 212 240 286 219" fill="none" stroke="url(#fh-gold)" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M168 265 L164 204 M236 258 L234 204" fill="none" stroke="#060e22" stroke-width="2.2" opacity=".7"/>' +
      '<path d="M250 236 L296 218 L296 206 L250 220 Z" fill="url(#fh-white)" stroke="#1a1408" stroke-width="1.8" stroke-linejoin="round" opacity=".8"/>' +
      '<circle cx="134" cy="250" r="3" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="1"/>' +
      '</g>' +
      '</g>' +
      /* 盾板支撑 */
      '<g class="joint struts">' +
      '<path d="M202 162 V142 M256 154 V137 M202 238 V258 M256 246 V263" fill="none" stroke="url(#fh-gold)" stroke-width="4" stroke-linecap="round"/>' +
      '</g>' +
      /* 反应炉（核心） */
      '<g class="fx core-glow" style="opacity:1"><circle cx="170" cy="200" r="56" fill="url(#fh-aura)"/></g>' +
      '<g class="fx core-glow-cyan" style="opacity:0"><circle cx="170" cy="200" r="62" fill="url(#fh-aura-c)"/></g>' +
      '<g class="core">' +
      '<circle cx="170" cy="200" r="41" fill="#0e1838" stroke="#050a1c" stroke-width="3"/>' +
      '<circle cx="170" cy="200" r="34" fill="none" stroke="url(#fh-gold)" stroke-width="7"/>' +
      bolts +
      '<circle cx="170" cy="200" r="27" fill="#1a2446" stroke="#050a1c" stroke-width="2"/>' +
      '<circle cx="170" cy="200" r="30" fill="none" stroke="#ffe9b8" stroke-width="1.4" stroke-dasharray="2 6" opacity=".55"/>' +
      '<circle cx="170" cy="200" r="18" fill="url(#fh-furnace)" stroke="#3a2408" stroke-width="2"/>' +
      '<circle class="furnace-cyan" cx="170" cy="200" r="18" fill="url(#fh-cyan)" stroke="#0e4a70" stroke-width="2"/>' +
      spark(170, 200, 7.5, '#ffffff', 'opacity=".92"') +
      '</g>' +
      /* 炮管（炮口 356,200） */
      '<g class="barrel muzzle">' +
      '<rect x="244" y="177" width="46" height="46" rx="9" fill="url(#fh-steel)" stroke="#050a1c" stroke-width="3"/>' +
      '<rect x="276" y="183" width="9" height="34" rx="2" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="1.6"/>' +
      '<rect x="284" y="189" width="56" height="22" rx="4" fill="url(#fh-steel)" stroke="#050a1c" stroke-width="2.8"/>' +
      '<path d="M290 194 H332" fill="none" stroke="#a8c0ff" stroke-width="2" opacity=".5" stroke-linecap="round"/>' +
      '<rect x="302" y="186" width="7" height="28" rx="2" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="1.6"/>' +
      '<rect x="326" y="186" width="7" height="28" rx="2" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="1.6"/>' +
      '<rect x="338" y="182" width="17" height="36" rx="4" fill="url(#fh-steel)" stroke="#050a1c" stroke-width="2.8"/>' +
      '<path d="M343 188 H350 M343 212 H350" fill="none" stroke="#050a1c" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="349" y="183" width="6" height="34" rx="2" fill="url(#fh-gold)" stroke="#1a1206" stroke-width="1.6"/>' +
      '<ellipse cx="354.5" cy="200" rx="2.2" ry="11" fill="#050a14"/>' +
      '</g>' +
      /* 双侧盾板 */
      shield('up') + shield('down') +
      /* 特效层 */
      '<g class="fx muzzle-glow" style="opacity:0">' +
      '<circle cx="356" cy="200" r="24" fill="url(#fh-aura-c)"/>' + spark(356, 200, 17, '#eafcff') +
      '</g>' +
      '<g class="fx muzzle-flash" style="opacity:0">' +
      '<path d="M356 200 L396 186 L372 200 L396 214 Z" fill="#d9fbff" opacity=".9"/>' +
      '<path d="M356 200 L388 162 L374 196 Z" fill="#9fe9ff" opacity=".7"/>' +
      '<path d="M356 200 L388 240 L372 204 Z" fill="#9fe9ff" opacity=".6"/>' +
      '</g>' +
      '<g class="fx recoil-lines" style="opacity:0">' +
      '<path d="M6 162 H96" fill="none" stroke="url(#fh-streak)" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M28 200 H110" fill="none" stroke="url(#fh-streak)" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M14 238 H92" fill="none" stroke="url(#fh-streak)" stroke-width="3.4" stroke-linecap="round"/>' +
      '</g>' +
      /* 受击火花（盾板滑向舰首时溅出） */
      '<g class="fx hit-sparks" style="opacity:0">' +
      spark(300, 150, 12, '#ffe9b8') + spark(322, 170, 8, '#fff6dc') + spark(298, 238, 11, '#ffe9b8') + spark(322, 222, 7, '#fff6dc') +
      '</g>' +
      /* 碎片层 */
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -10 L26 -4 L22 8 L-4 6 Z', 'url(#fh-white)', -70, -50, -70, 0) +
      shard('M0 -8 L22 0 L12 10 L-8 4 Z', '#8fe8ff', -52, 58, 54, 1) +
      shard('M0 -7 L18 -2 L14 8 L-4 4 Z', 'url(#fh-gold)', 40, -62, 80, 2) +
      shard('M0 -6 L16 0 L10 8 L-6 3 Z', 'url(#fh-gold)', 54, 66, -62, 3) +
      shard('M0 -9 L24 -2 L18 8 L-6 5 Z', 'url(#fh-steel)', 86, 18, 96, 4) +
      shard('M0 -6 L14 0 L10 7 L-4 4 Z', '#c8f4ff', -34, -70, -88, 5) +
      '</g>';

    return wrap('星槌 · 重装战机', [356, 200], [196, 200], defs, body);
  }

  /* ==========================================================================
   * 战机 03 · 织星梭（组件型）—— 细长菱形母机 · 左右各一枚浮游棱镜
   * 朝右。梭体 (92..316,168..232)，轨道 r132；棱镜静止位 (325.5,240.8) 与 (74.5,159.2)；
   * 蓄力时棱镜沿轨道绕行；攻击时于炮口 (326,200) 汇聚成焦点。
   * ======================================================================== */
  function weaver() {
    var defs =
      lg('fw-hull', 0, 0, 0, 1, [[0, '#5a7cd6'], [.4, '#243c8a'], [1, '#0c1740']]) +
      lg('fw-hull2', 0, 0, 0, 1, [[0, '#2c4796'], [.5, '#16265c'], [1, '#08102c']]) +
      lg('fw-white', 0, 0, 0, 1, [[0, '#fffaf0'], [.5, '#e9dcc3'], [1, '#a6926c']]) +
      lg('fw-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e8b460'], [1, '#8f5c20']]) +
      lg('fw-glass', 0, 0, 1, 1, [[0, '#f4ecff'], [.35, '#b9a6ff'], [.75, '#6b7df0'], [1, '#2c3ea8']]) +
      lg('fw-prism-core', 0, 0, 1, 0, [[0, '#eafcff'], [.5, '#8fe8ff'], [1, '#3f8fe8']]) +
      lg('fw-flame', 1, 0, 0, 0, [[0, '#ffffff'], [.2, '#cdf7ff'], [.58, '#6ed3ff', .86], [1, '#2f8fe0', 0]]) +
      lg('fw-flamec', 1, 0, 0, 0, [[0, '#ffffff'], [.5, '#eefcff', .95], [1, '#9fe6ff', 0]]) +
      lg('fw-streak', 0, 0, 1, 0, [[0, '#9fe9ff', 0], [.45, '#9fe9ff', .5], [1, '#ffffff', .9]]) +
      lg('fw-beam', 1, 0, 0, 0, [[0, '#eafcff', .95], [.5, '#8fe8ff', .6], [1, '#6fd0ff', 0]]) +
      rg('fw-aura', .5, .5, .5, [[0, '#b8f2ff', .8], [.5, '#5ab8ff', .28], [1, '#5ab8ff', 0]]) +
      rg('fw-crystal', .5, .5, .5, [[0, '#ffffff', .9], [.45, '#b8a8ff', .5], [1, '#6b7df0', 0]]) +
      fGlow('fw-glow', 3.2) + fBlur('fw-blur', 2.2);

    function prismShape(k) {
      return '<g class="prism prism--' + k + '">' +
        '<circle r="20" fill="url(#fw-aura)" class="fx" opacity=".55"/>' +
        '<path d="M-26 0 L-14 -9 L16 -9 L26 0 L14 9 L-14 9 Z" fill="url(#fw-glass)" stroke="#ece5ff" stroke-width="1.9" stroke-linejoin="round"/>' +
        '<path d="M-15 0 L-7 -4 L9 -4 L15 0 L9 4 L-7 4 Z" fill="url(#fw-prism-core)" stroke="#ffffff" stroke-width=".9" stroke-opacity=".7"/>' +
        '<path d="M-26 0 L-14 -9 L-8 -9 L-19 0 Z" fill="url(#fw-gold)" stroke="#1a1206" stroke-width=".9"/>' +
        '<path d="M26 0 L14 -9 L8 -9 L19 0 Z" fill="url(#fw-gold)" stroke="#1a1206" stroke-width=".9"/>' +
        '<path d="M-13 -7 L12 -7" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".7" stroke-linecap="round"/>' +
        '</g>';
    }

    var body =
      /* 尾焰 */
      '<g transform="translate(92 200)"><g class="flame fx">' +
      '<circle r="17" cx="-6" fill="url(#fw-aura)" opacity=".55"/>' +
      '<path d="M0 -9 C-24 -13 -54 -10 -92 0 C-56 6 -26 11 0 9 Z" fill="url(#fw-flame)"/>' +
      '<path d="M0 -4.6 C-18 -7 -38 -5 -60 0 C-38 4 -18 6 0 4.6 Z" fill="url(#fw-flamec)"/>' +
      '</g></g>' +
      /* 轨道（装饰层） */
      '<circle class="fx orbit-track" cx="200" cy="200" r="132" fill="none" stroke="#9fe9ff" stroke-width="1.5" stroke-dasharray="3 7" opacity=".16"/>' +
      /* 浮游棱镜轨道 */
      '<g class="orbit">' +
      '<g transform="rotate(198 200 200)"><g transform="translate(332 200)"><g transform="rotate(-198)">' + prismShape('a') + '</g></g></g>' +
      '<g transform="rotate(18 200 200)"><g transform="translate(332 200)"><g transform="rotate(-18)">' + prismShape('b') + '</g></g></g>' +
      '</g>' +
      /* 梭体：沿中线上下两半 */
      '<g class="hull">' +
      '<g class="hull-top">' +
      '<path d="M92 200 L170 171 L214 168 L316 200 L212 196 L168 197 L104 198.2 Z" fill="url(#fw-hull)" stroke="#070d22" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M118 197.5 L172 175 L214 172 L296 197 L212 192 L170 193 Z" fill="#6b8ee6" opacity=".34"/>' +
      '<path d="M124 195 L174 177" fill="none" stroke="#dfeaff" stroke-width="1.6" opacity=".4" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="hull-bot">' +
      '<path d="M92 200 L170 229 L214 232 L316 200 L212 204 L168 203 L104 201.8 Z" fill="url(#fw-hull2)" stroke="#070d22" stroke-width="3" stroke-linejoin="round"/>' +
      '</g>' +
      '</g>' +
      /* 黄铜脊线与缝隙辉光 */
      '<g class="fx slit">' +
      '<path d="M104 200 H302" fill="none" stroke="#8fe8ff" stroke-width="6" opacity=".28" filter="url(#fw-glow)"/>' +
      '<path d="M100 200 H304" fill="none" stroke="url(#fw-gold)" stroke-width="2" stroke-linecap="round"/>' +
      '</g>' +
      /* 星核与星座连星 */
      '<g class="starline"><path d="M140 200 L178 193 L222 200 L266 194" fill="none" stroke="#c8f4ff" stroke-width="1.2" opacity=".8"/>' +
      spark(140, 200, 4.2, '#eafcff') + spark(178, 193, 3.6, '#c8f4ff') + spark(266, 194, 3.6, '#c8f4ff') + '</g>' +
      '<g class="core">' +
      '<circle cx="222" cy="200" r="19" fill="none" stroke="#9fe9ff" stroke-width="1.6" stroke-dasharray="3 5" opacity=".85"/>' +
      '<circle cx="222" cy="200" r="30" fill="url(#fw-aura)" class="fx" opacity=".6"/>' +
      spark(222, 200, 11, '#f4feff') +
      '<circle cx="222" cy="200" r="4" fill="#ffffff"/>' +
      '</g>' +
      /* 机头白瓷与脉冲发射口（炮口 326,200） */
      '<g class="muzzle">' +
      '<path d="M266 187 L316 200 L266 213 L255 200 Z" fill="url(#fw-white)" stroke="#1a1408" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M268 189.4 L306 199.4" fill="none" stroke="#fffdf7" stroke-width="2" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M268 210.6 L306 200.6" fill="none" stroke="#8a7a5e" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="314" cy="200" r="4.4" fill="url(#fw-gold)" stroke="#1a1206" stroke-width="1.6"/>' +
      '<circle class="fx muzzle-glow" cx="322" cy="200" r="16" fill="url(#fw-aura)" style="opacity:0"/>' +
      '</g>' +
      /* 尾部喷口 */
      '<g class="joint">' +
      '<path d="M88 184 L102 187 L102 213 L88 216 Z" fill="url(#fw-gold)" stroke="#1a1206" stroke-width="2"/>' +
      '<circle cx="214" cy="188" r="3.4" fill="url(#fw-gold)" stroke="#1a1206" stroke-width="1.1"/>' +
      '<circle cx="214" cy="212" r="3.4" fill="url(#fw-gold)" stroke="#1a1206" stroke-width="1.1"/>' +
      '</g>' +
      /* 攻击汇聚（棱镜脱离轨道，在炮口合一成一束光的起点） */
      '<g class="fx converge" style="opacity:0">' +
      '<g transform="translate(326 200)">' +
      '<g class="cv cv--a" style="--sx:-62px;--sy:-42px;--sr:-34deg">' + prismShape('ca') + '</g>' +
      '<g class="cv cv--b" style="--sx:-58px;--sy:46px;--sr:30deg">' + prismShape('cb') + '</g>' +
      '<g class="focus">' +
      '<circle r="34" fill="url(#fw-aura)"/>' +
      '<circle r="20" fill="none" stroke="#eafcff" stroke-width="2" stroke-dasharray="4 6" opacity=".9"/>' +
      spark(0, 0, 22, '#ffffff') +
      '<circle r="6" fill="#ffffff"/>' +
      '</g>' +
      '<path d="M14 0 L52 -3.4 L52 3.4 Z" fill="url(#fw-beam)"/>' +
      '</g>' +
      '</g>' +
      /* 攻击拖尾 */
      '<g class="fx trail" style="opacity:0">' +
      '<path d="M4 197 H150" fill="none" stroke="url(#fw-streak)" stroke-width="4.4" stroke-linecap="round"/>' +
      '<path d="M24 184 H126" fill="none" stroke="url(#fw-streak)" stroke-width="2.8" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M18 214 H130" fill="none" stroke="url(#fw-streak)" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
      '</g>' +
      /* 碎片层 */
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -11 L28 -3 L22 9 L-4 7 Z', 'url(#fw-glass)', -64, -54, -70, 0) +
      shard('M0 -8 L22 0 L12 10 L-8 4 Z', 'url(#fw-prism-core)', -50, 62, 54, 1) +
      shard('M0 -7 L18 -2 L14 8 L-4 4 Z', 'url(#fw-gold)', 36, -62, 80, 2) +
      shard('M0 -6 L16 0 L10 8 L-6 3 Z', 'url(#fw-white)', 50, 60, -62, 3) +
      shard('M0 -9 L24 -2 L18 8 L-6 5 Z', 'url(#fw-gold)', 82, 20, 96, 4) +
      shard('M0 -6 L14 0 L10 7 L-4 4 Z', '#c8f4ff', 66, -28, -88, 5) +
      '</g>';

    return wrap('织星梭 · 组件型战机', [326, 200], [200, 200], defs, body);
  }

  var FIGHTERS = [
    { id: 'swallow', name: '折光燕', role: '默认 · 均衡', tag: '轻型截击机', accent: '#7fe9ff', accent2: '#eafcff', muzzle: [330, 200], hit: [210, 200] },
    { id: 'hammer', name: '星槌', role: '重装 · 破障', tag: '重装楔形舰', accent: '#ffd27a', accent2: '#9fe9ff', muzzle: [356, 200], hit: [196, 200] },
    { id: 'weaver', name: '织星梭', role: '组件 · 召唤', tag: '组件母机', accent: '#b9c6ff', accent2: '#eafcff', muzzle: [326, 200], hit: [200, 200] }
  ];
  var F_BUILDERS = [swallow, hammer, weaver];

  /* ==========================================================================
   * 小怪 01 · 断链虫 —— 三节彼此分离的环形虫身（琥珀眼）
   * 朝左。环：(104,196) R36 / (196,186) R40 / (284,196) R34，环缝以
   * pathLength=100 的 dasharray "84 16" 留缺；蓄力时闭合为整环，阵亡逐节弹开。
   * ======================================================================== */
  function chain() {
    var defs =
      lg('mc-iron', 0, 0, 0, 1, [[0, '#7a8099'], [.4, '#3a415e'], [.72, '#1d2238'], [1, '#0b0e1c']]) +
      lg('mc-head', 0, 0, 0, 1, [[0, '#525a7c'], [.55, '#232941'], [1, '#0a0d1c']]) +
      lg('mc-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      rg('mc-eye', .42, .38, .62, [[0, '#fffbe8'], [.32, '#ffd166'], [.72, '#ff9a2e'], [1, '#a34a0c']]) +
      rg('mc-aura', .5, .5, .5, [[0, '#ffc46b', .75], [.55, '#ff8a2a', .28], [1, '#ff8a2a', 0]]) +
      fGlow('mc-glow', 2.6) + fBlur('mc-blur', 2.4);

    function ring(k, cx, cy, R, sy, rot, off, sx) {
      var dash = 'pathLength="100" stroke-dasharray="84 16" stroke-dashoffset="' + off + '"';
      return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ') scale(1 ' + sy + ')">' +
        '<g class="seg seg--' + k + '">' +
        '<circle class="rg" r="' + R + '" fill="none" stroke="#060913" stroke-width="15" ' + dash + '/>' +
        '<circle class="rg" r="' + R + '" fill="none" stroke="url(#mc-iron)" stroke-width="10.5" ' + dash + '/>' +
        '<circle class="rg seam" r="' + R + '" fill="none" stroke="#ffb14e" stroke-width="2.6" opacity=".75" filter="url(#mc-glow)" ' + dash + '/>' +
        '<circle class="hl" r="' + R + '" fill="none" stroke="#d3dcf5" stroke-width="2.2" opacity=".5" pathLength="100" stroke-dasharray="24 76" stroke-dashoffset="' + (off - 16) + '"/>' +
        '<circle cx="' + (sx || 0) + '" cy="' + (-R * sy + 1.5) + '" r="4.4" fill="url(#mc-gold)" stroke="#140d05" stroke-width="1.4"/>' +
        '<circle cx="' + (sx || 0) + '" cy="' + (R * sy - 1.5) + '" r="3.6" fill="url(#mc-gold)" stroke="#140d05" stroke-width="1.4"/>' +
        '</g></g>';
    }

    var eye =
      '<g transform="translate(-19 -1)">' +
      '<circle class="fx" r="17" fill="url(#mc-aura)"/>' +
      '<g class="eye">' +
      '<circle r="9.6" fill="#170e06" stroke="#05080f" stroke-width="2.2"/>' +
      '<circle class="iris" r="7" fill="url(#mc-eye)" stroke="#3a1c04" stroke-width="1.2"/>' +
      '<ellipse class="pupil" rx="2.4" ry="4.6" fill="#2a1204"/>' +
      '<circle cx="-1.8" cy="-2.2" r="1.5" fill="#fffbe8"/>' +
      '</g></g>';

    var body =
      '<g class="body">' +
      /* 三节环身 */
      ring(0, 104, 196, 36, .8, -6, 42, 0) +
      ring(1, 196, 186, 40, .8, 2, 20, 0) +
      ring(2, 284, 196, 34, .8, 8, 70, 0) +
      /* 断口间悬浮的链销 */
      '<g class="joint">' +
      '<g transform="translate(148 190) rotate(-18)"><g class="pin pin--a"><rect x="-7" y="-4.5" width="14" height="9" rx="4.5" fill="url(#mc-gold)" stroke="#140d05" stroke-width="1.6"/><rect x="-3" y="-1.8" width="6" height="3.6" rx="1.8" fill="#140d05"/></g></g>' +
      '<g transform="translate(242 192) rotate(14)"><g class="pin pin--b"><rect x="-7" y="-4.5" width="14" height="9" rx="4.5" fill="url(#mc-gold)" stroke="#140d05" stroke-width="1.6"/><rect x="-3" y="-1.8" width="6" height="3.6" rx="1.8" fill="#140d05"/></g></g>' +
      '</g>' +
      /* 头部与双颚 */
      '<g transform="translate(74 192)">' +
      '<g class="head">' +
      '<circle cx="8" cy="1" r="10" fill="#0a0d1c" stroke="#05080f" stroke-width="2.4"/>' +
      '<circle cx="8" cy="1" r="4" fill="url(#mc-gold)" stroke="#140d05" stroke-width="1.2"/>' +
      '<path d="M8 -17 C-12 -19 -30 -10 -36 2 C-32 14 -12 19 8 15 Z" fill="url(#mc-head)" stroke="#05080f" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M4 -12 C-10 -13 -23 -8 -29 -1" fill="none" stroke="url(#mc-gold)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M0 -15 C-12 -14 -22 -9 -28 -3" fill="none" stroke="#b9c6e6" stroke-width="1.4" opacity=".5" stroke-linecap="round"/>' +
      eye +
      '<g class="mand mand--up"><path d="M-22 -9 C-36 -22 -52 -24 -66 -15 C-54 -15 -42 -10 -32 -2 Z" fill="url(#mc-iron)" stroke="#05080f" stroke-width="2.4" stroke-linejoin="round"/><path d="M-31 -8 C-42 -17 -54 -19 -62 -15" fill="none" stroke="#ffdca2" stroke-width="1.6" opacity=".55" stroke-linecap="round"/></g>' +
      '<g class="mand mand--down"><path d="M-22 9 C-36 22 -52 24 -66 15 C-54 15 -42 10 -32 2 Z" fill="url(#mc-iron)" stroke="#05080f" stroke-width="2.4" stroke-linejoin="round"/><path d="M-31 8 C-42 17 -54 19 -62 15" fill="none" stroke="#ffdca2" stroke-width="1.6" opacity=".55" stroke-linecap="round"/></g>' +
      '</g></g>' +
      '</g>' +
      /* 特效：阵亡爆点与碎屑 */
      '<g class="fx death-spark" style="opacity:0">' +
      '<circle cx="74" cy="192" r="34" fill="url(#mc-aura)"/>' + spark(74, 192, 22, '#ffe3ad') +
      '<path d="M30 176 L8 166 M32 208 L10 220 M110 152 L124 134 M112 232 L128 250" fill="none" stroke="#ffcf7e" stroke-width="3" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -6 L18 -3 L14 7 L-6 5 Z', 'url(#mc-iron)', -60, -52, -90, 0) +
      shard('M0 -5 L14 0 L10 7 L-4 4 Z', 'url(#mc-gold)', 6, 62, 110, 1) +
      shard('M0 -5 L16 -2 L12 6 L-4 4 Z', '#ffb14e', 70, -40, 70, 2) +
      shard('M0 -4 L12 0 L8 6 L-4 3 Z', 'url(#mc-iron)', 96, 44, -60, 3) +
      '</g>';

    return wrap('断链虫 · 三环虫身', [22, 192], [196, 188], defs, body);
  }

  /* ==========================================================================
   * 小怪 02 · 雾隐侦察机 —— 单目蝠翼 · 半透明尾膜（紫红眼）
   * 朝左。机舱 (148..256,142..222)，独眼 (162,176)；上翼尖 (346,92)、
   * 下翼尖 (346,264)；尾膜拖向右侧 (380,122..206) 半透明摆动。
   * ======================================================================== */
  function mist() {
    var defs =
      lg('mm-body', 0, 0, .3, 1, [[0, '#5a4c9a'], [.45, '#2c2358'], [1, '#0e0a24']]) +
      lg('mm-wing', 0, 0, .6, 1, [[0, '#7c6cc4'], [.4, '#3a2f74'], [1, '#160f38']]) +
      lg('mm-wing2', 0, 0, .6, 1, [[0, '#5a4ea0'], [.45, '#2a2160'], [1, '#100b2c']]) +
      lg('mm-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      lg('mm-veil', 0, 0, 1, 0, [[0, '#ff9ad4', .62], [.5, '#c08cff', .42], [1, '#ff7ac0', .12]]) +
      rg('mm-iris', .42, .38, .62, [[0, '#fff0f8'], [.3, '#ff9ad4'], [.7, '#ff3d9a'], [1, '#8f0f56']]) +
      rg('mm-aura', .5, .5, .5, [[0, '#ff8fd0', .8], [.55, '#ff3d9a', .28], [1, '#ff3d9a', 0]]) +
      fGlow('mm-glow', 2.8) + fBlur('mm-blur', 3.2);

    function wing(dir) {
      var up = dir === 'up';
      if (up) {
        return '<g class="wing wing--up">' +
          '<path d="M208 160 C238 124 282 98 346 92 C340 108 334 118 322 122 C328 128 324 134 316 136 C308 142 300 140 294 140 C296 148 290 154 282 154 C274 160 268 160 262 160 C258 168 250 172 240 172 L224 174 Z" fill="url(#mm-wing)" stroke="#08061a" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M208 160 C230 134 246 118 260 110 C284 102 312 96 344 92" fill="none" stroke="#08061a" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M208 160 C230 134 246 118 260 110 C284 102 312 96 344 92" fill="none" stroke="url(#mm-gold)" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M260 110 C282 112 302 118 322 122 M260 110 C274 122 286 132 296 142 M256 112 C254 130 256 146 262 160 M246 128 C246 148 244 162 238 172 M260 110 C300 102 326 96 342 92" fill="none" stroke="#b6a6ff" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>' +
          '<circle cx="260" cy="110" r="6" fill="url(#mm-gold)" stroke="#140d05" stroke-width="1.8"/>' +
          '</g>';
      }
      return '<g class="wing wing--down">' +
        '<path d="M208 196 C238 232 282 258 346 264 C340 248 334 238 322 234 C328 228 324 222 316 220 C308 214 300 216 294 216 C296 208 290 202 282 202 C274 196 268 196 262 196 C258 188 250 184 240 184 L224 182 Z" fill="url(#mm-wing2)" stroke="#08061a" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M208 196 C230 222 246 238 260 246 C284 254 312 260 344 264" fill="none" stroke="#08061a" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M208 196 C230 222 246 238 260 246 C284 254 312 260 344 264" fill="none" stroke="url(#mm-gold)" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M260 246 C282 244 302 238 322 234 M260 246 C274 234 286 224 296 220 M256 244 C254 226 256 210 262 196 M246 228 C246 208 244 194 238 184 M260 246 C300 254 326 260 342 264" fill="none" stroke="#b6a6ff" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>' +
        '<circle cx="260" cy="246" r="6" fill="url(#mm-gold)" stroke="#140d05" stroke-width="1.8"/>' +
        '</g>';
    }

    var puffs = '';
    [[300, 132, 30, 44, -30, 2.0], [332, 146, 38, 36, -16, 2.2], [352, 164, 34, 38, -6, 2.1], [322, 172, 26, 46, 6, 1.9],
     [358, 192, 30, 34, 16, 2.2], [300, 196, 34, 28, 34, 2.0], [330, 204, 24, 30, 44, 1.8], [344, 128, 22, 52, -40, 1.7]].forEach(function (p, i) {
      puffs += '<circle class="puff" cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#e6b8ff" style="--dx:' + p[3] + 'px;--dy:' + p[4] + 'px;--s:' + p[5] + ';--i:' + i + '"/>';
    });

    var body =
      /* 半透明尾膜 */
      '<g class="tailmembrane">' +
      '<path d="M226 164 C276 140 328 126 380 122 C376 144 368 160 372 178 C362 188 350 180 344 174 C338 190 326 202 312 206 C296 212 274 214 250 208 Z" fill="url(#mm-veil)" stroke="#ffd0ee" stroke-width="1.4" stroke-opacity=".5" stroke-linejoin="round"/>' +
      '<path d="M240 168 C290 152 334 140 372 134 M244 182 C296 170 336 164 370 166 M248 196 C292 190 326 190 358 184 M256 172 C290 162 326 152 356 148" fill="none" stroke="#ffe1f3" stroke-width="1.2" stroke-dasharray="4 5" opacity=".5"/>' +
      '</g>' +
      /* 蝠翼 */
      wing('up') + wing('down') +
      /* 机舱与独眼 */
      '<g class="pod">' +
      '<path d="M148 170 C158 148 190 142 218 154 C244 164 256 188 246 206 C228 222 190 220 166 208 C152 198 144 184 148 170 Z" fill="url(#mm-body)" stroke="#08061a" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M206 150 C230 162 242 186 232 206" fill="none" stroke="url(#mm-gold)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M170 150 C194 148 214 156 228 170" fill="none" stroke="#cbb6ff" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>' +
      '<circle cx="232" cy="166" r="3.4" fill="url(#mm-gold)" stroke="#140d05" stroke-width="1.1"/>' +
      '<circle cx="240" cy="184" r="3" fill="url(#mm-gold)" stroke="#140d05" stroke-width="1.1"/>' +
      '<g class="eye" transform="translate(162 176)">' +
      '<circle class="fx" r="32" fill="url(#mm-aura)"/>' +
      '<circle r="18" fill="#160c26" stroke="#05030e" stroke-width="2.8"/>' +
      '<g class="iris">' +
      '<circle r="13.6" fill="url(#mm-iris)" stroke="#ffd0ec" stroke-width="1.4"/>' +
      '<circle r="9.6" fill="none" stroke="#ffe6f4" stroke-width="1.4" stroke-dasharray="4 5" opacity=".75"/>' +
      '<ellipse class="pupil" rx="3.4" ry="8.2" fill="#3a0624"/>' +
      '<circle cx="-3.6" cy="-4.4" r="2.6" fill="#fff0f8"/>' +
      '</g></g>' +
      '<path d="M142 165 C150 152 170 148 184 158" fill="none" stroke="#7d6cc8" stroke-width="4.6" stroke-linecap="round"/>' +
      '<path d="M142 187 C152 198 172 200 182 190" fill="none" stroke="#6a5bb8" stroke-width="4.6" stroke-linecap="round"/>' +
      '</g>' +
      /* 尾膜化雾（阵亡显形） */
      '<g class="fx mist" style="opacity:0">' + puffs + '</g>' +
      /* 阵亡骨片 */
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -4 L26 -2 L22 5 L-2 4 Z', 'url(#mm-gold)', -56, -44, -70, 0) +
      shard('M0 -4 L24 0 L18 6 L-4 3 Z', '#b6a6ff', -40, 56, 60, 1) +
      shard('M0 -5 L30 -1 L24 7 L-4 5 Z', 'url(#mm-wing)', 52, -46, 80, 2) +
      shard('M0 -4 L22 1 L16 7 L-4 3 Z', '#ff9ad4', 62, 48, -66, 3) +
      shard('M0 -4 L18 0 L14 6 L-4 3 Z', 'url(#mm-gold)', 30, 64, 100, 4) +
      '</g>';

    return wrap('雾隐侦察机 · 单目蝠翼', [144, 176], [186, 176], defs, body);
  }

  /* ==========================================================================
   * 小怪 03 · 栈影 —— 斜叠的三片黑晶薄刃（琥珀眼）
   * 朝左。刃长 174、厚约 28；下/中/上三片中心 (136,262) / (178,222) / (220,182)，
   * 倾角 −15° / −10° / −5°。蓄力自下向上点亮刃光，阵亡自上而下逆序剥落。
   * ======================================================================== */
  function stack() {
    var defs =
      lg('ms-blade', 0, 0, 1, 1, [[0, '#2b3558'], [.42, '#111729'], [1, '#04060e']]) +
      lg('ms-blade2', 0, 0, 1, 1, [[0, '#232c4c'], [.5, '#0d1222'], [1, '#03050b']]) +
      lg('ms-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      rg('ms-eye', .42, .38, .62, [[0, '#fffbe8'], [.32, '#ffd166'], [.72, '#ff9a2e'], [1, '#a34a0c']]) +
      rg('ms-aura', .5, .5, .5, [[0, '#ffc46b', .8], [.55, '#ff8a2a', .28], [1, '#ff8a2a', 0]]) +
      lg('ms-edge', 0, 0, 1, 0, [[0, '#ffe9bd', .2], [.35, '#ffcf7e', .95], [.75, '#fff6e0'], [1, '#ffb14e', .3]]) +
      fGlow('ms-glow', 3) + fBlur('ms-blur', 2.4);

    function blade(k, cx, cy, rot) {
      return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')">' +
        '<g class="blade blade--' + k + '">' +
        /* 晶体尾屑（刃后小晶簇，破轮廓单一感） */
        '<path d="M66 -20 L88 -30 L80 -8 L84 12 L62 18 Z" fill="url(#ms-blade2)" stroke="#050810" stroke-width="2" stroke-linejoin="round"/>' +
        /* 刃体 */
        '<path d="M-88 0 L-52 -15 L74 -13 L88 0 L74 13 L52 15 Z" fill="url(#ms-blade)" stroke="#04060e" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M-70 -2 L-50 -10 L68 -9 L78 -2 Z" fill="#5a6cc0" opacity=".22"/>' +
        '<path d="M-74 -4 L-50 -13 L72 -11" fill="none" stroke="#8b98ff" stroke-width="1.8" opacity=".6" stroke-linejoin="round"/>' +
        '<path d="M-60 7 L-38 11 L44 11" fill="none" stroke="#4a568a" stroke-width="1.4" opacity=".7"/>' +
        '<path d="M-16 -12 L-4 12 M26 -12 L36 12" fill="none" stroke="#070a16" stroke-width="1.8" opacity=".8"/>' +
        '<path d="M-16 -12 L-4 12 M26 -12 L36 12" fill="none" stroke="#7f8cd8" stroke-width=".8" opacity=".45"/>' +
        /* 琥珀眼缝 */
        '<g transform="translate(-44 -1)">' +
        '<circle class="fx" r="13" fill="url(#ms-aura)"/>' +
        '<g class="eye">' +
        '<ellipse rx="7.4" ry="4.6" fill="#120b04" stroke="#04060e" stroke-width="1.8"/>' +
        '<ellipse class="iris" rx="5.4" ry="3.2" fill="url(#ms-eye)"/>' +
        '<path class="pupil" d="M0 -3.2 L1.8 0 L0 3.2 L-1.8 0 Z" fill="#2a1204"/>' +
        '<circle cx="-2" cy="-1.2" r="1" fill="#fffbe8"/>' +
        '</g></g>' +
        /* 刃光（蓄力点亮，默认隐藏） */
        '<path class="fx edge" d="M-84 0 L-52 -15 L74 -13 L88 0" fill="none" stroke="url(#ms-edge)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" filter="url(#ms-glow)" style="opacity:0"/>' +
        '</g></g>';
    }

    var body =
      blade(0, 130, 268, -15) + blade(1, 178, 224, -10) + blade(2, 226, 180, -5) +
      /* 刃间碎晶（悬浮，强化“斜叠”节奏） */
      '<g class="fx chips" style="opacity:.85">' +
      '<path d="M198 250 l7 -9 l5 9 l-6 6 Z" fill="#1a2138" stroke="#070a16" stroke-width="1.4"/>' +
      '<path d="M242 210 l6 -8 l5 8 l-6 5 Z" fill="#1a2138" stroke="#070a16" stroke-width="1.4"/>' +
      '<path d="M120 296 l5 -6 l4 6 l-5 4 Z" fill="#141a2e" stroke="#070a16" stroke-width="1.2"/>' +
      '</g>' +
      /* 阵亡：黑晶碎裂 */
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -12 L22 -4 L18 10 L-6 8 Z', 'url(#ms-blade)', -50, -56, -100, 0) +
      shard('M0 -8 L18 0 L12 9 L-6 4 Z', '#8b98ff', -34, 54, 80, 1) +
      shard('M0 -9 L24 -2 L18 8 L-6 5 Z', 'url(#ms-blade2)', 44, -50, 120, 2) +
      shard('M0 -7 L18 0 L12 8 L-6 4 Z', '#ffcf7e', 58, 50, -90, 3) +
      shard('M0 -8 L20 0 L14 8 L-6 4 Z', 'url(#ms-blade)', 86, 8, 160, 4) +
      shard('M0 -6 L14 0 L10 7 L-4 3 Z', 'url(#ms-blade2)', -70, 18, -140, 5) +
      shard('M0 -6 L16 -1 L12 7 L-4 3 Z', '#ffb14e', 20, 70, 70, 6) +
      '</g>';

    return wrap('栈影 · 三片黑晶薄刃', [45, 291], [178, 224], defs, body);
  }

  /* ==========================================================================
   * 小怪 04 · 幽灵进程 —— 空心斗篷裹着一团离散像素（紫红眼）
   * 朝左。斗篷 (92..300,74..336)，头罩开口在左前；胸口与罩内 26 枚像素。
   * 蓄力投影分身错位；阵亡本体坍缩、像素飞散。
   * ======================================================================== */
  function ghost() {
    var defs =
      lg('mg-cloak', 0, 0, .2, 1, [[0, '#221c4e'], [.45, '#0e0c28'], [1, '#04040f']]) +
      lg('mg-rim', 0, 0, 0, 1, [[0, '#b48cff'], [.5, '#ff7ac0'], [1, '#7a5cff']]) +
      rg('mg-aura', .5, .5, .5, [[0, '#ff8fd0', .8], [.55, '#ff3d9a', .28], [1, '#ff3d9a', 0]]) +
      rg('mg-eye', .42, .38, .62, [[0, '#fff0f8'], [.32, '#ff9ad4'], [.72, '#ff3d9a'], [1, '#8f0f56']]) +
      lg('mg-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#d8a45c'], [1, '#7a4c1c']]) +
      fGlow('mg-glow', 3) + fBlur('mg-blur', 3);

    var cloak = 'M196 74 C158 76 132 104 124 148 C118 190 108 224 92 260 C88 268 96 274 106 272 C114 290 118 304 128 318 C138 308 146 300 154 314 C160 326 170 330 176 322 C184 334 198 336 206 326 C214 318 226 314 240 322 C252 328 264 318 272 300 C282 282 286 262 292 240 C300 206 294 160 274 122 C256 90 230 72 196 74 Z';

    /* 26 枚离散像素 */
    var rand = lcg(41), px = '', cols = ['#ff7ac0', '#c48cff', '#ffe3f2', '#8f7dff', '#ffb14e'];
    for (var i = 0; i < 26; i++) {
      var x = 138 + rand() * 112, y = 128 + rand() * 152, s = 4 + rand() * 4.4;
      var dx = Math.round((x - 186) * 1.5 + (rand() - .5) * 44), dy = Math.round((y - 200) * 1.2 - 24 - rand() * 34);
      var rr = Math.round((rand() - .5) * 300);
      px += '<rect class="px" x="' + n(x - s / 2) + '" y="' + n(y - s / 2) + '" width="' + n(s) + '" height="' + n(s) + '" fill="' + cols[i % cols.length] + '" style="--i:' + i + ';--dx:' + dx + 'px;--dy:' + dy + 'px;--r:' + rr + 'deg"/>';
    }

    var body =
      /* 投影分身（蓄力错位） */
      '<g class="clone clone--a fx" style="opacity:0"><path d="' + cloak + '" fill="none" stroke="#b48cff" stroke-width="3.4" stroke-linejoin="round"/></g>' +
      '<g class="clone clone--b fx" style="opacity:0"><path d="' + cloak + '" fill="none" stroke="#ff7ac0" stroke-width="3" stroke-linejoin="round"/></g>' +
      '<g class="ghost">' +
      '<g class="cloak">' +
      '<path d="' + cloak + '" fill="url(#mg-cloak)" stroke="#04040f" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="' + cloak + '" fill="none" stroke="url(#mg-rim)" stroke-width="2.6" opacity=".75" stroke-linejoin="round"/>' +
      /* 罩内暗腔 */
      '<path class="cowl" d="M178 110 C150 122 136 154 140 190 C143 212 156 228 172 234 C164 206 166 166 188 136 C204 114 220 104 228 98 C208 96 192 100 178 110 Z" fill="#05040f" stroke="#2a2652" stroke-width="1.6"/>' +
      /* 斗篷褶线 */
      '<path d="M226 96 C244 122 252 160 246 200 C242 232 232 262 226 286 M264 118 C276 150 280 186 272 222 C266 248 258 268 250 286" fill="none" stroke="#34306a" stroke-width="2" opacity=".7" stroke-linecap="round"/>' +
      '<path d="M198 84 C170 92 148 118 138 152" fill="none" stroke="#6a5cc0" stroke-width="1.8" opacity=".5" stroke-linecap="round"/>' +
      '</g>' +
      /* 像素团 */
      '<g class="pixels">' + px + '</g>' +
      /* 双眼 */
      '<g class="eye eye--a" transform="translate(162 164) rotate(-8)">' +
      '<circle class="fx" r="18" fill="url(#mg-aura)"/>' +
      '<ellipse rx="8.4" ry="5.4" fill="url(#mg-eye)" stroke="#ffe6f4" stroke-width="1.2"/>' +
      '<ellipse class="pupil" rx="2" ry="4.6" fill="#3a0624"/>' +
      '</g>' +
      '<g class="eye eye--b" transform="translate(190 157) rotate(-10)">' +
      '<circle class="fx" r="15" fill="url(#mg-aura)"/>' +
      '<ellipse rx="6.8" ry="4.4" fill="url(#mg-eye)" stroke="#ffe6f4" stroke-width="1.1"/>' +
      '<ellipse class="pupil" rx="1.8" ry="3.8" fill="#3a0624"/>' +
      '</g>' +
      '</g>' +
      /* 阵亡爆点（小范围，非通用爆炸） */
      '<g class="fx death-spark" style="opacity:0">' +
      '<circle cx="188" cy="206" r="40" fill="url(#mg-aura)"/>' + spark(188, 206, 24, '#ffe3f2') +
      '</g>';

    return wrap('幽灵进程 · 空心斗篷', [112, 180], [196, 196], defs, body);
  }

  /* ==========================================================================
   * 小怪 05 · 索引猎手 —— 弯钩状猎隼，额前分叉准星（琥珀眼）
   * 朝左。鹘首 (146,156)，喙尖 (82,168)；上翼尖 (356,72)、下翼尖 (350,214)；
   * 尾羽在 (286,236) 向右下散开。蓄力准星旋转锁定，阵亡羽刃散开。
   * ======================================================================== */
  function hunter() {
    var defs =
      lg('mh-body', 0, 0, .4, 1, [[0, '#5470b8'], [.45, '#23366e'], [1, '#0a1230']]) +
      lg('mh-wing', 0, 0, .7, 1, [[0, '#4a64ac'], [.45, '#1f3064'], [1, '#080f2a']]) +
      lg('mh-wing2', 0, 0, .7, 1, [[0, '#3a5294'], [.5, '#18285a'], [1, '#070c24']]) +
      lg('mh-white', 0, 0, 0, 1, [[0, '#fffaf0'], [.55, '#e6d9c0'], [1, '#9c8b6a']]) +
      lg('mh-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      rg('mh-eye', .42, .38, .62, [[0, '#fffbe8'], [.32, '#ffd166'], [.72, '#ff9a2e'], [1, '#a34a0c']]) +
      rg('mh-aura', .5, .5, .5, [[0, '#ffc46b', .8], [.55, '#ff8a2a', .28], [1, '#ff8a2a', 0]]) +
      lg('mh-streak', 0, 0, 1, 0, [[0, '#ffcf7e', 0], [.5, '#ffcf7e', .5], [1, '#fff3d6', .9]]) +
      fGlow('mh-glow', 2.8) + fBlur('mh-blur', 2.6);

    /* 散开的羽刃（阵亡显形） */
    var feathers = '';
    [[150, 96, -60, -48, -80, 0], [206, 82, -34, -62, -50, 1], [262, 76, 2, -66, -20, 2], [320, 74, 34, -56, 22, 3],
     [332, 204, 44, 22, 60, 4], [284, 210, 30, 40, 40, 5], [228, 196, 8, 54, 16, 6], [292, 232, 40, 54, 54, 7]].forEach(function (f, i) {
      feathers += '<g transform="translate(' + f[0] + ' ' + f[1] + ') rotate(' + (i * 24 + 18) + ')">' +
        '<g class="feather-blade" style="--dx:' + f[2] + 'px;--dy:' + f[3] + 'px;--r:' + f[4] + 'deg;--i:' + f[5] + '">' +
        '<path d="M-26 0 L-6 -6 L24 -3 L30 0 L22 4 L-6 6 Z" fill="url(#mh-wing)" stroke="#060b1e" stroke-width="1.8"/>' +
        '<path d="M-22 0 L26 0" fill="none" stroke="#d8b47a" stroke-width="1.2" opacity=".8"/>' +
        '</g></g>';
    });

    var body =
      /* 尾羽 */
      '<g class="tail" transform="translate(280 234)">' +
      '<path d="M-6 -6 C10 18 28 42 54 66 C34 60 14 44 0 22 Z" fill="url(#mh-wing2)" stroke="#060b1e" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M0 -10 C20 6 42 20 68 32 C46 36 22 28 2 10 Z" fill="url(#mh-wing)" stroke="#060b1e" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M4 -14 C26 -6 50 0 78 2 C56 12 28 12 6 2 Z" fill="url(#mh-wing2)" stroke="#060b1e" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M6 -8 L58 26 M8 -2 L60 16 M8 -6 L62 2" fill="none" stroke="#d8b47a" stroke-width="1.3" opacity=".6"/>' +
      '</g>' +
      /* 上翼（羽刃） */
      '<g class="wing wing--up">' +
      '<path d="M196 164 C238 124 292 88 352 72 C362 70 368 80 360 90 C352 100 348 104 340 108 C348 112 354 116 352 122 C330 128 318 132 314 134 C322 140 328 144 326 148 C304 152 292 152 288 154 C294 162 298 166 294 170 C272 168 258 168 252 170 C256 176 256 180 250 182 C232 176 216 172 204 174 Z" fill="url(#mh-wing)" stroke="#060b1e" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M200 162 C242 124 294 90 352 74" fill="none" stroke="url(#mh-gold)" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M212 158 C244 128 286 100 330 84 M232 158 C262 142 296 130 338 108 M248 164 C276 154 306 148 324 144 M256 170 C280 168 296 168 308 170" fill="none" stroke="#a9c0ff" stroke-width="1.5" opacity=".5" stroke-linecap="round"/>' +
      '</g>' +
      /* 下翼 */
      '<g class="wing wing--down">' +
      '<path d="M200 186 C244 188 296 196 350 212 C360 216 362 226 352 230 C342 234 336 232 328 230 C336 236 340 242 336 246 C314 244 300 242 296 242 C304 250 306 256 300 258 C280 250 268 246 262 244 C266 252 268 258 262 260 C240 250 224 242 208 234 Z" fill="url(#mh-wing2)" stroke="#060b1e" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M204 190 C246 194 296 202 348 216" fill="none" stroke="url(#mh-gold)" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M214 196 C248 200 288 208 326 218 M232 202 C260 208 292 216 312 226 M248 212 C274 218 290 226 300 240" fill="none" stroke="#a9c0ff" stroke-width="1.5" opacity=".45" stroke-linecap="round"/>' +
      '</g>' +
      /* 躯干与胸羽 */
      '<g class="pod">' +
      '<path d="M152 146 C130 146 110 156 96 172 C86 182 88 194 100 200 C136 216 190 228 262 240 C282 244 300 240 298 226 C290 208 258 190 220 172 C196 160 172 148 152 146 Z" fill="url(#mh-body)" stroke="#060b1e" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M118 176 C136 166 164 168 190 182 C212 194 232 210 250 226 C210 226 170 218 140 204 C122 196 110 186 118 176 Z" fill="url(#mh-white)" opacity=".88"/>' +
      '<path d="M128 186 C146 182 168 186 188 196 M144 202 C160 200 178 204 196 212 M170 184 C188 190 204 200 220 212" fill="none" stroke="#8a7c60" stroke-width="1.4" opacity=".6" stroke-linecap="round"/>' +
      '<path d="M214 176 C238 188 258 202 274 220" fill="none" stroke="#d8b47a" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>' +
      /* 收拢的爪 */
      '<path d="M180 222 C174 230 170 240 174 248 C178 240 184 234 190 230 Z" fill="url(#mh-gold)" stroke="#140d05" stroke-width="1.6"/>' +
      '<path d="M196 228 C192 236 190 244 194 252 C198 244 202 238 208 236 Z" fill="url(#mh-gold)" stroke="#140d05" stroke-width="1.6"/>' +
      '</g>' +
      /* 头部：喙、准星、眼 */
      '<g transform="translate(146 156)"><g class="head">' +
      '<path d="M20 -20 C2 -24 -18 -18 -28 -4 C-30 8 -18 18 0 18 C16 16 26 4 26 -8 C26 -14 24 -18 20 -20 Z" fill="url(#mh-body)" stroke="#060b1e" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M-18 -13 C-6 -22 10 -20 20 -12" fill="none" stroke="url(#mh-gold)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g class="muzzle">' +
      '<path d="M-26 -2 C-40 -6 -54 0 -64 12 C-54 8 -46 8 -38 8 C-34 4 -30 2 -24 4 Z" fill="url(#mh-gold)" stroke="#140d05" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M-24 6 C-34 8 -42 12 -46 16 C-38 14 -30 12 -22 12 Z" fill="#8a5a22" stroke="#140d05" stroke-width="1.8" stroke-linejoin="round"/>' +
      '</g>' +
      '<g class="eye" transform="translate(-1 -3)">' +
      '<circle class="fx" r="15" fill="url(#mh-aura)"/>' +
      '<circle r="8.6" fill="#170e06" stroke="#05080f" stroke-width="2"/>' +
      '<circle class="iris" r="6.4" fill="url(#mh-eye)"/>' +
      '<circle class="pupil" r="2.6" fill="#2a1204"/><circle cx="-2" cy="-2" r="1.3" fill="#fffbe8"/>' +
      '<path d="M-9 -7 C-3 -11 5 -10 9 -6" fill="none" stroke="#8aa4ff" stroke-width="2" stroke-linecap="round"/>' +
      '</g>' +
      /* 分叉准星（蓄力旋转锁定） */
      '<g transform="translate(-4 -23)"><g class="cross">' +
      '<circle class="fx" r="17" fill="url(#mh-aura)" opacity=".7"/>' +
      '<path d="M-22 0 H22 M0 -14 V12 M-22 0 l-7 -5 M-22 0 l-7 5 M22 0 l7 -5 M22 0 l7 5 M0 -14 l-5 -5 M0 -14 l5 -5" fill="none" stroke="#120b04" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M-22 0 H22 M0 -14 V12 M-22 0 l-7 -5 M-22 0 l-7 5 M22 0 l7 -5 M22 0 l7 5 M0 -14 l-5 -5 M0 -14 l5 -5" fill="none" stroke="#ffe6b0" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle r="5.4" fill="none" stroke="#ffe6b0" stroke-width="2.2"/><circle r="1.8" fill="#fffbe8"/>' +
      '</g></g>' +
      '</g></g>' +
      /* 特效：疾掠速度线、准星锁定闪、阵亡羽刃 */
      '<g class="fx pass-lines" style="opacity:0">' +
      '<path d="M6 118 H96 M16 138 H110 M2 236 H88" fill="none" stroke="url(#mh-streak)" stroke-width="3.4" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="fx lock-flash" style="opacity:0">' +
      '<circle cx="142" cy="133" r="26" fill="none" stroke="#ffe6b0" stroke-width="2.4" stroke-dasharray="10 7"/>' + spark(142, 133, 12, '#fff3d6') +
      '</g>' +
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -5 L24 -2 L20 6 L-4 4 Z', 'url(#mh-wing)', -48, -50, -80, 0) +
      shard('M0 -4 L22 0 L16 6 L-4 3 Z', 'url(#mh-white)', -36, 52, 64, 1) +
      shard('M0 -5 L20 -1 L16 6 L-4 4 Z', 'url(#mh-gold)', 40, -44, 90, 2) +
      shard('M0 -4 L16 0 L12 6 L-4 3 Z', '#ffcf7e', 56, 22, -70, 3) +
      '</g>' +
      '<g class="fx feathers" style="opacity:0">' + feathers + '</g>';

    return wrap('索引猎手 · 弯钩猎隼', [82, 168], [190, 186], defs, body);
  }

  /* ==========================================================================
   * 小怪 06 · 晶格哨兵 —— 悬空立方体，棱角嵌有小卫星（紫红眼）
   * 朝左。等轴立方体中心 (200,196)，外接半径 92（顶 (200,104)、底 (200,288)、
   * 左棱 x=120、右棱 x=280）；左脸嵌菱形眼 (162,216)；8 枚角卫星。
   * ======================================================================== */
  function lattice() {
    var defs =
      lg('ml-top', 0, 0, .4, 1, [[0, '#4b429a'], [.5, '#2a2462'], [1, '#141039']]) +
      lg('ml-right', 0, 0, 1, 1, [[0, '#251f5c'], [.6, '#141038'], [1, '#0a0822']]) +
      lg('ml-left', 0, 0, 1, 1, [[0, '#1d184c'], [.6, '#0f0c2c'], [1, '#07061a']]) +
      lg('ml-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      lg('ml-orb', 0, 0, 1, 1, [[0, '#fff0f8'], [.45, '#ff8fd0'], [1, '#b3226e']]) +
      rg('ml-aura', .5, .5, .5, [[0, '#ff8fd0', .8], [.55, '#ff3d9a', .28], [1, '#ff3d9a', 0]]) +
      rg('ml-eye', .42, .38, .62, [[0, '#fff0f8'], [.3, '#ff9ad4'], [.68, '#ff3d9a'], [1, '#8f0f56']]) +
      fGlow('ml-glow', 3) + fBlur('ml-blur', 2.6);

    var C = [200, 196];
    var corners = [[200, 104], [280, 150], [280, 242], [200, 288], [120, 242], [120, 150], [158, 82], [252, 306]];
    var sat = '';
    corners.forEach(function (p, k) {
      var big = k < 6;
      sat += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="corner corner--' + k + '">' +
        '<circle class="fx" r="16" fill="url(#ml-aura)" opacity=".6"/>' +
        '<circle r="' + (big ? 9 : 6.6) + '" fill="#120c2a" stroke="url(#ml-gold)" stroke-width="' + (big ? 2.8 : 2.2) + '"/>' +
        '<circle class="orb" r="' + (big ? 4.6 : 3.4) + '" fill="url(#ml-orb)"/>' +
        '<circle cx="' + (big ? -1.6 : -1.2) + '" cy="' + (big ? -1.6 : -1.2) + '" r="' + (big ? 1.2 : .9) + '" fill="#fff0f8"/>' +
        (big ? '<path d="M-12 0 H12 M0 -12 V12" fill="none" stroke="#ffe6b0" stroke-width="1.2" opacity=".6"/>' : '') +
        '</g></g>';
    });

    var body =
      /* 内发光（慢闪） */
      '<g class="fx inner-glow" style="opacity:.5"><circle cx="200" cy="196" r="86" fill="url(#ml-aura)" opacity=".45"/></g>' +
      /* 立方体三面 */
      '<g class="cube">' +
      '<path class="face face--top" d="M200 104 L280 150 L200 196 L120 150 Z" fill="url(#ml-top)" stroke="#07061a" stroke-width="4" stroke-linejoin="round"/>' +
      '<path class="face face--right" d="M280 150 L280 242 L200 288 L200 196 Z" fill="url(#ml-right)" stroke="#07061a" stroke-width="4" stroke-linejoin="round"/>' +
      '<path class="face face--left" d="M120 150 L200 196 L200 288 L120 242 Z" fill="url(#ml-left)" stroke="#07061a" stroke-width="4" stroke-linejoin="round"/>' +
      /* 面纹：晶格细线 */
      '<path d="M160 124 L240 172 M200 144 L280 192 M240 124 L160 172 M160 218 L160 268 M200 240 L200 288 M240 214 L240 262" fill="none" stroke="#7a6ad8" stroke-width="1.3" opacity=".4"/>' +
      '<path d="M132 158 L190 204 M140 156 L192 198" fill="none" stroke="#b6a6ff" stroke-width="1.6" opacity=".55"/>' +
      /* 裂纹（阵亡显形） */
      '<g class="fx cracks" style="opacity:0">' +
      '<path d="M150 170 L176 190 L168 212 L204 232 M280 170 L248 186 L236 206 L252 224 M200 196 L214 176 L230 180" fill="none" stroke="#ffd9f0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#ml-glow)"/>' +
      '</g>' +
      '</g>' +
      /* 内框 Y */
      '<g class="frame-inner">' +
      '<path d="M120 150 L200 196 M280 150 L200 196 M200 196 V288" fill="none" stroke="#07061a" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M120 150 L200 196 M280 150 L200 196 M200 196 V288" fill="none" stroke="url(#ml-gold)" stroke-width="4.4" stroke-linecap="round"/>' +
      '</g>' +
      /* 外框（蓄力反转 180°） */
      '<g class="frame-outer">' +
      '<path d="M200 104 L280 150 L280 242 L200 288 L120 242 L120 150 Z" fill="none" stroke="#07061a" stroke-width="10" stroke-linejoin="round"/>' +
      '<path d="M200 104 L280 150 L280 242 L200 288 L120 242 L120 150 Z" fill="none" stroke="url(#ml-gold)" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M200 104 L280 150 L280 242 L200 288 L120 242 L120 150 Z" fill="none" stroke="#fff3d0" stroke-width="1.4" stroke-linejoin="round" opacity=".55"/>' +
      /* 角括号（让 180° 反转可读） */
      '<path d="M200 104 l-14 -8 M200 104 l14 -8 M280 150 l16 -4 M280 150 l8 16 M280 242 l8 -16 M280 242 l16 4 M200 288 l-14 8 M200 288 l14 8 M120 242 l-16 4 M120 242 l-8 -16 M120 150 l-8 16 M120 150 l-16 -4" fill="none" stroke="url(#ml-gold)" stroke-width="4" stroke-linecap="round"/>' +
      /* 反向黄铜弧（上行） */
      '<path d="M236 116 A92 92 0 0 1 278 142" fill="none" stroke="#ffe6b0" stroke-width="3.4" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M276 232 A92 92 0 0 1 238 272" fill="none" stroke="#ffcf7e" stroke-width="2.2" stroke-linecap="round" opacity=".5" stroke-dasharray="5 6"/>' +
      /* 外圈虚线轨 */
      '<path d="M200 84 L294 138 L294 254 L200 308 L106 254 L106 138 Z" fill="none" stroke="#b6a6ff" stroke-width="1.3" stroke-dasharray="4 8" opacity=".45"/>' +
      '</g>' +
      /* 左脸菱形眼 */
      '<g class="eye" transform="translate(162 216)">' +
      '<circle class="fx" r="32" fill="url(#ml-aura)"/>' +
      '<path d="M0 -17 L14 0 L0 17 L-14 0 Z" fill="#160a26" stroke="#05030e" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M0 -11.6 L9.4 0 L0 11.6 L-9.4 0 Z" fill="url(#ml-eye)" stroke="#ffe6f4" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path class="pupil" d="M0 -6.4 L2.6 0 L0 6.4 L-2.6 0 Z" fill="#2a0620"/>' +
      '<circle cx="-3.2" cy="-3.6" r="1.6" fill="#fff0f8"/>' +
      '</g>' +
      /* 角卫星 */
      '<g class="corners">' + sat + '</g>' +
      /* 攻击刃弧 */
      '<g class="fx edge-slash" style="opacity:0">' +
      '<path d="M96 160 C86 186 88 214 98 240" fill="none" stroke="#ff9ad4" stroke-width="6" stroke-linecap="round" filter="url(#ml-glow)"/>' +
      '<path d="M74 176 C66 194 66 210 74 228" fill="none" stroke="#ffe6f4" stroke-width="2.6" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -9 L20 -3 L16 8 L-5 6 Z', 'url(#ml-top)', -56, -48, -80, 0) +
      shard('M0 -7 L18 0 L12 8 L-5 4 Z', 'url(#ml-orb)', -44, 54, 60, 1) +
      shard('M0 -8 L20 -2 L16 8 L-5 5 Z', 'url(#ml-right)', 40, -54, 90, 2) +
      shard('M0 -7 L16 0 L12 7 L-5 4 Z', 'url(#ml-gold)', 54, 52, -70, 3) +
      shard('M0 -8 L20 0 L14 8 L-5 4 Z', 'url(#ml-left)', 84, 14, 120, 4) +
      '</g>';

    return wrap('晶格哨兵 · 悬空立方体', [104, 208], [200, 196], defs, body);
  }

  /* ==========================================================================
   * 小怪 07 · 日蚀兽 —— 张开獠牙的黑日，环绕一圈日珥（琥珀眼）
   * 朝左。黑日圆心 (224,200)、r84（上下两半可中裂）；口裂朝左，上下颚铰点
   * (258,190)/(258,210)，獠牙探至 x≈104；日珥 8 道绕日面外缘 (r86..124)。
   * ======================================================================== */
  function eclipse() {
    var defs =
      rg('me-sun', .42, .38, .7, [[0, '#33264a'], [.45, '#140e20'], [.82, '#07050e'], [1, '#030208']]) +
      lg('me-rim', 0, 0, 1, 1, [[0, '#fff3c4'], [.32, '#ffb347'], [.68, '#ff6a2a'], [1, '#8a2a12']]) +
      lg('me-prom', 0, 0, 1, 1, [[0, '#ffe6a8'], [.42, '#ff9a3c'], [1, '#e0401c']]) +
      lg('me-jaw', 0, 0, .3, 1, [[0, '#3a3058'], [.45, '#191327'], [1, '#070510']]) +
      lg('me-fang', 0, 0, 0, 1, [[0, '#fff0d2'], [.5, '#d8b27a'], [1, '#7a5626']]) +
      lg('me-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      rg('me-eye', .42, .38, .62, [[0, '#fffbe8'], [.32, '#ffd166'], [.72, '#ff9a2e'], [1, '#a34a0c']]) +
      rg('me-aura', .5, .5, .5, [[0, '#ffb35c', .75], [.55, '#ff5f2a', .3], [1, '#ff5f2a', 0]]) +
      rg('me-inner', .5, .5, .5, [[0, '#ffffff'], [.4, '#ffe6a8'], [.8, '#ff8a2e', .85], [1, '#ff5f2a', 0]]) +
      fGlow('me-glow', 3.2) + fBlur('me-blur', 3);

    /* 日珥：自日面外缘鼓出的弧环 */
    var prom = '';
    [[336, 12, 28, 8], [6, 13, 38, 9], [36, 11, 26, 7.5], [66, 12, 34, 8.5], [102, 13, 30, 8], [140, 12, 40, 9], [182, 11, 26, 7.5], [214, 12, 34, 8.5]].forEach(function (p, i) {
      var a = polar(224, 200, 86, p[0] - p[1]), b = polar(224, 200, 86, p[0] + p[1]);
      var c1 = polar(224, 200, 86 + p[2], p[0] - p[1] * 1.45), c2 = polar(224, 200, 86 + p[2], p[0] + p[1] * 1.45);
      prom += '<path class="prom prom--' + i + '" d="M' + n(a[0]) + ' ' + n(a[1]) + ' C' + n(c1[0]) + ' ' + n(c1[1]) + ' ' + n(c2[0]) + ' ' + n(c2[1]) + ' ' + n(b[0]) + ' ' + n(b[1]) +
        '" fill="none" stroke="url(#me-prom)" stroke-width="' + p[3] + '" stroke-linecap="round"/>';
    });

    function fang(d, mirror) {
      var pts = d;
      return '<path class="fang" d="' + pts + '" fill="url(#me-fang)" stroke="#170d05" stroke-width="2.2" stroke-linejoin="round"/>';
    }

    var body =
      /* 日珥（结构性剪影） */
      '<g class="corona">' + prom + '</g>' +
      /* 背光辉光 */
      '<g class="fx sun-aura"><circle cx="224" cy="200" r="92" fill="url(#me-aura)" opacity=".8"/></g>' +
      /* 黑日：上下两半 */
      '<g class="sun">' +
      '<g class="sun-half sun-half--up">' +
      '<path d="M140 200 A84 84 0 0 1 308 200 L308 201 L140 201 Z" fill="url(#me-sun)" stroke="#05040a" stroke-width="3"/>' +
      '<path d="M140 200 A84 84 0 0 1 308 200" fill="none" stroke="url(#me-rim)" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M152 200 A72 72 0 0 1 296 200" fill="none" stroke="#ffb347" stroke-width="1.8" stroke-dasharray="4 8" opacity=".4"/>' +
      '<path d="M170 176 A66 66 0 0 1 244 150" fill="none" stroke="#ffcf7e" stroke-width="1.6" opacity=".3"/>' +
      '</g>' +
      '<g class="sun-half sun-half--down">' +
      '<path d="M140 200 A84 84 0 0 0 308 200 L308 199 L140 199 Z" fill="url(#me-sun)" stroke="#05040a" stroke-width="3"/>' +
      '<path d="M140 200 A84 84 0 0 0 308 200" fill="none" stroke="url(#me-rim)" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M152 200 A72 72 0 0 0 296 200" fill="none" stroke="#ffb347" stroke-width="1.8" stroke-dasharray="4 8" opacity=".4"/>' +
      '<path d="M176 230 A66 66 0 0 0 258 248" fill="none" stroke="#ffcf7e" stroke-width="1.6" opacity=".25"/>' +
      '</g>' +
      '</g>' +
      /* 中裂内光（阵亡显形） */
      '<g class="fx inner-light" style="opacity:0">' +
      '<ellipse cx="224" cy="200" rx="74" ry="38" fill="url(#me-inner)"/>' +
      '<ellipse cx="224" cy="200" rx="52" ry="10" fill="#ffffff" opacity=".9"/>' +
      '</g>' +
      /* 上颚 */
      '<g class="jaw jaw--up">' +
      fang('M104 150 L128 158 L114 190 Z') +
      fang('M136 150 L160 156 L148 194 Z') +
      fang('M172 158 L196 168 L184 202 Z') +
      fang('M206 172 L228 184 L218 214 Z') +
      '<path d="M264 182 C224 154 166 136 106 138 C94 140 92 152 102 158 C150 156 196 166 232 186 C244 194 258 192 264 182 Z" fill="url(#me-jaw)" stroke="#05040a" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M254 178 C220 155 168 140 108 142" fill="none" stroke="url(#me-gold)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M238 172 C204 154 162 145 124 144" fill="none" stroke="#8f7cf0" stroke-width="1.4" opacity=".45" stroke-linecap="round"/>' +
      '<g class="eye eye--up" transform="translate(214 165)">' +
      '<circle class="fx" r="16" fill="url(#me-aura)"/>' +
      '<circle r="9.4" fill="#120b06" stroke="#05040a" stroke-width="2"/>' +
      '<circle class="iris" r="7" fill="url(#me-eye)"/>' +
      '<ellipse class="pupil" rx="2.2" ry="4.4" fill="#2a1204"/><circle cx="-2" cy="-2.2" r="1.4" fill="#fffbe8"/>' +
      '<path d="M-11 -8 C-4 -12 5 -11 10 -6" fill="none" stroke="#ffcf7e" stroke-width="2.2" stroke-linecap="round"/>' +
      '</g>' +
      '</g>' +
      /* 下颚 */
      '<g class="jaw jaw--down">' +
      fang('M104 250 L128 242 L114 210 Z') +
      fang('M136 250 L160 244 L148 206 Z') +
      fang('M172 242 L196 232 L184 198 Z') +
      fang('M206 228 L228 216 L218 186 Z') +
      '<path d="M264 218 C224 246 166 264 106 262 C94 260 92 248 102 242 C150 244 196 234 232 214 C244 206 258 208 264 218 Z" fill="url(#me-jaw)" stroke="#05040a" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M254 222 C220 245 168 260 108 258" fill="none" stroke="url(#me-gold)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M238 228 C204 246 162 255 124 256" fill="none" stroke="#8f7cf0" stroke-width="1.4" opacity=".4" stroke-linecap="round"/>' +
      '<g class="eye eye--down" transform="translate(218 232)">' +
      '<circle class="fx" r="13" fill="url(#me-aura)"/>' +
      '<circle r="7.6" fill="#120b06" stroke="#05040a" stroke-width="1.8"/>' +
      '<circle class="iris" r="5.6" fill="url(#me-eye)"/>' +
      '<ellipse class="pupil" rx="1.8" ry="3.6" fill="#2a1204"/><circle cx="-1.6" cy="-1.8" r="1.1" fill="#fffbe8"/>' +
      '</g>' +
      '</g>' +
      /* 铰链 */
      '<g class="joint">' +
      '<circle cx="256" cy="191" r="8.4" fill="url(#me-gold)" stroke="#170d05" stroke-width="2.2"/><circle cx="256" cy="191" r="2.8" fill="#3a2410"/>' +
      '<circle cx="256" cy="209" r="8.4" fill="url(#me-gold)" stroke="#170d05" stroke-width="2.2"/><circle cx="256" cy="209" r="2.8" fill="#3a2410"/>' +
      '</g>' +
      /* 特效：咬合火星、中裂光爆、碎片 */
      '<g class="fx bite-flash" style="opacity:0">' +
      '<circle cx="106" cy="200" r="30" fill="url(#me-aura)"/>' + spark(106, 200, 20, '#fff3d6') +
      '<path d="M74 178 L52 166 M74 222 L52 234 M118 168 L128 148 M118 232 L128 252" fill="none" stroke="#ffbe6a" stroke-width="3.4" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -7 L22 -4 L28 3 L0 6 Z', 'url(#me-fang)', -58, -46, -90, 0) +
      shard('M0 -6 L20 0 L16 7 L-5 4 Z', 'url(#me-fang)', -46, 52, 70, 1) +
      shard('M0 -8 L24 -2 L18 8 L-6 5 Z', '#2a2038', 46, -44, 110, 2) +
      shard('M0 -7 L20 0 L14 8 L-5 4 Z', '#2a2038', 58, 48, -80, 3) +
      shard('M0 -6 L16 0 L12 7 L-4 3 Z', '#ff9a3c', 86, 4, 150, 4) +
      '</g>';

    return wrap('日蚀兽 · 张开獠牙的黑日', [92, 200], [224, 200], defs, body);
  }

  /* ==========================================================================
   * 小怪 08 · 数据水母 —— 三角伞盖、两条电缆触手（紫红眼）
   * 朝左。伞顶 (200,84)，伞缘 y≈198、x 116..284；电缆触手自 (178,206) /
   * (222,206) 垂至 (134,342) / (256,346)，末端带黄铜插头。
   * ======================================================================== */
  function jelly() {
    var defs =
      lg('mj-bell', 0, 0, .25, 1, [[0, '#f0d4ff', .95], [.35, '#a87af0', .88], [.72, '#6f54d8', .82], [1, '#ff7ac0', .78]]) +
      rg('mj-inner', .5, .36, .62, [[0, '#fff0ff', .85], [.5, '#ff9ad4', .35], [1, '#8f6cf0', 0]]) +
      lg('mj-cable', 0, 0, 0, 1, [[0, '#2a2258'], [.5, '#5a4aa8'], [1, '#2a2258']]) +
      lg('mj-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      rg('mj-eye', .42, .38, .62, [[0, '#fff0f8'], [.32, '#ff9ad4'], [.72, '#ff3d9a'], [1, '#8f0f56']]) +
      rg('mj-aura', .5, .5, .5, [[0, '#ff8fd0', .8], [.55, '#ff3d9a', .28], [1, '#ff3d9a', 0]]) +
      lg('mj-thread', 0, 0, 1, 0, [[0, '#ffe6f8', .1], [.5, '#ffe6f8', .9], [1, '#ff9ad4', .2]]) +
      fGlow('mj-glow', 3) + fBlur('mj-blur', 3);

    var threads = '';
    [116, 138, 160, 182, 204].forEach(function (y, i) {
      var w = 68 - Math.abs(184 - y) * 0.22;
      threads += '<path class="thread" d="M' + n(200 - w) + ' ' + y + ' Q' + n(170 - i * 4) + ' ' + (y - 8) + ' 200 ' + y + ' T' + n(200 + w) + ' ' + y + '" fill="none" stroke="url(#mj-thread)" stroke-width="2.6" stroke-linecap="round" style="--i:' + i + '"/>';
    });

    var body =
      /* 伞盖 */
      '<g class="bell">' +
      '<path d="M200 84 C172 86 140 130 118 176 C110 190 114 198 124 198 C134 208 148 208 158 200 C168 212 186 212 198 202 C210 212 228 212 238 200 C248 208 262 208 272 198 C282 198 286 190 280 176 C258 130 228 86 200 84 Z" fill="url(#mj-bell)" stroke="#170d2c" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M200 92 C186 128 158 168 128 196 M200 92 C196 128 184 168 160 202 M200 92 C206 128 218 168 238 202 M200 92 C216 128 242 168 270 196" fill="none" stroke="#ffe6f8" stroke-width="1.5" opacity=".5" stroke-linecap="round"/>' +
      '<path d="M200 88 C178 100 156 136 136 176 C150 170 166 152 180 132 C188 120 194 104 200 88 Z" fill="#ffffff" opacity=".18"/>' +
      '<ellipse cx="200" cy="148" rx="46" ry="30" fill="url(#mj-inner)"/>' +
      /* 伞顶黄铜帽 */
      '<path d="M192 88 L200 68 L208 88 Z" fill="url(#mj-gold)" stroke="#140d05" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="200" cy="66" r="4.4" fill="url(#mj-gold)" stroke="#140d05" stroke-width="1.6"/>' +
      /* 数据斑纹 */
      '<g class="fx motes">' +
      '<rect x="150" y="140" width="5" height="5" fill="#ffe6f8" opacity=".8"/><rect x="238" y="126" width="4" height="4" fill="#8fe8ff" opacity=".8"/>' +
      '<rect x="256" y="162" width="5" height="5" fill="#ffe6f8" opacity=".7"/><rect x="132" y="172" width="4" height="4" fill="#8fe8ff" opacity=".7"/>' +
      '<rect x="216" y="150" width="3.4" height="3.4" fill="#fff" opacity=".8"/><rect x="176" y="122" width="3.4" height="3.4" fill="#fff" opacity=".7"/>' +
      '</g>' +
      /* 双眼 */
      '<g class="eye eye--a" transform="translate(170 168) rotate(-10)">' +
      '<circle class="fx" r="20" fill="url(#mj-aura)"/>' +
      '<ellipse rx="11" ry="8.6" fill="#170a26" stroke="#06030e" stroke-width="2.2"/>' +
      '<ellipse class="iris" rx="7.8" ry="6" fill="url(#mj-eye)"/>' +
      '<ellipse class="pupil" rx="2.4" ry="5" fill="#3a0624"/>' +
      '<circle cx="-2.6" cy="-2.4" r="1.6" fill="#fff0f8"/>' +
      '<path d="M-12 -6 C-6 -12 6 -12 12 -7" fill="none" stroke="#c9a8ff" stroke-width="2.6" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="eye eye--b" transform="translate(206 158) rotate(-14)">' +
      '<circle class="fx" r="16" fill="url(#mj-aura)"/>' +
      '<ellipse rx="8.8" ry="7" fill="#170a26" stroke="#06030e" stroke-width="2"/>' +
      '<ellipse class="iris" rx="6.2" ry="4.8" fill="url(#mj-eye)"/>' +
      '<ellipse class="pupil" rx="2" ry="4" fill="#3a0624"/>' +
      '<circle cx="-2" cy="-2" r="1.3" fill="#fff0f8"/>' +
      '</g>' +
      '</g>' +
      /* 两条电缆触手 */
      '<g class="cable cable--a">' +
      '<path d="M178 206 C166 238 150 258 160 284 C168 306 148 322 134 342" fill="none" stroke="#0e0b24" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M178 206 C166 238 150 258 160 284 C168 306 148 322 134 342" fill="none" stroke="url(#mj-cable)" stroke-width="6.4" stroke-linecap="round"/>' +
      '<path d="M178 206 C166 238 150 258 160 284 C168 306 148 322 134 342" fill="none" stroke="#ff9ad4" stroke-width="1.8" stroke-dasharray="3 6" opacity=".7" stroke-linecap="round"/>' +
      '<g transform="translate(134 342) rotate(24)"><rect x="-10" y="-6.4" width="20" height="12.8" rx="3.4" fill="url(#mj-gold)" stroke="#140d05" stroke-width="1.8"/><circle r="2.8" fill="#ff9ad4" stroke="#140d05" stroke-width="1"/><path d="M10 -3.4 H17 M10 3.4 H17" stroke="#140d05" stroke-width="2.4" stroke-linecap="round"/></g>' +
      '</g>' +
      '<g class="cable cable--b">' +
      '<path d="M222 206 C238 236 250 256 240 282 C232 304 246 326 256 346" fill="none" stroke="#0e0b24" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M222 206 C238 236 250 256 240 282 C232 304 246 326 256 346" fill="none" stroke="url(#mj-cable)" stroke-width="6.4" stroke-linecap="round"/>' +
      '<path d="M222 206 C238 236 250 256 240 282 C232 304 246 326 256 346" fill="none" stroke="#ff9ad4" stroke-width="1.8" stroke-dasharray="3 6" opacity=".7" stroke-linecap="round"/>' +
      '<g transform="translate(256 346) rotate(-20)"><rect x="-10" y="-6.4" width="20" height="12.8" rx="3.4" fill="url(#mj-gold)" stroke="#140d05" stroke-width="1.8"/><circle r="2.8" fill="#8fe8ff" stroke="#140d05" stroke-width="1"/><path d="M-10 -3.4 H-17 M-10 3.4 H-17" stroke="#140d05" stroke-width="2.4" stroke-linecap="round"/></g>' +
      '</g>' +
      /* 放电弧（蓄力/攻击显形） */
      '<g class="fx arcs" style="opacity:0">' +
      '<path d="M160 250 L146 260 L162 268 L148 282 L164 288" fill="none" stroke="#e6fbff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" filter="url(#mj-glow)"/>' +
      '<path d="M236 250 L250 260 L234 270 L248 284 L234 290" fill="none" stroke="#e6fbff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" filter="url(#mj-glow)"/>' +
      '<path d="M152 312 L138 320 L152 330 L140 340" fill="none" stroke="#ffb3e6" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M242 316 L258 324 L244 334 L258 344" fill="none" stroke="#8fe8ff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="134" cy="342" r="15" fill="url(#mj-aura)"/><circle cx="256" cy="346" r="15" fill="url(#mj-aura)"/>' +
      '</g>' +
      /* 伞盖塌成光丝（阵亡显形） */
      '<g class="fx threads" style="opacity:0">' + threads + '</g>' +
      /* 碎片 */
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -8 L22 -3 L18 8 L-5 5 Z', 'url(#mj-gold)', -52, -44, -80, 0) +
      shard('M0 -7 L20 0 L14 8 L-5 4 Z', '#c48cff', -44, 52, 60, 1) +
      shard('M0 -8 L20 -2 L16 8 L-5 5 Z', '#ff9ad4', 44, -46, 90, 2) +
      shard('M0 -7 L16 0 L12 7 L-5 4 Z', 'url(#mj-gold)', 54, 50, -70, 3) +
      shard('M0 -6 L18 0 L12 8 L-4 4 Z', '#8fe8ff', 82, 12, 120, 4) +
      '</g>';

    return wrap('数据水母 · 三角伞盖', [200, 208], [200, 152], defs, body);
  }

  /* ==========================================================================
   * 小怪 09 · 空指针蜂群 —— 三枚针状小无人机，三角队形（琥珀眼）
   * 朝左。前机 (134,200) 倾角 0；僚机 (238,142) 倾 10° / (238,258) 倾 −10°。
   * 蓄力合并成箭头纵队，攻击整体前突；阵亡各自失速。
   * ======================================================================== */
  function swarm() {
    var defs =
      lg('mw-steel', 0, 0, 0, 1, [[0, '#66708e'], [.42, '#2c3554'], [1, '#0c1122']]) +
      lg('mw-steel2', 0, 0, 0, 1, [[0, '#525c78'], [.5, '#222a46'], [1, '#090d1c']]) +
      lg('mw-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      lg('mw-ember', 1, 0, 0, 0, [[0, '#fff3d6'], [.5, '#ffb347', .85], [1, '#ff6a2a', 0]]) +
      rg('mw-eye', .42, .38, .62, [[0, '#fffbe8'], [.32, '#ffd166'], [.72, '#ff9a2e'], [1, '#a34a0c']]) +
      rg('mw-aura', .5, .5, .5, [[0, '#ffc46b', .8], [.55, '#ff8a2a', .28], [1, '#ff8a2a', 0]]) +
      lg('mw-streak', 0, 0, 1, 0, [[0, '#ffcf7e', 0], [.5, '#ffcf7e', .5], [1, '#fff3d6', .9]]) +
      fGlow('mw-glow', 2.8) + fBlur('mw-blur', 2.4);

    function drone(k, cx, cy, rot) {
      return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')">' +
        '<g class="drone drone--' + k + '">' +
        '<g class="fx ember-jet"><path d="M34 -4 L58 0 L34 4 Z" fill="url(#mw-ember)"/><circle cx="34" cy="0" r="5" fill="url(#mw-aura)"/></g>' +
        /* 尾翼 */
        '<path d="M18 -6 L36 -17 L43 -16 L32 -4 Z" fill="url(#mw-gold)" stroke="#140d05" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M18 6 L36 17 L43 16 L32 4 Z" fill="url(#mw-gold)" stroke="#140d05" stroke-width="1.8" stroke-linejoin="round"/>' +
        /* 针身 */
        '<path d="M-46 0 L-26 -8 L22 -7 L34 -4 L34 4 L22 7 L-26 8 Z" fill="url(#mw-steel)" stroke="#06090f" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M-24 -4.4 L22 -4" fill="none" stroke="#c0cdea" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>' +
        '<path d="M-24 4.4 L18 4" fill="none" stroke="#0a0e1c" stroke-width="1.4" opacity=".7"/>' +
        /* 黄铜针尖 */
        '<path d="M-46 0 L-27 -6.4 L-27 6.4 Z" fill="url(#mw-gold)" stroke="#140d05" stroke-width="1.8" stroke-linejoin="round"/>' +
        /* 琥珀眼 */
        '<g transform="translate(-16 0)">' +
        '<circle class="fx" r="15" fill="url(#mw-aura)"/>' +
        '<g class="eye">' +
        '<circle r="8.4" fill="#130c05" stroke="#05080f" stroke-width="2"/>' +
        '<circle class="iris" r="6.2" fill="url(#mw-eye)"/>' +
        '<circle class="pupil" r="2.6" fill="#2a1204"/><circle cx="-2" cy="-2" r="1.3" fill="#fffbe8"/>' +
        '</g></g>' +
        '<path d="M6 -7 V7 M14 -7 V7" fill="none" stroke="#05080f" stroke-width="1.6" opacity=".8"/>' +
        '</g></g>';
    }

    var body =
      '<g class="fx merge-lines" style="opacity:0">' +
      '<path d="M92 200 H214 M96 200 L212 152 M96 200 L212 248" fill="none" stroke="#ffcf7e" stroke-width="1.6" stroke-dasharray="4 6" opacity=".7"/>' +
      '</g>' +
      '<g class="swarm">' +
      drone('a', 134, 200, 0) +
      drone('b', 238, 142, 10) +
      drone('c', 238, 258, -10) +
      '</g>' +
      /* 合并箭头光轨（蓄力/攻击） */
      '<g class="fx streak" style="opacity:0">' +
      '<path d="M6 186 H84 M6 200 H92 M6 214 H84" fill="none" stroke="url(#mw-streak)" stroke-width="3.2" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="fx hit-sparks" style="opacity:0">' +
      spark(104, 200, 15, '#ffe9b8') + spark(140, 172, 9, '#fff6dc') + spark(140, 228, 9, '#fff6dc') +
      '</g>' +
      /* 阵亡：失速黑烟 */
      '<g class="fx smoke" style="opacity:0">' +
      [[150, 214, 12, 1, 0], [122, 222, 9, -1, 1], [246, 138, 11, 1, 2], [262, 124, 8, 1, 3], [242, 262, 11, -1, 4], [256, 280, 9, -1, 5]].map(function (s, i) {
        return '<circle class="smoke-puff" cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '" fill="#3a3f58" style="--dx:' + (s[3] * 26) + 'px;--dy:' + (s[4] ? s[3] * 22 : -20) + 'px;--i:' + i + '"/>';
      }).join('') +
      '</g>' +
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -5 L20 -2 L16 6 L-4 4 Z', 'url(#mw-gold)', -52, -44, -90, 0) +
      shard('M0 -4 L18 0 L12 6 L-4 3 Z', 'url(#mw-steel)', -40, 50, 60, 1) +
      shard('M0 -5 L20 -1 L16 6 L-4 4 Z', 'url(#mw-steel2)', 46, -40, 100, 2) +
      shard('M0 -4 L16 0 L12 6 L-4 3 Z', 'url(#mw-gold)', 56, 44, -70, 3) +
      shard('M0 -5 L18 0 L14 6 L-4 4 Z', '#ffcf7e', 80, 6, 140, 4) +
      '</g>';

    return wrap('空指针蜂群 · 三针蜂群', [92, 200], [160, 200], defs, body);
  }

  /* ==========================================================================
   * 小怪 10 · 潮汐机甲 —— 不对称巨臂与细腰，背负水压罐（琥珀眼）
   * 朝左。头顶 (188,112)；细腰 (208..236,196..232)；巨臂肩 (176,146)、
   * 拳心 (70,244)；背部水压罐 (278,158) / (306,178)；双足踏于 y≈346。
   * ======================================================================== */
  function tide() {
    var defs =
      lg('mt-armor', 0, 0, .4, 1, [[0, '#5f92c0'], [.42, '#2a4f78'], [1, '#0c1f35']]) +
      lg('mt-armor2', 0, 0, .4, 1, [[0, '#3f6c96'], [.5, '#1c3a5c'], [1, '#081626']]) +
      lg('mt-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      lg('mt-water', 0, 0, 0, 1, [[0, '#e6fdff'], [.35, '#7fe6f2'], [.8, '#2fa8c8'], [1, '#1a6f96']]) +
      lg('mt-glass', 0, 0, 1, 0, [[0, '#eafcff', .55], [.35, '#9fdcf0', .22], [.7, '#4a88ac', .18], [1, '#bff4ff', .45]]) +
      rg('mt-eye', .42, .38, .62, [[0, '#fffbe8'], [.32, '#ffd166'], [.72, '#ff9a2e'], [1, '#a34a0c']]) +
      rg('mt-aura', .5, .5, .5, [[0, '#ffc46b', .75], [.55, '#ff8a2a', .28], [1, '#ff8a2a', 0]]) +
      lg('mt-jet', 0, 0, 1, 0, [[0, '#e6fdff', .95], [.5, '#7fe6f2', .8], [1, '#2fa8c8', 0]]) +
      lg('mt-jet2', 1, 0, 0, 0, [[0, '#e6fdff', .95], [.5, '#7fe6f2', .8], [1, '#2fa8c8', 0]]) +
      fGlow('mt-glow', 3.2) + fBlur('mt-blur', 3);

    function tank(k, cx, cy, hw, hh) {
      return '<g transform="translate(' + cx + ' ' + cy + ')">' +
        '<g class="tank tank--' + k + '">' +
        '<rect x="' + (-hw) + '" y="' + (-hh) + '" width="' + (hw * 2) + '" height="' + (hh * 2) + '" rx="' + (hw - 1) + '" fill="url(#mt-glass)" stroke="#0a1626" stroke-width="3"/>' +
        '<rect x="' + (-hw + 2.6) + '" y="' + (-hh + 6) + '" width="' + (hw * 2 - 5.2) + '" height="' + (hh * 2 - 12) + '" rx="' + (hw - 3) + '" fill="#08172a" opacity=".55"/>' +
        '<g transform="translate(0 ' + (hh - 5) + ')">' +
        '<g class="liquid liquid--' + k + '">' +
        '<rect x="' + (-hw + 4.6) + '" y="' + (-(hh * 2 - 16) * (k === 'a' ? .68 : .58)) + '" width="' + (hw * 2 - 9.2) + '" height="' + ((hh * 2 - 16) * (k === 'a' ? .68 : .58)) + '" rx="4" fill="url(#mt-water)"/>' +
        '<path d="M' + (-hw + 5) + ' ' + (-(hh * 2 - 16) * (k === 'a' ? .68 : .58)) + ' q' + ((hw - 5) / 2) + ' -5 ' + (hw - 5) + ' 0 t' + (hw - 5) + ' 0" fill="none" stroke="#eafcff" stroke-width="2" opacity=".8"/>' +
        '</g></g>' +
        '<circle class="fx bub bub--' + k + '1" cx="' + (-hw * .3) + '" cy="' + (hh * .5) + '" r="2.6" fill="#eafcff" opacity="0"/>' +
        '<circle class="fx bub bub--' + k + '2" cx="' + (hw * .35) + '" cy="' + (hh * .3) + '" r="2" fill="#eafcff" opacity="0"/>' +
        '<rect x="' + (-hw - 2) + '" y="' + (-hh - 8) + '" width="' + (hw * 2 + 4) + '" height="12" rx="4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.8"/>' +
        '<rect x="' + (-hw - 2) + '" y="' + (hh - 4) + '" width="' + (hw * 2 + 4) + '" height="12" rx="4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.8"/>' +
        '<rect x="' + (-hw - 1.4) + '" y="-13" width="' + (hw * 2 + 2.8) + '" height="6" rx="2" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.3"/>' +
        '<rect x="' + (-hw - 1.4) + '" y="10" width="' + (hw * 2 + 2.8) + '" height="6" rx="2" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.3"/>' +
        '<path d="M' + (-hw + 5) + ' ' + (-hh + 10) + ' V' + (hh - 14) + '" fill="none" stroke="#ffffff" stroke-width="2" opacity=".35" stroke-linecap="round"/>' +
        '</g></g>';
    }

    var body =
      /* 水压罐（后层） */
      '<g class="tanks">' + tank('b', 306, 178, 12, 44) + tank('a', 278, 158, 14, 52) + '</g>' +
      /* 软管 */
      '<g class="fx hoses">' +
      '<path d="M272 124 C256 108 240 104 228 114" fill="none" stroke="#0d1b2e" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M272 124 C256 108 240 104 228 114" fill="none" stroke="#3f6a92" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>' +
      '<path d="M298 138 C284 130 272 134 262 148" fill="none" stroke="#0d1b2e" stroke-width="6.4" stroke-linecap="round"/>' +
      '<path d="M298 138 C284 130 272 134 262 148" fill="none" stroke="#3f6a92" stroke-width="2.6" stroke-dasharray="5 4" stroke-linecap="round"/>' +
      '</g>' +
      /* 后臂（小） */
      '<g transform="translate(250 164)"><g class="arm-sm">' +
      '<path d="M0 0 L24 32 L42 38" fill="none" stroke="#081526" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M0 0 L24 32 L42 38" fill="none" stroke="url(#mt-armor2)" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="24" cy="32" r="7" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.8"/>' +
      '<path d="M40 32 L56 30 L46 40 Z M40 44 L54 50 L42 52 Z" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.6" stroke-linejoin="round"/>' +
      '</g></g>' +
      /* 腿与足 */
      '<g class="legs">' +
      '<g class="leg leg--r">' +
      '<path d="M232 246 L258 292 L266 334" fill="none" stroke="#071322" stroke-width="23" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M232 246 L258 292 L266 334" fill="none" stroke="url(#mt-armor2)" stroke-width="15.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="258" cy="292" r="12" fill="url(#mt-armor2)" stroke="#071322" stroke-width="2.6"/><circle cx="258" cy="292" r="5.4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.4"/>' +
      '<path d="M248 334 L304 334 L310 348 L246 348 Z" fill="url(#mt-armor2)" stroke="#071322" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M288 336 L304 336 L308 344 L290 344 Z" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.4"/>' +
      '</g>' +
      '<g class="leg leg--f">' +
      '<path d="M198 244 L168 292 L160 334" fill="none" stroke="#071322" stroke-width="23" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M198 244 L168 292 L160 334" fill="none" stroke="url(#mt-armor)" stroke-width="15.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="168" cy="292" r="12" fill="url(#mt-armor)" stroke="#071322" stroke-width="2.6"/><circle cx="168" cy="292" r="5.4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.4"/>' +
      '<path d="M126 334 L184 334 L188 348 L122 348 Z" fill="url(#mt-armor)" stroke="#071322" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M128 336 L146 336 L142 344 L124 344 Z" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.4"/>' +
      '</g>' +
      '</g>' +
      /* 髋 */
      '<g class="hips">' +
      '<path d="M190 228 L256 228 L262 250 L246 262 L196 262 L184 248 Z" fill="url(#mt-armor)" stroke="#071322" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M198 234 L250 234 L252 244 L196 244 Z" fill="url(#mt-gold)" opacity=".55"/>' +
      '<circle cx="222" cy="250" r="5.4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.6"/>' +
      '</g>' +
      /* 细腰 */
      '<g class="waist">' +
      '<path d="M210 196 L234 196 L236 232 L208 232 Z" fill="#10223a" stroke="#071322" stroke-width="2.8"/>' +
      '<rect x="207" y="202" width="31" height="5.4" rx="2.4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.3"/>' +
      '<rect x="207" y="212" width="31" height="5.4" rx="2.4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.3"/>' +
      '<rect x="207" y="222" width="31" height="5.4" rx="2.4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.3"/>' +
      '</g>' +
      /* 躯干 */
      '<g class="torso">' +
      '<path d="M176 122 C206 110 242 116 258 140 L264 182 C252 200 220 206 190 200 L170 180 C160 156 164 136 176 122 Z" fill="url(#mt-armor)" stroke="#071322" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M188 130 C212 122 236 128 248 144 L250 172 C236 184 212 186 194 180 L182 164 Z" fill="#4f82b2" opacity=".5"/>' +
      '<path d="M180 125 C208 114 240 118 256 140" fill="none" stroke="url(#mt-gold)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M196 152 H234 M198 164 H236 M202 176 H232" fill="none" stroke="#0a1c30" stroke-width="2.2" opacity=".7" stroke-linecap="round"/>' +
      '<circle cx="186" cy="142" r="3.2" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1"/><circle cx="244" cy="156" r="3.2" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1"/>' +
      '</g>' +
      /* 头盔 */
      '<g transform="translate(188 112)"><g class="head">' +
      '<path d="M-17 0 C-17 -14 -4 -21 9 -19 C21 -17 25 -6 22 6 C12 15 -4 15 -15 8 Z" fill="url(#mt-armor)" stroke="#071322" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M-8 -16 C0 -22 12 -20 19 -12" fill="none" stroke="url(#mt-gold)" stroke-width="3" stroke-linecap="round"/>' +
      '<circle class="fx" cx="-2" cy="0" r="17" fill="url(#mt-aura)"/>' +
      '<g class="eye" transform="translate(-2 0)">' +
      '<ellipse rx="9.4" ry="6.2" fill="#150d06" stroke="#05080f" stroke-width="2.2"/>' +
      '<ellipse class="iris" rx="6.6" ry="3.8" fill="url(#mt-eye)"/>' +
      '<path class="pupil" d="M0 -3.6 L2.2 0 L0 3.6 L-2.2 0 Z" fill="#2a1204"/>' +
      '<circle cx="-2.6" cy="-1.6" r="1.2" fill="#fffbe8"/>' +
      '</g>' +
      '</g></g>' +
      /* 巨臂（不对称主特征） */
      '<g transform="translate(176 146)"><g class="arm-big">' +
      '<path d="M-4 6 L-40 44" fill="none" stroke="#071322" stroke-width="27" stroke-linecap="round"/>' +
      '<path d="M-4 6 L-40 44" fill="none" stroke="url(#mt-armor2)" stroke-width="19" stroke-linecap="round"/>' +
      '<path d="M-10 10 L-38 40" fill="none" stroke="#9fd0ff" stroke-width="2.2" opacity=".4" stroke-linecap="round"/>' +
      '<circle cx="-48" cy="52" r="16" fill="url(#mt-armor)" stroke="#071322" stroke-width="3"/><circle cx="-48" cy="52" r="8" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.8"/><circle cx="-48" cy="52" r="2.6" fill="#2a1a08"/>' +
      /* 巨前臂 */
      '<path d="M-56 60 L-88 86" fill="none" stroke="#071322" stroke-width="46" stroke-linecap="round"/>' +
      '<path d="M-56 60 L-88 86" fill="none" stroke="url(#mt-armor)" stroke-width="36" stroke-linecap="round"/>' +
      '<path d="M-64 56 L-88 74" fill="none" stroke="#a8d8ff" stroke-width="3" opacity=".4" stroke-linecap="round"/>' +
      '<path d="M-72 84 L-84 96" fill="none" stroke="#0a1c30" stroke-width="3" opacity=".7" stroke-linecap="round"/>' +
      /* 巨拳 */
      '<g transform="translate(-106 98) rotate(38)">' +
      '<rect x="-30" y="-27" width="58" height="54" rx="13" fill="url(#mt-armor)" stroke="#071322" stroke-width="3.4"/>' +
      '<rect x="-22" y="-33" width="42" height="14" rx="6" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1.8"/>' +
      '<circle cx="2" cy="-1" r="9" fill="none" stroke="url(#mt-gold)" stroke-width="3.4"/><circle cx="2" cy="-1" r="3.4" fill="#132a44"/>' +
      '<path d="M-16 14 H18 M-16 21 H14" fill="none" stroke="#0a1c30" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="-18" cy="18" r="3" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1"/>' +
      '</g>' +
      /* 肩甲 */
      '<circle r="25" fill="url(#mt-armor)" stroke="#071322" stroke-width="3.4"/>' +
      '<circle r="23" fill="none" stroke="url(#mt-gold)" stroke-width="4" stroke-dasharray="28 8"/>' +
      '<circle r="9.4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="2"/><circle r="3.2" fill="#2a1a08"/>' +
      '<circle cx="-16" cy="-15" r="3.4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1"/>' +
      '<circle cx="19" cy="12" r="3.4" fill="url(#mt-gold)" stroke="#140d05" stroke-width="1"/>' +
      /* 拳心光晕（攻击/受击闪现） */
      '<circle class="fx fist-glow" cx="-106" cy="98" r="40" fill="url(#mt-aura)" opacity="0"/>' +
      '</g></g>' +
      /* 蒸汽（待机/蓄力） */
      '<g class="fx steam">' +
      '<circle class="steam-puff" cx="292" cy="98" r="7" fill="#d6f2ff" opacity=".5"/>' +
      '<circle class="steam-puff" cx="306" cy="86" r="5" fill="#d6f2ff" opacity=".4" style="animation-delay:.9s"/>' +
      '</g>' +
      /* 阵亡：破裂喷出的水光 */
      '<g class="fx spray" style="opacity:0">' +
      '<path class="jet jet--0" d="M276 102 C262 68 232 48 196 44" fill="none" stroke="url(#mt-jet2)" stroke-width="12" stroke-linecap="round" style="--dx:-14px;--dy:-18px;--r:-10deg;--i:0"/>' +
      '<path class="jet jet--1" d="M276 102 C282 68 300 44 330 34" fill="none" stroke="url(#mt-jet)" stroke-width="10" stroke-linecap="round" style="--dx:20px;--dy:-22px;--r:14deg;--i:1"/>' +
      '<path class="jet jet--2" d="M304 134 C322 110 348 96 378 94" fill="none" stroke="url(#mt-jet)" stroke-width="9" stroke-linecap="round" style="--dx:26px;--dy:-10px;--r:16deg;--i:2"/>' +
      '<ellipse class="drop" cx="196" cy="44" rx="7" ry="10" fill="#bff4ff" style="--dx:-30px;--dy:-16px;--i:0"/>' +
      '<ellipse class="drop" cx="330" cy="34" rx="6" ry="9" fill="#bff4ff" style="--dx:26px;--dy:-24px;--i:1"/>' +
      '<ellipse class="drop" cx="378" cy="94" rx="6" ry="9" fill="#bff4ff" style="--dx:22px;--dy:-8px;--i:2"/>' +
      '<circle cx="252" cy="92" r="30" fill="url(#mt-aura)" opacity=".45"/>' +
      '</g>' +
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -8 L22 -3 L18 8 L-5 5 Z', 'url(#mt-armor)', -54, -48, -80, 0) +
      shard('M0 -7 L20 0 L14 8 L-5 4 Z', 'url(#mt-gold)', -42, 54, 60, 1) +
      shard('M0 -8 L20 -2 L16 8 L-5 5 Z', '#7fe6f2', 44, -50, 90, 2) +
      shard('M0 -7 L16 0 L12 7 L-5 4 Z', 'url(#mt-armor2)', 56, 52, -70, 3) +
      shard('M0 -6 L18 0 L12 8 L-4 4 Z', 'url(#mt-gold)', 86, 12, 120, 4) +
      '</g>';

    return wrap('潮汐机甲 · 不对称巨臂', [64, 246], [198, 196], defs, body);
  }

  /* ==========================================================================
   * 小怪 11 · 镜像螳螂 —— 左右相对的镰刀与倒三角头（紫红眼）
   * 朝左。倒三角头 (152,164) 尖朝下；胸腹自 (172,166) 拖向 (324,230)；
   * 双镰以铰点 (184,170) / (184,202) 为轴左右相对：上镰尖 (40,96)、下镰尖 (40,276)。
   * 蓄力双刃交叉于身前；阵亡镜面碎裂。
   * ======================================================================== */
  function mantis() {
    var defs =
      lg('mn-body', 0, 0, .4, 1, [[0, '#6a58a8'], [.45, '#2f2670'], [1, '#0f0b28']]) +
      lg('mn-body2', 0, 0, .4, 1, [[0, '#524394'], [.5, '#241c58'], [1, '#0b0820']]) +
      lg('mn-mirror', 0, 0, 1, 1, [[0, '#ffffff'], [.26, '#e3e9ff'], [.52, '#a9b4ff'], [.76, '#7a82e8'], [1, '#c8b6ff']]) +
      lg('mn-mirror2', 0, 0, 1, 1, [[0, '#dfe6ff'], [.4, '#9aa6ff'], [.72, '#6c74dc'], [1, '#b6a4ff']]) +
      lg('mn-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      rg('mn-eye', .42, .38, .62, [[0, '#fff0f8'], [.3, '#ff9ad4'], [.68, '#ff3d9a'], [1, '#8f0f56']]) +
      rg('mn-aura', .5, .5, .5, [[0, '#ff8fd0', .8], [.55, '#ff3d9a', .28], [1, '#ff3d9a', 0]]) +
      fGlow('mn-glow', 3) + fBlur('mn-blur', 2.6);

    var shards = '';
    [[58, 112, -70, -52, -110], [96, 120, -34, -66, -70], [132, 106, 8, -72, 40], [164, 120, 44, -50, 100],
     [58, 260, -64, 56, 100], [98, 256, -26, 70, 70], [132, 270, 14, 66, -50], [166, 252, 50, 52, -100],
     [84, 150, -96, -22, -160], [86, 226, -92, 26, 160], [110, 188, -46, 8, 120], [50, 190, -110, 4, -130]].forEach(function (s, i) {
      shards += '<g transform="translate(' + s[0] + ' ' + s[1] + ') rotate(' + (i * 31 + 12) + ')">' +
        '<polygon class="mshard" points="0,-15 11,-4 7,13 -8,11 -12,-5" fill="' + (i % 3 === 0 ? 'url(#mn-mirror)' : (i % 3 === 1 ? 'url(#mn-mirror2)' : '#dfe6ff')) + '" stroke="#20204e" stroke-width="1.6" style="--dx:' + s[2] + 'px;--dy:' + s[3] + 'px;--r:' + s[4] + 'deg;--i:' + i + '"/>' +
        '</g>';
    });

    function scythe(dir) {
      var up = dir === 'up';
      var sx = up ? 1 : -1; /* 上镰 y 取负值，下镰镜像 */
      function Y(v) { return up ? v : -v; }
      return '<g transform="translate(184 ' + (up ? 170 : 202) + ')"><g class="scythe scythe--' + dir + '">' +
        '<path d="M-2 ' + Y(2) + ' L-42 ' + Y(-56) + '" fill="none" stroke="#0a0820" stroke-width="19" stroke-linecap="round"/>' +
        '<path d="M-2 ' + Y(2) + ' L-42 ' + Y(-56) + '" fill="none" stroke="url(#mn-body)" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M-8 ' + Y(-6) + ' L-36 ' + Y(-44) + '" fill="none" stroke="#b6a6ff" stroke-width="2.2" opacity=".5" stroke-linecap="round"/>' +
        /* 镰刃（镜面） */
        '<path d="M-44 ' + Y(-72) + ' C-78 ' + Y(-88) + ' -116 ' + Y(-88) + ' -144 ' + Y(-74) + ' C-114 ' + Y(-72) + ' -80 ' + Y(-64) + ' -48 ' + Y(-46) + ' Z" fill="url(#mn-mirror)" stroke="#16123a" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M-64 ' + Y(-76) + ' C-88 ' + Y(-82) + ' -112 ' + Y(-82) + ' -134 ' + Y(-76) + '" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>' +
        '<path d="M-60 ' + Y(-66) + ' C-84 ' + Y(-72) + ' -108 ' + Y(-74) + ' -130 ' + Y(-72) + '" fill="none" stroke="#6a72d8" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>' +
        '<path d="M-64 ' + Y(-64) + ' l-5 ' + Y(8) + ' M-88 ' + Y(-68) + ' l-5 ' + Y(8) + ' M-112 ' + Y(-72) + ' l-4 ' + Y(7) + '" fill="none" stroke="url(#mn-gold)" stroke-width="2.6" stroke-linecap="round"/>' +
        /* 刃裂（受击显形） */
        '<path class="fx blade-crack" d="M-84 ' + Y(-76) + ' L-98 ' + Y(-68) + ' L-90 ' + Y(-58) + ' L-104 ' + Y(-52) + '" fill="none" stroke="#2a2460" stroke-width="2.4" stroke-linejoin="round" style="opacity:0"/>' +
        /* 肘关节 */
        '<circle cx="-44" cy="' + Y(-62) + '" r="11" fill="url(#mn-body2)" stroke="#0a0820" stroke-width="2.8"/>' +
        '<circle cx="-44" cy="' + Y(-62) + '" r="6.6" fill="url(#mn-gold)" stroke="#140d05" stroke-width="1.6"/><circle cx="-44" cy="' + Y(-62) + '" r="2.2" fill="#2a1a08"/>' +
        '<circle cx="-4" cy="' + Y(2) + '" r="8" fill="url(#mn-gold)" stroke="#140d05" stroke-width="2"/>' +
        /* 刃光 */
        '<g class="fx glint" style="opacity:0"><circle cx="-104" cy="' + Y(-78) + '" r="20" fill="url(#mn-aura)"/>' + spark(-104, Y(-78), 13, '#ffe6f8') + '</g>' +
        '</g></g>';
    }

    var body =
      '<g class="mantis">' +
      /* 镰刀（后层） */
      scythe('up') + scythe('down') +
      /* 腹部（尾节） */
      '<g class="abdomen">' +
      '<path d="M222 186 C256 190 296 204 324 226 C334 234 328 248 312 244 C284 236 250 222 220 212 Z" fill="url(#mn-body2)" stroke="#0a0820" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M246 192 L240 216 M268 198 L262 224 M290 206 L284 232 M308 216 L302 240" fill="none" stroke="#0a0820" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M248 193 L242 217 M270 199 L264 225 M292 207 L286 233" fill="none" stroke="#8f7ce0" stroke-width="1.2" opacity=".6" stroke-linecap="round"/>' +
      '<path d="M318 224 l16 6 l-6 10 Z" fill="url(#mn-gold)" stroke="#140d05" stroke-width="1.8" stroke-linejoin="round"/>' +
      '</g>' +
      /* 胸节 */
      '<g class="thorax">' +
      '<path d="M170 162 C196 164 218 176 234 196 C238 206 228 214 214 212 C196 204 180 190 166 178 Z" fill="url(#mn-body)" stroke="#0a0820" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M178 170 C200 176 216 188 226 200" fill="none" stroke="url(#mn-gold)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M184 172 C200 178 212 188 222 198" fill="none" stroke="#b6a6ff" stroke-width="1.2" opacity=".5" stroke-linecap="round"/>' +
      '</g>' +
      /* 倒三角头 + 触角 + 眼 */
      '<g transform="translate(152 164)"><g class="head">' +
      '<g class="ant ant--a"><path d="M-24 -25 C-38 -46 -36 -68 -18 -84" fill="none" stroke="#0a0820" stroke-width="4.6" stroke-linecap="round"/><path d="M-24 -25 C-38 -46 -36 -68 -18 -84" fill="none" stroke="url(#mn-gold)" stroke-width="2.4" stroke-linecap="round"/><circle cx="-18" cy="-84" r="3.6" fill="#ff9ad4" stroke="#3a0a26" stroke-width="1.2"/></g>' +
      '<g class="ant ant--b"><path d="M24 -25 C38 -46 46 -66 64 -74" fill="none" stroke="#0a0820" stroke-width="4.6" stroke-linecap="round"/><path d="M24 -25 C38 -46 46 -66 64 -74" fill="none" stroke="url(#mn-gold)" stroke-width="2.4" stroke-linecap="round"/><circle cx="64" cy="-74" r="3.6" fill="#ff9ad4" stroke="#3a0a26" stroke-width="1.2"/></g>' +
      '<path d="M-34 -27 L34 -27 L0 30 Z" fill="url(#mn-body)" stroke="#0a0820" stroke-width="7" stroke-linejoin="round"/>' +
      '<path d="M-34 -27 L34 -27 L0 30 Z" fill="url(#mn-body)" stroke="none"/>' +
      '<path d="M-26 -23 L26 -23" fill="none" stroke="url(#mn-gold)" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M-14 -14 L-6 4 M14 -14 L6 4" fill="none" stroke="#0a0820" stroke-width="2.2" opacity=".7" stroke-linecap="round"/>' +
      '<path d="M-10 26 L-4 40 L4 30 Z" fill="url(#mn-gold)" stroke="#140d05" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<g class="eye eye--a" transform="translate(-15 -9) rotate(-14)">' +
      '<circle class="fx" r="16" fill="url(#mn-aura)"/>' +
      '<ellipse rx="7" ry="4.6" fill="#160a26" stroke="#05030e" stroke-width="1.8"/>' +
      '<ellipse class="iris" rx="5.2" ry="3.2" fill="url(#mn-eye)"/><ellipse class="pupil" rx="1.6" ry="3" fill="#2a0620"/><circle cx="-2" cy="-1.2" r="1" fill="#fff0f8"/>' +
      '</g>' +
      '<g class="eye eye--b" transform="translate(15 -9) rotate(14)">' +
      '<circle class="fx" r="16" fill="url(#mn-aura)"/>' +
      '<ellipse rx="7" ry="4.6" fill="#160a26" stroke="#05030e" stroke-width="1.8"/>' +
      '<ellipse class="iris" rx="5.2" ry="3.2" fill="url(#mn-eye)"/><ellipse class="pupil" rx="1.6" ry="3" fill="#2a0620"/><circle cx="-2" cy="-1.2" r="1" fill="#fff0f8"/>' +
      '</g>' +
      '</g></g>' +
      '</g>' +
      /* 刃光交叉闪（攻击） */
      '<g class="fx cross-flash" style="opacity:0">' +
      '<circle cx="58" cy="186" r="30" fill="url(#mn-aura)"/>' + spark(58, 186, 22, '#ffe6f8') +
      '<path d="M22 164 L6 152 M22 208 L6 220 M74 152 L82 136 M74 220 L82 236" fill="none" stroke="#ffb3e6" stroke-width="3" stroke-linecap="round"/>' +
      '</g>' +
      /* 阵亡：镜面碎片 */
      '<g class="fx shards" style="opacity:0">' + shards + '</g>' +
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -5 L22 -2 L18 6 L-4 4 Z', 'url(#mn-gold)', -44, -48, -80, 0) +
      shard('M0 -5 L20 0 L14 7 L-4 4 Z', 'url(#mn-mirror)', 42, 46, 70, 1) +
      shard('M0 -4 L18 0 L12 6 L-4 3 Z', 'url(#mn-body)', 66, -30, 100, 2) +
      shard('M0 -4 L16 0 L12 6 L-4 3 Z', '#ff9ad4', 78, 26, -70, 3) +
      '</g>';

    return wrap('镜像螳螂 · 双镰倒三角', [50, 186], [196, 186], defs, body);
  }

  /* ==========================================================================
   * 小怪 12 · 失序卫星 —— 倾斜天线锅与断裂太阳翼（琥珀眼）
   * 朝左。星体 (222,200) 倾 −8°；天线锅 (126,150) 倾 26° 朝左上；
   * 完整太阳翼 (322,142)；断裂太阳翼短翼 (296,248) + 游离板 (338,282)；
   * 顶部抖动天线自 (246,170) 伸至 (264,130)。
   * ======================================================================== */
  function sat() {
    var defs =
      lg('mb-bus', 0, 0, .3, 1, [[0, '#f0f4fc'], [.42, '#b6c0d8'], [.78, '#7c88aa'], [1, '#4a5678']]) +
      lg('mb-panel', 0, 0, 0, 1, [[0, '#33529c'], [.55, '#16264f'], [1, '#081028']]) +
      lg('mb-gold', 0, 0, 1, 1, [[0, '#fff3cf'], [.5, '#e2ac58'], [1, '#84531c']]) +
      lg('mb-dish', 0, 0, 1, 1, [[0, '#fff6e2'], [.4, '#ecc98e'], [.75, '#b88d50'], [1, '#7a5a2a']]) +
      rg('mb-bowl', .64, .46, .72, [[0, '#5a4020'], [.45, '#a8844c'], [.82, '#e6c58a'], [1, '#fff6e2']]) +
      lg('mb-solar', 0, 0, .4, 1, [[0, '#4f7ee6'], [.42, '#2144a0'], [.8, '#122a6a'], [1, '#0a1840']]) +
      rg('mb-eye', .42, .38, .62, [[0, '#fffbe8'], [.32, '#ffd166'], [.72, '#ff9a2e'], [1, '#a34a0c']]) +
      rg('mb-aura', .5, .5, .5, [[0, '#ffc46b', .8], [.55, '#ff8a2a', .28], [1, '#ff8a2a', 0]]) +
      lg('mb-streak', 0, 0, 1, 0, [[0, '#ffcf7e', 0], [.5, '#ffcf7e', .5], [1, '#fff3d6', .9]]) +
      fGlow('mb-glow', 3) + fBlur('mb-blur', 2.6);

    function cells(w, h, step) {
      var s = '';
      for (var x = -w + step; x < w; x += step) {
        s += '<path d="M' + x + ' ' + (-h) + ' V' + h + '" fill="none" stroke="#8fc8ff" stroke-width="1.2" opacity=".5"/>';
      }
      s += '<path d="M' + (-w) + ' 0 H' + w + '" fill="none" stroke="#8fc8ff" stroke-width="1.2" opacity=".5"/>';
      return s;
    }

    var body =
      /* 太阳翼（完整：右上） */
      '<g class="joint wing-arm"><path d="M252 182 L292 158" fill="none" stroke="#0d1528" stroke-width="10" stroke-linecap="round"/><path d="M252 182 L292 158" fill="none" stroke="url(#mb-gold)" stroke-width="5" stroke-linecap="round"/></g>' +
      '<g transform="translate(320 142) rotate(-18)"><g class="wing wing--ok">' +
      '<rect x="-54" y="-26" width="108" height="52" rx="5" fill="url(#mb-solar)" stroke="#0a1226" stroke-width="3.2"/>' +
      '<rect x="-48" y="-20" width="96" height="40" rx="2" fill="none" stroke="#8fc8ff" stroke-width="1.4" opacity=".65"/>' +
      cells(48, 20, 19.2) +
      '<path d="M-48 -20 L-10 -20 L-40 20 L-48 20 Z" fill="#cfe2ff" opacity=".22"/>' +
      '<rect x="-62" y="-10" width="10" height="20" rx="3" fill="url(#mb-gold)" stroke="#140d05" stroke-width="1.8"/>' +
      '<circle cx="-57" cy="0" r="2.6" fill="#2a1a08"/>' +
      '</g></g>' +
      /* 断裂太阳翼（短翼 + 游离板，右下） */
      '<g class="joint wing-arm"><path d="M240 222 L274 240" fill="none" stroke="#0d1528" stroke-width="10" stroke-linecap="round"/><path d="M240 222 L274 240" fill="none" stroke="url(#mb-gold)" stroke-width="5" stroke-linecap="round"/></g>' +
      '<g transform="translate(298 248) rotate(16)"><g class="wing wing--stub">' +
      '<path d="M-32 -20 H12 L22 -11 L14 -2 L24 8 L12 20 H-32 Z" fill="url(#mb-solar)" stroke="#0a1226" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-26 -14 H8 L14 -8 L8 -2 L16 6 L8 14 H-26 Z" fill="none" stroke="#8fc8ff" stroke-width="1.2" opacity=".6"/>' +
      '<path d="M-14 -14 V14 M2 -14 V14 M-26 0 H-8" fill="none" stroke="#8fc8ff" stroke-width="1.2" opacity=".5"/>' +
      '<rect x="-40" y="-8" width="10" height="16" rx="3" fill="url(#mb-gold)" stroke="#140d05" stroke-width="1.8"/>' +
      '</g></g>' +
      '<g transform="translate(338 282) rotate(38)"><g class="wing wing--break">' +
      '<path d="M-17 -12 L10 -14 L17 -4 L8 4 L13 13 L-13 10 Z" fill="url(#mb-solar)" stroke="#0a1226" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M-10 -8 L6 -9 M-8 0 L8 1 M-8 6 L6 8" fill="none" stroke="#8fc8ff" stroke-width="1.2" opacity=".6"/>' +
      '<path d="M-13 -10 L-4 -11 L-10 9 L-15 8 Z" fill="#cfe2ff" opacity=".3"/>' +
      '</g></g>' +
      /* 断裂处火花 */
      '<g class="fx break-sparks">' +
      spark(328, 262, 5.2, '#ffcf7e') + spark(344, 250, 3.4, '#fff3d6') + '<circle cx="336" cy="272" r="2.2" fill="#ffcf7e"/>' +
      '</g>' +
      /* 天线锅（倾斜，朝左上） */
      '<g class="joint"><path d="M204 192 L160 166" fill="none" stroke="#0d1528" stroke-width="11" stroke-linecap="round"/><path d="M204 192 L160 166" fill="none" stroke="url(#mb-gold)" stroke-width="5.4" stroke-linecap="round"/><circle cx="160" cy="166" r="7" fill="url(#mb-gold)" stroke="#140d05" stroke-width="2"/></g>' +
      '<g transform="translate(126 150) rotate(26)"><g class="dish">' +
      '<ellipse cx="0" cy="9" rx="54" ry="19" fill="#6a5228" stroke="#140d05" stroke-width="2.8"/>' +
      '<ellipse cx="0" cy="0" rx="58" ry="22" fill="url(#mb-dish)" stroke="#1a1206" stroke-width="3"/>' +
      '<ellipse cx="0" cy="0" rx="47" ry="16.5" fill="url(#mb-bowl)" stroke="#6a4c22" stroke-width="1.6"/>' +
      '<ellipse cx="0" cy="0" rx="32" ry="10.5" fill="none" stroke="#8a6a36" stroke-width="1.4" opacity=".65"/>' +
      '<ellipse cx="0" cy="0" rx="16" ry="5" fill="#5a4020" opacity=".55"/>' +
      '<path d="M-46 -13 L-44 -3 M-46 13 L-44 3 M-58 0 H-48" fill="none" stroke="url(#mb-gold)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="-48" cy="0" r="5.4" fill="url(#mb-gold)" stroke="#140d05" stroke-width="1.8"/><circle cx="-48" cy="0" r="2" fill="#ffcf7e"/>' +
      '<path d="M36 -16 C46 -10 52 -2 54 6" fill="none" stroke="#fff6e2" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>' +
      '</g></g>' +
      /* 顶置抖动天线 */
      '<g transform="translate(246 170)"><g class="antenna">' +
      '<path d="M0 0 L18 -40" fill="none" stroke="#0d1528" stroke-width="5.4" stroke-linecap="round"/>' +
      '<path d="M0 0 L18 -40" fill="none" stroke="url(#mb-gold)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="18" cy="-40" r="5.4" fill="url(#mb-gold)" stroke="#140d05" stroke-width="1.8"/>' +
      '<circle cx="18" cy="-40" r="2" fill="#ff9a2e"/>' +
      '<g class="fx ping" style="opacity:0"><circle cx="20" cy="-42" r="14" fill="none" stroke="#ffcf7e" stroke-width="2.2"/><circle cx="20" cy="-42" r="8" fill="url(#mb-aura)"/></g>' +
      '</g></g>' +
      /* 星体 */
      '<g transform="translate(222 200) rotate(-8)"><g class="bus">' +
      '<rect x="-38" y="-34" width="76" height="68" rx="12" fill="url(#mb-bus)" stroke="#0a1226" stroke-width="3.4"/>' +
      '<rect x="-28" y="-26" width="56" height="20" rx="5" fill="url(#mb-panel)" stroke="#0a1226" stroke-width="2"/>' +
      '<path d="M-20 -16 H18 M-20 -11 H8" fill="none" stroke="#8fc8ff" stroke-width="1.4" opacity=".6"/>' +
      '<rect x="-34" y="-8" width="7" height="44" rx="2" fill="url(#mb-gold)" opacity=".85"/>' +
      '<rect x="27" y="-8" width="7" height="44" rx="2" fill="url(#mb-gold)" opacity=".85"/>' +
      '<path d="M8 12 H28 M12 18 H28" fill="none" stroke="#0a1226" stroke-width="2" opacity=".6" stroke-linecap="round"/>' +
      '<circle cx="18" cy="26" r="3" fill="url(#mb-gold)" stroke="#140d05" stroke-width="1"/>' +
      /* 琥珀独眼（随星体一同倾斜） */
      '<g transform="translate(-11 8)">' +
      '<circle class="fx" r="21" fill="url(#mb-aura)"/>' +
      '<g class="eye">' +
      '<circle r="11.4" fill="#130c05" stroke="#05080f" stroke-width="2.4"/>' +
      '<circle class="iris" r="8.2" fill="url(#mb-eye)"/>' +
      '<ellipse class="pupil" rx="4.6" ry="3" fill="#2a1204"/><circle cx="-2.4" cy="-2.4" r="1.6" fill="#fffbe8"/>' +
      '</g>' +
      '<circle r="11.4" fill="none" stroke="url(#mb-gold)" stroke-width="1.8" stroke-dasharray="12 6"/>' +
      '</g>' +
      '<g class="fx cracks" style="opacity:0"><path d="M-20 -30 L-8 -10 L-16 4 L2 14 M30 -6 L12 2 L18 18 M-30 18 L-14 24" fill="none" stroke="#2a2f48" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '</g></g>' +
      /* 特效：蓄力辉光、攻击脉冲、速度线 */
      '<g class="fx dish-flash" style="opacity:0">' +
      '<circle cx="84" cy="136" r="34" fill="url(#mb-aura)"/>' + spark(84, 136, 22, '#fff3d6') +
      '<circle cx="84" cy="136" r="24" fill="none" stroke="#ffcf7e" stroke-width="2.6"/>' +
      '</g>' +
      '<g class="fx pass-lines" style="opacity:0">' +
      '<path d="M2 158 H78 M12 176 H88 M6 224 H74" fill="none" stroke="url(#mb-streak)" stroke-width="3.2" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="fx debris" style="opacity:0">' +
      shard('M0 -6 L22 -2 L18 7 L-4 4 Z', 'url(#mb-gold)', -50, -48, -80, 0) +
      shard('M0 -5 L20 0 L14 7 L-4 4 Z', 'url(#mb-solar)', -38, 52, 64, 1) +
      shard('M0 -6 L22 -1 L16 8 L-5 4 Z', 'url(#mb-bus)', 44, -46, 90, 2) +
      shard('M0 -5 L18 0 L12 7 L-4 3 Z', '#ffcf7e', 58, 44, -70, 3) +
      shard('M0 -4 L16 0 L12 6 L-4 3 Z', 'url(#mb-panel)', 82, -18, 140, 4) +
      '</g>';

    return wrap('失序卫星 · 倾斜天线锅', [84, 132], [222, 198], defs, body);
  }

  /* ==========================================================================
   * 名录与导出
   * ======================================================================== */
  var FIGHTERS = [
    { id: 'swallow', key: 'f-swallow', no: 'F1', name: '折光燕', role: '默认', tag: '轻型截击机', accent: '#7fe9ff', accent2: '#eafcff', muzzle: [330, 200], hit: [210, 200],
      shape: '剪刀形后掠翼 · 中央透光缝 · 白瓷机头 · 双涡轮', states: '待机两翼呼吸｜攻击合翼成光轨｜格挡翼尖前折' },
    { id: 'hammer', key: 'f-hammer', no: 'F2', name: '星槌', role: '重装', tag: '重装楔形舰', accent: '#ffd27a', accent2: '#9fe9ff', muzzle: [356, 200], hit: [196, 200],
      shape: '短宽楔形舰体 · 双侧盾板 · 圆形黄铜反应炉', states: '受击盾板滑向舰首｜攻击炮管后坐 · 炉芯白转青' },
    { id: 'weaver', key: 'f-weaver', no: 'F3', name: '织星梭', role: '组件型', tag: '组件母机', accent: '#b9c6ff', accent2: '#eafcff', muzzle: [326, 200], hit: [200, 200],
      shape: '细长菱形母机 · 左右各一枚浮游棱镜', states: '组件激活棱镜脱离绕轨｜攻击汇聚成束' }
  ];
  var MINIONS = [
    { id: 'chain', key: 'm-chain', no: 'M01', name: '断链虫', eye: 'amber', accent: '#ffb347', accent2: '#ffe2a8', muzzle: [22, 192], hit: [196, 188],
      shape: '三节彼此分离的环形虫身', charge: '环扣逐节闭合', death: '逐节弹开' },
    { id: 'mist', key: 'm-mist', no: 'M02', name: '雾隐侦察机', eye: 'magenta', accent: '#ff5fae', accent2: '#d9b8ff', muzzle: [144, 176], hit: [186, 176],
      shape: '单目蝠翼 · 半透明尾膜', charge: '眼部光圈收缩', death: '尾膜化雾' },
    { id: 'stack', key: 'm-stack', no: 'M03', name: '栈影', eye: 'amber', accent: '#ffb347', accent2: '#8b98ff', muzzle: [45, 291], hit: [178, 224],
      shape: '斜叠的三片黑晶薄刃', charge: '自下向上点亮', death: '逆序剥落' },
    { id: 'ghost', key: 'm-ghost', no: 'M04', name: '幽灵进程', eye: 'magenta', accent: '#ff5fae', accent2: '#b48cff', muzzle: [112, 180], hit: [196, 196],
      shape: '空心斗篷裹着一团离散像素', charge: '投影分身错位', death: '本体坍缩' },
    { id: 'hunter', key: 'm-hunter', no: 'M05', name: '索引猎手', eye: 'amber', accent: '#ffb347', accent2: '#9fc0ff', muzzle: [82, 168], hit: [190, 186],
      shape: '弯钩状猎隼 · 额前分叉准星', charge: '准星锁定', death: '羽刃散开' },
    { id: 'lattice', key: 'm-lattice', no: 'M06', name: '晶格哨兵', eye: 'magenta', accent: '#ff5fae', accent2: '#b6a6ff', muzzle: [104, 208], hit: [200, 196],
      shape: '悬空立方体 · 棱角嵌有小卫星', charge: '外框反转', death: '八角脱离' },
    { id: 'eclipse', key: 'm-eclipse', no: 'M07', name: '日蚀兽', eye: 'amber', accent: '#ffb347', accent2: '#ff6a2a', muzzle: [92, 200], hit: [224, 200],
      shape: '张开獠牙的黑日 · 环绕一圈日珥', charge: '两颚张开', death: '黑日从中裂开' },
    { id: 'jelly', key: 'm-jelly', no: 'M08', name: '数据水母', eye: 'magenta', accent: '#ff5fae', accent2: '#8fe8ff', muzzle: [200, 208], hit: [200, 152],
      shape: '三角伞盖 · 两条电缆触手', charge: '触手放电', death: '伞盖塌成光丝' },
    { id: 'swarm', key: 'm-swarm', no: 'M09', name: '空指针蜂群', eye: 'amber', accent: '#ffb347', accent2: '#ff8a5c', muzzle: [92, 200], hit: [160, 200],
      shape: '三枚针状小无人机 · 三角队形', charge: '合并成箭头', death: '分别失速' },
    { id: 'tide', key: 'm-tide', no: 'M10', name: '潮汐机甲', eye: 'amber', accent: '#ffb347', accent2: '#7fe6f2', muzzle: [64, 246], hit: [198, 196],
      shape: '不对称巨臂与细腰 · 背负水压罐', charge: '液面升高', death: '破裂喷出水光' },
    { id: 'mantis', key: 'm-mantis', no: 'M11', name: '镜像螳螂', eye: 'magenta', accent: '#ff5fae', accent2: '#b9c6ff', muzzle: [50, 186], hit: [196, 186],
      shape: '左右相对的镰刀与倒三角头', charge: '双刃交叉', death: '镜面碎裂' },
    { id: 'sat', key: 'm-sat', no: 'M12', name: '失序卫星', eye: 'amber', accent: '#ffb347', accent2: '#7fc8ff', muzzle: [84, 132], hit: [222, 198],
      shape: '倾斜天线锅与断裂太阳翼', charge: '天线跳动', death: '太阳翼折断后旋出' }
  ];
  var M_BUILDERS = [chain, mist, stack, ghost, hunter, lattice, eclipse, jelly, swarm, tide, mantis, sat];

  function renderFighter(i) {
    i = Math.max(0, Math.min(FIGHTERS.length - 1, i | 0));
    return F_BUILDERS[i]();
  }
  function renderMinion(i) {
    i = Math.max(0, Math.min(MINIONS.length - 1, i | 0));
    return M_BUILDERS[i]();
  }
  function findIndex(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id || list[i].key === id) return i;
    return -1;
  }
  function render(kind, i) { return kind === 'fighter' ? renderFighter(i) : renderMinion(i); }
  function get(kind, id) {
    var list = kind === 'fighter' ? FIGHTERS : MINIONS;
    var i = findIndex(list, id);
    if (i < 0) return null;
    return { meta: list[i], svg: kind === 'fighter' ? renderFighter(i) : renderMinion(i) };
  }

  window.StarFleetArt = {
    fighters: FIGHTERS,
    minions: MINIONS,
    renderFighter: renderFighter,
    renderMinion: renderMinion,
    render: render,
    get: get,
    findFighter: function (id) { return findIndex(FIGHTERS, id); },
    findMinion: function (id) { return findIndex(MINIONS, id); }
  };
})();
