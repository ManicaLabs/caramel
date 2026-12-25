/* ============ LIRE ET ÉCRIRE LES NOMBRES — axe 'ma.nombres' · jeu « La Boîte aux nombres » (CDC v2 §6, jeu 12) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe pour (A, graine), pour tout A ∈ [0 ; 5,6] (core/levels.js).
   Porte aussi `moteur`, le tirage commun à ma.nombres, ma.denombrer (denombrer.js) et ma.repres (repres.js).

   ---------- SOURCES (relues le 23/12/2026) ----------
   Programme du cycle 2 (BO n°41 du 31/10/2024, annexe 4) ; programme du cycle 3 (BO n°16 du 17/04/2025, annexe 2) ; exemples
   de réussite CM1 et CM2 (Éduscol, 2025) ; guide et fiches d'intervention Repères de début de CM2 (2026).
   Erreurs visées (guide Repères 2026, exercices 2 et 5) : nombres de 70 à 99, zéro qui garde une place vide, nombre écrit
   « comme on l'entend », rangs cités dans le désordre, plus de 9 dizaines (« 5 dizaines et 19 unités »).

   ---------- PALIERS (NOTIONS ; mêmes ids et mêmes dates que ma.ligne pour la taille des nombres) ----------
   | notion    | arrivée | contenu                                                                                  |
   |-----------|---------|------------------------------------------------------------------------------------------|
   | n20       | CP-P1   | dictée jusqu'à 20 ; 1 dizaine et 4 unités ; 10 + 4                                        |
   | n59, n100 | CP-P2/3 | jusqu'à 59, puis 100 (surtout 60 à 99) ; décompositions ; chiffre des dizaines, des unités |
   | lettres20 | CP-P3   | nombres écrits en lettres jusqu'à 20                                                      |
   | lettres50 | CP-P5   | … jusqu'à 50 (attendu écrit de fin de CP)                                                 |
   | lettres   | CE1-P1  | … au-delà (60 à 99, puis au rythme des paliers suivants)                                   |
   | n500, n1000 | CE1-P1/2 | trois chiffres, zéros à l'intérieur                                                    |
   | n5000, n10000 | CE2-P1/2 | quatre chiffres, zéros à l'intérieur                                                 |
   | echange   | CE2-P1  | plus de 9 dans un rang : 3 centaines et 14 dizaines (le programme le permet dès le CE1)    |
   | tout      | CE2-P1  | « combien de dizaines en tout ? » (nombre de), à côté du « chiffre des »                   |
   | n999999   | CM1-P3  | 5 et 6 chiffres (4 au plus avant)                                                         |
   | n1e9      | CM2-P3  | 7 à 9 chiffres (6 au plus avant) ; jamais le milliard (6e)                                |
   | pair      | CE1-P3  | nombres pairs et impairs                                                                  |
   | multiple  | CE2-P3  | le mot « multiple », avec les tables ; de 2, de 5, de 10                                   |
   | multiples | CM1-P2  | multiples au-delà des tables, diviseurs jusqu'à 10 (critères de 2, 5 et 10 seulement)      |
   | communs   | CM2-P2  | tous les diviseurs (jusqu'à 30), diviseurs et multiples communs                            |

   ---------- ITEM : { …contrat commun, answer: nombre, data } ----------
   dictee  (pave)  : data { n, lettres }. say = [consigne, { t: le nombre, c: true }] : à dire (et à redire) sans l'afficher ;
                     jamais servie quand aucune voix n'est possible (opts.muet).
   lettres (pave)  : data { n, lettres } → afficher data.lettres. La voix ne lit pas le nombre : c'est à l'enfant de le lire.
   mots    (choix) : data { n, texte } → afficher data.texte (« 4 025 »). La voix ne dit ni le nombre ni les réponses (nommer: false).
   decomp  (pave)  : data { n, forme: 'rangs' | 'somme', texte, parts: [{ n, rang }] } → afficher data.texte
                     (« 3 centaines et 14 dizaines », « 600 + 30 + 5 ») ; valeur d'une part : n × rang.
   rang            : data { n, texte, rang, question: 'chiffre' | 'nombre' } → afficher data.texte.
                     'chiffre' (choix) = le chiffre des dizaines ; 'nombre' (pave) = combien de dizaines en tout.
   cartes  (tuiles): data { n, sens: 'grand' | 'petit', tuiles } → ranger des cartes-chiffres toutes différentes pour écrire le plus
                     grand (le plus petit) nombre possible ; answer = les chiffres dans l'ordre ; jamais de zéro devant.
   multiple        : data { n, texte, preuve? | rang: 1 } → afficher data.texte (« 5 × … », « pair »), puis data.preuve une fois la
                     réponse trouvée (« 135 = 5 × 27 »), ou le bon nombre, son dernier chiffre en couleur (rang). 'choix' (lequel est
                     pair, multiple ou diviseur ?) ou 'pave' (le nombre pair juste après, le diviseur qui manque).
   Clé : 'ma.nombres:<kind>:<nombre>[:<variante>]' ; opts : avoid, kind, notion, locked, muet (voir `moteur`). */

import { A_MAX } from '../../core/levels.js';
import { capFirst, clamp, fmtNum, frList, frTypo } from '../../core/util.js';
import { spell } from '../../core/numbers-fr.js';
import { atLevel } from '../calendar.js';

export const axis = 'ma.nombres';
export const KINDS = Object.freeze(['dictee', 'lettres', 'mots', 'decomp', 'rang', 'cartes', 'multiple']);

