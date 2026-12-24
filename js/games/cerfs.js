/* ============ L'ATELIER DES CERFS-VOLANTS — ma.geo (CP → CM2) (v2.20, CDC v2 §4.1) ============
   Un atelier en haut d'une colline : des pièces de tissu, une planche à clous, des quadrillages, des solides. Chaque bonne réponse
   devient un cerf-volant qui rejoint les autres dans le ciel ; le compagnon tient toutes les ficelles (pas de cerf-volant quand la
   réponse a été montrée). Les dessins (coordonnées → SVG) sont relus par tests/geo.test.mjs ; aucun n'en dit plus que la question.
   Les plateaux (planche à clous, coloriage, chemin) : un dessin, et par-dessus une grille de boutons (doigt, ou Tab puis flèches).
   Contenu : js/content/maths/geo.js et geo-figures.js ; déroulé : js/games/exercice.js. */

import { h, clear } from '../core/util.js';
import { ordre, VERS } from '../content/maths/geo.js';
import { angles, axes, centre, cotes, cubes, distance, ecart, FORMES, OBJETS, pose, projette, regarde, volume } from '../content/maths/geo-figures.js';
import { defineGame } from './exercice.js';
import { aCocher, rangs } from './scene.js';

const TRAIT = '#4a2c1a', BLEU = '#1f6fc4', ROUGE = '#d7263d', PAPIER = '#fffdf6', FIN = 'class="cv-fin"', CACHE = 'class="cv-cachee"', U = 20;      /* U : le côté d'une case, ou l'écart entre deux clous */
const COUL = { rouge: '#ff8080', bleu: '#74b8ff', jaune: '#ffd84f', vert: '#86d67b', violet: '#c3a0f7', orange: '#ffab5c' };
const n2 = x => +x.toFixed(2), trace = (pts, fin = 'Z') => 'M' + pts.map(p => p.map(n2).join()).join('L') + fin;
const P = (d, fond = 'none', plus = '') => `<path d="${d}" fill="${fond}" ${plus}/>`, fil = (d, c, l = 4.2) => P(d, 'none', `stroke="${c}" stroke-width="${l}"`);
const rond = ([x, y], r, fond = 'none', plus = '') => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${r}" fill="${fond}" ${plus}/>`;
const ovale = (y, rx, ry, fond, plus = '') => `<ellipse cx="50" cy="${y}" rx="${rx}" ry="${ry}" fill="${fond}" ${plus}/>`;
const mot = ([x, y], t, taille, cls = '') => `<text x="${n2(x)}" y="${n2(y)}" dy=".35em" font-size="${taille}" class="${cls}">${t}</text>`;
const dessin = (box, corps) => `<svg viewBox="${box}" class="cv-svg" stroke="${TRAIT}" stroke-linejoin="round" stroke-linecap="round" focusable="false" aria-hidden="true">${corps}</svg>`, carre = corps => dessin('0 0 100 100', corps);
/* de a vers b : à la part t du chemin, ou à la distance k */
const entre = (a, b, t = 0.5) => a.map((v, i) => v + (b[i] - v) * t), vers = (a, b, k) => entre(a, b, k / distance(a, b));

/* ================= LES TISSUS : une couleur ET un motif ================= */
export const tissu = ({ c, m }) => (m === 'uni' ? COUL[c] : `url(#cv-${c}-${m})`);
const motif = (id, n, corps, plus = '') => `<pattern id="cv-${id}" width="${n}" height="${n}" patternUnits="userSpaceOnUse" ${plus}>${corps}</pattern>`;
const TISSUS = `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="cv-ombre"><stop offset=".45" stop-color="${TRAIT}" stop-opacity="0"/><stop offset="1" stop-color="${TRAIT}" stop-opacity=".34"/></linearGradient>${Object.entries(COUL).map(([c, v]) =>
  motif(c + '-raies', 13, P('M0,0H13V13H0Z', v) + P('M0,0H5.5V13H0Z', PAPIER), 'patternTransform="rotate(45)"') + motif(c + '-pois', 16, P('M0,0H16V16H0Z', v) + rond([4, 4], 2.9, PAPIER) + rond([12, 12], 2.9, PAPIER))).join('')}</defs></svg>`;
export const piece = p => (p.pts ? P(trace(p.pts), tissu(p)) : rond([50, 50], 40, tissu(p)));
const VOILE = [[50, 3], [87, 38], [50, 97], [13, 38]];
/* un cerf-volant : la pièce trouvée (ou la voile en losange, avec ses baguettes), et sa queue à nœuds */
export function volant(p) {
  const pts = p.f ? p.pts : VOILE, [x, y] = pts ? pts.reduce((a, b) => (b[1] > a[1] ? b : a)) : [50, 90], noeud = (i, j) => P(`M${n2(x + i)},${n2(y + j)}l-12,-7v14l24,-14v14z`, COUL[p.c]);
  return dessin('0 0 100 150', P(`M${n2(x)},${n2(y)}q12,9 1,20t2,19t-2,15`) + piece({ ...p, pts }) + (p.f ? '' : P('M50,3V97M13,38H87', 'none', FIN)) + noeud(6, 18) + noeud(-1, 39));
}

/* ================= FIGURES, ANGLES, DROITES ================= */
/* le petit carré d'un angle droit */
const coin = (a, s, b, k = 9) => { const u = vers(s, a, k), v = vers(s, b, k); return P(trace([u, entre(s, entre(u, v), 2), v], ''), 'none', FIN); };
const droits = pts => pts.map((s, i) => [pts.at(i - 1), s, pts[(i + 1) % pts.length]]).filter(t => Math.abs(angles(t)[1] - 90) < 1);
/* une figure ; compte : ses côtés ou ses sommets numérotés, ses angles droits marqués, une fois la réponse trouvée */
export const figure = (pts, tissage, compte) => carre(piece({ pts, ...tissage }) + (compte === 'droits' ? droits(pts).map(t => coin(...t, 12))
  : compte ? pts.map((p, i) => { const q = compte === 'cotes' ? entre(p, pts[(i + 1) % pts.length]) : p; return rond(q, 6.5, PAPIER) + mot(q, i + 1, 10); }) : []).join(''));
