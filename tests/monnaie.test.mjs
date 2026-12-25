/* La monnaie (axe ma.monnaie, « La Petite Épicerie ») — js/content/maths/monnaie.js, js/games/epicerie.js.
   Beaucoup de tirages à tous les niveaux : chaque réponse est refaite en RELISANT les étiquettes, l'ardoise et les pièces montrées (jamais
   les calculs du générateur), une seule bonne réponse par question, bornes du programme, prix vraisemblables, textes pour la voix. */
import { readFileSync } from 'node:fs';
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import { parseSpoken } from '../js/core/numbers-fr.js';
import { atLevel, FAM_RE } from '../js/content/calendar.js';
import { ARTICLES, axis, CALENDAR, FAMILIES, gen, KINDS, lettres, NOTIONS, prix, VALEURS } from '../js/content/maths/monnaie.js';
import { minimale } from '../js/content/maths/mesures.js';
import { DESSINS, sou } from '../js/games/epicerie.js';

const ITEMS = [];
for (let i = 0; i <= 56; i++) for (let s = 0; s < 40; s++) ITEMS.push(gen(i / 10, makeRng(`mo-${i}-${s}`)));
for (const kind of KINDS) for (const A of [0, 0.4, 0.8, 1.2, 1.5, 1.8, 2.1, 2.4, 2.8, 3.1, 3.5, 3.9, 4.2, 4.6, 5.6]) {
  const rng = makeRng('mo-' + kind + A);
  for (let s = 0; s < 40; s++) ITEMS.push(gen(A, rng, { kind }));
}
const de = (kind, ok = () => true) => ITEMS.filter(it => it.kind === kind && ok(it));
const somme = l => l.reduce((s, x) => s + x, 0);
const uniques = l => [...new Set(l)];

/* toutes les écritures d'une somme → centimes : « 2,05 € », « 17,00 € », « 345 centimes », « 2 euros et 5 centimes », « 1 € et 120 centimes » */
const lit = t => {
  const m = /^(?:(\d+)(?:,(\d\d))?\u00A0?(?:€| euros?))?(?: et )?(?:(\d+)\u00A0centimes?)?$/.exec(t);
  assert.ok(m && (m[1] || m[3]), 'somme illisible : ' + t);
  return 100 * Number(m[1] || 0) + Number(m[2] || 0) + Number(m[3] || 0);
};
const etiq = it => it.data.articles.map(a => lit(a.texte));
const nombres = t => [...t.matchAll(/\d+/g)].map(m => +m[0]);
/* ce que l'enfant doit trouver, en centimes, quel que soit le type de réponse */
const enCentimes = it => (it.ui === 'pave' && it.data.unite === '€' ? Math.round(it.answer * 100) : it.answer);
const premiere = s => /^.*?[.!?](?=\s|$)/su.exec(s)[0];

test('contrat : champs, clé, niveau, réponse unique', () => {
  assert.equal(axis, 'ma.monnaie');
  const uis = { compter: ['choix', 'pave'], payer: ['geste'], moins: ['geste'], rendre: ['geste', 'choix'], comparer: ['choix', 'phrase'], assez: ['choix'], ecrire: ['choix'], estimer: ['choix'], lot: ['choix'] };
  const vus = new Set();
  for (const it of ITEMS) {
    assert.ok(it.axis === axis && KINDS.includes(it.kind) && it.leitner === false);
    assert.match(it.key, new RegExp(`^ma\\.monnaie:${it.kind}:[a-z0-9:._-]+$`));
    assert.equal(it.notion, it.notions[0]);
    for (const id of it.notions) assert.ok(NOTIONS[id] && it.A >= atLevel(NOTIONS[id].at) - 1e-9, `${id} avant sa date (${it.A})`);
    assert.ok(it.A >= 0 && it.A <= 5.6 && (uis[it.kind] || ['pave']).includes(it.ui), it.key + ' ' + it.ui);
    vus.add(it.kind + it.ui);
    if (it.ui === 'choix') {
      assert.ok(it.choices.length >= 3 && it.choices.length <= 4, it.key + ' : ' + it.choices.length);
      assert.equal(uniques(it.choices.map(c => c.label)).length, it.choices.length, it.key);
      assert.equal(it.choices.filter(c => c.value === it.answer).length, 1, it.key);
    } else assert.ok(!it.choices, it.key);
    if (it.ui === 'pave') {
      assert.ok(Number.isFinite(it.answer) && it.answer > 0 && Math.abs(it.answer * 100 - Math.round(it.answer * 100)) < 1e-6, `${it.key} : ${it.answer}`);
      assert.ok(['€', 'centimes'].includes(it.data.unite) && (Number.isInteger(it.answer) || it.data.decimal === true), 'virgule sans touche virgule : ' + it.key);
      /* tapé avec deux chiffres après la virgule, comme sur l'étiquette : la réponse est reconnue */
      assert.equal(String(Number(it.answer.toFixed(2))), String(it.answer));
    }
  }
  assert.equal(uniques(ITEMS.map(it => it.kind)).length, KINDS.length);
  assert.ok(vus.size >= KINDS.length + 3);
});