const N = (at, fam, src, note) => ({ at, fam: axis + ':' + fam, src, note });
export const NOTIONS = Object.freeze({
  'ma.nombres:n20': N('CP-P1', 'n100', 'livret', 'nombres jusqu’à 20'),
  'ma.nombres:n59': N('CP-P2', 'n100', 'bo', 'nombres jusqu’à 59 « au plus tard en période 2 »'),
  'ma.nombres:n100': N('CP-P3', 'n100', 'bo', 'nombres jusqu’à 100 « au plus tard en période 3 »'),
  'ma.nombres:n500': N('CE1-P1', 'n1000', 'bo', 'centaine « dès le début de la période 1 »'),
  'ma.nombres:n1000': N('CE1-P2', 'n1000', 'bo', 'mille « au plus tard en période 2 »'),
  'ma.nombres:n5000': N('CE2-P1', 'n10000', 'bo', 'nombres supérieurs à mille dès la période 1'),
  'ma.nombres:n10000': N('CE2-P2', 'n10000', 'bo', '10\u202f000 « au plus tard en période 2 »'),
  'ma.nombres:n999999': N('CM1-P3', 'grands', 'bo', 'nombres à 5 et 6 chiffres à partir de la période 3'),
  'ma.nombres:n1e9': N('CM2-P3', 'grands', 'bo', 'millions (6 chiffres au plus en périodes 1 et 2)'),
  'ma.nombres:lettres20': N('CP-P3', 'lettres', 'annee', 'nombres en lettres jusqu’à 20'),
  'ma.nombres:lettres50': N('CP-P5', 'lettres', 'bo', 'nombres en lettres jusqu’à 50 « à la fin du CP »'),
  'ma.nombres:lettres': N('CE1-P1', 'lettres', 'annee', 'nombres en lettres au-delà de 50'),
  'ma.nombres:dizaines': N('CP-P1', 'rangs', 'bo', 'dizaines et unités « dès la période 1 »'),
  'ma.nombres:chiffre': N('CP-P2', 'rangs', 'annee', 'chiffre des dizaines, des unités'),
  'ma.nombres:echange': N('CE2-P1', 'echange', 'caramel', 'plus de 9 dans un rang (au programme dès le CE1)'),
  'ma.nombres:tout': N('CE2-P1', 'echange', 'caramel', 'nombre de dizaines, de centaines en tout'),
  'ma.nombres:pair': N('CE1-P3', 'pairs', 'annee', 'nombres pairs et impairs'),
  'ma.nombres:multiple': N('CE2-P3', 'multiples', 'annee', 'le mot « multiple », avec les tables'),
  'ma.nombres:multiples': N('CM1-P2', 'multiples', 'annee', 'multiples de 2, de 5, de 10 ; diviseurs jusqu’à 10'),
  'ma.nombres:communs': N('CM2-P2', 'multiples', 'annee', 'tous les diviseurs ; diviseurs et multiples communs')
});
export const FAMILIES = Object.freeze({
  'ma.nombres:n100': { child: 'les nombres jusqu’à 100', adult: 'Lire et écrire les nombres jusqu’à 100', icon: '🔢' },
  'ma.nombres:n1000': { child: 'les nombres jusqu’à 1\u202f000', adult: 'Lire et écrire les nombres jusqu’à 1\u202f000', icon: '🔢' },
  'ma.nombres:n10000': { child: 'les nombres jusqu’à 10\u202f000', adult: 'Lire et écrire les nombres jusqu’à 10\u202f000', icon: '🔢' },
  'ma.nombres:grands': { child: 'les grands nombres', adult: 'Lire et écrire les grands nombres', icon: '🔢' },
  'ma.nombres:lettres': { child: 'à lire les nombres écrits en lettres', adult: 'Nombres écrits en lettres', icon: '🔤' },
  'ma.nombres:rangs': { child: 'les dizaines et les unités', adult: 'Dizaines, centaines… : valeur des chiffres', icon: '🧺' },
  'ma.nombres:echange': { child: 'à échanger 10 dizaines contre 1 centaine', adult: 'Plus de 9 dizaines, nombre de dizaines en tout', icon: '🔁' },
  'ma.nombres:pairs': { child: 'les nombres pairs et impairs', adult: 'Nombres pairs et impairs', icon: '👯' },
  'ma.nombres:multiples': { child: 'les multiples et les diviseurs', adult: 'Multiples et diviseurs', icon: '✖️' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ================= MOTEUR COMMUN (ma.nombres, ma.denombrer, ma.repres) ================= */
const ESSAIS = 40;             /* tirages au plus pour éviter les questions déjà servies */
const RECENT = 0.8;            /* notion « récente » : arrivée depuis moins de 8 mois de classe */
const VARIETE = 6;             /* au moins 6 gabarits parmi les récents, même quand une notion arrive seule (repres, A = 5) */
const MEMOIRE = 2.6;           /* au-delà, une notion ancienne ne revient plus en révision */
const REVISION = 0.25;         /* une question sur quatre porte sur une notion plus ancienne */

/* gabarits : [{ kind, notions: ['n100', …], w?, oral? (à écouter : écarté par opts.muet), make({ A, rng }) → question }] ;
   question = { id, ui, prompt, say?, answer, choices?, hint, explain, data }, id = '<sujet>[:<variante>]' (nombre, fraction…).
   Un gabarit arrive avec sa notion la plus tardive : elle fixe item.notion et le plancher de item.A. item.A est plafonné un
   an après cette date : une révision reste comptée à son vrai niveau. opts.kind sans gabarit à ce niveau : le plus facile du
   type. opts.locked : ignoré s'il ne laisse rien. opts.avoid : ni la même clé, ni (tant qu'on a le choix) le même sujet. */
export function moteur(axe, notions, gabarits) {
  const date = id => atLevel(notions[id].at);
  const G = gabarits.map(g => {
    const ids = g.notions.map(n => axe + ':' + n).sort((x, y) => date(y) - date(x));
    return { w: 1, ...g, ids, lo: date(ids[0]) };
  });
  const garde = (liste, ok) => { const r = liste.filter(ok); return r.length ? r : liste; };
  return (A, rng, opts) => {
    const { avoid, kind, notion, locked, muet } = opts || {};
    const servies = new Set(avoid || []), verrou = new Set(locked || []);
    const sujets = new Set([...servies].map(k => String(k).split(':')[2]));
    const a = clamp(Number(A) || 0, 0, A_MAX);
    let ok = garde(garde(garde(muet ? garde(G, g => !g.oral) : G, g => g.kind === kind), g => g.ids[0] === notion), g => !g.ids.some(id => verrou.has(id)));
    const bas = Math.min(...ok.map(g => g.lo));
    ok = ok.filter(g => g.lo <= Math.max(a, bas) + 1e-9);
    const ici = Math.min(Math.max(a, bas), Math.max(...ok.map(g => g.lo)) + 0.5);
    const seuil = Math.min(ici - RECENT, [...ok].sort((x, y) => y.lo - x.lo)[Math.min(VARIETE, ok.length) - 1].lo - 1e-9);
    const recents = ok.filter(g => g.lo > seuil);
    const anciens = ok.filter(g => g.lo <= seuil && ici - g.lo < MEMOIRE);
    let secours = null;
    for (let i = 0; i < ESSAIS; i++) {
      const lot = rng.chance(Math.min(REVISION, anciens.length / 12)) ? anciens : recents;   /* 1 ou 2 anciens : moins souvent */
      const g = rng.weighted(lot, lot.map(x => x.w * 2 ** ((x.lo - ici) / 0.4)));
      const niveau = Math.round(clamp(a, g.lo, g.lo + 1) * 1000) / 1000;
      const q = g.make({ A: niveau, rng });
      const item = {
        axis: axe, kind: g.kind, ui: q.ui, notion: g.ids[0], notions: g.ids.slice(), key: `${axe}:${g.kind}:${q.id}`, A: niveau,
        prompt: frTypo(q.prompt), ...(q.say ? { say: typeof q.say === 'string' ? frTypo(q.say) : q.say } : {}), answer: q.answer,
        ...(q.choices ? { choices: q.choices } : {}), ...(q.nommer === false ? { nommer: false } : {}), hint: frTypo(q.hint), explain: frTypo(q.explain), leitner: false, data: q.data
      };
      const neuve = !servies.has(item.key);
      if (neuve && (i >= ESSAIS / 2 || !sujets.has(q.id.split(':')[0]))) return item;
      if (neuve || !secours) secours = item;
    }
    return secours;
  };
}
/* bonne réponse et mauvaises, mélangées : n choix au plus, de valeurs (val) et d'étiquettes toutes différentes ; fausses est
   dans l'ordre de préférence (les vraies erreurs d'abord) : la première est toujours gardée, puis les suivantes, tant que rien ne
   trahit la bonne réponse à qui choisit sans lire la question :
   · son rang parmi les nombres proposés est tiré au sort (la première erreur reste de son côté), sinon elle est presque toujours au
     milieu ;
   · duo { coupe: c => [haut, bas], colle: (haut, bas) => choix ou null }, pour une réponse en deux morceaux (fraction, heures et
     minutes, euros et centimes) : quand chaque erreur n'a qu'un morceau de faux, la bonne réponse est celle qui ressemble le plus
     aux autres (92 % des fractions de la clôture, 82 % des heures, avant la v2.21). Les erreurs sont donc croisées entre elles */
export function qcm(rng, bonne, fausses, n = 4, val = c => c.value, duo = null) {
  const lot = [], ajoute = f => { if (f && ![bonne, ...lot].some(c => val(c) === val(f) || c.label === f.label)) lot.push(f); };
  fausses.forEach(ajoute);
  if (duo) { const m = lot.slice(0, 5).map(duo.coupe); for (const [haut] of m) for (const [, bas] of m) ajoute(duo.colle(haut, bas)); }
  const ordre = c => [val(c), c.value, c.v].find(Number.isFinite), apres = lot.length && ordre(lot[0]) < ordre(bonne) ? 1 : 0;
  const vise = rng.int(apres, n - 2 + apres);
  let garde = lot.slice(0, n - 1), essais = 0, trouve = false;
  for (const l of combinaisons(lot, n - 1)) {
    if (++essais > 400) break;
    if (duo && ressemble([bonne, ...l].map(duo.coupe)) > 1 / n + 1e-9) continue;
    const ici = l.filter(c => ordre(c) < ordre(bonne)).length === vise;
    if (ici || !trouve) garde = l;
    if (ici) break;
    trouve = true;
  }
  return rng.shuffle([bonne, ...garde]);
}
/* duo des heures et minutes (value en minutes), des minutes et secondes (value en secondes) ; plus de 59 à droite : une écriture impossible
   (1 h 75), dont la value est le texte */
export const duo60 = choix => ({ coupe: c => (typeof c.value === 'number' ? [Math.floor(c.value / 60), c.value % 60] : c.value.match(/\d+/g).map(Number)),
  colle: (g, d) => (d < 60 ? (g || d ? choix(60 * g + d) : null) : g ? choix(choix(60 * g + 59).label.replace(/59(?!.*59)/, d)) : null) });
/* k éléments d'une liste, dans l'ordre de préférence ; le premier y est toujours */
function* combinaisons(l, k, i = 1, pris = l.slice(0, 1)) {
  if (pris.length === Math.min(k, l.length)) yield pris;
  else for (; i < l.length; i++) yield* combinaisons(l, k, i + 1, [...pris, l[i]]);
}
/* chance de trouver la première réponse en prenant celle qui a le plus de morceaux en commun avec les autres */
function ressemble(m) {
  const points = m.map(a => m.reduce((s, b) => s + (a[0] === b[0]) + (a[1] === b[1]), 0)), max = Math.max(...points);
  return points[0] === max ? 1 / points.filter(p => p === max).length : 0;
}

/* ================= MOTS ET RANGS ================= */
const NB = '\u00A0';
/* « 1 dizaine », « 0 unité », « 3 centaines » */
export const nb = (n, sg, pl = sg + 's') => fmtNum(n) + NB + (n > 1 ? pl : sg);
export const RANG = new Map([
  [1, ['unité', 'unités']], [10, ['dizaine', 'dizaines']], [100, ['centaine', 'centaines']], [1e3, ['millier', 'milliers']],
  [1e4, ['dizaine de milliers', 'dizaines de milliers']], [1e5, ['centaine de milliers', 'centaines de milliers']],
  [1e6, ['million', 'millions']], [1e7, ['dizaine de millions', 'dizaines de millions']],
  [1e8, ['centaine de millions', 'centaines de millions']]
]);
/* 305 → [{ n: 3, rang: 100 }, { n: 0, rang: 10 }, { n: 5, rang: 1 }] */
export const chiffres = n => [...String(n)].map((c, i, t) => ({ n: Number(c), rang: 10 ** (t.length - 1 - i) }));
/* 34 005 → 34 milliers et 5 unités (tranches non nulles) */
const tranches = n => [[1e6, Math.floor(n / 1e6)], [1e3, Math.floor(n / 1e3) % 1000], [1, n % 1000]]
  .filter(t => t[1]).map(([rang, k]) => ({ n: k, rang }));
/* « 3 centaines, 0 dizaine et 5 unités » */
export const dire = parts => frList(parts.map(p => nb(p.n, ...RANG.get(p.rang))));

/* ================= TIRAGE DES NOMBRES : les vraies difficultés d'abord ================= */
/* fin de nombre, de 1 à 99 : une unité seule, une dizaine ronde, 71 à 99, ou ordinaire */
const petite = rng => rng.pick([rng.int(1, 9), 10 * rng.int(1, 9), rng.pick([70, 80, 90]) + rng.int(1, 9), rng.int(11, 69)]);
/* trois chiffres, centaines de c1 à c2 */
const trois = (rng, c1 = 1, c2 = 9) => 100 * rng.int(c1, c2) + (rng.chance(0.1) ? 0 : petite(rng));
/* ce qui suit « mille » : sans centaine une fois sur deux (4 025, 30 007) */
const suite = rng => (rng.chance(0.5) ? petite(rng) : trois(rng));
export const PALIERS = {
  n20: { max: 20, tete: [1, 1], tire: (rng, A) => (rng.chance(A < 0.1 ? 0.6 : 0.3) ? rng.int(0, 10) : rng.int(11, 20)) },
  n59: { max: 59, tete: [1, 5], tire: rng => (rng.chance(0.25) ? rng.int(11, 19) : rng.int(20, 59)) },
  n100: { max: 100, tete: [2, 9], tire: rng => (rng.chance(0.04) ? 100 : rng.chance(0.2) ? rng.int(21, 59)
    : rng.pick([60, 70, 70, 80, 90, 90]) + rng.int(0, 9)) },
  n500: { max: 500, tete: [1, 4], tire: rng => trois(rng, 1, 4) },
  n1000: { max: 1000, tete: [1, 9], tire: rng => (rng.chance(0.03) ? 1000 : trois(rng)) },
  n5000: { max: 5000, tete: [1, 4], tire: rng => 1000 * rng.int(1, 4) + suite(rng) },
  n10000: { max: 10000, tete: [1, 9], tire: rng => (rng.chance(0.03) ? 10000 : 1000 * rng.int(1, 9) + (rng.chance(0.05) ? 0 : suite(rng))) },
  n999999: { max: 999999, tete: [1, 9], tire: rng => 1000 * (rng.chance(0.5) ? rng.int(10, 99) : trois(rng)) + (rng.chance(0.1) ? 0 : suite(rng)) },
  /* deux tranches à retenir, trois seulement derrière un petit nombre de millions (mémoire : guide Repères 2026) */
  n1e9: { max: 999999999, tete: [1, 9], tire: rng => {
    const m = rng.pick([rng.int(1, 9), rng.int(10, 99), trois(rng)]), x = rng.next();
    return 1e6 * m + (x < 0.06 ? 0 : x < 0.5 ? 1000 * suite(rng) : x < 0.8 || m > 9 ? suite(rng) : 1000 * suite(rng) + suite(rng));
  } }
};

/* nombres que l'on confond avec n (tous ≤ max), les vraies erreurs d'abord : soixante-deux et soixante-douze, quatorze et
   quarante, chiffres retournés, zéro oublié ou déplacé, tranche décalée ; puis des voisins */
export function confusions(n, max) {
  const s = String(n), r = n % 100, out = [];
  const plus = v => { if (Number.isInteger(v) && v > 0 && v <= max && v !== n && !out.includes(v)) out.push(v); };
  if (r >= 60) { plus(n + (r % 20 < 10 ? 10 : -10)); plus(n + (r < 80 ? 20 : -20)); }
  if (r > 10 && r < 17) { plus(n - 10); plus(n - r + (r - 10) * 10); }
  if (n > 100 && r < 10) plus(n - r + r * 10);
  for (let i = 1; i < s.length; i++) if (s[i] === '0') plus(Number(s.slice(0, i) + s.slice(i + 1)));
  if (r > 9) plus(n - r + (r % 10) * 10 + Math.floor(r / 10));
  for (let i = s.length - 3; i >= 0; i--) if (s[i + 1] !== '0' || i > 0) plus(Number(s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2)));
  if (n >= 100) plus(Number(s[0] + '0' + s.slice(1)));
  if (n >= 1000) { const k = Math.floor(n / 1000); plus(k * 10000 + n % 1000); if (k % 10 === 0) plus(k * 100 + n % 1000); }
  for (const d of [10, 1, 100, 2, 20, 3]) { plus(n + d); plus(n - d); }
  return out;
}

/* ================= INDICES ET EXPLICATIONS ================= */
/* de 70 à 99 : « Soixante-douze, c’est soixante et encore douze. » */
function morceaux(r) {
  if (r === 80) return 'Quatre-vingts, c’est quatre fois vingt.';
  return `${capFirst(spell(r))}, c’est ${r < 80 ? 'soixante' : 'quatre-vingts'} et encore ${spell(r % 20)}.`;
}
/* du nom (entendu ou lu) vers les chiffres */
function pisteChiffres(n) {
  const r = n % 100, s = n % 1000;
  if (n === 0) return 'C’est le nombre qui veut dire : rien du tout.';
  if (n === 1) return 'C’est le premier nombre quand on compte.';
  if (n < 10) return `Compte les touches, une par une, jusqu’à ${spell(n)}.`;
  if (n === 10) return 'Dix, c’est une dizaine toute seule : il faut deux chiffres.';
  if (n <= 16) return `${capFirst(spell(n))} vient juste après ${spell(n - 1)}.`;
  if (n < 20) return `${capFirst(spell(n))}, c’est dix et encore ${spell(n - 10)}.`;
  if (n < 70) return `Trouve d’abord les dizaines : ${spell(n - n % 10)}, c’est ${nb(Math.floor(n / 10), 'dizaine')}.`;
  if (n < 100) return morceaux(n);
  if (n === 100) return 'Cent, c’est 10 dizaines.';
  if (n < 1000) {
    if (r === 0) return 'Il n’y a que des centaines. Des zéros gardent les places vides.';
    if (r < 10) return 'Il n’y a pas de dizaine : garde sa place avec un zéro.';
    if (r >= 70) return 'Écris les centaines, puis la fin. ' + morceaux(r);
    if (r % 10 === 0) return 'Il n’y a pas d’unité toute seule : garde sa place avec un zéro.';
    return 'Écris les centaines, les dizaines, puis les unités.';
  }
  if (n >= 1e6) {
    const vides = String(n).slice(-6).split('0').length - 1;
    return `Après les millions, il faut deux groupes de trois chiffres.${vides > 1 ? ' Des zéros gardent les places vides.' : vides ? ' Un zéro garde la place vide.' : ''}`;
  }
  if (s === 0) return 'Il n’y a rien après mille : il faut quand même trois zéros.';
  if (s < 100) return `Après mille, il faut toujours trois chiffres : ${s < 10 ? 'des zéros gardent les places vides' : 'un zéro garde la place des centaines'}.`;
  if (r === 0) return `Écris les milliers, puis ${spell(s)} : ce nombre a déjà ses trois chiffres.`;
  if (r < 10 || s % 10 === 0) return 'Après mille, il faut toujours trois chiffres : un zéro garde la place vide.';
  if (r >= 70) return 'Écris les milliers, puis trois chiffres. ' + morceaux(r);
  return 'Écris les milliers, puis trois chiffres : l’espace se met tout seul.';
}
/* « C’est 72 : 60 plus 12, c’est 7 dizaines et 2 unités. » */
function pourquoiChiffres(n) {
  const f = fmtNum(n), t = f.split('\u202f');
  if (n < 10) return `C’est ${f}. Ce nombre s’écrit avec un seul chiffre.`;
  if (n >= 1e6) return `C’est ${f} : ${nb(Number(t[0]), 'million')}, puis ${t[1]}, puis ${t[2]}. Après les millions, chaque groupe a trois chiffres.`;
  if (n >= 1000) return `C’est ${f} : ${t[0]} pour les milliers, puis ${t[1]}. Après mille, il faut toujours trois chiffres.`;
  const base = n < 80 ? 60 : 80;
  return `C’est ${f} : ${n >= 70 && n < 100 && n !== 80 ? `${base} plus ${n - base}, c’est ` : ''}${dire(chiffres(n))}.`;
}
/* des chiffres vers le nom */
const dixDe = n => nb(10, n > 100 ? 'centaine' : 'dizaine');
function pisteMots(n) {
  const r = n % 100;
  if (n <= 20) return 'Compte dans ta tête jusqu’à ce nombre.';
  if (n === 100 || n === 1000) return `Un 1 et ${n > 100 ? 'trois' : 'deux'} zéros : c’est ${dixDe(n)}. Quel mot veut dire ${dixDe(n)} ?`;
  if (n < 1e6 && n % 1000 === 0) return 'Lis ce qui est avant l’espace, puis dis mille. Les trois zéros ne se disent pas.';
  if (n >= 1e4 && String(n).slice(1).includes('0')) return n < 1e6 ? 'Lis le nombre avant l’espace, puis dis mille. Lis ensuite la fin : un zéro ne se dit pas.'
    : 'Lis les millions, puis les milliers, puis la fin. Un groupe de trois zéros ne se dit pas.';
  if (n > 100 && String(n).slice(1).includes('0') && n % 1000) return 'Un zéro ne se dit pas : il garde une place. Lis les rangs un par un.';
  if (r >= 70 && r < 80) return 'De 70 à 79, on dit soixante, puis on continue : dix, onze, douze…';
  if (r >= 90) return 'De 90 à 99, on dit quatre-vingts, puis on continue : dix, onze, douze…';
  if (n === 80) return 'Pense à quatre fois vingt.';
  if (r >= 80) return 'De 80 à 89, on dit quatre-vingts, puis on ajoute les unités.';
  if (n < 100) return n % 10 ? `Lis d’abord les dizaines : ${nb(Math.floor(n / 10), 'dizaine')}, c’est ${spell(n - n % 10)}.`
    : 'Compte de dix en dix jusqu’à ce nombre.';
  if (n < 1000) return 'Lis les centaines, les dizaines, puis les unités.';
  if (n < 1e6) return `${n < 2000 ? 'Avant l’espace, il y a 1 : dis mille, sans dire un' : 'Lis ce qui est avant l’espace, puis dis mille'}. Lis ensuite la fin.`;
  return 'Avant le premier espace, ce sont les millions. Avant le deuxième, ce sont les milliers.';
}
function pourquoiMots(n) {
  const base = n < 80 ? 60 : 80;
  return `${fmtNum(n)} s’écrit ${spell(n)} : ${n === 100 || n === 1000 ? `c’est ${dixDe(n)}` : n > 60 && n < 100 && n !== 80 ? `${base} plus ${n - base}`
    : dire(n < 1000 ? chiffres(n).filter(c => c.n) : tranches(n))}.`;
}

/* ================= QUESTIONS ================= */
const dictee = palier => ({ A, rng }) => {
  const n = PALIERS[palier].tire(rng, A);
  const prompt = 'Écoute, puis écris le nombre.';
  return { id: String(n), ui: 'pave', prompt, say: [prompt, { t: fmtNum(n) + '.', c: true }], answer: n,
    hint: pisteChiffres(n), explain: pourquoiChiffres(n), data: { n, lettres: spell(n) } };
};
const lettres = tire => ({ rng }) => {
  const n = tire(rng);
  return { id: String(n), ui: 'pave', prompt: 'Écris ce nombre en chiffres.', answer: n,
    hint: pisteChiffres(n), explain: pourquoiChiffres(n), data: { n, lettres: spell(n) } };
};
const LONGUEUR = 62;                 /* un nom de nombre tient sur deux lignes de bouton */
const mots = (tire, max) => ({ rng }) => {
  let n, faux;
  do {
    n = tire(rng);
    faux = confusions(n, max).filter(v => spell(v).length <= LONGUEUR);
  } while (spell(n).length > LONGUEUR || faux.length < 3);
  const choix = v => ({ label: spell(v), value: v }), k = [10, 100, 1000, 1e6].filter(k => k < n).pop() || 10;      /* « quarante | deux », « cinq-cent-six mille | trois » */
  return { id: String(n), ui: 'choix', prompt: 'Comment s’écrit ce nombre en lettres ?', answer: n,
    choices: qcm(rng, choix(n), rng.shuffle(faux.slice(0, 5)).map(choix), 4, c => c.value, { coupe: c => [Math.floor(c.value / k), c.value % k],
      colle: (g, d) => { const v = g * k + d; return v && v <= max && spell(v).length <= LONGUEUR ? choix(v) : null; } }), nommer: false,
    hint: pisteMots(n), explain: pourquoiMots(n), data: { n, texte: fmtNum(n) } };
};

/* assemble une décomposition : parts dans l'ordre d'affichage ; 'rangs' (3 centaines et 5 unités) ou 'somme' (300 + 5) */
function question(parts, forme, hint, explain) {
  const n = parts.reduce((s, p) => s + p.n * p.rang, 0), valeurs = parts.map(p => fmtNum(p.n * p.rang));
  const texte = forme === 'somme' ? valeurs.join(' + ') : dire(parts);
  return { id: `${n}:${forme[0]}-${parts.map(p => p.n + 'x' + p.rang).join('-')}`, ui: 'pave', prompt: 'Quel nombre cela fait-il ?',
    say: `${forme === 'somme' ? valeurs.join(' plus ') : texte} : quel nombre cela fait-il ?`, answer: n, hint, explain,
    data: { n, forme, texte, parts } };
}
const range = parts => parts.every((p, i) => !i || p.rang < parts[i - 1].rang);
/* 1 à 9 dans chaque rang cité, un rang parfois absent, l'ordre parfois changé */
const decomp = palier => ({ A, rng }) => {
  const { max, tete } = PALIERS[palier];
  let parts;
  if (max >= 999999 && rng.chance(0.4)) {                 /* par groupes : 34 milliers et 605 unités, 3 millions et 425 milliers */
    parts = [{ n: rng.int(10, 999), rang: 1000 }, { n: suite(rng), rang: 1 }];
    if (max > 1e6) { parts.unshift({ n: rng.int(1, 99), rang: 1e6 }); parts.splice(rng.int(1, 2), 1); }
  } else {
    const haut = max <= 100 ? 10 : max <= 1000 ? 100 : max <= 10000 ? 1000 : rng.pick(max < 1e6 ? [1e4, 1e5] : [1e6, 1e7, 1e8]);
    const sous = [...RANG.keys()].filter(r => r < haut);
    const cites = haut === 10 ? (rng.chance(0.12) ? 0 : 1) : Math.min(sous.length, rng.pick(haut === 100 ? [1, 2, 2] : [1, 2, 2, 3, 3]));
    parts = [haut, ...rng.sample(sous, cites)].sort((x, y) => y - x)
      .map((rang, i) => ({ n: i ? rng.int(1, 9) : rng.int(...tete), rang }));
  }
  const n = parts.reduce((s, p) => s + p.n * p.rang, 0);
  const forme = parts.length > 1 && parts.every(p => p.n < 10) && rng.chance(0.35) ? 'somme' : 'rangs';
  if (rng.chance(A < 0.2 ? 0.3 : 0.5)) parts = rng.shuffle(parts);
  const vides = chiffres(n).filter(c => !c.n), groupes = parts.some(p => p.n > 9), petit = parts.reduce((a, b) => (b.rang < a.rang ? b : a));
  const hint = groupes ? (n < 1e6 ? 'Après les milliers, il faut toujours trois chiffres.' : 'Après les millions, il faut deux groupes de trois chiffres.')
    : forme === 'somme' ? (parts.length > 2 ? 'N’écris pas les nombres à la suite : commence par le plus grand et mets chaque chiffre à sa place.'
      : `N’écris pas ${parts.map(p => fmtNum(p.n * p.rang)).join(', puis ')} à la suite : ${petit.n} est le chiffre des ${RANG.get(petit.rang)[1]}.`)
      : max <= 100 ? (range(parts) ? 'Écris' : 'Attention à l’ordre : écris') + ' d’abord les dizaines, puis les unités.'
        : vides.length ? (range(parts) ? '' : 'Remets les rangs dans l’ordre. ') + (vides.length > 1 ? 'Il manque des rangs : des zéros gardent leur place.'
          : `Il manque les ${RANG.get(vides[0].rang)[1]} : un zéro garde leur place.`)
          : range(parts) ? 'Commence par la gauche. Écris chaque chiffre à sa place.'
            : 'Remets les rangs dans l’ordre. Commence par le plus grand.';
  return question(parts, forme, hint, n < 10000 ? `C’est ${fmtNum(n)} : ${dire(chiffres(n))}.` : pourquoiChiffres(n));
};
/* plus de 9 dans un rang : 3 centaines et 14 dizaines ; 5 dizaines et 19 unités */
const echange = palier => ({ rng }) => {
  const { max } = PALIERS[palier];
  const rang = rng.pick(max <= 10000 ? [1, 10, 10, 100] : max < 1e6 ? [10, 100, 1000] : [1000, 1e4, 1e5]);
  const c = rng.chance(0.12) ? 10 * rng.int(1, 3) : rng.int(1, 3) * 10 + rng.int(1, 9);
  let parts = [{ n: rng.int(1, max === 5000 && rang === 100 ? 1 : 6), rang: rang * 10 }, { n: c, rang }];
  if (rang > 1 && rng.chance(0.4)) parts.push({ n: rng.int(1, 9), rang: rng.pick([...RANG.keys()].filter(r => r < rang)) });
  const reste = parts.filter(p => p.n !== c).map(p => fmtNum(p.n * p.rang)), n = parts.reduce((s, p) => s + p.n * p.rang, 0);
  const q = [{ n: Math.floor(c / 10), rang: rang * 10 }, { n: c % 10, rang }].filter(p => p.n);
  if (rng.chance(0.6)) parts = rng.shuffle(parts);
  return question(parts, 'rangs', `${nb(c, ...RANG.get(rang))}, c’est ${dire(q)}.`,
    rang === 1 ? `C’est ${fmtNum(n)} : ${reste[0]} plus ${c}.` : `C’est ${fmtNum(n)}. ${nb(c, ...RANG.get(rang))} font ${fmtNum(c * rang)}, puis on ajoute ${frList(reste)}.`);
};

/* le chiffre des dizaines : chiffres tous différents, une seule bonne réponse */
const chiffreDes = palier => ({ rng }) => {
  const { max, tete } = PALIERS[palier];
  const long = max <= 100 ? 2 : max <= 1000 ? 3 : max <= 10000 ? 4 : max < 1e6 ? rng.int(5, 6) : rng.int(7, 9);
  const t = rng.int(...tete), autres = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => d !== t && (d || long > 2)), long - 1);
  const n = Number([t, ...autres].join('')), ch = chiffres(n);
  const { n: bon, rang } = ch[long < 5 ? rng.int(0, long - 1) : rng.int(0, long - 4)];
  const i = ch.findIndex(c => c.rang === rang);
  /* confusions : le nombre de dizaines (63), la valeur du chiffre (30), le chiffre d'à côté */
  const faux = [...(long < 4 ? [rang === 10 ** (long - 1) ? bon * rang : Math.floor(n / rang), long < 3 && ch[0].n * 10] : []),
    ...ch.filter(c => c.rang !== rang).sort((x, y) => Math.abs(ch.indexOf(x) - i) - Math.abs(ch.indexOf(y) - i)).map(c => c.n)];
  if (long < 3) faux.push(n);
  const [, pl] = RANG.get(rang), choix = v => ({ label: fmtNum(v), value: v }), bloc = rang < 1e6 ? 1e3 : 1e6;      /* 83 624 : 83, c'est 8 dizaines de milliers et 3 milliers */
  return { id: `${n}:c${rang}`, ui: 'choix', prompt: `Quel est le chiffre des ${pl} ?`, say: `Dans ${fmtNum(n)}, quel est le chiffre des ${pl} ?`,
    answer: bon, choices: qcm(rng, choix(bon), faux.filter(v => v !== false).map(choix)),
    hint: rang === 1 ? 'Les unités sont tout à droite du nombre.' : rang === 10 ? 'Pars de la droite : d’abord les unités, puis les dizaines.'
      : long < 5 ? `Pars de la droite : les unités, les dizaines, ${rang === 100 ? 'puis les centaines' : 'les centaines, puis les milliers'}.`
        : long < 7 ? 'L’espace t’aide : juste à gauche, il y a les milliers, puis les dizaines de milliers.'
          : 'Les espaces t’aident : les millions, les milliers, puis la fin. Dans chaque groupe, les unités sont à droite.',
    explain: `C’est ${bon}. Dans ${fmtNum(n)}, ${n < 10000 ? `il y a ${dire(ch)}`
      : `le groupe des ${RANG.get(bloc)[1]} est ${fmtNum(n).split('\u202f').at(bloc < 1e6 ? -2 : 0)} : ${dire(ch.filter(c => c.rang >= bloc && c.rang < bloc * 1000))}`}.`,
    data: { n, texte: fmtNum(n), rang, question: 'chiffre' } };
};
/* combien de dizaines en tout : 4 735 → 473 */
const nombreDe = palier => ({ rng }) => {
  const { max } = PALIERS[palier];
  const rang = rng.pick(max <= 10000 ? [10, 100, 100] : max < 1e6 ? [10, 100, 1000] : [1000, 1e5]);
  let n;
  do { n = PALIERS[palier].tire(rng); } while (n < rang * 11 || n === max);
  const bon = Math.floor(n / rang), pl = RANG.get(rang)[1];
  let gros = rang * 10;                                         /* un rang que ce nombre possède : 600 600 n'a pas de dizaine de milliers */
  while (Math.floor(n / gros) % 10 === 0) gros *= 10;
  if (gros / rang === bon) gros = rang * 10;                    /* 1 008 : « 1 millier contient 100 dizaines » donnerait la réponse */
  /* 4 710 : « 4 milliers, c'est 40 centaines. Il y en a encore 7 : cela fait 47 centaines en tout. » ; un grand nombre se lit par groupes :
     304 456, « 304 milliers, c'est 3 040 centaines » */
  const hauts = (n >= 1e4 && (rang < 1e3 || n >= 1e6) ? tranches(n) : chiffres(n)).filter(p => p.n && p.rang > rang);
  const encore = hauts.reduce((r, p) => r - p.n * p.rang / rang, bon), tout = `cela fait ${dire([{ n: bon, rang }])} en tout.`;
  return { id: `${n}:t${rang}`, ui: 'pave', prompt: `Combien de ${pl} y a-t-il en tout ?`, say: `Dans ${fmtNum(n)}, combien de ${pl} y a-t-il en tout ?`,
    answer: bon, hint: `Un seul chiffre ne suffit pas : 1 ${RANG.get(gros)[0]} contient déjà ${fmtNum(gros / rang)} ${pl}.`,
    explain: [...hauts.map(p => `${dire([p])}, c’est ${dire([{ n: p.n * p.rang / rang, rang }])}.`),
      encore ? `Il y en a encore ${fmtNum(encore)} : ${tout}` : hauts[1] ? capFirst(tout) : ''].join(' ').trim(),
    data: { n, texte: fmtNum(n), rang, question: 'nombre' } };
};

