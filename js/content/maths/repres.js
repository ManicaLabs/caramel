/* ============ COMPARER, FRACTIONS, DÉCIMAUX — axe 'ma.repres' · jeu « Les Formes du nombre » (CDC v2 §6) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe pour (A, graine), pour tout A ∈ [0 ; 5,6] ; le tirage est
   celui de nombres.js (`moteur`). Un même nombre sous plusieurs formes : écriture, dessin, fraction, nombre à virgule.

   ---------- SOURCES (relues le 23/12/2026) ----------
   Programme du cycle 2 (BO n°41 du 31/10/2024, annexe 4) ; programme du cycle 3 (BO n°16 du 17/04/2025, annexe 2) ; exemples
   de réussite CM1, CM2 et 6e (Éduscol, 2025) ; guide et fiches d'intervention Repères de début de CM2 (2026).
   Erreurs visées (guide Repères 2026) : parts coloriées sur parts blanches, dénominateur le plus grand = fraction la plus grande,
   « le plus long est le plus grand » (0,45 et 0,5), 3,07 lu comme 3,7, virgule prise pour une barre (0,37 → 3/7).

   ---------- PALIERS (NOTIONS ; mêmes dates que ma.nombres, et que ma.ligne pour les décimaux) ----------
   | n20 … n10000 | CP-P1 → CE2-P2 | le plus grand, le plus petit de 4 nombres entiers                                   |
   | signes       | CP-P2   | <, > ou = (37 et 73 ; 30 + 5 et 35)                                                       |
   | frac.unit    | CE1-P2  | 1/2, 1/3… d'une barre ou d'une tarte (dénominateurs 2, 3, 4, 5, 6, 8, 10)                  |
   | frac         | CE1-P3  | 3/4, 5/8… ; du dessin à la fraction et l'inverse                                          |
   | frac.cmp     | CE1-P4  | comparer : même dénominateur, ou numérateur 1                                             |
   | frac.ce2     | CE2-P1  | dénominateurs jusqu'à 12                                                                  |
   | frac.egales  | CE2-P1  | 1/2 = 2/4 = 5/10 ; 3/4 = ?/8 (au CM1 : fractions > 1, centièmes)                           |
   | frac.cmp2    | CE2-P3  | comparer : même numérateur, ou un dénominateur multiple de l'autre                         |
   | frac.sup1    | CM1-P1  | fractions > 1 : 7/4 = 1 + 3/4 ; comparer à un entier                                       |
   | dec1         | CM1-P2  | 37/10 = 3,7 = 3 + 7/10 ; comparer                                                         |
   | encadre      | CM1-P3  | encadrer par deux entiers qui se suivent (17,4 ; 16/3)                                     |
   | dec2         | CM1-P4  | 305/100 = 3,05 = 3 + 5/100 ; comparer 0,5 et 0,45                                          |
   | arrondi      | CM1-P4  | arrondir à l'unité (3,5 → 4)                                                              |
   | dec3         | CM2-P1  | millièmes                                                                                 |
   | encadre.dix  | CM2-P2  | encadrer au dixième, au centième (17,995)                                                 |
   | arrondi.dix  | 5       | arrondir au dixième, au centième : programme de 6e, donc servi seulement après le CM2       |
   Aucune fraction > 1 avant le CM1, même parmi les mauvaises réponses.

   ---------- ITEM : tout est en choix, sauf le numérateur manquant (egales, 'trou' : pavé) et colorie (ui 'geste') ----------
   compare   : data { forme: 'max' | 'min' } → 4 nombres ou fractions à comparer (les choix) ;
               data { forme: 'signe', gauche, droite } → afficher « gauche ☐ droite » ; choix <, >, = avec choices[].dit
               (« plus petit que ») à montrer ou à lire sous le signe.
   fraction  : data { forme: 'barre' | 'tarte', den, num } → dessin de den parts pareilles, num coloriées.
   dessin    : data { den, num, dessins: [{ forme, den, num }] } → un dessin par choix, dans l'ordre des choix ; choices[].label
               (la fraction) ne doit PAS être affiché : il sert au lecteur d'écran après la réponse.
   colorie   : data { forme, num, den, parts, formes, fin } → colorier num/den de la barre ou de la tarte ; parts : parts pareilles dans
               chaque dessin (un multiple de den : « 1/2 » de 8 parts), formes : 1 ou 2 dessins ; answer = nombre de parts à colorier,
               n'importe lesquelles ; fin : l'égalité à écrire une fois la réponse trouvée (« 1/2 = 4/8 »).
   egales    : data { forme: 'choix', num, den } ou { forme: 'trou', texte: '3/4 = ?/8', num, den, den2 } (answer = numérateur).
   ecritures : data { de, vers, texte } → afficher texte ; formes : 'virgule' 3,45 · 'fraction' 345/100 · 'somme' 3 + 45/100 ·
               'rangs' 3 + 4/10 + 5/100.
   encadre   : data { texte, a: 'unite' | 'dixieme' | 'centieme' } ; choix « 17 et 18 ».      arrondi : idem, choix = nombres.
   Valeur d'un choix : nombre ; fraction, somme, encadrement : son texte. Un choix fraction porte aussi num et den.
   Textes : « 3/4 » dans prompt, data et label ; en lettres dans say, hint et explain. Un nombre à virgule se lit « 3 unités et
   7 centièmes » (consigne des fiches Repères 2026 : ne pas dire « virgule »).
   Clé : 'ma.repres:<kind>:<nombre ou fraction>:<variante>' (3/4 → 3_4). */

import { capFirst, fmtNum, frList } from '../../core/util.js';
import { spell } from '../../core/numbers-fr.js';
import { fracWords } from './ligne.js';
import { chiffres, confusions, dire, moteur, nb, PALIERS, qcm, RANG } from './nombres.js';

export const axis = 'ma.repres';
export const KINDS = Object.freeze(['compare', 'fraction', 'dessin', 'colorie', 'egales', 'ecritures', 'encadre', 'arrondi']);