test('même graine, même question ; niveaux hors bornes acceptés', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 3.8, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, 9, undefined, NaN]) assert.ok(gen(A, makeRng('h')).key);
});

test('seulement de vraies pièces et de vrais billets ; montants en centimes entiers', () => {
  assert.deepEqual([...VALEURS].sort((a, b) => a - b), [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]);
  for (const it of ITEMS) {
    const d = it.data, argent = [...(d.argent || []), ...(d.tiroir || []), ...(d.bourses || []).flatMap(b => b.argent)];
    for (const v of argent) assert.ok(VALEURS.includes(v), `${it.key} : ${v}`);
    for (const a of [...(d.articles || []), ...(d.lots || [])]) assert.ok(Number.isInteger(a.v) && a.v > 0 && ARTICLES[a.id], it.key);
    for (const a of d.articles || []) assert.equal(lit(a.texte), a.v, it.key + ' : ' + a.texte);
    if (d.tiroir) assert.ok(d.tiroir.length >= 2 && d.tiroir.length <= 9 && d.tiroir.every((v, i, l) => !i || v < l[i - 1]), it.key);
  }
});

test('compter : la somme des pièces montrées, dans l’unité demandée', () => {
  for (const it of de('compter')) {
    const s = somme(it.data.argent);
    assert.equal(enCentimes(it), s, it.key);
    assert.ok(it.data.argent.length >= 2 && it.data.argent.length <= 7 && uniques(it.data.argent).length > 1, it.key);
    if (it.choices) for (const c of it.choices) assert.equal(lit(c.label), c.value, c.label);
    if (it.A < 1) assert.ok(it.data.argent.every(v => v >= 100), it.key);
  }
  const petits = de('compter', it => it.A < 0.4 && it.choices.some(c => c.value === 100 * it.data.argent.length));
  assert.ok(petits.length > 40, 'l’erreur « compter les pièces » est proposée');
});

/* nombre de façons de payer n avec exactement k pièces, par une table : prouve la plus courte et son unicité (autre chemin que `minimale`) */
function plusCourtes(n, prises) {
  const pas = prises[prises.length - 1], N = n / pas, court = Array(N + 1).fill(Infinity), facons = Array(N + 1).fill(0);
  court[0] = 0; facons[0] = 1;
  /* par valeur, puis par montant : chaque combinaison n'est comptée qu'une fois, quel que soit l'ordre des pièces */
  for (const p of prises.map(x => x / pas)) for (let v = p; v <= N; v++) {
    const k = court[v - p] + 1;
    if (k < court[v]) { court[v] = k; facons[v] = facons[v - p]; } else if (k === court[v]) facons[v] += facons[v - p];
  }
  return { k: court[N], facons: facons[N] };
}
test('moins : une seule combinaison est la plus courte, et c’est la réponse', () => {
  assert.deepEqual([plusCourtes(400, [200, 100]), plusCourtes(600, [500, 200, 100])], [{ k: 2, facons: 1 }, { k: 2, facons: 1 }]);
  assert.equal(plusCourtes(1200, [600, 400, 200]).facons, 1);
  assert.equal(plusCourtes(800, [600, 400, 200]).facons, 2, 'la table sait voir deux façons');
  for (const it of de('moins')) {
    const l = it.answer.split('-').map(Number), v = etiq(it)[0], { k, facons } = plusCourtes(v, it.data.tiroir);
    assert.ok(somme(l) === v && l.length === k && facons === 1, `${it.key} : ${it.answer}, ${k} pièces, ${facons} façons`);
    assert.ok(l.every(x => it.data.tiroir.includes(x)) && l.length >= 3 && l.length <= 7, it.key);
    assert.equal(nombres(premiere(it.explain))[0], k, it.explain);
  }
});

