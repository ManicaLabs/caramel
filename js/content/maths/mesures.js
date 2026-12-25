/* ============ GRANDEURS ET MESURES — axe 'ma.mesures' · jeu « La Grange aux mesures » (v2.19, CDC v2 §4.1) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe pour (A, graine), pour tout A ∈ [0 ; 5,6] ; le tirage est
   celui de nombres.js (`moteur`) ; opts : avoid, kind, notion, locked.

   ---------- SOURCES (relues le 24/12/2026) ----------
   Mathématiques, cycle 2 (BO n°41 du 31/10/2024, annexe 4) et cycle 3 (BO n°16 du 17/04/2025, annexe 2), « Grandeurs et mesures » :
   l'ANNÉE est fixée, pas la période (src 'annee' ; l'ordre dans l'année est le nôtre).
   CP : long, court, lourd, léger ; règle en cm ; m et cm, 1 m = 100 cm ; masses comparées sans unité, pas de contenance.
   CE1 : km, 1 km = 1 000 m ; g et kg, 1 kg = 1 000 g ; choisir l'unité. CE2 : dm, mm, tonne ; L, dL, cL ; périmètre, sans formule.
   CM1 : du mm au km, du mg à la t, du mL à l'hL ; mesures à virgule ; côté manquant ; aires en carreaux et en cm².
   CM2 : cm², dm², m² ; aire du carré et du rectangle.
   Cycle 2 et cours moyen : « les élèves n'utilisent pas de tableaux pour effectuer des conversions » → l'indice et l'explication
   s'appuient toujours sur la relation (« 1 mètre, c'est 100 centimètres »), jamais sur un tableau.
   Monnaie et durées : dans d'autres jeux.

   ---------- ITEM : { …contrat commun, data } ----------
   compare   (phrase, choix) : { forme: 'rubans', sens, rubans: [{ c, de, n }] } en carreaux, toucher un ruban ; { forme: 'paquets', sens, gauche, droite,
                      penche: 'gauche' | 'droite' | '' } (paquets { nom, c, t } : couleur, taille 1 à 3, sans rapport avec la masse) ;
                      { forme: 'etiquettes', objet: 'ruban' | 'chemin' | 'sac' | 'bidon', sens, liste: [{ texte, dit, v }] }, toucher un objet (v : plus petite unité).
   lire      (pave) : { forme: 'regle', objet, de, a, max, unite } en mm (unite 'mm' : règle en millimètres) ;
                      { forme: 'cadran' | 'verre', objet?, max, pas, grand, valeur, div, gradue, unite } → un trait tous les `pas`, un nombre
                      (n / div, en `gradue`) tous les `grand` ; { forme: 'masses', objet, masses (en g), unite } → balance en équilibre.
   regler    (geste) : { forme: 'copie', objet, modele: { de, n }, max } en carreaux ; { forme: 'regle', de, max, cible, pas, unite } en mm ; { forme: 'verre',
                      max, pas, grand, cible, div, gradue } ; answer = ce qu'il faut régler (longueur du ruban, niveau de l'eau).
   peser     (geste) : { objet, n (en g), texte, prises } → toute combinaison de masses qui fait n est bonne ; minimale(n, prises) : la plus courte.
   unite     (choix) : { dessin, phrase } → « Un poney pèse environ 200 ☐ » ; { dessin } seul au CP (choix = trois longueurs). '@pony' : un animal.
   convertir (pave) : { avant, apres, gros, petit, k } → « avant ☐ apres » ; 1 gros = k petit, à montrer avec l'indice.
   perimetre, aire (pave) : { forme: 'carreaux', plan, unite } → rangées de '1' (plein), '0', et A, B, C, D (demi-carreau, angle droit en haut à
                      gauche, en haut à droite, en bas à droite, en bas à gauche) ; { forme: 'cotes', figure: 'polygone' | 'rectangle' | 'carre', pts,
                      cotes (null : non écrit, '?' : cherché), unite, connu? } → connu : le tour ou l'aire, déjà écrit.
   enclos    (geste) : { but: 'tour' | 'aire' | 'deux', n, tour?, L, H, unite } → un rectangle sur une grille L × H ; answer = le tour, l'aire,
                      ou « aire-tour » ; solution { l, h } : un exemple.
   Clé : 'ma.mesures:<kind>:<sujet>[:<variante>]'. */

import { fmtNum, frList } from '../../core/util.js';
import { moteur, qcm } from './nombres.js';

export const axis = 'ma.mesures';
export const KINDS = Object.freeze(['compare', 'lire', 'regler', 'peser', 'unite', 'convertir', 'perimetre', 'aire', 'enclos']);

