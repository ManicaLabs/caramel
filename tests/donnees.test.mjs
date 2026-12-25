/* v2.22 : « Le Carnet du ranch » — questions (js/content/maths/donnees.js) et dessins (js/games/carnet.js).
   Chaque réponse est refaite ici à partir de ce que l'enfant voit : les barres, le tableau, le rond, la roue, et les mots de la question. */
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import * as D from '../js/content/maths/donnees.js';
import { LINES, planSpeech } from '../js/content/voice-lines.js';
import { rond, roue, figure } from '../js/games/carnet.js';

const plat = t => t.replace(/[\u00a0\u202f]/g, ' '), somme = l => l.reduce((a, b) => a + b, 0), nombres = t => (plat(t).replace(/(\d) (?=\d{3}\b)/g, '$1').match(/\d+/g) || []).map(Number);
function* tirages(n = 40) {
  for (const kind of D.KINDS) for (let a = 0; a <= 56; a += 2) { const rng = makeRng('donnees' + kind + a); for (let i = 0; i < n; i++) yield D.gen(a / 10, rng, { kind }); }
}
const part = f => { const [a, b] = f.split('/'); return a / b; };

/* une bonne réponse par type, recalculée */
const REFAIT = {
  plus(it, d) { const v = d.serie.map(s => s.v), m = /moins/.test(it.prompt) ? Math.min(...v) : Math.max(...v), l = v.flatMap((x, i) => (x === m ? [i] : [])); assert.equal(l.length, 1, it.key); return l[0]; },
  autant(it, d) { const v = d.serie.map(s => s.v), l = v.flatMap((x, i) => (i !== d.depart && x === v[d.depart] ? [i] : [])); assert.equal(l.length, 1, it.key); assert.ok(it.prompt.includes(d.serie[d.depart].nom), it.prompt); return l[0]; },
  lire(it, d) {
    if (d.abscisse && d.dessin === 'barres') { const n = nombres(it.prompt)[0]; return /ou plus/.test(it.prompt) ? somme(d.serie.filter(s => +s.nom >= n).map(s => s.v)) : d.serie.find(s => +s.nom === n).v; }
    return nomme(it, d)[0].v;
  },
  ecart(it, d) { const [a, b] = nomme(it, d); return Math.abs(a.v - b.v); },
  tout: (it, d) => somme(d.serie.map(s => s.v)),
  barre(it, d) {
    const c = d.serie[d.trou], n = nombres(it.prompt);
    if (d.tas) { for (const s of d.serie) assert.equal(d.tas.filter(x => x === s.img).length, s.v, it.key); return d.tas.filter(x => x === c.img).length; }
    if (/en tout/.test(it.prompt)) return n[0] - somme(d.serie.filter(s => s !== c).map(s => s.v));
    if (d.dessin === 'courbe') assert.ok(plat(it.prompt).includes(plat(c.nom)), it.prompt);
    return n[n.length - 1];
  },
  case(it, d) { const [r, c] = d.table.trou; return `${d.table.cols[c]}-${d.table.rows[r]}`; },
  tableau(it, d) { const t = d.table, [[r, c]] = t.vise, nom = x => x === 'Total' || it.prompt.includes(x); assert.ok(nom(t.rows[r]) && nom(t.cols[c]), it.prompt); return t.cases[r][c]; },
  complete(it, d) {
    const t = d.table, [r, c] = t.trou, R = t.rows.length - 1, C = t.cols.length - 1, col = t.cases.map(l => l[c]), manque = (l, k) => (k === l.length - 1 ? somme(l.slice(0, -1)) : l[l.length - 1] - somme(l.slice(0, -1).filter((x, i) => i !== k)));
    assert.equal(manque(t.cases[r], c), manque(col, r), it.key + ' : la ligne et la colonne ne disent pas la même chose'); assert.ok(R > 1 && C > 1);
    return manque(col, r);
  },
  tarif(it, d) { const t = d.table, r = t.rows.findIndex(x => it.prompt.toLowerCase().startsWith(x)), [e, a] = nombres(it.prompt); assert.ok(r >= 0, it.prompt); return e * t.cases[r][0] + a * t.cases[r][1]; },
  moment(it, d) { const v = d.serie.map(s => s.v), m = /le plus chaud/.test(it.prompt) ? Math.max(...v) : nombres(it.prompt).pop(), l = v.flatMap((x, i) => (x === m ? [i] : [])); assert.equal(l.length, 1, it.key);
    assert.ok(!v.some((x, i) => i < v.length - 1 && (x - m) * (v[i + 1] - m) < 0), it.key + ' : la courbe repasse par ' + m + ', entre deux points'); return l[0]; },
  quel(it, d) { const n = somme(d.table.cases[0]), v = d.table.cases[0].map(x => x / n), l = it.choices.filter(c => c.parts.every((p, i) => p === v[i])); assert.equal(l.length, 1, it.key); for (const c of it.choices) assert.equal(somme(c.parts), 1); return l[0].value; },
  part(it, d) { const n = nombres(it.prompt)[0]; assert.equal(somme(d.serie.map(s => s.v)), n, it.key); assert.ok(Math.abs(somme(d.serie.map(s => part(s.f))) - 1) < 1e-9, it.key); for (const s of d.serie) assert.ok(Math.abs(n * part(s.f) - s.v) < 1e-9, it.key); return d.serie.find(s => plat(it.prompt).includes(s.nom + ' ?')).v; },
  hasard(it, d) { const p = d.parts.filter(x => x === d.couleur).length / d.parts.length; return p === 0 ? 'impossible' : p < 0.5 ? 'peu probable' : p === 0.5 ? 'une chance sur deux' : p < 1 ? 'probable' : 'certain'; },
  chances: (it, d) => d.parts.filter(x => x === d.couleur).length + '/' + d.parts.length,
  compare(it, d) { const [a, b] = ['A', 'B'].map(k => d.roues[k].filter(x => x === d.couleur).length / d.roues[k].length); return a > b ? 'A' : b > a ? 'B' : 'pareil'; },
  issues: (it, d) => d.table.rows.length * d.table.cols.length,
  /* refait à partir des cases du tableau et des mots de la question */
  etapes(it, d) {
    const q = plat(it.prompt), l = d.table.cases.flat().map(x => x.split(', ')), mot = /(pile|face|rouge|bleu|vert|jaune) \?$/.exec(q)?.[1];
    const va = /une fois pile et une fois face/.test(q) || /différentes/.test(q) ? ([a, b]) => a !== b : /la même couleur/.test(q) ? ([a, b]) => a === b : /deux fois/.test(q) ? x => x.every(y => y === mot) : /au moins/.test(q) ? x => x.includes(mot)
      : /mais pas/.test(q) ? ([a, b]) => q.includes('avoir ' + a) && b !== mot : /avoir (pile|face)/.test(q) ? ([a, b]) => q.includes('avoir ' + a) && b === mot : ([, b]) => b === mot;
    assert.equal(new Set(l.map(String)).size, l.length, it.key); assert.deepEqual(d.table.vise, d.table.cases.flatMap((r, i) => r.flatMap((x, j) => (va(x.split(', ')) ? [[i, j]] : []))), it.key);
    return l.filter(va).length + '/' + l.length;
  },
  proportion(it, d) { const [a, b, c] = d.note.map(nombres); assert.equal(d.note.length, 3); for (const [x, y] of [b, c]) assert.equal(a[1] * x === y * a[0], it.answer === 'oui', it.key); return a[1] * b[0] === b[1] * a[0] ? 'oui' : 'non'; },
  /* ce qui se fait en même temps ne change pas ; ce qui se compte un par un change autant de fois */
  piege(it, d) { const [a, t] = nombres(d.note[0]), [b] = nombres(it.prompt), v = /musiciens|œufs|serviettes|amis/.test(d.note[0]) ? t : t * b / a; assert.ok(![a, b].includes(v), it.key + ' : la réponse est dans la question'); return v; },
  piece(it, d) { if (!d.parts) return 'autant'; const n = c => d.parts.filter(x => x === c).length, [a, b] = [...new Set(d.parts)]; return n(a) === n(b) ? 'autant' : n(a) > n(b) ? a : b; }
};
/* les barres ou les points nommés dans la question, dans l'ordre */
function nomme(it, d) {
  const q = plat(it.prompt), l = d.serie.map(s => ({ s, i: d.abscisse ? q.search(new RegExp(`(?:semaines? |et )${s.nom}\\b`)) : q.search(new RegExp('(?<![\\p{L}\\d])' + plat(s.nom) + '(?!\\p{L})', 'u')) })).filter(x => x.i >= 0).sort((a, b) => a.i - b.i);
  assert.ok(l.length, it.prompt);
  return l.map(x => x.s);
}