test('payer : la somme demandée, refaite à partir des étiquettes ; on peut toujours la poser', () => {
  const vus = new Set();
  for (const it of de('payer')) {
    const p = etiq(it), a = it.data.articles[0], n = nombres(it.prompt)[0];
    let v = p[0];
    if (it.data.lignes) v = p[0] / nombres(it.data.lignes[0])[0] * n;
    else if (a.moitie) v = p[0] / 2;
    else if (p.length > 1) v = somme(p);
    else if (a.n) v = p[0] * n;
    vus.add(it.data.lignes ? 'prop' : a.moitie ? 'moitié' : p.length > 1 ? 'deux' : a.n ? 'fois' : 'un');
    assert.equal(it.answer, v, it.key);
    const m = minimale(v, it.data.tiroir);
    assert.ok(somme(m) === v && m.length >= 2 && m.length <= 7, it.key);
  }
  assert.equal(vus.size, 5);
});

test('rendre, reste : somme donnée moins le prix ; on avance du prix jusqu’à elle', () => {
  let deux = 0;
  for (const it of [...de('rendre'), ...de('reste')]) {
    const n = it.data.articles[0].n || 1, v = n * somme(etiq(it)), [d] = it.data.argent, s = it.data.saut;
    assert.equal(enCentimes(it), d - v, it.key);
    assert.ok(it.data.argent.length === 1 && s[0] === v && s[s.length - 1] === d && s.every((x, i) => !i || x > s[i - 1]), it.key);
    if (s.length === 3) { deux++; assert.equal(s[1] % (v % 100 ? 100 : 1000), 0, 'on passe par un nombre rond : ' + it.key); }
    if (it.data.tiroir) assert.ok(!it.data.tiroir.includes(d) && somme(minimale(d - v, it.data.tiroir)) === d - v && minimale(d - v, it.data.tiroir).length <= 9, it.key);
    if (it.choices) for (const c of it.choices) assert.equal(lit(c.label), c.value);
  }
  assert.ok(deux > 200);
  /* l'erreur du programme : 5 € − 3,68 € = 2,32 € */
  const it = de('rendre', x => x.choices && x.data.saut.length === 3)[0];
  assert.ok(it.choices.some(c => c.value === it.answer + 100));
});

test('comparer : la bourse qui vaut le plus, l’étiquette la plus haute ou la plus basse ; souvent un piège, pas toujours', () => {
  let pieges = 0, inegales = 0, pareil = 0;
  for (const it of de('comparer', x => x.data.bourses)) {
    const [r, b] = it.data.bourses, R = somme(r.argent), B = somme(b.argent);
    assert.deepEqual([r.c, b.c], ['rouge', 'bleu']);
    assert.equal(it.answer, R === B ? 'pareil' : R > B ? 'rouge' : 'bleu', it.key);
    if (R === B) pareil++; else { inegales++; if ((R > B) !== (r.argent.length > b.argent.length)) pieges++; }
    assert.ok(r.argent.length !== b.argent.length && Math.max(r.argent.length, b.argent.length) <= 7, it.key);
  }
  assert.ok(pieges / inegales > 0.5 && pieges / inegales < 0.75 && pareil / (pareil + inegales) > 0.12, `${pieges}/${inegales}, pareil ${pareil}`);
  let trompeurs = 0, tous = 0;
  for (const it of de('comparer', x => !x.data.bourses)) {
    const v = etiq(it), borne = it.data.sens === 'plus' ? Math.max : Math.min;
    assert.ok(it.prompt.includes(it.data.sens + ' cher') && v.length === (it.A < 2 ? 3 : 4) && uniques(v).length === v.length, it.key);
    assert.equal(v[it.answer], borne(...v), it.key);
    tous++; if (v.map(x => x % 100)[it.answer] !== borne(...v.map(x => x % 100))) trompeurs++;
  }
  assert.ok(trompeurs === tous, 'regarder les seuls centimes ne suffit jamais');
});