const N = (at, fam, src, note) => ({ at, fam: axis + ':' + fam, src, note });
export const NOTIONS = Object.freeze({
  'ma.repres:n20': N('CP-P1', 'entiers', 'livret', 'nombres jusqu’à 20'),
  'ma.repres:n59': N('CP-P2', 'entiers', 'bo', 'nombres jusqu’à 59'),
  'ma.repres:n100': N('CP-P3', 'entiers', 'bo', 'nombres jusqu’à 100'),
  'ma.repres:n500': N('CE1-P1', 'entiers', 'bo', 'centaines dès la période 1'),
  'ma.repres:n1000': N('CE1-P2', 'entiers', 'bo', 'nombres jusqu’à 1\u202f000'),
  'ma.repres:n5000': N('CE2-P1', 'entiers', 'bo', 'milliers dès la période 1'),
  'ma.repres:n10000': N('CE2-P2', 'entiers', 'bo', 'nombres jusqu’à 10\u202f000'),
  'ma.repres:signes': N('CP-P2', 'signes', 'annee', 'signes <, > et = (au programme du CP)'),
  'ma.repres:frac.unit': N('CE1-P2', 'fractions', 'bo', 'fractions unitaires d’un tout dès la période 2'),
  'ma.repres:frac': N('CE1-P3', 'fractions', 'annee', 'fractions non unitaires « ensuite »'),
  'ma.repres:frac.ce2': N('CE2-P1', 'fractions', 'bo', 'dénominateurs jusqu’à 12'),
  'ma.repres:frac.cmp': N('CE1-P4', 'frac.comparer', 'bo', 'comparer des fractions dès la période 4'),
  'ma.repres:frac.cmp2': N('CE2-P3', 'frac.comparer', 'annee', 'même numérateur, dénominateurs multiples'),
  'ma.repres:frac.egales': N('CE2-P1', 'frac.egales', 'bo', 'égalités de fractions « au début du CE2 »'),
  'ma.repres:frac.sup1': N('CM1-P1', 'frac.sup1', 'bo', 'fractions supérieures à 1 dès la période 1'),
  'ma.repres:dec1': N('CM1-P2', 'decimaux', 'bo', 'dixièmes et écriture à virgule'),
  'ma.repres:dec2': N('CM1-P4', 'decimaux', 'courant', 'centièmes (même date que ma.ligne)'),
  'ma.repres:dec3': N('CM2-P1', 'decimaux', 'bo', 'millièmes'),
  'ma.repres:encadre': N('CM1-P3', 'arrondir', 'annee', 'encadrer par deux entiers qui se suivent'),
  'ma.repres:arrondi': N('CM1-P4', 'arrondir', 'annee', 'arrondi à l’entier'),
  'ma.repres:encadre.dix': N('CM2-P2', 'arrondir', 'annee', 'encadrer au dixième, au centième'),
  'ma.repres:arrondi.dix': N(5, 'arrondir', 'bo', 'arrondi au dixième, au centième : programme de 6e')
});
export const FAMILIES = Object.freeze({
  'ma.repres:entiers': { child: 'à comparer des nombres', adult: 'Comparer des nombres entiers', icon: '⚖️' },
  'ma.repres:signes': { child: 'les signes plus petit que et plus grand que', adult: 'Signes <, > et =', icon: '⚖️' },
  'ma.repres:fractions': { child: 'les fractions', adult: 'Fractions d’une barre ou d’une tarte', icon: '🥧' },
  'ma.repres:frac.comparer': { child: 'à comparer des fractions', adult: 'Comparer des fractions', icon: '🥧' },
  'ma.repres:frac.egales': { child: 'les fractions égales', adult: 'Fractions égales', icon: '🥧' },
  'ma.repres:frac.sup1': { child: 'les fractions plus grandes que 1', adult: 'Fractions plus grandes que 1', icon: '🥧' },
  'ma.repres:decimaux': { child: 'les nombres à virgule', adult: 'Nombres décimaux : comparer, passer d’une écriture à l’autre', icon: '🔢' },
  'ma.repres:arrondir': { child: 'à encadrer et à arrondir un nombre', adult: 'Encadrer et arrondir', icon: '🎯' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ================= MOTS ================= */
/* « que 3 unités », « qu’une unité et 5 dixièmes », « qu’un tiers » */
function que(t) {
  const u = t.replace(/^1\u00A0(unité)/, 'une $1').replace(/^1\u00A0/, 'un ');
  return (/^une? /.test(u) ? 'qu’' : 'que ') + u;
}
const plusMoins = d => (d > 0 ? 'plus' : 'moins');

/* fractions : { num, den } ; deux fractions égales ont exactement la même valeur num / den */
const F = (num, den) => ({ num, den });
const val = f => f.num / f.den;
const ecrit = f => `${fmtNum(f.num)}/${fmtNum(f.den)}`;
const dit = f => fracWords(f.num, f.den);                       /* « trois quarts » */
const Dit = f => capFirst(dit(f));
const part = den => fracWords(1, den).slice(3);                 /* « quart » */
const parts = den => fracWords(2, den).slice(5);                /* « quarts » */
const cle = f => `${f.num}_${f.den}`;
const choixF = f => ({ label: ecrit(f), value: ecrit(f), ...f });

/* décimaux : n / 10^d, écrits avec d chiffres après la virgule (2,60 : n = 260, d = 2) */
const NOM = ['unité', 'dixième', 'centième', 'millième'];
const D = (n, d) => ({ n, d, v: n / 10 ** d });
const virgule = x => fmtNum(x.v, x.d);
const cleD = x => virgule(x).replace(',', '.');
const entiere = x => Math.floor(x.v);
const apres = x => x.n % 10 ** x.d;                             /* 3,07 → 7 */
const chiffresApres = x => [...String(apres(x)).padStart(x.d, '0')].map(Number);    /* 3,07 → [0, 7] */
/* « 3 unités et 7 centièmes » */
function lire(x) {
  const e = entiere(x), f = apres(x);
  return [e || !f ? nb(e, 'unité') : '', f ? nb(f, NOM[x.d]) : ''].filter(Boolean).join(' et ');
}

/* choix écrits : { label, v } → { label, value: label } ; v (valeur) sert seulement à écarter deux écritures égales */
const parmi = (rng, bon, faux) => qcm(rng, bon, faux.filter(c => c.v !== bon.v), 4, c => c.v, duoEcrit(bon)).map(({ label }) => ({ label, value: label }));
/* « 4 + 6/100 », « 11,18 », « 406/100 » : deux morceaux autour du premier signe ; la valeur se relit, en millièmes pour rester exacte */
const duoEcrit = bon => {
  const signe = [' + ', ',', '/'].find(s => bon.label.includes(s));
  if (!signe) return null;
  return { coupe: c => { const [g, ...d] = c.label.split(signe); return [g, d.join(signe)]; },
    colle: (g, d) => { const label = g + signe + d, v = d && vaut(label); return Number.isFinite(v) && v !== bon.v ? { label, v } : null; } };
};
const vaut = t => t.split(' + ').reduce((s, m) => { const [a, b = 1] = m.replace(/[\s\u00A0\u202F]/g, '').replace(',', '.').split('/'); return s + a * 1000 / b; }, 0) / 1000;
/* fractions : haut et bas ; ok écarte celles que l'enfant ne connaît pas encore */
const duoF = ok => ({ coupe: f => [f.num, f.den], colle: (num, den) => (ok(F(num, den)) ? choixF(F(num, den)) : null) });

/* ================= COMPARER ================= */
const SIGNES = { '<': 'plus petit', '>': 'plus grand', '=': 'égal' };
/* deux côtés { txt : affiché, dit : pour la voix, k : clé, v : valeur } ; pourquoi(gauche, droite) dans le sens de la phrase */
function signe(rng, x, y, sujet, hint, pourquoi) {
  const [g, d] = rng.shuffle([x, y]), bon = g.v < d.v ? '<' : g.v > d.v ? '>' : '=';
  return {
    id: `${sujet}:s-${g.k}-${d.k}`, ui: 'choix', answer: bon,
    prompt: 'Quel signe faut-il entre les deux ?', say: `Compare ${g.dit} avec ${d.dit}. Quel signe faut-il ?`,
    choices: rng.shuffle(Object.keys(SIGNES)).map(s => ({ label: s, value: s, dit: SIGNES[s] + (s === '=' ? ' à' : ' que') })),
    hint, explain: `${capFirst(g.dit)}, c’est ${SIGNES[bon]} ${bon === '=' ? 'à ' + d.dit : que(d.dit)} : ${pourquoi(g, d)}.`,
    data: { forme: 'signe', gauche: g.txt, droite: d.txt }
  };
}
/* le plus grand (ou le plus petit) des quatre ; liste : [{ label, value, v }] ; pourquoi(gagnant, suivant) */
function extreme(rng, liste, sens, prompt, hint, pourquoi) {
  const tri = [...liste].sort((x, y) => (sens === 'max' ? y.v - x.v : x.v - y.v)), k = c => (c.den ? cle(c) : String(c.value));
  return {
    id: `${k(tri[0])}:${sens}-${tri.slice(1).map(k).join('-')}`, ui: 'choix', answer: tri[0].value, prompt,
    choices: rng.shuffle(liste).map(({ v, ...c }) => c), hint, explain: pourquoi(tri[0], tri[1]), data: { forme: sens }
  };
}
const quelNombre = sens => `Quel est le plus ${sens === 'max' ? 'grand' : 'petit'} nombre ?`;

/* ---------- entiers ---------- */
/* au-delà de 99, le nombre de chiffres suffit s'il diffère ; sinon le premier rang qui diffère : « mêmes centaines, mais 5 dizaines, c’est plus que 2 » */
function raison(a, b) {
  const [l, m] = [a, b].map(n => String(n).length);
  if (l !== m && Math.max(a, b) > 99) return `${nb(l, 'chiffre')}, c’est ${plusMoins(l - m)} que ${m}`;
  const r = [1e4, 1e3, 100, 10, 1].find(k => Math.floor(a / k) !== Math.floor(b / k));
  const [x, y] = [a, b].map(n => Math.floor(n / r) % 10), haut = Math.floor(a / r / 10);
  const debut = !haut ? '' : haut > 9 ? 'même début, mais ' : `mêmes ${RANG.get(r * 10)[1]}, mais `;
  return `${debut}${nb(x, ...RANG.get(r))}, c’est ${plusMoins(x - y)} que ${y}`;
}
const extremeEntiers = palier => ({ A, rng }) => {
  const { max, tire } = PALIERS[palier], sens = rng.chance(0.35) ? 'min' : 'max';
  let n;
  do { n = tire(rng, A); } while (n < 5 || n === max);
  const nombres = [n, ...rng.sample(confusions(n, max).filter(v => v > 2).slice(0, 7), 3)];
  return extreme(rng, nombres.map(v => ({ label: fmtNum(v), value: v, v })), sens, quelNombre(sens),
    max <= 20 ? `Compte dans ta tête : quel nombre arrive en ${sens === 'max' ? 'dernier' : 'premier'} ?`
      : Math.max(...nombres) < 100 ? 'Regarde d’abord les dizaines. Si elles sont pareilles, regarde les unités.'
        : 'Compte les chiffres. Compare ensuite en partant de la gauche.',
    (x, y) => (max <= 20 ? `C’est ${x.v}. Quand on compte, on le dit en ${sens === 'max' ? 'dernier' : 'premier'}.`
      : `C’est ${fmtNum(x.v)}. Il est plus ${sens === 'max' ? 'grand' : 'petit'} que ${fmtNum(y.v)} : ${raison(x.v, y.v)}.`));
};
const cote = n => ({ txt: fmtNum(n), dit: fmtNum(n), k: String(n), v: n });
/* 37 et 73 ; 30 + 5 et 53 ; une fois sur quatre, deux écritures du même nombre (30 + 5 et 35) */
const signeEntiers = palier => ({ A, rng }) => {
  const { max, tire } = PALIERS[palier];
  let n, termes;
  do { n = tire(rng, A); termes = chiffres(n).filter(c => c.n).map(c => fmtNum(c.n * c.rang)); } while (termes.length < 2);
  const m = rng.chance(0.25) ? n : rng.pick(confusions(n, max).slice(0, 5)), somme = m === n || rng.chance(0.3);
  const x = somme ? { txt: termes.join(' + '), dit: termes.join(' plus '), k: n + 's', v: n } : cote(n);
  const debut = Math.max(n, m) < 100 ? 'Compare les dizaines. Si elles sont pareilles, compare les unités.'
    : String(n).length === String(m).length ? 'Compare chiffre par chiffre, en partant de la gauche.' : 'Compte d’abord les chiffres.';
  return signe(rng, x, cote(m), n,
    somme ? `Calcule d’abord ${x.dit}, puis compare.` : `${debut} La pointe du signe montre le plus petit.`,
    (g, d) => (m === n ? `les deux font ${dire(chiffres(n).filter(c => c.n))}` : raison(g.v, d.v)));
};

/* ---------- fractions ---------- */
const CE1 = [2, 3, 4, 5, 6, 8, 10], CE2 = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const extremeFractions = (rng, fs, sens, hint, pourquoi) => extreme(rng, fs.map(f => ({ ...choixF(f), v: val(f) })), sens,
  `Quelle est la plus ${sens === 'max' ? 'grande' : 'petite'} fraction ?`, hint, pourquoi);
const memeDen = ({ rng }) => {
  const den = rng.pick([5, 6, 8, 10]), sens = rng.chance(0.4) ? 'min' : 'max';
  const nums = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9].slice(0, den - 1), 4);
  return extremeFractions(rng, nums.map(n => F(n, den)), sens, 'Les parts ont toutes la même taille : regarde combien on en prend.',
    x => `C’est ${dit(x)} : c’est là qu’on prend le ${sens === 'max' ? 'plus' : 'moins'} de parts.`);
};
const memeNum = (dens, nums) => ({ rng }) => {
  const num = rng.pick(nums), sens = rng.chance(0.4) ? 'min' : 'max', [taille, moins, petit] = sens === 'max' ? ['grandes', 'moins', 'petit'] : ['petites', 'plus', 'grand'];
  return extremeFractions(rng, rng.sample(dens.filter(d => d > num), 4).map(d => F(num, d)), sens,
    num === 1 ? 'Avec beaucoup de parts, chaque part est petite.'
      : `On prend le même nombre de parts partout : cherche les parts les plus ${taille}.`,
    x => (num === 1 ? `C’est ${dit(x)} : ${moins} on fait de parts, plus elles sont ${taille}, et ${x.den} est le plus ${petit} nombre de parts.`
      : `C’est ${dit(x)} : on prend ${num} parts partout, et les ${parts(x.den)} sont les parts les plus ${taille}.`));
};
const coteF = f => ({ txt: ecrit(f), dit: dit(f), k: cle(f), v: val(f) });
/* un dénominateur multiple de l'autre : 5/6 et 7/12 */
const multiples = ({ rng }) => {
  const b = rng.int(2, 6), k = rng.int(2, Math.floor(12 / b)), a = rng.int(1, b - 1), den = b * k, x = F(a, b);
  let num;
  do { num = a * k + rng.pick([-2, -1, -1, 0, 1, 1, 2]); } while (num < 1 || num >= den);
  return signe(rng, coteF(x), coteF(F(num, den)), cle(x), `Coupe chaque ${part(b)} en ${k} : tu obtiens des ${parts(den)}.`,
    () => (num === a * k ? `on coupe chaque ${part(b)} en ${k}` : `${dit(x)}, c’est aussi ${dit(F(a * k, den))}`));
};
/* 9/4 et 2 */
const aUnEntier = ({ rng }) => {
  const den = rng.int(2, 10), e = rng.pick([1, 1, 2, 3]), num = Math.max(1, e * den + rng.pick([-2, -1, -1, 0, 1, 1, 2])), f = F(num, den);
  return signe(rng, coteF(f), cote(e), cle(f), `Combien faut-il de ${parts(den)} pour faire ${e} ?`,
    () => (num !== e * den ? `${dit(F(e * den, den))} font ${e}` : e > 1 ? `${dit(F(den, den))} font 1` : 'on prend toutes les parts'));
};

/* ---------- décimaux ---------- */
/* paires de nombres de même partie entière e (ou presque), une par type de piège */
const PAIRES = {
  dec1: (rng, e) => rng.pick([
    () => rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2).map(t => D(10 * e + t, 1)),
    () => [D(10 * e + 9, 1), D(e + 1, 0)],                                                         /* 2,9 et 3 */
    () => { const t = (e + rng.int(0, 7)) % 9 + 1; return [D(10 * e + t, 1), D(10 * t + (e % 10 || 5), 1)]; }     /* 2,4 et 4,2 */
  ])(),
  dec2: (rng, e) => {
    const t = rng.int(2, 9), c = rng.int(1, 9);
    return rng.pick([
      () => [D(10 * e + t, 1), D(100 * e + 10 * rng.int(1, t - 1) + c, 2)],                        /* 0,5 et 0,45 */
      () => [D(100 * e + c, 2), D(10 * e + c, 1)],                                                 /* 3,07 et 3,7 */
      () => [D(10 * e + t, 1), D(100 * e + 10 * t, 2)],                                            /* 2,6 et 2,60 */
      () => [D(100 * e + 90 + c, 2), D(100 * (e + 1) + rng.int(1, 9), 2)],                         /* 7,99 et 8,02 */
      () => [D(100 * e + 10 * t + c, 2), D(100 * e + 10 * t + c % 9 + 1, 2)]                       /* 3,42 et 3,43 */
    ])();
  },
  dec3: (rng, e) => {
    const t = rng.int(2, 9), c = rng.int(1, 9), m = rng.int(1, 9);
    return rng.pick([
      () => [D(1000 * e + 100 * (t - 1) + 10 * c + m, 3), D(100 * e + 10 * t + rng.int(1, 9), 2)], /* 4,592 et 4,71 */
      () => [D(10 * e + t, 1), D(1000 * e + 100 * (t - 1) + 10 * c + m, 3)],                       /* 2,5 et 2,486 */
      () => [D(1000 * e + 100 * t + c, 3), D(100 * e + 10 * t + c, 2)],                            /* 3,407 et 3,47 */
      () => [D(100 * e + 10 * t + c, 2), D(1000 * e + 100 * t + 10 * c, 3)],                       /* 2,35 et 2,350 */
      () => [D(1000 * e + 100 * t + 10 * c + m, 3), D(1000 * e + 100 * t + 10 * c + m % 9 + 1, 3)] /* 4,591 et 4,592 */
    ])();
  }
};
/* comme l'aide, le premier rang qui diffère : « mêmes unités, mais 4 dixièmes, c’est moins que 5 » ; nombres égaux : « 5 dixièmes font 50 centièmes » */
function raisonDec(x, y) {
  const [a, b] = [x, y].map(z => [entiere(z), ...chiffresApres(z), 0, 0]), i = NOM.findIndex((_, k) => a[k] !== b[k]);
  if (i >= 0) return `${i ? (i > 1 ? 'même début, mais ' : 'mêmes unités, mais ') : ''}${nb(a[i], NOM[i])}, c’est ${plusMoins(a[i] - b[i])} que ${b[i]}`;
  const [court, long] = x.d < y.d ? [x, y] : [y, x], k = apres(court);
  return `${nb(k, NOM[court.d])} ${k > 1 ? 'font' : 'fait'} ${nb(k * 10 ** (long.d - court.d), NOM[long.d])}`;
}
/* « avant la virgule » et non « les unités » : 10 a 0 pour chiffre des unités, et pourtant 10 est plus grand que 9,9 */
const conseilDec = palier => (palier === 'dec1' ? 'Compare d’abord ce qui est avant la virgule, puis les dixièmes.'
  : 'Compare ce qui est avant la virgule, puis les dixièmes, puis les centièmes, jusqu’à la première différence.');