test('chaque réponse se retrouve à partir du dessin et de la question', () => {
  const vus = new Map();
  for (const it of tirages()) {
    assert.equal(String(it.answer), String(REFAIT[it.kind](it, it.data)), it.key + ' : ' + it.prompt);
    if (it.choices) assert.equal(it.choices.filter(c => c.value === it.answer).length, 1, it.key);
    if (it.choices) assert.equal(new Set(it.choices.map(c => c.label)).size, it.choices.length, it.key);
    if (it.data.titre === 'La température dehors') { const v = it.data.serie.map(s => s.v); assert.ok(Math.max(...v) - Math.min(...v) <= 15, 'journée impossible : ' + it.key); }
    if (/^(chances|etapes)$/.test(it.kind)) assert.equal(new Set(it.choices.map(c => c.value.split('/')).map(([a, b]) => (a / b).toFixed(6))).size, it.choices.length, 'deux chances égales parmi les choix : ' + it.key);
    vus.set(it.kind, (vus.get(it.kind) || 0) + 1);
  }
  assert.equal(vus.size, D.KINDS.length);
});

test('textes : courts, bien écrits, jamais « 1 lapins », et l’aide ne donne pas la réponse', () => {
  for (const it of tirages(25)) {
    for (const [k, max] of [['prompt', 60], ['hint', 110], ['explain', 160]]) {
      assert.ok(it[k].length <= max, `${k} ${it[k].length} : ${it[k]}`);
      assert.equal(frTypo(it[k]), it[k], it[k]);
      assert.ok(!/\d,\d/.test(it[k]), 'nombre à virgule : ' + it[k]);
      assert.ok(!/undefined|NaN|\bde l’|\bde [aeiouéèêœ]/.test(it[k]), it[k]);
      assert.ok(!/(?<![\d,])1[\s\u00a0](?!mètre)\p{L}+s\b(?<!fois|sur)/u.test(it[k]), it[k]);
    }
    if (it.kind === 'complete' && it.answer > 200) assert.equal(it.data.titre, 'Les visiteurs du ranch', '838 poneys noirs ?');
    if (it.ui === 'pave' && it.answer > 9) assert.ok(!nombres(it.hint.replace(/«[^»]*»/g, '')).includes(it.answer), it.hint);
  }
});