const N = (at, fam, note, src = 'annee') => ({ at, fam: axis + ':' + fam, src, note });
export const NOTIONS = Object.freeze({
  'ma.mesures:long': N('CP-P1', 'comparer', 'long, court : comparer, reporter une longueur'),
  'ma.mesures:lourd': N('CP-P1', 'comparer', 'lourd, léger : la balance à deux plateaux'),
  'ma.mesures:regle': N('CP-P3', 'regle', 'mesurer, tracer avec une règle en centimètres'),
  'ma.mesures:unites.m': N('CP-P4', 'longueurs', 'mètre ou centimètre : longueurs de référence'),
  'ma.mesures:m.cm': N('CP-P5', 'longueurs', '1 m = 100 cm'),
  'ma.mesures:conv.m': N('CE1-P1', 'longueurs', '1 m et 46 cm = 146 cm'),
  'ma.mesures:kg': N('CE1-P1', 'masses', 'peser en kilogrammes'),
  'ma.mesures:regle.decal': N('CE1-P2', 'regle', 'mesurer sans partir du zéro', 'caramel'),
  'ma.mesures:km': N('CE1-P2', 'longueurs', 'kilomètre, 1 km = 1\u202f000 m ; choisir l’unité'),
  'ma.mesures:g': N('CE1-P3', 'masses', 'peser en grammes ; gramme ou kilogramme'),
  'ma.mesures:cmp.m': N('CE1-P3', 'longueurs', 'comparer 1 m 20 cm et 110 cm'),
  'ma.mesures:kg.g': N('CE1-P4', 'masses', '1 kg = 1\u202f000 g ; comparer 1 kg 300 g et 900 g'),
  'ma.mesures:mille': N('CE2-P1', 'convertir', 'kilomètres en mètres, kilogrammes en grammes'),
  'ma.mesures:mm': N('CE2-P1', 'regle', 'millimètre, 1 cm = 10 mm'),
  'ma.mesures:dm': N('CE2-P2', 'convertir', 'décimètre, 1 m = 10 dm'),
  'ma.mesures:perim': N('CE2-P2', 'perimetre', 'périmètre : la longueur du contour'),
  'ma.mesures:litre': N('CE2-P3', 'contenances', 'litre, décilitre, centilitre'),
  'ma.mesures:perim.rect': N('CE2-P4', 'perimetre', 'périmètre du carré et du rectangle, deux longueurs écrites'),
  'ma.mesures:tonne': N('CE2-P4', 'masses', 'tonne, 1 t = 1\u202f000 kg'),
  'ma.mesures:unites.cm1': N('CM1-P1', 'convertir', 'du mm au km, du mg à la t, du mL à l’hL'),
  'ma.mesures:perim.manque': N('CM1-P2', 'perimetre', 'périmètre connu, côté à trouver'),
  'ma.mesures:aire': N('CM1-P3', 'aire', 'aire : compter les carreaux'),
  'ma.mesures:aire.demi': N('CM1-P4', 'aire', 'aire avec des moitiés de carreau, en cm²'),
  'ma.mesures:virgule1': N('CM1-P5', 'virgule', '3,5 m = 350 cm (dixièmes)'),
  'ma.mesures:virgule2': N('CM2-P1', 'virgule', '2,75 m = 275 cm ; 250 cm = 2,5 m (centièmes)'),
  'ma.mesures:aire.rect': N('CM2-P2', 'aire', 'aire du carré et du rectangle : longueur × largeur'),
  'ma.mesures:aire.perim': N('CM2-P3', 'aire', 'même aire, périmètres différents'),
  'ma.mesures:aire.conv': N('CM2-P4', 'aire', 'cm², dm², m² : 1 m² = 100 dm²')
});
export const FAMILIES = Object.freeze({
  'ma.mesures:comparer': { child: 'à comparer des longueurs et des masses', adult: 'Comparer des longueurs et des masses', icon: '⚖️' },
  'ma.mesures:regle': { child: 'à mesurer avec une règle', adult: 'Mesurer avec une règle (cm, mm)', icon: '📏' },
  'ma.mesures:longueurs': { child: 'les mètres, les centimètres et les kilomètres', adult: 'Unités de longueur (m, cm, km)', icon: '📏' },
  'ma.mesures:masses': { child: 'les grammes et les kilogrammes', adult: 'Masses (g, kg, t)', icon: '⚖️' },
  'ma.mesures:contenances': { child: 'les litres et les centilitres', adult: 'Contenances (L, dL, cL)', icon: '🥛' },
  'ma.mesures:convertir': { child: 'à changer l’unité d’une mesure', adult: 'Convertir des mesures entières', icon: '🔁' },
  'ma.mesures:virgule': { child: 'les mesures avec une virgule', adult: 'Mesures à virgule', icon: '🔁' },
  'ma.mesures:perimetre': { child: 'à calculer le tour d’une figure', adult: 'Périmètre', icon: '🚧' },
  'ma.mesures:aire': { child: 'à calculer une aire', adult: 'Aire', icon: '🟩' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ================= UNITÉS ================= */
const NB = '\u00A0';
/* unité → [nom, valeur dans la plus petite unité de sa grandeur : mm, mg, mL, cm²] */
export const UNITES = {
  mm: ['millimètre', 1], cm: ['centimètre', 10], dm: ['décimètre', 100], m: ['mètre', 1e3], dam: ['décamètre', 1e4], hm: ['hectomètre', 1e5], km: ['kilomètre', 1e6],
  mg: ['milligramme', 1], g: ['gramme', 1e3], kg: ['kilogramme', 1e6], t: ['tonne', 1e9],
  mL: ['millilitre', 1], cL: ['centilitre', 10], dL: ['décilitre', 100], L: ['litre', 1e3], hL: ['hectolitre', 1e5],
  'cm²': ['centimètre carré', 1], 'dm²': ['décimètre carré', 100], 'm²': ['mètre carré', 1e4]
};
const pluriel = nom => nom.split(' ').map(m => m + 's').join(' ');
export const noms = u => pluriel(UNITES[u][0]);
/* à l'écran « 3 m 20 cm » ; à l'oreille « 3 mètres et 20 centimètres », « 1,5 kilomètre » */
export const ecrit = (...parts) => parts.map(([n, u]) => fmtNum(n) + NB + u).join(NB);
export const dit = (...parts) => frList(parts.map(([n, u]) => fmtNum(n) + NB + (n < 2 ? UNITES[u][0] : noms(u))));
const de = u => (u[0] === 'h' ? 'd’' : 'de ') + noms(u);
const K = (u, v) => UNITES[u][1] / UNITES[v][1];
const relation = (u, v) => `${dit([1, u])}, c’est ${dit([K(u, v), v])}`;
const idu = u => u.toLowerCase().replace('²', '2');
const plus = l => l.map(n => fmtNum(n)).join(' plus ');
const rang = (c, pas) => `${c} ${pas === 100 ? 'centième' : 'dixième'}${c > 1 ? 's' : ''}`;      /* 45 centièmes */
const pas10 = n => Math.round(n * 1e4) / 1e4;                    /* 2,3 × 3 = 6,9 et pas 6,8999… */

/* ================= COMPARER ================= */
export const COULEURS = ['rouge', 'bleu', 'jaune', 'vert'];
const CARREAUX = 12;
const rubans = ({ A, rng }) => {
  const long = rng.chance(0.6), ecart = A < 0.4 ? 2 : 1, decale = rng.chance(A < 0.2 ? 0.5 : 0.8);
  let n;
  do n = [0, 0, 0].map(() => rng.int(3, 11)); while (n.some((x, i) => n.some((y, j) => i !== j && Math.abs(x - y) < ecart)));
  const c = rng.sample(COULEURS, 3), liste = n.map((x, i) => ({ c: c[i], de: decale ? rng.int(0, CARREAUX - x) : 0, n: x }));
  const bon = n.indexOf(long ? Math.max(...n) : Math.min(...n)), reste = n.filter((x, i) => i !== bon);
  return { id: `${n.join('-')}:${long ? 'long' : 'court'}`, ui: 'phrase', prompt: `Touche le ruban le plus ${long ? 'long' : 'court'}.`, answer: bon,
    hint: decale ? 'Regarde : ils partent maintenant du même endroit.' : 'Regarde bien où chaque ruban s’arrête.',
    explain: `C’est le ruban ${c[bon]} : il fait ${n[bon]} carreaux. Les autres en font ${reste.join(' et ')}.`,
    data: { forme: 'rubans', sens: long ? 'long' : 'court', rubans: liste, max: CARREAUX } };
};
/* la taille du paquet ne dit rien de sa masse : c'est le plateau qui descend qui compte */
const paquets = ({ rng }) => {
  const [c1, c2] = rng.sample(COULEURS, 2), penche = rng.pick(['gauche', 'droite', 'gauche', 'droite', '']), lourd = rng.chance(0.6);
  const [t1, t2] = penche && rng.chance(0.6) ? (penche === 'gauche' ? [1, 3] : [3, 1]) : [rng.int(1, 3), rng.int(1, 3)];
  const gauche = { nom: 'A', c: c1, t: t1 }, droite = { nom: 'B', c: c2, t: t2 };
  const bon = !penche ? 'pareil' : (penche === 'gauche') === lourd ? 'A' : 'B';
  return { id: `${c1}${t1}-${c2}${t2}:${penche || 'egal'}-${lourd ? 'lourd' : 'leger'}`, ui: 'choix', prompt: `Quel paquet est le plus ${lourd ? 'lourd' : 'léger'} ?`, answer: bon,
    choices: [{ label: 'A', value: 'A', dit: 'le paquet A' }, { label: 'B', value: 'B', dit: 'le paquet B' }, { label: 'pareil', value: 'pareil', dit: 'ils pèsent pareil' }],
    hint: 'Regarde les plateaux : celui du plus lourd descend.',
    explain: !penche ? 'Ils pèsent pareil : les deux plateaux sont à la même hauteur.' : `C’est le paquet ${bon} : son plateau est ${lourd ? 'descendu' : 'monté'}.`,
    data: { forme: 'paquets', sens: lourd ? 'lourd' : 'leger', gauche, droite, penche } };
};

/* v (plus petite unité) écrit dans un style : 'm cm' → [[1, 'm'], [20, 'cm']] ; 'm,' → [[1.2, 'm']] ; null : pas exact */
function exprime(v, style) {
  if (style.endsWith(',')) { const u = style.slice(0, -1); return [[v / UNITES[u][1], u]]; }
  const us = style.split(' '), out = [];
  us.forEach((u, i) => { const k = UNITES[u][1], n = i < us.length - 1 ? Math.floor(v / k) : v / k; v -= n * k; if (n) out.push([n, u]); });
  return out.every(([n]) => Number.isInteger(n)) ? out : null;
}
const OBJET = {
  long: ['ruban', 'Touche le ruban le plus long.', 'Touche le ruban le plus court.'], masse: ['sac', 'Touche le sac le plus lourd.', 'Touche le sac le plus léger.'],
  loin: ['chemin', 'Touche le chemin le plus long.', 'Touche le chemin le plus court.'], eau: ['bidon', 'Touche le bidon qui contient le plus.', 'Touche le bidon qui contient le moins.']
};
/* des mesures proches de b fois k : « 1 m 5 cm », « 150 cm », « 2 m », « 95 cm » */
const autour = (b1, b2, k, p) => rng => {
  const b = k * rng.int(b1, b2), r = rng.int(2, 9);
  return [b, b + k, b + r * p, b + r * p * 10, b + rng.int(1, 9) * p * 10, b - rng.int(1, 4) * p * 10];
};
/* 3,4 m ; 3,15 m ; 3,05 m ; 4 m */
const decimaux = rng => { const b = 100 * rng.int(1, 5); return [b + 10 * rng.int(1, 9), b + 10 * rng.int(1, 8) + rng.int(1, 9), b + 10 * rng.int(1, 8) + rng.int(1, 9), b + rng.int(1, 9), b + 100]; };
/* notion → listes possibles : [grandeur, unité des valeurs, façons d'écrire, tirage, plus grand nombre écrit] */
const ETIQUETTES = {
  'm.cm': [['long', 'cm', ['m', 'cm'], rng => [100 * rng.int(1, 4), 5 * rng.int(3, 19), 5 * rng.int(3, 19), 100 * rng.int(1, 4)], 99]],
  'cmp.m': [['long', 'cm', ['m cm', 'cm'], autour(1, 4, 100, 1), 1000]],
  'kg.g': [['masse', 'g', ['kg g', 'g'], autour(1, 3, 1000, 10), 1000]],
  mille: [['loin', 'm', ['km m', 'm'], autour(1, 4, 1000, 10), 1e4], ['masse', 'g', ['kg g', 'g'], autour(1, 4, 1000, 10), 1e4]],
  dm: [['long', 'mm', ['dm', 'cm', 'mm', 'dm cm'], autour(2, 8, 100, 1), 1e4]],
  litre: [['eau', 'cL', ['L', 'dL', 'cL', 'L dL'], autour(1, 3, 100, 1), 1e4]],
  virgule1: [['long', 'cm', ['m,', 'cm'], rng => { const b = 100 * rng.int(1, 5), r = rng.int(1, 9); return [b + 10 * r, b + r, b + 10 * rng.int(1, 9), b - 10 * rng.int(1, 5), b + rng.int(11, 99)]; }, 1e4],
    ['masse', 'g', ['kg,', 'g'], autour(1, 4, 1000, 10), 1e4]],
  virgule2: [['long', 'cm', ['m,'], decimaux, 1e4], ['eau', 'cL', ['L,', 'cL'], decimaux, 1e4], ['masse', 'g', ['kg,', 'g'], autour(1, 4, 1000, 10), 1e4]]
};
const etiquettes = notion => ({ A, rng }) => {
  const [grandeur, u, styles, tire, max] = rng.pick(ETIQUETTES[notion]), k = UNITES[u][1], n = A < 2 ? 3 : 4, grand = rng.chance(0.6);
  const [objet, qMax, qMin] = OBJET[grandeur], dec = notion === 'virgule1' ? 10 : 100, borne = grand ? Math.max : Math.min;
  let liste, bon;
  for (;;) {
    const vs = rng.sample([...new Set(tire(rng))].filter(v => v > 0), n).map(v => v * k);
    liste = vs.map(v => {
      const f = styles.map(s => (s.endsWith(',') && (v * dec) % UNITES[s.slice(0, -1)][1] ? null : exprime(v, s))).filter(p => p && p.every(([x]) => x <= max));
      const p = f.length && rng.pick(f);
      return p && { texte: ecrit(...p), dit: dit(...p), v, gros: Math.max(...p.map(([x]) => x)), us: p.map(x => x[1]).join() };
    });
    if (liste.some(x => !x) || liste.length < n) continue;
    bon = vs.indexOf(borne(...vs));
    /* le piège : le plus grand nombre écrit (ou, tout en mètres, le nombre le plus long : 3,15 et 3,4) n'est pas la réponse */
    const leurre = x => (styles.length < 2 ? x.texte.length : x.gros), piege = leurre(liste[bon]) !== borne(...liste.map(leurre));
    if ((styles.length < 2 || new Set(liste.map(x => x.us)).size > 1) && (piege || rng.chance(0.2))) break;
  }
  /* la plus petite unité écrite, ou celle où tout devient entier */
  const ecrites = [...new Set(liste.flatMap(x => x.us.split(',')))].sort((x, y) => K(x, y) - 1);
  const petite = liste.every(x => x.v % UNITES[ecrites[0]][1] === 0) ? ecrites[0] : u, haute = ecrites[ecrites.length - 1];
  /* au-delà des nombres de la classe (100 au CP, 1 000 au CE1), on ne convertit pas : plus ou moins d'un mètre ? puis kilogrammes, puis grammes */
  const en = x => x.v / UNITES[petite][1], K1 = K(haute, petite), gros = liste.map(x => Math.floor(en(x) / K1)), pareils = liste.filter((x, i) => gros[i] === gros[bon]);
  const trop = A < 2 && Math.max(...liste.map(en)) > (A < 1 ? 100 : 1000), rival = liste.find((x, i) => i !== bon && !gros[i] === !gros[bon]);
  const compare = !trop ? `. En ${noms(petite)}, on compare ${frList(liste.map(x => fmtNum(en(x))))}.`
    : A >= 1 ? `. On compare les ${noms(haute)} : ${frList(gros)}${pareils.length > 1 ? `, puis les ${noms(petite)} : ${frList(pareils.map(x => en(x) % K1))}` : ''}.`
    : gros[bon] ? ` : ${rival ? `c’est plus que ${rival.dit}, et `.replace(/que 1\s/, 'qu’un ') : ''}${liste.filter((x, i) => !gros[i]).map(en).join(' ou ')} centimètres, c’est moins d’un mètre.`
    : ` : c’est moins d’un mètre${rival ? `, et moins que ${rival.dit}` : ''}.`;
  return { id: `${liste.map(x => x.v / k).join('-')}:${idu(u)}-${grand ? 'max' : 'min'}`, ui: 'phrase', prompt: grand ? qMax : qMin,
    say: `${grand ? qMax : qMin} ${liste.map((x, i) => (i === n - 1 ? 'ou ' : '') + x.dit).join(', ')} ?`, answer: bon,
    hint: !trop ? `Mets tout en ${noms(petite)}. ${relation(haute, petite)}.` : `${relation(haute, petite)}. ${A < 1 ? 'Quels rubans font moins d’un mètre ?' : `Compare d’abord les ${noms(haute)}, puis les ${noms(petite)}.`}`,
    explain: `C’est ${liste[bon].dit}${compare}`,
    data: { forme: 'etiquettes', objet, sens: grand ? 'max' : 'min', liste: liste.map(({ texte, dit: d, v }) => ({ texte, dit: d, v })) } };
};

/* ================= LIRE UN INSTRUMENT ================= */
/* ce que l'on mesure : [nom, pronom] */
export const CHOSES = {
  crayon: ['le crayon', 'il'], carotte: ['la carotte', 'elle'], plume: ['la plume', 'elle'], clou: ['le clou', 'il'], ruban: ['le ruban', 'il'],
  sac: ['le sac', 'il'], citrouille: ['la citrouille', 'elle'], fromage: ['le fromage', 'il'], miel: ['le pot de miel', 'il']
};
const LONGS = ['crayon', 'carotte', 'plume', 'clou'];
/* masses plausibles, en grammes : la masse est tirée d'abord, puis un objet qui peut la peser */
const LOURDS = { sac: [0, Infinity], citrouille: [1000, 10000], fromage: [100, 2000], miel: [250, 1000] };
const lourd = (rng, g) => rng.pick(Object.keys(LOURDS).filter(o => g >= LOURDS[o][0] && g <= LOURDS[o][1]));
const majuscule = s => s[0].toUpperCase() + s.slice(1);
/* un objet posé sur une règle : u = 'cm' ou 'mm' ; decale : il ne part pas du zéro */
const regle = (u, decale) => ({ rng }) => {
  const objet = rng.pick(LONGS), [nom, il] = CHOSES[objet], mm = u === 'mm';
  let n, d;
  do {
    n = mm ? 10 * rng.int(1, 5) + rng.int(1, 9) : 10 * rng.int(2, decale ? 9 : 12);
    d = decale ? 10 * rng.int(1, 6) : 0;
  } while (n + d > 120 || n === d);
  const a = n + d, r = n / 10, [p, q] = [Math.floor(n / 10), n % 10];
  return { id: `${objet}${mm ? n + 'mm' : r}${d ? ':de' + d / 10 : ''}`, ui: 'pave', prompt: `Combien mesure ${nom} ?`,
    say: `Combien ${de(u)} mesure ${nom} ?`, answer: mm ? n : r,
    hint: mm ? 'Chaque petit trait, c’est 1 millimètre. D’un nombre au suivant, il y en a 10.'
      : d ? `${majuscule(nom)} ne part pas du zéro. Compte les centimètres d’un bout à l’autre.` : `${majuscule(nom)} part du zéro. Regarde le nombre à l’autre bout.`,
    explain: mm ? `${dit([p, 'cm'], [q, 'mm'])} : ${10 * p} plus ${q}, cela fait ${dit([n, 'mm'])}.`
      : d ? `${majuscule(il)} va de ${d / 10} à ${a / 10} : ${a / 10} moins ${d / 10}, cela fait ${dit([r, 'cm'])}.` : `${majuscule(il)} va de 0 à ${r} : ${il} mesure ${dit([r, 'cm'])}.`,
    data: { forme: 'regle', objet, de: d, a, max: mm ? 70 : 120, unite: u } };
};

/* cadran et verre : max, un trait tous les pas, un nombre tous les grand ; les nombres sont écrits en `gradue` (n / div) */
const GRADUES = {
  kg: [{ max: 10, pas: 1, grand: 2, gradue: 'kg' }, { max: 20, pas: 1, grand: 5, gradue: 'kg' }],
  g: [{ max: 1000, pas: 50, grand: 200, gradue: 'g' }, { max: 500, pas: 50, grand: 100, gradue: 'g' }, { max: 1000, pas: 100, grand: 500, gradue: 'g' }],
  mille: [{ max: 5000, pas: 100, grand: 1000, div: 1000, gradue: 'kg', unite: 'g' }],
  virgule1: [{ max: 5, pas: 0.1, grand: 1, gradue: 'kg' }],
  litre: [{ max: 10, pas: 1, grand: 2, gradue: 'dL' }, { max: 100, pas: 10, grand: 50, gradue: 'cL' }, { max: 100, pas: 5, grand: 20, gradue: 'cL' }],
  'unites.cm1': [{ max: 500, pas: 50, grand: 100, gradue: 'mL' }, { max: 250, pas: 10, grand: 50, gradue: 'mL' }]
};
/* la valeur visée : rarement sur un nombre écrit, jamais un seul trait ni le bord */
function vise(rng, { max, pas, grand }) {
  const T = Math.round(max / pas), g = Math.round(grand / pas);
  let t;
  do t = rng.int(2, T - 1); while (t % g === 0 && !rng.chance(0.15));
  return pas10(t * pas);
}
function pisteTraits({ pas, grand, div = 1, gradue, unite = gradue }, v) {
  const bas = pas10(Math.floor(v / grand + 1e-9) * grand), n = Math.round((v - bas) / pas), f = x => fmtNum(x / div);
  const trait = pas === 0.1 ? 'un dixième de kilogramme' : dit([pas, unite]);
  return n ? { hint: `Regarde entre ${f(bas)} et ${f(bas + grand)} : d’un trait à l’autre, il y a ${trait}.`,
    explain: `${n > 1 ? `${n} traits` : 'Un trait'} après ${div > 1 && bas ? dit([bas / div, gradue]) : f(bas)}, et chaque trait vaut ${trait} : ${dit([v, unite])}.` }
    : { hint: 'Lis le nombre qui est écrit juste en face.', explain: `C’est juste en face du ${f(v)} : ${dit([v, unite])}.` };
}
const cadran = notion => ({ rng }) => {
  const g = rng.pick(GRADUES[notion]), v = vise(rng, g), unite = g.unite || g.gradue, objet = lourd(rng, v * K(unite, 'g'));
  return { id: `${objet}${v}:${idu(g.gradue)}${g.max}`, ui: 'pave', prompt: `Combien pèse ${CHOSES[objet][0]} ?`, say: `Combien ${de(unite)} pèse ${CHOSES[objet][0]} ?`, answer: v, ...pisteTraits(g, v),
    data: { forme: 'cadran', objet, valeur: v, div: 1, ...g, unite, ...(g.pas < 1 ? { decimal: true } : {}) } };
};
const verre = notion => ({ rng }) => {
  const g = rng.pick(GRADUES[notion]), v = vise(rng, g);
  return { id: `eau${v}:${idu(g.gradue)}${g.max}`, ui: 'pave', prompt: 'Combien d’eau y a-t-il ?', say: `Combien ${de(g.gradue)} d’eau y a-t-il ?`, answer: v, ...pisteTraits(g, v),
    data: { forme: 'verre', valeur: v, div: 1, ...g, unite: g.gradue } };
};
/* balance en équilibre : ajouter les masses posées (en grammes) */
const masses = (jeu, unite) => ({ rng }) => {
  const m = rng.sample(jeu, rng.int(2, unite === 'kg' ? 3 : 4)).sort((x, y) => y - x);
  if (unite === 'g' && jeu[0] >= 1000 && m[0] < 1000) m[0] = 1000;
  const k = K(unite, 'g'), n = m.reduce((s, x) => s + x, 0) / k, objet = lourd(rng, n * k);
  return { id: `${objet}${n}:${m.join('-')}`, ui: 'pave', prompt: `Combien pèse ${CHOSES[objet][0]} ?`, say: `La balance est droite. Combien ${de(unite)} pèse ${CHOSES[objet][0]} ?`, answer: n,
    hint: m[0] >= 1000 && k === 1 ? `Ajoute toutes les masses. ${relation('kg', 'g')}.` : 'Les plateaux sont à la même hauteur : ajoute toutes les masses.',
    explain: `${plus(m.map(x => x / k))}, cela fait ${dit([n, unite])}.`, data: { forme: 'masses', objet, masses: m, unite } };
};

/* ================= RÉGLER : tirer le ruban, verser l'eau ================= */
const copie = ({ A, rng }) => {
  const objet = rng.pick(LONGS), n = rng.int(3, 11), d = rng.chance(A < 0.2 ? 0.4 : 0.8) ? rng.int(1, CARREAUX - n) : 0, nom = CHOSES[objet][0];
  return { id: `${objet}${n}:de${d}`, ui: 'geste', prompt: `Tire le ruban : aussi long que ${nom}.`, answer: n,
    hint: `Compte les carreaux sous ${nom}. Il en faut autant pour le ruban.`, explain: `${majuscule(nom)} et le ruban ont la même longueur : ${n} carreaux.`,
    data: { forme: 'copie', objet, modele: { de: d, n }, max: CARREAUX } };
};
const etire = (u, decale) => ({ rng }) => {
  const mm = u !== 'cm';
  let n, d;
  do { n = mm ? 10 * rng.int(1, 5) + rng.int(1, 9) : 10 * rng.int(3, decale ? 9 : 12); d = decale ? 10 * rng.int(1, 6) : 0; } while (n + d > 120 || n === d);
  const [p, q] = [Math.floor(n / 10), n % 10], m = u === 'mm' ? [n, 'mm'] : [n / 10, 'cm'];
  return { id: `r${n}${mm ? u.replace(',', 'v') : ''}${d ? ':de' + d / 10 : ''}`, ui: 'geste', prompt: `Fais un ruban de ${ecrit(m)}.`, say: `Fais un ruban de ${dit(m)}.`, answer: n,
    hint: u === 'mm' ? 'Dans 1 centimètre, il y a 10 millimètres. Cherche d’abord les centimètres.' : u === 'cm,' ? 'Chaque petit trait, c’est un dixième de centimètre.'
      : d ? `Le ruban part du ${d / 10}. Compte les centimètres à partir de là.` : 'Le ruban part du zéro. Tire-le jusqu’au bon nombre.',
    explain: u === 'mm' ? `${dit([n, 'mm'])}, c’est ${dit([p, 'cm'], [q, 'mm'])}.` : u === 'cm,' ? `${majuscule(dit(m))}, c’est ${dit([p, 'cm'])} et ${q} petit${q > 1 ? 's' : ''} trait${q > 1 ? 's' : ''}.`
      : `Le ruban va de ${d / 10} à ${(d + n) / 10} : il mesure ${dit(m)}.`,
    data: { forme: 'regle', de: d, max: mm ? 70 : 120, cible: n, pas: mm ? 1 : 10, unite: mm ? 'mm' : 'cm' } };
};
/* verser : la consigne parle parfois une autre unité que le verre (3 dL dans un verre en cL, un demi-litre) */
const verser = notion => ({ rng }) => {
  const g = rng.pick(GRADUES[notion]), u = g.gradue, gros = { cL: 'dL', mL: 'cL' }[u];
  let v = vise(rng, g);
  const demi = g.max === 100 && rng.chance(0.2), autre = !demi && gros && v % K(gros, u) === 0 && rng.chance(0.7);
  if (demi) v = 50;
  const m = autre ? [v / K(gros, u), gros] : [v, u], t = pisteTraits(g, v);
  return { id: `eau${v}:${idu(u)}${g.max}${demi ? '-demi' : autre ? '-' + idu(gros) : ''}`, ui: 'geste', prompt: demi ? 'Verse un demi-litre d’eau.' : `Verse ${ecrit(m)} d’eau.`,
    say: demi ? 'Verse un demi-litre d’eau.' : `Verse ${dit(m)} d’eau.`, answer: v,
    hint: demi ? `${relation('L', 'cL')}. Il en faut la moitié.` : autre ? `${relation(gros, u)}. Lis bien l’unité du verre.` : t.hint,
    explain: demi ? 'La moitié de 100, c’est 50 : un demi-litre, c’est 50 centilitres.' : autre ? `${dit(m)}, c’est ${m[0]} fois ${K(gros, u)} : ${dit([v, u])}.` : t.explain,
    data: { forme: 'verre', cible: v, div: 1, ...g } };
};

/* ================= PESER : équilibrer la balance ================= */
/* la plus petite collection de masses qui fait n (prises dans l'ordre décroissant, 5 - 2 - 1 : prendre toujours la plus grosse) */
export const minimale = (n, prises) => prises.flatMap(p => { const k = Math.floor(n / p); n -= k * p; return Array(k).fill(p); });
/* « 2 fois 1 kilogramme, puis 50 grammes » : avec « et », on lirait 2 fois 1 kg 50 g */
const direMasses = m => [...new Set(m)].map(g => { const n = m.filter(x => x === g).length; return (n > 1 ? n + ' fois ' : '') + dit(g >= 1000 ? [g / 1000, 'kg'] : [g, 'g']); }).join(', ').replace(/, ([^,]*)$/, ', puis $1');
const KG = [5000, 2000, 1000], G = [500, 200, 100, 50], KGG = [1000, 500, 200, 100, 50];
/* tirage → [masse en g, prises, écriture] */
const PESEES = {
  kg: rng => [1000 * rng.int(3, 14), KG, n => [[n / 1000, 'kg']]],
  g: (rng, A) => (A >= 1.6 && rng.chance(0.5) ? [10 * rng.int(6, 49), [200, 100, 50, 20, 10], n => [[n, 'g']]] : [50 * rng.int(3, 19), G, n => [[n, 'g']]]),
  'kg.g': rng => [1000 * rng.int(1, 3) + 50 * rng.int(1, 19), KGG, n => [[Math.floor(n / 1000), 'kg'], [n % 1000, 'g']]],
  mille: rng => [1000 * rng.int(1, 3) + (rng.chance(0.3) ? 50 : 50 * rng.int(2, 19)), KGG, n => [[n, 'g']]],
  virgule1: rng => [100 * rng.pick([rng.int(3, 9), rng.int(11, 19), rng.int(21, 39)]), [1000, 500, 200, 100], n => [[n / 1000, 'kg']]],
  virgule2: rng => [50 * (2 * rng.int(1, 34) + 1), KGG, n => [[n / 1000, 'kg']]]
};
const peser = notion => ({ A, rng }) => {
  let n, prises, forme;
  do [n, prises, forme] = PESEES[notion](rng, A); while (minimale(n, prises).length < 2 || minimale(n, prises).length > 7);
  const objet = lourd(rng, n), nom = CHOSES[objet][0], m = forme(n), min = minimale(n, prises), kg = notion === 'kg', e = Math.floor(n / 1000), pas = n % 100 ? 100 : 10;
  return { id: `${objet}${n}:${notion.replace(/\./g, '')}`, ui: 'geste', prompt: 'Équilibre la balance.', say: `${majuscule(nom)} pèse ${dit(...m)}. Équilibre la balance.`, answer: n,
    hint: notion === 'virgule1' ? `Un dixième de kilogramme, c’est 100 grammes.` : notion === 'virgule2' ? `Un centième de kilogramme, c’est 10 grammes.`
      : notion === 'mille' ? `${relation('kg', 'g')}. Pose d’abord les kilogrammes.` : 'Pose d’abord une grosse masse, sans dépasser. Puis complète.',
    explain: kg ? `${plus(min.map(x => x / 1000))}, cela fait ${dit(...m)}.`
      : /^virgule/.test(notion) && n % 1000 ? `${dit(...m)}, c’est ${e ? dit([e, 'kg']) + ' et ' : ''}${rang(n % 1000 * pas / 1000, pas)}, donc ${dit([n, 'g'])} : ${plus(min)}.`
      : `${majuscule(direMasses(min))} : cela fait ${dit(...m)}.`,
    data: { objet, n, texte: ecrit(...m), prises } };
};

/* ================= CHOISIR L'UNITÉ ================= */
/* CP, trois longueurs en centimètres : [dessin, question, bonne, fausses, explication] ; ordres de grandeur courants */
const TAILLES = [
  ['crayon', 'Combien mesure un crayon ?', 15, [100, 1500], 'Un crayon mesure environ 15 centimètres : il tient dans la main.'],
  ['gomme', 'Combien mesure une gomme ?', 4, [40, 400], 'Une gomme mesure environ 4 centimètres : elle est petite comme ton pouce.'],
  ['cahier', 'Quelle est la hauteur d’un cahier ?', 22, [2, 200], 'Un cahier mesure environ 22 centimètres : il entre dans le cartable.'],
  ['carotte', 'Combien mesure une carotte ?', 18, [2, 200], 'Une carotte mesure environ 18 centimètres : elle tient dans la main.'],
  ['lit', 'Quelle est la longueur d’un lit ?', 200, [20, 2000], 'Un lit mesure environ 2 mètres : un adulte peut s’y allonger.'],
  ['porte', 'Quelle est la hauteur d’une porte ?', 200, [20, 2000], 'Une porte mesure environ 2 mètres : un adulte passe dessous.'],
  ['arbre', 'Quelle est la hauteur d’un grand arbre ?', 800, [8, 80], 'Un grand arbre mesure environ 8 mètres, comme 4 portes l’une sur l’autre.'],
  ['camion', 'Quelle est la longueur d’un camion ?', 1000, [10, 100], 'Un camion mesure environ 10 mètres, comme 5 lits bout à bout.'],
  ['@giraffe', 'Quelle est la hauteur d’une girafe ?', 500, [5, 50], 'Une girafe mesure environ 5 mètres : elle mange les feuilles des arbres.'],
  ['@chick', 'Quelle est la hauteur d’un poussin ?', 8, [100, 800], 'Un poussin mesure environ 8 centimètres : il tient dans la main.'],
  ['@horse', 'Quelle est la longueur d’un cheval ?', 200, [20, 2000], 'Un cheval mesure environ 2 mètres de long, comme un lit.']
];
const taille = ({ rng }) => {
  const [dessin, prompt, v, faux, explain] = rng.pick(TAILLES), m = x => (x < 100 ? [x, 'cm'] : [x / 100, 'm']);
  const choix = x => ({ label: ecrit(m(x)), value: x, dit: dit(m(x)) });
  return { id: idu(dessin.replace('@', '')), ui: 'choix', prompt, answer: v, choices: qcm(rng, choix(v), faux.map(choix)), explain,
    hint: 'Un doigt est large de 1 centimètre. Un très grand pas mesure 1 mètre.', data: { dessin } };
};
const REPERES = {
  km: '1 centimètre : la largeur d’un doigt. 1 mètre : un grand pas. 1 kilomètre : un quart d’heure à pied.',
  g: '1 gramme : un trombone. 1 kilogramme : une brique de lait.',
  mm: '10 millimètres, c’est 1 centimètre : la largeur d’un doigt. 1 mètre : un grand pas.',
  litre: '1 centilitre : deux petites cuillères. 1 litre : une carafe d’eau.',
  tonne: '1 gramme : un trombone. 1 kilogramme : une brique de lait. 1 tonne : une petite voiture.',
  goutte: '1 millilitre : 20 gouttes. 1 centilitre : deux petites cuillères. 1 litre : une carafe d’eau.',
  mL: '1 litre, c’est une carafe d’eau. C’est aussi 100 centilitres, ou 1\u202f000 millilitres.',
  hL: '1 centilitre : deux petites cuillères. 1 litre : une carafe d’eau. 1 hectolitre : 100 litres.',
  mg: '1 gramme : un trombone, ou 1\u202f000 milligrammes. 1 kilogramme : une brique de lait.',
  aire: '1 centimètre carré : un ongle. 1 décimètre carré : une main. 1 mètre carré : une petite table.'
};
/* notion → [dessin, début de phrase, nombre, unité, autres unités, repère, fin de l'explication] ; une seule unité est raisonnable */
const PHRASES = {
  km: [
    ['route', 'Entre deux villes, la route mesure environ', 30, 'km', 'cm m', 'km', 'une demi-heure en voiture'],
    ['route', 'Un marathon mesure environ', 42, 'km', 'cm m', 'km', 'c’est une très longue course'],
    ['tour', 'La tour Eiffel mesure environ', 330, 'm', 'cm km', 'km', 'c’est un grand monument de Paris'],
    ['camion', 'Un camion mesure environ', 10, 'm', 'cm km', 'km', 'comme 5 lits bout à bout'],
    ['@giraffe', 'Une girafe mesure environ', 5, 'm', 'cm km', 'km', 'elle mange les feuilles des arbres'],
    ['crayon', 'Un crayon mesure environ', 15, 'cm', 'm km', 'km', 'il tient dans la main'],
    ['cahier', 'Un cahier mesure environ', 22, 'cm', 'm km', 'km', 'il entre dans le cartable']],
  g: [
    ['oeuf', 'Un œuf pèse environ', 60, 'g', 'kg cm', 'g', 'il est léger dans la main'],
    ['pomme', 'Une pomme pèse environ', 150, 'g', 'kg cm', 'g', 'c’est bien moins qu’un kilogramme'],
    ['@chick', 'Un poussin pèse environ', 40, 'g', 'kg cm', 'g', 'il est tout léger'],
    ['@cat', 'Un chat pèse environ', 4, 'kg', 'g cm', 'g', 'comme 4 briques de lait'],
    ['@rabbit', 'Un lapin pèse environ', 2, 'kg', 'g cm', 'g', 'comme 2 briques de lait'],
    ['@pony', 'Un poney pèse environ', 200, 'kg', 'g m', 'g', 'autant que 3 adultes'],
    ['@horse', 'Un cheval pèse environ', 500, 'kg', 'g m', 'g', 'autant que 7 adultes']],
  mm: [
    ['fourmi', 'Une fourmi mesure environ', 5, 'mm', 'cm m', 'mm', 'la moitié de la largeur d’un doigt'],
    ['crayon', 'La mine d’un crayon est large d’environ', 2, 'mm', 'cm m', 'mm', 'elle est toute fine'],
    ['montagne', 'Le mont Blanc est haut d’environ', 4800, 'm', 'mm cm', 'mm', 'c’est la plus haute montagne de France'],
    ['cahier', 'Un cahier mesure environ', 22, 'cm', 'mm m', 'mm', 'il entre dans le cartable'],
    ['porte', 'Une porte est haute d’environ', 2, 'm', 'mm cm', 'mm', 'un adulte passe dessous']],
  litre: [
    ['verre', 'Un verre contient environ', 20, 'cL', 'L cm', 'litre', 'il en faut 5 pour faire un litre'],
    ['lait', 'Une grande brique de lait contient', 1, 'L', 'cL cm', 'litre', 'c’est 100 centilitres'],
    ['seau', 'Un seau contient environ', 10, 'L', 'cL cm', 'litre', 'comme 10 carafes d’eau'],
    ['baignoire', 'Une baignoire contient environ', 150, 'L', 'cL m', 'litre', 'comme 15 seaux d’eau']],
  tonne: [
    ['@hippo', 'Un hippopotame pèse environ', 2, 't', 'g kg', 'tonne', 'comme deux petites voitures'],
    ['camion', 'Un camion chargé pèse environ', 20, 't', 'g kg', 'tonne', 'comme 20 petites voitures'],
    ['@whale', 'Une baleine bleue pèse environ', 100, 't', 'g kg', 'tonne', 'c’est le plus gros des animaux'],
    ['@horse', 'Un cheval pèse environ', 500, 'kg', 'g t', 'tonne', 'c’est la moitié d’une tonne'],
    ['pomme', 'Une pomme pèse environ', 150, 'g', 'kg t', 'tonne', 'c’est bien moins qu’un kilogramme']],
  'unites.cm1': [
    ['cuillere', 'Une petite cuillère contient environ', 5, 'mL', 'cL L', 'goutte', 'environ 100 gouttes'],
    ['verre', 'Un verre contient environ', 200, 'mL', 'cL L', 'mL', 'il en faut 5 pour faire un litre'],
    ['baignoire', 'Une baignoire contient environ', 2, 'hL', 'cL L', 'hL', 'c’est 200 litres'],
    ['fourmi', 'Une fourmi pèse environ', 3, 'mg', 'g kg', 'mg', 'il en faut plus de 300 pour faire un gramme'],
    ['oeuf', 'Un œuf pèse environ', 60, 'g', 'mg kg', 'mg', 'il est léger dans la main']],
  'aire.conv': [
    ['timbre', 'L’aire d’un timbre est d’environ', 6, 'cm²', 'dm² m²', 'aire', '2 centimètres sur 3'],
    ['cahier', 'L’aire d’une page de cahier est d’environ', 4, 'dm²', 'cm² m²', 'aire', 'la place de 4 mains'],
    ['porte', 'L’aire d’une porte est d’environ', 2, 'm²', 'cm² dm²', 'aire', '2 mètres sur presque 1 mètre'],
    ['foot', 'L’aire d’un terrain de football est d’environ', 7000, 'm²', 'cm² dm²', 'aire', 'environ 100 mètres sur 70']]
};
const unite = notion => ({ rng }) => {
  const [dessin, debut, n, u, autres, repere, fin] = rng.pick(PHRASES[notion]);
  const choix = x => ({ label: x, value: x, dit: noms(x) }), phrase = `${debut} ${fmtNum(n)}`;
  return { id: `${idu(dessin.replace('@', ''))}${n}:${idu(u)}`, ui: 'choix', prompt: 'Quelle unité faut-il ?', say: `${phrase}… Quelle unité faut-il ?`, answer: u,
    choices: qcm(rng, choix(u), autres.split(' ').map(choix)), hint: REPERES[repere], explain: `${debut} ${dit([n, u])} : ${fin}.`, data: { dessin, phrase } };
};

/* ================= CONVERTIR ================= */
const SRC = 'simple simple envers compose compose reste', CENT = [1, 9];
/* notion → [grande unité, petite, plus petit et plus grand nombre de grandes unités, formes] */
const PAIRES = {
  'm.cm': [['m', 'cm', 1, 1, 'complement']],
  'conv.m': [['m', 'cm', ...CENT, SRC]],
  km: [['km', 'm', 1, 1, 'complement']],
  'kg.g': [['kg', 'g', 1, 1, 'complement']],
  mille: [['km', 'm', ...CENT, SRC], ['kg', 'g', ...CENT, SRC]],
  mm: [['cm', 'mm', 2, 30, 'simple envers compose compose'], ['m', 'mm', 2, 9, 'simple']],
  dm: [['m', 'dm', 2, 20, 'simple envers compose'], ['dm', 'cm', 2, 20, 'simple envers compose'], ['m', 'cm', 1, 9, 'trois trois']],
  litre: [['L', 'dL', 2, 20, 'simple envers compose'], ['L', 'cL', ...CENT, SRC + ' complement'], ['dL', 'cL', 2, 20, 'simple envers compose']],
  tonne: [['t', 'kg', ...CENT, SRC]],
  'unites.cm1': [['dam', 'm', 2, 20, 'simple envers compose'], ['hm', 'm', ...CENT, SRC], ['km', 'hm', 2, 20, 'simple envers'], ['hL', 'L', ...CENT, SRC], ['L', 'mL', ...CENT, SRC],
    ['cL', 'mL', 2, 30, 'simple envers compose'], ['g', 'mg', ...CENT, SRC]],
  virgule1: [['m', 'cm'], ['km', 'm'], ['kg', 'g'], ['L', 'cL'], ['cm', 'mm'], ['L', 'mL'], ['t', 'kg']].map(p => [...p, 0, 9, 'dixiemes']),
  virgule2: [['m', 'cm'], ['km', 'm'], ['kg', 'g'], ['L', 'cL']].map(p => [...p, 0, 9, 'centiemes centiemes virgule virgule']).concat([['cm', 'mm', 0, 9, 'virgule']]),
  'aire.conv': [['m²', 'dm²', 1, 20, 'simple simple envers compose'], ['dm²', 'cm²', 1, 20, 'simple simple envers compose'], ['m²', 'cm²', 2, 5, 'simple']]
};
/* ce qui dépasse les unités entières : souvent un zéro à garder (5 m 8 cm, 3 km 50 m) */
const surplus = (rng, k) => (k === 10 ? rng.int(2, 9) : rng.chance(0.35) ? rng.int(2, 9) * (k / 100) : k === 100 ? rng.int(11, 99) : rng.pick([100 * rng.int(1, 9), 50 * rng.int(3, 19), rng.int(101, 999)]));
const convertir = notion => ({ A, rng }) => {
  const [u, v, min, max0, formes] = rng.pick(PAIRES[notion]), k = K(u, v), forme = rng.pick(formes.split(' ')), rel = relation(u, v);
  const max = (notion === 'conv.m' && A < 1.2) || (notion === 'mille' && A < 2.2) ? 4 : max0;      /* nombres jusqu'à 500, puis 1 000 ; 5 000, puis 10 000 */
  const seul = forme === 'compose' || forme === 'reste' ? min : Math.max(2, min);
  let a;
  do a = rng.int(['dixiemes', 'centiemes', 'virgule'].includes(forme) ? 0 : seul, max); while (a === k);
  const b = surplus(rng, k), n = a * k + b, un = UNITES[u][0];
  const Q = (id, avant, apres, say, answer, hint, explain, plusData = {}) => ({ id: `${id}-${idu(u)}:${idu(v)}-${forme}`, ui: 'pave', prompt: 'Quel nombre manque ?', say, answer, hint, explain,
    data: { avant, apres, gros: u, petit: v, k, ...plusData } });
  switch (forme) {
    case 'envers': return Q(a * k, `${ecrit([a * k, v])} =`, u, `${dit([a * k, v])}, c’est combien ${de(u)} ?`, a, `Il faut ${dit([k, v])} pour faire ${dit([1, u])}.`,
      `Dans ${fmtNum(a * k)}, il y a ${a} fois ${fmtNum(k)} : cela fait ${dit([a, u])}.`);
    case 'compose': return Q(n, `${ecrit([a, u], [b, v])} =`, v, `${dit([a, u], [b, v])}, c’est combien ${de(v)} ?`, n, `Change d’abord les ${noms(u)} : ${rel}.`,
      `${dit([a, u])}, c’est ${dit([a * k, v])}. ${fmtNum(a * k)} plus ${fmtNum(b)}, cela fait ${dit([n, v])}.`);
    case 'reste': return Q(n, `${ecrit([n, v])} = ${ecrit([a, u])} et`, v, `${dit([n, v])}, c’est ${dit([a, u])} et combien ${de(v)} ?`, b, `${rel}. Enlève d’abord les ${noms(u)}.`,
      `${dit([a, u])}, c’est ${dit([a * k, v])}. Il reste ${dit([b, v])}.`);
    case 'trois': {                                                    /* 2 m 1 dm 5 cm = 215 cm */
      const d = rng.int(1, 9), c = rng.int(1, 9), t = a * 100 + d * 10 + c;
      return Q(t, `${ecrit([a, 'm'], [d, 'dm'], [c, 'cm'])} =`, 'cm', `${dit([a, 'm'], [d, 'dm'], [c, 'cm'])}, c’est combien de centimètres ?`, t, `${rel}. ${relation('dm', 'cm')}.`,
        `${a * 100} plus ${d * 10} plus ${c}, cela fait ${dit([t, 'cm'])}.`);
    }
    case 'complement': {                                               /* 1 m = 60 cm + ☐ cm */
      const x = k === 100 ? (A < 1 ? 10 * rng.int(1, 9) : 5 * rng.int(2, 18)) : 50 * rng.int(1, 19);
      return Q(x, `${ecrit([1, u])} = ${ecrit([x, v])} +`, v, `Pour faire ${dit([1, u])}, on a ${dit([x, v])}. Combien en manque-t-il ?`, k - x, `${rel}.`,
        `${rel}. ${fmtNum(x)} plus ${fmtNum(k - x)}, cela fait ${fmtNum(k)}.`);
    }
    case 'dixiemes': case 'centiemes': case 'virgule': {
      const pas = forme === 'centiemes' || (forme === 'virgule' && k >= 100 && rng.chance(0.4)) ? 100 : 10;
      let c;
      do c = rng.int(1, pas - 1); while (pas === 100 && c % 10 === 0);
      const x = (a * pas + c) / pas, y = (a * pas + c) * k / pas, r = c * k / pas, dixieme = `un ${pas === 100 ? 'centième' : 'dixième'} de ${un}, c’est ${dit([k / pas, v])}`;
      if (forme !== 'virgule') return Q(String(x).replace('.', 'v'), `${ecrit([x, u])} =`, v, `${dit([x, u])}, c’est combien ${de(v)} ?`, y, `${rel}. ${majuscule(dixieme)}.`,
        a ? `${dit([a, u])}, c’est ${dit([a * k, v])}, et ${rang(c, pas)}, c’est ${c > 1 && k > pas ? `${c} fois ${dit([k / pas, v])}, donc ` : ''}${dit([r, v])} : en tout, ${dit([y, v])}.` : `${rang(c, pas)} de ${un}, c’est ${c} fois ${dit([k / pas, v])} : ${dit([y, v])}.`);
      return Q(y, `${ecrit([y, v])} =`, u, `${dit([y, v])}, c’est combien ${de(u)} ?`, x, `${rel}. ${a ? `Cherche d’abord les ${noms(u)} entiers.` : 'Il y en a moins : commence par zéro virgule.'}`,
        `${dit([x, u])} : ${a ? `${dit([a * k, v])}, c’est ${dit([a, u])}, et ` : ''}${dit([r, v])}, c’est ${rang(c, pas)}${c > 1 ? `, car ${dixieme}` : ` de ${un}`}.`, { decimal: true });
    }
    default: return Q(a, `${ecrit([a, u])} =`, v, `${dit([a, u])}, c’est combien ${de(v)} ?`, a * k, `${rel}.`, `${dit([a, u])}, c’est ${a} fois ${dit([k, v])} : ${dit([a * k, v])}.`);
  }
};

/* ================= PÉRIMÈTRE ET AIRE ================= */
/* sur un quadrillage : un rectangle, parfois entaillé (L, U, T) */
function enclave(rng, l, h) {
  const g = Array.from({ length: h }, () => Array(l).fill('1')), forme = rng.pick(l > 2 && h > 1 ? ['rect', 'L', 'L', 'U', 'T'] : ['rect']);
  const vide = (x0, x1, y0, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) g[y][x] = '0'; };
  const p = rng.int(1, h - 1);
  if (forme === 'L') vide(l - rng.int(1, l - 1), l, 0, p);
  if (forme === 'U') vide(1, l - 1, 0, p);
  if (forme === 'T') { vide(0, 1, 0, p); vide(l - 1, l, 0, p); }
  let r = g.map(x => x.join(''));
  if (rng.chance(0.5)) r.reverse();
  if (rng.chance(0.5)) r = r.map(x => [...x].reverse().join(''));
  return r;
}
const pleins = plan => plan.map(r => [...r].filter(c => c === '1').length);
const somme = l => l.reduce((s, x) => s + x, 0);
export const tourDe = plan => { const ici = (x, y) => (plan[y] || '')[x] === '1'; let n = 0;
  plan.forEach((r, y) => [...r].forEach((c, x) => { if (c === '1') n += !ici(x - 1, y) + !ici(x + 1, y) + !ici(x, y - 1) + !ici(x, y + 1); })); return n; };
const idp = plan => plan.join('-').toLowerCase();

const tourCarreaux = ({ rng }) => {
  const plan = enclave(rng, rng.int(3, 7), rng.int(2, 4)), n = tourDe(plan);
  return { id: idp(plan), ui: 'pave', prompt: 'Combien mesure le tour de l’enclos ?', say: 'Un côté de carreau mesure 1 mètre. Combien mesure le tour de l’enclos ?', answer: n,
    hint: 'Suis le bord avec ton doigt. Compte les côtés des carreaux, pas les carreaux.', explain: `Tout autour, on compte ${n} côtés de carreau : cela fait ${dit([n, 'm'])}.`,
    data: { forme: 'carreaux', plan, unite: 'm' } };
};
/* contours dessinés dans un cadre de 300 sur 130 : les longueurs écrites sont celles du dessin, à l'échelle */
const FIGURES = [[[0, 130], [300, 130], [110, 0]], [[0, 0], [290, 30], [130, 130]], [[20, 130], [0, 20], [190, 0], [300, 130]], [[0, 130], [70, 0], [230, 0], [300, 130]], [[0, 130], [0, 50], [130, 0], [300, 40], [250, 130]]];
const longueurs = pts => pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]); });
const cadre = (L, l) => { const e = Math.min(300 / L, 130 / l), x = Math.round(L * e), y = Math.round(l * e); return [[0, 0], [x, 0], [x, y], [0, y]]; };
const DEUX = 'Dans un rectangle, les côtés face à face ont la même longueur.', QUATRE = 'Les quatre côtés d’un carré ont la même longueur.';
/* un rectangle aux proportions lisibles, ou un carré : [longueur, largeur] */
const rect = (rng, min, max, haut = 2 * max) => { let L, l; do { l = rng.int(min, max); L = rng.int(l, haut); } while (L !== l && (L < l * 1.25 || L > l * 3.5)); return rng.chance(0.25) ? [l, l] : L === l ? [l + Math.ceil(l / 2), l] : [L, l]; };