const signeDecimaux = palier => ({ rng }) => {
  const [x, y] = PAIRES[palier](rng, rng.int(0, 19)).map(z => ({ txt: virgule(z), dit: lire(z), k: cleD(z), v: z.v, z }));
  return signe(rng, x, y, x.k, x.v === y.v ? `${nb(apres(x.z), NOM[x.z.d])}, c’est combien de ${NOM[y.z.d]}s ? Compare ensuite.` : conseilDec(palier), (g, d) => raisonDec(g.z, d.z));
};
const extremeDecimaux = palier => ({ rng }) => {
  const e = rng.int(0, 19), liste = [], sens = rng.chance(0.35) ? 'min' : 'max';
  while (liste.length < 4) for (const z of PAIRES[palier](rng, e)) if (liste.length < 4 && !liste.some(w => w.v === z.v)) liste.push(z);
  return extreme(rng, liste.map(z => ({ label: virgule(z), value: z.v, v: z.v })), sens, quelNombre(sens), conseilDec(palier), (a, b) => {
    const [x, y] = [a, b].map(w => liste.find(z => z.v === w.v));
    return `C’est ${lire(x)}. C’est ${plusMoins(x.v - y.v)} ${que(lire(y))}${x.v < 1 && y.v < 1 && x.d === y.d ? '' : ` : ${raisonDec(x, y)}`}.`;
  });
};

