/* ============ MONNAIE — axe 'ma.monnaie' · jeu « La Petite Épicerie » (v2.20, CDC v2 §4.1) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe pour (A, graine), pour tout A ∈ [0 ; 5,6] ; le tirage est
   celui de nombres.js (`moteur`) ; opts : avoid, kind, notion, locked, muet, classe.
   Tous les montants sont en CENTIMES ENTIERS ; la virgule n'existe que dans les textes (et dans la réponse tapée au pavé).

   ---------- SOURCES (relues le 24/12/2026) ----------
   Mathématiques, cycle 2 (BO n°41 du 31/10/2024, annexe 4), « La monnaie » :
   CP  : euros entiers jusqu'à 100 € ; « introduite en période 2 ou 3 » ; la valeur, pas le nombre de pièces ; le moins de pièces et de
         billets possible ; payer plusieurs objets ; rendre la monnaie.
   CE1 : centimes « au plus tard en période 2 », 100 centimes = 1 € ; virgule « à partir de la période 3 » ; 2 € et 5 centimes = 2,05 €, à bien
         distinguer de 2,50 € ; comparer des prix « quelles que soient leurs écritures » ; rendre la monnaie.
   CE2 : virgule dès la période 1 ; rendre par ajouts successifs (3,68 → 4 → 5) ; additions « au plus tard en période 2 », soustractions
         « au plus tard en période 4 » ; jamais les mots dixième et centième.
   Cycle 3 (BO n°16 du 17/04/2025, annexe 2) : CM1 : décimaux dans des problèmes de monnaie, ordre de grandeur, proportionnalité sans
   tableau (« 4 pains aux raisins coûtent 7 €, prix de 12 ? ») ; CM2 : décimal fois entier, décimal partagé par un chiffre, moitié d'un décimal,
   proportionnalité en plusieurs étapes. Le « prix au kilo » comme formule et les pourcentages sont de 6e : ici, seulement 2 kilogrammes, la moitié, le quart.

   ---------- ITEM : { …contrat commun, hintSay, explainSay (montants en toutes lettres), rightSay (CP, CE1), data } ----------
   data = { articles: [{ id, v, texte, n?, moitie? }] (l'étiquette ; n : combien on en prend ; moitie : affichette « moitié prix »), argent: [montants] (pièces et billets montrés), vrac? (mélangés),
            tiroir: [montants] (ce que l'enfant peut prendre, autant qu'il veut), saut: [prix, relais?, somme donnée], lignes: [textes] (ardoise,
            ☐ : la case de la réponse), decimal (touche virgule), unite: '€' | 'centimes' (après la case du pavé) }
   compter  (choix, pave) : { argent, vrac, unite? }
   payer    (geste) : { articles (un ou deux), tiroir, lignes? (proportion : l'ardoise au lieu de l'étagère) } ; answer = la somme à poser : TOUTE combinaison exacte est bonne
   moins    (geste) : { articles, tiroir } ; answer = la seule combinaison la plus courte, « 2000-500-200 » (minimale, prouvée unique par le test)
   rendre   (geste, choix) : { articles, argent: [ce que donne le client], tiroir, saut } ; answer = la somme à rendre
   comparer (choix) : { bourses: [{ c: 'rouge' | 'bleu', argent }] } ; (phrase) : { articles, sens } → toucher l'article
   assez    (choix) : { articles, argent } ; ecrire (choix) : { lignes } ; total, reste, plusieurs, moitie (pave) : { articles, argent?, saut? }
   estimer  (choix) : { articles } ; prop, kilo (pave) : { articles, lignes } ; partage (pave) : { articles, amis } ; lot (choix) : { lots: [{ nom, id, n, v }] }
   Clé : 'ma.monnaie:<kind>:<sujet>[:<variante>]'. */

import { capFirst, frList } from '../../core/util.js';
import { toWords } from '../../core/numbers-fr.js';
import { moteur, qcm } from './nombres.js';
import { minimale } from './mesures.js';

export const axis = 'ma.monnaie';
export const KINDS = Object.freeze(['compter', 'payer', 'moins', 'rendre', 'comparer', 'assez', 'ecrire', 'total', 'reste', 'plusieurs', 'estimer', 'prop', 'kilo', 'moitie', 'lot', 'partage']);

