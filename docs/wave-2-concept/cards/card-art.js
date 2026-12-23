/* ============================================================================
 * 星海拾忆 · 第二批卡牌观星窗生成器（WAVE 2 · 设计稿编号 40–51）
 * 沿用 docs/card-concept-b/card-style-spec.md 的卡画语法：
 * viewBox 0 0 360 242 · 透明底 · 四系 PAL · id 前缀 sc{uid}
 * 每张牌一套独立星座母题；名称 / 费用 / 数值 / 类型 / 强化「+」由卡面程序生成
 * 暴露：window.W2Cards = { schools, cards, renderArt(i), uidOf(i) }
 * ========================================================================== */
(function () {
  'use strict';

  /* ---------- 四系主题（与 card-style-spec.md §3.2 一致） ---------- */
  var schools = [
    {
      name: 'Java', label: 'JAVA · 递归系', ink: '#ffb392', glyph: 'M0 -8L8.4 6.4H-8.4Z',
      vars: { '--ink': '#ffb392', '--ink-soft': '#ffd0b6', '--enamel-1': '#ea7b5a', '--enamel-2': '#c2462c', '--enamel-3': '#8c2918', '--enamel-4': '#4b120a', '--glow-rgb': '255,140,100', '--rib-text': '#ffe2c9', '--glyph-fill': '#4a130a', '--tip': '#4b120a' }
    },
    {
      name: 'MySQL', label: 'MYSQL · 数据系', ink: '#83d9ff', glyph: 'M-7 -7H7V7H-7Z',
      vars: { '--ink': '#83d9ff', '--ink-soft': '#c9f2ff', '--enamel-1': '#46a3cf', '--enamel-2': '#1f6a96', '--enamel-3': '#0f3c5c', '--enamel-4': '#082233', '--glow-rgb': '90,190,255', '--rib-text': '#dff5ff', '--glyph-fill': '#062438', '--tip': '#082233' }
    },
    {
      name: 'Spring', label: 'SPRING · 组件系', ink: '#8aefbc', glyph: 'M0 -9.5Q10 -2 4 8H-4Q-10 -2 0 -9.5Z',
      vars: { '--ink': '#8aefbc', '--ink-soft': '#c8ffe2', '--enamel-1': '#4fc498', '--enamel-2': '#1f8060', '--enamel-3': '#0f4634', '--enamel-4': '#08271d', '--glow-rgb': '100,235,180', '--rib-text': '#dcffee', '--glyph-fill': '#06291c', '--tip': '#08271d' }
    },
    {
      name: 'Redis', label: 'REDIS · 缓存系', ink: '#d3afff', glyph: 'M-8 5L-3 -8L8 -4L4 8Z',
      vars: { '--ink': '#d3afff', '--ink-soft': '#e6d4ff', '--enamel-1': '#9776d8', '--enamel-2': '#6141a3', '--enamel-3': '#3a2468', '--enamel-4': '#1d113a', '--glow-rgb': '180,140,255', '--rib-text': '#f0e2ff', '--glyph-fill': '#1e0f3a', '--tip': '#1d113a' }
    }
  ];

  /* ---------- 四系星图调色（与既有 40 张牌共用同一套 PAL） ---------- */
  var PAL = [
    { sky: ['#0a1738', '#102b55', '#0b1735', '#060b1d'], neb: [['#2c8fbe', 66, 72, 98, 58, .4], ['#c4503c', 302, 126, 92, 62, .34], ['#5b4cc0', 188, 34, 124, 38, .32], ['#2a7a9e', 38, 196, 82, 40, .26]], core: ['#ffb27e', '#ff7f56'], edge: ['#ffecd2', '#ffb890', '#ffe2c8'], node: ['#fffaf0', '#ffe0bc', '#ff9f72'], nodeStroke: '#fff0dc', planet: ['#ffdcb6', '#e98460', '#642a50'], planetRing: '#f0c98e', watermark: '#ffcfae', ring: '#ffd9b8', dial: '#8fe9ff', leaf: '#fff3dc', dust: '#ffe2c2', moon: '#ffe9d2', gold: '#ffe0a0' },
    { sky: ['#081b36', '#11345c', '#0a2143', '#040d20'], neb: [['#1f7f9e', 66, 72, 98, 58, .4], ['#2b5fb8', 300, 126, 92, 62, .34], ['#33c4d9', 188, 34, 124, 38, .3], ['#1a5a8c', 38, 196, 82, 40, .24]], core: ['#bfeaff', '#4aa6d0'], edge: ['#f2fbff', '#9fe4ff', '#d6f4ff'], node: ['#ffffff', '#c9f2ff', '#5fb5e0'], nodeStroke: '#eafaff', planet: ['#d6f4ff', '#4aa6d0', '#173e63'], planetRing: '#f0d29e', watermark: '#bfeaff', ring: '#bfeeff', dial: '#8fe9ff', leaf: '#e8fbff', dust: '#cdefff', moon: '#eafaff', gold: '#ffe2a6' },
    { sky: ['#061c19', '#0d322c', '#08231f', '#040e10'], neb: [['#1f8f6a', 66, 70, 96, 56, .38], ['#2bbf8a', 300, 128, 92, 58, .32], ['#57d6a8', 186, 34, 120, 36, .26], ['#2a6f7e', 40, 196, 82, 40, .24]], core: ['#c9ffe2', '#3aa87c'], edge: ['#f0fff6', '#9af0c6', '#cdffe6'], node: ['#ffffff', '#c8ffe2', '#58c998'], nodeStroke: '#f0fff6', planet: ['#dcffee', '#55c494', '#1d4d5e'], planetRing: '#d9f7df', watermark: '#b7f5d2', ring: '#c8ffe4', dial: '#8fe9d8', leaf: '#eafff2', dust: '#cdffe2', moon: '#e8fff2', gold: '#ffe6a8' },
    { sky: ['#100b2c', '#1e1652', '#150e3a', '#070415'], neb: [['#6b3fb8', 68, 72, 98, 58, .4], ['#a05cff', 300, 124, 92, 60, .34], ['#3f6fd0', 188, 34, 124, 38, .3], ['#7c4ed0', 40, 196, 82, 40, .24]], core: ['#f0dcff', '#9a6fe0'], edge: ['#f8f0ff', '#c9a6ff', '#e8d8ff'], node: ['#ffffff', '#e2ceff', '#9a6fe0'], nodeStroke: '#f6ecff', planet: ['#ecd9ff', '#7f5cc9', '#2f1f5a'], planetRing: '#d9c2ff', watermark: '#d4bbff', ring: '#e0ccff', dial: '#a8b8ff', leaf: '#efe2ff', dust: '#e0c8ff', moon: '#f0e4ff', gold: '#ffe0a8' }
  ];

  /* ---------- 场景工具 ---------- */
  function mk(build) {
    var body = [], rings = [], nodes = [], leaves = [], extra = [];
    var focus = [180, 146], halo = [180, 142, 54, 66, .72];
    var S = {
      b: function (d, w, x) { body.push('<path d="' + d + '" stroke-width="' + (w || 2.1) + '"' + (x || '') + '/>'); },
      rg: function (cx, cy, rx, ry, op, x) { rings.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" stroke-opacity="' + op + '"' + (x || '') + '/>'); },
      rc: function (cx, cy, r, op, x) { rings.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" stroke-opacity="' + op + '"' + (x || '') + '/>'); },
      nd: function (x, y, r) { nodes.push([x, y, r]); },
      lf: function (x, y, s) { leaves.push([x, y, s]); },
      ex: function (s) { extra.push(s); },
      set: function (f, h) { focus = f; halo = h; }
    };
    build(S);
    return { body: body, rings: rings, nodes: nodes, leaves: leaves, extra: extra.join(''), focus: focus, halo: halo };
  }

  /* 四芒金星（用于「金星 / 亮星」等必须发金光的母题） */
  function goldStar(cx, cy, R, fill) {
    return '<path d="M' + cx + ' ' + (cy - R) + ' Q' + cx + ' ' + cy + ' ' + (cx + R) + ' ' + cy +
      ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy + R) + ' Q' + cx + ' ' + cy + ' ' + (cx - R) + ' ' + cy +
      ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy - R) + ' Z" fill="' + (fill || '#ffe2a0') + '"/>';
  }
  function goldDiamond(cx, cy, s, fill) {
    return '<path d="M' + cx + ' ' + (cy - s) + ' L' + (cx + s * 0.8) + ' ' + cy + ' L' + cx + ' ' + (cy + s) + ' L' + (cx - s * 0.8) + ' ' + cy + ' Z" fill="' + (fill || '#ffe2a0') + '"/>';
  }

  /* ---------- 12 张牌的观星窗母题 ---------- */
  var SCENES = {

    /* 40 互斥锁：两道弧线争夺一颗金星（左右各一道 C 形锁弧，钳口同时咬向中央金星） */
    mutex: function () {
      return mk(function (S) {
        S.set([180, 96], [180, 100, 56, 54, .8]);
        S.b('M180 206 V156', 2.5);
        // 左右两道大锁弧（自两侧下方合围，钳口咬向金星，基部互不相接）
        S.b('M132 206 C88 192 56 146 78 100 C90 72 122 56 156 66', 3.1);
        S.b('M228 206 C272 192 304 146 282 100 C270 72 238 56 204 66', 3.1);
        // 钳口回勾，探向金星
        S.b('M156 66 C168 72 176 82 178 94', 2.3);
        S.b('M204 66 C192 72 184 82 182 94', 2.3);
        // 内侧细回声弧
        S.b('M140 190 C104 176 90 138 104 104', 1.35);
        S.b('M220 190 C256 176 270 138 256 104', 1.35);
        // 争夺留下的两缕金线
        S.b('M124 74 C140 86 152 98 160 112', 1.2, ' stroke-dasharray="2 5"');
        S.b('M236 74 C220 86 208 98 200 112', 1.2, ' stroke-dasharray="2 5"');
        S.rc(180, 204, 15, .5, ' stroke-dasharray="2 4" stroke-width="1"');
        S.rc(180, 96, 30, .3, ' stroke-width=".9"');
        S.nd(180, 204, 6.2); S.nd(156, 66, 4.2); S.nd(204, 66, 4.2); S.nd(78, 100, 3.4); S.nd(282, 100, 3.4);
        S.ex('<circle cx="180" cy="96" r="21" fill="#ffcf7a" opacity=".28"/>' + goldStar(180, 96, 25) + '<circle cx="180" cy="96" r="4.6" fill="#fff8e4"/>');
        S.lf(180, 52, .7); S.lf(116, 128, .5); S.lf(244, 128, .5);
      });
    },

    /* 41 线程池：三条并行轨道穿过同一座船坞闸门 */
    pool: function () {
      return mk(function (S) {
        S.set([180, 130], [180, 130, 64, 58, .74]);
        // 左侧三轨汇入
        S.b('M54 204 C104 196 126 174 140 154', 2.6);
        S.b('M52 186 C100 180 122 160 138 140', 2.2);
        S.b('M56 168 C100 162 118 144 138 126', 2.2);
        // 右侧三轨分出
        S.b('M222 130 C246 106 270 88 310 74', 2.6);
        S.b('M218 142 C244 120 270 100 310 86', 2.2);
        S.b('M212 154 C240 132 266 112 308 98', 2.2);
        // 船坞闸门：六边形门框
        S.b('M158 102 H202 L222 128 L202 154 H158 L138 128 Z', 2.5);
        S.b('M162 110 H198 L212 128 L198 146 H162 L148 128 Z', 1.2, ' stroke-dasharray="3 4"');
        // 门内三条泊位
        S.b('M152 122 H208', 1.5); S.b('M150 132 H210', 1.5); S.b('M154 142 H206', 1.5);
        // 底座
        S.b('M180 154 V176', 1.6);
        S.rc(180, 128, 24, .36); S.rc(180, 128, 40, .18, ' stroke-dasharray="2 5" stroke-width=".9"');
        S.rc(180, 204, 15, .46, ' stroke-dasharray="2 4" stroke-width="1"');
        S.nd(180, 204, 6.4); S.nd(140, 154, 4.2); S.nd(212, 154, 4.2); S.nd(158, 102, 3.8); S.nd(202, 102, 3.8);
        S.nd(62, 204, 3.6); S.nd(58, 186, 3.2); S.nd(62, 168, 2.8); S.nd(304, 74, 3.6); S.nd(304, 86, 3.2); S.nd(304, 98, 2.8);
        S.lf(180, 84, .55); S.lf(244, 68, .6); S.lf(116, 150, .45); S.lf(292, 60, .5);
      });
    },

    /* 42 解除死锁：四点闭环被拆掉一角，断口停在金星里 */
    deadlock: function () {
      return mk(function (S) {
        S.set([180, 132], [180, 132, 66, 62, .74]);
        // 环：上 → 右 → 下 → 左，左上那一段断开
        S.b('M180 84 L236 132', 2.6);
        S.b('M236 132 L180 180', 2.6);
        S.b('M180 180 L124 132', 2.6);
        // 断开的左上段：两截残端 + 缺口虚线
        S.b('M124 132 L144 114', 2.4);
        S.b('M168 93 L154 105', 2.4);
        S.b('M148 111 L152 107', 1.6, ' stroke-dasharray="1.5 4"');
        S.b('M180 180 V204', 1.6);
        S.rc(180, 132, 58, .26, ' stroke-dasharray="2 5" stroke-width="1"');
        S.rc(180, 180, 17, .3, ' stroke-width=".9"');
        S.nd(180, 84, 8.4); S.nd(236, 132, 8.4); S.nd(180, 180, 8.4); S.nd(124, 132, 8.4); S.nd(180, 204, 4.8);
        S.nd(62, 204, 3.4);
        S.ex(goldStar(142, 116, 12) + '<circle cx="142" cy="116" r="3.2" fill="#fff8e4"/>' +
          '<circle cx="142" cy="116" r="19" fill="none" stroke="#ffd98c" stroke-width="1.2" stroke-dasharray="2 5" opacity=".8"/>');
        S.lf(154, 82, .5); S.lf(270, 176, .5); S.lf(92, 168, .45); S.lf(256, 84, .55);
      });
    },

    /* 43 覆盖索引：一束光停在第一层镜片（不穿透到下层「回表」暗盘） */
    cover: function () {
      return mk(function (S) {
        S.set([180, 112], [180, 116, 66, 56, .76]);
        // 下层：两层渐暗的镜片（未被照亮）
        S.rg(180, 194, 56, 13, .3, ' stroke-width="1.4"');
        S.rg(180, 160, 72, 16, .42, ' stroke-width="1.6"');
        S.b('M180 132 V144', 1.2, ' stroke-dasharray="2 4"');
        S.b('M180 176 V181', 1.2, ' stroke-dasharray="2 4"');
        // 第一层镜片：被照亮的大盘
        S.rg(180, 114, 94, 21, .95, ' stroke-width="2.5"');
        S.rg(180, 114, 72, 14, .5, ' stroke-width="1.1" stroke-dasharray="3 5"');
        S.rg(180, 114, 46, 8, .35, ' stroke-width="1"');
        // 入射光束：来自左上，收束在镜片焦点
        S.b('M44 62 C82 76 124 92 166 106', 3);
        S.b('M52 82 C86 94 122 104 156 112', 1.4, ' stroke-dasharray="1 5"');
        S.b('M58 50 C92 68 130 86 172 102', 1.3);
        // 镜面反光十字
        S.b('M180 96 V132 M162 114 H198', 1.3, ' stroke-opacity=".8"');
        S.nd(180, 114, 8); S.nd(180, 204, 4.4); S.nd(88, 204, 3.4); S.nd(272, 204, 3.4);
        S.nd(86, 126, 3.2); S.nd(274, 126, 3.2);
        S.ex('<ellipse cx="180" cy="114" rx="40" ry="10" fill="#ffe3a8" opacity=".26"/>' + goldStar(180, 114, 20) + '<circle cx="180" cy="114" r="4" fill="#fff8e6"/>');
        S.lf(180, 86, .8); S.lf(232, 100, .5); S.lf(128, 94, .5); S.lf(208, 148, .4);
      });
    },

    /* 44 范围扫描：叶片链上连续三节亮起，扫描括号夹住这一段 */
    range: function () {
      return mk(function (S) {
        S.set([186, 150], [186, 150, 78, 48, .72]);
        // 叶片链：一条起伏叶脉串起七枚叶节点
        S.b('M52 150 C84 138 112 162 146 150 S204 138 238 150 S288 162 310 148', 2.2);
        S.b('M84 150 H96 M216 150 H228', 1.2, ' stroke-dasharray="2 3"');
        var pts = [[64, 146], [100, 154], [136, 148], [172, 151], [208, 148], [244, 151], [280, 146]];
        pts.forEach(function (p, i) {
          var lit = i >= 2 && i <= 4;
          S.b('M' + p[0] + ' ' + p[1] + ' v' + (lit ? 16 : 10), 1.3, ' stroke-opacity="' + (lit ? '.9' : '.5') + '"');
          S.nd(p[0], p[1], lit ? 6.4 : 4.2);
          if (lit) S.ex('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="14" fill="#ffd98c" opacity=".24"/>' + goldDiamond(p[0], p[1], 11));
        });
        // 范围扫描括号
        S.b('M138 120 C120 134 120 166 138 180', 2.4);
        S.b('M234 120 C252 134 252 166 234 180', 2.4);
        S.b('M138 120 H148 M138 180 H148 M234 120 H224 M234 180 H224', 1.6);
        S.b('M138 120 V108 M234 120 V108', 1.2, ' stroke-dasharray="2 3"');
        // 扫描光束横贯三节
        S.rg(186, 150, 52, 24, .5, ' stroke-width="1.2" stroke-dasharray="3 4"');
        S.nd(186, 204, 4.4);
        S.ex('<rect x="124" y="144" width="100" height="12" rx="6" fill="#ffe2a6" opacity=".2"/>');
        S.lf(186, 100, .7); S.lf(118, 108, .55); S.lf(254, 108, .55);
      });
    },

    /* 45 保存点：路径绕行后折回固定的金色锚点，走过的来路虚化为虚线 */
    savepoint: function () {
      return mk(function (S) {
        S.set([118, 134], [118, 134, 60, 58, .74]);
        // 已走过的来路（虚线）
        S.b('M68 200 C118 190 170 176 216 156 C256 138 282 120 282 98', 2.2, ' stroke-dasharray="5 6"');
        // 折回的实线：绕过顶点后回到锚点
        S.b('M282 98 C282 74 242 66 212 86 C184 104 156 130 132 136', 2.8);
        S.b('M272 88 C262 74 234 76 214 92', 1.3);
        // 锚点：金环 + 锚杆 + 锚爪
        S.rc(118, 134, 22, .9, ' stroke-width="2.6"');
        S.rc(118, 134, 31, .4, ' stroke-width="1.1" stroke-dasharray="2 5"');
        S.ex('<circle cx="118" cy="134" r="15" fill="#ffcf7a" opacity=".3"/>' + goldStar(118, 134, 17) + '<circle cx="118" cy="134" r="3.6" fill="#fff8e6"/>');
        S.nd(68, 200, 5.2); S.nd(282, 98, 4.4); S.nd(216, 156, 3.4); S.nd(118, 204, 4.2);
        S.lf(298, 74, .55); S.lf(96, 104, .5); S.lf(186, 70, .45); S.lf(262, 180, .4);
      });
    },

    /* 46 事件监听：两只接收环从两侧对准同一颗星，瞄准线虚接 */
    listener: function () {
      return mk(function (S) {
        S.set([180, 96], [180, 102, 58, 54, .76]);
        // 两只接收环（倾斜的同心环）
        S.rg(98, 172, 32, 14, .6, ' stroke-width="2.4" transform="rotate(-32 98 172)"');
        S.rg(98, 172, 19, 8, .42, ' stroke-width="1.4" transform="rotate(-32 98 172)"');
        S.rg(262, 172, 32, 14, .6, ' stroke-width="2.4" transform="rotate(32 262 172)"');
        S.rg(262, 172, 19, 8, .42, ' stroke-width="1.4" transform="rotate(32 262 172)"');
        // 接收机支架
        S.b('M98 172 L66 198 H126', 2.2);
        S.b('M262 172 L294 198 H234', 2.2);
        S.b('M98 172 L82 196 M262 172 L278 196', 1.3);
        // 瞄准线
        S.b('M104 162 L162 108', 1.4, ' stroke-dasharray="3 5"');
        S.b('M256 162 L198 108', 1.4, ' stroke-dasharray="3 5"');
        // 星与两环之间的接收弧
        S.b('M158 112 A28 28 0 0 0 178 124', 1.3, ' stroke-opacity=".8"');
        S.b('M202 112 A28 28 0 0 1 182 124', 1.3, ' stroke-opacity=".8"');
        S.b('M180 124 V148', 1.3, ' stroke-dasharray="2 4"');
        S.rc(180, 96, 34, .32, ' stroke-width="1" stroke-dasharray="2 5"');
        S.rc(180, 204, 15, .42, ' stroke-dasharray="2 4" stroke-width="1"');
        S.nd(180, 96, 8); S.nd(66, 198, 4.2); S.nd(294, 198, 4.2); S.nd(180, 204, 5.2);
        S.nd(98, 172, 3.4); S.nd(262, 172, 3.4);
        S.ex('<circle cx="180" cy="96" r="20" fill="#ffcf7a" opacity=".26"/>' + goldStar(180, 96, 23) + '<circle cx="180" cy="96" r="4.2" fill="#fff8e6"/>');
        S.lf(236, 70, .55); S.lf(124, 70, .55); S.lf(180, 56, .7);
      });
    },

    /* 47 延迟加载：暗芽在光线触及的一刻裂开，另一枚未受光的芽仍是暗的 */
    lazy: function () {
      return mk(function (S) {
        S.set([174, 116], [174, 120, 56, 54, .74]);
        // 未受光的暗芽（左下）
        S.b('M94 198 C82 184 86 164 100 152 C104 166 104 184 94 198 Z', 1.8, ' stroke-opacity=".5"');
        S.b('M94 198 C96 184 98 172 100 160', 1.2, ' stroke-opacity=".45"');
        S.b('M94 198 V204', 1.4, ' stroke-opacity=".5"');
        // 主芽：茎 + 两瓣闭拢的叶瓣
        S.b('M172 204 C172 186 174 168 174 152', 2.5);
        S.b('M174 152 C148 138 140 108 160 82 C164 100 168 114 174 124', 2.5);
        S.b('M174 152 C200 140 212 112 196 84 C190 102 182 114 174 124', 2.5);
        S.b('M174 124 C166 110 164 96 168 84', 1.4);
        S.b('M174 124 C180 110 184 98 186 88', 1.4);
        S.b('M148 196 C154 190 162 190 168 194', 1.2, ' stroke-opacity=".6"');
        // 入射光线：从右上方斜射到芽尖
        S.b('M318 52 C276 72 232 94 188 112', 2.8);
        S.b('M312 70 C272 86 232 102 192 116', 1.3, ' stroke-dasharray="1 5"');
        S.b('M304 40 C268 60 228 82 186 104', 1.2);
        S.rc(174, 116, 30, .3, ' stroke-width="1" stroke-dasharray="2 5"');
        S.nd(186, 114, 6.2); S.nd(174, 152, 5); S.nd(94, 198, 4.2); S.nd(172, 204, 4);
        S.ex('<path d="M174 122 C162 108 162 92 170 80 C178 94 180 108 174 122 Z" fill="#0a2a24" stroke="#0d3a31" stroke-width="1"/>' +
          '<circle cx="186" cy="114" r="15" fill="#ffd98c" opacity=".3"/>' + goldStar(186, 114, 15) + '<circle cx="186" cy="114" r="3.2" fill="#fff8e6"/>');
        S.lf(180, 62, .55); S.lf(140, 96, .45); S.lf(232, 74, .5);
      });
    },

    /* 48 作用域：一颗核心向外投出三层轮廓 */
    scope: function () {
      return mk(function (S) {
        S.set([180, 124], [180, 124, 66, 62, .72]);
        // 核心投向左上的光
        S.b('M174 118 C150 100 128 90 102 82', 2.2);
        S.b('M180 124 L212 160', 1.6);
        // 三层轮廓（由内到外渐淡、渐细）
        S.rc(180, 124, 28, .85, ' stroke-width="2.4"');
        S.rc(180, 124, 48, .55, ' stroke-width="1.7"');
        S.rc(180, 124, 68, .34, ' stroke-width="1.3" stroke-dasharray="6 5"');
        // 三层轮廓之间的计数节点
        S.b('M180 96 V76 M180 76 V56', 1.2, ' stroke-dasharray="2 4"');
        // 底座
        S.b('M180 192 V204', 1.8);
        S.rc(180, 204, 15, .46, ' stroke-dasharray="2 4" stroke-width="1"');
        S.nd(180, 124, 9.2); S.nd(180, 96, 3.6); S.nd(180, 76, 3.2); S.nd(180, 56, 2.8); S.nd(180, 204, 4.8);
        S.nd(102, 82, 3.6); S.nd(212, 160, 3.2);
        S.ex('<circle cx="180" cy="124" r="19" fill="#ffcf7a" opacity=".3"/>' + goldStar(180, 124, 15, '#fff3d2'));
        S.lf(180, 44, .55); S.lf(250, 152, .5); S.lf(110, 152, .5); S.lf(228, 84, .45);
      });
    },

    /* 49 生存时间：沙漏里只剩两颗星，沙粒正在漏尽 */
    ttl: function () {
      return mk(function (S) {
        S.set([180, 130], [180, 130, 54, 62, .72]);
        // 沙漏上下框与立柱
        S.b('M136 68 H224 M136 194 H224', 3.2);
        S.b('M146 68 H214 M146 194 H214', 1.2);
        S.b('M140 68 C146 102 146 160 140 194', 2.1);
        S.b('M220 68 C214 102 214 160 220 194', 2.1);
        S.b('M158 68 V61 M202 68 V61 M158 194 V201 M202 194 V201', 2.6);
        // 玻璃：上下两只锥形瓶，在细颈处收束
        S.b('M150 70 C150 96 168 114 180 130 C192 114 210 96 210 70', 2.3);
        S.b('M150 192 C150 166 168 148 180 132 C192 148 210 166 210 192', 2.3);
        S.b('M180 70 V82', 1.4, ' stroke-opacity=".7"');
        // 漏下的沙线 + 底部残沙
        S.b('M180 130 V150', 1.5, ' stroke-dasharray="1.5 3"');
        S.b('M170 192 C176 182 184 182 190 192', 1.5);
        S.b('M162 190 C168 186 176 185 180 190', 1.1, ' stroke-opacity=".6"');
        S.rc(180, 131, 16, .4, ' stroke-width="1"');
        S.nd(180, 131, 5.4); S.nd(146, 68, 4); S.nd(214, 68, 4); S.nd(146, 194, 4); S.nd(214, 194, 4);
        S.ex('<circle cx="162" cy="96" r="13" fill="#ffcf7a" opacity=".26"/>' + goldStar(162, 96, 12) +
          '<circle cx="198" cy="166" r="13" fill="#ffcf7a" opacity=".26"/>' + goldStar(198, 166, 12) +
          '<circle cx="162" cy="96" r="2.6" fill="#fff8e6"/><circle cx="198" cy="166" r="2.6" fill="#fff8e6"/>');
        S.lf(180, 204, .4);
      });
    },

    /* 50 有序集合：五颗星沿坡道由低到高排成一列 */
    sorted: function () {
      return mk(function (S) {
        S.set([276, 96], [204, 122, 66, 54, .74]);
        // 坡道（分数轴）与刻度
        S.b('M52 202 L312 80', 2.9);
        S.b('M56 208 L312 90', 1.3);
        S.b('M60 190 L312 70', 1.1, ' stroke-dasharray="2 6" stroke-opacity=".8"');
        var stars = [[86, 186, 13], [134, 164, 15], [182, 142, 17], [230, 120, 19], [280, 96, 22]];
        stars.forEach(function (p, i) {
          S.b('M' + p[0] + ' ' + (p[1] + 8) + ' V' + (p[1] + 22), 1.6);
          S.nd(p[0], p[1], 4.2 + i * .4);
          S.ex('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] + 5) + '" fill="#ffd98c" opacity=".2"/>' + goldStar(p[0], p[1], p[2]) + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] * .16 + 1.4) + '" fill="#fff8e6"/>');
        });
        // 排序方向箭头
        S.b('M298 60 L314 66 L304 76', 1.8);
        S.rc(60, 202, 14, .46, ' stroke-dasharray="2 4" stroke-width="1"');
        S.nd(60, 202, 5);
        S.lf(252, 64, .55); S.lf(310, 98, .5); S.lf(150, 112, .45);
      });
    },

    /* 51 原子递增：阶梯末端，一颗亮星带着弧线跃出 */
    incr: function () {
      return mk(function (S) {
        S.set([272, 82], [272, 84, 54, 52, .78]);
        // 阶梯
        S.b('M52 204 H102 V176 H146 V150 H190 V124 H236', 3.2);
        // 地面线
        S.b('M40 204 H320', 1.2, ' stroke-opacity=".55"');
        // 起跳弧线
        S.b('M238 116 C248 98 258 88 268 82', 2.2, ' stroke-dasharray="4 4"');
        S.b('M240 118 C250 104 258 96 264 90', 1.2, ' stroke-opacity=".7"');
        // 每一级的「+1」节拍点
        S.nd(80, 192, 3.4); S.nd(126, 164, 3.8); S.nd(170, 138, 4.2); S.nd(214, 112, 4.6);
        S.nd(238, 124, 4.4);
        S.rc(272, 82, 34, .34, ' stroke-width="1" stroke-dasharray="2 5"');
        S.nd(272, 82, 7.2);
        S.ex('<circle cx="272" cy="82" r="24" fill="#ffd27e" opacity=".32"/>' + goldStar(272, 82, 27, '#fff2cf') +
          '<path d="M272 60 L277 77 L294 82 L277 87 L272 104 L267 87 L250 82 L267 77 Z" fill="#ffe2a0" opacity=".8" transform="rotate(45 272 82)"/>' +
          '<circle cx="272" cy="82" r="4.6" fill="#fffbf0"/>' +
          '<circle cx="252" cy="102" r="2.2" fill="#ffe2a0" opacity=".85"/><circle cx="260" cy="94" r="1.6" fill="#ffe2a0" opacity=".7"/>');
        S.lf(272, 82, 1.15); S.lf(300, 60, .55); S.lf(246, 58, .5); S.lf(64, 186, .45);
      });
    }
  };

  /* ---------- 卡牌数据（设计稿编号 40–51） ---------- */
  var cards = [
    { no: 40, art: 'mutex', name: '互斥锁', school: 0, cost: 1, main: { k: '护盾', v: '8' }, fx: '本回合首次受击反击 {4}', type: '技能', q: '同一监视器能被几个线程同时持有？', a: '一个', flag: '反击 · 待评估', qsrc: 'Java 并发' },
    { no: 41, art: 'pool', name: '线程池', school: 0, cost: 2, main: { k: '攻击', v: '12' }, fx: '抽 {1} 张牌', type: '攻击', q: '线程池主要复用什么？', a: '工作线程', flag: '', qsrc: 'Java 并发' },
    { no: 42, art: 'deadlock', name: '解除死锁', school: 0, cost: 1, main: { k: '攻击', v: '7' }, fx: '若已有护盾，伤害再 {+5}', type: '攻击', q: '统一加锁顺序能破坏哪个条件？', a: '循环等待', flag: '', qsrc: 'Java 并发' },
    { no: 43, art: 'cover', name: '覆盖索引', school: 1, cost: 1, main: { k: '攻击', v: '6' }, fx: '数据 {+2}', type: '攻击', q: '使用覆盖索引可省去什么？', a: '回表', flag: '', qsrc: 'MySQL 索引' },
    { no: 44, art: 'range', name: '范围扫描', school: 1, cost: 2, main: { k: '攻击', v: '10' }, fx: '每点数据伤害 {+2}', note: '伤害 = 10 + 2 × 当前数据', type: '攻击', q: 'B+ 树哪一层用链表便于范围遍历？', a: '叶子层', flag: '', qsrc: 'MySQL 索引' },
    { no: 45, art: 'savepoint', name: '保存点', school: 1, cost: 1, main: { k: '护盾', v: '7' }, fx: '保留 {1} 张手牌', type: '技能', q: '回滚到保存点用哪个关键字？', a: 'SAVEPOINT', flag: '保留手牌 · 待评估', qsrc: 'MySQL 事务' },
    { no: 46, art: 'listener', name: '事件监听', school: 2, cost: 1, main: { k: '组件', v: '+1' }, fx: '若已有组件，护盾 {+3}', type: '技能', q: '监听事件用哪个注解？', a: '@EventListener', flag: '', qsrc: 'Spring 事件' },
    { no: 47, art: 'lazy', name: '延迟加载', school: 2, cost: 0, main: { k: '组件', v: '+1' }, fx: '下回合生效', type: '技能', q: '延迟初始化用哪个注解？', a: '@Lazy', flag: '跨回合触发 · 待评估', qsrc: 'Spring 注解' },
    { no: 48, art: 'scope', name: '作用域', school: 2, cost: 2, main: { k: '攻击', v: '9' }, fx: '每个组件伤害 {+4}', note: '伤害 = 9 + 4 × 当前组件数', type: '攻击', q: 'Spring Bean 默认作用域是？', a: 'singleton', flag: '', qsrc: 'Spring Bean' },
    { no: 49, art: 'ttl', name: '生存时间', school: 3, cost: 0, main: { k: '抽牌', v: '1' }, fx: '下回合护盾 {+3}', type: '技能', q: 'TTL 的时间单位是？', a: '秒', flag: '跨回合触发 · 待评估', qsrc: 'Redis 过期' },
    { no: 50, art: 'sorted', name: '有序集合', school: 3, cost: 1, main: { k: '攻击', v: '5' }, fx: '本回合每张已出牌 {+2} 伤害', note: '伤害 = 5 + 2 × 本回合已出牌数', type: '攻击', q: 'ZSET 按什么排序？', a: '分数 score', flag: '', qsrc: 'Redis ZSET' },
    { no: 51, art: 'incr', name: '原子递增', school: 3, cost: 1, main: { k: '攻击', v: '6' }, fx: '本场每用一次，攻击 {+2}', type: '攻击', q: '原子加一命令是？', a: 'INCR', flag: '跨回合成长 · 待评估', qsrc: 'Redis String' }
  ];

  /* ---------- 观星窗渲染 ---------- */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var cache = {};

  function renderArt(i) {
    if (cache[i]) return cache[i];
    var c = cards[i], base = c.no;
    var school = c.school, pal = PAL[school], meta = schools[school];
    var sc = SCENES[c.art]();
    var u = 'sc' + base;
    var r = rng(base * 7919 + 131);

    // 星点
    var stars = '', k;
    for (k = 0; k < 27; k++) {
      stars += '<circle cx="' + (8 + r() * 344).toFixed(1) + '" cy="' + (6 + r() * 228).toFixed(1) + '" r="' + (.5 + r() * .9).toFixed(2) + '" opacity="' + (.32 + r() * .28).toFixed(2) + '"/>';
    }
    var twPos = [[54, 44, .62], [122, 86, .5], [248, 40, .58], [304, 100, .5], [36, 150, .55]];
    var twinkles = twPos.map(function (p, j) {
      return '<use href="#sp_' + u + '" transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')" class="tw" style="animation-delay:-' + (.4 + j * .55).toFixed(2) + 's"/>';
    }).join('');

    // 主天体（与既有 40 张牌同一套四型轮换）
    function ringed(cx, cy, rot, rad) {
      var rx = rad * 1.77, ry = rad * .41;
      return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')">' +
        '<ellipse rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="none" stroke="' + pal.planetRing + '" stroke-opacity=".5" stroke-width="1.8"/>' +
        '<circle r="' + rad + '" fill="url(#pl_' + u + ')"/>' +
        '<ellipse cy="' + (rad * .23).toFixed(1) + '" rx="' + rad + '" ry="' + (rad * .64).toFixed(1) + '" fill="#0a1226" opacity=".34"/>' +
        '<path d="M' + (-rx).toFixed(1) + ' 0a' + rx.toFixed(1) + ' ' + ry.toFixed(1) + ' 0 0 0 ' + (rx * 2).toFixed(1) + ' 0" fill="none" stroke="' + pal.planetRing + '" stroke-opacity=".85" stroke-width="1.6"/>' +
        '<circle cx="' + (-rad).toFixed(1) + '" cy="' + (-rad * .52).toFixed(1) + '" r="2" fill="' + pal.moon + '" opacity=".7"/></g>';
    }
    function dotPlanet(cx, cy, rad, op) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="url(#pl_' + u + ')" opacity="' + (op == null ? 1 : op) + '"/>'; }
    function crescent(cx, cy, rad) {
      return '<g transform="translate(' + cx + ' ' + cy + ')"><circle r="' + rad + '" fill="' + pal.moon + '" opacity=".9"/><circle cx="' + (rad * .36).toFixed(1) + '" cy="' + (-rad * .28).toFixed(1) + '" r="' + (rad * .88).toFixed(1) + '" fill="' + pal.sky[0] + '"/></g>';
    }
    var planet = '', variant = i % 4;
    if (variant === 0) planet = ringed(318, 52, -16, 22) + crescent(52, 76, 8.5) + dotPlanet(278, 92, 3.6, .85);
    else if (variant === 1) planet = ringed(60, 64, 16, 19) + dotPlanet(300, 98, 8.5, .9) + dotPlanet(282, 122, 3, .7);
    else if (variant === 2) planet = ringed(306, 66, -20, 19) + dotPlanet(70, 58, 6.5, .85) + dotPlanet(300, 116, 3.4, .7) + crescent(46, 108, 5.5);
    else planet = crescent(306, 62, 14) + ringed(64, 78, 12, 10) + dotPlanet(86, 50, 2.8, .8) + dotPlanet(286, 104, 3, .75);

    var dial = '<g fill="none" stroke="' + pal.dial + '">' +
      '<ellipse cx="180" cy="206" rx="162" ry="27" stroke-opacity=".34" stroke-dasharray="2 6"/>' +
      '<ellipse cx="180" cy="206" rx="128" ry="20" stroke-opacity=".22"/>' +
      '<ellipse cx="180" cy="206" rx="96" ry="14" stroke-opacity=".16" stroke-dasharray="1 5"/></g>' +
      '<ellipse cx="180" cy="206" rx="120" ry="34" fill="url(#co_' + u + ')" opacity=".5" filter="url(#bm_' + u + ')"/>' +
      '<ellipse cx="180" cy="206" rx="82" ry="18" fill="url(#co_' + u + ')" opacity=".85"/>';

    var nodeSvg = sc.nodes.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '"/>'; }).join('');
    var leafSvg = sc.leaves.map(function (p) { return '<use href="#sp_' + u + '" transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')"/>'; }).join('');

    // 光尘
    var dust = '';
    for (k = 0; k < 8; k++) {
      dust += '<circle cx="' + (72 + r() * 216).toFixed(1) + '" cy="' + (86 + r() * 112).toFixed(1) + '" r="' + (1 + r() * .6).toFixed(2) + '" opacity="' + (.45 + r() * .25).toFixed(2) + '"/>';
    }

    // 强化星辉
    var fx0 = sc.focus[0], fy0 = sc.focus[1];
    function clampX(v) { return Math.max(40, Math.min(320, v)); }
    function clampY(v) { return Math.max(26, Math.min(212, v)); }
    var auraPos = [[-62, -36, .5], [64, -30, .55], [-72, 16, .45], [70, 26, .5], [4, -64, .45]];
    var auraLeaves = auraPos.map(function (p) {
      return '<use href="#sp_' + u + '" transform="translate(' + clampX(fx0 + p[0]) + ' ' + clampY(fy0 + p[1]) + ') scale(' + p[2] + ')"/>';
    }).join('');
    var aura = '<g class="plus-aura">' +
      '<ellipse cx="' + fx0 + '" cy="' + (fy0 - 2) + '" rx="46" ry="34" fill="none" stroke="#ffe0a6" stroke-opacity=".55" stroke-width="1.1" stroke-dasharray="3 5"/>' +
      '<g fill="#ffe9a8" filter="url(#gb_' + u + ')">' + auraLeaves + '</g></g>';

    var hx = sc.halo[0], hy = sc.halo[1], hrx = sc.halo[2], hry = sc.halo[3], hop = sc.halo[4];
    var s0 = pal.sky[0], s1 = pal.sky[1], s2 = pal.sky[2], s3 = pal.sky[3];

    var svg = '<svg viewBox="0 0 360 242" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + c.name + ' 星图卡画">' +
      '<defs>' +
      '<linearGradient id="sky_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s0 + '"/><stop offset=".42" stop-color="' + s1 + '"/><stop offset=".76" stop-color="' + s2 + '"/><stop offset="1" stop-color="' + s3 + '"/></linearGradient>' +
      '<radialGradient id="co_' + u + '" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + pal.core[0] + '" stop-opacity=".9"/><stop offset=".42" stop-color="' + pal.core[1] + '" stop-opacity=".32"/><stop offset="1" stop-color="' + pal.core[1] + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ed_' + u + '" gradientUnits="userSpaceOnUse" x1="0" y1="242" x2="0" y2="10"><stop offset="0" stop-color="' + pal.edge[0] + '"/><stop offset=".5" stop-color="' + pal.edge[1] + '"/><stop offset="1" stop-color="' + pal.edge[2] + '"/></linearGradient>' +
      '<radialGradient id="nd_' + u + '" cx="42%" cy="38%" r="65%"><stop offset="0" stop-color="' + pal.node[0] + '"/><stop offset=".55" stop-color="' + pal.node[1] + '"/><stop offset="1" stop-color="' + pal.node[2] + '"/></radialGradient>' +
      '<linearGradient id="pl_' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + pal.planet[0] + '"/><stop offset=".45" stop-color="' + pal.planet[1] + '"/><stop offset="1" stop-color="' + pal.planet[2] + '"/></linearGradient>' +
      '<linearGradient id="fd_' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050916" stop-opacity="0"/><stop offset="1" stop-color="#050916" stop-opacity=".92"/></linearGradient>' +
      '<filter id="bb_' + u + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="15"/></filter>' +
      '<filter id="bm_' + u + '" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="gb_' + u + '" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="gg_' + u + '" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="4.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<path id="sp_' + u + '" d="M0 -5.2L1.3 -1.3L5.2 0L1.3 1.3L0 5.2L-1.3 1.3L-5.2 0L-1.3 -1.3Z"/>' +
      '</defs>' +
      '<rect width="360" height="242" fill="url(#sky_' + u + ')"/>' +
      '<g filter="url(#bb_' + u + ')">' + pal.neb.map(function (q) {
        return '<ellipse cx="' + q[1] + '" cy="' + q[2] + '" rx="' + q[3] + '" ry="' + q[4] + '" fill="' + q[0] + '" opacity="' + q[5] + '"/>';
      }).join('') + '</g>' +
      planet +
      '<g fill="#ffffff">' + stars + '</g>' +
      '<g fill="' + pal.leaf + '">' + twinkles + '</g>' +
      '<g transform="translate(180 122) scale(8)" fill="none" stroke="' + pal.watermark + '"><path d="' + meta.glyph + '" stroke-opacity=".13" stroke-width=".14"/><path d="' + meta.glyph + '" transform="scale(.62)" stroke-opacity=".1" stroke-width=".2" stroke-dasharray=".25 .6"/></g>' +
      dial +
      '<ellipse cx="' + hx + '" cy="' + hy + '" rx="' + hrx + '" ry="' + hry + '" fill="url(#co_' + u + ')" opacity="' + hop + '"/>' +
      '<g filter="url(#gb_' + u + ')" fill="none" stroke="url(#ed_' + u + ')" stroke-linecap="round">' + sc.body.join('') + '</g>' +
      (sc.extra ? '<g filter="url(#gb_' + u + ')">' + sc.extra + '</g>' : '') +
      '<g fill="none" stroke="' + pal.ring + '">' + sc.rings.join('') + '</g>' +
      '<g filter="url(#gg_' + u + ')"><g fill="url(#nd_' + u + ')" stroke="' + pal.nodeStroke + '" stroke-width=".8">' + nodeSvg + '</g><g fill="' + pal.leaf + '">' + leafSvg + '</g></g>' +
      '<g fill="' + pal.dust + '" filter="url(#gb_' + u + ')">' + dust + '</g>' +
      aura +
      '<rect y="196" width="360" height="46" fill="url(#fd_' + u + ')"/>' +
      '</svg>';

    cache[i] = svg;
    return svg;
  }

  window.W2Cards = { schools: schools, cards: cards, renderArt: renderArt };
})();