/* ================= FRACTION ET DESSIN ================= */
/* vraies erreurs : parts blanches, parts blanches prises pour le total, une part de trop ou de moins, puis des fractions
   courantes ; unitaire : rien que des numérateurs 1 (CE1-P2) */
const permise = (dens, unitaire) => g => g.num > 0 && g.num < g.den && dens.includes(g.den) && (!unitaire || g.num === 1);
function erreurs(rng, { num, den }, dens, unitaire) {
  const ok = permise(dens, unitaire);
  const proches = [F(den - num, den), F(num, den - num), F(num, den + 1), F(num + 1, den), F(num - 1, den), F(num, den - 1)];
  const courantes = [F(1, 2), F(1, 3), F(1, 4), F(2, 3), F(3, 4), F(1, 5), F(2, 5), F(1, 6), F(1, 8)];
  return [proches, courantes].flatMap(l => rng.shuffle(l.filter(ok)));
}
const colorie = n => (n > 1 ? `${n} sont coloriées` : 'une seule est coloriée');
const figure = (sens, dens, unitaire) => ({ rng }) => {
  const den = rng.pick(dens), f = F(unitaire || den === 2 ? 1 : rng.int(2, den - 1), den), forme = rng.pick(['barre', 'tarte']);
  const commun = { id: `${cle(f)}:${forme}`, ui: 'choix', answer: ecrit(f), choices: qcm(rng, choixF(f), erreurs(rng, f, dens, unitaire).map(choixF), 4, val, duoF(permise(dens, unitaire))) };
  return sens === 'lire' ? { ...commun, prompt: `Quelle fraction de la ${forme} est coloriée ?`,
    hint: 'Compte toutes les parts, puis les parts coloriées.',
    explain: `Il y a ${den} parts pareilles. ${capFirst(colorie(f.num))} : c’est ${dit(f)}.`, data: { forme, ...f }
  } : { ...commun, prompt: `Quel dessin montre ${ecrit(f)} ?`, say: `Quel dessin montre ${dit(f)} ?`,
    hint: 'En bas, c’est le nombre de parts. En haut, ce sont les parts coloriées.',
    explain: `${Dit(f)} : ${den} parts pareilles, et ${colorie(f.num)}.`,
    data: { ...f, dessins: commun.choices.map(c => ({ forme, den: c.den, num: c.num })) } };
};

