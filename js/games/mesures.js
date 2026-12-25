/* ============ LA GRANGE AUX MESURES — ma.mesures (CP → CM2) (v2.19, CDC v2 §4.1) ============
   L'établi d'une grange claire, avec un seul instrument à la fois : la règle, la balance à deux plateaux, le cadran, le verre gradué,
   le plan d'un enclos. L'enfant tire un ruban, verse de l'eau, pose des masses, tire le coin d'un enclos ; la réponse au pavé
   s'écrit sur l'ardoise de l'établi. La balance est calée tant qu'on n'a pas validé (elle donnerait la réponse) ; après une
   erreur elle reste libre, et l'ardoise dit la mesure du ruban, de l'eau ou de l'enclos : on corrige en regardant.
   Les dessins gradués sont des fonctions pures (données → SVG), relues par tests/mesures.test.mjs.
   Contenu : js/content/maths/mesures.js ; déroulé : js/games/exercice.js. */

import { h, clear, fmtNum } from '../core/util.js';
import { mountSVG } from '../ui/mount-svg.js';
import { dit, ecrit, minimale } from '../content/maths/mesures.js';
import { defineGame, sansElan } from './exercice.js';

const TRAIT = '#4a2c1a', NB = '\u00A0';
const n2 = x => String(+x.toFixed(2));
/* tout se pose sur l'établi : le dessin est calé en bas de sa place */
const svg = (box, corps, cls = '') => `<svg viewBox="${box}" preserveAspectRatio="xMidYMax meet" class="${cls}" fill="none" stroke="${TRAIT}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true">${corps}</svg>`;
const mot = (x, y, t, taille, plus = '') => `<text x="${n2(x)}" y="${n2(y)}"${plus} dy=".35em" font-size="${taille}">${t}</text>`;
const COUL = { rouge: '#ff6b6b', bleu: '#5aa9ff', jaune: '#ffc93c', vert: '#6ccb6a' };