/* [p, s, q] ; feuille : le coin d'une feuille posé sur l'angle, pour comparer */
export function angle([p, s, q], feuille) {
  const [a, b, u] = [vers(s, p, 17), vers(s, q, 17), vers(s, p, 34)], sens = (p[0] - s[0]) * (q[1] - s[1]) > (p[1] - s[1]) * (q[0] - s[0]) ? 1 : -1, v = [s[0] - sens * (u[1] - s[1]), s[1] + sens * (u[0] - s[0])];
  return carre((feuille ? P(trace([s, u, entre(s, entre(u, v), 2), v]), '#bfe3ff', CACHE) : '') + P(`M${s.map(n2)}L${a.map(n2)}A17,17 0 0 ${sens > 0 ? 1 : 0} ${b.map(n2)}Z`, COUL.jaune, FIN) + fil(trace([p, s, q], ''), TRAIT));
}
/* deux droites, qui se coupent au milieu de la carte ou pas du tout */
export const carte = ([[a, b], [c, d]], fini) => carre(fil(trace([a, b], ''), BLEU) + fil(trace([c, d], ''), ROUGE) + (fini && ecart(a, b, c, d) > 89 ? coin(b, [50, 50], d, 11) : ''));
/* le rayon, le diamètre : la mesure connue, et celle qu'on cherche (« ? », puis la réponse) */
export function cercle({ donne, v }, trouve = '?') {
  const trait = (d, c, t, p) => P(d, 'none', `stroke="${c}" class="cv-${t === '?' ? 'cherche' : 'gros'}"`) + mot(p, t === '?' ? t : t + '\u00A0cm', 13, 'cv-nb'), r = donne === 'rayon';
  return carre(rond([50, 50], 44, PAPIER) + trait('M6,50H94', ROUGE, r ? trouve : v, [50, 63]) + trait('M50,50L83.7,21.7', BLEU, r ? v : trouve, [44, 28]) + rond([50, 50], 2.6, TRAIT));
}

/* ================= SYMÉTRIE ================= */
/* une figure ou une lettre ; ses axes, une fois la réponse trouvée */
export function pliage(d, tissage, montre = []) {
  const L = d.traits.map(t => trace(t, '')).join(''), c = centre(d.traits);
  return carre((d.lettre ? `<g class="cv-lettre">${fil(L, TRAIT, 15)}${fil(L, COUL[tissage.c], 9.5)}</g>` : piece({ pts: d.traits.map(t => t[0]), ...tissage }))
    + montre.map(a => { const t = a * Math.PI / 180, b = [c[0] + Math.cos(t), c[1] + Math.sin(t)]; return P(trace([entre(c, b, -46), entre(c, b, 46)], ''), 'none', 'class="cv-axe"'); }).join(''));
}
/* les bouts des lignes, où se posent les lettres A, B, C, D : un coup d'un côté, un coup de l'autre, pour qu'elles ne se gênent pas */
export const bouts = ({ lignes: L, c }) => L.map(a => {
  const t = (a + (L.filter(b => b < a).length % 2 ? 180 : 0)) * Math.PI / 180, u = [Math.cos(t), Math.sin(t)];
  return c.map((v, i) => n2(v + u[i] * Math.min(43, ...u.map((w, k) => Math.abs(((w > 0 ? 91 : 9) - c[k]) / (w || 1e-9))))));
});
export const lignes = (d, tissage, bon) => carre(piece({ pts: d.traits.map(t => t[0]), ...tissage }) + bouts(d).map((p, i) => P(trace([p, entre(p, d.c, 2)], ''), 'none', `class="cv-ligne${i === bon ? ' est-bonne' : ''}"`)).join(''));

/* ================= SOLIDES ================= */
/* des points dans un cadre de L × H, marge m */
function cadre(pts, m = 7, L = 100, H = 100) {
  const [[a, b], [c, d]] = [0, 1].map(k => { const v = pts.map(p => p[k]); return [Math.min(...v), Math.max(...v)]; }), e = Math.min((L - 2 * m) / (b - a), (H - 2 * m) / (d - c));
  return ([x, y]) => [n2(L / 2 + (x - (a + b) / 2) * e), n2(H / 2 + (y - (c + d) / 2) * e)];
}
/* une face : claire dessus (1), sombre à droite (-1) */
const face = (d, c, ton) => P(d, c) + (ton ? P(d, ton > 0 ? '#fff' : TRAIT, `stroke="none" fill-opacity="${ton > 0 ? 0.42 : 0.16}"`) : '');
const quad = (o, u, v) => [o, o.map((x, i) => x + u[i]), o.map((x, i) => x + u[i] + v[i]), o.map((x, i) => x + v[i])], X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const aretes = (r, Q, vue, plus) => P(r.aretes.filter(a => a.vue === vue).map(a => trace(a.bouts.map(i => Q[i]), '')).join(''), 'none', plus);
/* cube, pavé, pyramide, prisme : les faces vues, les arêtes cachées en pointillés ; sur(M) : ce qui est dessiné sur les faces (M : point de l'espace → point de la feuille) ;
   compte : ses faces, ses arêtes ou ses sommets numérotés, d'abord ceux que l'on voit, puis les cachés, en pointillés */