/* ================= FRACTIONS ÉGALES ================= */
const liste = s => s.split(' ').map(t => F(...t.split('/').map(Number)));
const PETITES = liste('1/2 1/3 2/3 1/4 3/4 1/5 2/5 3/5 4/5 1/6 5/6'), GRANDES = liste('3/2 5/2 4/3 5/3 5/4 7/4 6/5 1/2 1/4 3/4 2/5');
const egales = (bases, dens) => ({ rng }) => {
  const b = rng.pick(bases), den = rng.pick(dens.filter(d => d > b.den && d % b.den === 0)), k = den / b.den, g = F(b.num * k, den);
  const couper = rng.chance(0.6), [x, y] = couper ? [b, g] : [g, b], fois = k === 2 ? 'deux' : k;
  const commun = {
    hint: `Combien de ${parts(den)} faut-il pour faire un seul ${part(b.den)} ?`,
    explain: `${Dit(x)}, c’est ${dit(y)} : des parts ${fois} fois plus ${couper ? 'petites' : 'grandes'}, mais ${fois} fois ${couper ? 'plus' : 'moins'} nombreuses.`
  };
  if (rng.chance(0.45)) return { id: `${cle(b)}:t-${cle(x)}-${y.den}`, ui: 'pave', answer: y.num,
    prompt: 'Quel nombre faut-il pour que ce soit égal ?', say: `${Dit(x)}, c’est combien de ${parts(y.den)} ?`, ...commun,
    data: { forme: 'trou', texte: `${ecrit(x)} = ?/${y.den}`, ...x, den2: y.den } };
  /* ajouter le même nombre en haut et en bas ; ne changer que le bas ou que le haut ; se tromper d'une part */
  const ok = f => f.num > 0 && f.den > 1 && (f.den <= 12 || dens.includes(f.den)) && val(f) !== val(x) && (bases === GRANDES || f.num < f.den);
  const faux = [F(x.num + y.den - x.den, y.den), F(x.num, y.den), F(y.num, x.den), F(y.num + 1, y.den), F(y.num - 1, y.den),
    F(y.num, y.den + 1), F(y.num, y.den + 2), F(1, 3), F(2, 3), F(1, 4)].filter(ok);
  return { id: `${cle(b)}:c-${cle(x)}-${y.den}`, ui: 'choix', answer: ecrit(y), choices: qcm(rng, choixF(y), faux.map(choixF), 4, val, duoF(ok)),
    prompt: `Quelle fraction est égale à ${ecrit(x)} ?`, say: `Quelle fraction est égale à ${dit(x)} ?`, ...commun, data: { forme: 'choix', ...x } };
};

/* ================= COLORIER ================= */
const FORMES = ['barre', 'tarte'], entier = den => F(den, den);
/* f : la fraction demandée ; parts : dans chaque dessin ; fin : l'égalité écrite après la réponse */
const aColorier = (id, forme, f, { parts = f.den, formes = 1, fin = ecrit(f), ...textes }) => ({
  id: `${id}:co-${forme}-${parts}`, ui: 'geste', answer: f.num * parts / f.den, ...textes, data: { forme, ...f, parts, formes, fin } });
const colorier = (dens, unitaire) => ({ rng }) => {
  const den = rng.pick(dens), f = F(unitaire || den === 2 ? 1 : rng.int(2, den - 1), den), forme = rng.pick(FORMES);
  return aColorier(cle(f), forme, f, { prompt: `Colorie ${ecrit(f)} de la ${forme}.`, say: `Colorie ${dit(f)} de la ${forme}.`,
    hint: 'En bas, c’est le nombre de parts. En haut, c’est le nombre de parts à colorier.',
    explain: `${Dit(f)} : ${den} parts pareilles, et ${colorie(f.num)}.` });
};
/* « 1/2 » d'une barre de 8 parts : des groupes pareils */
const colorierEgal = ({ rng }) => {
  const f = rng.pick(PETITES), total = rng.pick([4, 6, 8, 9, 10, 12].filter(d => d > f.den && d % f.den === 0)), g = F(f.num * total / f.den, total);
  const forme = rng.pick(FORMES), groupes = n => (n > 1 ? spell(n) + ' groupes' : 'un seul groupe');
  return aColorier(cle(f), forme, f, { parts: total, fin: `${ecrit(f)} = ${ecrit(g)}`, prompt: `Colorie ${ecrit(f)} de la ${forme}.`, say: `Colorie ${dit(f)} de la ${forme}.`,
    hint: `Il y a ${total} parts. Fais ${groupes(f.den)} pareils, puis colorie ${groupes(f.num)}.`,
    explain: `${Dit(f)}, c’est ${nb(g.num, 'part')} : en ${groupes(f.den)}, il y a ${nb(total / f.den, 'part')} par groupe${f.num > 1 ? `, et ${f.num} fois ${total / f.den} font ${g.num}` : ''}.` });
};
/* « 5/4 de tarte », « 1,3 » : une forme entière, et un morceau de la deuxième */
const colorierPlus = ({ rng }) => {
  const den = rng.int(2, 6), f = F(rng.int(den + 1, 2 * den - 1), den), reste = F(f.num - den, den), forme = rng.pick(FORMES);
  return aColorier(cle(f), forme, f, { formes: 2, fin: `${ecrit(f)} = 1 + ${ecrit(reste)}`, prompt: `Colorie ${ecrit(f)} de ${forme}.`, say: `Colorie ${dit(f)} de ${forme}.`,
    hint: `Une ${forme} entière, c’est déjà ${dit(entier(den))}. Continue sur la deuxième.`,
    explain: `${Dit(entier(den))} font une ${forme} entière, et il faut encore ${dit(reste)}.` });
};
const colorierDec = ({ rng }) => {
  const plus1 = rng.chance(0.4), x = D((plus1 ? 10 : 0) + rng.int(plus1 ? 1 : 2, 9), 1), f = F(x.n, 10), forme = rng.pick(FORMES), fin = `${virgule(x)} = ${ecrit(f)}`;
  return aColorier(cleD(x), forme, f, plus1 ? { formes: 2, fin, prompt: `Une ${forme}, c’est 1. Colorie ${virgule(x)}.`, say: `Une ${forme}, c’est 1 unité. Colorie ${lire(x)}.`,
    hint: `Colorie d’abord une ${forme} entière. Les dixièmes de plus sont sur la deuxième.`,
    explain: `Une ${forme} entière, c’est ${dit(entier(10))}. Avec ${nb(apres(x), 'dixième')} de plus, cela fait ${nb(x.n, 'dixième')}.` }
    : { fin, prompt: `Colorie ${virgule(x)} de la ${forme}.`, say: `Colorie ${lire(x)} de la ${forme}.`,
      hint: `La ${forme} est coupée en parts pareilles : chaque part vaut un dixième.`,
      explain: `${Dit(f)} : 10 parts pareilles, et ${colorie(x.n)}.` });
};