test('assez : trois réponses qui s’excluent, tirées aussi souvent l’une que l’autre', () => {
  const n = { reste: 0, juste: 0, manque: 0 };
  for (const it of de('assez')) {
    const T = somme(etiq(it)), S = somme(it.data.argent);
    assert.equal(it.answer, S > T ? 'reste' : S === T ? 'juste' : 'manque', it.key);
    assert.ok(it.data.argent.length <= 7 && nombres(it.prompt)[0] === it.data.articles.length, it.key);
    n[it.answer]++;
  }
  const t = somme(Object.values(n));
  for (const x of Object.values(n)) assert.ok(x / t > 0.25, JSON.stringify(n));
});

test('écrire : une seule écriture vaut la somme de l’ardoise ; 2,05 € et 2,50 € se croisent', () => {
  const formes = new Set();
  let zero = 0;
  for (const it of de('ecrire')) {
    const montre = lit(it.data.lignes[0]), v = it.choices.map(c => lit(c.label));
    assert.equal(v.filter(x => x === montre).length, 1, `${it.key} : ${it.choices.map(c => c.label)}`);
    assert.equal(lit(it.answer), montre, it.key);
    formes.add(it.key.split(':').pop());
    if (it.key.endsWith(':mots') && montre % 100 < 10) { zero++; assert.ok(v.includes(100 * Math.floor(montre / 100) + 10 * (montre % 100)), it.key); }
    assert.equal(it.nommer, false);      /* lire les réponses à voix haute donnerait la bonne */
    if (it.key.endsWith(':lire')) assert.equal(it.say, 'Trouve la même somme.');
  }
  assert.deepEqual([...formes].sort(), ['c', 'e', 'ec', 'lire', 'mots', 'plein', 'plus', 'tc', 'zero']);
  assert.ok(zero > 30);
});

test('calculs : total, plusieurs, moitié, partage, proportion, kilogramme refaits à partir de ce qui est écrit', () => {
  const POIDS = { '500 grammes': 500, '250 grammes': 250, '2 kilogrammes': 2000, '3 kilogrammes': 3000, '1 kilogramme et demi': 1500 };
  for (const it of ITEMS) {
    const d = it.data, r = enCentimes(it);
    if (it.kind === 'total') assert.equal(r, somme(etiq(it)), it.key);
    if (it.kind === 'plusieurs') { assert.equal(r, etiq(it)[0] * nombres(it.prompt)[0], it.key); assert.equal(d.articles[0].n, nombres(it.prompt)[0]); }
    if (it.kind === 'moitie') assert.equal(2 * r, etiq(it)[0], it.key);
    if (it.kind === 'partage') { assert.equal(r * nombres(it.prompt)[0], etiq(it)[0], it.key); assert.equal(d.amis, nombres(it.prompt)[0]); }
    if (it.kind === 'prop') {
      const [n, m] = d.lignes.map(l => nombres(l)[0]);
      assert.equal(r * n, lit(d.lignes[0].split(' : ')[1]) * m, it.key);
      assert.ok(d.lignes[1].endsWith('☐') && nombres(it.prompt)[0] === m && d.articles[0].n === n, it.key);
    }
    if (it.kind === 'kilo') {
      assert.equal(r * 1000, etiq(it)[0] * POIDS[d.lignes[1].split(' : ')[0]], it.key);
      assert.equal(lit(d.lignes[0].split(' : ')[1]), etiq(it)[0]);
      assert.ok(it.prompt.includes(d.lignes[1].split(' : ')[0]), it.prompt);
    }
  }
});

test('estimer, lot : la bonne réponse se défend seule', () => {
  let tronque = 0;
  for (const it of de('estimer')) {
    const T = somme(etiq(it)) / 100, proche = [...it.choices].sort((a, b) => Math.abs(a.value - T) - Math.abs(b.value - T));
    assert.equal(proche[0].value, it.answer, it.key);
    assert.ok(Math.abs(T - it.answer) < 0.5 && Math.abs(proche[1].value - T) > 1.4, `${it.key} : ${T} ${it.choices.map(c => c.value)}`);
    if (it.choices.some(c => c.value === somme(etiq(it).map(v => Math.floor(v / 100))))) tronque++;
    for (const c of it.choices) assert.equal(c.label, `environ ${c.value}\u00A0€`);
  }
  assert.ok(tronque / de('estimer').length > 0.6);
  let pieges = 0, tous = 0;
  for (const it of de('lot')) {
    const [a, b] = it.data.lots, u = a.v / a.n, w = b.v / b.n;
    assert.equal(it.answer, u === w ? 'pareil' : u < w ? 'A' : 'B', it.key);
    assert.ok(a.id === b.id && a.n !== b.n && a.v !== b.v && [u, w].every(x => x % 10 === 0 && x >= ARTICLES[a.id][2]), it.key);
    if (u !== w) { tous++; if ((a.v < b.v) !== (u < w)) pieges++; }
  }
  assert.ok(pieges / tous > 0.5 && pieges / tous < 0.75, `${pieges}/${tous}`);
});