/* le plus grand, le plus petit nombre avec ces chiffres : ce qui compte, c'est la place ; de 3 à 7 cartes selon la taille des nombres */
const CARTES = { n1000: [3, 3], n10000: [4, 4], n999999: [5, 6], n1e9: [7, 7] };
const cartes = (de, a) => ({ rng }) => {
  const grand = rng.chance(0.5), ch = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], rng.int(de, a)).sort((x, y) => (grand ? y - x : x - y));
  const zero = !ch[0];
  if (zero) ch.splice(0, 2, ch[1], 0);
  const n = Number(ch.join('')), sens = grand ? 'grand' : 'petit', prompt = `Avec tous ces chiffres, écris le plus ${sens} nombre.`;
  let tuiles;
  do { tuiles = rng.shuffle(ch.map(String)); } while (tuiles.join('') === String(n));
  return { id: `${n}:${sens}`, ui: 'tuiles', prompt, answer: ch.map(String), data: { n, sens, tuiles },
    hint: zero ? 'Un nombre ne commence pas par un zéro. Mets d’abord le plus petit des autres chiffres.' : `C’est à gauche qu’un chiffre vaut le plus : mets-y le plus ${sens}.`,
    explain: `C’est ${fmtNum(n)} : ${zero ? 'le zéro ne peut pas être devant, alors il vient juste après.' : `les chiffres vont du plus ${grand ? 'grand au plus petit' : 'petit au plus grand'}.`}` };
};

