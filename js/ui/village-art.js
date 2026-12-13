/* ============ VILLAGE : DESSINS DES BÂTIMENTS (v2.8) ============
   Chaîne SVG pure (aucun DOM, testée par tests/village.test.mjs). Chaque dessin tient dans 108 × 100 (mur du bas = y 96),
   les couleurs viennent de variables CSS posées par bâtiment (css/ui/village.css : --wall, --roof, --trim, --stripe, --win).
   Niveaux (village-data.js) : 1 = le dessin de base ; 2 = des fanions de fête ; 3 = fanions, guirlande de lumières, fleurs
   au pied et petite étoile dorée. Un terrain libre est un chantier (🚧), un terrain fermé porte un cadenas. */

export const NS_INK = '#4a2c1a';

const ART = {
  jeux: '<path class="b-wall" d="M18,54H90V94Q54,99 18,94Z"/>'
    + '<path class="b-roof" d="M6,58L54,16L102,58Q93,66 84,58Q75,66 66,58Q57,66 48,58Q39,66 30,58Q21,66 12,58Q8,61 6,58Z"/>'
    + '<path class="b-stripe" d="M54,16L34,60L46,60ZM54,16L74,60L62,60Z"/>'
    + '<path class="b-trim" d="M54,16V3L68,8L54,13" stroke-linecap="round"/>',
  maison: '<rect class="b-wall" x="16" y="46" width="76" height="48" rx="5"/>'
    + '<rect class="b-trim" x="74" y="14" width="12" height="26" rx="2"/>'
    + '<path class="b-roof" d="M5,52L54,12L103,52Z" stroke-linejoin="round"/>'
    + '<rect class="b-win" x="26" y="58" width="16" height="16" rx="3"/><rect class="b-win" x="66" y="58" width="16" height="16" rx="3"/>',
  boutique: '<rect class="b-wall" x="14" y="38" width="80" height="56" rx="4"/>'
    + '<path class="b-roof" d="M8,38H100V52Q91,61 82,52Q73,61 64,52Q55,61 46,52Q37,61 28,52Q19,61 10,52Z" stroke-linejoin="round"/>'
    + '<path class="b-stripe" d="M20,38H34V54L27,58L20,54ZM48,38H62V54L55,58L48,54ZM76,38H90V54L83,58L76,54Z"/>'
    + '<rect class="b-win" x="22" y="64" width="26" height="20" rx="3"/><rect class="b-win" x="60" y="64" width="26" height="20" rx="3"/>',
  balade: '<rect class="b-wall" x="26" y="56" width="62" height="38" rx="4"/>'
    + '<path class="b-roof" d="M16,60L57,26L98,60Z" stroke-linejoin="round"/>'
    + '<rect class="b-trim" x="6" y="34" width="7" height="60" rx="2"/>'
    + '<path class="b-stripe" d="M13,38H34L41,45L34,52H13Z"/><rect class="b-win" x="42" y="68" width="18" height="16" rx="3"/>',
  ecole: '<rect class="b-wall" x="8" y="50" width="92" height="44" rx="4"/>'
    + '<rect class="b-trim" x="38" y="22" width="32" height="32" rx="3"/>'
    + '<path class="b-roof" d="M33,26L54,6L75,26Z" stroke-linejoin="round"/>'
    + '<rect class="b-win" x="16" y="62" width="14" height="14" rx="3"/><rect class="b-win" x="78" y="62" width="14" height="14" rx="3"/>'
    + '<circle class="b-win" cx="54" cy="38" r="7"/>',
  place: '<ellipse class="b-wall" cx="54" cy="88" rx="50" ry="9"/>'
    + '<rect class="b-trim" x="16" y="52" width="9" height="36" rx="3"/><rect class="b-trim" x="83" y="52" width="9" height="36" rx="3"/>'
    + '<rect class="b-trim" x="38" y="56" width="9" height="32" rx="3"/><rect class="b-trim" x="61" y="56" width="9" height="32" rx="3"/>'
    + '<path class="b-roof" d="M8,56A46,40 0 0 1 100,56Z" stroke-linejoin="round"/>',
  /* la cabane-dodo : une hutte ronde, un croissant de lune, une petite fenêtre */
  cabane: '<rect class="b-wall" x="20" y="52" width="68" height="42" rx="6"/>'
    + '<path class="b-roof" d="M8,58Q54,-8 100,58Q54,48 8,58Z" stroke-linejoin="round"/>'
    + '<path class="b-trim" d="M46,26A11,11 0 1 0 64,36A8,8 0 1 1 46,26Z"/>'
    + '<rect class="b-win" x="28" y="64" width="16" height="14" rx="3"/><path class="b-win" d="M64,94V72Q74,62 84,72V94Z"/>',
  /* le bain moussant : une baignoire sous un petit toit à rayures, des bulles */
  bain: '<rect class="b-trim" x="12" y="30" width="6" height="64" rx="2"/><rect class="b-trim" x="90" y="30" width="6" height="64" rx="2"/>'
    + '<path class="b-roof" d="M6,34H102L94,16H14Z" stroke-linejoin="round"/>'
    + '<path class="b-stripe" d="M30,34L36,16H48L44,34ZM62,34L66,16H78L84,34Z"/>'
    + '<path class="b-wall" d="M18,64H90Q90,92 68,93H40Q18,92 18,64Z"/><rect class="b-trim" x="14" y="58" width="80" height="9" rx="4.5"/>'
    + '<circle class="b-win" cx="40" cy="52" r="7"/><circle class="b-win" cx="55" cy="46" r="9"/><circle class="b-win" cx="70" cy="52" r="6"/><circle class="b-win" cx="30" cy="42" r="3.5"/>',
  /* la cantine : un auvent à rayures, un comptoir, deux gamelles */
  cantine: '<rect class="b-wall" x="14" y="40" width="80" height="54" rx="4"/>'
    + '<path class="b-roof" d="M6,42H102L94,18H14Z" stroke-linejoin="round"/>'
    + '<path class="b-stripe" d="M22,42L26,18H38L34,42ZM54,42L50,18H62L66,42ZM84,42L80,18H92L92,42Z"/>'
    + '<rect class="b-trim" x="14" y="70" width="80" height="10" rx="3"/>'
    + '<path class="b-win" d="M26,70Q26,58 38,58Q50,58 50,70Z"/><path class="b-win" d="M58,70Q58,58 70,58Q82,58 82,70Z"/>',
  /* l'aire de jeux : un portique de balançoire, un toboggan */
  aire: '<ellipse class="b-wall" cx="54" cy="90" rx="50" ry="8"/>'
    + '<path class="b-trim" d="M10,90L24,22L38,90M24,22H62" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
    + '<path d="M44,24V70M56,24V70" stroke-width="2" fill="none"/><rect class="b-roof" x="40" y="68" width="20" height="6" rx="3"/>'
    + '<path class="b-stripe" d="M66,34L100,90H84L66,52Z"/><rect class="b-trim" x="62" y="30" width="8" height="60" rx="2"/>',
  /* le parc : un arbre, un banc, une barrière */
  parc: '<ellipse class="b-wall" cx="54" cy="90" rx="50" ry="8"/>'
    + '<rect class="b-trunk" x="22" y="48" width="9" height="42" rx="3"/><circle class="b-leaf" cx="26" cy="38" r="22"/>'
    + '<rect class="b-trunk" x="76" y="56" width="8" height="34" rx="3"/><circle class="b-leaf" cx="80" cy="48" r="17"/>'
    + '<rect class="b-trim" x="38" y="72" width="30" height="7" rx="3"/><rect class="b-trim" x="40" y="79" width="4" height="10"/><rect class="b-trim" x="62" y="79" width="4" height="10"/>'
    + '<rect class="b-trim" x="38" y="62" width="30" height="5" rx="2"/>',
  /* la fontaine : une vasque, un jet */
  fontaine: '<ellipse class="b-wall" cx="54" cy="84" rx="46" ry="12"/><ellipse class="b-win" cx="54" cy="82" rx="38" ry="8"/>'
    + '<rect class="b-trim" x="48" y="46" width="12" height="38" rx="3"/><ellipse class="b-trim" cx="54" cy="48" rx="22" ry="6"/>'
    + '<path class="b-win" d="M54,40Q40,26 30,46M54,40Q68,26 78,46M54,40V18" fill="none" stroke-linecap="round"/>'
    + '<circle class="b-win" cx="54" cy="14" r="4"/><circle class="b-win" cx="34" cy="38" r="3"/><circle class="b-win" cx="74" cy="38" r="3"/>',
  /* le jardin fleuri : une bordure en bois, des fleurs de toutes les couleurs */
  jardin: '<ellipse class="b-wall" cx="54" cy="86" rx="48" ry="11"/><rect class="b-trim" x="8" y="78" width="92" height="10" rx="5"/>'
    + [[22, 60, 'b-roof'], [40, 50, 'b-stripe'], [56, 62, 'b-roof'], [72, 48, 'b-stripe'], [88, 60, 'b-roof']]
      .map(([x, y, c]) => '<path d="M' + x + ',' + (y + 6) + 'V80" stroke-width="2.4" fill="none"/>'
        + [0, 72, 144, 216, 288].map(a => '<circle class="' + c + '" cx="' + (x + Math.cos(a * Math.PI / 180) * 7).toFixed(1) + '" cy="' + (y + Math.sin(a * Math.PI / 180) * 7).toFixed(1) + '" r="5"/>').join('')
        + '<circle class="b-win" cx="' + x + '" cy="' + y + '" r="4"/>').join('')
};