/* ================= DESSINS ================= */
/* couché de 0 à w, exactement ; axe à y = 0 */
export const OBJETS = {
  ruban: w => `<path d="M0,-10H${w}V10H0Z" fill="#ff7d96"/><path d="M5,0H${w - 5}" stroke="#ffd9e1" stroke-width="3" stroke-dasharray="6 7"/>`,
  crayon: w => `<path d="M14,-9H${w}V9H14L0,0Z" fill="#ffd166"/><path d="M14,-9L0,0L14,9Z" fill="#ffe9c9"/><path d="M5,-3L0,0L5,3Z" fill="${TRAIT}"/><path d="M${w - 9},-9H${w}V9H${w - 9}Z" fill="#ff8fab"/><path d="M19,-3H${w - 14}" stroke="#fff" opacity=".75"/>`,
  carotte: w => `<path d="M13,-1C10,-12 3,-13 0,-9C4,-7 5,-4 13,-1C5,-2 1,1 0,5C4,9 10,6 13,1Z" fill="#7ccf6b"/><path d="M13,-9C${n2(w * 0.5)},-12 ${w - 8},-4 ${w},0C${w - 8},4 ${n2(w * 0.5)},12 13,9C10,5 10,-5 13,-9Z" fill="#ff9d3c"/><path d="M${n2(w * 0.32)},-9q3,4 1,8M${n2(w * 0.52)},7q3,-3 1,-7" stroke-width="2" opacity=".6"/>`,
  plume: w => `<path d="M10,0C18,-13 ${w - 18},-14 ${w},0C${w - 18},12 18,11 10,0Z" fill="#cfe4ff"/><path d="M0,0H${w - 9}M${n2(w * 0.35)},0l7,-8M${n2(w * 0.35)},0l7,7M${n2(w * 0.6)},0l7,-8M${n2(w * 0.6)},0l7,7" stroke-width="2"/>`,
  clou: w => `<path d="M0,-10H5V10H0Z" fill="#9aa7b8"/><path d="M5,-4H${w - 11}L${w},0L${w - 11},4H5Z" fill="#cfd9e6"/>`
};
/* dans un cadre de 100 sur 80, posé à y = 76 */
export const DESSINS = {
  crayon: `<g transform="translate(8 66) rotate(-34)">${OBJETS.crayon(98)}</g>`,
  carotte: `<g transform="translate(8 64) rotate(-32)">${OBJETS.carotte(96)}</g>`,
  gomme: '<path d="M14,54L36,30H88L66,54Z" fill="#ffb3c6"/><path d="M14,54H66V74H14Z" fill="#ff8fab"/><path d="M66,54L88,30V50L66,74Z" fill="#e8708c"/><path d="M34,54H50V74H34Z" fill="#fffdf6"/><path d="M34,54L56,30H72L50,54Z" fill="#fffdf6"/>',
  cahier: '<path d="M24,6H80V76H24Z" fill="#6fb7ff"/><path d="M24,6H35V76H24Z" fill="#3f8fe0"/><path d="M44,18H72V36H44Z" fill="#fffdf6"/><path d="M50,25H66M50,30H61" stroke-width="2"/>',
  lit: '<path d="M8,22V76M92,42V76" stroke-width="6"/><path d="M8,48H92V64H8Z" fill="#fffdf6"/><path d="M36,44H92V64H36Z" fill="#7cc7ff"/><path d="M12,36H28C35,36 35,48 28,48H12Z" fill="#fff"/>',
  porte: '<path d="M26,4H74V76H26Z" fill="#c98d4b"/><path d="M34,12H66V34H34ZM34,44H66V68H34Z" fill="#dfab6b"/><circle cx="67" cy="39" r="2.8" fill="#ffd166"/>',
  arbre: '<path d="M44,76V50H56V76Z" fill="#a9713f"/><path d="M50,4C64,0 76,10 73,21C86,24 87,42 74,47C68,58 55,57 50,52C45,57 32,58 26,47C13,42 14,24 27,21C24,10 36,0 50,4Z" fill="#7ccf6b"/><path d="M36,18C38,13 43,11 47,12" stroke="#fff" opacity=".7"/>',
  camion: '<path d="M3,18H60V62H3Z" fill="#ff8a5c"/><path d="M60,32H78L95,47V62H60Z" fill="#ffd166"/><path d="M66,38H76L85,47H66Z" fill="#dff3ff"/><circle cx="20" cy="65" r="10" fill="#6b5a52"/><circle cx="20" cy="65" r="3.5" fill="#fff"/><circle cx="78" cy="65" r="10" fill="#6b5a52"/><circle cx="78" cy="65" r="3.5" fill="#fff"/>',
  route: '<path d="M2,76L40,30H60L98,76Z" fill="#9aa7b8"/><path d="M50,36V41M50,48V56M50,64V74" stroke="#fff" stroke-width="4"/><path d="M8,30V17L18,8L28,17V30Z" fill="#ffd6a5"/><path d="M72,30V17L82,8L92,17V30Z" fill="#ffb3c6"/><path d="M15,30V22H21V30M79,30V22H85V30" fill="#fffdf6"/><path d="M2,30H98"/>',
  tour: '<path d="M50,2L46,34L28,76H41C43,62 57,62 59,76H72L54,34Z" fill="#d2a679"/><path d="M42,44H58M36,58H64" stroke-width="3.4"/>',
  oeuf: '<path d="M50,10C67,10 78,36 78,50C78,67 65,76 50,76C35,76 22,67 22,50C22,36 33,10 50,10Z" fill="#fff0d6"/><path d="M34,42C36,33 39,27 43,23" stroke="#fff" stroke-width="4.5"/>',
  pomme: '<path d="M50,27C60,16 86,20 84,48C82,68 65,80 50,74C35,80 18,68 16,48C14,20 40,16 50,27Z" fill="#ff6b6b"/><path d="M50,27C49,18 52,11 57,7"/><path d="M54,17C62,6 75,7 78,10C75,21 63,23 54,17Z" fill="#7ccf6b"/><path d="M26,46C26,38 30,33 35,31" stroke="#fff" stroke-width="4" opacity=".8"/>',
  fourmi: '<path d="M34,50L22,74M44,52L40,75M54,52L58,75M60,50L74,74M74,32L80,16M78,34L92,22"/><ellipse cx="25" cy="44" rx="20" ry="14" fill="#a05a3c"/><ellipse cx="52" cy="46" rx="11" ry="9" fill="#b96a48"/><circle cx="74" cy="42" r="13" fill="#a05a3c"/><circle cx="79" cy="39" r="2.6" fill="#fff" stroke-width="1.6"/>',
  montagne: '<path d="M2,76L32,26L46,44L64,10L98,76Z" fill="#a9b7c9"/><path d="M64,10L78,37L70,33L64,42L57,34L51,35Z" fill="#fff"/><path d="M32,26L41,38L35,37L30,42L24,39Z" fill="#fff"/>',
  verre: '<path d="M28,8H72L66,76H34Z" fill="#f1faff"/><path d="M30,28H70L66,76H34Z" fill="#8fd3ff"/><path d="M38,38L40,62" stroke="#fff" stroke-width="4" opacity=".8"/>',
  lait: '<path d="M28,30H70V76H28Z" fill="#fffdf6"/><path d="M28,30L37,14H61L70,30Z" fill="#7cc7ff"/><path d="M37,6H61V14H37Z" fill="#5aa9ff"/><path d="M28,44H70V62H28Z" fill="#7cc7ff"/><path d="M42,53H56" stroke="#fff" stroke-width="4"/>',
  seau: '<path d="M22,28C24,-2 76,-2 78,28"/><path d="M18,28H82L72,76H28Z" fill="#ffc93c"/><path d="M21,40H79" stroke-width="4" stroke="#e39b16"/><path d="M34,50L37,68" stroke="#fff" stroke-width="4" opacity=".7"/>',
  baignoire: '<path d="M26,68L22,76M74,68L78,76" stroke-width="5"/><path d="M14,38V20C14,10 28,10 28,19"/><circle cx="46" cy="33" r="7" fill="#e6f6ff"/><circle cx="59" cy="31" r="9" fill="#e6f6ff"/><circle cx="72" cy="34" r="6" fill="#e6f6ff"/><path d="M4,38H96C96,60 85,69 72,69H28C15,69 4,60 4,38Z" fill="#fffdf6"/>',
  cuillere: '<path d="M36,56L90,22" stroke-width="10"/><path d="M36,56L90,22" stroke="#cfd9e6" stroke-width="5.5"/><ellipse cx="26" cy="61" rx="19" ry="13" transform="rotate(-24 26 61)" fill="#cfd9e6"/><ellipse cx="25" cy="61" rx="12" ry="7" transform="rotate(-24 25 61)" fill="#eef3f8" stroke-width="1.6"/>',
  timbre: '<path d="M22,6H78V76H22Z" fill="#fffdf6" stroke-dasharray="5 4"/><path d="M30,14H70V68H30Z" fill="#bfe7ff"/><circle cx="58" cy="27" r="6" fill="#ffd166" stroke-width="2"/><path d="M30,52C40,38 52,58 70,44V68H30Z" fill="#7ccf6b"/>',
  foot: '<path d="M20,18H80L98,76H2Z" fill="#7ccf6b"/><path d="M50,20V74M26,34H36L33,56H18M74,34H64L67,56H82" stroke="#fff"/><ellipse cx="50" cy="45" rx="11" ry="8" stroke="#fff"/>',
  sac: '<path d="M35,20C30,12 38,4 50,8C62,4 70,12 65,20C86,34 92,60 80,76H20C8,60 14,34 35,20Z" fill="#e2bd8b"/><path d="M34,21H66" stroke="#b97b3c" stroke-width="5"/>',
  citrouille: '<path d="M50,24C60,12 88,18 91,46C92,68 72,78 50,75C28,78 8,68 9,46C12,18 40,12 50,24Z" fill="#ff9d3c"/><path d="M50,24C37,34 37,64 50,75M50,24C63,34 63,64 50,75M28,21C15,36 17,62 29,73M72,21C85,36 83,62 71,73" stroke-width="2" opacity=".5"/><path d="M50,24C48,16 50,9 57,6" stroke="#5f8f3a" stroke-width="6"/>',
  fromage: '<path d="M6,46L60,18L94,46V76H6Z" fill="#ffe08a"/><path d="M6,46H94"/><circle cx="22" cy="58" r="4.5" fill="#f2c14e" stroke-width="2"/><circle cx="82" cy="66" r="5" fill="#f2c14e" stroke-width="2"/><circle cx="60" cy="35" r="4" fill="#f2c14e" stroke-width="2"/>',
  miel: '<path d="M22,26H78V66C78,73 73,76 66,76H34C27,76 22,73 22,66Z" fill="#ffb52e"/><path d="M19,12H81V26H19Z" fill="#fff0d6"/><path d="M31,36V56" stroke="#fff" stroke-width="4" opacity=".7"/>',
  ruban: '<path d="M46,74H96V60" stroke="#e8607b" stroke-width="5"/><circle cx="46" cy="42" r="34" fill="#ff7d96"/><circle cx="46" cy="42" r="23" fill="#ffb3c6"/><circle cx="46" cy="42" r="12" fill="#fffdf6"/>',
  chemin: '<path d="M44,10V77" stroke="#8d5a2b" stroke-width="8"/><path d="M8,16H74L94,34L74,52H8Z" fill="#f0c98e"/><path d="M22,34H72M62,26L72,34L62,42" stroke-width="3.4"/>',
  bidon: '<path d="M22,34C10,34 10,52 20,52M78,34C90,34 90,52 80,52"/><path d="M34,20H66V29C78,34 82,42 82,50V76H18V50C18,42 22,34 34,29Z" fill="#cfd9e6"/><path d="M28,8H72V20H28Z" fill="#a9b7c9"/><path d="M29,48V66" stroke="#fff" stroke-width="4" opacity=".8"/>'
};
const image = id => (id[0] === '@' ? mountSVG(id.slice(1), [], 150, '', { shadow: false }) : svg('0 0 100 80', DESSINS[id]));
/* un objet et son étiquette, posés à (x, y) ; le texte reste lisible quelle que soit l'échelle de l'objet */
function objetPose(id, x, y, e, texte) {
  const l = texte ? texte.length * 8.4 + 14 : 0;
  return `<g transform="translate(${n2(x - 50 * e)} ${n2(y - 77 * e)}) scale(${e})">${DESSINS[id]}</g>` + (texte ? `<rect x="${n2(x - l / 2)}" y="${n2(y - 36 * e)}" width="${n2(l)}" height="25" rx="7" fill="#fffdf6"/>${mot(x, y - 36 * e + 12.5, texte, 16)}` : '');
}
/* bouton à tirer : ↔ ou ↕ */
const poignee = (x, y, vertical) => `<g class="me-poignee" transform="translate(${n2(x)} ${n2(y)})${vertical ? ' rotate(90)' : ''}"><circle r="14" fill="#ff8a5c"/><path d="M-4,-4.5l-4.5,4.5l4.5,4.5M4,-4.5l4.5,4.5l-4.5,4.5" stroke="#fff" stroke-width="3"/></g>`;