function facettes(s, dims, c, caches, sur, m, compte) {
  const vol = volume(s, dims), S = vol.sommets, r = regarde(vol), M = cadre(r.pts, m), Q = r.pts.map(M), moyen = f => f.reduce((t, i) => t + S[i][0], 0) / f.length, mi = moyen(S.map((_, i) => i));
  return r.faces.filter(f => f.vue).map(({ f }) => face(trace(f.map(i => Q[i])), c, f.every(i => S[i][2] === S[f[0]][2]) ? 1 : moyen(f) > mi + 0.1 ? -1 : 0)).join('')
    + (sur ? sur(q => M(projette(q))) : '') + (caches ? aretes(r, Q, false, CACHE) : '') + aretes(r, Q, true) + (compte ? numeros() : '');
  function numeros() {
    const L = (compte === 'faces' ? r.faces.map(({ f, vue }) => [[0, 1].map(k => f.reduce((t, i) => t + Q[i][k] / f.length, 0)), vue]) : compte === 'aretes' ? r.aretes.map(a => [entre(...a.bouts.map(i => Q[i])), a.vue]) : Q.map((p, i) => [p, r.vus[i]])).sort((a, b) => b[1] - a[1]);
    const R = n2(Math.min(6.5, ...L.flatMap((a, i) => L.slice(0, i).map(b => distance(a[0], b[0]) / 2 - 0.3))));
    return L.map(([p, vu], i) => rond(p, R, PAPIER, vu ? '' : CACHE) + mot(p, i + 1, n2(R * 1.5))).join('');
  }
}
/* cylindre et cône : leurs disques, vus de biais, sont des ellipses */
function tourne(s, haut, c, caches, sur = '') {
  const cyl = s === 'cylindre', M = cadre([[-0.5, 0.15], [0.5, 0.15], [0, cyl ? -haut - 0.15 : -haut]]), [g, y0] = M([-0.5, 0]), [d, y1] = M([0.5, -haut]), R = n2((d - g) / 2), r = n2(R * 0.3), arc = `A${R},${r} 0 0 `;
  const cote = cyl ? `M${g},${y1}V${y0}${arc}0 ${d},${y0}V${y1}` : `M${g},${y0}L50,${y1}L${d},${y0}${arc}1 ${g},${y0}Z`;
  return P(cote, c) + sur + P(cote, 'url(#cv-ombre)') + (cyl ? ovale(y1, R, r, c) + ovale(y1, R, r, '#fff', 'fill-opacity=".42"') : '') + (caches ? P(`M${g},${y0}${arc}1 ${d},${y0}`, 'none', CACHE) : '');
}
/* une boule n'est pas un disque : une ombre et un reflet */
const boule = (c, sur = '') => rond([50, 50], 40, c) + sur + rond([50, 50], 40, 'url(#cv-ombre)') + fil('M25,37C29,28 36,22 44,20', '#fff', 5);
export const solide = ({ s, dims }, c, caches, compte) => carre(s === 'boule' ? boule(c, P('M10,50A40,11 0 0 0 90,50', 'none', FIN) + (caches ? P('M10,50A40,11 0 0 1 90,50', 'none', CACHE) : ''))
  : s === 'cylindre' || s === 'cone' ? tourne(s, dims[2], c, caches) : facettes(s, dims, c, caches, null, compte ? 12 : 7, compte));
const DESSINS = {
  de: () => facettes('cube', [1, 1, 1], PAPIER, 0, M => fil([[0.25, 0, 0.25], [0.75, 0, 0.25], [0.5, 0, 0.5], [0.25, 0, 0.75], [0.75, 0, 0.75], [0.5, 0.5, 1], [1, 0.28, 0.28], [1, 0.72, 0.72]].map(q => trace([M(q)], 'h.1')).join(''), TRAIT, 9)),
  cadeau: () => facettes('cube', [1, 1, 1], COUL.vert, 0, M => fil([[[0.5, 0, 0], [0.5, 0, 1], [0.5, 1, 1]], [[1, 0.5, 0], [1, 0.5, 1], [0, 0.5, 1]]].map(l => trace(l.map(M), '')).join(''), ROUGE, 8), 14) + P('M55,24C44,6 28,10 34,19C38,25 48,26 55,24C66,6 82,10 76,19C72,25 62,26 55,24Z', COUL.rouge),
  balle: () => boule('#d8ec5a', fil('M20,24C42,34 42,66 20,76M80,24C58,34 58,66 80,76', PAPIER, 5)),
  orange: () => boule('#ffa03c', fil('M34,58h.1M48,70h.1M62,60h.1M42,44h.1M58,40h.1M70,48h.1', '#c96a12')) + P('M50,14C54,2 70,0 78,6C72,16 60,18 50,14Z', COUL.vert),
  conserve: () => tourne('cylindre', 1.35, '#d5dee9', 0, P('M24,40V72A26,8 0 0 0 76,72V40A26,8 0 0 1 24,40Z', COUL.rouge) + rond([50, 63], 10, PAPIER)),
  tambour: () => tourne('cylindre', 0.75, COUL.rouge, 0, fil('M7,45L18,79L30,57L42,83L54,59L66,82L78,56L93,76', PAPIER)),
  chaussures: () => facettes('pave', [2, 1.1, 0.85], COUL.orange, 0, M => P(trace([[0, 0, 0.6], [2, 0, 0.6], [2, 1.1, 0.6]].map(M), '')) + P(trace(quad([0.6, 0, 0.12], [0.8, 0, 0], [0, 0, 0.32]).map(M)), PAPIER)),
  livre: () => facettes('pave', [1.5, 1.7, 0.34], PAPIER, 0, M => P(trace(quad([0, 0, 0.34], [1.5, 0, 0], [0, 1.7, 0]).map(M)), COUL.bleu) + P(trace(quad([0.35, 0.9, 0.34], [0.8, 0, 0], [0, 0.45, 0]).map(M)), COUL.jaune) + P([0.12, 0.23].map(z => trace([[0, 0, z], [1.5, 0, z], [1.5, 1.7, z]].map(M), '')).join(''), 'none', FIN)),
  chapeau: () => tourne('cone', 1.5, COUL.violet, 0, fil('M42,34Q51,40 59,36M34,59Q50,70 67,60', COUL.jaune, 7)) + rond([50, 9], 6.5, COUL.jaune),
  cornet: () => P('M20,22L50,95L80,22', '#e9b266') + P('M38,28L58,75M52,30L65,58M62,28L42,75M48,30L35,58', 'none', FIN) + ovale(22, 30, 9, '#fff3dc'),
  egypte: () => facettes('pyramide', [1.6, 1.6, 1.25], '#f3cf7a', 0, M => P([0.25, 0.5, 0.75].map(k => { const a = 0.8 * k, b = 1.6 - a, z = 1.25 * k; return trace([[a, a, z], [b, a, z], [b, b, z]].map(M), ''); }).join(''), 'none', FIN)),
  tente: () => facettes('tente', [1.5, 1.9, 1.15], COUL.orange, 0, M => P(trace([[0.42, 0, 0], [1.08, 0, 0], [0.75, 0, 0.85]].map(M)), '#8a5a35')),
  chocolat: () => facettes('barre', [2.4, 1, 0.86], COUL.jaune, 0, M => P(trace(quad([0.3, 0.12, 0.2], [1.8, 0, 0], [0, 0.24, 0.42]).map(M)), '#a8653a'))
};
export const objet = nom => carre(DESSINS[nom]());
/* cubes empilés, du fond vers l'avant ; boite : la caisse à remplir ; fini : la hauteur de chaque pile, écrite dessus */
export function empile(h, boite, fini) {
  const [l, p, z] = boite || [h[0].length, h.length, Math.max(...h.flat())], r = regarde(volume('pave', [l, p, z])), M2 = cadre(r.pts, 5, 150, 120), M = q => M2(projette(q)), Q = r.pts.map(M2), f = (o, u, v, ton) => face(trace(quad(o, u, v).map(M)), COUL.jaune, ton);
  const sol = Array.from({ length: l * p }, (_, i) => P(trace(quad([i % l, Math.floor(i / l), 0], X, Y).map(M)), '#e6f4ff', FIN + ' stroke="#8fb4d6"')).join('');
  return dessin('0 0 150 120', (boite ? sol + aretes(r, Q, false, FIN) : '')
    + cubes(h).sort((a, b) => b.y - a.y || a.x - b.x || a.z - b.z).map(c => (c.dessus ? f([c.x, c.y, c.z + 1], X, Y, 1) : '') + (c.cote ? f([c.x + 1, c.y, c.z], Y, Z, -1) : '') + (c.devant ? f([c.x, c.y, c.z], X, Z, 0) : '')).join('')
    + (boite ? aretes(r, Q, true, `stroke="${BLEU}"`) : '') + (fini ? h.flatMap((L, y) => L.map((n, x) => (n ? mot(M([x + 0.5, y + 0.5, n]), n, 12, 'cv-nb') : ''))).join('') : ''));
}
/* un patron : un trait épais autour, un trait fin aux plis */
export function patron(R) {
  const M = cadre(R.flatMap(([x, y, l, h]) => [[x, y], [x + l, y + h]]), 6), T = R.map(([x, y, l, h]) => trace([[x, y], [x + l, y], [x + l, y + h], [x, y + h]].map(M))).join('');
  return carre(fil(T, TRAIT, 5) + P(T, '#fff3dc', FIN));
}