const tourCotes = ({ rng }) => {
  const pts = rng.pick(FIGURES), e = rng.int(9, 30) / 300, cotes = longueurs(pts).map(x => Math.max(2, Math.round(x * e))), n = somme(cotes);
  return { id: 'c' + cotes.join('-'), ui: 'pave', prompt: 'Combien mesure le tour de l’enclos ?', answer: n, hint: 'Pars d’un coin et ajoute tous les côtés, l’un après l’autre.',
    explain: `${plus(cotes)}, cela fait ${dit([n, 'm'])}.`, data: { forme: 'cotes', figure: 'polygone', pts, cotes, unite: 'm' } };
};
/* deux longueurs suffisent ; virgule : 3,5 m sur 2 m */
const tourRect = virgule => ({ rng }) => {
  let [L, l] = rect(rng, 2, virgule ? 6 : 12);
  if (virgule) { if (L === l) L = l += 0.5; else L += 0.5; }
  const carre = L === l, n = 2 * (L + l);
  return { id: `r${String(L).replace('.', 'v')}-${String(l).replace('.', 'v')}`, ui: 'pave', prompt: `Combien mesure le tour du ${carre ? 'carré' : 'rectangle'} ?`, answer: n, hint: carre ? QUATRE : DEUX,
    explain: carre && !virgule ? `4 fois ${fmtNum(L)}, cela fait ${dit([n, 'm'])}.` : `${plus([L, l, L, l])}, cela fait ${dit([n, 'm'])}.`,
    data: { forme: 'cotes', figure: carre ? 'carre' : 'rectangle', pts: cadre(L, l), cotes: carre ? [L, null, null, null] : [L, l, null, null], unite: 'm' } };
};
const coteManquant = ({ rng }) => {
  const forme = rng.pick(['polygone', 'polygone', 'rectangle', 'rectangle', 'carre']), prompt = 'Combien mesure le côté qui manque ?';
  const Q = (id, tour, answer, hint, explain, data) => ({ id, ui: 'pave', prompt, say: `Le tour mesure ${dit([tour, 'm'])}. ${prompt}`, answer, hint, explain, data: { forme: 'cotes', figure: forme, unite: 'm', connu: `Tour : ${ecrit([tour, 'm'])}`, ...data } });
  if (forme === 'polygone') {
    const pts = rng.pick(FIGURES), e = rng.int(12, 30) / 300, cotes = longueurs(pts).map(x => Math.max(3, Math.round(x * e))), i = rng.int(0, cotes.length - 1), n = somme(cotes), r = cotes[i], su = cotes.filter((x, j) => j !== i);
    return Q(`m${cotes.join('-')}:${i}`, n, r, 'Ajoute les côtés que tu connais. Combien manque-t-il pour faire tout le tour ?', `${plus(su)}, cela fait ${n - r}. De ${n - r} à ${n}, il manque ${dit([r, 'm'])}.`,
      { pts, cotes: cotes.map((x, j) => (j === i ? '?' : x)) });
  }
  let [L, l] = rect(rng, 3, 12);
  if (forme === 'carre') return Q(`q${l}`, 4 * l, l, QUATRE + ' Partage le tour.', `4 fois ${l}, cela fait ${4 * l} : le côté mesure ${dit([l, 'm'])}.`, { pts: cadre(l, l), cotes: ['?', null, null, null] });
  if (L === l) L += Math.ceil(l / 2);
  return Q(`m${L}-${l}`, 2 * (L + l), l, 'Une longueur et une largeur, ensemble, font la moitié du tour.', `La moitié de ${2 * (L + l)}, c’est ${L + l}. ${L + l} moins ${L}, cela fait ${dit([l, 'm'])}.`,
    { pts: cadre(L, l), cotes: [L, '?', null, null] });
};

