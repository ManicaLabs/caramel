/* v2.16 : les sept nouveaux jeux d'exercices — briques communes (js/games/exercice.js, js/games/scene.js) et accord entre chaque
   scène et les questions qu'elle dessine. Le déroulé complet se joue dans tests/harness/game.html?id=<jeu>. */
import { test, assert } from './_t.mjs';
import { readFileSync } from 'node:fs';
import { colsOf, firstSentence } from '../js/games/exercice.js';
import { mots, riche, fraction } from '../js/games/scene.js';
import { etiquette } from '../js/games/riviere.js';
import { dessin, rangees } from '../js/games/formes.js';
import { GAMES, axesOf, loadGame } from '../js/games/index.js';
import { loadGenerator } from '../js/content/index.js';
import { PHRASES, joindre } from '../js/content/fr/phrases.js';
import { OBJETS } from '../js/content/maths/denombrer.js';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import { choiceGrid } from '../js/ui/kit.js';

/* v2.18 : une notion manquée se redemande (js/core/manche.js) */
test('exercices : chaque générateur sait poser une notion précise', async () => {
  for (const id of ['boite', 'formes', 'marche', 'riviere', 'cameleon', 'jardin', 'detective', 'horloge', 'mesures', 'envolees', 'cerfs', 'epicerie', 'carnet']) for (const axis of axesOf(GAMES.find(g => g.id === id))) {
    const G = await loadGenerator(axis), rng = makeRng('notion|' + axis), vues = new Set();
    for (const A of [1, 2, 3, 4, 5]) for (let i = 0; i < 60; i++) vues.add(G.gen(A, rng, {}).notions[0]);
    assert.ok(vues.size >= (axis === 'fr.comp_ecrit' ? 3 : 7), axis + ' ' + vues.size);      /* sans texte en cours : la 1re question d'un texte */
    for (const notion of vues) for (let i = 0; i < 3; i++) assert.equal(G.gen(5, rng, { notion }).notions[0], notion);
  }
});

const NOUVEAUX = ['boite', 'formes', 'marche', 'riviere', 'cameleon', 'jardin', 'radio', 'detective', 'horloge', 'mesures', 'envolees', 'cerfs', 'epicerie', 'carnet'];
/* document minimal pour util.h() : ce qui est écrit, dans l'ordre */
const el = tag => ({ tag, kids: [], className: '', style: {}, dataset: {}, setAttribute(k, v) { if (k === 'class') this.className = v; }, addEventListener() {}, appendChild(k) { this.kids.push(k); return k; }, append(...k) { this.kids.push(...k); } });
const ecrit = n => (typeof n === 'string' ? n : n.kids ? n.kids.map(ecrit).join('') : n.text ?? n.textContent ?? '');
function avecDocument(fn) {
  const avant = globalThis.document;
  globalThis.document = { createElement: el, createElementNS: (ns, t) => el(t), createTextNode: t => ({ text: String(t) }) };
  try { return fn(); } finally { if (avant === undefined) delete globalThis.document; else globalThis.document = avant; }
}
/* toutes les questions d'un jeu : chaque compétence, chaque type, plusieurs niveaux */
async function* questions(id, n = 12) {
  const jeu = GAMES.find(g => g.id === id);
  for (const axis of axesOf(jeu)) {
    const G = await loadGenerator(axis);
    for (const kind of G.KINDS) for (const A of [0, 1, 2, 3, 4.4, 5.6]) {
      const rng = makeRng(axis + kind + A);
      for (let i = 0; i < n; i++) yield G.gen(A, rng, { kind });
    }
  }
}

test('première phrase et colonnes des réponses', () => {
  assert.equal(firstSentence('C’est un nom. Les autres sont des verbes.'), 'C’est un nom.');
  assert.equal(firstSentence(frTypo('On peut dire : « C’est le chat qui dort. » Le sujet est « le chat ».')), frTypo('On peut dire : « C’est le chat qui dort. »'));
  assert.equal(firstSentence('sans point'), 'sans point');
  assert.equal(firstSentence(frTypo('À « qui est-ce qui ? », on répond « moi », donc « je ». Le sujet est « je ».')), frTypo('À « qui est-ce qui ? », on répond « moi », donc « je ».'));
  assert.deepEqual([colsOf(4, 2), colsOf(4, 6), colsOf(4, 30), colsOf(3, 5), colsOf(3, 9), colsOf(2, 9)], [4, 2, 1, 3, 1, 2]);
});