/* ---------- la règle : { de, max, unite, objet? } en millimètres, l'objet va de de à bout ; tire : son bout se tire ---------- */
const LARGE = 340, BORD = 16;
export function regle(d, bout, tire = false) {
  const mm = d.unite === 'mm', x = v => BORD + v * (LARGE - 2 * BORD) / d.max, y = tire ? 64 : 46, yo = y - 21;
  let traits = '', nombres = '';
  for (let v = 0; v <= d.max; v += mm ? 1 : 10) traits += `M${n2(x(v))},${y}v${v % 10 ? (v % 5 ? 8 : 12) : 16}`;
  for (let v = 0; v <= d.max; v += 10) nombres += mot(x(v), y + 28, v / 10, mm ? 18 : 16);
  const guide = v => `<path class="me-guide" d="M${n2(x(v))},${yo}V${y + 2}" stroke-width="2" stroke-dasharray="3 4"/>`;
  return svg(`0 0 ${LARGE} ${y + 44}`, `<rect x="2" y="${y}" width="${LARGE - 4}" height="42" rx="7" fill="#ffe08a"/><path class="me-traits" d="${traits}" stroke-width="${mm ? 1.5 : 2.2}"/>${nombres}${mot(x(5), y + (mm ? 30 : 8.5), 'cm', mm ? 13 : 11)}`
    + `<g transform="translate(${n2(x(d.de))} ${yo})">${OBJETS[d.objet || 'ruban'](+n2(x(bout) - x(d.de)))}</g>${guide(d.de)}${guide(bout)}`
    + (tire ? `<path d="M${n2(x(bout))},14V${yo}" stroke-width="3"/>${poignee(x(bout), 15)}` : ''));
}
regle.valeur = (d, p) => (p.x - BORD) * d.max / (LARGE - 2 * BORD);

/* ---------- le tapis à carreaux : un modèle, et le ruban à tirer aussi long ; aide : leurs carreaux numérotés ---------- */
const PAS = 26, GAUCHE = 14;
export function tapis(d, n, { aide = false, tire = false } = {}) {
  const x = v => GAUCHE + v * PAS, H = 5 * PAS, y = r => 6 + (r + 0.5) * PAS, { de, n: N } = d.modele;
  const compte = (de, n, r) => Array.from({ length: n }, (_, i) => mot(x(de + i + 0.5), y(r), i + 1, 15)).join('');
  let lignes = '';
  for (let i = 0; i <= d.max; i++) lignes += `M${x(i)},6V${6 + H}`;
  for (let i = 0; i <= 5; i++) lignes += `M${GAUCHE},${6 + i * PAS}H${x(d.max)}`;
  return svg(`0 0 ${LARGE} ${H + 12}`, `<rect x="${GAUCHE}" y="6" width="${d.max * PAS}" height="${H}" fill="#fffdf6"/><path d="${lignes}" stroke="#d9c3a5" stroke-width="1.5"/><rect x="${GAUCHE}" y="6" width="${d.max * PAS}" height="${H}" rx="3"/>`
    + `<g transform="translate(${x(de)} ${y(1)})">${OBJETS[d.objet](N * PAS)}</g><g transform="translate(${GAUCHE} ${y(4)})">${OBJETS.ruban(n * PAS)}</g>`
    + (aide ? compte(de, N, 0) + compte(0, n, 3) : '') + (tire ? `<path d="M${x(n)},${n2(y(2.2))}V${y(4)}" stroke-width="3"/>${poignee(x(n), y(2.1))}` : ''));
}
tapis.valeur = (d, p) => (p.x - GAUCHE) / PAS;

/* ---------- le cadran d'une balance de cuisine : un trait tous les pas, un nombre tous les grand ---------- */
export function cadran(d) {
  const X = 120, Y = 172, a = v => Math.PI * (1 - v / d.max), p = (v, r) => n2(X + r * Math.cos(a(v))) + ',' + n2(Y - r * Math.sin(a(v))), T = Math.round(d.max / d.pas), g = Math.round(d.grand / d.pas);
  let traits = '', nombres = '';
  for (let i = 0; i <= T; i++) {
    const v = i * d.pas, gros = i % g === 0, moyen = g === 10 && i % 5 === 0;
    traits += `<path class="me-trait" d="M${p(v, 98)}L${p(v, gros ? 80 : moyen ? 85 : 89)}" stroke-width="${gros ? 3.2 : 1.8}"/>`;
    if (gros) { const n = fmtNum(v / d.div), c = Math.cos(a(v)), s = Math.sin(a(v)), R = 76 - Math.abs(c) * n.length * 4.9 - s * 8.5; nombres += mot(X + R * c, Y - R * s, n, 18, ' class="me-nb"'); }
  }
  return svg('0 0 240 208', `${objetPose(d.objet, X, 54, 0.66)}<path d="M62,54H178L170,64H70Z" fill="#cfd9e6"/><path d="M108,64H132V76H108Z" fill="#a9b7c9"/><path d="M6,206V172C6,110 56,70 120,70C184,70 234,110 234,172V206Z" fill="#ff8a5c"/>`
    + `<path d="M16,180V172A104,104 0 0 1 224,172V180Z" fill="#fffdf6"/>${traits}${mot(X, 194, d.gradue, 18)}<path class="me-aiguille" d="M${X},${Y}L${p(d.valeur, 91)}" stroke="#d7263d" stroke-width="4"/><circle cx="${X}" cy="${Y}" r="7" fill="#d7263d"/>${nombres}`);
}