const aireCarreaux = ({ rng }) => {
  const plan = enclave(rng, rng.int(3, 7), rng.int(2, 4)), r = pleins(plan), n = somme(r), egal = r.every(x => x === r[0]);
  return { id: idp(plan), ui: 'pave', prompt: 'Combien de carreaux a le potager ?', answer: n, hint: 'Compte tous les carreaux, rangée par rangée, même ceux du bord. Puis ajoute.',
    explain: egal ? `${r.length} rangées de ${r[0]} carreaux : ${r.length} fois ${r[0]}, cela fait ${n} carreaux.` : `${plus(r)}, cela fait ${n} carreaux.`, data: { forme: 'carreaux', plan, unite: 'carreaux' } };
};
const MIROIR = { A: 'B', B: 'A', C: 'D', D: 'C' }, BASCULE = { A: 'D', D: 'A', B: 'C', C: 'B' };
/* des moitiés de carreau, toujours en nombre pair : coins coupés, triangle, maison */
const aireDemi = ({ rng }) => {
  const forme = rng.pick(['coins', 'coins', 'triangle', 'maison']);
  let plan;
  if (forme === 'triangle') { const t = rng.pick([4, 4, 2]), l = rng.int(0, 3); plan = Array.from({ length: t }, (_, y) => '1'.repeat(l + y) + 'D' + '0'.repeat(t - 1 - y)); }
  else if (forme === 'maison') plan = ['0CD0', 'C11D', ...Array(rng.int(1, 3)).fill('1111')];
  else {
    const l = rng.int(3, 7), h = rng.int(2, 4), g = Array.from({ length: h }, () => Array(l).fill('1')), coins = [[0, 0, 'C'], [l - 1, 0, 'D'], [l - 1, h - 1, 'A'], [0, h - 1, 'B']];
    for (const [x, y, c] of rng.sample(coins, rng.chance(0.6) ? 2 : 4)) g[y][x] = c;
    plan = g.map(r => r.join(''));
  }
  if (rng.chance(0.5)) plan = plan.map(r => [...r].reverse().map(c => MIROIR[c] || c).join(''));
  if (rng.chance(0.5)) plan = plan.reverse().map(r => [...r].map(c => BASCULE[c] || c).join(''));
  const e = somme(pleins(plan)), d = [...plan.join('')].filter(c => /[A-D]/.test(c)).length, n = e + d / 2;
  return { id: idp(plan), ui: 'pave', prompt: 'Quelle est l’aire de la figure ?', say: 'Un carreau, c’est 1 centimètre carré. Quelle est l’aire de la figure ?', answer: n,
    hint: 'Deux moitiés de carreau font un carreau entier.', explain: `${e} ${e > 1 ? 'carreaux entiers' : 'carreau entier'}, et ${d} moitiés qui en font ${d / 2} : ${dit([n, 'cm²'])}.`, data: { forme: 'carreaux', plan, unite: 'cm²' } };
};
const aireRect = ({ rng }) => {
  const [L, l] = rect(rng, 2, 9, 12), u = rng.pick(['cm', 'm', 'm']), n = L * l, carre = L === l;
  return { id: `a${L}-${l}:${u}`, ui: 'pave', prompt: `Quelle est l’aire du ${carre ? 'carré' : 'rectangle'} ?`, answer: n,
    hint: `Des carreaux de 1 ${UNITES[u + '²'][0]} : combien par rangée ? Combien de rangées ?`, explain: `${L} fois ${l}, cela fait ${dit([n, u + '²'])}.`,
    data: { forme: 'cotes', figure: carre ? 'carre' : 'rectangle', pts: cadre(L, l), cotes: carre ? [L, null, null, null] : [L, l, null, null], unite: u + '²' } };
};
/* l'aire est écrite, un côté manque : à ne pas confondre avec le tour */
const aireManque = ({ rng }) => {
  let L, l; do [L, l] = rect(rng, 2, 9, 12); while (L === l);
  const prompt = 'Combien mesure le côté qui manque ?';
  return { id: `b${L}-${l}`, ui: 'pave', prompt, say: `L’aire est de ${dit([L * l, 'm²'])}. ${prompt}`, answer: l, hint: 'L’aire, c’est la longueur fois la largeur. Quel nombre manque dans la multiplication ?',
    explain: `${L} fois ${l}, cela fait ${L * l} : le côté mesure ${dit([l, 'm'])}.`, data: { forme: 'cotes', figure: 'rectangle', pts: cadre(L, l), cotes: [L, '?', null, null], unite: 'm', connu: `Aire : ${ecrit([L * l, 'm²'])}` } };
};