/* v2.19 : la bonne réponse, souvent la plus longue, s'écrivait seule en petit */
test('grille de choix : toutes les réponses à la même taille', () => avecDocument(() => {
  Object.assign(globalThis.document, { head: { appendChild() {}, append() {} }, querySelector: () => null, getElementById: () => null, addEventListener() {} });
  const avec = l => choiceGrid(l.map(label => ({ label, value: label }))).buttons.map(b => /is-long/.test(b.className));
  assert.deepEqual(avec(['histoires amusante', 'histoire amusante', 'histoires amusantes']), [true, true, true]);
  assert.deepEqual(avec(['un chat', 'des chats']), [false, false]);
}));

test('phrases en jetons : mêmes espaces que la banque ; fractions empilées, milliers compris', () => avecDocument(() => {
  for (const p of PHRASES) assert.equal(mots(p.mots).map(ecrit).join(''), joindre(p.mots), p.texte);
  assert.equal(riche('3 + 4/10').map(ecrit).join('|'), '3 + |4/10410|');                     /* lecteur d'écran, puis dessin */
  assert.equal(ecrit(fraction('3\u202F704', '1\u202F000')), ecrit(riche('3\u202F704/1\u202F000')[1]));
  assert.deepEqual(riche('sans fraction'), ['sans fraction']);
}));

test('chaque question a ce que son écran attend', async () => {
  const UI = { boite: ['choix', 'pave', 'tuiles', 'geste'], formes: ['choix', 'pave', 'tuiles', 'geste'], marche: ['choix', 'phrase', 'geste'], riviere: ['choix', 'phrase', 'tuiles', 'geste'],
    cameleon: ['choix', 'geste'], jardin: ['choix', 'geste'], radio: ['choix'],
    detective: ['choix', 'tuiles', 'geste'], horloge: ['choix', 'pave', 'tuiles', 'geste'], mesures: ['choix', 'phrase', 'pave', 'geste'],
    envolees: ['choix', 'tuiles'], cerfs: ['choix', 'phrase', 'tuiles', 'geste'], epicerie: ['choix', 'phrase', 'pave', 'geste'], carnet: ['choix', 'wagon', 'pave', 'geste'] };
  for (const id of NOUVEAUX) {
    let n = 0;
    for await (const it of questions(id)) {
      const ou = id + ' ' + it.key;
      n++;
      assert.ok(UI[id].includes(it.ui), ou + ' : ' + it.ui);
      for (const k of ['prompt', 'hint', 'explain']) assert.ok(typeof it[k] === 'string' && it[k], ou + ' ' + k);
      const court = firstSentence(it.explain);                              /* la bulle d'une réussite : jamais coupée au milieu d'une citation */
      assert.ok(court.split('«').length === court.split('»').length && /[.?!»]$/.test(court), ou + ' : ' + court);
      if (it.ui === 'choix') assert.equal(it.choices.filter(c => String(c.value) === String(it.answer)).length, 1, ou);
      if (it.ui === 'pave') assert.ok(Number.isFinite(it.answer) && it.answer >= 0, ou);
      if (id === 'riviere') assert.ok(etiquette(it), ou);
      if (it.kind === 'fraction' || it.kind === 'dessin') for (const d of it.data.dessins || [it.data]) assert.equal(dessin(d).split('#ff6b6b').length - 1, d.num, ou);
      if (it.axis === 'ma.denombrer') assert.ok(OBJETS[it.data.objet], ou);
      if (id === 'radio') assert.ok(it.data.sentences[it.data.clue], ou);
    }
    assert.ok(n > 100, id);
  }
});

test('le plus grand, le plus petit : l’ardoise range les réponses dans le bon ordre, fractions comprises', async () => {
  const lu = s => { const [a, b = 1] = String(s).replace(/\s/g, '').replace(',', '.').split('/'); return a / b; };
  let n = 0, fractions = 0;
  for await (const it of questions('formes', 80)) {
    const sens = { max: 1, min: -1 }[it.data.forme];
    if (!sens || !it.choices) continue;
    const r = rangees(it.choices, it.data.forme), l = r.map(x => lu(x.label));
    assert.ok(l.every((v, i) => Number.isFinite(v) && (!i || sens * (l[i - 1] - v) > 0)), it.key + ' : ' + l);
    assert.equal(String(r[0].value), String(it.answer), it.key);
    n++; if (r[0].den) fractions++;
  }
  assert.ok(n > 50 && fractions > 10, n + ', ' + fractions);
});

test('modules : contrat du registre, style présent, couleurs du ranch', async () => {
  for (const id of NOUVEAUX) {
    const m = await loadGame(id), g = GAMES.find(x => x.id === id);
    assert.equal(m.id, id); assert.equal(m.title, g.title);
    assert.deepEqual(m.css, ['css/games/exercice.css', 'css/games/' + id + '.css']);
    assert.ok(readFileSync(new URL('../' + m.css[1], import.meta.url), 'utf8').includes('--n-outline'), id);
  }
});