/* ================= PLATEAUX ================= */
const suite = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), quadrille = (o, L, H) => suite(L + 1, i => `M${o + i * U},${o}v${H * U}`) + suite(H + 1, i => `M${o},${o + i * U}h${L * U}`);
const plan = ({ L, H }, corps) => dessin(`0 0 ${L * U} ${H * U}`, corps), bord = ({ L, H }) => `M0,0H${L * U}V${H * U}H0Z`, carreau = ([x, y]) => `M${x * U},${y * U}h${U}v${U}h${-U}Z`;
const elastique = (d, fond) => P(d, fond, 'stroke-width="7.5"') + fil(d, '#ff5a6e', 3.6);
/* la planche à clous ; sel : le clou touché « x,y » ; fini : la figure trouvée ; aide : après une erreur ou l'indice */
export function planche(d, sel, fini, aide) {
  const { L, H, forme, cercle: R } = d, W = L * U, pt = q => q.map(v => v * U + U / 2), F = d.fixes.map(pt), S = sel ? pt(sel.split(',').map(Number)) : null, T = S ? [...F, S] : F, est = r => r.test(forme);
  const droite = (a, b, c) => fil(trace([entre(a, b, -30), entre(a, b, 31)], ''), c), nom = ([x, y], t) => mot([x + (x > W - 16 ? -8 : 8), y + (y < 16 ? 9 : -8)], t, 11, 'cv-nb');
  let corps = '', plus = '', pris = T;
  if (est(/perp|para/)) {
    const [a, b, c] = F, u = [0, 1].map(k => Math.abs(b[k] - a[k]) / U), n = u[0] && u[1] ? [4, 3, 2, 1].find(k => !(u[0] % k) && !(u[1] % k)) : u[0] + u[1];
    const d1 = Array.from({ length: 14 }, (_, k) => entre(a, b, (k - 6.5) / n)).filter(p => p.every((v, k) => v > 9 && v < [W, H * U][k] - 9)).reduce((x, y) => (distance(y, c) > distance(x, c) ? y : x));
    const pied = entre(a, b, ((c[0] - a[0]) * (b[0] - a[0]) + (c[1] - a[1]) * (b[1] - a[1])) / distance(a, b) ** 2);
    corps = droite(a, b, BLEU) + (S ? droite(c, S, ROUGE) : '');
    pris = T.slice(2);
    plus = mot(d1, 'd', 12, 'cv-nb') + nom(c, 'A') + (fini && est(/perp/) ? coin(distance(a, pied) > 1 ? a : b, pied, c, 6) : '');      /* le d entre deux clous, le plus loin possible de A */
  } else if (est(/alignes|milieu/)) corps = elastique(trace(est(/milieu/) ? F : T, ''));
  else if (R || est(/distance/)) {
    const c = R ? pt(R.c) : F[0], r = n2(R ? Math.sqrt(R.r2) * U : distance(...F));
    if (R || fini) corps = elastique(`M${c[0] - r},${c[1]}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0`, '#fffdf680');
    if (S && (R ? !est(/centre/) : fini)) corps += fil(trace([est(/diametre/) ? F[0] : c, S], ''), BLEU);
    if (!R && (aide || fini)) corps += fil(trace(F, ''), BLEU);
    if (!est(/centre/)) plus = rond(c, 3.4, TRAIT) + nom(c, 'O') + (R ? '' : nom(F[1], 'A'));
  } else { corps = elastique(trace(T, S ? 'Z' : ''), fini ? 'url(#cv-jaune-pois)' : S ? '#fffdf680' : 'none'); if (fini) plus = droits(T).map(t => coin(...t, 7)).join(''); }
  return plan(d, P(bord(d), '#f0cd96') + (d.lignes ? P(quadrille(U / 2, L - 1, H - 1), 'none', FIN + ' stroke="#d3a468"') : '') + corps + suite(L * H, i => rond(pt([i % L, Math.floor(i / L)]), 1.9, PAPIER, FIN)) + pris.map(p => rond(p, 3.2, '#ff5a6e')).join('') + plus);
}
/* la voile à colorier : ses cases coloriées « xy », et la baguette (l'axe) */
export function voile(d, cases) {
  const W = d.L * U, V = d.H * U, axe = { vertical: `M${W / 2},-5V${V + 5}`, horizontal: `M-5,${V / 2}H${W + 5}`, diagonale: `M-5,-5L${W + 5},${V + 5}`, autre: `M-5,${V + 5}L${W + 5},-5` }[d.forme];
  return plan(d, P(bord(d), PAPIER) + P(quadrille(0, d.L, d.H), 'none', FIN + ' stroke="#c9b79e"') + P(cases.map(carreau).join(''), tissu(d)) + P(bord(d)) + (axe ? fil(axe, TRAIT, 9) + fil(axe, '#e0a45c', 4.6) : ''));
}
/* le cerf-volant vu de dessus, avec un nez rouge et des yeux : on voit où il va ; [case, quarts de tour] */
const place = ([[x, y], t]) => `translate(${x * U + U / 2}px, ${y * U + U / 2}px) rotate(${t * 90}deg)`;
/* où il est après chaque pas */
export const etapes = d => { const K = [[d.de, d.sens]]; let t = d.sens, k = 0; for (const o of d.ordres) { if (o.length < 2) K.push([d.chemin[k], t += o === 'D' ? 1 : -1]); else for (let i = 0; i < +o[1]; i++) K.push([d.chemin[++k], t]); } return K; };
/* cases : le trait du chemin ; aide : sa gauche et sa droite */
export function trajet(d, cases, ou, aide) {
  const C = cases.map(p => p.map(v => v * U + U / 2)), cote = (x, t) => `<g transform="translate(${x},0) rotate(${-90 * ou[1]})">${mot([0, 0], t, 9, 'cv-nb')}</g>`;
  return plan(d, P(bord(d), '#f7fcff') + P(suite(d.L * d.H, i => ((i % d.L + Math.floor(i / d.L)) % 2 ? carreau([i % d.L, Math.floor(i / d.L)]) : '')), '#d6ecff', 'stroke="none"') + P(bord(d)) + (C.length ? fil(trace(C, ''), ROUGE) + rond(C[0], 3, ROUGE) + rond(C.at(-1), 3, ROUGE) : '')
    + `<g class="cv-cerf" style="transform:${place(ou)}">${P('M0,-7.4L5.6,0L0,8L-5.6,0Z', COUL.jaune)}${P('M0,8V-2', 'none', FIN)}${rond([-2, -2.6], 0.6, TRAIT)}${rond([2, -2.6], 0.6, TRAIT)}${rond([0, -7], 2.3, '#ff3b4e')}${aide ? cote(-11, 'G') + cote(11, 'D') : ''}</g>`);
}
const FLECHES = { A: 'M12,21V4M6,10L12,4L18,10', R: 'M12,3V20M6,14L12,20L18,14', D: 'M6,21V13Q6,8 11,8H19M14,3L19,8L14,13', G: 'M18,21V13Q18,8 13,8H5M10,3L5,8L10,13' };
/* « avance de 2 » → sa flèche */
const fleche = t => h('i', { class: 'cv-fleche', 'aria-hidden': 'true', html: dessin('0 0 24 24', fil(FLECHES[t.endsWith('droite') ? 'D' : t.endsWith('gauche') ? 'G' : t[0].toUpperCase()], BLEU, 3)) });