/* ================= ENCLOS : tirer un rectangle sur la grille ================= */
const GRILLE = { L: 8, H: 5 };
const enclos = but => ({ A, rng }) => {
  let l, h;
  do { l = rng.int(1, GRILLE.L); h = rng.int(1, GRILLE.H); } while (l + h < 4 || l * h < 6 || (but === 'deux' && (h < 2 || l < 2)));
  const n = l * h, tour = 2 * (l + h), u = A < 4 ? 'carreaux' : 'm²', aire = u === 'm²' ? dit([n, u]) : `${n} carreaux`, T = `${plus([l, h, l, h])}, cela fait ${dit([tour, 'm'])}`;
  const Q = (id, prompt, say, answer, hint, explain, data) => ({ id, ui: 'geste', prompt, say, answer, hint, explain, data: { but, ...data, ...GRILLE, solution: { l, h } } });
  if (but === 'tour') return Q(`t${tour}:${l}-${h}`, `Fais un enclos de ${ecrit([tour, 'm'])} de tour.`, `Un côté de carreau mesure 1 mètre. Fais un enclos de ${dit([tour, 'm'])} de tour.`, tour,
    'Compte les côtés des carreaux, tout autour. Une longueur et une largeur font la moitié du tour.', `Par exemple, ${l} mètre${l > 1 ? 's' : ''} sur ${h} : ${T}.`, { n: tour, unite: 'm' });
  if (but === 'aire') return Q(`a${n}:${l}-${h}`, `Fais un potager de ${u === 'm²' ? ecrit([n, u]) : aire}.`, `Fais un potager de ${aire}.`, n,
    'Combien de carreaux par rangée ? Combien de rangées ?', `Par exemple, ${h} rangée${h > 1 ? 's' : ''} de ${l} carreau${l > 1 ? 'x' : ''} : ${h} fois ${l}, cela fait ${aire}.`, { n, unite: u });
  return Q(`d${n}-${tour}`, `Fais un potager de ${ecrit([n, 'm²'])}, avec ${ecrit([tour, 'm'])} de tour.`, `Fais un potager de ${dit([n, 'm²'])}, avec ${dit([tour, 'm'])} de tour.`, `${n}-${tour}`,
    'Plusieurs rectangles ont la même aire. Essaie-les, et regarde leur tour.', `${l} fois ${h}, cela fait ${dit([n, 'm²'])}. ${T}.`, { n, tour, unite: 'm²' });
};

