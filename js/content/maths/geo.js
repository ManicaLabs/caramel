/* ============ ESPACE ET GÉOMÉTRIE — axe 'ma.geo' · jeu « L'Atelier des cerfs-volants » (v2.20, CDC v2 §4.1) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe pour (A, graine), pour tout A ∈ [0 ; 5,6] ; le tirage est
   celui de nombres.js (`moteur`) ; opts : avoid, kind, notion, locked. Les dessins sont des coordonnées (geo-figures.js).

   ---------- SOURCES (relues le 24/12/2026) ----------
   Mathématiques, cycle 2 (BO n°41 du 31/10/2024, annexe 4) et cycle 3 (BO n°16 du 17/04/2025, annexe 2), « Espace et géométrie » :
   l'ANNÉE est fixée, pas la période (src 'annee' ; l'ordre dans l'année est le nôtre).
   CP : disque, carré, rectangle, triangle ; côté, sommet ; cube, boule, cône, cylindre, pavé ; faces du cube et du pavé ; terminer un
   rectangle, un carré sur quadrillage ; alignements ; avancer, reculer, tourner (deux virages au plus).
   CE1 : triangle rectangle ; angle droit, aigu, obtus ; centre, milieu ; pyramide, arête ; côtés obliques ; quatre virages au plus.
   CE2 : losange, quadrilatère, pentagone, hexagone ; rayon, diamètre ; axes de symétrie, compléter une figure (axe vertical ou
   horizontal) ; arêtes cachées en pointillés ; faces d'une pyramide ; dire si un assemblage de carrés est un patron du cube.
   CM1 : perpendiculaire, parallèle ; triangle isocèle, équilatéral ; cercle, ensemble de points ; prisme droit ; assemblages de cubes ;
   construire une figure symétrique. CM2 : trapèze, trapèze rectangle ; axe suivant une diagonale du quadrillage ; patron du pavé.

   ---------- UNE SEULE RÉPONSE ----------
   Un carré est un rectangle et un losange, un cube est un pavé (et un pavé un prisme droit), un équilatéral est isocèle : jamais
   de carré quand on demande « le rectangle », jamais « rectangle » parmi les choix quand le portrait est celui d'un carré. « Touche
   tous les rectangles » les compte, et l'explication le dit (CM1). Trapèze : au moins deux côtés parallèles ; jamais de
   parallélogramme à côté, sauf si « 2 seulement » le met à l'écart.

   ---------- ITEM : { …contrat commun, data } ----------
   piece = { f, pts, c, m } : forme (FORMES), points dans un cadre de 100 (null : disque), couleur, motif.
   figure   (phrase) : { pieces, quoi } → toucher la pièce answer ; quoi : classe (CLASSES) ou trait (TRAITS).
   tous     (geste)  : { pieces, quoi } → answer = rangs « 0,2,5 ».
   sommets  (choix)  : { pts, quoi: 'cotes' | 'sommets' | 'droits' }.
   qui      (choix)  : { texte, traits, dessin } → le portrait ; { forme: 'vrai' } → la phrase vraie.
   solide   (phrase) : { forme: 'objets', objets } (noms de OBJETS) ; { forme: 'solides', liste: [{ s, dims }], caches } → toucher ;
            (choix)  : { forme: 'compter' | 'nature', s, dims, quoi, caches } ; caches : arêtes cachées en pointillés ; s : voir volume().
   cubes    (choix)  : { h, boite? } → h[y][x] = hauteur de la pile (y = 0 devant) ; boite [largeur, profondeur, hauteur] : combien en manque-t-il ?
   angle    (phrase, choix) : { liste: [[p, s, q]] } → l'angle en s ; un seul angle : dire s'il est aigu, droit ou obtus.
   geoplan  (geste)  : { forme, L, H, fixes, bons, lignes, cercle?: { c, r2 } } → toucher un clou « x,y » de bons (toutes les réponses exactes).
   symetrie (geste)  : { forme: 'copie' | 'vertical' | 'horizontal' | 'diagonale' | 'autre', L, H, pleins, sur, cible, c, m } → cases « xy » ;
                       answer = cible ; sur : cases coloriées sur l'axe (diagonales).
   axe      (choix)  : { forme: 'figure' | 'lettre', traits, lettre? } → nombre d'axes ; (phrase) { forme: 'lignes', traits, c, lignes } : angles des droites.
   chemin   (phrase) : { forme: 'arrivee', L, H, de, sens, ordres, chemin } → case y × L + x ; sens 0 haut, 1 droite, 2 bas, 3 gauche ;
            (tuiles) : { forme: 'ordre', …, tuiles, dits } ; ordres : 'A2' avance de 2, 'R1' recule de 1, 'D', 'G' tourne.
   droites  (phrase) : { forme: 'cartes', liste: [[[a, b], [c, d]]] } → deux droites par carte ; (choix) { forme: 'cercle', donne, v }.
   patron   (phrase) : { forme: 'cube' | 'pave', liste: [[[x, y, l, h]]] } → des faces posées bord à bord.
   Clé : 'ma.geo:<kind>:<sujet>[:<sceau>]'. */

import { hashSeed } from '../../core/rng.js';
import { EXPLAIN_MAX, firstFit } from '../../core/util.js';
import { spell } from '../../core/numbers-fr.js';
import { moteur, qcm } from './nombres.js';
import { axes, carres, centre, CLASSES, cubes, distance, enTraits, FAUX, FORMES, LETTRES, libre, OBJETS, patronPave, PATRONS, PORTRAITS, pose, POURQUOI, regarde, sePlie, SOLIDES,
  TRAITS, unite, volume, VRAI } from './geo-figures.js';

export const axis = 'ma.geo';
export const KINDS = Object.freeze(['figure', 'tous', 'sommets', 'qui', 'solide', 'cubes', 'angle', 'geoplan', 'symetrie', 'axe', 'chemin', 'droites', 'patron']);