/* ================= ÉCRITURES D'UN MÊME NOMBRE ================= */
/* une écriture = { label, v } ; plus(3, [4, 10], [5, 100]) → « 3 + 4/10 + 5/100 » (somme faite en millièmes, donc exacte) */
const plus = (...termes) => ({ label: termes.map(t => (t[1] ? ecrit(F(...t)) : fmtNum(t))).join(' + '),
  v: termes.reduce((s, t) => s + (t[1] ? t[0] * 1000 / t[1] : t * 1000), 0) / 1000 });
const aVirgule = (n, d) => ({ label: fmtNum(n / 10 ** d, d), v: n / 10 ** d });
const enFraction = f => ({ label: ecrit(f), v: val(f) });
const tete = x => (x.v >= 1 ? [entiere(x)] : []);
const rangsDec = x => chiffresApres(x).map((c, i) => [c, 10 ** (i + 1)]).filter(t => t[0]);        /* 3,407 → [[4, 10], [7, 1000]] */
const ECRIRE = {
  virgule: x => aVirgule(x.n, x.d),
  fraction: x => enFraction(F(x.n, 10 ** x.d)),
  somme: x => plus(entiere(x), [apres(x), 10 ** x.d]),
  rangs: x => plus(...tete(x), ...rangsDec(x))
};
const direRangs = x => rangsDec(x).map(([c, p]) => nb(c, NOM[Math.log10(p)]));
const LIRE = {
  fraction: x => nb(x.n, NOM[x.d]),
  somme: x => `${entiere(x)} plus ${nb(apres(x), NOM[x.d])}`,
  rangs: x => [...tete(x), ...direRangs(x)].join(' plus ')
};
/* mauvaises réponses, par forme d'arrivée : de vraies erreurs, puis des voisins */
const FAUX = {
  /* virgule mal placée ; zéros oubliés (3,05 → 3,5) ; barre prise pour une virgule (37/100 → 37,100) */
  virgule: (x, de) => {
    const court = String(apres(x)).replace(/0/g, ''), L = court.length;
    return [aVirgule(x.n, x.d === 1 ? 2 : x.d - 1), aVirgule(x.n, x.d + 1), aVirgule(entiere(x) * 10 ** L + Number(court), L),
      de === 'fraction' ? { label: `${fmtNum(x.n)},${10 ** x.d}`, v: x.n + 0.1 } : aVirgule(entiere(x) * 10 ** (x.d + 1) + apres(x), x.d + 1), aVirgule(x.n + 1, x.d), aVirgule(x.n + 10, x.d)];
  },
  /* mauvais dénominateur ; virgule prise pour une barre (0,37 → 3/7 ; 0,6 → 1/6 ; 3,45 → 3/45) ; unités oubliées */
  fraction: x => {
    const p = 10 ** x.d, [t, c] = chiffresApres(x);
    return [F(x.n, x.d === 1 ? 100 : p / 10), F(x.n, p * 10), x.v >= 1 ? F(entiere(x), apres(x)) : c ? F(t || 1, c) : F(1, t), F(apres(x), p), F(x.n + 1, p), F(x.n + 2, p)]
      .filter(f => f.den > 1).map(enFraction);
  },
  somme: x => {
    const e = entiere(x), f = apres(x), p = 10 ** x.d;
    return [plus(f, [e, p]), plus(e, [f, x.d === 1 ? 100 : p / 10]), plus(e * 10, [f, p]), plus(e + 1, [f, p]), plus(e, [f + 1, p])];
  },
  /* rangs échangés, tout en dixièmes, un rang de décalage */
  rangs: x => {
    const r = rangsDec(x), avec = rang => plus(...tete(x), ...r.map(([c, p]) => [c, rang(p)]));
    return [avec(p => (p === 10 ? 100 : p === 100 ? 10 : p)), avec(() => 10), avec(p => (p < 1000 ? p * 10 : 10)),
      plus(entiere(x) + 1, ...r), plus(...tete(x), [r[0][0] % 9 + 1, r[0][1]], ...r.slice(1))];
  }
};
/* ce qui vaut plus que le dernier rang : [combien, son nom, combien chacun en vaut] ; 0,632 → [6, dixième, 100], [3, centième, 10] */
const avant = x => [entiere(x), ...chiffresApres(x)].slice(0, -1).map((c, i) => [c, NOM[i], 10 ** (x.d - i)]).filter(t => t[0]);
const conseilEcriture = (x, de, vers) => {
  const { d } = x, p = nb(10 ** d, NOM[d]), rangs = `Après la virgule, on lit ${['les dixièmes', 'les dixièmes, puis les centièmes', 'les dixièmes, les centièmes, puis les millièmes'][d - 1]}.`;
  if (vers === 'virgule') return rangs;
  if (vers === 'fraction') return !avant(x).length ? `${rangs} Combien de ${NOM[d]}s y a-t-il ?`
    : de === 'rangs' || x.v < 1 ? `Compte tout en ${NOM[d]}s : ${frList(avant(x).map(([, nom, v]) => `${nb(1, nom)} en vaut ${fmtNum(v)}`))}.` : `1 unité, c’est ${p}. Compte tout en ${NOM[d]}s.`;
  if (vers === 'rangs') return `Prends les rangs un par un : les unités, les dixièmes, ${d === 2 ? 'puis les centièmes' : 'les centièmes, puis les millièmes'}.`;
  return de === 'virgule' ? 'Sépare les unités entières de ce qui reste après la virgule.'
    : de === 'rangs' ? `Garde les unités à part, et compte le reste en ${NOM[d]}s.` : `${p} font 1 unité. Combien d’unités entières y a-t-il ?`;
};
const ecritures = d => ({ rng }) => {
  const p = 10 ** d, e = rng.chance(0.25) ? 0 : rng.int(1, rng.chance(0.3) ? 24 : 9);
  let f;                                                        /* souvent un zéro juste après la virgule (3,05) ou au milieu (3,405) */
  do {
    f = d > 1 && rng.chance(0.4) ? rng.pick([rng.int(1, p / 10 - 1), p / 10 * rng.int(1, 9) + rng.int(1, 9)]) : rng.int(1, p - 1);
  } while (f % 10 === 0);
  const x = D(e * p + f, d), un = direRangs(x).length === 1;    /* un seul chiffre après la virgule qui ne soit pas zéro */
  const formes = ['virgule', 'fraction', ...(e ? ['somme'] : []), ...(d > 1 && (e || !un) ? ['rangs'] : [])];
  const [de, vers] = rng.sample(formes, 2), source = ECRIRE[de](x), bon = ECRIRE[vers](x);
  const detail = `${nb(f, NOM[d])}, c’est ${frList(direRangs(x))}.`, tout = frList([nb(e, 'unité'), ...chiffresApres(x).map((c, i) => nb(c, NOM[i + 1]))]);
  return {
    id: `${cleD(x)}:${de}-${vers}`, ui: 'choix', answer: bon.label, choices: parmi(rng, bon, rng.shuffle(FAUX[vers](x, de))),
    prompt: `Quelle écriture est égale à ${source.label} ?`,
    say: de === 'virgule' ? 'Quelle écriture montre le même nombre ?' : `Quelle écriture est égale à ${LIRE[de](x)} ?`,
    hint: conseilEcriture(x, de, vers),
    explain: (vers === 'fraction' && (de === 'rangs' || !e) && avant(x).length
      ? `${nb(x.n, NOM[d])} : ${avant(x).map(([c, nom, v]) => `${nb(c, nom)} en ${c > 1 ? 'font' : 'fait'} ${fmtNum(c * v)}`).join(', ')}, et il y en a encore ${x.n % 10}.`
      : !e ? `${nb(f, NOM[d])}, c’est ${tout}.`                                     /* 7 centièmes : 0 unité, 0 dixième et 7 centièmes */
        : [de, vers].includes('fraction') ? `${nb(x.n, NOM[d])}, c’est ${lire(x)} : ${nb(e * p, NOM[d])} font ${nb(e, 'unité')}.${vers === 'rangs' && !un ? ` ${detail}` : ''}`
          : `${un ? '' : detail + ' '}En tout : ${tout}.`)                                  /* 3 + 73/100 : le nombre 373 n'est pas à l'écran */
      + (vers === 'virgule' && chiffresApres(x).includes(0) ? ' Un zéro garde la place vide.' : ''),
    data: { de, vers, texte: source.label }
  };
};
/* 7/4 = 1 + 3/4, dans les deux sens */
const enMorceaux = ({ rng }) => {
  const den = rng.int(2, 10), e = rng.int(1, 4), r = rng.int(1, den - 1), f = F(e * den + r, den), reste = dit(F(r, den)), tout = dit(F(den, den));
  const S = (a, b) => ({ label: `${a} + ${b}/${den}`, v: a + b / den }), Q = num => enFraction(F(num, den)), versSomme = rng.chance(0.55);
  const [source, bon] = versSomme ? [Q(f.num), S(e, r)] : [S(e, r), Q(f.num)];
  const faux = versSomme ? [S(f.num, 1), S(e, f.num), S(e + 1, r), ...(e < den ? [S(r, e)] : []), ...(r > 1 ? [S(e, r - 1)] : [])]
    : [Q(e + r), Q(Number(`${e}${r}`)), Q(r), Q(e * den), Q(f.num + 1)];
  return {
    id: `${cle(f)}:${versSomme ? 'fraction-somme' : 'somme-fraction'}`, ui: 'choix', answer: bon.label,
    choices: parmi(rng, bon, [...rng.shuffle(faux), ...(versSomme ? [S(e + 2, r), S(e + 3, r)] : [Q(f.num + 2)])]),
    prompt: `Quelle écriture est égale à ${source.label} ?`, say: `Quelle écriture est égale à ${versSomme ? dit(f) : `${e} plus ${reste}`} ?`,
    hint: versSomme ? `${capFirst(tout)} font 1. Combien de fois peux-tu faire 1 ?` : `1, c’est ${tout}. Compte tout en ${parts(den)}.`,
    explain: `${Dit(F(e * den, den))} font ${e}, et avec ${reste} de plus, cela fait ${dit(f)}.`,
    data: { de: versSomme ? 'fraction' : 'somme', vers: versSomme ? 'somme' : 'fraction', texte: source.label }
  };
};