const GABARITS = [
  { kind: 'compare', notions: ['long'], w: 1.5, make: rubans }, { kind: 'compare', notions: ['lourd'], w: 1.5, make: paquets }, { kind: 'regler', notions: ['long'], w: 1.5, make: copie },
  { kind: 'lire', notions: ['regle'], w: 1.5, make: regle('cm') }, { kind: 'regler', notions: ['regle'], w: 1.5, make: etire('cm') },
  { kind: 'unite', notions: ['unites.m'], make: taille },
  { kind: 'lire', notions: ['kg'], make: cadran('kg') }, { kind: 'lire', notions: ['kg'], make: masses([5000, 5000, 2000, 2000, 1000, 1000], 'kg') },
  { kind: 'lire', notions: ['regle.decal'], w: 1.2, make: regle('cm', true) }, { kind: 'regler', notions: ['regle.decal'], make: etire('cm', true) },
  { kind: 'lire', notions: ['g'], make: cadran('g') }, { kind: 'lire', notions: ['g'], make: masses([500, 200, 200, 100, 50, 20, 10], 'g') },
  { kind: 'lire', notions: ['mille'], make: cadran('mille') }, { kind: 'lire', notions: ['mille'], w: 0.7, make: masses([2000, 1000, 500, 200, 100, 50], 'g') },
  { kind: 'lire', notions: ['mm'], make: regle('mm') }, { kind: 'regler', notions: ['mm'], make: etire('mm') },
  { kind: 'lire', notions: ['litre'], make: verre('litre') }, { kind: 'regler', notions: ['litre'], w: 1.5, make: verser('litre') },
  { kind: 'lire', notions: ['unites.cm1'], w: 0.7, make: verre('unites.cm1') }, { kind: 'regler', notions: ['unites.cm1'], make: verser('unites.cm1') },
  { kind: 'lire', notions: ['virgule1'], w: 0.7, make: cadran('virgule1') }, { kind: 'regler', notions: ['virgule1'], w: 0.7, make: etire('cm,') },
  ...Object.keys(ETIQUETTES).map(n => ({ kind: 'compare', notions: [n], make: etiquettes(n) })),
  ...Object.keys(PESEES).map(n => ({ kind: 'peser', notions: [n], w: 1.8, make: peser(n) })),
  ...Object.keys(PHRASES).map(n => ({ kind: 'unite', notions: [n], w: 0.8, make: unite(n) })),
  ...Object.keys(PAIRES).map(n => ({ kind: 'convertir', notions: [n], w: 1.8, make: convertir(n) })),
  { kind: 'perimetre', notions: ['perim'], w: 1.2, make: tourCarreaux }, { kind: 'perimetre', notions: ['perim'], make: tourCotes }, { kind: 'enclos', notions: ['perim'], w: 1.5, make: enclos('tour') },
  { kind: 'perimetre', notions: ['perim.rect'], w: 1.5, make: tourRect(false) }, { kind: 'perimetre', notions: ['perim.manque'], w: 1.5, make: coteManquant }, { kind: 'perimetre', notions: ['virgule1'], w: 0.7, make: tourRect(true) },
  { kind: 'aire', notions: ['aire'], w: 1.5, make: aireCarreaux }, { kind: 'enclos', notions: ['aire'], w: 1.5, make: enclos('aire') }, { kind: 'aire', notions: ['aire.demi'], w: 1.5, make: aireDemi },
  { kind: 'aire', notions: ['aire.rect'], w: 1.8, make: aireRect }, { kind: 'aire', notions: ['aire.perim'], make: aireManque }, { kind: 'enclos', notions: ['aire.perim'], w: 1.8, make: enclos('deux') }
];

export const gen = moteur(axis, NOTIONS, GABARITS);