/* ---------- le verre gradué, rempli jusqu'à niveau ; tire : le niveau se tire ---------- */
const FOND = 188, HAUTEUR = 150;
export function verre(d, niveau, tire = false) {
  const y = v => FOND - v * HAUTEUR / d.max, T = Math.round(d.max / d.pas), g = Math.round(d.grand / d.pas), Y = y(niveau);
  let traits = '', nombres = '';
  for (let i = 0; i <= T; i++) {
    const v = i * d.pas, gros = i % g === 0;
    traits += `<path class="me-trait" d="M44,${n2(y(v))}H${gros ? 72 : 60}" stroke-width="${gros ? 3 : 1.8}"/>`;
    if (gros && i) nombres += mot(96, y(v), fmtNum(v / d.div), 19, ` data-y="${n2(y(v))}" class="me-nb"`);
  }
  if (nombres.split('data-y').length < 3) nombres += mot(96, y(0) - 1, 0, 19, ` data-y="${n2(y(0))}" class="me-nb"`);
  return svg('0 0 190 202', `<path d="M42,60H26C8,60 8,140 26,140H42" stroke-width="8"/><path d="M42,60H26C8,60 8,140 26,140H42" stroke="#dff1fb" stroke-width="3.5"/><path d="M42,18H140C146,18 150,14 152,10V186C152,194 146,198 138,198H56C48,198 42,194 42,186Z" fill="#f4fbff"/>`
    + `<path d="M43.5,${n2(Y)}H150.5V186C150.5,192 145,196.5 138,196.5H56C49,196.5 43.5,192 43.5,186Z" fill="#a5dcff" stroke="none"/><path class="me-niveau" d="M43,${n2(Y)}H${tire ? 172 : 151}" stroke="#2f86c9" stroke-width="3.4"/>${traits}${nombres}${mot(133, 29, d.gradue, 17)}` + (tire ? poignee(172, Y, true) : ''));
}
verre.valeur = (d, p) => (FOND - p.y) * d.max / HAUTEUR;

/* ---------- la loupe de l'indice : le cadre [x, y, l, h] qui va d'un nombre à l'autre, autour de ce qu'il faut lire ---------- */
export function loupe(d) {
  const g = d.grand || 10, v = d.valeur ?? d.a, bas = Math.min(d.max - g, Math.floor(v / g + 1e-9) * g);
  if (d.forme === 'verre') { const y = u => FOND - u * HAUTEUR / d.max; return [34, y(bas + g) - 14, 122, y(bas) - y(bas + g) + 28]; }
  if (d.forme === 'regle') { const x = u => BORD + u * (LARGE - 2 * BORD) / d.max; return [x(bas) - 16, 10, x(bas + g) - x(bas) + 32, 82]; }
  const xs = [], ys = [];
  for (let i = 0; i <= 8; i++) for (const r of [48, 101]) { const a = Math.PI * (1 - (bas + g * i / 8) / d.max); xs.push(120 + r * Math.cos(a)); ys.push(172 - r * Math.sin(a)); }
  const x = Math.min(...xs) - 9, y = Math.min(...ys) - 5;
  return [x, y, Math.max(...xs) + 9 - x, Math.max(...ys) + 9 - y];
}

/* ---------- la balance à deux plateaux ; penche : 'gauche' (ce plateau descend), 'droite' ou '' ; cale : elle est tenue ---------- */
export function balance(penche, { gauche = '', droite = '', cale = false, duo = false } = {}) {
  const [cg, lg, cd, ld] = duo ? [84, 138, 256, 138] : [64, 116, 236, 194], p = (cg + cd) / 2;
  const plateau = (c, l, cls, charge) => `<g class="me-plateau ${cls}"><path d="M${c},126V150" stroke-width="7"/><g class="me-charge">${charge}</g><path d="M${c - l / 2},116H${c + l / 2}C${c + l / 2 - 8},130 ${c - l / 2 + 8},130 ${c - l / 2},116Z" fill="#f2c14e"/></g>`;
  const bloc = c => `<path d="M${c - 10},155H${c + 10}V204H${c - 10}Z" fill="#dfab6b"/><path d="M${c - 4},164V194" stroke-width="1.8" opacity=".5"/>`;
  return svg('0 0 340 206', `<g class="me-cales">${cale ? bloc(cg) + bloc(cd) : ''}</g><path d="M${p - 9},204L${p - 6},150H${p + 6}L${p + 9},204Z" fill="#c98d4b"/><path d="M${p - 46},204C${p - 44},192 ${p + 44},192 ${p + 46},204Z" fill="#a9713f"/>`
    + plateau(cg, lg, 'est-gauche', gauche) + plateau(cd, ld, 'est-droite', droite) + `<g class="me-fleau" style="transform-origin:${p}px 150px"><path d="M${cg - 6},146H${cd + 6}V155H${cg - 6}Z" fill="#e39b16"/></g><circle cx="${p}" cy="150" r="7" fill="#fffdf6"/>`, `me-balance${penche ? ' is-' + penche : ''}`);
}
/* une masse marquée, dans une case de 44 sur 44 : laiton pour les grammes, fonte pour les kilogrammes */
const CORPS = { 5000: 30, 2000: 27, 1000: 24, 500: 29, 200: 26, 100: 23, 50: 21, 20: 20, 10: 19 };
const nomMasse = g => (g >= 1000 ? [g / 1000, 'kg'] : [g, 'g']);
const poids = g => { const y = 43 - CORPS[g]; return `<circle cx="22" cy="${y - 4}" r="5" fill="${g < 1000 ? '#f2c14e' : '#a9b7c9'}"/><rect x="2" y="${y}" width="40" height="${CORPS[g]}" rx="5" fill="${g < 1000 ? '#f8d36b' : '#cfd9e6'}"/>${mot(22, y + CORPS[g] / 2, ecrit(nomMasse(g)), 13.5)}`; };
/* rangées de quatre sur le plateau de droite, les plus lourdes en bas ; touche : on peut les reprendre */
const PLEIN = 8;
const pile = (m, touche) => m.map((g, i) => { const r = Math.floor(i / 4), n = Math.min(4, m.length - 4 * r), x = 236 + (i % 4 - n / 2) * 46 + 1;
  return `<g transform="translate(${n2(x)} ${72 - r * 44})"${touche ? ` class="me-ote" data-i="${i}" role="button" tabindex="0" aria-label="Enlever ${dit(nomMasse(g))}"` : ''}><rect width="44" height="44" fill="transparent" stroke="none"/>${poids(g)}</g>`; }).join('');
/* un paquet fermé : sa taille ne dit rien de sa masse */
const paquet = ({ nom, c, t }, x) => { const l = 34 + 18 * t, H = l * 0.8; return `<g transform="translate(${n2(x - l / 2)} ${n2(115 - H)})"><rect width="${l}" height="${n2(H)}" rx="4" fill="${COUL[c]}"/><path d="M${l / 2},0V${n2(H)}" stroke="#fffdf6" stroke-width="7"/><path d="M${l / 2},0c-14,-14 -20,0 0,0c20,0 14,-14 0,0" fill="#fffdf6"/><circle cx="${l / 2}" cy="${n2(H / 2)}" r="14" fill="#fffdf6"/>${mot(l / 2, H / 2, nom, 18)}</g>`; };