/* ---------- pairs, multiples, diviseurs ---------- */
/* quatre nombres, un seul convient ; tire propose les autres */
function unSeul(rng, bon, convient, tire, reste) {
  const faux = [], choix = v => ({ label: fmtNum(v), value: v });
  for (let i = 0; i < 300 && faux.length < 6; i++) { const v = tire(); if (v > 1 && v !== bon && !convient(v) && !faux.includes(v)) faux.push(v); }
  return { ui: 'choix', answer: bon, choices: qcm(rng, choix(bon), faux.map(choix)), ...reste };
}
const GENRE = ['pair', 'impair'], FIN = ['0, 2, 4, 6 ou 8', '1, 3, 5, 7 ou 9'];
const pair = ({ rng }) => {
  const p = rng.int(0, 1), genre = GENRE[p], tire = () => (rng.chance(0.5) ? rng.int(11, 99) : rng.int(101, 999));
  let n;
  do { n = tire(); } while (n % 2 !== p);
  return { id: `${n}:${genre}`, ...unSeul(rng, n, v => v % 2 === p, tire, { prompt: `Quel nombre est ${genre} ?`,
    hint: `Regarde le dernier chiffre : un nombre ${genre} se termine par ${FIN[p]}.`,
    explain: `C’est ${n}. Il se termine par ${n % 10} : ${p ? 'partagé en deux, il en reste 1' : 'on peut le partager en deux parts égales'}.`, data: { n, texte: genre, rang: 1 } }) };
};
/* le nombre pair (ou impair) juste après 770 */
const pairSuivant = ({ rng }) => {
  const p = rng.int(0, 1), genre = GENRE[p], n = rng.chance(0.5) ? rng.int(11, 97) : rng.int(101, 995), deja = n % 2 === p, bon = n + (deja ? 2 : 1);
  return { id: `${n}:apres-${genre}`, ui: 'pave', prompt: `Quel nombre ${genre} vient juste après ${n} ?`, answer: bon,
    hint: `Les nombres ${genre}s vont de deux en deux. Ils se terminent par ${FIN[p]}.`,
    explain: `C’est ${bon}. ${n} est ${GENRE[n % 2]} : ${deja ? 'on avance de deux' : `le nombre juste après est ${genre}`}.`, data: { n, texte: fmtNum(n) } };
};
const estMultiple = k => v => v % k === 0;
const leMultiple = (rng, k, n, tire, hint, explain) => ({ id: `${n}:multiple-${k}`, ...unSeul(rng, n, estMultiple(k), tire, { prompt: `Quel nombre est un multiple de ${k} ?`,
  hint, explain, data: { n, texte: `${k} × …`, preuve: `${fmtNum(n)} = ${k} × ${fmtNum(n / k)}` } }) });
