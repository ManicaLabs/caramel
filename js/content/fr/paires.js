/* ============ RELIER DES PAIRES — type 'paires' de l'axe 'fr.vocab' (jeu « Le Jardin des mots », v2.17) ============
   Module pur : trois mots à gauche, leurs trois contraires (mots de même sens, mots de la même famille) à droite, pris dans les
   banques de vocab.js. Une seule façon de relier : deux mots d'un même DOMAINE ne sont jamais dans la même question (« jour »
   irait aussi avec « soir », « fort » avec « léger »).
   item : ui 'geste', data = { lien: 'contraire' | 'synonyme' | 'famille', gauche: [3 mots], droite: [3 mots mélangés] } ;
   answer = pour chaque mot de gauche, le rang de son mot à droite : « 2,0,1 ». Clé : 'fr.vocab:paires:<mot>:<mot>:<mot>'. */

import { capFirst, frTypo, slug } from '../../core/util.js';

/* un domaine par ligne ; un mot absent d'ici est seul dans le sien (tests/paires.test.mjs vérifie qu'aucun n'est oublié) */
export const DOMAINES = {
  contraire: `grand, haut, long, épais, large, vieux, lourd, fort, dur
jour, matin, été, avant, commencer, début, dernier, jamais, rarement, beaucoup
monter, entrer, arriver, avancer, dedans, devant, loin
content, rire, gentil, courageux, calme, bruyant
propre, mouillé, chaud
plein, remplir, ouvert, allumer
construire, accepter, perdre
rapide
facile
noir
absent
debout
s’endormir`,
  synonyme: `content, drôle, s’amuser, bizarre
beau, mince, énorme
crier, parler
finir, casser
un copain, le docteur
un bateau, une voiture
sauter, jeter, se dépêcher
malin, courageux
regarder
aimer
une forêt
trembler
tranquille
fatigué`
};
const RANGS = Object.fromEntries(Object.entries(DOMAINES).map(([k, t]) => [k, new Map(t.split('\n').flatMap((l, i) => l.split(', ').map(m => [m, i])))]));
const DIT = {
  contraire: { prompt: 'Relie les contraires.', hint: 'Commence par le mot le plus facile. Quel mot veut dire l’inverse ?', fin: 'Ce sont des contraires.' },
  synonyme: { prompt: 'Relie les mots de même sens.', hint: 'Dis une phrase avec un mot. Essaie ensuite les autres à sa place.', fin: 'Ils ont presque le même sens.' },
  famille: { prompt: 'Relie les mots de la même famille.', hint: 'Cherche le même morceau dans les deux mots.', fin: 'Chaque fois, c’est la même famille.' }
};

/* les questions à ajouter à la banque : une par mot, avec deux autres mots déjà vus à ce niveau */
export function trios(bank) {
  return Object.keys(DIT).flatMap(lien => {
    const vus = new Set(), L = bank.filter(e => e.kind === lien && !e.data.tokens && !vus.has(e.data.word) && vus.add(e.data.word));
    const domaine = e => (RANGS[lien] ? RANGS[lien].get(e.data.word) ?? e.data.word : e.data.word);
    return L.flatMap((x, i) => {
      const autres = L.filter(y => y.A <= x.A && domaine(y) !== domaine(x)), n = autres.length;
      const a = autres[(i * 5 + 1) % n], suite = autres.map((_, k) => autres[(i * 7 + 4 + k) % n]), b = a && suite.find(y => domaine(y) !== domaine(a));
      return b ? [{ kind: 'paires', notion: x.notion, A: x.A, key: 'fr.vocab:paires:' + [x, a, b].map(e => slug(e.data.word)).join(':'), sujet: slug(x.data.word), lien, trio: [x, a, b].map(e => [e.data.word, e.answer]) }] : [];
    });
  });
}
export function relie({ kind, notion, A, key, lien, trio }, rng) {
  const { prompt, hint, fin } = DIT[lien], T = trio.map(p => p.map(t => frTypo(t)));
  let ordre;
  do { ordre = rng.shuffle([0, 1, 2]); } while (ordre.join() === '0,1,2');                  /* jamais face à face tous les trois */
  return { axis: 'fr.vocab', kind, ui: 'geste', notion, notions: [notion], key, A, prompt, answer: T.map((_, i) => ordre.indexOf(i)).join(),
    hint: frTypo(hint), explain: frTypo(T.map(([a, b]) => `${capFirst(a)} et ${b}.`).join(' ') + ' ' + fin), leitner: false,
    data: { lien, gauche: T.map(p => p[0]), droite: ordre.map(i => T[i][1]) } };
}