test('égalités des explications : toutes justes', () => {
  let n = 0;
  for (const it of tirages(25)) for (const m of plat(it.explain).replace(/(\d) (?=\d{3}\b)/g, '$1').matchAll(/(\d+(?: [+−×÷] \d+)+) = (\d+)/g)) {
    const e = m[1].replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').split(' ');
    let v = +e[0]; const mult = e.includes('*') || e.includes('/');
    if (mult) assert.equal(e.length, 3, it.explain);
    for (let i = 1; i < e.length; i += 2) v = { '+': v + +e[i + 1], '-': v - e[i + 1], '*': v * e[i + 1], '/': v / e[i + 1] }[e[i]];
    assert.equal(v, +m[2], it.explain); n++;
  }
  assert.ok(n > 1000, String(n));
});

test('deux étapes, proportionnel ou pas : chaque réponse sort aussi souvent, et l’histoire décide', () => {
  const rng = makeRng('proportion'), n = {}, histoires = { oui: new Set(), non: new Set() }, chances = new Set();
  for (let i = 0; i < 1200; i++) {
    const p = D.gen(4.9, rng, { kind: 'proportion' }), q = D.gen(4.9, rng, { kind: 'piege' }), e = D.gen(4.9, rng, { kind: 'etapes' });
    n[p.answer] = (n[p.answer] || 0) + 1; histoires[p.answer].add(p.key.split(':')[2]);
    const non = /n’est pas proportionnel/.test(q.explain); n[non] = (n[non] || 0) + 1;
    for (const c of q.choices) assert.match(plat(c.label), c.value === 1 ? /^1 \p{L}+[^s]$/u : /^\d+ (kg|\p{L}+s)$/u);
    chances.add(e.answer);
  }
  for (const [k, v] of Object.entries(n)) assert.ok(v > 480 && v < 720, `${k} : ${v}`);
  for (const x of ['cerises', 'manege']) assert.ok(histoires.oui.has(x) && histoires.non.has(x), x + ' : l’histoire ne doit pas donner la réponse');
  assert.ok(chances.size >= 7, [...chances].join());
  assert.equal(D.gen(4.9, rng, { kind: 'issues' }).data.table.cache, true);
});