const N = (at, fam, note, src = 'annee') => ({ at, fam: axis + ':' + fam, src, note });
export const NOTIONS = Object.freeze({
  'ma.geo:formes': N('CP-P1', 'figures', 'disque, carré, rectangle, triangle'),
  'ma.geo:copier': N('CP-P1', 'quadrillage', 'reproduire un modèle sur un quadrillage'),
  'ma.geo:cotes': N('CP-P2', 'figures', 'côté, sommet : les compter'),
  'ma.geo:solides': N('CP-P2', 'solides', 'cube, boule, cône, cylindre, pavé dans les objets'),
  'ma.geo:quadrillage': N('CP-P3', 'quadrillage', 'terminer un rectangle, un carré'),
  'ma.geo:deplacer': N('CP-P3', 'deplacer', 'avancer, tourner à droite, à gauche : deux virages au plus'),
  'ma.geo:faces': N('CP-P4', 'solides', 'faces du cube et du pavé'),
  'ma.geo:alignes': N('CP-P5', 'reperes', 'points alignés'),
  'ma.geo:pyramide': N('CE1-P1', 'solides', 'pyramide ; solides dessinés en perspective'),
  'ma.geo:ordres': N('CE1-P1', 'deplacer', 'suivre et ranger des ordres : quatre virages au plus'),
  'ma.geo:droit': N('CE1-P2', 'angles', 'angle droit : dans une figure, du carré au rectangle'),
  'ma.geo:centre': N('CE1-P2', 'cercle', 'centre d’un cercle'),
  'ma.geo:trirect': N('CE1-P3', 'polygones', 'triangle rectangle'),
  'ma.geo:aretes': N('CE1-P3', 'solides', 'arêtes et sommets du cube, du pavé, de la pyramide'),
  'ma.geo:oblique': N('CE1-P4', 'quadrillage', 'carré, rectangle aux côtés obliques'),
  'ma.geo:aigu': N('CE1-P4', 'angles', 'angle aigu, angle obtus'),
  'ma.geo:milieu': N('CE1-P5', 'reperes', 'milieu d’un segment'),
  'ma.geo:losange': N('CE2-P1', 'polygones', 'losange'),
  'ma.geo:polygones': N('CE2-P1', 'polygones', 'quadrilatère, pentagone, hexagone'),
  'ma.geo:rayon': N('CE2-P2', 'cercle', 'rayon, diamètre'),
  'ma.geo:sym.v': N('CE2-P2', 'symetrie', 'compléter par symétrie, axe vertical'),
  'ma.geo:axes': N('CE2-P3', 'symetrie', 'axes de symétrie d’une figure, d’une lettre'),
  'ma.geo:sym.h': N('CE2-P3', 'symetrie', 'compléter par symétrie, axe horizontal'),
  'ma.geo:perspective': N('CE2-P4', 'solides', 'arêtes cachées en pointillés ; faces d’une pyramide'),
  'ma.geo:patron': N('CE2-P4', 'patrons', 'patron du cube'),
  'ma.geo:triangles': N('CM1-P1', 'triangles', 'triangle isocèle, triangle équilatéral'),
  'ma.geo:perp': N('CM1-P2', 'droites', 'droites perpendiculaires'),
  'ma.geo:para': N('CM1-P2', 'droites', 'droites parallèles'),
  'ma.geo:distance': N('CM1-P3', 'cercle', 'cercle : les points à la même distance du centre'),
  'ma.geo:prisme': N('CM1-P3', 'solides', 'prisme droit'),
  'ma.geo:sym.fig': N('CM1-P3', 'symetrie', 'construire la figure symétrique, axe vertical ou horizontal'),
  'ma.geo:inclus': N('CM1-P4', 'inclus', 'un carré est un rectangle et un losange'),
  'ma.geo:cubes': N('CM1-P4', 'cubes', 'assemblages de cubes'),
  'ma.geo:axes2': N('CM1-P4', 'symetrie', 'plusieurs axes, ou aucun'),
  'ma.geo:ordres2': N('CM1-P5', 'deplacer', 'longues suites d’ordres, marche arrière'),
  'ma.geo:trapeze': N('CM2-P1', 'trapeze', 'trapèze, trapèze rectangle'),
  'ma.geo:sym.d': N('CM2-P2', 'symetrie', 'axe suivant une diagonale du quadrillage'),
  'ma.geo:patron.pave': N('CM2-P3', 'patrons', 'patron du pavé'),
  'ma.geo:boite': N('CM2-P3', 'cubes', 'compléter un assemblage de cubes')
});
const Fa = (child, adult, icon) => ({ child, adult, icon });
export const FAMILIES = Object.freeze({
  'ma.geo:figures': Fa('le carré, le rectangle, le triangle et le disque', 'Reconnaître les premières figures', '🔺'),
  'ma.geo:quadrillage': Fa('à dessiner sur un quadrillage', 'Reproduire et tracer sur quadrillage', '📐'),
  'ma.geo:solides': Fa('les solides', 'Reconnaître et décrire les solides', '🧊'),
  'ma.geo:deplacer': Fa('à suivre un chemin sur un quadrillage', 'Coder et suivre un déplacement', '🧭'),
  'ma.geo:reperes': Fa('les points alignés et le milieu', 'Alignement, milieu d’un segment', '📍'),
  'ma.geo:angles': Fa('les angles', 'Angle droit, aigu, obtus', '📐'),
  'ma.geo:cercle': Fa('le cercle, son centre et son rayon', 'Cercle : centre, rayon, diamètre', '⭕'),
  'ma.geo:polygones': Fa('le triangle rectangle, le losange et les polygones', 'Triangle rectangle, losange, polygones', '🔷'),
  'ma.geo:symetrie': Fa('la symétrie', 'Axes de symétrie, figure symétrique', '🦋'),
  'ma.geo:patrons': Fa('les patrons', 'Patrons du cube et du pavé', '📦'),
  'ma.geo:triangles': Fa('les triangles isocèles et équilatéraux', 'Triangles isocèle et équilatéral', '🔺'),
  'ma.geo:droites': Fa('les droites perpendiculaires et parallèles', 'Perpendiculaires et parallèles', '📏'),
  'ma.geo:inclus': Fa('qu’un carré est aussi un rectangle', 'Carré, rectangle, losange : ce qui les lie', '🔷'),
  'ma.geo:cubes': Fa('à compter des cubes empilés', 'Assemblages de cubes', '🧱'),
  'ma.geo:trapeze': Fa('le trapèze', 'Trapèze, trapèze rectangle', '🔷')
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ================= COMMUN ================= */
export const COULEURS = ['rouge', 'bleu', 'jaune', 'vert', 'violet', 'orange'], MOTIFS = ['uni', 'raies', 'pois'];
const sceau = x => hashSeed(JSON.stringify(x)).toString(36);
/* ce que la voix dit : les nombres en lettres (« 1 » n'est jamais écrit devant un mot féminin) */
const parle = t => t.replace(/\d+/g, n => spell(Number(n)));
const nombres = (rng, bon, faux, plus = '') => { const m = n => ({ label: n + plus, value: n }); return qcm(rng, m(bon), faux.filter(n => n >= 0).map(m)); };
const proches = (rng, n) => rng.shuffle([n - 3, n - 2, n - 1, n + 1, n + 2, n + 3]).filter(x => x > 0);
const mots = (rng, bon, faux) => { const m = t => ({ label: t, value: t }); return qcm(rng, m(bon), faux.map(m)); };
const majuscule = s => s[0].toUpperCase() + s.slice(1);
const habits = (rng, n) => { const c = rng.shuffle(COULEURS), m = rng.shuffle(MOTIFS); return Array.from({ length: n }, (_, i) => ({ c: c[i % 6], m: m[i % 3] })); };
/* un carré posé sur la pointe, une fois sur deux : c'est là qu'on le confond */
const tour = (rng, f, A) => (f === 'carre' ? rng.pick(A < 0.2 ? [0, 45] : [0, 45, 45, 45, 15, 30, 60, 75]) : A < 0.2 && rng.chance(0.5) ? 0 : 15 * rng.int(0, 23));
const habille = (rng, formes, A, petit = 0.74) => { const H = habits(rng, formes.length); return formes.map((f, i) => ({ f, pts: pose(FORMES[f](rng), tour(rng, f, A), rng.float(petit, 1)), ...H[i] })); };

/* ================= FIGURES ================= */
/* une bonne pièce parmi n ; la confusion la plus fréquente est toujours là */
function melange(rng, oui, non, n, A) {
  const formes = rng.shuffle([rng.pick(oui), non[0], ...rng.sample(non.slice(1), n - 2)]), pieces = habille(rng, formes, A);
  return { pieces, bon: formes.findIndex(f => oui.includes(f)) };
}
const figure = quois => ({ A, rng }) => {
  const quoi = rng.pick(quois), C = CLASSES[quoi], [q, oui, non, indice, dit] = C ? [C.un, C.oui, C.non, C.indice] : TRAITS[quoi];
  const { pieces, bon } = melange(rng, oui, non, Math.min(A < 0.25 ? 3 : 4, non.length + 1), A), p = pieces[bon], penche = quoi === 'carre' && Math.abs((p.pts[0][1] - p.pts[1][1]) * (p.pts[1][1] - p.pts[2][1])) > 1;
  return { id: `${quoi}:${sceau(pieces)}`, ui: 'phrase', prompt: `Touche ${q}.`, say: parle(`Touche ${q}.`), answer: bon, hint: indice,
    explain: C ? `C’est ${C.un}${penche ? ', même penché' : ''} : ${C.car}.` : dit(p.f) + '.', data: { pieces, quoi } };
};
const tous = quois => ({ A, rng }) => {
  const quoi = rng.pick(quois), C = CLASSES[quoi], k = rng.int(2, 3), n = A < 0.25 ? 5 : 6;
  const oui = Array.from({ length: k }, (_, i) => C.oui[i % C.oui.length]), non = Array.from({ length: n - k }, (_, i) => C.non[i % C.non.length]);
  const pieces = habille(rng, rng.shuffle([...oui, ...non]), A, 0.62), bons = pieces.flatMap((p, i) => (C.oui.includes(p.f) ? [i] : [])), nom = C.tous.slice(4);
  return { id: `${quoi}s:${sceau(pieces)}`, ui: 'geste', prompt: `Touche tous ${C.tous}.`, answer: bons.join(), hint: C.indice,
    explain: C.aussi ? `${C.aussi} Il y a donc ${k} ${nom}.` : `Il y a ${k} ${nom} : ${C.ils}.`, data: { pieces, quoi } };
};

/* compter les côtés, les sommets, les angles droits d'une figure ; l'erreur : en sauter un, ou compter deux fois le premier */
const TOUT_DROIT = [4, 'Elle a 4 angles droits : tous ses coins sont comme celui d’une feuille.'], PENCHEE = [0, 'Elle n’a aucun angle droit : 2 coins sont plus ouverts que celui d’une feuille, et 2 plus fermés.'];
const DROITS = {
  rectangle: TOUT_DROIT, carre: TOUT_DROIT, losange: PENCHEE, parallelogramme: PENCHEE,
  trirect: [1, 'Elle a un seul angle droit. Les 2 autres coins sont plus fermés que celui d’une feuille.'], triequi: [0, 'Elle n’a aucun angle droit : ses 3 coins sont plus fermés que celui d’une feuille.'],
  maison: [2, 'Elle a 2 angles droits. Les 3 autres coins sont plus ouverts que celui d’une feuille.'], trapezeRect: [2, 'Elle a 2 angles droits. Des 2 autres coins, l’un est plus ouvert que celui d’une feuille, et l’autre plus fermé.']
};
const compte = (quoi, formes) => ({ rng }) => {
  const f = rng.pick(formes), pts = pose(FORMES[f](rng), tour(rng, f, 1), 1), [n, dit] = quoi === 'droits' ? DROITS[f] : [pts.length], q = quoi === 'cotes' && rng.chance(0.5) ? 'sommets' : quoi, bas = Math.max(2, n - rng.int(0, 3));
  const T = { cotes: ['Combien de côtés a cette figure ?', 'Suis le bord avec ton doigt : compte chaque côté une seule fois.', `Elle a ${n} côtés, et aussi ${n} sommets.`],
    sommets: ['Combien de sommets a cette figure ?', 'Un sommet, c’est un coin. Fais le tour avec ton doigt.', `Elle a ${n} sommets, et aussi ${n} côtés.`],
    droits: ['Combien d’angles droits a cette figure ?', 'Un angle droit, c’est comme le coin d’une feuille.', dit] }[q];
  return { id: `${f}:${q}-${sceau(pts)}`, ui: 'choix', prompt: T[0], answer: n, hint: T[1], explain: T[2], data: { pts, quoi: q },
    choices: nombres(rng, n, q === 'droits' ? rng.shuffle([0, 1, 2, 3, 4]) : [0, 1, 2, 3].map(i => i + bas)) };
};

/* ================= PORTRAITS ================= */
const qui = sujet => ({ rng }) => {
  const i = rng.int(0, PORTRAITS[sujet].length - 1), [bon, faux, texte, traits, explain, dessin] = PORTRAITS[sujet][i];
  return { id: `${sujet}${i}`, ui: 'choix', prompt: 'Qui suis-je ?', say: parle(texte) + ' Qui suis-je ?', answer: bon, choices: mots(rng, bon, faux), hint: 'Reprends le portrait morceau par morceau, et écarte ceux qui ne vont pas.', explain,
    data: { texte, traits, dessin } };
};
const vrai = ({ rng }) => {
  const i = rng.int(0, 2), [e, ...f] = [FAUX[i], ...rng.sample(FAUX.filter((_, j) => j !== i), 2)];
  return { id: `vrai${i}:${sceau(f)}`, ui: 'choix', prompt: 'Quelle phrase est vraie ?', answer: VRAI[i], choices: mots(rng, VRAI[i], [e, ...f]),
    hint: i === 1 ? 'Un losange a 4 côtés égaux. Et un carré ?' : i ? 'Un pavé a 6 faces qui sont des rectangles. Et un cube ?' : 'Un rectangle a 4 angles droits. Et un carré ?', explain: POURQUOI[i], data: { forme: 'vrai', dessin: i === 2 ? 'pave' : 'carre' } };
};

/* ================= SOLIDES ================= */
const PAVES = [[2, 1, 0.8], [1, 0.9, 1.9], [1.9, 1.3, 0.6], [1.7, 1, 1.1]], PRISMES = ['tente', 'barre', 'debout'];
const tailles = (rng, s) => ({ cube: [1, 1, 1], pave: rng.pick(PAVES), pyramide: [1.4, 1.4, rng.pick([1.2, 1.5, 1.8])], pyramide3: [1.5, 1.4, rng.pick([1.3, 1.6])], tente: [1.3, 1.8, 1.1], barre: [2, 1.2, 1], debout: [1.4, 1.2, 1.5], cylindre: [1, 1, rng.pick([0.9, 1.4, 1.9])], cone: [1, 1, rng.pick([1.4, 1.8])], boule: [1, 1, 1] }[s]);
const reconnais = (dessines, familles) => ({ A, rng }) => {
  const s = rng.pick(familles), S = SOLIDES[s], liste = rng.shuffle([s, ...rng.sample(S.non.filter(x => A >= 1 || x !== 'pyramide'), A < 0.25 ? 2 : 3)]), bon = liste.indexOf(s);
  if (!dessines) {
    const objets = liste.map(x => rng.pick(Object.keys(OBJETS).filter(o => OBJETS[o][0] === x)));
    return { id: `${s}:${objets.join('-')}`, ui: 'phrase', prompt: `Touche l’objet en forme ${S.forme}.`, answer: bon, hint: S.indice, explain: `C’est ${OBJETS[objets[bon]][1]} : ${S.car}.`, data: { forme: 'objets', objets } };
  }
  const L = liste.map(x => (x === 'prisme' ? rng.pick(PRISMES) : x)).map(x => ({ s: x, dims: tailles(rng, x) })), caches = A >= 2;
  return { id: `${s}:${sceau(L)}`, ui: 'phrase', prompt: `Touche ${S.un}.`, answer: bon, hint: S.indice, explain: `C’est ${S.un} : ${S.car}.`, data: { forme: 'solides', liste: L, caches } };
};
/* compter faces, arêtes, sommets : ne compter que ce que l'on voit est l'erreur la plus fréquente, puis confondre les trois */
const combien = (solides, quois) => ({ A, rng }) => {
  const s = rng.pick(solides), quoi = rng.pick(quois), dims = tailles(rng, s), v = regarde(volume(s, dims)), caches = A >= 2, nom = { cube: 'ce cube', pave: 'ce pavé' }[s] || 'ce solide';
  const T = { faces: [v.faces.length, v.faces.filter(f => f.vue).length, 'de faces', 'Compte aussi les faces cachées : dessous, derrière, sur le côté.', 'faces', 'cachée'],
    aretes: [v.aretes.length, v.aretes.filter(a => a.vue).length, 'd’arêtes', 'Une arête, c’est le bord où deux faces se touchent. Il y en a des cachées.', 'arêtes', 'cachée'],
    sommets: [v.pts.length, v.vus.filter(Boolean).length, 'de sommets', 'Un sommet, c’est une pointe. Il peut y en avoir un caché derrière.', 'sommets', 'caché'] };
  const [n, vus, de, hint, mot, cache] = T[quoi], k = n - vus;
  return { id: `${s}:${quoi}-${dims.join('x').replace(/\./g, '_')}`, ui: 'choix', prompt: `Combien ${de} a ${nom} ?`, answer: n, hint,
    choices: nombres(rng, n, [vus, ...(quois.length > 1 ? rng.shuffle(Object.keys(T).filter(q => q !== quoi).map(q => T[q][0])) : []), ...proches(rng, n)]),
    explain: !k ? `${majuscule(nom)} a ${n} ${mot} : on les voit tous.` : `${majuscule(nom)} a ${n} ${mot} : on en voit ${vus}, et ${k > 1 ? `${k} sont ${cache}s` : quoi === 'sommets' ? 'un est caché' : 'une est cachée'}.`, data: { forme: 'compter', s, dims, quoi, caches } };
};
const nature = sujets => ({ A, rng }) => {
  const k = rng.pick(sujets), caches = A >= 2;
  const [s, dims, prompt, bon, faux, hint, explain] = {
    cube: ['cube', [1, 1, 1], 'Quelle forme ont les faces de ce cube ?', 'des carrés', ['des triangles', 'des disques'], 'Regarde la face de devant : combien de côtés a-t-elle ?', 'Ce sont des carrés : les 6 faces d’un cube sont pareilles.'],
    pave: ['pave', rng.pick([[2, 1.4, 0.8], [1.9, 1.3, 0.6]]), 'Quelle forme ont les faces de ce pavé ?', 'des rectangles', ['des carrés', 'des triangles', 'des disques'], 'Regarde la face de devant : ses 4 côtés sont-ils tous pareils ?', 'Ce sont des rectangles : ils sont pareils 2 par 2.'],
    paveCarre: ['pave', rng.pick([[1, 2.4, 1], [1.1, 2.8, 1.1]]), 'Combien de faces carrées a ce pavé ?', 2, [1, 4, 6], 'Un pavé a 6 faces : pense à celles qu’on ne voit pas. Combien ont 4 côtés pareils ?', 'Il en a 2 : celle de devant, et la même derrière.'],
    pyramide: ['pyramide', tailles(rng, 'pyramide'), 'Quelle forme ont les faces, sauf la base ?', 'des triangles', ['des carrés', 'des rectangles', 'des disques'], 'Ces faces montent toutes jusqu’à la même pointe.', 'Ce sont des triangles : ils se rejoignent tous à la pointe.'],
    pyramideN: ['pyramide', tailles(rng, 'pyramide'), 'Combien de triangles a cette pyramide ?', 4, [2, 3, 5], 'Un triangle part de chaque côté de la base. Compte aussi derrière.', 'Elle a 4 triangles : un pour chaque côté de sa base carrée.'],
    prisme: ['tente', [1.3, 2.2, 1.1], 'Quelle forme ont les faces, sauf les 2 bases ?', 'des rectangles', ['des triangles', 'des losanges', 'des disques'], 'Les 2 bases sont les triangles. Regarde ce qui les relie.', 'Ce sont des rectangles : ils relient les 2 bases.']
  }[k];
  return { id: `${k}:${dims.join('x').replace(/\./g, '_')}`, ui: 'choix', prompt, answer: bon, choices: (typeof bon === 'number' ? nombres : mots)(rng, bon, faux), hint, explain, data: { forme: 'nature', s, dims, quoi: k, caches } };
};
/* assemblages de cubes : les piles descendent vers la droite et vers l'avant, on voit donc le dessus de chacune ; un cube caché porte un autre cube */
function piles(rng, L, P, max) {
  for (;;) {
    const h = [];
    for (let y = P - 1; y >= 0; y--) { h[y] = []; for (let x = 0; x < L; x++) h[y][x] = rng.int(0, Math.min(max, x ? h[y][x - 1] : max, h[y + 1] ? h[y + 1][x] : max)); }
    if (h[P - 1][0] >= 2 && h[P - 1][L - 1] && h[0][0]) return h;
  }
}
const somme = h => h.flat().reduce((s, n) => s + n, 0), nb = (n, s) => `${n} ${s}${n > 1 ? 's' : ''}`;
const empile = ({ A, rng }) => {
  let h, n, vus;
  do { h = piles(rng, 3, 2, 3); n = somme(h); vus = cubes(h).filter(c => c.dessus || c.devant || c.cote).length; } while (vus === n || n < 6 || n > (A < 4 ? 11 : 15));
  return { id: `pile${n}:${h.flat().join('')}`, ui: 'choix', prompt: 'Combien de cubes y a-t-il ?', say: 'Combien de cubes y a-t-il ? Il n’y a pas de trou.', answer: n, choices: nombres(rng, n, [vus, ...proches(rng, n)]),
    hint: 'Compte pile par pile. Sous un cube, il y a toujours un autre cube, ou le sol.', explain: `Il y a ${n} cubes : on en voit ${vus}, et ${n - vus > 1 ? `${n - vus} sont cachés` : 'un est caché'}.`, data: { h } };
};
const complete = ({ rng }) => {
  let h, n, B, r;
  do { B = rng.pick([[3, 2, 2], [3, 2, 3], [3, 3, 2], [2, 2, 3], [3, 3, 3]]); h = piles(rng, B[0], B[1], B[2]); n = somme(h); r = B[0] * B[1] * B[2] - n; } while (h[B[1] - 1][0] !== B[2] || r < 3 || r > 12);
  const etage = B[0] * B[1];
  return { id: `boite${B.join('')}:${h.flat().join('')}`, ui: 'choix', prompt: 'Combien de cubes manque-t-il dans la boîte ?', answer: r, choices: nombres(rng, r, [n, ...proches(rng, r)]),
    hint: `Cherche d’abord combien de cubes remplissent un étage. Il y a ${B[2]} étages.`, explain: `Il en manque ${r} : la boîte pleine a ${etage * B[2]} cubes, et il y en a déjà ${n}. Un étage a ${etage} cubes, et il y a ${B[2]} étages.`, data: { h, boite: B } };
};

/* ================= ANGLES ================= */
/* [p, s, q] : l'angle de a degrés en s, tourné au hasard ; la longueur des côtés ne dit rien de l'angle */
function unAngle(rng, a) {
  const o = 15 * rng.int(0, 23), P = [[0, 0]].concat([[0, rng.float(0.55, 1)], [a, rng.float(0.55, 1)]].map(([d, l]) => [l * Math.cos(d * Math.PI / 180), l * Math.sin(d * Math.PI / 180)]));
  const [s, p, q] = pose([...P], o, 1, 12);
  return [p, s, q];
}
const ANGLES = { droit: () => 90, aigu: rng => rng.int(26, 62), obtus: rng => rng.int(118, 154) };
const TANGLE = { droit: ['Un angle droit, c’est comme le coin d’une feuille.', 'comme le coin d’une feuille'], aigu: ['Un angle aigu est plus petit qu’un angle droit.', 'plus petit qu’un angle droit'], obtus: ['Un angle obtus est plus grand qu’un angle droit.', 'plus grand qu’un angle droit'] };
const angles = cibles => ({ rng }) => {
  const k = rng.pick(cibles), autres = Object.keys(ANGLES).filter(x => x !== k), sortes = rng.shuffle([k, ...autres, rng.pick(autres)]), liste = sortes.map(x => unAngle(rng, ANGLES[x](rng)));
  return { id: `${k}:${sceau(liste)}`, ui: 'phrase', prompt: `Touche l’angle ${k}.`, answer: sortes.indexOf(k), hint: TANGLE[k][0], explain: `C’est l’angle ${k} : il est ${TANGLE[k][1]}.`, data: { liste } };
};
const quelAngle = ({ rng }) => {
  const k = rng.pick(Object.keys(ANGLES)), liste = [unAngle(rng, ANGLES[k](rng))];
  return { id: `est-${k}:${sceau(liste)}`, ui: 'choix', prompt: 'Comment est cet angle ?', answer: k, choices: ['aigu', 'droit', 'obtus'].map(x => ({ label: x, value: x })), hint: 'Compare-le au coin d’une feuille : plus fermé, pareil ou plus ouvert ?', explain: `Il est ${k} : ${TANGLE[k][1]}.`, data: { liste } };
};

/* ================= PLANCHE À CLOUS ================= */
const point = p => p.join(), sous = (p, q) => [p[0] - q[0], p[1] - q[1]], pscal = (u, v) => u[0] * v[0] + u[1] * v[1], croix = (u, v) => u[0] * v[1] - u[1] * v[0], long2 = (p, q) => pscal(sous(p, q), sous(p, q));
const clous = (L, H) => Array.from({ length: L * H }, (_, i) => [i % L, Math.floor(i / L)]), dedans = ([x, y], L, H) => x >= 0 && y >= 0 && x < L && y < H;
const tire = (rng, L, H) => [rng.int(0, L - 1), rng.int(0, H - 1)];
/* les sommets d'un parallélogramme a, a + u, a + u + v, a + v ; on en cache un : les trois autres se suivent */
const coins = (rng, L, H, paires) => { for (;;) { const a = tire(rng, L, H), [u, v] = rng.pick(paires), P = [a, [a[0] + u[0], a[1] + u[1]], [a[0] + u[0] + v[0], a[1] + u[1] + v[1]], [a[0] + v[0], a[1] + v[1]]]; if (P.every(p => dedans(p, L, H))) { const k = rng.int(0, 3); return [...P.slice(k), ...P.slice(0, k)]; } } };
const DROITES = { rectangle: [[3, 0], [0, 2], [4, 0], [0, 1], [2, 0], [0, 3], [0, 4], [1, 0]], carre: [2, 3] };
const paves = [[3, 2], [4, 2], [2, 3], [3, 1], [1, 3], [2, 1], [1, 2], [4, 3], [4, 1], [2, 4]].map(([a, b]) => [[a, 0], [0, b]]), carresDroits = DROITES.carre.map(a => [[a, 0], [0, a]]);
const OBLIQUES = { carre: [[[2, 1], [-1, 2]], [[1, 2], [-2, 1]], [[1, 1], [-1, 1]], [[2, -1], [1, 2]]], rectangle: [[[1, 1], [-2, 2]], [[2, 2], [-1, 1]], [[2, -2], [1, 1]], [[1, -1], [2, 2]]] };
const LOSANGES = [[[2, 1], [2, -1]], [[1, 2], [-1, 2]], [[2, 1], [1, 2]], [[2, -1], [1, -2]], [[3, 1], [3, -1]], [[1, 2], [2, 1]]].filter(([u, v]) => Math.abs(u[0]) + Math.abs(v[0]) < 6);
const COINS = {
  rectangle: ['le rectangle', 'Suis les lignes avec ton doigt : les côtés face à face ont la même longueur.', 'C’est un rectangle : ses 4 coins sont bien droits, comme ceux d’une feuille.', 'C’est un rectangle : ses 4 angles sont droits, comme les coins d’une feuille.'],
  carre: ['le carré', 'Les 4 côtés d’un carré ont la même longueur. Compte les carreaux.', 'C’est un carré : ses 4 côtés ont la même longueur, et ses 4 coins sont bien droits.', 'C’est un carré : ses 4 côtés ont la même longueur, et ses 4 angles sont droits.'],
  losange: ['le losange', 'Un losange a 4 côtés de la même longueur.', 'C’est un losange : ses 4 côtés ont la même longueur.']
};
const planche = A => (A < 2 ? [5, 5] : [6, 5]);
/* la question, une fois les bons clous trouvés ; la réponse montrée est l'un d'eux, au hasard */
function clouer(rng, A, forme, [L, H], fixes, bons, prompt, hint, explain, plus = {}) {
  const { say, ...reste } = plus;
  return { id: `${forme}:${fixes.map(p => p.join('')).join('-')}${reste.cercle ? 'c' + reste.cercle.c.join('') + reste.cercle.r2 : ''}`, ui: 'geste', prompt, ...(say ? { say } : {}), answer: point(rng.pick(bons)), hint, explain,
    data: { forme, L, H, fixes, bons: bons.map(point), lignes: A < 2, ...reste } };
}
const dernier = (formes, paires) => ({ A, rng }) => {
  const f = rng.pick(formes), [L, H] = planche(A), [d, ...P] = coins(rng, L, H, paires[f]), [nom, hint, explain, penche] = COINS[f];
  return clouer(rng, A, f, [L, H], P, [d], `Touche le clou qui termine ${nom}.`, ...(paires === OBLIQUES ? ['Un angle droit, même penché, reste comme le coin d’une feuille.', penche] : [hint, explain]));
};
/* deux clous donnés, tous ceux qui conviennent (au moins min) */
function chercher(rng, L, H, ok, min, segment = () => true) {
  for (;;) {
    const a = tire(rng, L, H), b = tire(rng, L, H);
    if (long2(a, b) < 4 || !segment(sous(b, a))) continue;
    const bons = clous(L, H).filter(p => long2(p, a) && long2(p, b) && ok(p, a, b));
    if (bons.length >= min) return [[a, b], bons];
  }
}
const triangleQue = (ok, min, forme, nom, hint, explain) => ({ A, rng }) => {
  const [L, H] = planche(A), droit = A < 1.7, [P, bons] = chercher(rng, L, H, (p, a, b) => croix(sous(p, a), sous(b, a)) && ok(p, a, b), min, u => !droit || !u[0] || !u[1]);
  return clouer(rng, A, forme, [L, H], P, bons, `Touche un clou pour faire ${nom}.`, hint, explain);
};
const rectangleEn = (p, a, b) => !pscal(sous(p, a), sous(b, a)) || !pscal(sous(p, b), sous(a, b)) || !pscal(sous(a, p), sous(b, p));
const isocele = (p, a, b) => new Set([long2(p, a), long2(p, b), long2(a, b)]).size < 3;
const alignes = ({ A, rng }) => {
  const [L, H] = planche(A), D = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (;;) {
    const a = tire(rng, L, H), d = rng.pick(D), k = rng.int(1, 2), b = [a[0] + k * d[0], a[1] + k * d[1]], bons = clous(L, H).filter(p => !croix(sous(p, a), d) && long2(p, a) && long2(p, b));
    if (dedans(b, L, H) && bons.length) return clouer(rng, A, 'alignes', [L, H], [a, b], bons, 'Touche un clou aligné avec les deux autres.', 'Pose une règle sur les deux clous, dans ta tête : elle continue tout droit.', 'Les 3 clous sont alignés : une règle passe par les trois.');
  }
};
const milieu = ({ A, rng }) => {
  const [L, H] = planche(A);
  for (;;) {
    const a = tire(rng, L, H), b = tire(rng, L, H), u = sous(b, a);
    if (u[0] % 2 || u[1] % 2 || long2(a, b) < 8) continue;
    return clouer(rng, A, 'milieu', [L, H], [a, b], [[a[0] + u[0] / 2, a[1] + u[1] / 2]], 'Touche le milieu du segment.', 'Le milieu est sur le segment, à la même distance des deux bouts.', 'C’est le milieu : il y a la même longueur de chaque côté.');
  }
};
/* un cercle qui tient sur la planche ; r2 = le carré de son rayon */
function rond(rng, L, H, rayons) { for (;;) { const c = tire(rng, L, H), r2 = rng.pick(rayons), r = Math.sqrt(r2); if (c[0] - r > -0.45 && c[1] - r > -0.45 && c[0] + r < L - 0.55 && c[1] + r < H - 0.55) return { c, r2, bord: clous(L, H).filter(p => long2(p, c) === r2) }; } }
const cercle = forme => ({ A, rng }) => {
  const G = planche(A), { c, r2, bord } = rond(rng, ...G, forme === 'centre' ? [1, 2, 4, 5] : [2, 4, 5]), a = rng.pick(bord), Q = (fixes, bons, ...t) => clouer(rng, A, forme, G, fixes, bons, ...t);
  const dessine = { cercle: { c, r2 } };
  if (forme === 'centre') return Q([], [c], 'Touche le centre du cercle.', 'Le centre est à la même distance de tout le bord.', 'C’est le centre : il est à la même distance de tout le cercle.', dessine);
  if (forme === 'rayon') return Q([c], bord, 'Touche un clou pour faire un rayon.', 'Un rayon va du centre jusqu’au cercle.', 'C’est un rayon : il va du centre jusqu’au cercle.', dessine);
  if (forme === 'diametre') return Q([a], [[2 * c[0] - a[0], 2 * c[1] - a[1]]], 'Touche le clou qui termine le diamètre.', 'Un diamètre traverse le cercle en passant par le centre.', 'C’est un diamètre : il va d’un bord à l’autre en passant par le centre.', dessine);
  return Q([c, a], bord.filter(p => long2(p, a)), 'Touche un autre point du cercle de centre O qui passe par A.', 'Tous les points d’un cercle sont à la même distance du centre.', 'Il est sur le cercle : à la même distance du centre O que le point A.');
};
/* une droite d par deux clous, un troisième d'où part la nouvelle droite */
const droite = forme => ({ A, rng }) => {
  const [L, H] = planche(A), perp = forme === 'perp';
  for (;;) {
    const a = tire(rng, L, H), b = tire(rng, L, H), c = tire(rng, L, H), u = sous(b, a);
    if (long2(a, b) < 4 || !croix(sous(c, a), u) || (rng.chance(0.7) && (!u[0] || !u[1]))) continue;
    const bons = clous(L, H).filter(p => long2(p, c) && !(perp ? pscal : croix)(sous(p, c), u));
    if (!bons.length) continue;
    const mot = perp ? 'perpendiculaire' : 'parallèle';
    return clouer(rng, A, forme, [L, H], [a, b, c], bons, `Trace la ${mot} à la droite d qui passe par A.`, perp ? 'Des droites perpendiculaires se coupent en faisant un angle droit.' : 'Des droites parallèles gardent toujours le même écart.',
      perp ? 'Elle est perpendiculaire à la droite d : elles font un angle droit.' : 'Elle est parallèle à la droite d : elles gardent toujours le même écart.', { say: `Touche un clou pour tracer la ${mot} à la droite d qui passe par le point A.` });
  }
};
const trapeze = ({ A, rng }) => {
  const [L, H] = planche(A);
  for (;;) {
    const [a, b, c] = [0, 0, 0].map(() => tire(rng, L, H)), u = sous(b, a), v = sous(c, b);
    if (long2(a, b) < 2 || long2(b, c) < 2 || Math.abs(croix(u, v)) < 2) continue;
    /* [a, b, c, d] : cd à l'opposé de ab, ou ad dans le sens de bc */
    const bons = clous(L, H).filter(d => (!croix(sous(d, c), u) && pscal(sous(d, c), u) < 0) || (!croix(sous(d, a), v) && pscal(sous(d, a), v) > 0));
    if (bons.length > 1) return clouer(rng, A, 'trapeze', [L, H], [a, b, c], bons, 'Touche un clou pour faire un trapèze.', 'Un trapèze a 4 côtés, dont 2 sont parallèles.', 'C’est un trapèze : 2 de ses côtés sont parallèles.');
  }
};

/* ================= SYMÉTRIE SUR QUADRILLAGE ================= */
const xy = p => p.join(''), range = l => l.map(xy).sort().join(' ');
/* k cases d'un seul tenant, parmi celles qu'on permet */
function tache(rng, permises, k) {
  const T = [rng.pick(permises)];
  for (let i = 0; T.length < k && i < 200; i++) { const [x, y] = rng.pick(T), [u, v] = rng.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), p = [x + u, y + v]; if (permises.some(q => xy(q) === xy(p)) && !T.some(q => xy(q) === xy(p))) T.push(p); }
  return T;
}
const symetrie = formes => ({ A, rng }) => {
  const forme = rng.pick(formes), loin = A >= 3, [h] = habits(rng, 1);
  if (forme === 'copie') {
    const n = A < 0.4 ? 3 : 4, T = tache(rng, clous(n, n), A < 0.4 ? rng.int(3, 4) : rng.int(5, 7));
    return { id: `copie${T.length}:${range(T).replace(/ /g, '')}`, ui: 'geste', prompt: 'Refais le même dessin.', say: 'Refais le même dessin : touche les cases.', answer: range(T), hint: 'Regarde une rangée après l’autre, et compte les cases.', explain: 'C’est le même dessin : chaque case est à la même place.', data: { forme, L: n, H: n, pleins: T.map(xy), sur: [], cible: range(T), ...h } };
  }
  const diag = forme === 'diagonale' || forme === 'autre', [L, H] = diag ? [5, 5] : forme === 'vertical' ? [6, 5] : [6, loin ? 6 : 4];
  const image = ([x, y]) => (forme === 'vertical' ? [L - 1 - x, y] : forme === 'horizontal' ? [x, H - 1 - y] : forme === 'diagonale' ? [y, x] : [L - 1 - y, L - 1 - x]);
  /* écart à l'axe : positif d'un côté, négatif de l'autre */
  const e = ([x, y]) => (forme === 'vertical' ? 2 * x - L + 1 : forme === 'horizontal' ? 2 * y - H + 1 : forme === 'diagonale' ? x - y : x + y - L + 1), cote = rng.pick([1, -1]);
  const demi = clous(L, H).filter(p => e(p) * cote > (loin && !diag ? 1 : 0)), pres = p => Math.abs(e(p)) === 1;
  let T, cible, glisse;
  do {
    T = tache(rng, demi, rng.int(diag ? 4 : 5, diag ? 6 : 7)); cible = range(T.map(image));
    glisse = range(T.map(([x, y]) => (forme === 'vertical' ? [x - cote * L / 2, y] : forme === 'horizontal' ? [x, y - cote * H / 2] : [x, y])));
  } while (cible === glisse || (!loin && !T.some(pres)) || T.length < 4);
  const sur = diag ? clous(L, H).filter(p => !e(p) && T.some(q => long2(p, q) === 1) && rng.chance(0.6)) : [];
  return { id: `${forme}${T.length}:${range([...T, ...sur]).replace(/ /g, '')}`, ui: 'geste', prompt: loin ? 'Construis la figure symétrique.' : 'Fais l’autre moitié, comme dans un miroir.', answer: cible,
    hint: diag ? 'Plie la feuille le long de l’axe, dans ta tête : où tombe chaque case ?' : 'Compte les cases depuis l’axe : il en faut autant de l’autre côté.', explain: 'Chaque case a sa jumelle de l’autre côté, à la même distance de l’axe.', data: { forme, L, H, pleins: T.map(xy), sur: sur.map(xy), cible, ...h } };
};

/* ================= AXES DE SYMÉTRIE ================= */
const RACONTE = {
  carre: 'Elle a 4 axes de symétrie : ses 2 diagonales, et 2 lignes par le milieu des côtés.', rectangle: 'Elle a 2 axes de symétrie : ses diagonales n’en sont pas.', losange: 'Elle a 2 axes de symétrie : ses 2 diagonales.',
  parallelogramme: 'Elle n’en a aucun : même pliée sur une diagonale, ses moitiés ne se recouvrent pas.'
};
const DIT_AXES = n => (n > 1 ? `Elle a ${n} axes de symétrie : on peut la plier de ${n} façons, et les moitiés se recouvrent.` : n ? 'Elle a un seul axe de symétrie : une seule façon de la plier pour que tout se recouvre.' : 'Elle n’en a aucun : pliée, ses 2 moitiés ne se recouvrent jamais.');
const combienAxes = (figures, lettres) => ({ rng }) => {
  const f = rng.pick([...figures, ...lettres]), lettre = lettres.includes(f), traits = lettre ? LETTRES[f] : enTraits(pose(FORMES[f](rng), rng.pick([0, 0, 15, 90, 30]), 0.92)), n = axes(traits).length;
  /* l'erreur fréquente : compter les diagonales, ou s'arrêter au premier axe */
  const faux = { rectangle: [4, 1, 3], parallelogramme: [2, 4, 1], losange: [4, 1, 0], carre: [2, 1, 3], hexareg: [3, 2, 4], pentareg: [1, 3, 4] }[f] || rng.shuffle([0, 1, 2, 3, 4]);
  return { id: `${f}:${lettre ? 'lettre' : sceau(traits)}`, ui: 'choix', prompt: `Combien d’axes de symétrie a cette ${lettre ? 'lettre' : 'figure'} ?`, answer: n, choices: nombres(rng, n, faux),
    hint: 'Plie-la dans ta tête : les deux moitiés doivent se recouvrir.', explain: RACONTE[f] || DIT_AXES(n),
    data: { forme: lettre ? 'lettre' : 'figure', traits, ...(lettre ? { lettre: f } : {}) } };
};
const quelleLigne = figures => ({ A, rng }) => {
  for (;;) {
    const f = rng.pick(figures), pts = pose(FORMES[f](rng), rng.pick([0, 90, 15, 30, 165]), 0.66), traits = enTraits(pts), c = centre(traits), X = axes(traits), mod = a => ((a % 180) + 180) % 180, loin = (a, b) => { const d = Math.abs(a - b) % 180; return Math.min(d, 180 - d); };
    /* les fausses : vers un sommet (la diagonale du rectangle), vers le milieu d'un côté, ou un axe tourné */
    const bouts = [...pts, ...traits.map(([p, q]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])].map(p => mod(Math.atan2(p[1] - c[1], p[0] - c[0]) * 180 / Math.PI)), bon = rng.pick(X), choisies = [bon];
    for (const a of [...rng.shuffle(bouts), mod(bon + 45), mod(bon + 90), mod(bon + 135)]) if (choisies.length < (A < 2.6 ? 3 : 4) && X.every(x => loin(a, x) > 12) && choisies.every(x => loin(a, x) > 27)) choisies.push(a);
    if (choisies.length < 3) continue;
    const lignes = rng.shuffle(choisies).map(a => Math.round(a * 100) / 100), i = lignes.findIndex(a => loin(a, bon) < 0.1);
    return { id: `ligne-${f}:${sceau(lignes)}`, ui: 'phrase', prompt: 'Quelle ligne est un axe de symétrie ?', answer: i, hint: 'Plie le long de la ligne, dans ta tête : les deux moitiés se recouvrent-elles ?',
      explain: `C’est la ligne ${'ABCD'[i]} : si on plie, les deux moitiés se recouvrent. Avec les autres lignes, des coins dépassent.`, data: { forme: 'lignes', traits, c, lignes } };
  }
};

/* ================= CHEMINS ================= */
export const PAS = [[0, -1], [1, 0], [0, 1], [-1, 0]], VERS = ['vers le haut', 'vers la droite', 'vers le bas', 'vers la gauche'];
export const ordre = o => (o === 'D' ? 'tourne à droite' : o === 'G' ? 'tourne à gauche' : `${o[0] === 'A' ? 'avance' : 'recule'} de ${o[1]}`);
const enMots = o => (o.length < 2 ? ordre(o) : `${o[0] === 'A' ? 'avance' : 'recule'} ${o[1] > 1 ? `de ${spell(+o[1])} cases` : 'd’une case'}`);
/* suit les ordres : les cases traversées, et le sens après chaque ordre ; null si l'on sort ou si l'on repasse au même endroit */
export function suivre(de, sens, ordres, L, H) {
  const C = [de], S = [sens];
  for (const o of ordres) {
    if (o.length < 2) sens = (sens + (o === 'D' ? 1 : 3)) % 4;
    else for (let k = 0; k < +o[1]; k++) { const [x, y] = C.at(-1), s = o[0] === 'A' ? 1 : -1, p = [x + s * PAS[sens][0], y + s * PAS[sens][1]]; if (!dedans(p, L, H) || C.some(q => point(q) === point(p))) return null; C.push(p); }
    S.push(sens);
  }
  return { cases: C, sens: S };
}
function parcours(rng, L, H, virages, recule) {
  for (;;) {
    const de = tire(rng, L, H), sens = rng.int(0, 3), ordres = [];
    for (let i = 0; i <= virages; i++) { if (i) ordres.push(rng.pick(['D', 'G'])); ordres.push((recule && i && rng.chance(0.35) ? 'R' : 'A') + rng.int(1, 3)); }
    const s = suivre(de, sens, ordres, L, H);
    if (s && s.cases.length > 3) return { de, sens, ordres, chemin: s.cases, L, H };
  }
}
const arrivee = (v1, v2, recule = false) => ({ A, rng }) => {
  const p = parcours(rng, 5, 5, A % 1 < 0.5 ? v1 : rng.int(v1, v2), recule), fin = p.chemin.at(-1);
  /* chaque « avance », vu de dessus : « deux cases vers la droite » */
  let i = 0;
  const bouts = p.ordres.filter(o => o.length > 1).map(o => { const [a, b] = [p.chemin[i], p.chemin[i += +o[1]]], s = PAS.findIndex(d => d[0] === Math.sign(b[0] - a[0]) && d[1] === Math.sign(b[1] - a[1])); return `${o[1] > 1 ? spell(+o[1]) + ' cases' : 'une case'} ${VERS[s]}`; });
  return { id: `va${p.ordres.length}:${p.de.join('')}${p.sens}-${p.ordres.join('').toLowerCase()}`, ui: 'phrase', prompt: 'Où arrive le cerf-volant ?', say: p.ordres.map(o => majuscule(enMots(o)) + '.').join(' ') + ' Où arrive le cerf-volant ?', answer: fin[1] * p.L + fin[0],
    hint: `${p.ordres.some(o => o[0] === 'R') ? 'Quand il recule, il va à l’opposé de son nez.' : 'Suis son nez.'} Quand il tourne, il reste sur sa case.`, explain: bouts.length < 4 ? `Il arrive ici : ${bouts.join(', puis ')}.` : 'Il arrive ici : suis le trait, un ordre après l’autre.', data: { forme: 'arrivee', ...p } };
};
/* de combien de façons poser ces ordres pour faire ce chemin : il n'en faut qu'une */
function facons({ de, sens, ordres, chemin, L, H }, pris = [], reste = ordres) {
  if (!reste.length) return 1;
  return [...new Set(reste)].reduce((n, o) => {
    const s = suivre(de, sens, [...pris, o], L, H), i = reste.indexOf(o);
    return n + (s && s.cases.every((c, k) => chemin[k] && point(c) === point(chemin[k])) ? facons({ de, sens, ordres, chemin, L, H }, [...pris, o], reste.filter((_, j) => j !== i)) : 0);
  }, 0);
}
const ranger = (v1, v2, recule = false) => ({ A, rng }) => {
  for (;;) {
    const p = parcours(rng, 5, 5, A % 1 < 0.5 ? v1 : rng.int(v1, v2), recule), bon = p.ordres.map(ordre), tuiles = rng.shuffle(bon);
    if (tuiles.join() === bon.join() || facons(p) !== 1) continue;
    /* sa gauche n'est pas celle de l'image : chaque pas dit où il va, vu de dessus */
    const vus = suivre(p.de, p.sens, p.ordres, 5, 5).sens, dit = 'Il ' + p.ordres.map((o, i) => (o.length < 2 ? ordre(o).replace('à', 'à sa') : `${enMots(o)} ${VERS[(vus[i] + (o[0] === 'R' ? 2 : 0)) % 4]}`)).join(', ').replace(/, ([^,]*)$/, ', puis $1');
    return { id: `range${bon.length}:${p.de.join('')}${p.sens}-${p.ordres.join('').toLowerCase()}`, ui: 'tuiles', prompt: 'Remets les étapes du chemin dans l’ordre.', say: 'Le chemin du cerf-volant est tracé. Remets ses étapes dans l’ordre.', answer: bon,
      hint: 'Mets-toi à la place du cerf-volant : son nez montre où il va d’abord.', explain: firstFit(EXPLAIN_MAX, dit + ' de l’image.', dit + '.'), data: { forme: 'ordre', ...p, tuiles, dits: Object.fromEntries(p.ordres.map(o => [ordre(o), majuscule(enMots(o))])) } };
  }
};

/* ================= DROITES ET CERCLE ================= */
/* deux droites dans un cadre de 100 : elles se coupent près du centre (a : leur angle), ou restent à l'écart d (parallèles, presque parallèles) */
function deuxDroites(rng, a, d) {
  const o = 15 * rng.int(0, 11) * Math.PI / 180, b = o + a * Math.PI / 180, trait = (x, y, t, l) => [[x - l * Math.cos(t), y - l * Math.sin(t)], [x + l * Math.cos(t), y + l * Math.sin(t)]].map(p => p.map(v => Math.round(v * 100) / 100));
  const [nx, ny] = [-Math.sin(o) * d / 2, Math.cos(o) * d / 2], l = () => rng.float(d ? 30 : 34, d ? 36 : 44);
  return [trait(50 - nx, 50 - ny, o, l()), trait(50 + nx, 50 + ny, b, l())];
}
const cartes = perp => ({ rng }) => {
  const oblique = () => rng.pick([1, -1]) * rng.int(32, 58), presque = () => deuxDroites(rng, rng.pick([1, -1]) * rng.int(16, 21), 40);
  /* « elles ne se touchent pas, donc elles sont parallèles » : l'erreur à faire voir */
  const faux = perp ? [deuxDroites(rng, oblique(), 0), deuxDroites(rng, oblique(), 0), rng.chance(0.6) ? deuxDroites(rng, 0, rng.int(26, 38)) : presque()] : [presque(), deuxDroites(rng, 90, 0), rng.chance(0.5) ? presque() : deuxDroites(rng, oblique(), 0)];
  const bonne = perp ? deuxDroites(rng, 90, 0) : deuxDroites(rng, 0, rng.int(24, 40)), liste = rng.shuffle([bonne, ...faux]);
  return { id: `${perp ? 'perp' : 'para'}:${sceau(liste)}`, ui: 'phrase', prompt: `Touche les droites ${perp ? 'perpendiculaires' : 'parallèles'}.`, answer: liste.indexOf(bonne),
    hint: perp ? 'Des droites perpendiculaires se coupent en faisant un angle droit.' : 'Prolonge-les dans ta tête : des droites parallèles ne se croisent jamais.',
    explain: perp ? 'Elles sont perpendiculaires : elles se coupent en faisant un angle droit.' : 'Elles sont parallèles : elles gardent toujours le même écart.', data: { forme: 'cartes', quoi: perp ? 'perp' : 'para', liste } };
};
const double = ({ A, rng }) => {
  const r = rng.int(2, A < 2.6 ? 10 : 25), rayon = rng.chance(0.5), v = rayon ? r : 2 * r, n = rayon ? 2 * r : r;
  return { id: `${rayon ? 'diametre' : 'rayon'}:${v}`, ui: 'choix', prompt: `Combien mesure le ${rayon ? 'diamètre' : 'rayon'} ?`, say: parle(`Le ${rayon ? 'rayon' : 'diamètre'} mesure ${v} centimètres. Combien mesure le ${rayon ? 'diamètre' : 'rayon'} ?`), answer: n,
    choices: nombres(rng, n, rayon ? [r, ...rng.shuffle([r + 2, 3 * r, n - 1, n + 2])] : [2 * v, ...rng.shuffle([v, v - 2, r - 1, r + 1])], '\u00A0cm'), hint: rayon ? 'Le diamètre, ce sont 2 rayons bout à bout.' : 'Le rayon, c’est la moitié du diamètre.',
    explain: rayon ? `Le diamètre, c’est 2 fois le rayon : 2 fois ${r}, cela fait ${n} centimètres.` : `Le rayon, c’est la moitié du diamètre : la moitié de ${v}, c’est ${n} centimètres.`, data: { forme: 'cercle', donne: rayon ? 'rayon' : 'diametre', v } };
};

/* ================= PATRONS ================= */
const tourne = (c, k, retourne) => { for (let i = 0; i < k; i++) c = c.map(([x, y]) => [-y, x]); if (retourne) c = c.map(([x, y]) => [-x, y]); const x0 = Math.min(...c.map(p => p[0])), y0 = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - x0, y - y0]); };
const auHasard = (rng, plan) => tourne(carres(plan), rng.int(0, 3), rng.chance(0.5));
const voisin = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
/* un carré de moins (il ne tient qu'à un autre), ou un de trop */
function mauvaisCompte(rng, c) {
  const seuls = c.filter(p => c.filter(q => voisin(p, q)).length === 1);
  if (rng.chance(0.6)) { const s = rng.pick(seuls); return tourne(c.filter(p => p !== s), 0); }
  const libres = c.flatMap(p => [[p[0] + 1, p[1]], [p[0] - 1, p[1]], [p[0], p[1] + 1], [p[0], p[1] - 1]]).filter(p => !c.some(q => xy(p) === xy(q)) && c.filter(q => voisin(p, q)).length === 1);
  return tourne([...c, rng.pick(libres)], 0);
}
const patronCube = ({ A, rng }) => {
  const facile = A < 2.9, bon = auHasard(rng, facile ? rng.pick(PATRONS.cube.slice(0, 6)) : rng.pick(PATRONS.cube)), faux = rng.sample(facile ? PATRONS.faux.slice(0, 9) : PATRONS.faux, 3).map(p => auHasard(rng, p));
  if (facile) faux[0] = mauvaisCompte(rng, auHasard(rng, rng.pick(PATRONS.cube.slice(0, 6))));
  const L = rng.shuffle([bon, ...faux]);
  return { id: `cube:${sceau(L)}`, ui: 'phrase', prompt: 'Touche le patron du cube.', answer: L.indexOf(bon), hint: 'Plie-le dans ta tête : 6 faces, et jamais deux au même endroit.',
    explain: facile ? 'Il se plie en cube : ses 6 carrés font les 6 faces. Les autres ont un carré de trop, un de moins, ou deux au même endroit.' : 'Il se plie en cube : ses 6 carrés font les 6 faces. Avec les autres, deux carrés tombent au même endroit.', data: { forme: 'cube', liste: L.map(unite) } };
};
/* un patron de pavé abîmé : une face à la mauvaise taille, au mauvais endroit, ou en moins */
function abime(rng, R, dims) {
  for (;;) {
    const i = rng.int(0, 5), [x, y, l, h] = R[i], P = R.map(r => r.slice());
    const colle = (a, b) => (Math.min(a[1] + a[3], b[1] + b[3]) > Math.max(a[1], b[1]) && (a[0] + a[2] === b[0] || b[0] + b[2] === a[0])) || (Math.min(a[0] + a[2], b[0] + b[2]) > Math.max(a[0], b[0]) && (a[1] + a[3] === b[1] || b[1] + b[3] === a[1]));
    const V = R.filter((r, j) => j !== i && colle(R[i], r));
    if (V.length !== 1) continue;
    const [X, Y, W, H] = V[0], cote = rng.int(0, 2);
    if (cote === 0) { const horiz = Math.min(y + h, Y + H) > Math.max(y, Y), n = rng.pick(dims.filter(d => d !== (horiz ? l : h))); P[i] = horiz ? [x < X ? X - n : x, y, n, h] : [x, y < Y ? Y - n : y, l, n]; }
    else if (cote === 1) { const v = rng.pick(R.filter((r, j) => j !== i)), s = rng.int(0, 3); P[i] = s < 2 ? [s ? v[0] + v[2] : v[0] - l, v[1], l, v[3]] : [v[0], s === 2 ? v[1] + v[3] : v[1] - h, v[2], h]; if (l * h !== P[i][2] * P[i][3]) continue; }
    else P.splice(i, 1);
    if (!libre(P) || sePlie(P) || !P.every(a => P.some(b => a !== b && colle(a, b)))) continue;
    const x0 = Math.min(...P.map(r => r[0])), y0 = Math.min(...P.map(r => r[1]));
    return P.map(([a, b, c, d]) => [a - x0, b - y0, c, d]);
  }
}
const patronDuPave = ({ rng }) => {
  const dims = rng.pick([[3, 2, 1], [4, 2, 1], [3, 1, 2], [2, 4, 1]]), neuf = () => { const P = patronPave(auHasard(rng, rng.pick(PATRONS.cube)), dims), x0 = Math.min(...P.map(r => r[0])), y0 = Math.min(...P.map(r => r[1])); return P.map(([a, b, c, d]) => [a - x0, b - y0, c, d]); };
  const bon = neuf(), faux = {};
  while (Object.keys(faux).length < 3) { const P = abime(rng, neuf(), dims); faux[JSON.stringify(P)] = P; }
  const L = rng.shuffle([bon, ...Object.values(faux)]);
  return { id: `pave:${sceau(L)}`, ui: 'phrase', prompt: 'Touche le patron du pavé.', answer: L.indexOf(bon), hint: 'Dans un pavé, chaque face a sa jumelle en face d’elle. Cherche les 3 paires.', explain: 'Il se plie en pavé : 3 paires de faces pareilles, bien placées.', data: { forme: 'pave', liste: L } };
};