/* terrains : un chantier à bâtir (🚧) ou une parcelle fermée (cadenas) */
const PLOT = {
  open: '<ellipse class="b-dirt" cx="54" cy="84" rx="48" ry="12"/>'
    + '<path class="b-stripe" d="M12,60H96V72H12Z"/><path class="b-roof" d="M12,60H30L18,72H12ZM42,60H60L48,72H30ZM72,60H90L78,72H60ZM96,66V72H90Z"/>'
    + '<rect class="b-trim" x="16" y="72" width="6" height="18" rx="2"/><rect class="b-trim" x="86" y="72" width="6" height="18" rx="2"/>'
    + '<path class="b-trim" d="M40,86L52,74L58,80L46,92Z"/>',
  locked: '<ellipse class="b-dirt" cx="54" cy="84" rx="48" ry="12"/>'
    + '<path d="M42,66V60A12,12 0 0 1 66,60V66" fill="none" stroke-width="4.5"/>'
    + '<rect class="b-trim" x="36" y="64" width="36" height="26" rx="6"/><circle class="b-roof" cx="54" cy="74" r="4"/><rect class="b-roof" x="52.5" y="75" width="3" height="8" rx="1.5"/>'
};

/* le dessin de niveau 2 et 3 (par-dessus le bâtiment) */
function dressing(level) {
  if (level < 2) return '';
  const flags = (y, n, cls) => {
    let s = '<path d="M6,' + y + 'Q54,' + (y + 14) + ' 102,' + y + '" fill="none" stroke-width="1.8"/>';
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = 6 + 96 * t, yy = y + 14 * 2 * t * (1 - t) * 1.0 + 0.5;
      s += '<path class="' + (i % 2 ? 'b-roof' : cls) + '" d="M' + (x - 5).toFixed(1) + ',' + yy.toFixed(1) + 'L' + (x + 5).toFixed(1) + ',' + yy.toFixed(1) + 'L' + x.toFixed(1) + ',' + (yy + 10).toFixed(1) + 'Z"/>';
    }
    return s;
  };
  let s = '<g class="b-dress" stroke-width="1.6">' + flags(44, 7, 'b-trim') + '</g>';
  if (level >= 3) {
    s += '<g class="b-dress b-lights" stroke-width="1.4"><path d="M6,60Q54,72 102,60" fill="none"/>'
      + [0, 1, 2, 3, 4, 5].map(i => { const t = (i + 0.5) / 6; return '<circle class="b-bulb" cx="' + (6 + 96 * t).toFixed(1) + '" cy="' + (60 + 12 * 2 * t * (1 - t)).toFixed(1) + '" r="2.8"/>'; }).join('') + '</g>';
    s += '<g class="b-dress" stroke-width="1.4">' + [8, 100].map(x => '<path d="M' + x + ',96V86" fill="none" stroke-width="2"/><circle class="b-stripe" cx="' + x + '" cy="83" r="5"/><circle class="b-win" cx="' + x + '" cy="83" r="2"/>').join('')
      + '<path class="b-star" d="M54,0L56.4,5.4L62,6L57.8,9.8L59,15.4L54,12.4L49,15.4L50.2,9.8L46,6L51.6,5.4Z"/></g>';
  }
  return s;
}

/* id : bâtiment (fixe ou à construire) ; 'open' | 'locked' pour un terrain */
export function buildingSVG(id, level = 1) {
  const art = ART[id] || PLOT[id] || '';
  return '<svg class="vl-art" viewBox="0 0 108 100" focusable="false" aria-hidden="true">'
    + '<ellipse class="b-shadow" cx="54" cy="96" rx="52" ry="6"/><g class="b-g" stroke="' + NS_INK + '" stroke-width="2.4" stroke-linejoin="round">' + art
    + (ART[id] ? dressing(level) : '') + '</g></svg>';
}
export const ART_IDS = Object.freeze(Object.keys(ART));
export const PLOT_ART = Object.freeze(Object.keys(PLOT));