const REGLE = { 2: 'Les multiples de 2 sont les nombres pairs. Regarde le dernier chiffre.', 5: 'Les multiples de 5 se terminent par 0 ou par 5.', 10: 'Les multiples de 10 se terminent par 0.' };
const multipleRegle = (de, a) => ({ rng }) => {
  const k = rng.pick([2, 5, 10]), n = k * rng.int(Math.ceil(de / k), Math.floor(a / k));
  const tire = () => { const v = rng.int(de, a); return rng.chance(0.5) ? v : k === 10 ? v - v % 10 + 5 : v - v % 100 + 10 * k + rng.int(1, 9); };      /* 354 n'est pas un multiple de 5, 3 005 n'en est pas un de 10 */
  return leMultiple(rng, k, n, tire, REGLE[k], `C’est ${fmtNum(n)}. Il se termine par ${n % 10} : c’est ${k} fois ${fmtNum(n / k)}.`);
};
const voisins = (rng, k, n) => () => rng.pick([n + rng.pick([-2, -1, 1, 2]), 10 * rng.int(1, 9) + k % 10, (k + rng.pick([-1, 1])) * Math.round(n / k)]);
const multipleTable = ({ rng }) => {
  const k = rng.pick([3, 4, 6, 7, 8, 9, 25]), m = rng.int(4, k > 10 ? 8 : 10), n = k * m;
  return leMultiple(rng, k, n, voisins(rng, k, n), `Compte de ${k} en ${k} : ${k}, ${2 * k}, ${3 * k}…`, `C’est ${n} : ${m} fois ${k} font ${n}.`);
};
const multipleGrand = ({ rng }) => {
  const k = rng.pick([3, 4, 6, 7, 8, 9]), m = rng.int(12, 19), n = k * m;
  return leMultiple(rng, k, n, voisins(rng, k, n), `10 fois ${k}, c’est ${10 * k}. Ce qu’il y a en plus doit être dans la table de ${k}.`,
    `C’est ${n} : 10 fois ${k}, c’est ${10 * k}, et ${m - 10} fois ${k}, c’est ${n - 10 * k}.`);
};
const diviseurs = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);
/* jusqu'à 10 au CM1 ; au-delà au CM2 (18 est un diviseur de 72) */
const diviseur = grand => ({ rng }) => {
  let n, d;
  do { n = rng.int(grand ? 24 : 18, 100); d = rng.pick(diviseurs(n)); } while (d < (grand ? 11 : 2) || d > (grand ? 50 : 10) || d === n);
  return { id: `${n}:diviseur-${d}`, ...unSeul(rng, d, v => n % v === 0, () => (grand ? Math.max(d + rng.int(-5, 5), 11) : rng.int(2, 10)), { prompt: `Quel nombre est un diviseur de ${n} ?`,
    hint: `Cherche une multiplication qui donne ${n} : ses deux nombres sont des diviseurs.`, explain: `C’est ${d} : ${d} fois ${n / d} font ${n}.`,
    data: { n, texte: `${n} = … × …`, preuve: `${n} = ${d} × ${n / d}` } }) };
};
/* tous les diviseurs de 28 : 1, 2, 4, 7, …, 28 */
const diviseurManque = ({ rng }) => {
  const n = rng.pick([12, 16, 18, 20, 24, 27, 28, 30, 8, 10, 14, 15, 21, 22, 26]), tous = diviseurs(n), d = rng.pick(tous.slice(1, -1).filter(x => x * x !== n));
  return { id: `${n}:manque-${d}`, ui: 'pave', prompt: `Quel diviseur de ${n} manque ?`, answer: d, hint: `Les diviseurs vont par deux : ${n / d} fois combien font ${n} ?`,
    explain: `C’est ${d} : ${n / d} fois ${d} font ${n}. Les diviseurs de ${n} sont ${frList(tous)}.`, data: { n, texte: tous.map(x => (x === d ? '…' : x)).join(', ') } };
};
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
const multipleCommun = ({ rng }) => {
  const [a, b] = rng.pick([[2, 7], [2, 9], [3, 4], [3, 5], [3, 7], [3, 8], [4, 5], [4, 6], [4, 10], [5, 6], [6, 8], [6, 9], [6, 10], [8, 12], [9, 12], [10, 12]]), m = a * b / pgcd(a, b), n = m * (m < 31 ? rng.int(1, 2) : 1);
  return { id: `${n}:commun-${a}-${b}`, ...unSeul(rng, n, estMultiple(m), () => rng.pick([a * rng.int(2, 10), b * rng.int(2, 9), a + b]), { prompt: `Quel nombre est un multiple de ${a} et de ${b} ?`,
    hint: `Compte de ${b} en ${b}. Quel nombre est aussi dans la table de ${a} ?`, explain: `C’est ${n} : ${n / a} fois ${a}, et aussi ${n / b} fois ${b}.`,
    data: { n, texte: `${a} × … = ${b} × …`, preuve: `${n} = ${a} × ${n / a} = ${b} × ${n / b}` } }) };
};
const diviseurCommun = ({ rng }) => {
  let m, n, g;
  do { [m, n] = [rng.int(8, 29), rng.int(9, 30)]; g = pgcd(m, n); } while (m >= n || g < 2 || g === m);
  const d = rng.pick(diviseurs(g).slice(1)), seuls = [...diviseurs(m), ...diviseurs(n)];
  return { id: `${n}:commun-${m}-${d}`, ...unSeul(rng, d, v => g % v === 0, () => (rng.chance(0.8) ? rng.pick(seuls) : rng.int(2, 12)), { prompt: `Quel nombre est un diviseur de ${m} et de ${n} ?`,
    hint: `Cherche les diviseurs de ${m}. Lequel est aussi un diviseur de ${n} ?`, explain: `C’est ${d} : ${m / d} fois ${d} font ${m}, et ${n / d} fois ${d} font ${n}.`,
    data: { n, texte: `${m} et ${n}`, preuve: `${m} = ${d} × ${m / d} et ${n} = ${d} × ${n / d}` } }) };
};

