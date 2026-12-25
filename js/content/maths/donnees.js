/* ============ TABLEAUX ET GRAPHIQUES — axe 'ma.donnees' · jeu « Le Carnet du ranch » (v2.22, CDC v2 §4.1) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe pour (A, graine), pour tout A ∈ [0 ; 5,6] ; le tirage est
   celui de nombres.js (`moteur`) ; opts : avoid, kind, notion, locked, muet, classe.

   ---------- SOURCES (relues le 24/12/2026) ----------
   Mathématiques, cycle 2 (BO n°41 du 31/10/2024, annexe 4), « Organisation et gestion de données » :
   CP  : ranger ses données dans un tableau ou un diagramme en barres (deux à cinq valeurs) ; « le plus », « le moins », « autant que » ;
         compléter un tableau à double entrée (forme et couleur).
   CE1 : lire un diagramme en barres « gradué de un en un » et un tableau à double entrée.
   CE2 : problèmes à partir d'un tableau ou d'un diagramme, échelle adaptée, tableau à compléter avec ses totaux, barre manquante d'après le
         total ; caractères quantitatifs (nombre de frères et sœurs).
   Cycle 3 (BO n°16 du 17/04/2025, annexe 2), « Organisation et gestion de données et probabilités » : CM1 : courbes, points à placer, problèmes
   en plusieurs étapes ; « impossible », « certain », « probable », « peu probable », « une chance sur deux ». CM2 : diagramme circulaire,
   reconnaître le graphique d'un tableau, « a chances sur b », comparer des chances, une pièce « ne se souvient pas ».
   Relu le 25/12/2026 (v2.26) : CM2, « recenser toutes les issues possibles d'une expérience aléatoire en deux étapes dans un tableau » ; CM1 et CM2,
   « Identifier une situation de proportionnalité », avec des phrases : « les élèves n'utilisent pas de tableaux de proportionnalité au cours moyen ».

   ---------- ITEM : { …contrat commun, data } ----------
   data = { titre, dessin: 'barres' | 'courbe' | 'rond' | 'roue' | 'roues' | 'sac' | 'pieces', serie: [{ nom, img?, v, f? }] (une barre, un point ou une part), max, pas (graduations de
            l'axe), cubes? (CP : une case par objet), tas? (CP : les images à compter), trou? (rang de la barre ou du point à placer), cran (ce dont
            le doigt avance), vise: [rangs] (ce dont parle la question : montré à l'aide), unite?, abscisse? (nom de l'axe du bas),
            table?: { cols, rows, cases: [[…]], trou?: [ligne, colonne], vise: [[ligne, colonne]], unite?, formes?, teintes? }, fractions? (écrites dans la légende),
            parts? (couleurs de la roue ou des billes), roues? ({ A, B }), pieces?, depart? (la barre dont on parle), note? (des phrases écrites
            dans le carnet) } ; table.cache : les cases restent vides jusqu'à la réponse
   choix dessinés : choice.forme = [forme, couleur], choice.parts = [fractions du rond]
   'wagon' : toucher une barre ou un point (answer = son rang) ; 'geste' : monter la barre ou le point qui manque (answer = sa valeur)
   Clé : 'ma.donnees:<kind>:<sujet>[:<variante>]'. */

import { capFirst, fmtNum as nb, frList, firstFit, HINT_MAX, EXPLAIN_MAX } from '../../core/util.js';
import { moteur, qcm } from './nombres.js';

export const axis = 'ma.donnees';
export const KINDS = Object.freeze(['plus', 'autant', 'barre', 'lire', 'ecart', 'tout', 'case', 'tableau', 'complete', 'tarif', 'moment', 'quel', 'part', 'hasard', 'chances', 'compare', 'piece', 'issues', 'etapes', 'proportion', 'piege']);

