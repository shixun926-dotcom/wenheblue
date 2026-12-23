/* ============================================================================
 * 第二批卡牌原型页 · 卡面装配与交互
 * 卡面 DOM 与 frontend/src/components/StarCard.vue 保持一致（同样的类名与层级），
 * 因此直接沿用 frontend/src/styles/starCard.css 的母版样式。
 * ========================================================================== */
(function () {
  'use strict';

  var W2 = window.W2Cards;
  var SIGILS = [
    'M12 2L21 6V12Q21 18 12 23Q3 18 3 12V6Z M7 11L11 15 17 8',
    'M3 5Q12 0 21 5V19Q12 24 3 19Z M3 5Q12 10 21 5M3 12Q12 17 21 12',
    'M12 22C-3 17 4 2 12 12C20 2 27 17 12 22ZM12 12V2M7 4L12 8 17 4',
    'M14 1L4 14H11L9 23 21 9H14Z'
  ];
  var SUBJECT = {
    40: '两道锁弧左右合围，钳口同时咬向中央金星',
    41: '三条并行轨道汇入同一座船坞闸门，再分头驶出',
    42: '菱形闭环的四个节点里，左上那一节断开，断口停在金星',
    43: '光束自左上射入，只停在第一层镜片，下层暗盘不被照亮',
    44: '叶脉链上连续三节叶片亮起，扫描括号夹住这一段',
    45: '来路虚化成虚线，绕过顶点后折回，落在固定的金色锚点',
    46: '左右两只接收环张开，两条瞄准线同时对准一颗星',
    47: '光线触及芽尖的一刻暗芽裂开、透出金光；未受光的芽仍是暗的',
    48: '一颗核心向外投出三层轮廓，由内到外渐淡渐虚',
    49: '沙漏内仅剩两颗星，沙线正从细颈漏尽',
    50: '五颗星沿坡道刻度由低到高排成一列',
    51: '阶梯尽头，亮星拖着起跳弧线跃出，每一级留下一个节拍点'
  };
  var UP_BONUS = { '攻击': [4, true], '护盾': [3, true], '组件': [1, true], '抽牌': [1, false] };
  var uidSeq = 0;

  function upValue(c) {
    var b = UP_BONUS[c.main.k];
    if (!b) return c.main.v;
    var n = parseFloat(c.main.v.replace('+', '')) + b[0];
    return (c.main.v.charAt(0) === '+' ? '+' : '') + n;
  }
  function segs(s) {
    return s.split(/(\{[^}]+\})/).filter(Boolean).map(function (t) {
      return t.charAt(0) === '{' ? { num: true, t: t.slice(1, -1) } : { num: false, t: t };
    });
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* 生成一张卡面（与 StarCard.vue 模板同构） */
  function faceHTML(c, i, opt) {
    var uid = 'fc' + (++uidSeq);
    var school = W2.schools[c.school];
    var theme = Object.keys(school.vars).map(function (k) { return k + ':' + school.vars[k]; }).join(';');
    var width = opt.width, compact = width <= 260, up = !!opt.up;
    var height = Math.round(width * 584 / 400 * 100) / 100;
    var mainV = up ? upValue(c) : c.main.v;
    var solo = !c.fx;
    var fxLines = solo ? [] : [segs(c.fx)];
    var note = (!solo && c.note) ? c.note : '';
    var artSvg = W2.renderArt(i).split('sc' + c.no).join(uid);
    var school0 = W2.schools[c.school];
    var aria = '卡牌：' + c.name + '，' + school0.name + '系，费用 ' + c.cost + '，' + c.type + (up ? '，已强化' : '');

    var fxHtml = fxLines.map(function (line) {
      return '<span class="fx__line">' + line.map(function (s) {
        return s.num ? '<b class="fx__v">' + esc(s.t) + '</b>' : esc(s.t);
      }).join('') + '</span>';
    }).join('');

    var schoolLabel = school.label || (school.name + '系');

    return '<button type="button" class="star-card" data-i="' + i + '" style="width:' + width + 'px;height:' + height + 'px" aria-label="' + esc(aria) + '">' +
      '<span class="star-card__stage" style="transform:scale(' + (width / 400) + ')" aria-hidden="true">' +
      '<span class="tilt-wrap">' +
      '<span class="card' + (compact ? ' card--compact' : '') + '" data-plus="' + (up ? 'true' : 'false') + '" style="' + theme + '">' +
      '<span class="inner"></span>' +
      '<span class="card__inlay"></span>' +
      '<svg class="finial" viewBox="0 0 38 38"><defs><linearGradient id="fin_' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#fff2cd"/><stop offset=".45" stop-color="#e2b568"/><stop offset="1" stop-color="#8a5a22"/></linearGradient></defs>' +
      '<path d="M19 1.5l4.2 11.2L34.5 17l-11.3 4.3L19 32.5l-4.2-11.2L3.5 17l11.3-4.3z" fill="url(#fin_' + uid + ')" stroke="#1a0b07" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="19" cy="17" r="4.6" style="fill:' + school.vars['--enamel-2'] + '" stroke="#2a0c06" stroke-width="1.6"/>' +
      '<circle cx="17.8" cy="15.6" r="1.4" fill="#ffd2b8" opacity=".85"/></svg>' +

      '<span class="orb"><svg class="orb__nibs" viewBox="0 0 74 74">' +
      '<g fill="#ffe7b4" stroke="#4a2c0e" stroke-width="1"><path d="M37 1l4.6 7H32.4z"/><path d="M37 73l4.6-7H32.4z"/><path d="M1 37l7-4.6v9.2z"/><path d="M73 37l-7-4.6v9.2z"/></g>' +
      '<g fill="#fff6d8"><path d="M12 12l3.4 1.2-2.2 2.2z"/><path d="M62 12l-3.4 1.2 2.2 2.2z"/><path d="M12 62l3.4-1.2-2.2-2.2z"/><path d="M62 62l-3.4-1.2-2.2-2.2z"/></g></svg>' +
      '<span class="orb__gem"><b class="orb__num">' + c.cost + '</b></span></span>' +

      '<span class="title"><span class="title__bg"><span class="title__h"><span>' + esc(c.name) + '</span><i class="plus">+</i></span></span></span>' +

      '<span class="art"><span class="art__view">' + artSvg + '</span>' +
      (c.type !== '攻击' ? '<svg viewBox="0 0 32 32" class="skill-seal"><circle cx="16" cy="16" r="15" fill="#0c152b" stroke="#e6c682"/><path d="' + SIGILS[c.school] + '" transform="translate(4 4)" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>' : '') +
      '</span>' +

      '<span class="type"><span class="type__bg"><i></i><span>' + c.type + '</span><i></i></span></span>' +

      '<span class="desc' + (solo ? ' desc--solo' : '') + '">' +
      (solo ? '<span class="solo-line"></span>' : '') +
      '<span class="dmg"><span class="dmg__k">' + c.main.k + '</span><b class="dmg__v">' + mainV + '</b></span>' +
      (solo ? '' :
        '<span class="hr"><i></i><b>✦</b><i></i></span>' +
        '<span class="fx">' + fxHtml + '</span>' +
        (note ? '<span class="note">' + esc(note) + '</span>' : '')) +
      (solo ? '<span class="solo-line solo-line--b"></span>' : '') +
      '</span>' +

      '<span class="seal"><span class="seal__core"><svg viewBox="-12 -12 24 24"><path d="' + school.glyph + '" fill="none" stroke="#fff0d6" stroke-width="2" stroke-linejoin="round"/></svg></span></span>' +
      '<span class="school">' + schoolLabel + '</span>' +

      '<svg class="card__grain"><filter id="grain_' + uid + '"><feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#grain_' + uid + ')"/></svg>' +
      '<span class="sheen"></span>' +
      '</span></span></span></button>';
  }

  /* ---------- 状态与节点 ---------- */
  var state = { idx: 0, up: false, width: 300 };
  var stageCard = document.getElementById('stageCard');
  var grid = document.getElementById('grid');
  var handRow = document.getElementById('handRow');
  var upBtn = document.getElementById('upBtn');
  var qs = function (id) { return document.getElementById(id); };

  function statLine(c) {
    var v = state.up ? upValue(c) : c.main.v;
    return '费用 ' + c.cost + ' · ' + c.type + ' · ' + c.main.k + ' ' + v + (c.fx ? ' · ' + c.fx.replace(/\{([^}]+)\}/g, '$1') : '') + (c.note ? '（' + c.note + '）' : '');
  }

  function renderStage() {
    var c = W2.cards[state.idx];
    var school = W2.schools[c.school];
    stageCard.innerHTML = faceHTML(c, state.idx, { width: state.width, up: state.up });
    qs('pNo').textContent = c.no;
    qs('pName').textContent = c.name;
    qs('pQ').textContent = c.q;
    qs('pA').textContent = c.a;
    qs('pStats').textContent = statLine(c);
    qs('pArt').textContent = SUBJECT[c.no] || '';
    qs('pSrc').textContent = c.qsrc + ' · 出牌题（选题样例，入题库前核对来源）';
    qs('stageCoord').textContent = 'CARD ' + c.no + ' / 51';
    qs('pIdx').textContent = c.no + ' / 51';
    var tags = qs('pTags');
    tags.innerHTML = '<span style="--tone:' + school.ink + '">' + school.name + ' · ' + c.qsrc + '</span>' +
      '<span>' + c.type + ' · 费用 ' + c.cost + '</span>' +
      (c.flag ? '<span class="flag">' + c.flag + '</span>' : '');
    var all = document.querySelectorAll('.grid .star-card');
    for (var k = 0; k < all.length; k++) all[k].classList.toggle('is-sel', +all[k].dataset.i === state.idx);
    upBtn.setAttribute('aria-pressed', state.up ? 'true' : 'false');
    var wb = document.querySelectorAll('.wbtn');
    for (var j = 0; j < wb.length; j++) wb[j].classList.toggle('is-on', +wb[j].dataset.w === state.width);
  }

  function select(i) {
    state.idx = (i + W2.cards.length) % W2.cards.length;
    renderStage();
  }

  /* ---------- 初始化列表 ---------- */
  grid.innerHTML = W2.cards.map(function (c, i) {
    return faceHTML(c, i, { width: 300, up: false });
  }).join('');
  handRow.innerHTML = W2.cards.map(function (c, i) {
    return faceHTML(c, i, { width: 154, up: false });
  }).join('');

  document.addEventListener('click', function (ev) {
    var cardBtn = ev.target.closest ? ev.target.closest('.star-card') : null;
    if (cardBtn && cardBtn.dataset.i != null) {
      select(+cardBtn.dataset.i);
      return;
    }
    var w = ev.target.closest ? ev.target.closest('.wbtn') : null;
    if (w) { state.width = +w.dataset.w; renderStage(); return; }
  });
  upBtn.addEventListener('click', function () { state.up = !state.up; renderStage(); });
  qs('prevBtn').addEventListener('click', function () { select(state.idx - 1); });
  qs('nextBtn').addEventListener('click', function () { select(state.idx + 1); });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowLeft') select(state.idx - 1);
    else if (ev.key === 'ArrowRight') select(state.idx + 1);
    else if (ev.key === 'Home') select(0);
    else if (ev.key === 'End') select(W2.cards.length - 1);
  });

  select(0);
  W2.face = faceHTML;
})();