/* ================= ENCADRER ET ARRONDIR ================= */
const RANGS = [['unite', 'à l’unité'], ['dixieme', 'au dixième'], ['centieme', 'au centième']];
/* un décimal de d chiffres, d'au moins e unités, qui ne tombe pas juste au rang q (0 : unité, 1 : dixième, 2 : centième) */
function decimal(rng, d, q = 0, e = 0) {
  let n;
  do { n = rng.int(e, 19) * 10 ** d + rng.int(1, 10 ** d - 1); } while (n % 10 ** (d - q) === 0 || n % 10 === 0);
  return D(n, d);
}
/* de k à k + 1 unités, dixièmes ou centièmes, toujours avec q chiffres après la virgule : « 17,9 et 18,0 », « 5,19 et 5,20 » */
const entre = (k, q = 0) => { const t = [k, k + 1].map(n => fmtNum(n / 10 ** q, q)).join(' et '); return { label: t, value: t, v: k }; };
/* voir qcm ; « 11 et 12 » et « 12 et 13 » ont un nombre en commun : ces moitiés-là donnent un morceau en commun aux seuls voisins */
const encadrements = (rng, bon, faux, q = 0) => qcm(rng, entre(bon, q), faux.filter(k => k >= 0).map(k => entre(k, q)), 4, c => c.value, { coupe: c => [Math.floor(c.v / 2), Math.ceil(c.v / 2)], colle: () => null });
const encadreEntiers = d => ({ rng }) => {
  const x = decimal(rng, d), e = entiere(x);
  return {
    id: `${cleD(x)}:u`, ui: 'choix', answer: entre(e).value, choices: encadrements(rng, e, [apres(x), e + 1, e - 1, e + 10, e + 2, e - 2, e + 3]),
    prompt: `Encadre ${virgule(x)} par deux entiers qui se suivent.`, say: `${capFirst(lire(x))}, c’est entre quels entiers qui se suivent ?`,
    hint: 'Les unités sont avant la virgule. Cherche l’entier juste avant, puis l’entier juste après.',
    explain: `${lire(x)}, c’est plus que ${e} et moins que ${e + 1}.`, data: { texte: virgule(x), a: 'unite' }
  };
};
const encadreFraction = ({ rng }) => {
  const den = rng.int(2, 10), e = rng.int(1, 5), f = F(e * den + rng.int(1, den - 1), den), [bas, haut] = [e, e + 1].map(k => F(k * den, den));
  return {
    id: `${cle(f)}:u`, ui: 'choix', answer: entre(e).value, choices: encadrements(rng, e, [...rng.shuffle([e - 1, e + 1, f.num, den]), e + 2, e - 2, e + 3]),
    prompt: `Encadre ${ecrit(f)} par deux entiers qui se suivent.`, say: `${Dit(f)}, c’est entre quels entiers qui se suivent ?`,
    hint: `${Dit(F(den, den))} font 1. Combien de fois peux-tu faire 1 ?`,
    explain: `${Dit(bas)} font ${e}, et ${dit(haut)} font ${e + 1}.`, data: { texte: ecrit(f), a: 'unite' }
  };
};
/* 17,995 au dixième : 17,9 et 18,0 */
const encadreRang = ({ rng }) => {
  const q = rng.int(1, 2), d = q === 2 ? 3 : rng.int(2, 3), x = decimal(rng, d, q, 1), b = Math.floor(x.n / 10 ** (d - q)), [a, quoi] = RANGS[q];
  const faux = rng.shuffle([b + 1, b - 1, b - b % 10 + chiffresApres(x)[q]]).concat(b + 2, b - 2, b + 3);
  return {
    id: `${cleD(x)}:${a}`, ui: 'choix', answer: entre(b, q).value, choices: encadrements(rng, b, faux, q),
    prompt: `Encadre ${virgule(x)} ${quoi}.`, say: `Encadre ${lire(x)} ${quoi}.`,
    hint: `Garde ${q === 1 ? 'un seul chiffre' : 'deux chiffres'} après la virgule, puis ajoute un ${NOM[q]}.`,
    explain: `C’est plus ${que(lire(D(b, q)))}, et moins ${que(lire(D(b + 1, q)))}.`, data: { texte: virgule(x), a }
  };
};
const arrondir = (d, q = 0) => ({ rng }) => {
  let x, b;                                                     /* pas de retenue au dixième ni au centième (4,96 → 5,0) */
  do { x = decimal(rng, d, q, 1); b = Math.floor(x.n / 10 ** (d - q)); } while (q && b % 10 === 9);
  const c = chiffresApres(x)[q], monte = c >= 5, bon = monte ? b + 1 : b, [a, quoi] = RANGS[q];
  const choix = (n, r = q) => ({ label: fmtNum(n / 10 ** r, r), value: n / 10 ** r });
  /* l'autre voisin ; un rang trop loin (5,78 → 5,8) ; un rang trop tôt (4,37 → 4) ; plus loin */
  const faux = [choix(monte ? b : b + 1), ...(d > q + 1 ? [choix(Math.round(x.n / 10 ** (d - q - 1)), q + 1)] : []),
    ...(q ? [choix(Math.floor(b / 10), q - 1)] : []), choix(bon + 1), choix(b - 1), choix(bon + 2)];
  const vers = monte ? (q ? `passe au ${NOM[q]} du dessus` : 'passe à l’entier du dessus') : `garde ${q ? `le ${NOM[q]}` : 'l’entier'} du dessous`;
  return {
    id: `${cleD(x)}:${a}`, ui: 'choix', answer: bon / 10 ** q, choices: qcm(rng, choix(bon), faux),
    prompt: `Arrondis ${virgule(x)} ${quoi}.`, say: `Arrondis ${lire(x)} ${quoi}.`,
    hint: `Regarde le chiffre des ${NOM[q + 1]}s : à partir de cinq, on passe ${q ? `au ${NOM[q]}` : 'à l’entier'} du dessus.`,
    explain: `C’est ${q ? lire(D(bon, q)) : bon} : le chiffre des ${NOM[q + 1]}s est ${c}, donc on ${vers}.`,
    data: { texte: virgule(x), a }
  };
};