const N = (at, fam, note, src = 'annee') => ({ at, fam: axis + ':' + fam, src, note });
export const NOTIONS = Object.freeze({
  'ma.monnaie:euros': N('CP-P2', 'euros', 'pièces de 1 € et 2 €, billet de 5 € : jusqu’à 10 €', 'bo'),
  'ma.monnaie:valeur': N('CP-P2', 'euros', 'comparer la valeur, et non le nombre de pièces', 'bo'),
  'ma.monnaie:euros20': N('CP-P3', 'euros', 'billet de 10 € : jusqu’à 20 €', 'bo'),
  'ma.monnaie:euros100': N('CP-P4', 'euros', 'billets de 20 € et 50 € : jusqu’à 100 €'),
  'ma.monnaie:moins': N('CP-P4', 'euros', 'payer avec le moins de pièces et de billets'),
  'ma.monnaie:rendre': N('CP-P5', 'rendre', 'rendre la monnaie, euros entiers'),
  'ma.monnaie:deux': N('CP-P5', 'euros', 'payer deux articles : la valeur totale'),
  'ma.monnaie:reste': N('CE1-P1', 'rendre', 'ce qu’il reste après un achat, euros entiers'),
  'ma.monnaie:centimes': N('CE1-P2', 'centimes', 'pièces de centimes « au plus tard en période 2 »', 'bo'),
  'ma.monnaie:cent': N('CE1-P2', 'centimes', '100 centimes = 1 €', 'bo'),
  'ma.monnaie:virgule': N('CE1-P3', 'virgule', '2,05 € et 2,50 € : écriture à virgule « à partir de la période 3 »', 'bo'),
  'ma.monnaie:prix': N('CE1-P4', 'virgule', 'lire, payer et comparer des prix à virgule'),
  'ma.monnaie:fois': N('CE1-P4', 'achats', 'prix de plusieurs articles, euros entiers'),
  'ma.monnaie:rendre.c': N('CE1-P5', 'rendre', 'rendre des centimes'),
  'ma.monnaie:ajouts': N('CE2-P1', 'rendre', 'rendre la monnaie par ajouts successifs : 3,68 → 4 → 5'),
  'ma.monnaie:moins.c': N('CE2-P1', 'virgule', 'le moins de pièces et de billets, avec des centimes'),
  'ma.monnaie:total': N('CE2-P2', 'calcul', 'additionner des prix à virgule « au plus tard en période 2 »', 'bo'),
  'ma.monnaie:reste.c': N('CE2-P4', 'calcul', 'soustraire des prix à virgule « au plus tard en période 4 »', 'bo'),
  'ma.monnaie:panier': N('CM1-P1', 'calcul', 'payer plusieurs articles à virgule'),
  'ma.monnaie:fois.c': N('CM1-P2', 'achats', 'prix à virgule × nombre d’articles'),
  'ma.monnaie:estimer': N('CM1-P2', 'achats', 'à peu près combien ? (ordre de grandeur)'),
  'ma.monnaie:prop': N('CM1-P3', 'proportion', '3 croissants coûtent 3,60 €, combien pour 6 ?', 'bo'),
  'ma.monnaie:rendre.2': N('CM1-P3', 'rendre', 'rendre la monnaie sur deux articles'),
  'ma.monnaie:moitie': N('CM1-P4', 'proportion', 'moitié prix, euros entiers', 'caramel'),
  'ma.monnaie:kilo': N('CM1-P5', 'proportion', 'prix de 500 grammes, de 2 kilogrammes'),
  'ma.monnaie:moitie.c': N('CM2-P1', 'proportion', 'moitié prix : 7 € → 3,50 €'),
  'ma.monnaie:unite': N('CM2-P2', 'proportion', 'proportionnalité en passant par le prix d’un seul article'),
  'ma.monnaie:lot': N('CM2-P3', 'proportion', 'quel lot est le moins cher à l’unité ?', 'caramel'),
  'ma.monnaie:partage': N('CM2-P3', 'proportion', 'partager une somme : 17 € en 4'),
  'ma.monnaie:caisse': N('CM2-P4', 'rendre', 'rendre la monnaie sur plusieurs articles')
});
export const FAMILIES = Object.freeze({
  'ma.monnaie:euros': { child: 'à compter des euros', adult: 'Compter et payer en euros', icon: '💶' },
  'ma.monnaie:rendre': { child: 'à rendre la monnaie', adult: 'Rendre la monnaie', icon: '🛒' },
  'ma.monnaie:centimes': { child: 'les centimes', adult: 'Euros et centimes', icon: '💶' },
  'ma.monnaie:virgule': { child: 'les prix avec une virgule', adult: 'Lire et écrire des prix à virgule', icon: '🏷️' },
  'ma.monnaie:calcul': { child: 'à calculer avec des prix à virgule', adult: 'Additionner et soustraire des prix à virgule', icon: '🏷️' },
  'ma.monnaie:achats': { child: 'à calculer le prix de plusieurs articles', adult: 'Prix de plusieurs articles, ordre de grandeur', icon: '🛒' },
  'ma.monnaie:proportion': { child: 'à trouver un prix à partir d’un autre', adult: 'Proportionnalité : lots, kilogrammes, moitié prix', icon: '⚖️' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ================= MONTANTS (toujours en centimes entiers) ================= */
const NB = '\u00A0';
export const VALEURS = Object.freeze([20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1]);      /* les billets, puis les pièces */
const tiroir = (haut, bas) => VALEURS.filter(v => v <= haut && v >= bas);
const somme = l => l.reduce((s, x) => s + x, 0);
const part = v => [Math.floor(v / 100), v % 100];
const cts = n => n + NB + (n > 1 ? 'centimes' : 'centime');
/* 370 → « 3,70 € » ; 400 → « 4 € » ; plein : « 4,00 € » */
export const prix = (v, plein) => { const [e, r] = part(v); return e + (r || plein ? ',' + String(r).padStart(2, '0') : '') + NB + '€'; };
/* avant la virgule : « 85 centimes », « 2 € et 45 centimes » */
export const clair = v => { const [e, r] = part(v); return frList([e && e + NB + '€', r && cts(r)].filter(Boolean)); };
/* à l'oreille : « deux euros cinquante », « deux euros et cinq centimes », « cinquante centimes » */
export const lettres = v => {
  const [e, r] = part(v), E = toWords(e) + (e > 1 ? ' euros' : ' euro'), C = toWords(r) + (r > 1 ? ' centimes' : ' centime');
  return !r ? E : !e ? C : r < 10 ? E + ' et ' + C : E + ' ' + toWords(r);
};
const colle = t => t.replace(/(\d) (?=€|centime)/g, '$1' + NB);
const voix = t => colle(t).replace(/(\d+)(?:,(\d\d))?\u00A0€/g, (m, e, r) => lettres(100 * e + Number(r || 0))).replace(/\d+/g, n => (/^0\d/.test(n) ? 'zéro ' : '') + toWords(+n))
  .replace(/\b(d|qu)e (?=une?\b)/g, '$1’').replace(/(^|[.!?…]\s+)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\u00A0/g, ' ');
/* [2000, 500, 200, 50, 20] → « 20, 5 et 2 €, puis 50 et 20 centimes » ; deux morceaux seulement : « 5 € et 5 € » */
export const direPieces = l => {
  if (l.length < 3) return frList(l.map(dis));
  const e = l.filter(x => x >= 100).map(x => x / 100), c = l.filter(x => x < 100);
  return [e.length && frList(e) + NB + '€', c.length && frList(c) + NB + (c[c.length - 1] > 1 ? 'centimes' : 'centime')].filter(Boolean).join(', puis ');
};

/* ================= ARTICLES : [nom, au pluriel, prix le plus bas, le plus haut] ; prix vraisemblables en 2026 ================= */
export const ARTICLES = Object.freeze({
  carotte: ['la carotte', 'carottes', 15, 60], pomme: ['la pomme', 'pommes', 25, 90], bougie: ['la bougie', 'bougies', 35, 250],
  crayon: ['le crayon', 'crayons', 45, 200], gomme: ['la gomme', 'gommes', 60, 200], baguette: ['la baguette', 'baguettes', 95, 130],
  croissant: ['le croissant', 'croissants', 95, 140], lait: ['la brique de lait', 'briques de lait', 95, 200], cahier: ['le cahier', 'cahiers', 90, 400],
  savon: ['le savon', 'savons', 150, 400], chocolat: ['la tablette de chocolat', 'tablettes de chocolat', 150, 400], jus: ['la bouteille de jus', 'bouteilles de jus', 180, 400],
  confiture: ['le pot de confiture', 'pots de confiture', 220, 500], brioche: ['la brioche', 'brioches', 280, 600], citrouille: ['la citrouille', 'citrouilles', 250, 600],
  fromage: ['le fromage', 'fromages', 250, 900], seau: ['le seau', 'seaux', 300, 800], miel: ['le pot de miel', 'pots de miel', 450, 950], ballon: ['le ballon', 'ballons', 500, 1200],
  livre: ['le livre', 'livres', 600, 1500], lampe: ['la lampe', 'lampes', 1200, 3500], bottes: ['la paire de bottes', 'paires de bottes', 1500, 3900],
  cartable: ['le cartable', 'cartables', 2400, 6000], panier: ['le panier garni', 'paniers garnis', 1900, 9500]
});
const nom = id => ARTICLES[id][0], pluriel = id => ARTICLES[id][1], Nom = id => capFirst(nom(id)), elle = id => nom(id).startsWith('la');
const possibles = (v, sauf = []) => Object.keys(ARTICLES).filter(id => !sauf.includes(id) && v >= ARTICLES[id][2] && v <= ARTICLES[id][3]);
const article = (rng, v, texte = prix(v), sauf) => ({ id: rng.pick(possibles(v, sauf)), v, texte });
/* des articles tous différents, un par prix */
const rayon = (rng, vs) => vs.reduce((l, v) => [...l, article(rng, v, prix(v), l.map(a => a.id))], []);
const sujet = l => l.map(a => a.id + (a.n > 1 ? a.n : '') + '-' + a.v).join('.');
/* tire jusqu'à ce que la question convienne ; bornée : un tirage impossible se voit au test au lieu de figer l'écran */
const jusqua = (tire, ok) => { for (let i = 0; i < 5000; i++) { const x = tire(); if (ok(x)) return x; } throw new Error('monnaie : tirage impossible'); };
/* un prix à virgule entre a et b, au pas donné ; une fois sur cinq, « … ,05 » : le zéro qu'on oublie */
const virgule = (rng, a, b, pas = 5) => jusqua(() => (rng.chance(0.2) ? 100 * rng.int(Math.floor(a / 100), Math.floor(b / 100)) + 5 : pas * rng.int(Math.ceil(a / pas), Math.floor(b / pas))), v => v >= a && v <= b && v % 100);
const coute = l => l.map((a, i) => (i ? `${i === l.length - 1 ? 'et ' : ''}${nom(a.id)} ${a.texte}` : `${Nom(a.id)} coûte ${a.texte}`)).join(', ') + '.';
/* euros et centimes (voir qcm) ; on ne croise pas 62 €, l'erreur de qui ajoute 2 € et 60 centimes : « 62 € et 60 centimes » serait absurde */
const duo = (choix, v) => { const [e0, r0] = part(v);          /* « 6 € » à côté de « 6 € et 20 centimes » : la bonne serait la plus longue */
  return { coupe: c => part(c.value), colle: (e, r) => ((e || r) && (e || !e0) && (r || !r0) && Math.abs(e - e0) < 5 ? choix(100 * e + r) : null) }; };
/* de vraies erreurs : la première toujours, les autres au hasard ; la bonne réponse n'est ainsi ni la plus grande ni la plus petite d'habitude */
const erreurs = (rng, premiere, autres) => [...premiere, ...rng.shuffle(autres)].filter(v => v > 0);

/* ================= COMPTER ================= */
/* n1 à n2 pièces et billets pris dans prises, la plus grosse valeur d'abord ; leur somme va de min à max */
const tas = (rng, prises, n1, n2, min, max, ok = () => true) => jusqua(() => Array.from({ length: rng.int(n1, n2) }, () => rng.pick(prises)).sort((a, b) => b - a),
  l => somme(l) >= min && somme(l) <= max && ok(l));
const varie = l => new Set(l).size > 1;
const compte = l => { let t = 0; return frList(l.map(x => (t += x))); };
const GROS = 'Commence par la plus grosse valeur, puis ajoute les autres.';
const compter = (forme, prises, n1, n2, min, max) => ({ A, rng }) => {
  const argent = tas(rng, prises, n1, n2, min, max, varie), s = somme(argent), [e, r] = part(s), E = somme(argent.filter(x => x >= 100)), C = s - E;
  const q = { id: argent.join('-'), ui: 'pave', prompt: 'Combien d’argent y a-t-il ?', answer: s / 100, hint: GROS, data: { argent, vrac: A >= 0.5 && rng.chance(0.65) } };
  const echange = ecrit => `Il y a ${ecrit(s)} : ${E ? `${E / 100}${NB}€ et ` : ''}${C} centimes, et 100 centimes font 1${NB}€.`;
  if (forme === 'choix') {
    /* erreurs visées : compter les pièces au lieu de leur valeur, en oublier une, se tromper de 1 */
    const c = v => ({ label: prix(v), value: v, dit: lettres(v) }), faux = erreurs(rng, [100 * argent.length], [s - argent[argent.length - 1], s + 100, s - 100, s + 200, s - 200]);
    return { ...q, ui: 'choix', answer: s, choices: qcm(rng, c(s), faux.map(c), 3), hint: 'Lis le nombre écrit : une pièce de 2 € compte pour 2.', explain: `Il y a ${prix(s)} : on compte ${compte(argent.map(x => x / 100))}.` };
  }
  if (forme === 'euros') return { ...q, explain: `Il y a ${prix(s)} : on compte ${compte(argent.map(x => x / 100))}.`, data: { ...q.data, unite: '€' } };
  if (forme === 'centimes') return { ...q, answer: s, explain: `Il y a ${cts(s)} : on compte ${compte(argent)}.`, data: { ...q.data, unite: 'centimes' } };
  if (forme === 'mixte') {
    /* erreurs visées : ajouter euros et centimes ensemble, les échanger, oublier une pièce */
    const c = v => ({ label: clair(v), value: v }), tout = somme(argent.map(x => (x < 100 ? x : x / 100)));
    return { ...q, ui: 'choix', answer: s, choices: qcm(rng, c(s), erreurs(rng, [100 * tout], [s - argent[argent.length - 1], tout, s + 100, s + 10]).map(c), 4, x => x.value, duo(c, s)),
      hint: 'Compte d’abord les euros. Compte ensuite les centimes, à part.', explain: C >= 100 ? echange(clair) : `Il y a ${clair(s)} : ${direPieces(argent)}.` };
  }
  return { ...q, hint: 'Compte les euros, puis les centimes. 100 centimes font 1 €.', data: { ...q.data, unite: '€', decimal: true },
    explain: C >= 100 ? echange(prix) : `Il y a ${prix(s)} : ${r ? `${e}${NB}€ devant la virgule, ${cts(r)} après` : direPieces(argent)}.` };
};

/* ================= COMPARER ================= */
/* deux porte-monnaie : souvent, celui qui a le plus de pièces vaut le moins ; pas toujours, sinon la réponse se devinerait */
const bourses = (g1, g2) => ({ rng }) => {
  const type = rng.weighted(['piege', 'libre', 'pareil'], [5, 3, 2]);
  const [a, b] = jusqua(() => [tas(rng, ...g1), tas(rng, ...g2)], ([x, y]) => {
    const d = somme(x) - somme(y), n = x.length - y.length;
    return type === 'pareil' ? !d && n : n && d && Math.abs(d) >= (y.every(v => v >= 100) ? 100 : 10) && d * n < 0 === (type === 'piege');
  });
  const [rouge, bleu] = rng.chance(0.5) ? [a, b] : [b, a], R = somme(rouge), B = somme(bleu), bon = R === B ? 'pareil' : R > B ? 'rouge' : 'bleu';
  return { id: `${rouge.join('-')}_${bleu.join('-')}`, ui: 'choix', prompt: 'Quel porte-monnaie contient le plus d’argent ?', answer: bon,
    choices: [{ label: 'le rouge', value: 'rouge', dit: 'le rouge' }, { label: 'le bleu', value: 'bleu', dit: 'le bleu' }, { label: 'pareil', value: 'pareil', dit: 'c’est pareil' }],
    hint: 'Ne compte pas les pièces : ajoute leurs valeurs.',
    explain: bon === 'pareil' ? `C’est pareil : il y a ${clair(R)} dans chacun.` : `C’est le ${bon} : ${clair(Math.max(R, B))}, contre ${clair(Math.min(R, B))} dans l’autre.`,
    data: { bourses: [{ c: 'rouge', argent: rouge }, { c: 'bleu', argent: bleu }] } };
};
/* trois ou quatre prix proches : 1,95 €, 2,05 €, 2,50 €, 85 centimes ; erreurs visées : ne regarder que les centimes, 85 plus grand que 2 */
const etiquettes = ({ A, rng }) => {
  const n = A < 2 ? 3 : 4, cher = rng.chance(0.4);
  const vs = jusqua(() => { const e = 100 * rng.int(1, 4), d = rng.int(1, 9); return rng.sample([...new Set([e + d, e + 10 * d, e - 5, e - 100 + 5 * rng.int(11, 19), e + 5 * rng.int(3, 19), 100 + e + 5])], n); },
    l => l.length === n && l.every(v => v >= 45) && l.some(v => (cher ? v % 100 > Math.max(...l) % 100 : v % 100 < Math.min(...l) % 100)));
  const articles = rayon(rng, vs).map(a => (a.v < 100 && rng.chance(0.6) ? { ...a, texte: cts(a.v) } : a)), borne = cher ? Math.max : Math.min, bon = vs.indexOf(borne(...vs)), mot = cher ? 'plus' : 'moins';
  /* comme l'aide : les euros contre les plus proches, puis les centimes de ceux qui ont autant d'euros (jamais tous : regarder les seuls centimes suffirait) */
  const [e, r] = part(vs[bon]), autres = vs.filter((v, i) => i !== bon).map(part), loin = autres.filter(p => p[0] !== e).map(p => p[0]), pareils = autres.filter(p => p[0] === e).map(p => p[1]);
  const raison = !e ? `${cts(r)}, c’est moins que 1 €${pareils.length ? ` et que ${cts(borne(...pareils))}` : ''}`
    : `${e} €, c’est ${mot} que ${borne(...loin)} €${pareils.length ? `, et ${cts(r)}, ${mot} que ${borne(...pareils)}` : '. Les euros suffisent'}`;
  return { id: sujet(articles) + (cher ? ':plus' : ':moins'), ui: 'phrase', prompt: `Touche l’article le ${mot} cher.`, answer: bon,
    hint: 'Regarde d’abord les euros, devant la virgule. Regarde ensuite les centimes.',
    explain: `C’est ${nom(articles[bon].id)} : ${raison}.`, data: { articles, sens: mot } };
};

/* ================= PAYER ================= */
const LARGE = 'Commence par la plus grosse valeur, sans dépasser le prix.';
const tient = (v, prises) => { const n = minimale(v, prises).length; return n > 1 && n < 8; };
const payer = (haut, bas, tire, ecrit = prix) => ({ A, rng }) => {
  const prises = tiroir(haut, bas), v = jusqua(() => tire(rng, A), x => tient(x, prises) && possibles(x).length > 0), a = article(rng, v, ecrit(v));
  return { id: sujet([a]), ui: 'geste', prompt: 'Pose le prix exact sur le comptoir.', say: `${coute([a])} Pose le prix exact sur le comptoir.`, answer: v, hint: LARGE,
    explain: `${a.texte}, c’est par exemple ${direPieces(minimale(v, prises))}.`, data: { articles: [a], tiroir: prises } };
};
const moins = (haut, bas, tire) => ({ rng }) => {
  const prises = tiroir(haut, bas), v = jusqua(() => tire(rng), x => tient(x, prises) && minimale(x, prises).length > 2 && possibles(x).length > 0), a = article(rng, v), m = minimale(v, prises), quoi = 'Paie avec le moins de pièces et de billets possible.';
  return { id: sujet([a]), ui: 'geste', prompt: quoi, say: `${coute([a])} ${quoi}`, answer: m.join('-'),
    hint: 'Prends la plus grosse valeur, sans dépasser le prix. Recommence avec ce qui reste à payer.', explain: `Il en faut ${m.length} : ${direPieces(m)}, les plus grosses valeurs d’abord.`, data: { articles: [a], tiroir: prises } };
};
/* plusieurs articles : il faut d'abord calculer */
/* « 5 fois 3 font 15 €, et 5 fois 50 font 250 centimes, donc 2,50 € » */
const fois = (n, v) => { const [e, r] = part(v), C = n * r; return `${n} fois ${e} font ${n * e} €, et ${n} fois ${r} font ${C} centimes${C < 100 ? '' : `, donc ${prix(C)}`}`; };
const CM = tiroir(2000, 10);
const payerDeux = ({ rng }) => {
  const l = jusqua(() => rayon(rng, [10 * rng.int(11, 90), 10 * rng.int(11, 90)]), ([a, b]) => a.v % 100 && b.v % 100 && a.v !== b.v && tient(a.v + b.v, CM)), v = l[0].v + l[1].v;
  return { id: sujet(l), ui: 'geste', prompt: 'Pose le prix des 2 articles sur le comptoir.', say: `${coute(l)} Pose le prix des 2 articles sur le comptoir.`, answer: v,
    hint: 'Ajoute d’abord les 2 prix. 100 centimes font 1 €.', explain: `Il faut ${prix(v)} : ${ajoute(l)}.`, data: { articles: l, tiroir: CM } };
};
const payerFois = ({ rng }) => {
  const [v, n] = jusqua(() => [10 * rng.int(11, 48), rng.int(3, 6)], ([v, n]) => v % 100 && tient(n * v, CM)), a = { ...article(rng, v), n }, quoi = `Pose le prix de ${n} ${pluriel(a.id)}.`;
  return { id: sujet([a]), ui: 'geste', prompt: quoi, say: `${coute([a])} ${quoi}`, answer: n * v, hint: `Compte ${n} fois les euros, puis ${n} fois les centimes.`,
    explain: `Il faut ${prix(n * v)} : ${fois(n, v)}.`, data: { articles: [a], tiroir: CM } };
};

/* ================= RENDRE, RESTE : avancer du prix jusqu'à la somme donnée ================= */
/* 13 → 20 ; 37 → 40 → 50 ; 3,68 → 4 → 5 */
export const dis = v => (v < 100 ? cts(v) : prix(v));
const chemin = (v, d) => { const u = v % 100 ? 100 : d - v > 1000 ? 1000 : 1, relais = Math.ceil(v / u) * u; return relais > v && relais < d ? [v, relais, d] : [v, d]; };
const avance = s => (s.length < 3 ? `Pars de ${prix(s[0])} et avance jusqu’à ${prix(s[1])}.` : `Pars de ${prix(s[0])}. Avance jusqu’à ${prix(s[1])}, puis jusqu’à ${prix(s[2])}.`);
/* « de 13 à 20, il y a 7 » ; 9,27 → 10 en une fois : on passe par 9,30 */
const sauts = s => {
  const dix = Math.ceil(s[0] / 10) * 10, [v, m, d] = s.length < 3 && dix > s[0] && dix < s[1] ? [s[0], dix, s[1]] : s;
  return d ? `${dis(m - v)} pour aller à ${m < 100 ? m : prix(m)}, puis ${dis(d - m)} pour aller à ${prix(d)}` : `de ${dis(v)} à ${prix(m)}, il y a ${dis(m - v)}`;
};
const DONNE = [500, 1000, 2000, 5000, 10000];
const rendre = (tire, choix) => ({ A, rng }) => {
  const [v, d, bas] = jusqua(() => tire(rng, A), ([v, d]) => possibles(v).length > 0 && d > v), r = d - v, saut = chemin(v, d), a = article(rng, v), c = x => ({ label: prix(x), value: x }), [e, k] = part(v), D = d / 100;
  const q = { id: sujet([a]) + ':' + D, ui: 'geste', prompt: 'Rends la monnaie au client.', say: `${coute([a])} Le client donne ${prix(d)}. Rends-lui la monnaie.`, answer: r, hint: avance(saut),
    explain: `On rend ${dis(r)} : ${sauts(saut)}.`, data: { articles: [a], argent: [d], tiroir: tiroir(d - 1, bas), saut } };
  if (!choix) return q;
  /* erreurs visées : ne pas enlever l'euro entamé (5 − 3,68 = 2,32), garder les centimes du prix (2,68), se tromper de dizaine, enlever 1 € de trop */
  const faux = erreurs(rng, [r + 100], [100 * (D - e) + k, r + 10, r - 100, r - 10]);
  return { ...q, ui: 'choix', prompt: 'Combien faut-il rendre au client ?', say: `${coute([a])} Le client donne ${prix(d)}. Combien faut-il lui rendre ?`, choices: qcm(rng, c(r), faux.map(c), 4, x => x.value, duo(c, r)), data: { articles: [a], argent: [d], saut } };
};
/* le client prend deux articles, ou plusieurs fois le même */
const rendrePanier = plusieurs => ({ rng }) => {
  const [l, v, d] = jusqua(() => {
    const n = plusieurs ? rng.int(3, 6) : 1, l = plusieurs ? [{ ...article(rng, virgule(rng, 110, 480, 5)), n }] : rayon(rng, [virgule(rng, 110, 890, 10), virgule(rng, 110, 890, 10)]), v = n * somme(l.map(a => a.v));
    return [l, v, DONNE.find(d => d > v)];
  }, ([, v, d]) => v % 10 === 0 && v % 100 && d >= 1000 && d <= 5000 && d - v >= 110);
  const a = l[0], saut = chemin(v, d), quoi = plusieurs ? `${a.n} ${pluriel(a.id)}` : 'les 2 articles';
  return { id: sujet(l) + ':' + d / 100, ui: 'geste', prompt: `Le client prend ${quoi}. Rends la monnaie.`, say: `${coute(l)} Le client prend ${quoi} et donne ${prix(d)}. Rends la monnaie.`, answer: d - v,
    hint: `Calcule d’abord ce que ${plusieurs ? 'coûte le tout' : 'coûtent les 2 articles'}. Avance ensuite jusqu’à ${prix(d)}.`,
    explain: `On rend ${prix(d - v)} : ${plusieurs ? `${a.n} fois ${prix(a.v)}` : l.map(x => prix(x.v)).join(' plus ')}, cela fait ${prix(v)}. ${capFirst(sauts(saut))}.`, data: { articles: l, argent: [d], tiroir: tiroir(d - 1, 10), saut } };
};
const reste = (tire, decimal) => ({ A, rng }) => {
  const [v, d] = jusqua(() => tire(rng, A), ([v, d]) => possibles(v).length > 0 && d > v), a = article(rng, v), saut = chemin(v, d);
  return { id: sujet([a]) + ':' + d / 100, ui: 'pave', prompt: 'Combien te restera-t-il après cet achat ?', say: `Tu as ${prix(d)}. ${coute([a])} Combien te restera-t-il après cet achat ?`, answer: (d - v) / 100,
    hint: avance(saut), explain: `Il te restera ${prix(d - v)} : ${sauts(saut)}.`, data: { articles: [a], argent: [d], saut, unite: '€', decimal } };
};
/* prix quelconque et somme ronde juste au-dessus (ou un cran plus loin) */
const surBillet = (rng, v, billets = DONNE) => [v, rng.pick(billets.filter(d => d > v).slice(0, 2))];

/* ================= ASSEZ ? ================= */
/* erreurs visées : ne regarder qu'un prix, compter les pièces au lieu de la valeur, oublier la retenue des centimes */
const assez = (n, tire, ecarts) => ({ rng }) => {
  const type = rng.pick(['reste', 'juste', 'manque']);
  const [l, T, argent] = jusqua(() => {
    const vs = Array.from({ length: n }, () => tire(rng)), T = somme(vs), d = type === 'juste' ? 0 : rng.pick(ecarts) * (type === 'reste' ? 1 : -1), S = T + d;
    if (S < 200 || S % 100 || vs.some(v => !possibles(v).length)) return [null];
    /* le compte, sans être rangé au plus court : 10 € peuvent être 5, 2, 2 et 1 */
    return [vs, T, S > 1500 ? minimale(S, tiroir(2000, 100)) : jusqua(() => minimale(S, tiroir(rng.pick([1000, 500, 200]), 100)), x => x.length < 8)];
  }, ([vs]) => vs && new Set(vs).size === n && possibles(Math.min(...vs)).length >= n);
  const articles = rayon(rng, l), S = somme(argent);
  return { id: sujet(articles) + ':' + S / 100, ui: 'choix', prompt: `As-tu assez pour payer les ${n} articles ?`, say: `${coute(articles)} As-tu assez pour payer les ${n} articles ?`, answer: type, nommer: undefined,
    choices: [{ label: 'Oui, il en restera', value: 'reste' }, { label: 'Oui, tout juste', value: 'juste' }, { label: 'Non, il en manque', value: 'manque' }],
    hint: `Ajoute les ${n} prix. Compte ensuite ton argent.`,
    explain: (type === 'manque' ? 'Non, il en manque' : type === 'juste' ? 'Oui, tout juste' : 'Oui, il en restera') + ` : il faut ${prix(T)}, et tu as ${prix(S)}.`, data: { articles, argent } };
};

/* ================= ÉCRIRE UNE SOMME ================= */
const MEME = 'Trouve la même somme.', mots = v => { const [e, r] = part(v); return frList([e && `${e} euro${e > 1 ? 's' : ''}`, r && cts(r)].filter(Boolean)); };
const ecrire = (id, montre, dit, bonne, fausses, hint, explain) => rng => ({ id, ui: 'choix', prompt: MEME, say: dit ? `${montre}. ${MEME}` : MEME, answer: bonne, nommer: false,
  choices: qcm(rng, { label: bonne, value: bonne }, fausses.filter(Boolean).map(x => ({ label: x, value: x }))), hint, explain, data: { lignes: [montre] } });
/* avant la virgule. Erreurs visées : lire les centimes comme des euros, compter 10 centimes dans 1 €, ajouter les nombres (1 € et 30 centimes = 31) */
const cent = ({ rng }) => {
  const e = rng.int(1, 5), r = rng.chance(0.3) ? 5 : 5 * rng.int(2, 19), v = 100 * e + r, H = 'Dans 1 €, il y a 100 centimes.';
  return rng.pick([
    () => { const n = rng.int(2, 9); return ecrire(`${n}00:c`, cts(100 * n), 1, prix(100 * n), [prix(1000 * n), prix(10000 * n), cts(n)], H, `${100 * n} centimes, c’est ${prix(100 * n)} : ${n} fois 100 centimes.`); },
    () => { const n = rng.int(1, 9); return ecrire(`${n}00:e`, prix(100 * n), 1, cts(100 * n), [cts(10 * n), cts(n), n > 1 && cts(100 + n)], H, `${prix(100 * n)}, c’est ${cts(100 * n)} : dans 1 €, il y en a 100.`); },
    () => ecrire(`${v}:ec`, cts(v), 1, clair(v), [prix(100 * v), clair(100 * e + (r < 10 ? 10 * r : r % 10 ? r - r % 10 : r / 10)), prix(10 * v - (10 * v) % 100)], H, `${v} centimes, c’est ${clair(v)} : ${100 * e} centimes font ${e} €, et il reste ${cts(r)}.`),
    () => ecrire(`${v}:tc`, clair(v), 1, cts(v), [cts(e + r), r < 10 ? cts(100 * e + 10 * r) : cts(100 + r + e), cts(10 * e + r)], H, `${clair(v)}, c’est ${cts(v)} : ${100 * e} et encore ${r}.`)
  ])()(rng);
};
/* erreurs visées : 2,50 € pour 2 euros et 5 centimes, virgule oubliée (25 €), virgule mal placée (20,50 €), euros et centimes échangés (5,02 €) */
const ecrireVirgule = ({ A, rng }) => {
  const e = rng.int(1, 9), r = rng.weighted([rng.int(1, 9), 10 * rng.int(1, 9), rng.int(11, 99)], [5, 3, 3]), v = 100 * e + r;
  const zero = 100 * e + (r < 10 ? 10 * r : r % 10 ? 10 * (r % 10) + Math.floor(r / 10) : r / 10), colle = 100 * Number(`${e}${r}`), decale = 10 * v, echange = 100 * r + e;
  const H = 'Les euros sont devant la virgule. Après la virgule, il y a toujours 2 chiffres.';
  /* 04 et 40 ont tous deux 2 chiffres : la raison doit écarter ce piège-là */
  const sens = r < 10 ? `0${r}, c’est ${cts(r)}. Avec ${prix(zero)}, ce serait ${cts(10 * r)}` : r % 10 ? `${e} € devant la virgule, ${cts(r)} après` : `${r} est après la virgule. Avec ${prix(zero)}, ce serait ${cts(r / 10)}`;
  return rng.weighted([
    () => ecrire(`${v}:mots`, mots(v), 1, prix(v), [zero, echange, colle, decale].map(x => prix(x)), H, `On écrit ${prix(v)} : ${sens}.`),
    () => ecrire(`${v}:lire`, prix(v), 0, mots(v), [zero, echange, decale].map(mots), H, `C’est ${mots(v)} : ${sens}.`),
    () => ecrire(`${v}:c`, cts(v), 1, prix(v), [prix(100 * v), prix(decale), prix(zero)], 'Dans 1 €, il y a 100 centimes. Après la virgule, il y a toujours 2 chiffres.', `${v} centimes, c’est ${prix(v)} : ${100 * e} centimes font ${e} €, ${r < 10 ? `et pour ${cts(r)}, on écrit 0${r}` : `et il reste ${cts(r)}`}.`),
    () => { const p = rng.chance(0.4) ? rng.int(2, 9) : 5 * rng.int(3, 19); return ecrire(`${p}:zero`, cts(p), 1, prix(p), [prix(100 * p), prix(10 * p), p % 10 && prix(100 + p)], 'Est-ce plus que 1 €, ou moins ? Après la virgule, il y a toujours 2 chiffres.', `${cts(p)}, c’est ${prix(p)} : ${p < 10 ? `aucun euro, puis 0${p}. Avec ${prix(10 * p)}, ce serait ${cts(10 * p)}` : 'cela ne fait pas 1 €, on écrit 0 devant la virgule'}.`); },
    () => { const n = rng.int(3, 29); return ecrire(`${n}00:plein`, prix(100 * n), 1, prix(100 * n, 1), [prix(10 * n, 1), prix(n), prix(1000 * n, 1)], H, `On écrit aussi ${prix(100 * n, 1)} : il y a ${n} euros et 0 centime.`); },
    () => { const x = 100 + 5 * rng.int(1, 19); return ecrire(`${e}00-${x}:plus`, `${prix(100 * e)} et ${cts(x)}`, 1, prix(100 * e + x), [prix(100 * e + x - 100), prix(100 * (e + x)), prix(Number(`${e}${x}`))], 'Combien d’euros y a-t-il dans les centimes ? 100 centimes font 1 €.', `C’est ${prix(100 * e + x)} : ${x} centimes, c’est ${clair(x)}.`); }
  ], [5, 4, 3, 2, 1, A < 1.8 ? 0 : 2])()(rng);
};

/* ================= TOTAL, PLUSIEURS, MOITIÉ, PARTAGE ================= */
/* « 3 et 1 font 4 €, 50 et 80 font 130 centimes » */
const ajoute = l => {
  const p = l.map(a => part(a.v)), e = p.map(x => x[0]).filter(Boolean), r = p.map(x => x[1]).filter(Boolean), R = somme(r);
  /* la démarche de l'aide : 59 et 15, « 59 plus 10 font 69, plus 5 font 74 » ; 8 et 6, « 8 plus 2 font 10, plus 4 font 14 » */
  if (!R) {
    const [a, b] = e.sort((x, y) => y - x), k = b < 10 ? (a % 10 + b > 10 ? 10 - a % 10 : b) : b - b % 10;
    return k < b ? `${a} plus ${k} font ${a + k}, plus ${b - k} font ${a + b}` : `${a} € plus ${b} €`;
  }
  const E = e.length > 1 && `${frList(e)} font ${somme(e)}${NB}€`, C = r.length > 1 ? `${frList(r)} font ${R} centimes` : `il reste ${R} centimes`;
  return [E, C].filter(Boolean).join(', et ') + (R >= 100 ? `, donc ${Math.floor(R / 100)}${NB}€ de plus` : '');
};
const total = (n, tire, decimal) => ({ A, rng }) => {
  const l = jusqua(() => { const vs = tire(rng, A); return vs.every(v => possibles(v).length >= n) && new Set(vs).size === n ? rayon(rng, vs) : null; }, x => x && x.every(a => a.id)), v = somme(l.map(a => a.v));
  return { id: sujet(l), ui: 'pave', prompt: `Combien coûtent les ${n} articles ensemble ?`, say: `${coute(l)} Combien coûtent les ${n} articles ensemble ?`, answer: v / 100,
    hint: decimal ? 'Ajoute les euros, puis les centimes. 100 centimes font 1 €.' : 'Pars du plus grand prix, puis avance.', explain: `Cela fait ${prix(v)} : ${ajoute(l)}.`, data: { articles: l, unite: '€', decimal } };
};
const plusieurs = (tire, decimal) => ({ A, rng }) => {
  const [n, v] = jusqua(() => tire(rng, A), ([, v]) => possibles(v).length > 0), a = { ...article(rng, v), n }, r = v % 100, T = n * v;
  return { id: sujet([a]), ui: 'pave', prompt: `Combien coûtent ${n} ${pluriel(a.id)} ?`, say: `${coute([a])} Combien coûtent ${n} ${pluriel(a.id)} ?`, answer: T / 100,
    hint: r ? `Compte ${n} fois les euros, puis ${n} fois les centimes.` : `C’est ${n} fois le même prix.`,
    explain: `Cela fait ${prix(T)} : ${r ? fois(n, v) : `${n} fois ${prix(v)}`}.`, data: { articles: [a], unite: '€', decimal } };
};
/* « la moitié de 12 €, c’est 6 €, et la moitié de 1,40 €, c’est 70 centimes » ; 46 € : 40 €, puis 6 € */
const moities = v => {
  const [e, r] = part(v), gros = r || e % 2 ? 100 * (e - e % 2) : e > 20 ? 1000 * Math.floor(e / 10) : 0, l = [gros, v - gros].filter(Boolean);
  return l.length < 2 ? `la moitié de ${prix(v)}` : l.map(x => `la moitié de ${dis(x)}, c’est ${dis(x / 2)}`).join(', et ');
};
const moitie = (tire, geste) => ({ rng }) => {
  const v = jusqua(() => tire(rng), x => possibles(x).length > 0 && (!geste || (x % 20 === 0 && tient(x / 2, CM)))), a = article(rng, v), m = v / 2;
  const quoi = geste ? 'Pose la somme à payer.' : 'Combien faut-il payer ?';
  return { id: sujet([a]) + (geste ? ':pose' : ''), ui: geste ? 'geste' : 'pave', prompt: `Moitié prix ! ${quoi}`, say: `${coute([a])} Aujourd’hui, ${elle(a.id) ? 'elle' : 'il'} est à moitié prix. ${quoi}`, answer: geste ? m : m / 100,
    hint: v % 200 ? 'Partage les euros en 2, puis partage ce qui reste en 2.' : 'La moitié, c’est la somme partagée en 2.',
    explain: `Il faut payer ${prix(m)} : ${moities(v)}.`, data: { articles: [{ ...a, moitie: true }], ...(geste ? { tiroir: CM } : { unite: '€', decimal: v % 200 > 0 }) } };
};
const partage = ({ rng }) => {
  const [n, v] = jusqua(() => { const n = rng.int(3, 6), c = 5 * rng.int(30, 180); return [n, n * c]; }, ([n, v]) => (v / n) % 100 && possibles(v).length > 0 && v % 50 === 0), a = article(rng, v), c = v / n, q = Math.floor(c / 100), k = v - 100 * n * q;
  return { id: sujet([a]) + ':' + n, ui: 'pave', prompt: `${n} amis paient ensemble. Combien paie chacun ?`, say: `${coute([a])} ${n} amis paient ensemble, et chacun paie pareil. Combien paie chacun ?`, answer: c / 100,
    hint: 'Partage d’abord les euros. Change ce qui reste en centimes, et partage encore.', explain: `Chacun paie ${prix(c)} : ${n} fois ${prix(100 * q)} font ${prix(100 * n * q)}, et ${dis(k)} ${k > 99 && k < 200 ? `partagé en ${n} fait` : `partagés en ${n} font`} ${cts(c % 100)}.`,
    data: { articles: [a], amis: n, unite: '€', decimal: true } };
};

/* ================= ESTIMER ================= */
/* des prix tout près d'un euro entier. Erreurs visées : garder seulement les euros écrits (2,95 → 2), oublier un article */
const estimer = ({ rng }) => {
  const vs = jusqua(() => Array.from({ length: 3 }, () => 100 * rng.int(1, 14) + rng.pick([-15, -10, -5, -5, -5, -2, -1, 5, 10, 15])), l => new Set(l).size === 3 && l.filter(v => v % 100 > 50).length > 1 && l.every(v => possibles(v).length > 2));
  const articles = rayon(rng, vs), ronds = vs.map(v => Math.round(v / 100)), T = somme(ronds), ecrits = somme(vs.map(v => Math.floor(v / 100)));
  const c = x => ({ label: `environ ${x}${NB}€`, value: x });
  return { id: sujet(articles), ui: 'choix', prompt: 'À peu près combien faut-il payer ?', say: `${coute(articles)} À peu près combien faut-il payer pour le tout ?`, answer: T, choices: qcm(rng, c(T), [...erreurs(rng, rng.chance(0.8) ? [ecrits] : [], ronds.flatMap(x => [T - x, T + x])), T + 3, T + 6].filter(x => Math.abs(x - T) > 1 && x > 1).map(c)),
    hint: 'Remplace chaque prix par l’euro le plus proche.', explain: `Il faut environ ${T}${NB}€ : ${ronds.map(x => x + NB + '€').join(' plus ')}.`, data: { articles } };
};

/* ================= PROPORTIONNALITÉ ================= */
const LOTS = ['croissant', 'baguette', 'crayon', 'gomme', 'cahier', 'savon', 'bougie', 'brioche', 'jus', 'chocolat'];
const enLot = (rng, a = 0, b = 1e4) => jusqua(() => { const id = rng.pick(LOTS), [, , lo, hi] = ARTICLES[id]; return [id, 10 * rng.int(Math.ceil(lo / 10), Math.floor(hi / 10))]; }, ([, u]) => u >= a && u <= b);
const prop = (parUn, geste) => ({ rng }) => {
  const [id, u, n, m] = jusqua(() => [...enLot(rng), rng.int(2, 6), rng.int(2, 12)], ([, u, n, m]) => n !== m && (n * u) % 100 && (parUn ? n < 5 && m < 10 && m % n && n % m : m % n === 0 || n % m === 0) && (!geste || tient(m * u, CM)));
  const P = pluriel(id), [mot] = P.split(' '), v = n * u, w = m * u, k = m > n ? m / n : n / m, quoi = geste ? `Pose le prix de ${m} ${P}.` : `Combien coûtent ${m} ${P} ?`;
  return { id: `${id}${n}-${v}:${m}${geste ? '-pose' : ''}`, ui: geste ? 'geste' : 'pave', prompt: quoi, say: `${n} ${P} coûtent ${prix(v)}. ${quoi}`, answer: geste ? w : w / 100,
    hint: parUn ? 'Cherche d’abord le prix d’un seul article.' : m > n ? `Combien de fois ${n} y a-t-il dans ${m} ?` : `Combien de fois ${m} y a-t-il dans ${n} ?`,
    explain: `${m} ${P} coûtent ${prix(w)} : ` + (parUn ? `${prix(v)} pour ${n}, donc ${prix(u)} pour ${elle(id) ? 'une seule' : 'un seul'}, et ${m} fois ${prix(u)}.` : m > n ? `c’est ${k} fois le prix de ${n}.` : `c’est le prix de ${n}, partagé en ${k}.`),
    data: { articles: [{ id, v, texte: prix(v), n }], lignes: [`${n} ${mot} : ${prix(v)}`, `${m} ${mot} : ☐`], ...(geste ? { tiroir: CM } : { unite: '€', decimal: true }) } };
};
/* au poids : [de…, prix le plus bas et le plus haut d'un kilogramme] */
const VRAC = { pomme: ['de pommes', 220, 380], carotte: ['de carottes', 140, 260], citrouille: ['de citrouille', 180, 320], fromage: ['de fromage', 1200, 2400] };
const POIDS = [
  ['500 grammes', 0.5, 'c’est la moitié d’un kilogramme', moities], ['2 kilogrammes', 2, 'c’est 2 fois 1 kilogramme', p => fois(2, p)],
  ['3 kilogrammes', 3, 'c’est 3 fois 1 kilogramme', p => fois(3, p)], ['250 grammes', 0.25, 'c’est le quart d’un kilogramme', p => `la moitié de ${prix(p)}, c’est ${dis(p / 2)}, et encore la moitié, c’est ${dis(p / 4)}`],
  ['1 kilogramme et demi', 1.5, 'c’est 1 kilogramme et encore la moitié', p => `${prix(p)} plus la moitié, ${prix(p / 2)}`]
];
const kilo = ({ A, rng }) => {
  const id = rng.pick(Object.keys(VRAC)), [de, lo, hi] = VRAC[id], [texte, k, aide, raison] = rng.pick(A < 4 ? POIDS.slice(0, 3) : POIDS), p = jusqua(() => 20 * rng.int(lo / 20, hi / 20), x => x % 100 && Number.isInteger(x * k)), v = p * k;
  return { id: `${id}-${p}:${String(k).replace('.', '-')}`, ui: 'pave', prompt: `Combien faut-il payer pour ${texte} ?`, say: `1 kilogramme ${de} coûte ${prix(p)}. Combien faut-il payer pour ${texte} ?`, answer: v / 100,
    hint: `${capFirst(texte)}, ${aide}.`, explain: `Il faut payer ${prix(v)} : ${raison(p)}.`, data: { articles: [{ id, v: p, texte: prix(p) }], lignes: [`1 kilogramme : ${prix(p)}`, `${texte} : ☐`], unite: '€', decimal: true } };
};
/* erreurs visées : prendre le lot au plus petit prix, ou celui où il y a le plus d'articles */
const lot = ({ rng }) => {
  const type = rng.weighted(['piege', 'libre', 'pareil'], [5, 3, 2]);
  const [id, u1, u2, n1, n2] = jusqua(() => { const [id, u] = enLot(rng, 60, 400), n1 = rng.int(2, 6), n2 = rng.int(2, 8); return [id, u, type === 'pareil' ? u : u + 10 * rng.pick([-3, -2, -1, 1, 2, 3]), n1, n2]; },
    ([id, u1, u2, n1, n2]) => n1 !== n2 && u2 >= ARTICLES[id][2] && n1 * u1 !== n2 * u2 && (type === 'pareil' || (u1 < u2) === (n1 * u1 < n2 * u2) === (type === 'libre')));
  const bon = u1 === u2 ? 'pareil' : u1 < u2 ? 'A' : 'B', s = nom(id).slice(3), autre = bon === 'A' ? 'B' : 'A', [art, pro] = elle(id) ? ['une', 'elle'] : ['un', 'il'];
  return { id: `${id}${n1}-${n1 * u1}.${n2}-${n2 * u2}`, ui: 'choix', prompt: `Dans quel lot ${art} ${s} coûte-t-${pro} le moins ?`.replace(/tablette de chocolat|bouteille de jus/, x => x.split(' ')[0]), answer: bon, nommer: false,
    say: `Lot A : ${n1} ${pluriel(id)} pour ${prix(n1 * u1)}. Lot B : ${n2} ${pluriel(id)} pour ${prix(n2 * u2)}. Dans quel lot ${art} ${s} coûte-t-${pro} le moins ?`,
    choices: [{ label: 'le lot A', value: 'A' }, { label: 'le lot B', value: 'B' }, { label: 'pareil', value: 'pareil' }], hint: 'Cherche le prix d’un seul article dans chaque lot.',
    explain: bon === 'pareil' ? `C’est pareil : dans les 2 lots, un seul article coûte ${prix(u1)}.` : `C’est le lot ${bon} : un article y coûte ${prix(Math.min(u1, u2))}, contre ${prix(Math.max(u1, u2))} dans le lot ${autre}.`,
    data: { lots: [{ nom: 'A', id, n: n1, v: n1 * u1 }, { nom: 'B', id, n: n2, v: n2 * u2 }] } };
};

/* ================= GABARITS ================= */
const E = [100, 200, 500], E20 = [100, 200, 500, 1000], E100 = [100, 200, 500, 1000, 1000, 2000, 2000, 5000], C = [5, 10, 20, 50], ent = (a, b) => rng => 100 * rng.int(a, b);
const demi = rng => (rng.chance(0.3) ? 100 * (2 * rng.int(1, 14) + 1) : jusqua(() => 10 * rng.int(21, 290), v => v % 200));      /* 7 € ; 5,40 € */
const GABARITS = [
  { kind: 'compter', notions: ['euros'], make: compter('choix', E, 2, 5, 300, 1000) },
  { kind: 'payer', notions: ['euros'], w: 1.4, make: payer(500, 100, ent(3, 10)) },
  { kind: 'comparer', notions: ['valeur'], make: bourses([E, 1, 3, 200, 1000], [E, 2, 5, 200, 1000]) },
  { kind: 'compter', notions: ['euros20'], make: compter('euros', E20, 3, 6, 800, 2000) },
  { kind: 'payer', notions: ['euros20'], w: 1.4, make: payer(1000, 100, ent(6, 19)) },
  { kind: 'compter', notions: ['euros100'], make: compter('euros', E100, 3, 7, 2100, 10000) },
  { kind: 'payer', notions: ['euros100'], make: payer(5000, 100, ent(20, 95)) },
  { kind: 'comparer', notions: ['valeur', 'euros100'], w: 0.7, make: bourses([E100, 1, 3, 1000, 10000], [E100, 3, 6, 1000, 10000]) },
  { kind: 'moins', notions: ['moins'], w: 1.2, make: moins(5000, 100, ent(8, 95)) },
  { kind: 'rendre', notions: ['rendre'], w: 1.6, make: rendre(rng => [...surBillet(rng, 100 * rng.int(2, 19), [500, 1000, 2000]), 100]) },
  { kind: 'total', notions: ['deux'], w: 0.8, make: total(2, (rng, A) => (A < 1.1 ? [ent(3, 12)(rng), ent(2, 9)(rng)] : [ent(12, 60)(rng), ent(5, 35)(rng)]), false) },
  { kind: 'assez', notions: ['deux'], w: 0.8, make: assez(2, ent(2, 9), [100, 200, 300]) },
  { kind: 'reste', notions: ['reste'], w: 0.8, make: reste(rng => surBillet(rng, 100 * rng.int(4, 88), [1000, 2000, 5000, 10000]), false) },
  { kind: 'compter', notions: ['centimes'], w: 0.7, make: compter('centimes', [1, 2, 5, 10, 20, 50], 3, 6, 15, 99) },
  { kind: 'compter', notions: ['cent'], w: 0.7, make: compter('mixte', [100, 200, 5, 10, 10, 20, 20, 50], 3, 6, 110, 700) },
  { kind: 'payer', notions: ['centimes'], w: 1.4, make: payer(50, 1, rng => (rng.chance(0.2) ? 100 : rng.int(16, 99)), clair) },
  { kind: 'comparer', notions: ['valeur', 'centimes'], w: 0.8, make: bourses([[100, 200], 1, 3, 100, 600], [[10, 20, 50], 3, 7, 60, 350]) },
  { kind: 'ecrire', notions: ['cent'], w: 1.2, make: cent },
  { kind: 'ecrire', notions: ['virgule'], w: 1.8, make: ecrireVirgule },
  { kind: 'compter', notions: ['prix'], w: 0.8, make: compter('virgule', [500, 200, 100, 100, ...C], 4, 7, 210, 1900) },
  { kind: 'payer', notions: ['prix'], w: 1.6, make: payer(500, 5, rng => virgule(rng, 105, 950)) },
  { kind: 'comparer', notions: ['prix'], make: etiquettes },
  { kind: 'plusieurs', notions: ['fois'], w: 0.8, make: plusieurs(rng => [rng.int(2, 5), 100 * rng.int(2, 10)], false) },
  { kind: 'rendre', notions: ['rendre.c'], w: 1.4, make: rendre(rng => (rng.chance(0.4) ? [5 * rng.int(9, 19), 100, 5] : [...surBillet(rng, 10 * rng.int(11, 49), [200, 500]), 10])) },
  { kind: 'rendre', notions: ['ajouts'], w: 1.2, make: rendre(rng => [...surBillet(rng, jusqua(() => rng.int(105, 960), v => v % 10 && v % 100 > 9), [500, 1000]), 1]) },
  { kind: 'rendre', notions: ['ajouts'], w: 0.5, make: rendre(rng => [...surBillet(rng, virgule(rng, 105, 1890), [500, 1000, 2000]), 5], true) },
  { kind: 'moins', notions: ['moins.c'], w: 1.2, make: moins(2000, 5, rng => virgule(rng, 235, 3990)) },
  { kind: 'total', notions: ['total'], w: 1.4, make: total(2, rng => rng.weighted([[virgule(rng, 105, 960), virgule(rng, 105, 960)], [virgule(rng, 1500, 3400), 100 * rng.int(5, 15)], [virgule(rng, 250, 3400), 5 * rng.int(6, 19)]], [4, 2, 2]), true) },
  { kind: 'assez', notions: ['total'], w: 0.8, make: assez(2, rng => virgule(rng, 105, 960), [5, 10, 20, 30, 50, 80]) },
  { kind: 'reste', notions: ['reste.c'], w: 1.4, make: reste(rng => surBillet(rng, virgule(rng, 105, 4800), [500, 1000, 2000, 5000]), true) },
  { kind: 'payer', notions: ['panier'], w: 1.8, make: payerDeux },
  { kind: 'payer', notions: ['fois.c'], w: 1.2, make: payerFois },
  { kind: 'total', notions: ['panier'], make: total(3, rng => [virgule(rng, 105, 890), virgule(rng, 105, 560), rng.chance(0.3) ? 100 * rng.int(3, 9) : virgule(rng, 105, 560)], true) },
  { kind: 'assez', notions: ['panier'], w: 0.6, make: assez(3, rng => virgule(rng, 105, 690), [5, 10, 20, 40, 60, 90]) },
  { kind: 'plusieurs', notions: ['fois.c'], make: plusieurs((rng, A) => [rng.int(2, A < 3.8 ? 5 : 9), virgule(rng, 105, 660, A < 3.8 ? 10 : 5)], true) },
  { kind: 'estimer', notions: ['estimer'], make: estimer },
  { kind: 'prop', notions: ['prop'], w: 1.2, make: prop(false) },
  { kind: 'rendre', notions: ['rendre.2'], w: 1.8, make: rendrePanier(false) },
  { kind: 'moitie', notions: ['moitie'], w: 0.6, make: moitie(rng => 200 * rng.int(6, 45)) },
  { kind: 'kilo', notions: ['kilo'], make: kilo },
  { kind: 'moitie', notions: ['moitie.c'], w: 0.8, make: moitie(demi) },
  { kind: 'payer', notions: ['moitie.c'], w: 1.2, make: moitie(demi, true) },
  { kind: 'prop', notions: ['unite'], make: prop(true) },
  { kind: 'payer', notions: ['unite'], w: 1.4, make: prop(true, true) },
  { kind: 'lot', notions: ['lot'], w: 1.2, make: lot },
  { kind: 'partage', notions: ['partage'], make: partage },
  { kind: 'rendre', notions: ['caisse'], w: 1.4, make: rendrePanier(true) }
].map(g => ({ ...g, notions: g.notions.slice().reverse() }));

const tire = moteur(axis, NOTIONS, GABARITS);
export function gen(A, rng, opts) {
  const it = tire(A, rng, opts), { classe, muet } = opts || {};
  /* la case attend des euros : qui a trouvé 30 centimes et tape 30 doit savoir pourquoi c'est 0,30 */
  if (it.data.unite === '€' && it.answer < 1) { it.hint += ' Réponds en euros.'; it.explain += ' Cela ne fait pas 1 €, on écrit 0 devant la virgule.'; }
  for (const k of ['prompt', 'hint', 'explain']) it[k] = colle(it[k]);
  it.say = voix(it.say || it.prompt); it.hintSay = voix(it.hint); it.explainSay = voix(it.explain);
  if (!muet && (classe === 'CP' || classe === 'CE1')) it.rightSay = [it.explainSay];      /* les petits entendent la phrase de la réussite : sans cela, elle serait lue en chiffres */
  return it;
}
