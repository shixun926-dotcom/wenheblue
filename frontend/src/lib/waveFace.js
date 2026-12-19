import {libraryUrl} from './libraryArt'
// Markup and ornaments from docs/card-concept-c/index.html. Only bundled assets enter the template.
import meta from '../assets/wave3/manifest.json'
import '../styles/wave3Cards.css'
const SCHOOLS=meta.schools
const files=import.meta.glob('../assets/wave3/{art,frames}/*/*.svg',{query:'?raw',import:'default',eager:true})
  const RAR_CLS = { '普通': 'common', '稀有': 'rare', '史诗': 'epic', '传说': 'legend' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rich = (s) => esc(s).replace(/(\d+(?:\.\d+)?%?)/g, '<b>$1</b>');


  /* ---------- 卡顶星芒（3.8em 盒） ---------- */
  function finialSvg(style, card) {
    if (style === 'night') {
      if (card.legendary) {
        return '<svg viewBox="-24 -24 48 48" aria-hidden="true" focusable="false">'
          + '<circle r="16.4" fill="none" stroke="var(--inkc)" stroke-width=".8" stroke-dasharray="1.5 2.5" opacity=".85"/>'
          + '<path d="M0 -19.5L3.6 -3.6L19.5 0L3.6 3.6L0 19.5L-3.6 3.6L-19.5 0L-3.6 -3.6Z" fill="#ffefc4" stroke="#7c511d" stroke-width=".9" stroke-linejoin="round"/>'
          + '<path d="M0 -9.6L2.6 -2.6L9.6 0L2.6 2.6L0 9.6L-2.6 2.6L-9.6 0L-2.6 -2.6Z" fill="var(--inkc)" stroke="#3a1f08" stroke-width=".7" transform="rotate(45)" opacity=".9"/>'
          + '<circle r="2.3" fill="#fffaf0"/>'
          + '</svg>';
      }
      return '<svg viewBox="-24 -24 48 48" aria-hidden="true" focusable="false">'
        + '<circle r="11.6" fill="#160f28" stroke="#e9c27c" stroke-width="1.6"/>'
        + '<path d="M0 -17L3.1 -3.1L17 0L3.1 3.1L0 17L-3.1 3.1L-17 0L-3.1 -3.1Z" fill="#ffe2a6" stroke="#5c3c14" stroke-width=".9" stroke-linejoin="round"/>'
        + '<circle r="2" fill="#fffaf0"/>'
        + '</svg>';
    }
    // 白昼：贴纸手绘星
    const fill = card.legendary ? '#f4c463' : 'var(--sc)';
    return '<svg viewBox="-24 -24 48 48" aria-hidden="true" focusable="false">'
      + '<path d="M-15.5 -2C-14 -14 0 -19.6 11 -13.7C19.6 -8.5 20 6 11.5 13C1.5 19.2 -12.5 14 -16 2.6Z" fill="#fff7e6" stroke="#33241a" stroke-width="2.1" stroke-linejoin="round"/>'
      + '<path d="M0 -10.8L3.2 -3.4L11 -2.7L5.2 2.5L7 10.4L0 6.3L-7 10.4L-5.2 2.5L-11 -2.7L-3.2 -3.4Z" fill="' + fill + '" stroke="#33241a" stroke-width="1.7" stroke-linejoin="round"/>'
      + (card.legendary ? '<path d="M-12.5 -11.5l1.5 2.6 2.6 1.5-2.6 1.5-1.5 2.6-1.5-2.6-2.6-1.5 2.6-1.5zM14 -9l1 1.7 1.7 1-1.7 1-1 1.7-1-1.7-1.7-1 1.7-1z" fill="#fffaf0" stroke="#33241a" stroke-width=".9" stroke-linejoin="round"/>' : '')
      + '</svg>';
  }

  /* ---------- 系别徽章 / 印章（3.8em 盒） ---------- */
  function sealSvg(style, card, schoolKey) {
    const glyph = SCHOOLS[schoolKey].glyph;
    if (style === 'night') {
      const ring = card.legendary ? '<circle r="20.4" fill="none" stroke="var(--inkc)" stroke-width=".9" stroke-dasharray="1.4 2.4" opacity=".8"/>' : '';
      return '<svg viewBox="-24 -24 48 48" aria-hidden="true" focusable="false">' + ring
        + '<circle r="17.4" fill="#170f2a" stroke="var(--inkc)" stroke-width="1.9"/>'
        + '<circle r="13.6" fill="none" stroke="var(--inkc)" stroke-width=".7" opacity=".55"/>'
        + '<g transform="scale(1.18)"><path d="' + glyph + '" fill="var(--inkc)" stroke="#2a1606" stroke-width=".7" stroke-linejoin="round"/></g>'
        + '</svg>';
    }
    return '<svg viewBox="-24 -24 48 48" aria-hidden="true" focusable="false">'
      + '<circle r="17.4" fill="#fff7e4" stroke="#33241a" stroke-width="2.2"/>'
      + '<circle r="13.9" fill="none" stroke="var(--sc)" stroke-width="1.2" stroke-dasharray="3.2 2.6"/>'
      + '<g transform="scale(1.1)"><path d="' + glyph + '" fill="var(--sc)" stroke="#33241a" stroke-width="1.25" stroke-linejoin="round"/></g>'
      + '</svg>';
  }

  /* ---------- 卡牌 DOM（与 wave3Cards.css 约定一致；接入时照此组装） ---------- */

export function face(card,style,uid,plus,cost){
 const image=path=>path?'<img style="width:100%;height:100%;display:block" loading="lazy" alt="" src="'+libraryUrl(path)+'">':''
 const art=card.art?image(card.art[style].art):files['../assets/wave3/art/'+style+'/'+card.id+'-'+card.artKey+'.svg']
 const extra=card.art?image(card.art[style].extra):files['../assets/wave3/frames/'+style+'/'+card.artKey+'.svg']
 const cls=['w3','w3--'+style,'w3--'+card.school,'w3--r-'+RAR_CLS[card.rarity]]
 if(card.legendary)cls.push('w3--legend')
 const html=
      '<i class="w3__ring" aria-hidden="true"></i>'
      + '<i class="w3__bg" aria-hidden="true"></i>'
      + '<i class="w3__inlay" aria-hidden="true"></i>'
      + '<span class="w3__finial" aria-hidden="true">' + finialSvg(style, card) + '</span>'
      + '<span class="w3__orb" aria-hidden="true"><i></i><b>' + esc(cost) + '</b></span>'
      + '<div class="w3__title"><h3>' + esc(card.name)+(plus?' +':'') + '</h3></div>'
      + '<div class="w3__art"><div class="w3__artclip">' + (art || '') + '</div></div>'
      + '<span class="w3__type" aria-hidden="true"><span><i></i>' + esc(card.type) + '<i></i></span></span>'
      + '<div class="w3__desc"><p class="w3__main">' + rich(card.main) + '</p><p class="w3__sub">' + rich(card.sub) + '</p></div>'
      + '<span class="w3__seal" aria-hidden="true">' + sealSvg(style, card, card.school) + '</span>'
      + '<div class="w3__foot"><span class="w3__school">' + esc(card.schoolName) + ' · ' + esc(SCHOOLS[card.school].title) + '</span><span class="w3__rarity">' + esc(card.rarity)+(plus?' · 盾+4':'') + '</span></div>'
      + '<i class="w3__grain" aria-hidden="true"></i>'
      + '<i class="w3__sheen" aria-hidden="true"></i>'
      + '<i class="w3__tp w3__tp--a" aria-hidden="true"></i>'
      + '<i class="w3__tp w3__tp--b" aria-hidden="true"></i>'
      + '<i class="w3__tp w3__tp--c" aria-hidden="true"></i>'
      + '<span class="w3__post" aria-hidden="true">特</span>'
      + (extra ? '<div class="w3__extra" aria-hidden="true">' + extra + '</div>' : '');

 return '<div class="'+cls.join(' ')+'">'+html.replace(/(id="|url\(#|href="#)([a-zA-Z_][\w.-]*)/g,'$1'+uid+'-$2')+'</div>'
}