/* ================= LES GABARITS ================= */
const G = (kind, notion, w, make) => ({ kind, notions: [notion], w, make: a => { const q = make(a); return { ...q, id: q.id.toLowerCase() }; } });
const POLYS = ['triscal', 'rectangle', 'pentagone', 'hexagone', 'coude', 'fleche', 'quadri'];
const GABARITS = [
  G('figure', 'formes', 2, figure(['disque', 'carre', 'carre', 'rectangle', 'triangle', 'triangle'])), G('tous', 'formes', 1.2, tous(['triangle', 'triangle', 'carre', 'rectangle', 'disque'])), G('symetrie', 'copier', 1.6, symetrie(['copie'])),
  G('sommets', 'cotes', 1.3, compte('cotes', POLYS)), G('qui', 'cotes', 0.7, qui('cotes')), G('solide', 'solides', 1.8, reconnais(false, ['cube', 'boule', 'cylindre', 'pave', 'cone'])),
  G('geoplan', 'quadrillage', 1.8, dernier(['rectangle', 'rectangle', 'carre'], { rectangle: paves, carre: carresDroits })), G('chemin', 'deplacer', 1.8, arrivee(1, 2)),
  G('solide', 'faces', 1, combien(['cube', 'pave'], ['faces'])), G('solide', 'faces', 1, nature(['cube', 'pave', 'paveCarre'])), G('qui', 'faces', 0.7, qui('faces')), G('geoplan', 'alignes', 1.3, alignes),
  G('solide', 'pyramide', 1, reconnais(false, ['pyramide', 'cone', 'cylindre', 'pave', 'cube'])), G('solide', 'pyramide', 1.2, reconnais(true, ['pyramide', 'pyramide', 'cone', 'cylindre', 'pave', 'cube'])), G('qui', 'pyramide', 0.6, qui('pyramide')),
  G('chemin', 'ordres', 1.2, arrivee(2, 3)), G('chemin', 'ordres', 1.4, ranger(1, 2)),
  G('angle', 'droit', 1, angles(['droit'])), G('figure', 'droit', 1.2, figure(['carreD', 'rectangleD', 'droits4', 'droit1', 'droits0'])), G('sommets', 'droit', 1, compte('droits', Object.keys(DROITS))), G('geoplan', 'centre', 1.2, cercle('centre')),
  G('figure', 'trirect', 1, figure(['trirect'])), G('geoplan', 'trirect', 1.6, triangleQue(rectangleEn, 3, 'trirect', 'un triangle rectangle', 'Un triangle rectangle a un angle droit, comme le coin d’une feuille.', 'C’est un triangle rectangle : un de ses angles est droit.')),
  G('tous', 'trirect', 0.6, tous(['trirect'])), G('qui', 'trirect', 0.8, qui('trirect')), G('solide', 'aretes', 1.4, combien(['cube', 'pave', 'pyramide'], ['faces', 'aretes', 'sommets'])), G('qui', 'aretes', 0.7, qui('aretes')),
  G('geoplan', 'oblique', 1.4, dernier(['carre', 'rectangle'], OBLIQUES)), G('angle', 'aigu', 1.2, angles(['aigu', 'obtus'])), G('angle', 'aigu', 0.7, quelAngle), G('geoplan', 'milieu', 1.4, milieu),
  G('figure', 'losange', 1.2, figure(['losange', 'losange', 'egaux4'])), G('geoplan', 'losange', 1.4, dernier(['losange'], { losange: LOSANGES })), G('tous', 'losange', 0.5, tous(['losange'])), G('qui', 'losange', 0.5, qui('losange')),
  G('figure', 'polygones', 1, figure(['quadrilatere', 'pentagone', 'hexagone'])), G('tous', 'polygones', 0.8, tous(['quadrilatere', 'pentagone', 'hexagone'])), G('qui', 'polygones', 0.7, qui('polygones')),
  G('geoplan', 'rayon', 1.5, a => cercle(a.rng.pick(['rayon', 'diametre', 'diametre']))(a)), G('droites', 'rayon', 1.1, double), G('symetrie', 'sym.v', 2, symetrie(['vertical'])), G('symetrie', 'sym.h', 1.8, symetrie(['horizontal'])),
  G('axe', 'axes', 1, combienAxes(['carre', 'rectangle', 'losange', 'triiso', 'cerfvolant'], ['A', 'E', 'H', 'M', 'T', 'X', 'N', 'Z', 'Y', 'F'])), G('axe', 'axes', 1.4, quelleLigne(['rectangle', 'triiso', 'cerfvolant', 'losange'])),
  G('solide', 'perspective', 1, combien(['pyramide', 'pyramide3', 'pave'], ['faces', 'aretes', 'sommets'])), G('solide', 'perspective', 0.9, nature(['pyramide', 'pyramideN'])), G('solide', 'perspective', 0.8, reconnais(true, ['pyramide', 'pave', 'cone', 'cylindre'])), G('qui', 'perspective', 0.5, qui('perspective')),
  G('patron', 'patron', 1.6, patronCube),
  G('figure', 'triangles', 1.2, figure(['triiso', 'triequi', 'egaux2'])), G('geoplan', 'triangles', 1.4, triangleQue(isocele, 3, 'isocele', 'un triangle isocèle', 'Un triangle isocèle a 2 côtés de la même longueur.', 'C’est un triangle isocèle : il a 2 côtés égaux.')), G('qui', 'triangles', 0.8, qui('triangles')), G('tous', 'triangles', 0.6, tous(['triiso'])),
  G('droites', 'perp', 1.1, cartes(true)), G('geoplan', 'perp', 1.2, droite('perp')), G('droites', 'para', 1.1, cartes(false)), G('geoplan', 'para', 1.2, droite('para')), G('geoplan', 'distance', 1.1, cercle('distance')),
  G('solide', 'prisme', 1, reconnais(true, ['prisme'])), G('solide', 'prisme', 1, combien(PRISMES, ['faces', 'aretes', 'sommets'])), G('solide', 'prisme', 0.6, nature(['prisme'])), G('solide', 'prisme', 0.7, reconnais(false, ['prisme'])), G('qui', 'prisme', 0.5, qui('prisme')),
  G('symetrie', 'sym.fig', 2, symetrie(['vertical', 'horizontal'])), G('tous', 'inclus', 1.6, tous(['rectangleI', 'losangeI'])), G('qui', 'inclus', 0.8, vrai), G('cubes', 'cubes', 1.8, empile),
  G('axe', 'axes2', 1, combienAxes(['parallelogramme', 'hexareg', 'pentareg', 'triequi', 'trapeze', 'losange', 'rectangle', 'trapezeRect'], ['K', 'I', 'V', 'L'])), G('axe', 'axes2', 1.2, quelleLigne(['losange', 'triequi', 'trapeze', 'rectangle', 'carre'])),
  G('chemin', 'ordres2', 1.3, arrivee(3, 3, true)), G('chemin', 'ordres2', 1.3, ranger(2, 2, true)),
  G('figure', 'trapeze', 1.4, figure(['trapeze', 'trapezeR', 'para1', 'droits2'])), G('geoplan', 'trapeze', 1.5, trapeze), G('qui', 'trapeze', 0.7, qui('trapeze')), G('tous', 'trapeze', 0.6, tous(['trapeze'])),
  G('symetrie', 'sym.d', 2.4, symetrie(['diagonale', 'autre'])), G('patron', 'patron.pave', 1.8, patronDuPave), G('cubes', 'boite', 1.6, complete)
];

export const gen = moteur(axis, NOTIONS, GABARITS);