const N = (at, fam, note, src = 'annee') => ({ at, fam: axis + ':' + fam, src, note });
export const NOTIONS = Object.freeze({
  'ma.donnees:plus': N('CP-P2', 'barres', '« le plus », « le moins » sur un diagramme en barres', 'bo'),
  'ma.donnees:ranger': N('CP-P2', 'barres', 'compter une collection et monter sa barre', 'bo'),
  'ma.donnees:lire': N('CP-P3', 'barres', 'lire la hauteur d’une barre', 'bo'),
  'ma.donnees:autant': N('CP-P3', 'barres', '« autant que » : deux barres de même hauteur', 'bo'),
  'ma.donnees:case': N('CP-P4', 'tableau', 'compléter un tableau à double entrée : forme et couleur', 'bo'),
  'ma.donnees:axe': N('CE1-P1', 'barres', 'axe gradué de un en un', 'bo'),
  'ma.donnees:tableau': N('CE1-P2', 'tableau', 'lire un tableau à double entrée', 'bo'),
  'ma.donnees:ecart': N('CE1-P3', 'barres', 'combien de plus : l’écart entre deux barres'),
  'ma.donnees:tout': N('CE1-P4', 'barres', 'combien en tout : ajouter les barres'),
  'ma.donnees:total': N('CE1-P4', 'tableau', 'lire la ligne et la colonne des totaux'),
  'ma.donnees:echelle': N('CE2-P1', 'barres', 'axe gradué de 2 en 2, de 5 en 5, de 10 en 10', 'bo'),
  'ma.donnees:complete': N('CE2-P2', 'tableau', 'compléter un tableau grâce à ses totaux', 'bo'),
  'ma.donnees:nombre': N('CE2-P3', 'barres', 'caractère quantitatif : « 2 frères ou sœurs, ou plus »', 'bo'),
  'ma.donnees:reste': N('CE2-P4', 'barres', 'la barre manquante d’après le total', 'bo'),
  'ma.donnees:courbe': N('CM1-P1', 'courbe', 'lire une courbe', 'bo'),
  'ma.donnees:evolution': N('CM1-P2', 'courbe', 'de combien la courbe monte ou descend', 'bo'),
  'ma.donnees:points': N('CM1-P2', 'courbe', 'placer un point dans un repère', 'bo'),
  'ma.donnees:tarif': N('CM1-P3', 'tableau', 'problème en deux étapes à partir d’un tableau', 'bo'),
  'ma.donnees:hasard': N('CM1-P3', 'chances', 'impossible, peu probable, une chance sur deux, probable, certain', 'bo'),
  'ma.donnees:grand': N('CM1-P4', 'barres', 'axe gradué de 20 en 20, de 50 en 50, de 100 en 100'),
  'ma.donnees:rond': N('CM2-P1', 'rond', 'diagramme circulaire : la moitié, le quart', 'bo'),
  'ma.donnees:chances': N('CM2-P2', 'chances', '« 3 chances sur 8 »', 'bo'),
  'ma.donnees:quel': N('CM2-P2', 'rond', 'reconnaître le diagramme d’un tableau', 'bo'),
  'ma.donnees:fractions': N('CM2-P3', 'rond', 'diagramme circulaire : fractions écrites sur les parts', 'bo'),
  'ma.donnees:compare': N('CM2-P3', 'chances', 'comparer deux chances, et une chance sur deux', 'bo'),
  'ma.donnees:piece': N('CM2-P4', 'chances', 'une pièce ne se souvient pas du lancer d’avant', 'bo'),
  'ma.donnees:proportion': N('CM1-P4', 'proportion', 'dire si deux grandeurs sont proportionnelles', 'bo'),
  'ma.donnees:piege': N('CM1-P5', 'proportion', 'proportionnel ou pas : 40 musiciens ne jouent pas plus longtemps que 20', 'bo'),
  'ma.donnees:etapes': N('CM2-P4', 'chances', 'deux étapes : tous les résultats dans un tableau, puis « 1 chance sur 4 »', 'bo')
});
export const FAMILIES = Object.freeze({
  'ma.donnees:barres': { child: 'les graphiques en barres', adult: 'Lire et compléter un diagramme en barres', icon: '📊' },
  'ma.donnees:tableau': { child: 'les tableaux', adult: 'Lire et compléter un tableau à double entrée', icon: '📋' },
  'ma.donnees:courbe': { child: 'les courbes', adult: 'Lire une courbe, placer un point', icon: '📈' },
  'ma.donnees:rond': { child: 'les diagrammes en rond', adult: 'Lire un diagramme circulaire', icon: '🥧' },
  'ma.donnees:chances': { child: 'les chances au hasard', adult: 'Probabilités : du « certain » à « 3 chances sur 8 »', icon: '🎡' },
  'ma.donnees:proportion': { child: 'ce qui est proportionnel', adult: 'Reconnaître une situation de proportionnalité', icon: '⚖️' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ================= SUJETS : un titre, des barres possibles, et toutes les phrases qui en parlent ================= */
const NB = '\u00A0';
const de = n => (/^[aeiouéèêœh]/i.test(n) ? 'd’' : 'de ') + n;
const hint = (...v) => firstFit(HINT_MAX, ...v), explain = (...v) => firstFit(EXPLAIN_MAX, ...v);
const somme = l => l.reduce((s, x) => s + x, 0);
const jusqua = (tire, ok) => { for (let i = 0; i < 5000; i++) { const x = tire(); if (ok(x)) return x; } throw new Error('donnees : tirage impossible'); };
const cats = (noms, nom = n => 'des ' + n) => noms.map(([n, img]) => ({ nom: n, img, barre: nom(n) }));

/* des choses à compter ; e : « e » du féminin */
const choses = (id, titre, tout, e, noms) => {
  const nb = `nombreu${e ? 'ses' : 'x'}`;
  return { id, titre, tout, cats: cats(noms), toucher: 'Touche leur barre.', combien: c => `Combien y a-t-il ${de(c.nom)} ?`, dit: (c, v) => `il y a ${v} ${c.nom}`,
    plus: `Quel${e}s ${tout} sont les plus ${nb} ?`, moins: `Quel${e}s ${tout} sont les moins ${nb} ?`, autant: c => `Quel${e}s ${tout} sont aussi ${nb} que les ${c.nom} ?`,
    ecart: (a, b) => `Combien y a-t-il ${de(a.nom)} de plus que ${de(b.nom)} ?`, somme: `Combien y a-t-il ${de(tout)} en tout ?` };
};
const ANIMAUX = choses('animaux', 'Les animaux du ranch', 'animaux', '', [['lapins', '🐰'], ['poules', '🐔'], ['moutons', '🐑'], ['chèvres', '🐐'], ['poneys', '🐴'], ['canards', '🦆'], ['vaches', '🐮'], ['cochons', '🐷']]);
const FRUITS = choses('fruits', 'Les fruits du marché', 'fruits', '', [['pommes', '🍎'], ['poires', '🍐'], ['fraises', '🍓'], ['cerises', '🍒'], ['citrons', '🍋'], ['bananes', '🍌']]);
const FLEURS = choses('fleurs', 'Les fleurs du jardin', 'fleurs', 'le', [['roses', '🌹'], ['tulipes', '🌷'], ['tournesols', '🌻'], ['marguerites', '🌼']]);
const CHOSES = [ANIMAUX, FRUITS, FLEURS];

const JOURS = cats([['lundi'], ['mardi'], ['mercredi'], ['jeudi'], ['vendredi']], n => 'de ' + n);
const SEMAINES = [
  { id: 'oeufs', titre: 'Les œufs ramassés', tout: 'œufs', cats: JOURS, suite: true, toucher: 'Touche sa barre.', combien: c => `Combien d’œufs a-t-on ramassés ${c.nom} ?`, dit: (c, v) => `${v} œufs ${c.nom}`,
    plus: 'Quel jour a-t-on ramassé le plus d’œufs ?', moins: 'Quel jour a-t-on ramassé le moins d’œufs ?', autant: c => `Quel jour a-t-on ramassé autant d’œufs que ${c.nom} ?`,
    ecart: (a, b) => `Combien d’œufs de plus ${a.nom} que ${b.nom} ?`, somme: 'Combien d’œufs a-t-on ramassés en tout ?' },
  { id: 'visites', titre: 'Les visiteurs du ranch', tout: 'visiteurs', cats: JOURS, suite: true, toucher: 'Touche sa barre.', combien: c => `Combien de visiteurs sont venus ${c.nom} ?`, dit: (c, v) => `${v} visiteurs ${c.nom}`,
    plus: 'Quel jour a eu le plus de visiteurs ?', moins: 'Quel jour a eu le moins de visiteurs ?', autant: c => `Quel jour a eu autant de visiteurs que ${c.nom} ?`,
    ecart: (a, b) => `Combien de visiteurs de plus ${a.nom} que ${b.nom} ?`, somme: 'Combien de visiteurs sont venus en tout ?' }
];
const vote = (id, titre, un, l) => ({ id, titre, tout: 'voix', cats: l, toucher: 'Touche sa barre.', combien: c => `Combien d’élèves préfèrent les ${c.nom} ?`, dit: (c, v) => `${v} élèves préfèrent les ${c.nom}`,
  plus: `Quel ${un} a le plus de voix ?`, moins: `Quel ${un} a le moins de voix ?`, autant: c => `Quel ${un} a autant de voix que les ${c.nom} ?`,
  ecart: (a, b) => `Combien de voix séparent les ${a.nom} et les ${b.nom} ?`, somme: 'Combien d’élèves ont voté ?' });
const VOTES = [vote('vote.fruits', 'Notre fruit préféré', 'fruit', FRUITS.cats), vote('vote.animaux', 'Notre animal préféré', 'animal', ANIMAUX.cats)];
const TOUS = [...CHOSES, ...SEMAINES, ...VOTES];

/* n barres, dans l'ordre si ce sont des jours, de valeurs multiples de cran entre bas et haut ; la plus haute monte au moins aux deux tiers de l'axe */
function serie(rng, S, n, bas, haut, cran, ok = () => true) {
  const l = S.suite ? S.cats.slice(0, n) : rng.shuffle(S.cats).slice(0, n);
  const v = jusqua(() => l.map(() => cran * rng.int(Math.ceil(bas / cran), Math.floor(haut / cran))), v => Math.max(...v) >= haut * 0.66 && new Set(v).size > 1 && ok(v));
  return l.map((c, i) => ({ ...c, v: v[i] }));
}
const seul = (v, x) => v.filter(y => y === x).length === 1;
const differents = v => new Set(v).size === v.length;
const id = (S, l, ...plus) => [S.id, l.map(c => S.cats.findIndex(x => x.nom === c.nom)).join('.') + '-' + l.map(c => c.v).join('.'), ...plus].join(':');
/* l'axe s'arrête à la première graduation au-dessus de la plus haute barre : il ne dit rien de la réponse */
const barres = (S, l, pas, plus = {}) => ({ titre: S.titre, dessin: 'barres', serie: l.map(({ nom, img, v }) => ({ nom, img, v })), pas, max: pas * Math.max(4, Math.ceil(Math.max(...l.map(c => c.v)) / pas)), ...plus });
/* où s'arrête une barre : en face d'un nombre, ou au milieu de deux */
const arret = (v, pas) => (v % pas ? `au milieu, entre ${v - pas / 2} et ${v + pas / 2} : c’est ${v}` : `à ${v}`);

/* ================= BARRES ================= */
const CP = [1, 9, 1, 1], CE1 = [3, 12, 1, 1];      /* [plus petite valeur, plus grande, cran des valeurs, graduation] */
const ECHELLES = [[4, 20, 1, 2], [4, 20, 2, 2], [10, 50, 5, 5], [10, 90, 5, 10], [20, 100, 10, 10]], GRANDES = [[40, 200, 10, 20], [100, 500, 25, 50], [200, 1000, 50, 100]];
const deux = v => Math.min(...v) >= 2;            /* « 1 lapins » : jamais */

const plus = (sujets, nb, [bas, haut, cran, pas], cubes) => ({ rng }) => {
  const S = rng.pick(sujets), sens = rng.pick(['plus', 'moins']), M = sens === 'plus' ? Math.max : Math.min, l = serie(rng, S, rng.int(...nb), bas, haut, cran, v => seul(v, M(...v))), v = l.map(c => c.v), i = v.indexOf(M(...v));
  return { id: id(S, l, sens), ui: 'wagon', prompt: firstFit(60, S[sens] + ' ' + S.toucher, S[sens]), answer: i, hint: sens === 'plus' ? 'Cherche la barre qui monte le plus haut.' : 'Cherche la barre la plus basse.',
    explain: `La barre ${l[i].barre} est la plus ${sens === 'plus' ? 'haute' : 'basse'} : elle s’arrête à ${v[i]}.`, data: barres(S, l, pas, { cubes, vise: [i] }) };
};
const autant = (sujets, nb, [bas, haut, cran, pas], cubes) => ({ rng }) => {
  const S = rng.pick(sujets), l = serie(rng, S, rng.int(...nb), bas, haut, cran, v => new Set(v).size === v.length - 1), v = l.map(c => c.v);
  const paire = v.map((x, i) => i).filter(i => !seul(v, v[i])), [a, i] = rng.shuffle(paire);
  return { id: id(S, l, 'n' + a), ui: 'wagon', prompt: firstFit(60, S.autant(l[a]) + ' ' + S.toucher, S.autant(l[a])), answer: i, hint: `Regarde où s’arrête la barre ${l[a].barre}. Quelle autre barre s’arrête à la même hauteur ?`,
    explain: `La barre ${l[a].barre} et la barre ${l[i].barre} s’arrêtent toutes les deux à ${v[i]}.`, data: barres(S, l, pas, { cubes, vise: [a, i], depart: a }) };
};
const lire = (sujets, nb, [bas, haut, cran, pas], forme, cubes) => ({ rng }) => {
  const S = rng.pick(sujets), l = serie(rng, S, rng.int(...nb), bas, haut, cran, v => deux(v) && differents(v) && (cran === pas || v.some(x => x % pas))), v = l.map(c => c.v);
  const i = rng.pick(cran === pas ? v.map((x, k) => k) : v.map((x, k) => k).filter(k => v[k] % pas || rng.chance(0.3)).concat(v.findIndex(x => x % pas))), c = l[i];
  const q = { id: id(S, l, 'n' + i), prompt: S.combien(c), answer: v[i], hint: cran === pas ? `Cherche la barre ${c.barre}, puis va voir en face quel nombre elle touche.` : `Cherche la barre ${c.barre}. Elle s’arrête peut-être entre deux nombres : lequel est au milieu ?`,
    explain: explain(`La barre ${c.barre} s’arrête ${arret(v[i], pas)} : ${S.dit(c, v[i])}.`), data: barres(S, l, pas, { cubes, vise: [i] }) };
  if (forme !== 'choix') return { ...q, ui: 'pave' };
  const n = x => ({ label: String(x), value: x });
  return { ...q, ui: 'choix', choices: qcm(rng, n(v[i]), [...rng.shuffle(v.filter(x => x !== v[i])), v[i] + 1, v[i] - 1].filter(x => x > 0).map(n)) };
};
const ecart = (sujets, nb, [bas, haut, cran, pas]) => ({ rng }) => {
  const S = rng.pick(sujets), l = serie(rng, S, rng.int(...nb), bas, haut, cran, v => deux(v) && differents(v)), v = l.map(c => c.v), [a, b] = rng.shuffle(v.map((x, i) => i)).slice(0, 2).sort((x, y) => v[y] - v[x]);
  return { id: id(S, l, `e${a}.${b}`), ui: 'pave', prompt: S.ecart(l[a], l[b]), answer: v[a] - v[b], hint: `Lis la barre ${l[a].barre} et la barre ${l[b].barre}, puis cherche l’écart entre les deux nombres.`,
    explain: `La barre ${l[a].barre} s’arrête à ${v[a]}, la barre ${l[b].barre} à ${v[b]} : ${v[a]} − ${v[b]} = ${v[a] - v[b]}.`, data: barres(S, l, pas, { vise: [a, b] }) };
};
const tout = (sujets, nb, [bas, haut, cran, pas]) => ({ rng }) => {
  const S = rng.pick(sujets), l = serie(rng, S, rng.int(...nb), bas, haut, cran, deux), v = l.map(c => c.v), t = somme(v);
  return { id: id(S, l, 'tout'), ui: 'pave', prompt: S.somme, answer: t, hint: 'Lis toutes les barres, l’une après l’autre, puis ajoute les nombres.', explain: `${v.join(' + ')} = ${t} en tout.`, data: barres(S, l, pas, { vise: v.map((x, i) => i) }) };
};
/* le CP compte les images et monte la barre ; le CE1 la monte d'après une phrase ; le CE2 d'après le total */
const monte = (sujets, nb, [bas, haut, cran, pas], mode) => ({ rng }) => {
  const S = rng.pick(sujets), l = serie(rng, S, rng.int(...nb), bas, haut, cran, v => deux(v) && (mode !== 'compte' || somme(v) <= 16)), v = l.map(c => c.v), i = rng.int(0, l.length - 1), c = l[i], t = somme(v), vus = v.filter((x, k) => k !== i);
  const d = barres(S, l, pas, { trou: i, cran, cubes: mode === 'compte', vise: mode === 'total' ? v.map((x, k) => k) : [i], ...(mode === 'compte' ? { tas: rng.shuffle(l.flatMap(x => Array(x.v).fill(x.img))) } : {}) });
  d.max = haut + pas;            /* l'axe ne dépend pas des barres : il ne dit rien de celle qui manque */
  const q = { id: id(S, l, 'h' + i), ui: 'geste', answer: v[i], data: d };
  if (mode === 'compte') return { ...q, prompt: `Compte les ${c.nom}, puis monte leur barre.`, hint: `Touche les ${c.nom} en les comptant, sans en oublier. Puis monte la barre jusqu’à ce nombre.`, explain: `${capFirst(S.dit(c, v[i]))} : la barre monte jusqu’à ${v[i]}.` };
  if (mode === 'phrase') return { ...q, prompt: S.suite ? `${capFirst(c.nom)} : ${v[i]} ${S.tout}. Monte la barre.` : `${capFirst(S.dit(c, v[i]))}. Monte leur barre.`, hint: `Cherche ${v[i]} à gauche, puis monte la barre juste en face.`, explain: `La barre ${c.barre} s’arrête ${arret(v[i], pas)}.` };
  const debut = S.suite ? `${t} ${S.tout} en tout.` : `Il y a ${t} ${S.tout} en tout.`;
  return { ...q, id: q.id + ':t', prompt: `${debut} Monte la barre ${c.barre}.`, hint: `Ajoute d’abord les barres que tu vois. Combien manque-t-il pour aller jusqu’à ${t} ?`, explain: `${vus.join(' + ')} = ${somme(vus)}, et ${t} − ${somme(vus)} = ${v[i]} : la barre monte jusqu’à ${v[i]}.` };
};
/* caractère quantitatif : l'axe du bas porte des nombres, à ne pas confondre avec la hauteur des barres */
const NOMBRES = [
  { id: 'fratrie', titre: 'Nos frères et sœurs', abscisse: 'frères et sœurs', un: 'élèves', a: n => `ont ${n} frères ou sœurs` },
  { id: 'rubans', titre: 'Les rubans des poneys', abscisse: 'rubans', un: 'poneys', a: n => `ont gagné ${n} rubans` }
];
const quantite = (S0 => ({ rng }) => {
  const S = { ...rng.pick(S0), cats: cats([['0'], ['1'], ['2'], ['3'], ['4']]), suite: true }, l = serie(rng, S, 5, 2, 14, 1, differents), v = l.map(c => c.v), n = rng.int(2, 4), plusieurs = n < 4 && rng.chance(0.5), i = plusieurs ? [2, 3, 4].filter(k => k >= n) : [n], r = somme(i.map(k => v[k]));
  return { id: id(S, l, (plusieurs ? 'p' : 'n') + n), ui: 'pave', prompt: `Combien ${de(S.un)} ${S.a(n)}${plusieurs ? ', ou plus' : ''} ?`, answer: r,
    hint: plusieurs ? `« ${n} ou plus » : prends la barre ${n} et toutes celles qui sont à sa droite.` : `Cherche ${n} sur la ligne du bas, puis lis la hauteur de sa barre.`,
    explain: plusieurs ? `Barres ${frList(i.map(String))} : ${i.map(k => v[k]).join(' + ')} = ${r}.` : `La barre ${n} monte jusqu’à ${r} : ${r} ${S.un} ${S.a(n)}.`, data: barres(S, l, 1, { titre: S.titre, abscisse: S.abscisse, vise: i }) };
})(NOMBRES);

/* ================= TABLEAUX ================= */
const COULEURS = { rouge: ['rouge', '#ff6b6b'], bleu: ['bleu', '#5aa9ff'], vert: ['vert', '#5fc46a'], jaune: ['jaune', '#ffd24a'] }, FORMES = { rond: 'ronds', carré: 'carrés', triangle: 'triangles', cœur: 'cœurs' };
const forme = ({ rng }) => {
  const rows = rng.shuffle(Object.keys(COULEURS)).slice(0, 3), cols = rng.shuffle(Object.keys(FORMES)).slice(0, 3), r = rng.int(0, 2), c = rng.int(0, 2), f = (col, fo) => ({ label: `un ${fo} ${col}`, value: `${fo}-${col}`, forme: [fo, col] });
  const autre = (l, i) => rng.pick(l.filter((x, k) => k !== i));
  const [r2, c2] = [autre(rows, r), autre(cols, c)];
  return { id: `formes:${rows.map(x => x[0]).join('')}${cols.map(x => x[0]).join('')}${r}${c}`.normalize('NFD').replace(/œ/g, 'o').replace(/[^\w:]/g, ''), ui: 'choix', prompt: 'Quelle forme va dans la case vide ?', answer: `${cols[c]}-${rows[r]}`,
    choices: rng.shuffle([f(rows[r], cols[c]), f(r2, cols[c]), f(rows[r], c2), f(r2, c2)]), nommer: false, hint: 'Regarde la couleur au début de la ligne, puis la forme en haut de la colonne.',
    explain: `Ligne ${bille(rows[r])}, colonne des ${FORMES[cols[c]]} : c’est un ${cols[c]} ${rows[r]}.`,
    data: { titre: 'Le tableau des formes', table: { cols, rows, cases: rows.map(x => cols.map(y => [y, x])), trou: [r, c], vise: [[r, c]], formes: true } } };
};
/* tableaux à double entrée : une question par case ; total : la ligne et la colonne « Total ». Les grands nombres sont pour le premier
   (838 poneys noirs, 862 garçons en voiture : non) */
const TABLES = [
  { id: 'jours', titre: 'Les visiteurs du ranch', rows: ['mardi', 'mercredi', 'samedi', 'dimanche'], cols: ['matin', 'après-midi'], q: (r, c) => `Combien de visiteurs sont venus ${r} ${c} ?`, qr: r => `Combien de visiteurs sont venus ${r} en tout ?`, qc: c => `Combien de visiteurs sont venus le ${c} en tout ?`.replace('le après-midi', 'l’après-midi') },
  { id: 'ecole', titre: 'Pour aller à l’école', rows: ['à pied', 'à vélo', 'en voiture', 'en bus'], cols: ['filles', 'garçons'], q: (r, c) => `Combien de ${c} vont à l’école ${r} ?`, qr: r => `Combien d’élèves vont à l’école ${r} ?`, qc: c => `Combien de ${c} y a-t-il en tout ?` },
  { id: 'robes', titre: 'Les animaux du ranch', rows: ['lapins', 'poneys', 'moutons', 'canards'], cols: ['blancs', 'noirs', 'bruns'], q: (r, c) => `Combien de ${r} ${c} y a-t-il ?`, qr: r => `Combien de ${r} y a-t-il en tout ?`, qc: c => `Combien d’animaux sont ${c} en tout ?` }
];
const croise = (rng, bas, haut, nl) => {
  const T = rng.pick(haut > 100 ? TABLES.slice(0, 1) : TABLES), pris = rng.shuffle(T.rows).slice(0, nl), garde = T.rows.filter(x => pris.includes(x));
  const v = jusqua(() => garde.map(() => T.cols.map(() => rng.int(bas, haut))), m => differents(m.flat()));
  return { T, rows: garde, cols: T.cols, v, sl: v.map(somme), sc: T.cols.map((x, j) => somme(v.map(l => l[j]))) };
};
const cle = (t, ...x) => [t.T.id, t.v.map(l => l.join('.')).join('-'), ...x].join(':');
const tableau = (bas, haut, nl, total) => ({ rng }) => {
  const t = croise(rng, bas, haut, nl), r = rng.int(0, nl - 1), c = rng.int(0, t.cols.length - 1), quoi = total ? rng.pick(['r', 'c']) : 'x';
  const table = { rows: total ? [...t.rows, 'Total'] : t.rows, cols: total ? [...t.cols, 'Total'] : t.cols, cases: total ? [...t.v.map((l, i) => [...l, t.sl[i]]), [...t.sc, somme(t.sl)]] : t.v };
  const [R, C] = quoi === 'x' ? [r, c] : quoi === 'r' ? [r, t.cols.length] : [nl, c], a = table.cases[R][C];
  return { id: cle(t, quoi + R + C), ui: 'pave', prompt: quoi === 'x' ? t.T.q(t.rows[r], t.cols[c]) : quoi === 'r' ? t.T.qr(t.rows[r]) : t.T.qc(t.cols[c]), answer: a,
    hint: `Suis la ligne « ${table.rows[R]} » avec un doigt, et descends la colonne « ${table.cols[C]} » avec l’autre.`, explain: `Ligne « ${table.rows[R]} », colonne « ${table.cols[C]} » : c’est ${a}.`, data: { titre: t.T.titre, table: { ...table, vise: [[R, C]] } } };
};
const complete = (bas, haut, nl) => ({ rng }) => {
  const t = croise(rng, bas, haut, nl), nc = t.cols.length, somm = rng.chance(0.35), parLigne = rng.chance(0.5), r = rng.int(0, nl - 1), c = rng.int(0, nc - 1);
  const [R, C] = !somm ? [r, c] : parLigne ? [r, nc] : [nl, c], cases = [...t.v.map((l, i) => [...l, t.sl[i]]), [...t.sc, somme(t.sl)]], a = cases[R][C];
  /* la case qui manque se retrouve par sa ligne ou par sa colonne : on montre la plus courte, sa ligne */
  const ligne = !somm || parLigne, reste = ligne ? t.v[r].filter((x, j) => somm || j !== c) : t.v.map(l => l[c]), total = ligne ? t.sl[r] : t.sc[c], nom = ligne ? `la ligne « ${t.rows[r]} »` : `la colonne « ${t.cols[c]} »`;
  return { id: cle(t, `m${R}${C}`), ui: 'pave', prompt: 'Quel nombre manque dans le tableau ?', answer: a,
    hint: somm ? `C’est le total : ajoute tous les nombres de ${nom}.` : `Regarde ${nom} : son total est ${nb(total)}. Que faut-il ajouter à ${reste.length > 1 ? 'ses autres nombres' : reste[0]} pour y arriver ?`,
    explain: somm ? `${reste.map(x => nb(x)).join(' + ')} = ${nb(a)}.` : `Dans ${nom}, le total est ${nb(total)} : ${nb(total)} − ${reste.join(' − ')} = ${a}.`,
    data: { titre: t.T.titre, table: { rows: [...t.rows, 'Total'], cols: [...t.cols, 'Total'], cases, trou: [R, C], vise: ligne ? [...t.cols, 0].map((x, j) => [R, j]) : [...t.rows, 0].map((x, i) => [i, C]) } } };
};
const TARIFS = [['balade à poney', 5, 9], ['tour de calèche', 2, 6], ['goûter à la ferme', 3, 8], ['atelier fromage', 4, 9], ['entrée du ranch', 2, 7]];
const tarif = ({ rng }) => {
  const l = rng.shuffle(TARIFS).slice(0, 3).map(([nom, a, b]) => { const e = rng.int(a, a + 2); return [nom, e, rng.int(Math.max(e + 1, b - 1), b + 2)]; }), r = rng.int(0, 2), [nom, e, a] = l[r], ne = rng.int(2, 5), na = jusqua(() => rng.int(2, 4), x => x !== ne), s = ne * e + na * a;
  return { id: `prix:${l.map(x => x.slice(1).join('.')).join('-')}:${r}${ne}${na}`, ui: 'pave', prompt: `${capFirst(nom)} pour ${ne} enfants et ${na} adultes : quel prix ?`, answer: s,
    hint: `Lis la ligne « ${nom} ». Calcule le prix des enfants, puis celui des adultes, et ajoute.`, explain: `Enfants : ${ne} × ${e} = ${ne * e}. Adultes : ${na} × ${a} = ${na * a}. ${ne * e} + ${na * a} = ${s}${NB}€.`,
    data: { titre: 'Les prix du ranch', table: { cols: ['enfant', 'adulte'], rows: l.map(x => x[0]), cases: l.map(x => [x[1], x[2]]), vise: [[r, 0], [r, 1]], unite: '€' } } };
};

/* ================= COURBES ================= */
const HEURES = ['8 h', '10 h', '12 h', '14 h', '16 h', '18 h'].map(x => x.replace(' ', NB));
/* la température monte puis descend (sommet à midi, à 14 h ou à 16 h) ; le tournesol ne fait que grandir */
const temperature = (rng, cran) => {
  const sommet = rng.int(2, 4), v = jusqua(() => { const l = [cran * rng.int(1, 5)]; for (let i = 1; i < 6; i++) l.push(l[i - 1] + cran * (i <= sommet ? rng.int(1, 4) : -rng.int(1, 3))); return l; }, l => Math.min(...l) > 0 && Math.max(...l) >= 7 && Math.max(...l) <= 28 && Math.max(...l) - Math.min(...l) <= 15);
  return { id: 'meteo', titre: 'La température dehors', unite: '°C', cats: cats(HEURES.map(x => [x])), l: HEURES.map((nom, i) => ({ nom, v: v[i] })) };
};
const tournesol = (rng, cran) => {
  const l = [cran * rng.int(1, 2)]; for (let i = 1; i < 6; i++) l.push(l[i - 1] + cran * rng.int(1, 4));
  return { id: 'tournesol', titre: 'La taille du tournesol', unite: 'cm', abscisse: 'semaine', cats: cats(['1', '2', '3', '4', '5', '6'].map(x => [x])), l: l.map((v, i) => ({ nom: String(i + 1), v })) };
};
const courbe = (S, pas, plus) => ({ titre: S.titre, dessin: 'courbe', unite: S.unite, ...(S.abscisse ? { abscisse: S.abscisse } : {}), serie: S.l, pas, max: pas * Math.ceil(Math.max(...S.l.map(c => c.v)) / pas), ...plus });
const TEMPS = [[1, 2], [2, 2], [1, 2]];      /* [cran des valeurs, graduation] */
const suit = rng => (rng.chance(0.6) ? (([c, p]) => [temperature(rng, c), p, c])(rng.pick(TEMPS)) : (S => [S, S.l[5].v > 100 ? 20 : 10, 10])(tournesol(rng, 10)));      /* dix graduations au plus : elles se lisent sur un téléphone */
const quand = S => (S.unite === 'cm' ? n => `la semaine ${n}` : n => n);
const lireCourbe = ({ rng }) => {
  const [S, pas] = suit(rng), i = rng.int(0, 5), { nom, v } = S.l[i], q = quand(S)(nom);
  return { id: id(S, S.l, 'n' + i), ui: 'pave', prompt: S.unite === 'cm' ? `Combien mesure le tournesol ${q} ?` : `Quelle température fait-il à ${q} ?`, answer: v,
    hint: `Pars de « ${nom} » en bas, monte jusqu’à la courbe, puis va voir le nombre à gauche.`, explain: `Au-dessus de « ${nom} », le point est ${v % pas ? arret(v, pas).replace('au milieu, ', '') : arret(v, pas)}${NB}${S.unite}.`, data: courbe(S, pas, { vise: [i] }) };
};
const moment = ({ rng }) => {
  const [S, pas] = suit(rng), v = S.l.map(c => c.v), chaud = S.unite === '°C' && rng.chance(0.4), i = chaud ? v.indexOf(Math.max(...v)) : jusqua(() => rng.int(0, 5), k => seul(v, v[k]) && !v.some((y, j) => j < 5 && (y - v[k]) * (v[j + 1] - v[k]) < 0)), x = `${v[i]}${NB}${S.unite}`;
  return { id: id(S, S.l, (chaud ? 'x' : 'm') + i), ui: 'wagon', prompt: S.unite === 'cm' ? `En quelle semaine mesure-t-il ${x} ? Touche le point.` : chaud ? 'À quelle heure fait-il le plus chaud ? Touche le point.' : `À quelle heure fait-il ${x} ? Touche le point.`, answer: i,
    hint: chaud ? 'Cherche le point le plus haut de la courbe.' : `Pars de ${v[i]} à gauche, et avance tout droit jusqu’à la courbe.`, explain: chaud ? `Le point le plus haut est au-dessus de ${S.l[i].nom} : ${x}.` : `En face de ${v[i]}, la courbe passe au-dessus de ${S.unite === 'cm' ? quand(S)(S.l[i].nom) : S.l[i].nom}.`, data: courbe(S, pas, { vise: [i], sens: 'gauche' }) };
};
const evolution = ({ rng }) => {
  const [S, pas] = suit(rng), v = S.l.map(c => c.v), [a, b] = jusqua(() => [rng.int(0, 4), rng.int(1, 5)], ([x, y]) => x < y && v[x] !== v[y]), monte = v[b] > v[a], d = Math.abs(v[b] - v[a]), [p, g] = monte ? [v[a], v[b]] : [v[b], v[a]];
  return { id: id(S, S.l, `d${a}.${b}`), ui: 'pave', prompt: S.unite === 'cm' ? `De combien grandit-il entre les semaines ${S.l[a].nom} et ${S.l[b].nom} ?` : `De ${S.l[a].nom} à ${S.l[b].nom}, combien de degrés en ${monte ? 'plus' : 'moins'} ?`, answer: d,
    hint: `Lis la courbe au-dessus de « ${S.l[a].nom} », puis de « ${S.l[b].nom} ». Quel est l’écart ?`, explain: `${v[a]}${NB}${S.unite}, puis ${v[b]}${NB}${S.unite} : ${g} − ${p} = ${d}${NB}${S.unite} de ${monte ? 'plus' : 'moins'}.`, data: courbe(S, pas, { vise: [a, b] }) };
};
const point = ({ rng }) => {
  const [S, pas, cran] = suit(rng), i = rng.int(0, 5), { nom, v } = S.l[i], x = `${v}${NB}${S.unite}`, d = courbe(S, pas, { trou: i, cran, vise: [i] });
  d.max += pas;
  return { id: id(S, S.l, 'p' + i), ui: 'geste', prompt: S.unite === 'cm' ? `Semaine ${nom} : il mesure ${x}. Place le point.` : `À ${nom}, il fait ${x}. Place le point.`, answer: v,
    hint: `Reste au-dessus de « ${nom} », et monte jusqu’en face de ${v}${v % pas ? `, au milieu de ${v - pas / 2} et ${v + pas / 2}` : ''}.`, explain: `Au-dessus de « ${nom} », en face de ${v} : le point est à sa place.`, data: d };
};

/* ================= DIAGRAMMES EN ROND ================= */
const FR = { '1/2': ['la moitié', 1, 2], '1/3': ['un tiers', 1, 3], '1/4': ['un quart', 1, 4], '1/5': ['un cinquième', 1, 5], '1/6': ['un sixième', 1, 6], '1/8': ['un huitième', 1, 8], '1/10': ['un dixième', 1, 10], '3/4': ['trois quarts', 3, 4], '2/5': ['deux cinquièmes', 2, 5], '3/8': ['trois huitièmes', 3, 8], '3/10': ['trois dixièmes', 3, 10] };
const SIMPLES = [['1/2', '1/4', '1/4'], ['1/2', '1/4', '1/8', '1/8']], ECRITES = [['1/5', '3/10', '1/2'], ['2/5', '2/5', '1/5'], ['3/8', '1/8', '1/2'], ['3/8', '3/8', '1/4'], ['1/3', '1/6', '1/2'], ['1/3', '1/3', '1/3'], ['1/10', '2/5', '1/2'], ['3/4', '1/8', '1/8']];
const bon = f => { const [, a, b] = FR[f]; return a / b; };
const part = ecrites => ({ rng }) => {
  const S = rng.pick([ANIMAUX, FRUITS]), fr = rng.shuffle(rng.pick(ecrites ? ECRITES : SIMPLES)), base = Math.max(...fr.map(f => FR[f][2])), ppcm = fr.every(f => base % FR[f][2] === 0) ? base : 2 * base, n = ppcm * rng.int(2, Math.floor((ecrites ? 120 : 96) / ppcm));
  const l = rng.shuffle(S.cats).slice(0, fr.length).map((c, i) => ({ nom: c.nom, img: c.img, v: Math.round(n * bon(fr[i])), f: fr[i] })), i = jusqua(() => rng.int(0, l.length - 1), k => l[k].f !== '1/2' || rng.chance(0.4)), { nom, f, v } = l[i], [mots, a, b] = FR[f];
  return { id: id(S, l, 'c' + i), ui: 'pave', prompt: `Il y a ${n} ${S.tout} en tout. Combien ${de(nom)} ?`, answer: v,
    hint: ecrites ? `La part des ${nom}, c’est ${mots} du rond. ${a > 1 ? `Cherche d’abord ${FR['1/' + b][0]} de ${n}.` : `Cherche ${mots} de ${n}.`}` : `Quelle partie du rond prend la part des ${nom} : la moitié, un quart, un huitième ?`,
    explain: a > 1 ? `${capFirst(FR['1/' + b][0])} de ${n} : ${n} ÷ ${b} = ${n / b}. ${capFirst(mots)} : ${a} × ${n / b} = ${v}. Il y a ${v} ${nom}.` : `C’est ${mots} de ${n} : ${n} ÷ ${b} = ${v}. Il y a ${v} ${nom}.`, data: { titre: S.titre, dessin: 'rond', serie: l, fractions: ecrites, vise: [i] } };
};
/* un tableau, trois ronds : le bon, le même avec ses parts dans un autre ordre, un autre partage */
const PARTAGES = [[1 / 2, 1 / 4, 1 / 8, 1 / 8], [3 / 8, 3 / 8, 1 / 8, 1 / 8]], QUARTS = [1 / 4, 1 / 4, 1 / 4, 1 / 4];
const quel = ({ rng }) => {
  const S = rng.pick([ANIMAUX, FRUITS]), [un, deux] = rng.shuffle(PARTAGES), v = rng.shuffle(un), n = 8 * rng.int(3, 10), haut = Math.max(...v), tete = p => p.map((x, i) => (x === haut ? i : '')).join('');
  const w = jusqua(() => rng.shuffle(v), x => tete(x) !== tete(v)), z = rng.chance(0.4) ? QUARTS : rng.shuffle(deux), lots = rng.shuffle([v, w, z]), nom = 'ABC'[lots.indexOf(v)];
  const l = rng.shuffle(S.cats).slice(0, 4).map((c, i) => ({ nom: c.nom, img: c.img, v: n * v[i] })), g = l.filter((x, i) => v[i] === haut), grands = frList(g.map(x => 'les ' + x.nom));
  return { id: id(S, l, 'q' + lots.map(x => x.map(y => y * 8).join('')).join('.')), ui: 'choix', prompt: 'Quel rond va avec le tableau ?', answer: nom, choices: lots.map((parts, i) => ({ label: 'le rond ' + 'ABC'[i], value: 'ABC'[i], parts })), nommer: false,
    hint: `Commence par le plus grand nombre : ${g.length > 1 ? 'les plus grandes parts sont' : 'la plus grande part est'} pour ${grands}.`,
    explain: `${n} en tout. ${capFirst(grands)} : ${g[0].v}, ${haut === 0.5 ? 'la moitié du rond' : 'trois huitièmes du rond pour chaque part'}. C’est le rond ${nom}.`,
    data: { titre: S.titre, serie: l, table: { cols: l.map(x => x.nom), rows: ['nombre'], cases: [l.map(x => x.v)], vise: l.map((x, i) => [0, i]).filter(([, i]) => v[i] === haut), teintes: true } } };
};

/* ================= CHANCES ================= */
/* une roue de n parts pareilles, ou un sac de n billes ; k d'entre elles sont de la couleur demandée */
const TEINTES = ['rouge', 'bleu', 'vert', 'jaune'], bille = c => ({ rouge: 'rouge', bleu: 'bleue', vert: 'verte', jaune: 'jaune' })[c];
const lot = (rng, n, k, c, melange) => { const l = [...Array(k).fill(c), ...Array.from({ length: n - k }, (x, i) => TEINTES.filter(t => t !== c)[melange ? i % 2 : 0])]; return rng.shuffle(l); };
const objet = (rng, n, k, c, melange = true) => { const sac = rng.chance(0.45), parts = lot(rng, n, k, c, melange); return { sac, parts, titre: sac ? 'Le sac de billes' : 'La roue de la fête', dessin: sac ? 'sac' : 'roue', c: bille(c) }; };
const des = (o, k) => `${o.sac ? 'bille' : 'part'}${k > 1 ? 's' : ''} ${o.c}${k > 1 ? 's' : ''}`;      /* « 1 part bleue », « 3 billes vertes » */
const DEGRES = ['impossible', 'peu probable', 'une chance sur deux', 'probable', 'certain'];
const hasard = ({ rng }) => {
  const c = rng.pick(TEINTES), n = rng.pick([4, 6, 8]), d = rng.int(0, 4), k = [0, rng.int(1, n / 2 - 1), n / 2, rng.int(n / 2 + 1, n - 1), n][d], o = objet(rng, n, k, c), quoi = des(o, k);
  const lab = x => ({ label: x.replace('sur deux', 'sur' + NB + 'deux'), value: x }), autres = rng.shuffle(DEGRES.filter((x, i) => i !== d)).slice(0, 3), raison = ['', 'moins de la moitié', 'juste la moitié', 'plus de la moitié', 'toutes'][d];
  return { id: `${o.dessin}:${o.parts.map(x => x[0]).join('')}:${c}`, ui: 'choix', prompt: o.sac ? `On tire une bille au hasard. Avoir une ${o.c}, c’est…` : `On tourne la roue. Tomber sur le ${c}, c’est…`, answer: DEGRES[d], choices: DEGRES.filter(x => x === DEGRES[d] || autres.includes(x)).map(lab),
    hint: `Compte les ${des(o, 2)}, puis toutes les ${o.sac ? 'billes' : 'parts'}. Est-ce plus ou moins de la moitié ?`,
    explain: d === 0 ? `Il n’y a aucune ${des(o, 1)} : c’est impossible.` : `${k} ${quoi} sur ${n} : ${raison}. C’est ${d === 2 ? 'une chance sur deux' : DEGRES[d]}.`, data: { titre: o.titre, dessin: o.dessin, parts: o.parts, couleur: c } };
};
const surN = (a, b) => `${a} chance${a > 1 ? 's' : ''} sur${NB}${b}`, lab = (a, b) => ({ label: surN(a, b), value: `${a}/${b}`, v: a / b });
/* les mauvaises réponses, puis d'autres faites de leurs morceaux */
const parmi = (rng, k, n, l) => qcm(rng, lab(k, n), l.filter(x => x && x.v < 1 && x.v !== k / n), 4, x => x.v, { coupe: x => x.value.split('/'), colle: (a, b) => +a < +b && lab(+a, +b) });
const chances = ({ rng }) => {
  const c = rng.pick(TEINTES), n = rng.pick([5, 6, 8, 10]), k = jusqua(() => rng.int(1, n - 1), x => 2 * x !== n), o = objet(rng, n, k, c), m = new Set(o.parts).size;
  return { id: `${o.dessin}:${o.parts.map(x => x[0]).join('')}:${c}`, ui: 'choix', prompt: o.sac ? `Une bille au hasard : quelle chance d’avoir une ${o.c} ?` : `On tourne la roue. Quelle chance de tomber sur le ${c} ?`, answer: `${k}/${n}`,
    /* erreurs visées : comparer à l'autre couleur au lieu du tout, prendre l'autre couleur, compter les couleurs */
    choices: parmi(rng, k, n, [k < n - k && lab(k, n - k), lab(n - k, n), lab(1, m), lab(1, n), lab(k + 1, n), k > 1 && lab(k - 1, n)]),
    hint: `Compte les ${des(o, 2)}, puis ${o.sac ? 'toutes les billes du sac' : 'toutes les parts de la roue'}.`, explain: `${k} ${des(o, k)} sur ${n} ${o.sac ? 'billes' : 'parts pareilles'} : ${surN(k, n)}.`, data: { titre: o.titre, dessin: o.dessin, parts: o.parts, couleur: c } };
};
/* deux roues : le même nombre de parts, une moitié à comparer, ou deux moitiés (« pareil ») */
const compare = ({ rng }) => {
  const c = rng.pick(TEINTES), egal = rng.chance(0.3), roue = nom => { const n = rng.pick([4, 6, 8, 10]); return { label: 'la roue ' + nom, value: nom, n, k: egal ? n / 2 : rng.int(1, n - 1) }; }, lots = {};
  const cote = r => Math.sign(2 * r.k - r.n), [A, B] = jusqua(() => [roue('A'), roue('B')], ([x, y]) => (egal ? x.n !== y.n : x.n === y.n ? x.k !== y.k : cote(x) !== cote(y)));
  for (const r of [A, B]) lots[r.value] = lot(rng, r.n, r.k, c, true);
  const [g, p] = A.k / A.n >= B.k / B.n ? [A, B] : [B, A], demi = r => ['moins de la moitié', 'la moitié', 'plus de la moitié'][cote(r) + 1];
  return { id: `roues:${Object.values(lots).map(l => l.map(x => x[0]).join('')).join('.')}:${c}`, ui: 'choix', prompt: `Quelle roue donne le plus de chances d’avoir du ${c} ?`, answer: egal ? 'pareil' : g.value,
    choices: ['A', 'B'].map(x => ({ label: 'la roue ' + x, value: x })).concat({ label: 'pareil', value: 'pareil' }), hint: `Pour chaque roue, compte les parts ${bille(c)}s, et compare avec la moitié de la roue.`,
    explain: egal ? `Roue A : ${A.k} sur ${A.n}. Roue B : ${B.k} sur ${B.n}. C’est la moitié des deux côtés : une chance sur deux.` : A.n === B.n ? `Roue ${g.value} : ${surN(g.k, g.n)}. Roue ${p.value} : ${surN(p.k, p.n)}.` : `Roue ${g.value} : ${g.k} sur ${g.n}, ${demi(g)}. Roue ${p.value} : ${p.k} sur ${p.n}, ${demi(p)}.`,
    data: { titre: 'Les deux roues', dessin: 'roues', roues: lots, couleur: c } };
};
/* ni la pièce ni la roue ne se souviennent : la pièce a deux côtés pareils ; la roue, elle, a plus de parts d'une couleur */
const piece = ({ rng }) => {
  const n = rng.int(3, 4), pile = rng.chance(0.5), [c, autre] = pile ? rng.shuffle(['pile', 'face']) : rng.shuffle(TEINTES), l = [['plutôt ' + c, c], ['plutôt ' + autre, autre], ['autant de chances', 'autant']];
  const q = { ui: 'choix', choices: l.map(([label, value]) => ({ label, value })) };
  if (pile) return { ...q, id: `piece:${n}${c}`, prompt: `${n} fois ${c} de suite ! Au prochain lancer ?`, answer: 'autant', hint: 'La pièce a deux côtés pareils. Sait-elle ce qu’elle a fait avant ?',
    explain: 'La pièce ne se souvient pas : à chaque lancer, c’est une chance sur deux pour pile, et une chance sur deux pour face.', data: { titre: 'La pièce', dessin: 'pieces', pieces: Array(n).fill(c) } };
  const t = rng.pick([6, 8]), k = rng.int(1, t / 2 - 1), parts = rng.shuffle([...Array(k).fill(c), ...Array(t - k).fill(autre)]), o = x => ({ c: bille(x) });
  return { ...q, id: `memoire:${n}${parts.map(x => x[0]).join('')}`, prompt: `${n} fois ${c} de suite ! Au prochain tour de roue ?`, answer: autre, hint: `La roue ne se souvient pas des tours d’avant. Compte ses ${des(o(c), 2)} et ses ${des(o(autre), 2)}.`,
    explain: `La roue ne se souvient pas. Il y a ${t - k} ${des(o(autre), t - k)} et ${k} ${des(o(c), k)} : plutôt ${autre}.`, data: { titre: 'La roue de la fête', dessin: 'roue', parts } };
};

/* ================= DEUX ÉTAPES : un tableau de tous les résultats, qui ont tous autant de chances ================= */
const COTES = ['pile', 'face'];
/* { id, titre, rows (première étape), cols (seconde), des: ce qu'on peut demander [la phrase, le résultat (a, b) convient-il ?] } */
const experience = rng => {
  const l = rng.shuffle(TEINTES), c = l[0], x = rng.pick(COTES), roue = rng.shuffle(l.slice(0, 3));
  return rng.pick([
    { id: 'pieces', titre: 'Une pièce lancée 2 fois', rows: COTES, cols: COTES, calcul: '2 côtés, et 2 côtés pour chacun', des: [[`deux fois ${x}`, (a, b) => a === x && b === x], ['une fois pile et une fois face', (a, b) => a !== b], [`au moins une fois ${x}`, (a, b) => a === x || b === x]] },
    { id: 'piece-roue', titre: 'Une pièce, puis une roue', rows: COTES, cols: roue, calcul: '2 côtés, et 3 couleurs pour chacun', des: [[`${x} et du ${c}`, (a, b) => a === x && b === c], [`du ${c}`, (a, b) => b === c], [`${x}, mais pas du ${c}`, (a, b) => a === x && b !== c]] },
    { id: 'deux-tours', titre: 'Une roue tournée 2 fois', rows: roue, cols: roue, calcul: '3 couleurs, et 3 couleurs pour chacune', des: [[`deux fois du ${c}`, (a, b) => a === c && b === c], ['deux fois la même couleur', (a, b) => a === b], [`au moins une fois du ${c}`, (a, b) => a === c || b === c], ['deux couleurs différentes', (a, b) => a !== b]] }
  ]);
};
const grille = (e, ok, plus) => ({ titre: e.titre, table: { rows: e.rows, cols: e.cols, cases: e.rows.map(a => e.cols.map(b => `${a}, ${b}`)), vise: e.rows.flatMap((a, r) => e.cols.flatMap((b, c) => (ok(a, b) ? [[r, c]] : []))), ...plus } });
const sujet = e => `${e.id}:${[...e.rows, ...e.cols].map(x => x[0]).join('')}`;
const issues = ({ rng }) => {
  const e = experience(rng), [n, m] = [e.rows.length, e.cols.length], prompt = 'Combien de résultats possibles en tout ?';
  return { id: sujet(e), ui: 'pave', prompt, say: `${e.titre}. ${prompt}`, answer: n * m, hint: 'Chaque case du tableau est un résultat. ' + (e.id === 'piece-roue' ? 'Compte-les toutes.' : `${capFirst(e.rows[0])} puis ${e.cols[1]}, ce n’est pas ${e.cols[1]} puis ${e.rows[0]}.`),
    explain: `${e.calcul} : ${n} × ${m} = ${n * m}. Le tableau n’en oublie aucun.`, data: grille(e, () => false, { cache: true }) };
};
const etapes = ({ rng }) => {
  const e = experience(rng), i = rng.int(0, e.des.length - 1), [quoi, ok] = e.des[i], data = grille(e, ok), k = data.table.vise.length, n = e.rows.length * e.cols.length, prompt = `Quelle chance d’avoir ${quoi} ?`;
  return { id: `${sujet(e)}${i}${data.table.vise[0].join('')}`, ui: 'choix', prompt, say: `${e.titre}. ${prompt}`, answer: `${k}/${n}`,
    /* erreurs visées : compter « deux piles, deux faces, une de chaque » (3 résultats), comparer aux autres cases au lieu du tout */
    choices: parmi(rng, k, n, [lab(1, 3), k < n - k && lab(k, n - k), lab(n - k, n), lab(k + 1, n), k > 1 && lab(k - 1, n), lab(1, n), lab(1, 2)]),
    hint: 'Compte les cases qui conviennent, puis toutes les cases du tableau.', explain: `${k} case${k > 1 ? 's' : ''} sur ${n}, et chaque case a autant de chances que les autres : ${surN(k, n)}.`, data };
};

/* ================= PROPORTIONNEL, OU PAS ? : des phrases, jamais un tableau (BO, cours moyen) ================= */
const PROPORTION = 'Proportionnel, ou pas ?', EUROS = NB + '€', un = (n, x) => `${n}${NB}${x}${n > 1 && x !== 'kg' ? 's' : ''}`;
/* [identifiant, ce qui change, e du féminin, « au nombre de… », « 2 fois plus… », une phrase du carnet, x → y, x possibles] */
const LIENS = [
  ['cerises', 'Le prix', '', 'à la masse', 'de cerises', (x, y) => `${x}${NB}kg de cerises : ${y}${EUROS}`, rng => { const p = rng.int(4, 9); return x => p * x; }],
  ['cerises', 'Le prix', '', 'à la masse', 'de cerises', (x, y) => `${x}${NB}kg de cerises : ${y}${EUROS}`, rng => { const p = rng.int(6, 9), r = rng.int(1, 2); return x => p * x - r * (x - 1); }],
  ['manege', 'Le prix', '', 'au nombre de tours', 'de tours', (x, y) => `${un(x, 'tour')} de manège : ${y}${EUROS}`, rng => { const p = rng.int(2, 6); return x => p * x; }],
  ['manege', 'Le prix', '', 'au nombre de tours', 'de tours', (x, y) => `${un(x, 'tour')} de manège : ${y}${EUROS}`, rng => { const p = rng.int(3, 6); return x => p * x - (x - 1); }],
  ['livres', 'La masse', 'e', 'au nombre de livres', 'de livres', (x, y) => `${un(x, 'livre')} : ${nb(y)}${NB}g`, rng => { const p = 50 * rng.int(4, 11); return x => p * x; }],
  ['wagons', 'La longueur', 'e', 'au nombre de wagons', 'de wagons', (x, y) => `${un(x, 'wagon')} : ${y}${NB}m`, rng => { const p = rng.int(11, 25); return x => p * x; }],
  ['taxi', 'Le prix', '', 'à la distance', 'de kilomètres', (x, y) => `${x}${NB}km en taxi : ${y}${EUROS}`, rng => { const p = rng.int(2, 3), f = rng.int(3, 6); return x => f + p * x; }],
  ['taille', 'La taille', 'e', 'à l’âge', 'd’années', (x, y) => `À ${x}${NB}ans, Lila mesure ${y}${NB}cm`, rng => { const d = rng.int(-3, 3); return x => ({ 2: 87, 4: 102, 8: 128 })[x] + d; }, [2, 4, 8]],
  ['ages', 'L’âge de Hugo', '', 'à celui de Zoé', 'd’années', (x, y) => `Zoé a ${x}${NB}ans, Hugo a ${y}${NB}ans`, rng => { const d = rng.int(2, 7); return x => x + d; }, [3, 6, 12]]
];
const proportion = ({ rng }) => {
  /* une fois sur deux, c'est proportionnel ; le prix du manège et celui des cerises : tantôt oui, tantôt non */
  const oui = rng.chance(0.5), lot = LIENS.map(l => { const x = l[7] || rng.pick([[1, 2, 4], [1, 3, 6], [2, 4, 8]]); return { l, x, y: x.map(l[6](rng)) }; }).filter(({ x, y }) => (y[1] * x[0] === y[0] * x[1]) === oui);
  const { l: [nom, quoi, e, a, de2, ligne], x, y } = rng.pick(lot), k = x[1] / x[0], accord = `est-${e ? 'elle' : 'il'}`, prompt = `${quoi} ${accord} proportionnel${e ? 'le' : ''} ${a} ?`, note = x.map((n, i) => ligne(n, y[i]));
  return { id: `${nom}:${x.join('.')}-${y.join('.')}`, ui: 'choix', prompt, say: `${note.join('. ')}. ${prompt}`, answer: oui ? 'oui' : 'non', choices: ['oui', 'non'].map(v => ({ label: v, value: v })),
    hint: `De ${x[0]} à ${x[1]}, c’est ${k} fois plus. ${quoi} ${accord} aussi ${k} fois plus grand${e} ?`,
    explain: `${k} fois plus ${de2}, ` + (oui ? `et ${k} × ${nb(y[0])} = ${nb(y[1])} : c’est proportionnel.` : `mais ${k} × ${nb(y[0])} = ${nb(k * y[0])}, et pas ${nb(y[1])} : ce n’est pas proportionnel.`), data: { titre: PROPORTION, note } };
};
/* la même question dans les deux cas : il faut lire l'histoire avant de calculer. [identifiant, a possibles, l'unité, l'histoire, la question, l'aide,
   puis : ce qui ne change pas et les valeurs possibles, ou « 2 fois plus de… », « 2 fois plus… » (de 2 à 4 par cahier, par seau, par tour)] */
const HISTOIRES = [
  ['musiciens', [10, 20, 30], 'minute', (a, t) => `${a} musiciens jouent un air en ${t}.`, b => `Combien de temps mettent ${b} musiciens pour cet air ?`, 'Quand les musiciens sont plus nombreux, l’air devient-il plus long ?', 'C’est le même air', [6, 8, 12, 18, 24]],
  ['oeufs', [2, 3, 4], 'minute', (a, t) => `${a} œufs cuisent en ${t} dans une casserole.`, b => `Combien de temps pour ${b} œufs, dans la même casserole ?`, 'Faut-il attendre qu’un œuf soit cuit pour cuire le suivant ?', 'Tous les œufs cuisent en même temps', [9, 10]],
  ['serviettes', [2, 3, 4], 'heure', (a, t) => `${a} serviettes étendues au soleil sèchent en ${t}.`, b => `Combien de temps pour ${b} serviettes étendues ?`, 'Les serviettes sèchent-elles l’une après l’autre, ou toutes en même temps ?', 'Toutes les serviettes sèchent en même temps', [2, 3, 4, 5]],
  ['amis', [2, 3, 4], 'minute', (a, t) => `${a} amis marchent ensemble jusqu’à l’école en ${t}.`, b => `Combien de temps pour ${b} amis, au même pas ?`, 'Les amis marchent-ils l’un après l’autre, ou tous ensemble ?', 'Ils marchent tous ensemble', [10, 12, 15, 20]],
  ['cahiers', [2, 3, 4, 5], 'euro', (a, t) => `${a} cahiers pareils coûtent ${t}.`, b => `Combien coûtent ${b} de ces cahiers ?`, 'Chaque cahier coûte-t-il le même prix ?', ['de cahiers', 'cher']],
  ['pasteques', [2, 3, 4, 5], 'kg', (a, t) => `${a} pastèques pareilles pèsent ${t}.`, b => `Combien pèsent ${b} de ces pastèques ?`, 'Chaque pastèque pèse-t-elle la même masse ?', ['de pastèques', 'lourd']],
  ['seaux', [2, 3, 4, 5], 'minute', (a, t) => `Un robinet remplit ${a} seaux en ${t}.`, b => `Combien de temps pour remplir ${b} seaux ?`, 'Le robinet remplit-il les seaux l’un après l’autre, ou tous ensemble ?', ['de seaux', 'de temps']],
  ['tours', [2, 3, 4, 5], 'minute', (a, t) => `Un poney fait ${a} tours de piste en ${t}.`, b => `Combien de temps pour ${b} tours, à la même allure ?`, 'Le poney fait-il ses tours l’un après l’autre, ou tous ensemble ?', ['de tours', 'de temps']]
];
const piege = ({ rng }) => {
  const [nom, as, unite, dit, demande, hint, clef, ts] = rng.pick(HISTOIRES), monte = rng.chance(0.5), entier = v => v > 0 && Number.isInteger(v);
  const { a, b, k, t, change } = jusqua(() => { const x = rng.pick(as), k = rng.int(2, 3), [a, b] = monte ? [x, x * k] : [x * k, x], t = ts ? rng.pick(ts) : a * rng.int(2, 4); return { a, b, k, t, change: monte ? t * k : t / k }; }, q => entier(q.change) && ![q.a, q.b].some(x => x === q.t || x === q.change));
  const bon = ts ? t : change, plus = monte ? 'plus' : 'moins', ecart = b - a, n = v => ({ label: un(v, unite), value: v }), note = [dit(a, un(t, unite))];
  /* erreurs visées : multiplier quand rien ne change, ne rien changer quand il faut multiplier, ajouter l'écart, partir dans l'autre sens */
  return { id: `${nom}:${a}.${b}.${t}`, ui: 'choix', prompt: demande(b), say: `${note[0]} ${demande(b)}`, answer: bon, choices: qcm(rng, n(bon), [ts ? change : t, t + ecart, monte ? t / k : t * k, change + k, change * 2, t + k, t - 1, change - 1].filter(v => entier(v) && v !== bon).map(n)), hint,
    explain: ts ? `${clef} : toujours ${un(t, unite)}. Ce n’est pas proportionnel.` : `${k} fois ${plus} ${clef[0]}, ${k} fois ${plus} ${clef[1]} : ${t} ${monte ? '×' : '÷'} ${k} = ${bon}. C’est proportionnel.`, data: { titre: PROPORTION, note } };
};

/* ================= GABARITS ================= */
const GABARITS = [
  { kind: 'plus', notions: ['plus'], w: 1.4, make: plus(CHOSES, [3, 4], CP, true) },
  { kind: 'barre', notions: ['ranger'], w: 1.6, make: monte(CHOSES, [3, 3], [2, 8, 1, 1], 'compte') },
  { kind: 'lire', notions: ['lire'], w: 1.4, make: lire(CHOSES, [3, 4], CP, 'choix', true) },
  { kind: 'autant', notions: ['autant'], make: autant(CHOSES, [4, 4], CP, true) },
  { kind: 'case', notions: ['case'], w: 1.4, make: forme },
  { kind: 'lire', notions: ['axe'], w: 1.4, make: lire(TOUS, [4, 5], CE1) },
  { kind: 'barre', notions: ['axe'], w: 1.4, make: monte([...CHOSES, ...SEMAINES], [4, 5], CE1, 'phrase') },
  { kind: 'plus', notions: ['axe'], w: 0.7, make: plus(TOUS, [4, 5], CE1) },
  { kind: 'autant', notions: ['axe', 'autant'], w: 0.6, make: autant(TOUS, [4, 5], CE1) },
  { kind: 'tableau', notions: ['tableau'], w: 2, make: tableau(3, 19, 3) },
  { kind: 'ecart', notions: ['ecart'], w: 1.4, make: ecart(TOUS, [4, 5], CE1) },
  { kind: 'tout', notions: ['tout'], make: tout(TOUS, [3, 4], [2, 10, 1, 1]) },
  { kind: 'tableau', notions: ['total'], w: 1.2, make: tableau(11, 79, 3, true) },
  ...ECHELLES.map(e => ({ kind: 'lire', notions: ['echelle'], w: 0.5, make: lire(TOUS, [4, 5], e) })),
  ...ECHELLES.map(e => ({ kind: 'barre', notions: ['echelle'], w: 0.3, make: monte([...CHOSES, ...SEMAINES], [4, 5], e, 'phrase') })),
  { kind: 'complete', notions: ['complete'], w: 2, make: complete(11, 79, 3) },
  { kind: 'ecart', notions: ['ecart', 'echelle'], w: 1.2, make: ecart(TOUS, [4, 5], [10, 90, 10, 10]) },
  { kind: 'lire', notions: ['nombre'], w: 1.6, make: quantite },
  { kind: 'barre', notions: ['reste'], w: 1.6, make: monte([...CHOSES, ...SEMAINES], [4, 4], [10, 60, 5, 10], 'total') },
  { kind: 'tout', notions: ['tout', 'echelle'], w: 0.8, make: tout(TOUS, [4, 4], [10, 60, 10, 10]) },
  { kind: 'lire', notions: ['courbe'], w: 2, make: lireCourbe },
  { kind: 'moment', notions: ['courbe'], w: 1.4, make: moment },
  { kind: 'ecart', notions: ['evolution'], w: 1.8, make: evolution },
  { kind: 'barre', notions: ['points'], w: 1.4, make: point },
  { kind: 'tarif', notions: ['tarif'], w: 1.8, make: tarif },
  { kind: 'hasard', notions: ['hasard'], w: 1.8, make: hasard },
  ...GRANDES.map(e => ({ kind: 'lire', notions: ['grand'], w: 0.6, make: lire(SEMAINES, [5, 5], e) })),
  { kind: 'ecart', notions: ['grand'], w: 1.2, make: ecart(SEMAINES, [5, 5], [100, 500, 25, 50]) },
  { kind: 'complete', notions: ['complete', 'grand'], w: 1, make: complete(120, 890, 3) },
  { kind: 'part', notions: ['rond'], w: 2, make: part(false) },
  { kind: 'chances', notions: ['chances'], w: 2, make: chances },
  { kind: 'quel', notions: ['quel'], w: 1.6, make: quel },
  { kind: 'part', notions: ['fractions'], w: 2, make: part(true) },
  { kind: 'compare', notions: ['compare'], w: 1.6, make: compare },
  { kind: 'piece', notions: ['piece'], w: 0.6, make: piece },
  { kind: 'issues', notions: ['etapes'], w: 0.5, make: issues },
  { kind: 'etapes', notions: ['etapes'], w: 1.6, make: etapes },
  { kind: 'proportion', notions: ['proportion'], w: 1.4, make: proportion },
  { kind: 'piege', notions: ['piege'], w: 1.6, make: piege }
];

export const gen = moteur(axis, NOTIONS, GABARITS);