/* ================= DÉCRIRE (lecteur d'écran) : ce qui se voit, jamais le nom cherché ================= */
const ouvre = a => (Math.abs(a - 90) < 1 ? 'comme le coin d’une feuille' : `plus ${a < 90 ? 'fermé' : 'ouvert'} que le coin d’une feuille`), deAngle = t => 'un angle ' + ouvre(angles(t)[1]), lieu = ([x, y]) => `colonne ${+x + 1}, rangée ${+y + 1}`, lieux = L => L.map(lieu).join(' ; ');
function decrit(pts) {
  if (!pts) return 'toute ronde';
  const C = cotes(pts), e = Math.max(...C.map(x => C.filter(y => Math.abs(y - x) < 0.02 * x).length)), [a, b, c, d] = pts;
  return `${pts.length} côtés, ${e > 1 ? e + ' de même longueur' : 'tous différents'} ; angles droits : ${droits(pts).length}` + (pts.length === 4 ? ` ; paires de côtés parallèles : ${(ecart(a, b, c, d) < 1) + (ecart(b, c, d, a) < 1)}` : '');
}
const FACES = { cube: '6 faces carrées', pave: '6 faces, pas toutes carrées', boule: 'rond de partout', cylindre: '2 disques', cone: 'une pointe et un disque', pyramide: 'une pointe et 4 triangles', pyramide3: '4 triangles' };
const croise = ([[a, b], [c, d]]) => { const e = ecart(a, b, c, d); return 'deux droites qui ' + (e < 1 ? 'gardent le même écart' : e < 25 ? 'se rapprochent peu à peu' : e > 89 ? 'se coupent comme le coin d’une feuille' : 'se coupent de travers'); };

/* ================= LE DÉCOR ================= */
const NUAGE = `<svg class="cv-nuage" viewBox="0 0 80 44"><path d="M14,40C2,40 0,24 13,22C12,8 32,4 38,15C46,4 66,8 65,22C80,21 82,40 68,40Z" fill="#fff"/></svg>`;
const DECOR = NUAGE + NUAGE + `<svg class="cv-colline" viewBox="0 0 400 90" preserveAspectRatio="none">${P('M-6,34C60,2 150,4 220,26C290,46 350,34 406,18V96H-6Z', '#8ed37c', `stroke="${TRAIT}" class="cv-bord"`)}${P('M-6,70C90,46 220,82 406,56V96H-6Z', '#7cc56b')}</svg>`;
/* où se posent les cerfs-volants : dans la bande du haut (%, px) ; sur les côtés d'un écran couché (%, %) ; dans tout le ciel, à la fin (%, %) */
const PLACES = [[45, 2, 85, 3, 42, 34], [63, 8, 1, 5, 28, 6], [27, 7, 91, 26, 56, 2], [79, 1, 9, 27, 68, 30], [11, 3, 84, 50, 15, 30], [88, 9, 2, 50, 80, 6], [1, 9, 90, 2, 3, 2], [54, 10, 8, 3, 54, 60], [36, 0, 80, 25, 28, 60], [71, 10, 1, 27, 80, 58], [19, 11, 90, 48, 2, 56], [82, 5, 9, 49, 82, 33]];

