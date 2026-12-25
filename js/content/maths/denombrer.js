/* ============ COMPTER UNE COLLECTION — axe 'ma.denombrer' · jeu « La Boîte aux nombres » (CDC v2 §6, jeu 12) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe pour (A, graine), pour tout A ∈ [0 ; 5,6] ; le tirage est
   celui de nombres.js (`moteur`). Travail de CP surtout, repris au CE1 et au CE2 ; au-delà, on reste sur le CE2 (item.A ≤ 3,2).

   ---------- SOURCES (relues le 23/12/2026) ----------
   Programme du cycle 2 (BO n°41 du 31/10/2024, annexe 4) : comparer et dénombrer dès la période 1 du CP « en groupes de dix
   et unités », collections groupées en partie (3 dizaines et 15 unités isolées), centaines au CE1, milliers au CE2, lots de 100.
   Erreurs visées : compter une botte pour 1, oublier la place vide (3 caisses et 4 carottes → 34), juger au nombre de dessins.

   ---------- PALIERS (NOTIONS ; mêmes dates que ma.nombres et ma.ligne pour la taille des nombres) ----------
   | n20         | CP-P1    | 2 à 20 objets seuls, en vrac (12 au plus) ou en rangées de 5 (4 choix au tout début, puis pavé) |
   | dix         | CP-P1    | un paquet de 10 et des objets seuls                                                          |
   | comparer    | CP-P1    | qui en a le plus, le moins, ou autant ?                                                      |
   | n59, n100   | CP-P2/P3 | dizaines et unités                                                                           |
   | partiel     | CP-P5    | 3 bottes et 15 carottes seules                                                               |
   | paquets10   | CP-P5    | 47 œufs : combien de boîtes de 10 pleines ?                                                  |
   | n500, n1000 | CE1-P1/2 | centaines, dizaines, unités ; souvent une place vide                                         |
   | paquets100  | CE1-P3   | 347 noisettes : combien de sacs de 100 pleins ?                                              |
   | n5000, n10000 | CE2-P1/2 | milliers ; paquets montrés dans le désordre une fois sur deux                              |
   | echange     | CE2-P1   | plus de 9 bottes ou plus de 9 caisses                                                        |
   | paquets.tout | CE2-P1  | 4 735 noisettes : combien de sachets de 10 pleins ?                                          |

   ---------- ITEM : { …contrat commun, answer, data } ----------
   Une collection = { milliers?, centaines?, dizaines, unites, rangees?, ordre, texte } : combien de paquets de 1 000, de 100, de
     10 et d'objets seuls à dessiner (24 dessins au plus) ; rangees: 5 = objets seuls en rangées de 5 (absent : en vrac) ;
     ordre = ce qu'il y a à montrer, dans l'ordre où le montrer (['unites', 'centaines', 'dizaines']) ;
     texte = la même chose en mots (« 3 bottes et 4 carottes »), pour un lecteur d'écran.
   compter            (pave, ou choix tout au début du CP) : data = { objet, …collection, rappel }, answer = nombre.
   combien_de_paquets (pave)  : data = { objet, n, taille: 10 | 100 | 1000 }, answer = nombre de paquets pleins.
   comparer           (choix) : data = { objet, collections: [{ nom, …collection }, { nom, … }], sens: 'plus' | 'moins', rappel },
                        answer = le nom de l'animal, ou 'autant'.
   prepare            (geste) : data = { objet, n, prises: [100, 10, 1], sans? } → composer un colis de n objets avec les paquets proposés ;
                        sans = la sorte de paquets qui manque (1 000 ou 100). answer = n : toute composition qui fait n est juste.
   objet = clé d'OBJETS (dessin, noms des paquets) ; rappel = « Une botte, c’est 10 carottes. » à garder affiché ('' sans paquet).
   Clé : 'ma.denombrer:<kind>:<nombre>:<objet>…'. */

import { capFirst, clamp, deNom, fmtNum, frList } from '../../core/util.js';
import { moteur, nb, qcm } from './nombres.js';

export const axis = 'ma.denombrer';
export const KINDS = Object.freeze(['compter', 'prepare', 'combien_de_paquets', 'comparer']);