test('bornes du programme : euros entiers au CP, centimes au CE1 période 2, virgule à la période 3 ; prix vraisemblables', () => {
  for (const it of ITEMS) {
    const vu = [it.prompt, it.hint, it.explain, ...(it.choices || []).map(c => c.label), ...(it.data.articles || []).map(a => a.texte), ...(it.data.lignes || [])].join(' | ');
    if (/centime/.test(vu)) assert.ok(it.A >= 1.2, 'centimes trop tôt : ' + it.key);
    if (/\d,\d/.test(vu) || it.data.decimal) assert.ok(it.A >= 1.4, 'virgule trop tôt : ' + it.key);
    assert.ok(!/dixième|centième|pourcent|%/.test(vu), vu);
    if (it.A < 1.2) for (const v of [...(it.data.argent || []), ...(it.data.articles || []).map(a => a.v)]) assert.ok(v % 100 === 0 && v <= 10000, it.key);
    if (it.A < 0.4) assert.ok(somme(it.data.argent || [0]) <= 1000 && (it.data.articles || []).every(a => a.v <= 1000), it.key);
    /* un article est toujours à un prix de tous les jours (le lot et le kilogramme ont les leurs) */
    if (!it.data.lignes) for (const a of it.data.articles || []) assert.ok(a.v >= ARTICLES[a.id][2] && a.v <= ARTICLES[a.id][3], `${a.id} à ${a.texte}`);
    for (const [, dec] of vu.matchAll(/\d,(\d+)/g)) assert.equal(dec.length, 2, 'deux chiffres après la virgule : ' + vu);
  }
  for (const [id, [nom, pl, bas, haut]] of Object.entries(ARTICLES)) assert.ok(/^(le|la) /.test(nom) && !/^(le|la) /.test(pl) && bas < haut && haut <= 10000, id);
});