/* ================= SCÈNE ================= */
const scene = api => {
  const { ctx, F } = api;
  const haut = h('div', { class: 'cv-haut' }), ciel = h('div', { class: 'cv-ciel' }), fils = h('div', { class: 'cv-ciel' }), pet = h('div', { class: 'cv-pet', html: ctx.petSVG(100, '') });
  const el = h('div', { class: 'ex-scene cv' }, h('div', { class: 'cv-ciel', 'aria-hidden': 'true' }, h('div', { html: TISSUS + DECOR }), fils, ciel, pet), haut);
  const coche = aCocher(api), habits = ctx.rng.shuffle(Object.keys(COUL)).map((c, i) => ({ c, m: ['uni', 'raies', 'pois'][i % 3] }));
  /* sel : le clou touché ; peintes : les cases coloriées ; fini : la réponse est en place ; aide : une erreur, ou l'indice ; n : la question */
  let it = null, sel = '', peintes = new Set(), fini = false, aide = false, n = 0, tissage = habits[0];
  const q = s => haut.querySelector(s), tous = s => haut.querySelectorAll(s), en = (x, y) => q(`[data-x="${x}"][data-y="${y}"]`), fond = html => { q('.cv-fond').innerHTML = html; };
  const bouton = (attrs, ...x) => h('button', { type: 'button', ...attrs }, ...x), slot = i => ({ 'data-rang': i, on: { click: () => api.onSlot(i) } });

  const seul = (html, nom, cls = '') => h('div', { class: 'cv-seul ' + cls, role: 'img', 'aria-label': nom, html });
  /* des cartes à toucher : [dessin, ce qu'on y voit] */
  const cartes = (L, plusieurs) => h('div', { class: `cv-cartes en-${L.length}` }, ...L.map(([html, nom], i) => {
    const b = plusieurs ? coche.bouton(i, 'cv-carte') : bouton({ class: 'cv-carte', ...slot(i) });
    b.innerHTML = html; b.setAttribute('aria-label', `${i + 1} : ${nom}`);
    return b;
  }));
  /* un dessin quadrillé, et ses boutons : attrs(x, y, rang) */
  function plateau(d, nom, attrs) {
    const B = attrs ? Array.from({ length: d.L * d.H }, (_, i) => { const x = i % d.L, y = Math.floor(i / d.L); return bouton({ class: 'cv-case', 'data-x': x, 'data-y': y, tabindex: -1, 'aria-label': lieu([x, y]), ...attrs(x, y, i) }); }) : [], libre = B.find(b => !b.disabled);
    if (libre) libre.tabIndex = 0;
    return h('div', { class: 'cv-plateau', role: attrs ? 'group' : 'img', 'aria-label': `Quadrillage de ${d.L} colonnes et ${d.H} rangées. ${nom}`, style: `--l:${d.L};--h:${d.H}`, on: { keydown: fleches } }, h('div', { class: 'cv-fond' }), ...B);
  }
  function fleches(e) {
    const k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key], b = e.target.closest('[data-x]');
    if (!k || !b) return;
    e.preventDefault();
    let x = +b.dataset.x, y = +b.dataset.y, v;
    do v = en(x += k[0], y += k[1]); while (v && v.disabled);
    if (v) { b.tabIndex = -1; v.tabIndex = 0; v.focus({ preventScroll: true }); }
  }

  /* ---------- planche à clous, coloriage ---------- */
  const touches = libre => (x, y) => ({ 'aria-pressed': 'false', disabled: !libre(x, y), on: { click: () => {
    if (!api.actif()) return;
    if (it.kind === 'geoplan') sel = sel === `${x},${y}` ? '' : `${x},${y}`; else peintes[peintes.has(`${x}${y}`) ? 'delete' : 'add'](`${x}${y}`);
    ctx.audio.tap(); peint();
  } } });
  function peint() {
    const d = it.data, g = it.kind === 'geoplan';
    fond(g ? planche(d, sel, fini, aide) : voile(d, d.forme === 'copie' ? [...peintes] : [...d.pleins, ...d.sur, ...peintes]));
    for (const b of tous('[data-x]')) b.setAttribute('aria-pressed', g ? sel === `${b.dataset.x},${b.dataset.y}` : peintes.has(b.dataset.x + b.dataset.y));
  }
  function clous(d) {
    const droite = /perp|para/.test(d.forme), pris = (droite ? d.fixes.slice(2) : d.fixes).map(String), R = d.cercle, bord = [];
    if (R) for (let i = 0; i < d.L * d.H; i++) { const p = [i % d.L, Math.floor(i / d.L)]; if ((p[0] - R.c[0]) ** 2 + (p[1] - R.c[1]) ** 2 === R.r2) bord.push(p); }
    return plateau(d, (pris.length ? `${droite ? 'Deux points de la droite d, puis le point A' : d.forme === 'distance' ? 'Le point O, puis le point A' : 'Déjà pris'} : ${lieux(d.fixes)}. ` : '') + (R ? `Un cercle passe par : ${lieux(bord)}.` : ''), touches((x, y) => !pris.includes(`${x},${y}`)));
  }
  function coloriage(d) {
    /* du côté déjà colorié et sur l'axe, rien à toucher */
    const cote = ([x, y]) => Math.sign({ vertical: 2 * x - d.L + 1, horizontal: 2 * y - d.H + 1, diagonale: x - y, autre: +x + +y - d.L + 1 }[d.forme]), copie = d.forme === 'copie';
    const axe = { vertical: 'debout, au milieu', horizontal: 'couché, au milieu', diagonale: 'part du coin en haut à gauche', autre: 'part du coin en bas à gauche' }[d.forme];
    const p = plateau(d, `${copie ? 'Le modèle' : `L’axe : ${axe}. Cases coloriées`} : ${lieux(d.pleins.concat(d.sur))}.`, touches((x, y) => copie || cote([x, y]) === -cote(d.pleins[0])));
    return copie ? h('div', { class: 'cv-duo' }, h('div', { class: 'cv-modele', html: voile(d, d.pleins) }), p) : p;
  }

  /* ---------- chemins ---------- */
  function route(d) {
    const ici = `Le cerf-volant est ${lieu(d.de)}, le nez ${VERS[d.sens]}.`;
    if (d.forme === 'arrivee') return h('div', { class: 'cv-route', style: `--rangs:${Math.ceil(d.ordres.length / 2)}` }, h('ol', { class: 'cv-ordres' }, ...d.ordres.map(ordre).map(t => h('li', { class: 'cv-ordre' }, fleche(t), t))), plateau(d, ici, (x, y, i) => slot(i)));
    return h('div', { class: 'cv-route est-ordre' }, plateau(d, `${ici} Son chemin passe par : ${lieux(d.chemin.slice(1))}.`), h('div', { class: 'cv-suite' }, ...it.answer.map((_, i) => poser(bouton({ class: 'cv-place', on: { click: () => api.onSlot(i) } }), i, '', true))));
  }
  /* une place dans la bande des ordres : son numéro, puis la flèche et le nombre de cases */
  function poser(b, i, t, fige) { b.dataset.case = t; b.disabled = fige; b.setAttribute('aria-label', `Ordre ${i + 1} : ${t || 'vide'}`); clear(b).append(...(t ? [fleche(t), t.replace(/\D/g, '')] : [String(i + 1)])); return b; }

  /* ---------- ce qu'on regarde ---------- */
  function regarder(d) {
    const montre = fini && it.ui === 'choix', c = COUL[tissage.c], pts = it.kind === 'axe' && d.traits.map(t => t[0]);
    switch (it.kind) {
      case 'figure': case 'tous': return cartes(d.pieces.map(p => [carre(piece(p)), decrit(p.pts)]), it.kind === 'tous');
      case 'angle': return it.ui === 'phrase' ? cartes(d.liste.map(a => [angle(a, aide), deAngle(a)])) : seul(angle(d.liste[0], aide), deAngle(d.liste[0]));
      case 'droites': return d.forme === 'cartes' ? cartes(d.liste.map(l => [carte(l, fini), croise(l)])) : seul(cercle(d, montre ? it.answer : '?'), `Un cercle : son ${d.donne === 'rayon' ? 'rayon' : 'diamètre'} mesure ${d.v} centimètres.`);
      case 'patron': return cartes(d.liste.map(R => [patron(R), 'faces : ' + R.map(r => lieu(r) + (r[2] * r[3] > 1 ? `, ${r[2]} sur ${r[3]}` : '')).join(' ; ')]));
      case 'solide': return d.forme === 'objets' ? cartes(d.objets.map(o => [objet(o), OBJETS[o][1]])) : d.forme === 'solides' ? cartes(d.liste.map((x, i) => [solide(x, COUL[habits[(n + i) % 6].c], d.caches), FACES[x.s] || '2 triangles et 3 rectangles'])) : seul(solide(d, c, d.caches || aide || montre, montre && d.forme === 'compter' && d.quoi), 'Un solide');
      case 'sommets': return seul(figure(d.pts, tissage, montre && d.quoi), 'Une figure : ' + (d.quoi === 'droits' ? angles(d.pts).map(a => 'un angle ' + ouvre(a)) : d.pts.map(() => 'un côté')).join(', '));
      case 'cubes': return seul(empile(d.h, d.boite, montre), `Des piles de cubes, du fond vers l’avant : ${[...d.h].reverse().map(r => r.join(', ')).join(' ; ')}.${d.boite ? ` La boîte : ${d.boite.join(' sur ')}.` : ''}`, 'est-large');
      case 'axe': return d.forme === 'lignes' ? h('div', { class: 'cv-cible' }, seul(lignes(d, tissage, fini ? it.answer : -1), 'Une figure : ' + decrit(pts)), ...bouts(d).map((p, i) => bouton({ class: 'cv-lettrine', 'aria-label': `ligne ${'ABCD'[i]}, ${passe(d, pts, i)}`, style: `left:${p[0]}%;top:${p[1]}%`, ...slot(i) }, 'ABCD'[i])))
        : seul(pliage(d, tissage, montre ? axes(d.traits) : []), d.lettre ? `La lettre ${d.lettre} majuscule` : 'Une figure : ' + decrit(pts));
      case 'qui': return portrait(d, c, montre);
      case 'chemin': return route(d);
      default: return it.kind === 'geoplan' ? clous(d) : coloriage(d);
    }
  }
  /* par où passe une ligne : des sommets, des milieux de côtés, ou rien de remarquable */
  function passe(d, pts, i) {
    const a = d.lignes[i] * Math.PI / 180, sur = L => L.filter(p => Math.abs((p[0] - d.c[0]) * Math.sin(a) - (p[1] - d.c[1]) * Math.cos(a)) < 1.5).length;
    return `sommets : ${sur(pts)}, milieux de côtés : ${sur(d.traits.map(t => entre(...t)))}`;
  }
  /* le portrait, et le cerf-volant mystère que la réponse dévoile */
  function portrait(d, c, montre) {
    const f = FORMES[d.dessin], vu = !d.texte || montre ? (d.dessin === 'disque' ? carre(piece({ f: 'disque', ...tissage })) : f ? figure(pose(f(ctx.rng), d.texte ? 0 : 45), tissage) : solide({ s: d.dessin, dims: { cube: [1, 1, 1], pave: [2, 1.2, 1], tente: [1.3, 1.8, 1.1] }[d.dessin] || [1.2, 1.2, 1.5] }, c, it.A >= 2)) : carre(P(trace(VOILE), PAPIER, 'stroke-dasharray="7 7"') + mot([50, 42], '?', 38));
    return h('div', { class: 'cv-portrait' }, d.texte && h('p', { class: 'cv-dit' }, F(d.texte)), seul(vu, d.texte && !montre ? 'Un cerf-volant mystère' : 'La figure'));
  }

  /* ---------- le ciel ---------- */
  /* la pièce trouvée (ou un cerf-volant du même tissu) s'envole de `de` jusqu'à sa place */
  function envole(p, de) {
    const k = h('i', { class: 'cv-vol', style: PLACES[n % PLACES.length].map((v, i) => `--${'xyuvab'[i]}:${v}`).join(';'), html: volant(p) }), a = de && de.getBoundingClientRect();
    if (ciel.children.length >= PLACES.length) ciel.firstChild.remove();
    ciel.append(k); relie();
    if (!a || api.reduced()) return;
    vole(k, a, 1100, 180);
    ctx.motion.pop(pet, { scale: 1.09, dur: 460, delay: 140 });
  }
  /* de l'endroit `a` à sa place, en se balançant */
  function vole(k, a, duration, delay) {
    const b = k.getBoundingClientRect(), x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2, s = Math.min(3, a.height / b.height);
    k.animate([{ transform: `translate(${x}px, ${y}px) scale(${s})` }, { transform: `translate(${x * 0.55 + 18}px, ${y * 0.45}px) scale(${(s + 1) / 2}) rotate(9deg)`, offset: 0.5 }, { transform: 'none' }], { duration, delay, easing: 'cubic-bezier(.35, .1, .3, 1)', fill: 'backwards' });
  }
  /* les ficelles, du compagnon à chaque cerf-volant */
  function relie() {
    const m = ctx.petAnchors().mouth, w = pet.offsetWidth / 100, x = pet.offsetLeft + w * m[0], y = pet.offsetTop + w * m[1];
    fils.innerHTML = `<svg width="${el.clientWidth}" height="${el.clientHeight}">${[...ciel.children].map(k => { const r = k.offsetWidth / 2, a = k.offsetLeft + r, b = k.offsetTop + r; return P(`M${n2(x)},${n2(y)}Q${n2(x + (a - x) * 0.7)},${n2(y - (y - b) * 0.35)} ${a},${b}`, 'none', `stroke="${TRAIT}" stroke-width="1.5" stroke-opacity=".55"`); }).join('')}</svg>`;
  }
  const veille = typeof ResizeObserver === 'function' ? new ResizeObserver(relie) : null;
  if (veille) veille.observe(el);

  function dresse() {
    clear(haut).append(regarder(it.data));
    el.className = `ex-scene cv is-${it.kind} a-${it.data.forme} en-${it.ui}`;
    if (it.kind === 'geoplan' || it.kind === 'symetrie') peint(); else if (it.kind === 'chemin') cours();
    relie();
  }
  const cours = () => { const d = it.data, K = etapes(d); fond(trajet(d, fini || d.forme === 'ordre' ? d.chemin : [], fini ? K.at(-1) : K[0], aide && !fini)); return K; };
  const rate = b => { b.classList.add('is-miss'); b.disabled = true; };
  return {
    el, target: haut,
    show(c) { it = c.item; sel = ''; peintes = new Set(); fini = aide = false; coche.vide(); tissage = habits[++n % 6]; dresse(); },
    valeur() {
      if (it.kind === 'tous') return coche.valeur();
      if (it.kind === 'geoplan') return sel && (it.data.bons.includes(sel) ? it.answer : sel);      /* toute réponse exacte est la bonne */
      return it.kind === 'symetrie' ? [...peintes].sort().join(' ') : undefined;
    },
    miss(c, v) {
      aide = true;
      if (it.kind === 'tous') coche.trie(haut, rangs(it.answer));
      else if (it.kind === 'geoplan') { rate(en(...sel.split(','))); sel = ''; peint(); }
      else if (it.kind === 'symetrie') { for (const s of [...peintes]) if (!it.answer.split(' ').includes(s)) { peintes.delete(s); rate(en(...s)); } peint(); }
      else rate(q(`[data-rang="${v}"]`));
    },
    hint() {
      aide = true;
      if (it.kind === 'chemin') cours(); else if (it.kind === 'geoplan') peint();
      else if (it.kind === 'angle') tous('.cv-carte, .cv-seul').forEach((x, i) => { x.innerHTML = angle(it.data.liste[i], true); });
      else if (it.data.s) dresse();
    },
    /* les ordres posés, chacun à sa place */
    fill(c) { tous('[data-case]').forEach((b, i) => { const t = it.data.tuiles[c.placed[i]] || ''; poser(b, i, t, !t); }); },
    done(c) {
      const d = it.data, bon = it.answer, R = it.kind === 'tous' ? rangs(bon) : [bon];
      fini = true;
      if (it.kind === 'geoplan') { if (!d.bons.includes(sel)) sel = bon; peint(); }
      else if (it.kind === 'symetrie') { peintes = new Set(bon.split(' ')); peint(); }
      else if (it.kind === 'chemin') {
        const K = cours();
        tous('[data-case]').forEach((b, i) => poser(b, i, bon[i], true).classList.add('is-right'));
        if (!api.reduced()) q('.cv-cerf').animate(K.map(k => ({ transform: place(k) })), { duration: Math.min(1700, 170 * K.length) });      /* il suit les ordres, une case après l'autre */
      } else if (it.ui === 'choix') dresse();
      else {
        const b = tous('[data-rang]')[bon];
        if (it.kind === 'droites') b.innerHTML = carte(d.liste[bon], true); else if (it.kind === 'axe') q('.cv-seul').innerHTML = lignes(d, tissage, bon);
      }
      haut.firstChild.classList.add('est-fini');
      for (const b of tous('[data-rang]')) { b.classList.toggle('is-right', R.includes(+b.dataset.rang)); if (it.kind === 'tous') b.setAttribute('aria-pressed', R.includes(+b.dataset.rang)); }
      for (const b of tous('[data-x]')) b.disabled = true;
      const vedette = q('.is-right .cv-svg, .cv-plateau .cv-svg, .cv-seul .cv-svg');
      if (!api.reduced() && it.kind !== 'chemin') ctx.motion.pop(vedette, { scale: 1.05, dur: 360 });
      if (c.state === 'done' && !c.suite) envole(d.pieces ? d.pieces[R[0]] : it.kind === 'symetrie' ? { c: d.c, m: d.m } : tissage, vedette);
    },
    /* la partie est finie : l'atelier s'efface, et les cerfs-volants prennent tout le ciel */
    leave() {
      const m = ctx.manche.state, K = [...ciel.children];
      if (!K.length || m.reports < m.count) return 0;
      const A = K.map(k => k.getBoundingClientRect());
      el.classList.add('est-parti');
      K.forEach((k, i) => vole(k, A[i], 1000, 40 * i));
      relie(); ctx.audio.whoosh(); ctx.motion.pop(pet, { scale: 1.12, dur: 600 });
      return 1900;
    },
    destroy() { if (veille) veille.disconnect(); }
  };
};

export default defineGame({ id: 'cerfs', title: 'L’Atelier des cerfs-volants', icon: '📐', axes: ['ma.geo'], css: 'css/games/cerfs.css' }, scene);