const N = (at, fam, src, note) => ({ at, fam: axis + ':' + fam, src, note });
export const NOTIONS = Object.freeze({
  'ma.denombrer:n20': N('CP-P1', 'dix', 'livret', 'collections jusqu’à 20'),
  'ma.denombrer:dix': N('CP-P1', 'dix', 'bo', 'groupes de dix et unités dès la période 1'),
  'ma.denombrer:n59': N('CP-P2', 'dix', 'bo', 'collections jusqu’à 59'),
  'ma.denombrer:n100': N('CP-P3', 'dix', 'bo', 'collections jusqu’à 100'),
  'ma.denombrer:comparer': N('CP-P1', 'comparer', 'bo', 'comparer deux collections dès la période 1'),
  'ma.denombrer:partiel': N('CP-P5', 'echange', 'annee', 'plus de 9 objets seuls à côté des dizaines'),
  'ma.denombrer:paquets10': N('CP-P5', 'paquets', 'caramel', 'nombre de paquets de 10 dans un nombre'),
  'ma.denombrer:n500': N('CE1-P1', 'cent', 'bo', 'centaine « dès le début de la période 1 »'),
  'ma.denombrer:n1000': N('CE1-P2', 'cent', 'bo', 'collections jusqu’à 1\u202f000'),
  'ma.denombrer:paquets100': N('CE1-P3', 'paquets', 'caramel', 'nombre de paquets de 100 dans un nombre'),
  'ma.denombrer:n5000': N('CE2-P1', 'cent', 'bo', 'milliers dès la période 1'),
  'ma.denombrer:n10000': N('CE2-P2', 'cent', 'bo', 'collections jusqu’à 10\u202f000'),
  'ma.denombrer:echange': N('CE2-P1', 'echange', 'caramel', 'plus de 9 dizaines ou centaines (au programme dès le CE1)'),
  'ma.denombrer:paquets.tout': N('CE2-P1', 'paquets', 'bo', 'lots de 10, de 100 et de 1\u202f000')
});
export const FAMILIES = Object.freeze({
  'ma.denombrer:dix': { child: 'à compter avec des paquets de 10', adult: 'Compter une collection : dizaines et unités', icon: '🥕' },
  'ma.denombrer:cent': { child: 'à compter avec des paquets de 100', adult: 'Compter une collection : centaines et milliers', icon: '🧺' },
  'ma.denombrer:echange': { child: 'à échanger 10 paquets contre un plus gros', adult: 'Plus de 9 unités ou de 9 dizaines à regrouper', icon: '🔁' },
  'ma.denombrer:paquets': { child: 'à chercher combien de paquets on peut remplir', adult: 'Nombre de paquets de 10 ou de 100', icon: '📦' },
  'ma.denombrer:comparer': { child: 'à comparer deux collections', adult: 'Comparer deux collections', icon: '⚖️' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ================= OBJETS DU RANCH ================= */
/* un nom : [singulier (pluriel en -s), féminin ?] ; paquets de 10, de 100 et de 1 000 */
const O = (emoji, nom, dix, cent, mille) => Object.freeze({ emoji, 1: nom, 10: dix, 100: cent, 1000: mille });
export const OBJETS = Object.freeze({
  carotte: O('🥕', ['carotte', true], ['botte', true], ['caisse', true], ['charrette', true]),
  oeuf: O('🥚', ['œuf', false], ['boîte', true], ['caisse', true], ['remorque', true]),
  pomme: O('🍎', ['pomme', true], ['sachet', false], ['caisse', true], ['remorque', true]),
  noisette: O('🌰', ['noisette', true], ['sachet', false], ['sac', false], ['brouette', true]),
  fleur: O('🌼', ['fleur', true], ['bouquet', false], ['caisse', true], ['charrette', true])
});
const IDS = Object.keys(OBJETS);
const LIENS = ['botte', 'bouquet'];                     /* on ne « remplit » pas une botte */
const ELLES = ['Praline', 'Cannelle', 'Myrtille', 'Pistache'], EUX = ['Biscuit', 'Nougat', 'Filou', 'Pompon'];

const CLE = { 1000: 'milliers', 100: 'centaines', 10: 'dizaines', 1: 'unites' };
const PLACE = { 100: 'des centaines', 10: 'des dizaines', 1: 'des unités' };
const un = f => (f ? 'une' : 'un');
/* c = { 1000?, 100?, 10?, 1 } : combien de paquets de chaque sorte */
const rangs = c => Object.keys(c).map(Number).sort((a, b) => b - a);
const valeur = c => rangs(c).reduce((s, r) => s + c[r] * r, 0);
const dessins = c => rangs(c).reduce((s, r) => s + c[r], 0);
const decrire = (o, c) => frList(rangs(c).filter(r => c[r]).map(r => nb(c[r], o[r][0])));
/* « 2 sacs de 100, 3 sachets de 10 et 4 noisettes » */
const detail = (o, c) => frList(rangs(c).filter(r => c[r]).map(r => nb(c[r], o[r][0]) + (r > 1 ? ` de ${fmtNum(r)}` : '')));
const rappel = (o, ...cs) => [1000, 100, 10].filter(r => cs.some(c => c[r]))
  .map(r => `${o[r][1] ? 'Une' : 'Un'} ${o[r][0]}, c’est ${nb(r, o[1][0])}.`).join(' ');
/* ce qu'il faut dessiner */
function collection(o, c, rng, { vrac = false, desordre = false } = {}) {
  const sortes = rangs(c).filter(r => c[r]);
  return { ...(c[1000] && { milliers: c[1000] }), ...(c[100] && { centaines: c[100] }), dizaines: c[10] || 0, unites: c[1],
    ...(c[1] > 5 && !vrac && { rangees: 5 }), ordre: (desordre ? rng.shuffle(sortes) : sortes).map(r => CLE[r]), texte: decrire(o, c) };
}

/* ================= TIRAGES : combien de paquets de chaque sorte ================= */
/* une place vide une fois sur trois ; 22 dessins au plus */
function tas(rng, haut, max) {
  let c;
  do {
    c = { [haut]: rng.int(1, max) };
    for (let r = haut / 10; r >= 1; r /= 10) c[r] = rng.chance(0.22) ? 0 : rng.int(1, 9);
  } while (dessins(c) > 22);
  return c;
}
const TIRE = {
  n20: rng => ({ 1: rng.chance(0.5) ? rng.int(2, 10) : rng.int(11, 20) }),
  dix: rng => ({ 10: 1, 1: rng.int(1, 9) }),
  n59: rng => ({ 10: rng.int(2, 5), 1: rng.chance(0.1) ? 0 : rng.int(1, 9) }),
  n100: rng => (rng.chance(0.04) ? { 10: 10, 1: 0 } : { 10: rng.int(4, 9), 1: rng.chance(0.1) ? 0 : rng.int(1, 9) }),
  partiel: rng => ({ 10: rng.int(1, 6), 1: rng.int(11, 18) }),
  n500: rng => tas(rng, 100, 4),
  n1000: rng => tas(rng, 100, 9),
  n5000: rng => tas(rng, 1000, 4),
  n10000: rng => tas(rng, 1000, 9),
  echange: rng => rng.pick([
    () => ({ 100: rng.int(1, 5), 10: rng.int(11, 15), 1: rng.int(0, 4) }),
    () => ({ 100: rng.int(1, 3), 10: rng.int(1, 5), 1: rng.int(11, 14) }),
    () => ({ 1000: rng.int(1, 4), 100: rng.int(11, 14), 10: rng.int(0, 3), 1: rng.int(0, 3) })
  ])()
};

/* ================= COMPTER ================= */
function indice(o, c, { rangees, desordre }) {
  const trop = rangs(c).find(r => c[r] > 10), vides = rangs(c).filter((r, i) => i && !c[r]), n = valeur(c), seuls = o[1][1] ? ' seules' : ' seuls', garde = 'Un zéro garde chaque place vide.';
  if (rangs(c).length === 1) return rangees ? (n < 10 ? `La première rangée contient ${nb(5, o[1][0])} : continue à compter après cinq.`
    : `Chaque rangée pleine contient ${nb(5, o[1][0])} : compte de cinq en cinq${n % 5 ? `, puis ajoute ${n % 5 > 1 ? `les ${o[1][0]}s qui restent` : 'ce qui reste'}` : ''}.`)
    : `Touche chaque ${o[1][0]} une seule fois en comptant.`;
  if (trop) {
    const [p, f] = o[trop * 10];
    return `Avec ${nb(10, o[trop][0])}, tu peux encore ${LIENS.includes(p) ? 'faire' : 'remplir'} ${un(f)} ${p}.`;
  }
  if (desordre) return `Cherche d’abord les plus gros paquets, puis les plus petits.${vides.length ? ' ' + garde : ''}`;
  if (n < 20) return `${o[10][1] ? 'Une' : 'Un'} ${o[10][0]}, c’est déjà 10 : continue à compter après 10.`;
  if (rangs(c)[0] === 10) return `Compte les ${o[10][0]}s de dix en dix.${c[1] ? ` Ajoute ensuite les ${o[1][0]}s${seuls}.` : ''}`;
  if (vides.length) return vides.length > 1 ? garde : `Une place est vide. Un zéro garde la place ${PLACE[vides[0]]}.`;
  return `Compte les ${o[rangs(c)[0]][0]}s, puis les paquets plus petits.`;
}
function pourquoi(o, c, { rangees }) {
  const n = valeur(c), f = `Il y en a ${fmtNum(n)}`, sortes = rangs(c), trop = sortes.find(r => c[r] > 10);
  if (sortes.length === 1) return rangees ? `${f} : ${nb(Math.floor(n / 5), 'rangée')} de 5${n % 5 ? `, et encore ${n % 5}` : ''}.`
    : `${f}. En touchant chaque ${o[1][0]}, on n’en oublie pas.`;
  if (trop) return `${f} : ${nb(c[trop], o[trop][0])}, c’est ${nb(1, o[trop * 10][0])} et ${nb(c[trop] - 10, o[trop][0])}.`
    + ` Cela fait ${decrire(o, { ...c, [trop * 10]: (c[trop * 10] || 0) + 1, [trop]: c[trop] - 10 })}.`;
  const vides = String(n).slice(1).split('0').length - 1, zero = sortes.find((r, i) => i && !c[r]);
  return `${f} : ${detail(o, c)}.`
    + (n < 101 || !vides ? '' : vides > 1 ? ' Les zéros gardent les places vides.' : ` Le zéro garde la place ${PLACE[zero]}.`);
}
const compter = palier => ({ A, rng }) => {
  const objet = rng.pick(IDS), o = OBJETS[objet], c = TIRE[palier](rng), n = valeur(c);
  const desordre = A >= 2 && rng.chance(0.5), vrac = palier === 'n20' && n <= 12 && rng.chance(0.5);
  const col = collection(o, c, rng, { vrac, desordre }), debut = A < 0.15;
  /* oublis et doublons en comptant, une rangée sautée, chaque dessin compté pour 1 */
  const faux = rng.shuffle([n - 1, n + 1, n > 5 ? n - 5 : n + 2, c[10] ? dessins(c) : n - 2, n + 2]).filter(v => v > 0 && v <= 20);
  const choix = v => ({ label: String(v), value: v }), rap = rappel(o, c);
  return { id: `${n}:${objet}:${rangs(c).map(r => c[r]).join('-')}`, ui: debut ? 'choix' : 'pave', answer: n,
    prompt: `Combien y a-t-il ${deNom(o[1][0] + 's')} ?`, say: `Combien y a-t-il ${deNom(o[1][0] + 's')} ?${rap && ' ' + rap}`,
    ...(debut ? { choices: qcm(rng, choix(n), [...faux, n + 3].map(choix)) } : {}),
    hint: indice(o, c, { rangees: col.rangees, desordre }), explain: pourquoi(o, c, col), data: { objet, ...col, rappel: rap } };
};

/* ================= PRÉPARER UN COLIS ================= */
const TOUCHES = 17;                                     /* paquets à prendre, au plus */
const preparer = (tire, sans) => ({ rng }) => {
  const objet = rng.pick(IDS), o = OBJETS[objet];
  let c;
  do { c = tire(rng); } while (dessins(c) > TOUCHES || valeur(c) < 11);
  const n = valeur(c), prises = rangs(c), haut = prises[0], [gros, moyen] = [o[haut * 10], o[haut][0]], quoi = nb(n, o[1][0]);
  const prompt = sans ? `Sans ${gros[0]} de ${fmtNum(haut * 10)}, prépare ${quoi}.` : `Prépare un colis de ${quoi}.`;
  return { id: `${n}:${objet}:${sans ? 's' + haut * 10 : 'c'}`, ui: 'geste', answer: n, prompt, say: `${prompt} ${rappel(o, Object.fromEntries(prises.map(r => [r, 1])))}`,
    hint: sans ? `${nb(10, moyen)} de ${fmtNum(haut)}, c’est déjà ${nb(haut * 10, o[1][0])}.`
      : haut === 10 ? `Cherche combien il y a de dizaines dans ${n}. ${capFirst(un(o[10][1]))} ${moyen}, c’est une dizaine.`
        : `Regarde chaque chiffre de ${fmtNum(n)} : il te dit combien de paquets prendre.${/0/.test(n) ? ' Un zéro veut dire : aucun.' : ''}`,
    explain: `${quoi}, c’est ${detail(o, c)}.`, data: { objet, n, prises, ...(sans ? { sans: haut * 10 } : {}) } };
};
const MANQUE = rng => rng.pick([() => ({ 10: rng.int(11, 14), 1: rng.int(0, 3) }), () => ({ 100: rng.int(11, 13), 10: rng.int(0, 2), 1: rng.int(0, 2) })])();

/* ================= COMBIEN DE PAQUETS PLEINS ================= */
const paquets = (tailles, de, a) => ({ rng }) => {
  const taille = rng.pick(tailles), objet = rng.pick(IDS.filter(i => !LIENS.includes(OBJETS[i][taille][0]))), o = OBJETS[objet];
  const [p, f] = o[taille], nom = o[1][0];
  let n;
  do { n = rng.int(de, a); } while (n % taille === 0 && rng.chance(0.8));
  const bon = Math.floor(n / taille), reste = n % taille;
  return { id: `${n}:${objet}:p${taille}`, ui: 'pave', answer: bon,
    prompt: `${nb(n, nom)} : combien de ${p}s de ${fmtNum(taille)} remplis-tu ?`,
    say: `Tu as ${nb(n, nom)}. Combien peux-tu remplir de ${p}s de ${fmtNum(taille)} ?`,
    hint: bon < 10 ? `Pour remplir ${un(f)} ${p}, il faut ${nb(taille, nom)}. Combien de fois est-ce possible ?`
      : `${nb(taille * 10, nom)} remplissent déjà ${nb(10, p)} : ne les oublie pas.`,
    explain: `Tu remplis ${nb(bon, p)} : ${fmtNum(bon)} fois ${nb(taille, nom)}, c’est ${fmtNum(bon * taille)}. `
      + (reste ? `Il reste ${nb(reste, nom)} : pas assez pour ${un(f)} autre ${p}.` : 'Il ne reste rien.'),
    data: { objet, n, taille } };
};

/* ================= COMPARER ================= */
/* le même nombre, autrement : 10 objets seuls à la place d'un paquet */
const pareil = (c, echange) => (echange && c[10] > 1 && c[10] + c[1] < 10 ? { ...c, 10: c[10] - 1, 1: c[1] + 10 } : { ...c });
const comparer = (tire, echange) => ({ A, rng }) => {
  const objet = rng.pick(IDS), o = OBJETS[objet], noms = rng.shuffle([rng.pick(ELLES), rng.pick(EUX)]);
  const autant = rng.chance(0.2), piege = rng.chance(0.65);
  let x, y;
  for (let i = 0; i < 60; i++) {                       /* piège : moins de dessins, mais un plus grand nombre */
    x = tire(rng); y = tire(rng);
    const ecart = valeur(x) - valeur(y);
    if (dessins(x) < 15 && dessins(y) < 15 && ecart && (rangs(x).length === 1 ? Math.abs(ecart) < 4 : !piege || ecart * (dessins(x) - dessins(y)) < 0)) break;
  }
  if (autant) y = pareil(x, echange);
  const cs = rng.shuffle([x, y]), [a, b] = cs.map(valeur), sens = A >= 0.4 && rng.chance(0.35) ? 'moins' : 'plus';
  const bon = a === b ? 'autant' : noms[(a > b) === (sens === 'plus') ? 0 : 1], rap = rappel(o, x, y), trop = cs.find(c => c[1] > 9);
  const [gros, ...suite] = rangs(x).map(r => o[r][0] + 's');
  return { id: `${a}-${b}:${objet}:${sens}`, ui: 'choix', answer: bon, prompt: `Qui a le ${sens} ${deNom(o[1][0] + 's')} ?`,
    say: `${noms[0]} et ${noms[1]} ont des ${o[1][0]}s. ${rap && rap + ' '}Qui en a le ${sens} ?`,
    choices: qcm(rng, { label: 'Ils en ont autant', value: 'autant' }, noms.map(v => ({ label: v, value: v }))),
    hint: rangs(x).length === 1 ? `Compte les ${o[1][0]}s de chacun, puis compare.`
      : trop && echange ? indice(o, { 10: 1, 1: 11 }, {})
        : `Compare d’abord les ${gros}. Si c’est pareil, compare les ${suite.join(', puis les ')} ${o[1][1] ? 'seules' : 'seuls'}.`,
    explain: `${noms[0]} en a ${fmtNum(a)}, ${noms[1]} en a ${fmtNum(b)} : ${a === b ? 'ils en ont autant' : `c’est ${bon} qui en a le ${sens}`}.`,
    data: { objet, collections: cs.map((c, i) => ({ nom: noms[i], ...collection(o, c, rng) })), sens, rappel: rap } };
};
const petits = rng => ({ 1: rng.int(3, 14) });
const dizaines = (d1, d2, u = 9) => rng => ({ 10: rng.int(d1, d2), 1: rng.int(0, rng.chance(0.4) ? u : 9) });
const centaines = rng => ({ 100: rng.int(1, 4), 10: rng.int(0, 9), 1: rng.int(0, 4) });

export const gen = moteur(axis, NOTIONS, [
  { kind: 'compter', notions: ['n20'], w: 3, make: compter('n20') },
  { kind: 'compter', notions: ['dix'], w: 1.5, make: compter('dix') },
  ...['n59', 'n100', 'n500', 'n1000', 'n5000', 'n10000'].map(p => ({ kind: 'compter', notions: [p], w: 3, make: compter(p) })),
  ...['partiel', 'echange'].map(p => ({ kind: 'compter', notions: [p], w: 1.5, make: compter(p) })),
  { kind: 'prepare', notions: ['dix'], make: preparer(TIRE.dix) },
  ...['n59', 'n100', 'n500', 'n1000', 'n5000', 'n10000'].map(p => ({ kind: 'prepare', notions: [p], w: 2, make: preparer(TIRE[p]) })),
  { kind: 'prepare', notions: ['echange'], w: 1.5, make: preparer(MANQUE, true) },
  { kind: 'combien_de_paquets', notions: ['paquets10'], w: 1.5, make: paquets([10], 20, 99) },
  { kind: 'combien_de_paquets', notions: ['paquets100'], w: 1.5, make: paquets([100], 200, 999) },
  { kind: 'combien_de_paquets', notions: ['paquets.tout'], w: 1.5, make: paquets([10, 100, 100, 1000], 1100, 4999) },
  { kind: 'combien_de_paquets', notions: ['paquets.tout', 'n10000'], w: 1.5, make: paquets([10, 100, 100, 1000], 5000, 9999) },
  { kind: 'comparer', notions: ['comparer', 'n20'], make: comparer(petits) },
  { kind: 'comparer', notions: ['comparer', 'n59'], make: comparer(dizaines(1, 5)) },
  { kind: 'comparer', notions: ['comparer', 'n100'], make: comparer(dizaines(2, 9)) },
  { kind: 'comparer', notions: ['comparer', 'partiel'], make: comparer(dizaines(1, 6, 13), true) },
  { kind: 'comparer', notions: ['comparer', 'n1000'], make: comparer(centaines) }
]);