/* ---------- le plan d'un enclos ou d'un potager ---------- */
const T = 30, VERT = '#a8e08f', VERT2 = '#8ed172', ORANGE = '#e8590c';
const COINS = { A: [0, 0, 1, 0, 0, 1], B: [0, 0, 1, 0, 1, 1], C: [1, 0, 1, 1, 0, 1], D: [0, 0, 1, 1, 0, 1] };      /* demi-carreau : ses trois sommets */
function carreaux(rangees, aide) {
  const bords = new Map();
  let cases = '';
  rangees.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === '0') return;
    const s = COINS[c] || [0, 0, 1, 0, 1, 1, 0, 1], pts = [];
    for (let i = 0; i < s.length; i += 2) pts.push([(x + s[i]) * T, (y + s[i + 1]) * T]);
    cases += `<path data-c="${x},${y}" d="M${pts.join('L')}Z" fill="${aide === 'demis' ? (COINS[c] ? '#ffd166' : VERT) : aide === 'rangs' && y % 2 ? VERT2 : VERT}" stroke="#5fa04a" stroke-width="1.2"/>`;
    /* un côté partagé par deux carreaux n'est pas un bord */
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], k = [p, q].map(String).sort().join('L'); if (!bords.delete(k)) bords.set(k, 1); });
  }));
  const cles = [...bords.keys()], bord = cles.map(k => 'M' + k).join('');
  return cases + `<path class="me-bord" d="${bord}" stroke="#8d5a2b" stroke-width="5"/>` + (aide === 'tour' ? [...new Set(cles.flatMap(k => k.split('L')))].map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="4.5" fill="#fffdf6" stroke-width="2"/>`).join('') : '');
}
const quadrille = (L, H, m) => { let d = ''; for (let i = 0; i <= L; i++) d += `M${i * T},${-m}V${H * T + m}`; for (let i = 0; i <= H; i++) d += `M${-m},${i * T}H${L * T + m}`; return `<rect x="${-m}" y="${-m}" width="${L * T + 2 * m}" height="${H * T + 2 * m}" rx="6" fill="#fffdf6" stroke="none"/><path d="${d}" stroke="#d9c3a5" stroke-width="1.3"/>`; };
const longueur = (n, u) => fmtNum(n) + NB + u.replace('²', '');
export function plan(d, { aide = '', trouve = '' } = {}) {
  if (d.forme === 'carreaux') { const L = d.plan[0].length, H = d.plan.length, m = 13; return svg(`${-m - 2} ${-m - 2} ${L * T + 2 * m + 4} ${H * T + 2 * m + 4}`, quadrille(L, H, m) + carreaux(d.plan, aide)); }
  const { pts, cotes, figure } = d, cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  let marques = '', noms = '';
  const place = pts.map(p => [...p, 9, 9]);      /* ce qui doit tenir dans le cadre : sommets et longueurs écrites */
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], en = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [mx, my] = en(0.5), l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l;
    const s = (mx - cx) * uy - (my - cy) * ux > 0 ? 1 : -1, nx = uy * s, ny = -ux * s, c = cotes[i];
    if (c === '?') marques += `<path d="M${p}L${q}" stroke="${ORANGE}" stroke-width="6"/>`;
    /* codage : angles droits, côtés égaux (loin du milieu, où s'écrit la longueur) */
    if (figure !== 'polygone') {
      const a = 11, dx = Math.sign(cx - p[0]), dy = Math.sign(cy - p[1]), [tx, ty] = en(i % 3 ? 0.75 : 0.25);
      marques += `<path d="M${p[0] + dx * a},${p[1]}V${p[1] + dy * a}H${p[0]}" stroke-width="1.8"/>` + (figure === 'carre' || i % 2 === 0 ? [0] : [-3, 3]).map(e => `<path d="M${n2(tx + ux * e - nx * 6)},${n2(ty + uy * e - ny * 6)}L${n2(tx + ux * e + nx * 6)},${n2(ty + uy * e + ny * 6)}" stroke-width="2.2"/>`).join('');
    }
    if (c !== null) {
      const t = c === '?' ? trouve || '?' : longueur(c, d.unite), w = t.length * 5 + 3, e = 15 + Math.abs(nx) * (w - 5);
      noms += mot(mx + nx * e, my + ny * e, t, 20, c === '?' ? ' class="me-cherche"' : '');
      place.push([mx + nx * e, my + ny * e, w + 2, 12]);
    }
  });
  const bord = (k, s) => Math[s < 0 ? 'min' : 'max'](...place.map(b => b[k] + s * b[k + 2])), x0 = bord(0, -1), y0 = bord(1, -1);
  return svg(`${n2(x0)} ${n2(y0)} ${n2(bord(0, 1) - x0)} ${n2(bord(1, 1) - y0)}`, `<path d="M${pts.join('L')}Z" fill="${VERT}" stroke="#8d5a2b" stroke-width="5"/>${marques}${noms}` + (d.connu ? mot(cx, cy, d.connu, 20, ' class="me-connu"') : ''));
}
/* la grille où l'on tire un rectangle de l sur h */
export function grille(d, l, h, tire = false) {
  return svg(`-4 -4 ${d.L * T + 22} ${d.H * T + 22}`, quadrille(d.L, d.H, 0) + `<rect width="${d.L * T}" height="${d.H * T}"/>` + carreaux(Array(h).fill('1'.repeat(l)), '') + (tire ? `<g transform="translate(${l * T} ${h * T})"><circle r="14" fill="#ff8a5c"/><path d="M-5,-1V-5H-1M5,1V5H1M-5,-5L5,5" stroke="#fff" stroke-width="3"/></g>` : ''));
}

/* la grange : une fenêtre, une lanterne ; une botte de paille sous l'établi */
const FENETRE = svg('0 0 100 92', '<path d="M8,8H92V80H8Z" fill="#bfe7ff"/><circle cx="70" cy="28" r="10" fill="#ffd166" stroke-width="2"/><path d="M8,64C28,46 46,60 60,56C74,50 84,54 92,60V80H8Z" fill="#8ed172" stroke-width="2"/><path d="M50,8V80M8,42H92" stroke-width="8"/><path d="M50,8V80M8,42H92" stroke="#dfab6b" stroke-width="3.6"/><path d="M8,8H92V80H8Z"/><path d="M2,80H98V89H2Z" fill="#c98d4b"/>');
const LANTERNE = svg('0 0 50 96', '<path d="M25,0V28" stroke="#8d5a2b" stroke-width="3"/><path d="M13,44C13,22 37,22 37,44"/><path d="M12,48H38L42,82H8Z" fill="#fff0b3"/><path d="M25,60C32,68 30,77 25,78C20,77 18,68 25,60Z" fill="#ff9d3c" stroke-width="2"/><path d="M10,40H40V49H10ZM6,82H44V92H6Z" fill="#7a8aa0"/>');
const PAILLE = svg('0 0 110 60', '<path d="M5,14C5,7 9,4 15,4H95C101,4 105,7 105,14V56H5Z" fill="#ffd65c"/><path d="M34,4V56M76,4V56" stroke="#b9772f" stroke-width="4"/><path d="M12,18H26M14,32H27M11,45H24M42,14H58M46,27H68M42,41H60M84,18H98M82,32H96M86,46H99M60,50H70" stroke="#d99a2b" stroke-width="2.2"/><path d="M5,56L-3,59M105,56L113,59M20,4L16,-3M62,4L67,-3"/>');

/* « 1 gros = k petit » : deux barres de la même longueur ; pour les aires, un carré de 10 rangées de 10 */
const relation = ({ gros, petit, k }) => (/²/.test(gros)
  ? h('div', { class: 'me-relation is-aire', 'aria-hidden': 'true' }, k === 100 ? h('i') : null, h('b', null, `${ecrit([1, gros])}${NB}=${NB}${ecrit([k, petit])}`))
  : h('div', { class: 'me-relation', 'aria-hidden': 'true' }, h('b', null, ecrit([1, gros])), h('b', null, ecrit([k, petit]))));

/* ================= POUR LES LECTEURS D'ÉCRAN : ce que l'on voit, sans la réponse ================= */
const accorde = (n, s) => `${n}${NB}${s}${n > 1 ? (s === 'carreau' ? 'x' : 's') : ''}`;
function situe(v, { pas, grand, div = 1 }) {
  const bas = Math.floor(v / grand + 1e-9) * grand, n = Math.round((v - bas) / pas);
  return n ? `${accorde(n, 'trait')} après ${fmtNum(bas / div)}` : `juste sur ${fmtNum(v / div)}`;
}
const echelle = d => `, de 0 à ${dit([d.max / d.div, d.gradue])}, ${Math.round(d.grand / d.pas)} traits d’un nombre au suivant`;
const series = r => [...r.matchAll(/1+/g)].map(m => (m[0].length > 1 ? `carreaux ${m.index + 1} à ${m.index + m[0].length}` : `carreau ${m.index + 1}`)).join(', ');
const NOM = { crayon: 'Le crayon', carotte: 'La carotte', plume: 'La plume', clou: 'Le clou' };
function decrit(it) {
  const d = it.data;
  switch (d.forme) {
    case 'regle': { const g = d.unite === 'mm' ? { pas: 1, grand: 10, div: 10 } : { pas: 10, grand: 50, div: 10 }; return `Une règle en centimètres. ${NOM[d.objet]} commence ${d.de ? situe(d.de, g) : 'à 0'} et finit ${situe(d.a, g)}.`; }
    case 'cadran': return `Une balance à cadran${echelle(d)}. L’aiguille est ${situe(d.valeur, d)}.`;
    case 'verre': return `Un verre gradué${echelle(d)}. L’eau est ${situe(d.valeur, d)}.`;
    case 'masses': return `Une balance droite. Sur l’autre plateau : ${d.masses.map(m => dit(nomMasse(m))).join(', ')}.`;
    case 'paquets': return d.penche ? `Une balance. Le plateau du paquet ${d[d.penche].nom} est plus bas que l’autre.` : 'Une balance. Les deux plateaux sont à la même hauteur.';
    case 'carreaux': return `Une figure sur un quadrillage. ${d.plan.map((r, i) => `Rangée ${i + 1} : ${series(r) || 'rien'}${/[A-D]/.test(r) ? ', ' + accorde([...r].filter(c => /[A-D]/.test(c)).length, 'moitié') : ''}`).join('. ')}.`;
    default: return `${{ polygone: `Une figure à ${d.pts.length} côtés`, rectangle: 'Un rectangle', carre: 'Un carré' }[d.figure]}. Longueurs écrites : ${d.cotes.filter(c => c && c !== '?').map(c => longueur(c, d.unite)).join(', ') || 'aucune'}.${d.connu ? ' ' + d.connu + '.' : ''}`;
  }
}

/* ================= SCÈNE ================= */
const scene = api => {
  const { ctx, F } = api;
  const haut = h('div', { class: 'me-haut' }), ardoise = h('div', { class: 'me-rep' });
  const pet = h('div', { class: 'me-pet', html: ctx.petSVG(104, '') });
  const el = h('div', { class: 'ex-scene me' }, h('div', { class: 'me-mur', 'aria-hidden': 'true', html: `<i class="me-poutre"></i><i class="me-fenetre">${FENETRE}</i><i class="me-lanterne">${LANTERNE}</i>` }), haut,
    h('div', { class: 'me-bas' }, h('div', { class: 'me-etabli', 'aria-hidden': 'true', html: `<i class="me-paille">${PAILLE}</i>` }), pet, ardoise));
  pet.setAttribute('aria-hidden', 'true');
  const trou = r => h('b', { class: ['me-trou', r && 'is-right'] }, r || '?');
  /* la mesure de ce que l'on règle : après une erreur, puis à la fin */
  const note = (fini, ...x) => { const vide = !ardoise.firstChild; clear(ardoise); if (vu || fini) { ardoise.append(h('span', { class: ['me-note', fini && 'is-right'] }, x)); if (vide && !api.reduced()) ctx.motion.pop(ardoise, { scale: 1.1, dur: 320 }); } };
  const dessin = (html, nom, cls) => h('div', { class: ['me-dessin', cls], ...(nom ? { role: 'img', 'aria-label': nom } : { 'aria-hidden': 'true' }), html });

  /* ce que l'enfant règle : pos (ruban, eau, ou [l, h] pour l'enclos), masses posées ; vu : une erreur a déjà été faite */
  let it = null, pos = 0, bouge = false, masses = [], vu = false, tire = false;
  const instrument = () => (it.data.forme === 'verre' ? verre : it.data.forme === 'copie' ? tapis : regle);
  const bornes = () => { const d = it.data; return d.forme === 'verre' ? [0, d.max, d.pas] : d.forme === 'copie' ? [1, d.max, 1] : [d.de + d.pas, d.max, d.pas]; };
  const mesure = () => (it.data.forme === 'regle' ? pos - it.data.de : pos);
  /* le doigt (ou la souris) → un point du dessin, suivi jusqu'au relâcher */
  function glisse(suit) {
    const ici = e => { const m = haut.querySelector('svg').getScreenCTM().inverse(); suit({ x: e.clientX * m.a + m.e, y: e.clientY * m.d + m.f }); }, fin = () => { tire = false; };
    return { pointerdown(e) { if (!api.actif()) return; tire = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { /* pointeur déjà relâché */ } ici(e); },
      pointermove(e) { if (tire) ici(e); }, pointerup: fin, pointercancel: fin, touchmove: sansElan };
  }
  function va(v) {
    const [min, max, pas] = bornes(), n = Math.min(max, Math.max(min, min + Math.round((v - min) / pas) * pas));
    if (!api.actif() || n === pos) return;
    pos = n; bouge = true;
    ctx.audio.tap();
    regleur();
  }
  /* l'instrument à tirer : redessiné à chaque cran, dans un curseur qui, lui, reste en place (doigt et clavier) */
  function regleur(fini) {
    const d = it.data, c = haut.querySelector('.me-curseur'), [min, max] = bornes(), vertical = d.forme === 'verre';
    c.innerHTML = d.forme === 'copie' ? tapis(d, pos, { aide: vu || fini, tire: !fini }) : instrument()(d, pos, !fini);
    if (vertical) note(fini, ecrit([pos, d.gradue]));
    else if (d.forme === 'regle') note(fini, ecrit(d.unite === 'mm' && !/cm/.test(it.prompt) ? [mesure(), 'mm'] : [mesure() / 10, 'cm']));
    const texte = d.forme === 'regle' ? `le bout du ruban est à ${fmtNum(pos / 10)} sur la règle` : d.forme === 'copie' ? accorde(pos, 'carreau') : dit([pos, d.gradue]);
    for (const [k, v] of Object.entries({ valuemin: min, valuemax: max, valuenow: pos, valuetext: texte })) c.setAttribute('aria-' + k, v);
    if (fini) { c.setAttribute('aria-disabled', 'true'); c.tabIndex = -1; }
  }
  function curseur() {
    const d = it.data, vertical = d.forme === 'verre';
    return h('div', { class: 'me-dessin me-curseur', role: 'slider', tabindex: 0, 'aria-orientation': vertical ? 'vertical' : 'horizontal', 'aria-label': vertical ? 'Niveau de l’eau' : d.forme === 'copie' ? `Ruban à tirer, depuis le trait 0. ${NOM[d.objet]} va du trait ${d.modele.de} au trait ${d.modele.de + d.modele.n}` : 'Ruban à tirer', on: {
      ...glisse(p => va(instrument().valeur(d, p))), keydown: clavier } });
  }
  function clavier(e) {
    const pas = bornes()[2], k = { ArrowRight: pas, ArrowUp: pas, ArrowLeft: -pas, ArrowDown: -pas, PageUp: 10 * pas, PageDown: -10 * pas }[e.key];
    if (k) { e.preventDefault(); va(pos + k); }
  }

  /* l'enclos : son coin suit le doigt */
  function enclos(fini) {
    const { but, unite } = it.data, [l, H] = pos, c = haut.querySelector('.me-grille'), tour = ecrit([2 * (l + H), 'm']) + ' de tour', aire = unite === 'm²' || but === 'deux' ? ecrit([l * H, 'm²']) : accorde(l * H, 'carreau');
    c.innerHTML = grille(it.data, l, H, !fini);
    c.setAttribute('aria-label', `Un rectangle de ${accorde(l, 'carreau')} sur ${H}`);
    note(fini, ...(but === 'deux' ? [aire, h('br'), tour] : [but === 'tour' ? tour : aire]));
  }
  function etend(l, H) {
    const d = it.data, p = [Math.min(d.L, Math.max(1, l)), Math.min(d.H, Math.max(1, H))];
    if (!api.actif() || String(p) === String(pos)) return;
    pos = p; bouge = true;
    ctx.audio.tap();
    enclos();
    ctx.announce(`${pos[0]} sur ${pos[1]}`);
  }
  const terrain = () => h('div', { class: 'me-dessin me-grille', role: 'img', on: glisse(p => etend(Math.round(p.x / T), Math.round(p.y / T))) });

  /* la balance : le plateau de droite se remplit, se vide ; libre (après validation) elle penche */
  const total = () => masses.reduce((s, m) => s + m, 0);
  const penchant = (g, d) => (g > d ? 'gauche' : g < d ? 'droite' : '');
  function charge(fini) {
    const b = haut.querySelector('.me-balance');
    b.querySelector('.est-droite .me-charge').innerHTML = pile(masses, !fini);
    const p = vu || fini ? penchant(it.data.n, total()) : '';
    b.classList.toggle('is-gauche', p === 'gauche'); b.classList.toggle('is-droite', p === 'droite');
    b.classList.toggle('is-libre', vu || !!fini);
  }
  const dire = t => ctx.announce(t + (vu ? { gauche: ' : pas encore assez lourd', droite: ' : trop lourd', '': ' : les plateaux sont à la même hauteur' }[penchant(it.data.n, total())] : ''));
  function met(g) {
    if (!api.actif()) return;
    if (masses.length >= PLEIN) { ctx.motion.shake(haut.firstChild, { dist: 4, dur: 300 }); return; }
    masses = [...masses, g].sort((a, b) => b - a);
    ctx.audio.tap(); charge();
    dire(dit(nomMasse(g)) + ' sur le plateau');
  }
  function ote(e) {
    const p = e.target.closest('.me-ote');
    if (!p || !api.actif() || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    const [g] = masses.splice(+p.dataset.i, 1);
    ctx.audio.tap(); charge();
    dire(dit(nomMasse(g)) + ' en moins');
    if (e.type === 'keydown') (haut.querySelector('.me-ote') || document.querySelector('.me-prise')).focus({ preventScroll: true });
  }

  /* l'indice dit « regarde entre 3 et 4 » : l'instrument s'approche */
  function approche(d) {
    /* 2,6 px par unité au plus : sur un grand écran, le cadre s'élargit au lieu de grossir encore */
    const s = haut.querySelector('svg'), a = s.getAttribute('viewBox'), [, , AL, AH] = a.split(' ').map(Number), p = s.parentNode, [x, y, l, H] = loupe(d);
    if (p.classList.contains('est-pres')) return;
    const L = Math.max(l, Math.min(AL, p.clientWidth / 2.6)), K = Math.max(H, Math.min(AH, p.clientHeight / 2.6)), cale = (v, t, T) => Math.max(0, Math.min(v, T - t));
    const b = [cale(x - (L - l) / 2, L, AL), cale(y - (K - H) / 2, K, AH), L, K].map(n2).join(' ');
    s.setAttribute('viewBox', b);
    p.classList.add('est-pres');
    if (!api.reduced()) s.insertAdjacentHTML('beforeend', `<animate attributeName="viewBox" from="${a}" to="${b}" dur=".6s" calcMode="spline" keyTimes="0;1" keySplines=".3 0 .2 1"/>`);
  }

  /* une mesure écrite sur un ruban roulé, un sac, un bidon ; ou trois rubans sur le tapis */
  const touche = (i, cls, nom, ...n) => h('button', { type: 'button', class: cls, 'data-rang': i, 'aria-label': nom, on: { click: () => api.onSlot(i) } }, n);
  function comparer(d) {
    if (d.forme === 'paquets') return dessin(balance(d.penche, { gauche: paquet(d.gauche, 84), droite: paquet(d.droite, 256), duo: true }), decrit(it));
    if (d.forme === 'rubans') return h('div', { class: 'me-tapis' }, d.rubans.map((r, i) => { const b = touche(i, 'me-ruban', `Ruban ${r.c}, ${r.n} carreaux`, h('i')); b.style.cssText = `--de:${r.de};--n:${r.n};--c:${COUL[r.c]}`; return b; }));
    return h('div', { class: ['me-etal', d.liste.length > 3 && 'is-quatre'] }, d.liste.map((x, i) => touche(i, 'me-objet', x.dit, h('span', { class: 'me-icone', 'aria-hidden': 'true', html: image(d.objet) }), h('b', null, x.texte))));
  }
  const phrase = r => h('p', { class: 'me-phrase' }, F(it.data.phrase) + NB, trou(r));
  /* l'ardoise de l'établi : « ☐ cm » (les carreaux sont dits par la consigne) */
  const reponse = r => ardoise.append(trou(r), it.data.unite === 'carreaux' ? '' : NB + it.data.unite);

  function dresse(r) {
    const d = it.data;
    clear(haut); clear(ardoise);
    el.className = `ex-scene me is-${it.kind} a-${d.forme || d.but || 'rien'}`;
    switch (it.kind) {
      case 'compare': haut.append(comparer(d)); break;
      case 'regler': haut.append(curseur()); regleur(r); break;
      case 'enclos': haut.append(terrain()); enclos(r); break;
      case 'peser': { const b = dessin(balance('', { gauche: objetPose(d.objet, 64, 116, 1, d.texte), cale: true })); b.removeAttribute('aria-hidden'); b.addEventListener('click', ote); b.addEventListener('keydown', ote); b.querySelector('svg').removeAttribute('aria-hidden'); haut.append(b); charge(r); break; }
      case 'unite': haut.append(d.phrase ? phrase(r) : '', dessin(image(d.dessin), '', 'est-seul')); break;
      case 'convertir': { const p = h('p', { class: 'ex-ardoise me-egal' }, h('span', null, d.avant), ' ', h('span', null, trou(r), NB + d.apres)); p.style.setProperty('--n', [...d.avant + d.apres].reduce((n, c) => n + (c === 'm' ? 1.6 : /[\s²]/.test(c) ? 0.5 : 1), 0)); haut.append(p); break; }
      case 'lire': haut.append(dessin(d.forme === 'regle' ? regle(d, d.a) : d.forme === 'cadran' ? cadran(d) : d.forme === 'verre' ? verre(d, d.valeur) : balance('', { gauche: objetPose(d.objet, 64, 116, 1), droite: pile(d.masses) }), decrit(it))); reponse(r); break;
      default: haut.append(dessin(plan(d, r ? { aide: aide(), trouve: d.cotes && d.cotes.includes('?') ? longueur(it.answer, d.unite) : '' } : {}), decrit(it))); reponse(r);
    }
  }
  const aide = () => (it.data.forme !== 'carreaux' ? '' : it.kind === 'perimetre' ? 'tour' : /[A-D]/.test(it.data.plan.join('')) ? 'demis' : 'rangs');
  /* le bon nombre de crans pour montrer la réponse */
  const cible = () => (it.data.forme === 'regle' ? it.data.de + it.answer : it.answer);
  const sens = vertical => h('span', { class: ['me-sens', vertical && 'est-haut'], 'aria-hidden': 'true', html: svg('0 0 24 24', '<path d="M3,12H21M8,6L2.5,12L8,18M16,6L21.5,12L16,18"/>') });
  const bouton = (nom, signe, fait) => h('button', { type: 'button', class: 'me-pas', 'aria-label': nom, on: { click: fait } }, signe);

  return {
    el, target: ardoise,
    show(c) {
      it = c.item; vu = bouge = tire = false; masses = [];
      pos = it.kind === 'enclos' ? [1, 1] : it.kind === 'regler' ? bornes()[0] : 0;
      dresse();
      if (it.data.forme === 'paquets' && it.data.penche && !api.reduced()) { const b = haut.querySelector('.me-balance'); b.classList.remove('is-' + it.data.penche); api.later(() => b.classList.add('is-' + it.data.penche), 350); }
    },
    box(node) { el.querySelector('.me-trou').replaceWith(node); },
    /* ce que l'on prend : les masses, ou les pas à pas */
    pose() {
      const d = it.data;
      if (it.kind === 'peser') return h('div', { class: 'me-prises', role: 'group', 'aria-label': 'Masses à poser' }, d.prises.map(g => h('button', { type: 'button', class: 'me-prise', 'data-v': g, 'aria-label': 'Poser ' + dit(nomMasse(g)), html: svg('0 0 44 44', poids(g)), on: { click: () => met(g) } })));
      if (it.kind === 'regler') return h('div', { class: 'me-crans' }, bouton(d.forme === 'verre' ? 'Moins d’eau' : 'Ruban plus court', '−', () => va(pos - bornes()[2])), bouton(d.forme === 'verre' ? 'Plus d’eau' : 'Ruban plus long', '+', () => va(pos + bornes()[2])));
      if (it.kind === 'enclos') return h('div', { class: 'me-crans' }, sens(), bouton('Moins large', '−', () => etend(pos[0] - 1, pos[1])), bouton('Plus large', '+', () => etend(pos[0] + 1, pos[1])),
        sens(true), bouton('Moins haut', '−', () => etend(pos[0], pos[1] - 1)), bouton('Plus haut', '+', () => etend(pos[0], pos[1] + 1)));
      return null;
    },
    valeur() {
      if (it.kind === 'peser') return total() || '';
      if (!bouge) return '';
      if (it.kind === 'enclos') { const [l, H] = pos; return { tour: 2 * (l + H), aire: l * H, deux: `${l * H}-${2 * (l + H)}` }[it.data.but]; }
      return mesure();
    },
    miss(c, v) {
      vu = true;
      if (it.kind === 'peser') charge(); else if (it.kind === 'regler') regleur(); else if (it.kind === 'enclos') enclos();
      else { const b = haut.querySelector(`[data-rang="${v}"]`); if (b) { b.classList.add('is-miss'); b.disabled = true; } }
    },
    hint() {
      const d = it.data;
      if (d.forme === 'copie') { vu = true; regleur(); }
      if (d.forme === 'rubans') for (const b of haut.querySelectorAll('.me-ruban')) b.style.setProperty('--de', 0);
      if (it.kind === 'convertir' && !haut.querySelector('.me-relation')) haut.prepend(relation(d));
      if (it.kind === 'lire' && (d.forme === 'cadran' || d.forme === 'verre' || d.unite === 'mm')) approche(d);
      if (aide() && it.ui === 'pave') haut.querySelector('.me-dessin').innerHTML = plan(d, { aide: aide() });
    },
    label: x => (it.kind === 'unite' ? h('span', { class: 'me-choix' }, x.label) : null),
    cols: c => (c.item.ui === 'choix' ? 3 : 0),
    done(c) {
      const bon = c.item.answer, montre = haut.querySelector('.me-relation');
      if (it.kind === 'compare') { const b = haut.querySelector(`[data-rang="${bon}"]`); if (b) { b.classList.add('is-right'); haut.firstChild.classList.add('est-fini'); } }
      else if (it.kind === 'peser') { if (total() !== bon) masses = minimale(bon, it.data.prises); charge(true); haut.querySelector('.me-balance').classList.add('is-juste'); }
      else if (it.kind === 'regler') { pos = cible(); regleur(true); }
      else if (it.kind === 'enclos') { if (this.valeur() !== bon) pos = [it.data.solution.l, it.data.solution.h]; enclos(true); }
      else { dresse(it.ui === 'choix' ? bon : F(fmtNum(bon))); if (montre || (it.kind === 'convertir' && c.state === 'learn')) haut.prepend(montre || relation(it.data)); }
      if (!api.reduced()) { const r = el.querySelector('.me-trou.is-right, [data-rang].is-right, .me-curseur svg, .me-grille svg'); if (r) ctx.motion.pop(r, { scale: r.matches('b') ? 1.2 : 1.05, dur: 360 }); ctx.motion.pop(pet, { scale: 1.08, dur: 420, delay: 120 }); }
    }
  };
};

export default defineGame({ id: 'mesures', title: 'La Grange aux mesures', icon: '⚖️', axes: ['ma.mesures'], css: 'css/games/mesures.css' }, scene);