test('textes : longueurs, typographie ; la 1re phrase de l’explication donne la réponse ; l’indice ne la donne pas', () => {
  for (const it of ITEMS) {
    assert.ok(it.prompt.length <= 60, it.prompt);
    assert.ok(it.hint.length <= (it.ui === 'pave' ? 88 : 110), `${it.hint.length} : ${it.hint}`);
    assert.ok(it.explain.length <= (it.A < 2 && atLevel(NOTIONS[it.notion].at) < 2 ? 90 : 160), `${it.explain.length} : ${it.explain}`);
    for (const t of [it.prompt, it.say, it.hint, it.explain, it.hintSay, it.explainSay, ...(it.choices || []).map(c => c.label)]) {
      assert.ok(!/ {2}|\s$|^\s|['"]| [.,]|undefined|NaN|null|Infinity|Error/.test(t), t);
      assert.equal(frTypo(t), t, 'typographie : ' + t);
      assert.ok(!/\b(de les?|à les?|que ils?|faux|erreur|raté)\b/i.test(t), t);
      assert.ok(!/\d (€|centime)/.test(t), 'espace insécable devant l’unité : ' + t);
      for (const m of t.matchAll(/(\d+)\u00A0(centimes?)/g)) if (!/ et 1\u00A0/.test(t)) assert.equal(m[2] === 'centimes', +m[1] > 1, 'accord : ' + t);
    }
    /* la première phrase suffit à comprendre : la réponse y est */
    const p = premiere(it.explain), r = enCentimes(it);
    const attendus = it.ui === 'phrase' ? [ARTICLES[it.data.articles[it.answer].id][0]] : it.kind === 'moins' ? [String(it.answer.split('-').length)] : it.kind === 'estimer' ? [`${r}\u00A0€`]
      : it.kind === 'assez' ? [{ reste: 'Oui, il en restera', juste: 'Oui, tout juste', manque: 'Non, il en manque' }[r]] : it.kind === 'lot' ? [r === 'pareil' ? 'pareil' : 'lot ' + r]
        : it.kind === 'comparer' ? [r] : it.kind === 'ecrire' ? [it.answer] : [prix(r), `${r}\u00A0centimes`, `${r}\u00A0centime`, `${Math.floor(r / 100)}\u00A0€ et ${r % 100}\u00A0centimes`];
    assert.ok(attendus.some(x => p.includes(x)), `${it.key} : ${p}`);
    /* l'indice peut citer les nombres de la question (« Pars de 5 €, avance jusqu'à 10 € ») ou une règle (« une pièce de 2 € compte pour 2 », « 100 centimes font 1 € ») */
    const cites = [...(it.data.saut || []), 100, 200].map(v => prix(v)).concat('100\u00A0centimes');
    if (!['moins', 'comparer', 'lot', 'assez'].includes(it.kind)) for (const x of attendus) assert.ok(cites.includes(x) || !new RegExp(`(?<![\\d,])${x}`).test(it.hint), `l’indice donne la réponse : ${it.key} ${it.hint}`);
  }
});

test('explications : les calculs écrits sont justes et vont jusqu’au bout ; la case en euros, 04 et 40, les euros puis les centimes', () => {
  const vus = {}, vu = k => { vus[k] = (vus[k] || 0) + 1; }, M = '(\\d+(?:,\\d\\d)?\u00A0(?:€|centimes?))', tous = (t, re) => [...t.matchAll(new RegExp(re, 'g'))].map(m => m.slice(1));
  for (const it of ITEMS) {
    const t = it.explain, r = enCentimes(it);
    for (const [n, x, p] of tous(t, '(\\d+) fois (\\d+) font (\\d+)')) { vu('fois'); assert.equal(n * x, +p, t); }
    for (const [c, e] of tous(t, `fois \\d+ font (\\d+)\u00A0centimes(?:, donc ${M})?`)) assert.ok(c < 100 ? !e : lit(e) === +c, 'centimes laissés en route : ' + t);
    for (const [a, b, s, c, f] of tous(t, '(\\d+) plus (\\d+) font (\\d+), plus (\\d+) font (\\d+)')) { vu('plus'); assert.ok(+a + +b === +s && +s + +c === +f && f * 100 === r, t); }
    for (const [v, m] of tous(t, `la moitié de ${M}, c’est ${M}`)) { vu('moitié'); assert.equal(lit(v), 2 * lit(m), t); }
    if (it.data.saut) {
      const pas = tous(t, `${M} pour aller à`).map(x => lit(x[0])), [v] = it.data.saut;
      if (pas.length) assert.equal(somme(pas), r, t); else assert.ok(v % 10 === 0 || r < 10 || v % 100 === 0, 'le calcul est redit, pas fait : ' + t);
      if (v % 10 && pas.length && it.data.saut.length === 2) vu('dizaine');
    }
    if (it.ui === 'pave' && it.data.unite === '€' && it.answer < 1) { vu('0,30'); assert.ok(/en euros/.test(it.hint) && t.includes(prix(r)) && /on écrit 0 devant la virgule/.test(t), t); }
    if (/:(mots|lire|c|zero)$/.test(it.key)) {
      const v = lit(it.answer), c = v % 100;
      if (c && c < 10 && it.choices.some(x => lit(x.label) === v + 9 * c)) { vu('04'); assert.match(t, new RegExp(` 0${c}[,.]`), 'rien n’écarte ' + prix(v + 9 * c)); }
    }
    if (it.ui === 'phrase') {
      const v = etiq(it), bon = v[it.answer], mieux = (a, b) => (it.data.sens === 'plus' ? a > b : a < b), euros = x => Math.floor(x / 100);
      for (const [a, b] of tous(t, `${M}, c’est ${it.data.sens} que ${M}`)) { vu('euros'); assert.ok(mieux(lit(a), lit(b)) && [bon, 100 * euros(bon)].includes(lit(a)), t); }
      const pareils = v.filter((x, i) => i !== it.answer && euros(x) === euros(bon)), m = / et (?:(\d+)\u00A0centimes?, (?:plus|moins) )?que (\d+)/.exec(t);
      assert.equal(!!m, pareils.length > 0, t);
      if (m) { vu('centimes'); assert.ok((!m[1] || +m[1] === bon % 100) && mieux(bon % 100, +m[2]) && pareils.some(x => x % 100 === +m[2]), t); }
    }
  }
  assert.deepEqual(Object.keys(vus).sort(), ['0,30', '04', 'centimes', 'dizaine', 'euros', 'fois', 'moitié', 'plus'], JSON.stringify(vus));
});

test('voix : tout est dit en toutes lettres, avec les élisions ; les montants se relisent', () => {
  assert.deepEqual([370, 250, 205, 50, 5, 1, 100, 101, 2100, 8000, 120].map(lettres), ['trois euros soixante-dix', 'deux euros cinquante', 'deux euros et cinq centimes', 'cinquante centimes', 'cinq centimes', 'un centime',
    'un euro', 'un euro et un centime', 'vingt-et-un euros', 'quatre-vingts euros', 'un euro vingt']);
  assert.deepEqual([370, 400, 5, 1205].map(v => prix(v)), ['3,70\u00A0€', '4\u00A0€', '0,05\u00A0€', '12,05\u00A0€']);
  for (const it of ITEMS) {
    for (const t of [it.say, it.hintSay, it.explainSay, ...(it.choices || []).filter(c => c.dit).map(c => c.dit)]) {
      assert.ok(!/[\d€/()<>=×÷+²☐%&]/.test(t), 'illisible par la voix : ' + t);
      assert.ok(!/\b[dq]u?e une?\b/.test(t), 'élision : ' + t);
      assert.ok(!/\bun (?:pièce|bouteille|brioche|baguette|bougie|gomme|tablette|lampe|citrouille|paire|brique|pomme|carotte)/.test(t), t);
    }
    /* le prix de chaque article est dit (sauf quand il faut le lire soi-même) */
    if (it.data.articles && it.kind !== 'comparer') for (const a of it.data.articles) assert.ok(it.say.includes(lettres(a.v)), `${it.key} : ${it.say}`);
    if (it.data.articles && it.kind === 'comparer') assert.equal(it.say, it.prompt);
    assert.ok(it.hintSay && it.explainSay);
  }
  for (const v of [100, 700, 1300, 2100, 7100, 8000, 9900]) assert.equal(parseSpoken(lettres(v)), v / 100);
  /* la phrase de la réussite n'est dite qu'aux petits, et seulement si une voix parle */
  const q = o => gen(1, makeRng('voix'), o).rightSay;
  assert.ok(Array.isArray(q({ classe: 'CP' })) && Array.isArray(q({ classe: 'CE1' })) && !q({ classe: 'CE2' }) && !q({ classe: 'CP', muet: true }) && !q());
});

test('variété : 12 questions sans redite, au moins 40 questions par demi-année, des gestes à tous les niveaux', () => {
  for (let i = 0; i <= 11; i++) {
    const A = i / 2;
    for (let s = 0; s < 6; s++) {
      const rng = makeRng(`v${i}-${s}`), avoid = new Set(), sujets = new Set();
      for (let k = 0; k < 12; k++) { const it = gen(A, rng, { avoid }); assert.ok(!avoid.has(it.key), it.key); avoid.add(it.key); sujets.add(it.key.split(':')[2]); }
      assert.equal(sujets.size, 12, `A=${A} : deux fois le même sujet`);
    }
    const rng = makeRng('q' + i), cles = new Set(), types = new Map();
    let gestes = 0;
    for (let k = 0; k < 900; k++) { const it = gen(A, rng); cles.add(it.key); types.set(it.kind, (types.get(it.kind) || 0) + 1); if (it.ui === 'geste') gestes++; }
    assert.ok(cles.size >= 40, `A=${A} : ${cles.size} questions`);
    assert.ok(types.size >= (A < 0.6 ? 3 : 6), `A=${A} : ${[...types.keys()]}`);
    assert.ok(Math.max(...types.values()) < (A < 0.6 ? 500 : 360), `A=${A} : ${JSON.stringify([...types])}`);
    assert.ok(gestes > 200 && gestes < 560, `A=${A} : ${gestes} gestes sur 900`);
  }
});

test('calendrier : notions, familles, verrous ; chaque notion se redemande (3 questions, 2 réponses)', () => {
  assert.ok(CALENDAR.notions === NOTIONS && CALENDAR.families === FAMILIES);
  for (const [id, n] of Object.entries(NOTIONS)) {
    assert.match(id, FAM_RE); assert.match(n.fam, FAM_RE);
    assert.ok(FAMILIES[n.fam], n.fam); assert.ok(Number.isFinite(atLevel(n.at)) && n.note && ['bo', 'annee', 'caramel'].includes(n.src), id);
    const rng = makeRng(id), parType = new Map();
    for (let i = 0; i < 90; i++) { const it = gen(5.6, rng, { notion: id }); assert.equal(it.notions[0], id); const l = parType.get(it.kind) || new Map(); l.set(it.key, String(it.answer)); parType.set(it.kind, l); }
    for (const [k, l] of parType) assert.ok(l.size >= 3 && uniques([...l.values()]).length >= 2, `${id} ${k} : ${l.size}`);
  }
  for (const f of Object.values(FAMILIES)) assert.ok(f.child && f.adult && f.icon && !/["']/.test(f.child + f.adult));
  for (const f of Object.keys(FAMILIES)) assert.ok(Object.values(NOTIONS).some(n => n.fam === f), 'famille vide : ' + f);
  const locked = new Set(Object.keys(NOTIONS).filter(id => NOTIONS[id].fam.endsWith(':rendre'))), rng = makeRng('verrou');
  for (let i = 0; i < 200; i++) assert.ok(!gen(2.2, rng, { locked }).notions.some(id => locked.has(id)));
});

/* diamètre des vraies pièces, largeur des vrais billets, en millimètres (série Europe) */
const VRAIES = { 1: 16.25, 2: 18.75, 5: 21.25, 10: 19.75, 20: 22.25, 50: 24.25, 100: 23.25, 200: 25.75 }, VRAIS = { 500: 120, 1000: 127, 2000: 133, 5000: 140, 10000: 147, 20000: 153 };
test('pièces et billets dessinés : la valeur écrite est la bonne, les tailles se comparent comme en vrai', () => {
  assert.deepEqual([...VALEURS].sort((a, b) => a - b), Object.keys({ ...VRAIES, ...VRAIS }).map(Number));
  const large = v => +/--l:([\d.]+)/.exec(sou(v))[1], dessin = v => +/viewBox="0 0 ([\d.]+)/.exec(sou(v))[1];
  for (const v of VALEURS) {
    const [, n, u] = /<text[^>]*>(\d+)<tspan[^>]*>([€c])<\/tspan><\/text>/.exec(sou(v));
    assert.equal(n * (u === '€' ? 100 : 1), v);
    assert.ok(Math.abs(dessin(v) - 2 * large(v)) < 0.2, 'le cadre suit la taille : ' + v);
    if (v < 500) assert.equal(large(v), VRAIES[v]);
    else assert.ok(Math.abs(large(v) / large(500) - VRAIS[v] / VRAIS[500]) < 0.01 && large(v) > large(200) * 1.5, 'billet ' + v);
  }
});

test('articles : un dessin pour chacun, et tous servent', () => {
  assert.deepEqual(Object.keys(DESSINS).sort(), Object.keys(ARTICLES).sort());
  const vus = new Set(ITEMS.flatMap(it => [...(it.data.articles || []), ...(it.data.lots || [])].map(a => a.id)));
  assert.deepEqual([...vus].sort(), Object.keys(ARTICLES).sort());
});

test('modules : purs, légers, sans hasard caché ; couleur de contour commune', () => {
  const lis = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8'), src = lis('js/content/maths/monnaie.js'), css = lis('css/games/epicerie.css');
  assert.ok(!/\b(document|window|localStorage)\b|Math\.random|Date\.now/.test(src));
  for (const f of ['js/content/maths/monnaie.js', 'js/games/epicerie.js', 'css/games/epicerie.css']) assert.ok(Buffer.byteLength(lis(f)) < 60000, f);
  assert.match(css, /--n-outline/);
  /* la hauteur de la scène se lit par @container ; l'écran ne compte que pour ce qui l'entoure : le tiroir, la pastille « Pas encore appris » */
  for (const [, bloc] of css.matchAll(/@media[^{]*max-height[^{]*\{([\s\S]*?)\n\}/g)) for (const l of bloc.split('\n').filter(x => x.includes('{'))) assert.match(l, /\.ex-later|\.kit-later|\.ep-prise/, 'hauteur : @container seulement');
});