const GABARITS = Object.keys(PALIERS).flatMap(p => {
  const { max } = PALIERS[p];
  return [
    { kind: 'dictee', notions: [p], w: 3, oral: true, make: dictee(p) },
    { kind: 'decomp', notions: ['dizaines', p], w: 2, make: decomp(p) },
    ...(max > 20 ? [{ kind: 'rang', notions: ['chiffre', p], make: chiffreDes(p) }] : []),
    ...(max > 100 ? [
      { kind: 'lettres', notions: ['lettres', p], w: 1.5, make: lettres(PALIERS[p].tire) },
      { kind: 'mots', notions: ['lettres', p], w: 1.5, make: mots(PALIERS[p].tire, max) }] : []),
    ...(max > 1000 ? [
      { kind: 'decomp', notions: ['echange', p], make: echange(p) },
      { kind: 'rang', notions: ['tout', p], w: 1.2, make: nombreDe(p) }] : []),
    ...(CARTES[p] ? [{ kind: 'cartes', notions: ['chiffre', p], w: 1.5, make: cartes(...CARTES[p]) }] : [])
  ];
}).concat([['lettres20', 1, 20, 20], ['lettres50', 11, 50, 59], ['lettres', 60, 100, 100]].flatMap(([id, de, a, max]) => {
  const tire = rng => rng.int(de, a);
  return [{ kind: 'lettres', notions: [id], w: 1.5, make: lettres(tire) }, { kind: 'mots', notions: [id], w: 1.5, make: mots(tire, max) }];
}), [['pair', pair], ['pair', pairSuivant], ['multiple', multipleTable], ['multiple', multipleRegle(20, 500)], ['multiples', multipleRegle(100, 9999)], ['multiples', multipleGrand], ['multiples', diviseur(false)],
  ['communs', diviseur(true)], ['communs', diviseurManque], ['communs', multipleCommun], ['communs', diviseurCommun]].map(([id, make]) => ({ kind: 'multiple', notions: [id, 'n1000'], w: { multiples: 0.5, communs: 0.35 }[id] || 1, make })));      /* sinon la moitié du jeu à leur arrivée */

export const gen = moteur(axis, NOTIONS, GABARITS);