test('axes : gradués régulièrement, lisibles sur un téléphone, et jamais plus précis que l’œil', () => {
  for (const it of tirages(25)) {
    const d = it.data;
    if (d.dessin !== 'barres' && d.dessin !== 'courbe') continue;
    assert.equal(d.max % d.pas, 0, it.key); assert.ok(d.max / d.pas >= 3 && d.max / d.pas <= 15, it.key + ' ' + d.max / d.pas);
    for (const s of d.serie) { assert.ok(s.v > 0 && s.v <= d.max, it.key); assert.ok(s.v % d.pas === 0 || s.v % d.pas === d.pas / 2, `${it.key} : ${s.v} ne se lit pas sur un axe de ${d.pas} en ${d.pas}`); }
    if (it.ui !== 'geste') continue;
    assert.ok(it.answer < d.max && it.answer % d.cran === 0 && d.pas % d.cran === 0, it.key);
  }
  /* la barre à monter : l'axe est le même quelle que soit la bonne hauteur */
  const axes = new Map();
  for (const it of tirages(60)) if (it.kind === 'barre' && it.data.dessin === 'barres') { const k = [it.notions[0], it.data.pas, it.data.cran, !!it.data.tas].join(); axes.set(k, (axes.get(k) || new Set()).add(it.data.max)); }
  for (const [k, s] of axes) assert.ok(s.size <= 2, k + ' : ' + [...s]);
});

test('déterministe, et de quoi jouer longtemps sans revoir la même question', () => {
  for (const A of [0.6, 1.6, 2.6, 3.6, 4.6]) {
    const une = s => { const rng = makeRng(s); return Array.from({ length: 60 }, () => D.gen(A, rng, {}).key); };
    assert.deepEqual(une('x'), une('x'));
    assert.ok(new Set(une('y')).size >= 55, A + ' : ' + new Set(une('y')).size);
  }
});

test('voix enregistrée : tout le CP peut s’écouter, et aucune phrase du Carnet n’est de trop', () => {
  const dits = new Set();
  for (let i = 0; i < 6000; i++) {
    const A = i / 3000, it = D.gen(A, makeRng('voix' + i));
    for (const t of [it.prompt, it.hint, it.explain]) { const r = planSpeech(t); if (A < 0.9) assert.ok(r.ok, `${t} (manque : ${r.missing.join(', ')})`); for (const c of r.clips) dits.add(c.id); }
  }
  assert.deepEqual(LINES.filter(e => e.id.startsWith('carnet.') && !dits.has(e.id)).map(e => e.id), []);
});

test('dessins : une part par valeur, l’initiale sur chaque couleur, pas de nombre cassé', () => {
  for (const it of tirages(8)) {
    const d = it.data, sain = s => assert.ok(!/NaN|undefined|e-\d/.test(s), it.key);
    if (d.parts) { const s = roue(d.parts); sain(s); assert.equal(s.split('ca-part').length - 1, d.parts.length); assert.equal((s.match(/<text/g) || []).length, d.parts.length); }
    if (it.kind === 'quel') for (const c of it.choices) { const s = rond(c.parts, ['a', 'b', 'c', 'd']); sain(s); assert.equal(s.split('ca-part').length - 1, c.parts.length); }
    if (it.kind === 'case') for (const c of it.choices) sain(figure(c.forme));
  }
  assert.ok(rond([1], ['a']).includes('<circle'));                     /* une seule part : le tour complet */
});