const G = (kind, notions, w, make) => ({ kind, notions, w, make });
export const gen = moteur(axis, NOTIONS, [
  G('compare', ['n20'], 2, extremeEntiers('n20')),
  ...['n59', 'n100', 'n500', 'n1000', 'n5000', 'n10000'].flatMap(p => [
    G('compare', [p], 2, extremeEntiers(p)),
    G('compare', ['signes', p], 2, signeEntiers(p))]),
  G('fraction', ['frac.unit'], 2, figure('lire', CE1, true)),
  G('dessin', ['frac.unit'], 1.5, figure('montrer', CE1, true)),
  G('colorie', ['frac.unit'], 2, colorier(CE1, true)),
  G('fraction', ['frac'], 2, figure('lire', CE1)),
  G('dessin', ['frac'], 2, figure('montrer', CE1)),
  G('colorie', ['frac'], 2.5, colorier(CE1)),
  G('compare', ['frac.cmp'], 1.5, memeDen),
  G('compare', ['frac.cmp'], 1.5, memeNum(CE1, [1])),
  G('fraction', ['frac.ce2'], 1.5, figure('lire', CE2)),
  G('dessin', ['frac.ce2'], 1.5, figure('montrer', CE2)),
  G('colorie', ['frac.egales'], 2.5, colorierEgal),
  G('egales', ['frac.egales'], 3, egales(PETITES, [4, 6, 8, 9, 10, 12])),
  G('compare', ['frac.cmp2'], 1.5, memeNum(CE2, [2, 3, 4, 5])),
  G('compare', ['frac.cmp2'], 1.5, multiples),
  G('egales', ['frac.sup1', 'frac.egales'], 2, egales(GRANDES, [4, 6, 8, 9, 10, 12, 15, 16, 20, 100])),
  G('compare', ['frac.sup1'], 2, aUnEntier),
  G('ecritures', ['frac.sup1'], 2, enMorceaux),
  G('colorie', ['frac.sup1'], 2, colorierPlus),
  G('colorie', ['dec1', 'frac.sup1'], 2, colorierDec),
  ...[1, 2, 3].flatMap(d => [
    G('ecritures', ['dec' + d], 3, ecritures(d)),
    G('compare', ['dec' + d], 2, signeDecimaux('dec' + d)),
    G('compare', ['dec' + d], 1.5, extremeDecimaux('dec' + d))]),
  G('encadre', ['encadre', 'dec1'], 1.5, encadreEntiers(1)),
  G('encadre', ['encadre', 'frac.sup1'], 1.5, encadreFraction),
  G('encadre', ['encadre', 'dec2'], 1.5, encadreEntiers(2)),
  G('encadre', ['encadre.dix', 'dec3'], 1.5, encadreRang),
  G('arrondi', ['arrondi', 'dec2'], 1.5, ({ rng }) => arrondir(rng.pick([1, 2, 2]))({ rng })),
  G('arrondi', ['arrondi', 'dec3'], 1.5, arrondir(3)),
  G('arrondi', ['arrondi.dix', 'dec3'], 0.6, ({ rng }) => (rng.chance(0.5) ? arrondir(2, 1) : arrondir(3, 2))({ rng }))
]);
