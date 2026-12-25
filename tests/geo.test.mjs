/* Espace et géométrie (axe ma.geo, « L'Atelier des cerfs-volants ») — js/content/maths/geo.js, geo-figures.js, js/games/cerfs.js.
   Beaucoup de tirages à tous les niveaux : chaque réponse est refaite à partir des coordonnées dessinées, par un AUTRE chemin que celui du
   générateur (Al-Kashi, Pythagore, pliage à la main, boîte que l'on roule sur son patron, tortue…), une seule bonne réponse défendable, et les
   figures non demandées nettement différentes (le même contrôle, avec une tolérance d'enfant, donne les mêmes pièces). */
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import { atLevel, FAM_RE } from '../js/content/calendar.js';
import { axis, CALENDAR, COULEURS, FAMILIES, gen, KINDS, MOTIFS, NOTIONS } from '../js/content/maths/geo.js';
import { CLASSES, FAUX, OBJETS, PATRONS, PORTRAITS, regarde, TRAITS, volume, VRAI } from '../js/content/maths/geo-figures.js';
import jeu, { bouts, cercle, empile, etapes, figure, objet, patron, piece, planche, solide, trajet, voile } from '../js/games/cerfs.js';
import { readFileSync } from 'node:fs';

const ITEMS = [];
for (let i = 0; i <= 56; i++) for (let s = 0; s < 40; s++) ITEMS.push(gen(i / 10, makeRng(`geo-${i}-${s}`)));
for (const notion of Object.keys(NOTIONS)) { const rng = makeRng('geo-' + notion); for (let s = 0; s < 60; s++) ITEMS.push(gen(Math.min(5.6, atLevel(NOTIONS[notion].at) + (s % 6) / 5), rng, { notion })); }
const de = (kind, forme) => ITEMS.filter(it => it.kind === kind && (!forme || it.data.forme === forme));
const seul = (liste, ok, it) => { const r = liste.flatMap((x, i) => (ok(x) ? [i] : [])); assert.equal(r.length, 1, `${r.length} réponses possibles : ${it.key} « ${it.prompt} »`); return r[0]; };

/* ---------- mesurer, avec nos propres règles ---------- */
const V = (a, b) => [b[0] - a[0], b[1] - a[1]], croix = (u, v) => u[0] * v[1] - u[1] * v[0], pt = (u, v) => u[0] * v[0] + u[1] * v[1], long = u => Math.hypot(...u);
const angleEn = (p, s, q) => { const a = long(V(s, p)), b = long(V(s, q)), c = long(V(p, q)); return Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - c * c) / (2 * a * b)))) * 180 / Math.PI; };
const entre = (u, v) => Math.asin(Math.min(1, Math.abs(croix(u, v)) / long(u) / long(v))) * 180 / Math.PI;   /* angle de deux droites, de 0 à 90° */
function mesure(pts) {
  if (!pts) return { n: 0, L: [], angles: [], droits: () => 0, egaux: () => 0, paires: () => 0 };
  const n = pts.length, C = pts.map((p, i) => V(p, pts[(i + 1) % n])), L = C.map(long), angles = pts.map((s, i) => angleEn(pts[(i + n - 1) % n], s, pts[(i + 1) % n]));
  return { n, L, C, angles, droits: a => angles.filter(x => Math.abs(x - 90) < a).length, egaux: l => Math.max(...L.map(x => L.filter(y => y >= x * 0.999 && y <= x * (1 + l)).length)),
    paires: a => C.reduce((s, u, i) => s + C.slice(i + 1).filter(v => entre(u, v) < a).length, 0) };
}
/* définitions du programme, inclusions comprises : (mesures, tolérance d'angle, tolérance de longueur) */
const EST = {
  disque: m => m.n === 0, triangle: m => m.n === 3, quadrilatere: m => m.n === 4, pentagone: m => m.n === 5, hexagone: m => m.n === 6,
  carre: (m, a, l) => m.n === 4 && m.droits(a) === 4 && m.egaux(l) === 4, rectangle: (m, a) => m.n === 4 && m.droits(a) === 4, losange: (m, a, l) => m.n === 4 && m.egaux(l) === 4,
  trirect: (m, a) => m.n === 3 && m.droits(a) > 0, triiso: (m, a, l) => m.n === 3 && m.egaux(l) > 1, triequi: (m, a, l) => m.n === 3 && m.egaux(l) === 3,
  trapeze: (m, a) => m.n === 4 && m.paires(a) > 0, trapezeR: (m, a) => m.n === 4 && m.paires(a) > 0 && m.droits(a) > 1,
  droits4: (m, a) => m.droits(a) === 4, droit1: (m, a) => m.droits(a) === 1, droits0: (m, a) => m.n > 0 && !m.droits(a), droits2: (m, a) => m.droits(a) === 2,
  egaux4: (m, a, l) => m.egaux(l) === 4, egaux2: (m, a, l) => m.n === 3 && m.egaux(l) === 2, para1: (m, a) => m.paires(a) === 1
};
EST.carreD = EST.carre; EST.rectangleD = EST.rectangleI = EST.rectangle; EST.losangeI = EST.losange;
const JUSTE = [0.6, 0.015], ENFANT = [13, 0.18];

test('contrat : champs, clé, niveau, réponse unique, choix différents', () => {
  assert.equal(axis, 'ma.geo');
  const uis = { figure: ['phrase'], tous: ['geste'], sommets: ['choix'], qui: ['choix'], solide: ['phrase', 'choix'], cubes: ['choix'], angle: ['phrase', 'choix'], geoplan: ['geste'], symetrie: ['geste'], axe: ['choix', 'phrase'], chemin: ['phrase', 'tuiles'], droites: ['phrase', 'choix'], patron: ['phrase'] };
  assert.deepEqual(Object.keys(uis), [...KINDS]);
  for (const it of ITEMS) {
    assert.ok(it.axis === axis && KINDS.includes(it.kind) && uis[it.kind].includes(it.ui) && it.leitner === false, it.key);
    assert.match(it.key, new RegExp(`^ma\\.geo:${it.kind}:[a-z0-9:._-]+$`));
    assert.equal(it.notion, it.notions[0]);
    for (const id of it.notions) assert.ok(NOTIONS[id] && it.A >= atLevel(NOTIONS[id].at) - 1e-9, `${id} avant sa date (${it.A})`);
    assert.ok(it.A >= 0 && it.A <= 5.6 && !JSON.stringify(it).includes('null,null') && !/NaN|undefined/.test(JSON.stringify(it)), it.key);
    if (it.ui === 'choix') {
      assert.ok(it.choices.length >= 3 && it.choices.length <= 4, it.key);
      assert.equal(new Set(it.choices.map(c => c.label)).size, it.choices.length, it.key);
      assert.equal(it.choices.filter(c => c.value === it.answer).length, 1, it.key);
    } else assert.ok(!it.choices, it.key);
    if (it.ui === 'phrase') assert.ok(Number.isInteger(it.answer) && it.answer >= 0, it.key);
    if (it.ui === 'geste') assert.ok(typeof it.answer === 'string' && it.answer, it.key);
    if (it.ui === 'tuiles') assert.deepEqual([...it.answer].sort(), [...it.data.tuiles].sort(), it.key);
  }
});

test('même graine, même question ; niveaux hors bornes acceptés', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 3.8, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, 9, undefined, NaN]) assert.ok(gen(A, makeRng('h')).key);
});

test('figures : une seule pièce convient, même pour un œil d’enfant ; dessins dans leur cadre', () => {
  const vus = new Set();
  for (const it of [...de('figure'), ...de('tous')]) {
    const { pieces, quoi } = it.data, M = pieces.map(p => mesure(p.pts)), ok = tol => M.flatMap((m, i) => (EST[quoi](m, ...tol) ? [i] : []));
    const bons = ok(JUSTE);
    assert.equal(bons.join(), String(it.answer), `${it.key} « ${it.prompt} »`);
    assert.deepEqual(ok(ENFANT), bons, `trop ressemblant : ${it.key} ${pieces.map(p => p.f)}`);
    assert.ok(it.kind === 'figure' ? bons.length === 1 : bons.length >= 2 && bons.length < pieces.length, it.key);
    assert.equal(new Set(pieces.map(p => p.c + p.m)).size, pieces.length, 'deux tissus pareils : ' + it.key);
    pieces.forEach((p, i) => {
      assert.ok(COULEURS.includes(p.c) && MOTIFS.includes(p.m) && (p.pts || p.f === 'disque'));
      if (!p.pts) return;
      for (const [x, y] of p.pts) assert.ok(x >= 6 && x <= 94 && y >= 6 && y <= 94, it.key);
      if (EST.rectangle(M[i], ...JUSTE) && !EST.carre(M[i], ...JUSTE)) assert.ok(Math.max(...M[i].L) / Math.min(...M[i].L) >= 1.3, 'presque un carré : ' + it.key);
      for (const a of M[i].angles) assert.ok(Math.abs(a - 90) < 0.6 || a <= 72.5 || a >= 103.5, `angle de ${a}° : ${it.key} ${p.f}`);
    });
    vus.add(it.kind + quoi);
  }
  for (const q of [...Object.keys(CLASSES).filter(q => !q.endsWith('I')), ...Object.keys(TRAITS)]) assert.ok(vus.has('figure' + q), 'jamais demandé : ' + q);
  /* le carré penché est là, et une fois sur deux au moins au CP */
  const carres = de('figure').filter(it => it.data.quoi === 'carre').map(it => it.data.pieces[it.answer].pts), droit = p => p.some((a, i) => Math.abs(a[1] - p[(i + 1) % 4][1]) < 0.1);
  assert.ok(carres.filter(p => !droit(p)).length / carres.length > 0.45);
  /* un carré parmi les rectangles : l'explication commence par le dire */
  for (const it of de('tous')) if (/I$/.test(it.data.quoi)) { assert.ok(it.data.pieces.some(p => p.f === 'carre') && /^Un carré est aussi un/.test(it.explain), it.explain); assert.ok(it.A >= 3.6); }
});

test('côtés, sommets, angles droits : recomptés sur le dessin', () => {
  for (const it of de('sommets')) {
    const m = mesure(it.data.pts);
    assert.equal(it.answer, it.data.quoi === 'droits' ? m.angles.filter(a => Math.abs(a - 90) < 0.6).length : m.n, it.key);
    for (const a of m.angles) assert.ok(a < 154 && (it.data.quoi !== 'droits' || Math.abs(a - 90) < 0.6 || Math.abs(a - 90) > 13), `${it.key} ${a}`);
    if (it.data.quoi === 'droits') assert.ok(it.data.pts.every((s, i, P) => croix(V(P[(i + P.length - 1) % P.length], s), V(s, P[(i + 1) % P.length])) * croix(V(P.at(-1), P[0]), V(P[0], P[1])) > 0), 'angle rentrant : ' + it.key);
    /* « plus ouvert », « plus fermé » que le coin d'une feuille : seulement s'il y en a */
    if (it.data.quoi === 'droits') for (const [mot, est] of [['ouvert', a => a > 91], ['fermé', a => a < 89]]) assert.equal(it.explain.includes(mot), m.angles.some(est), it.explain);
  }
});

/* ce que chacun PEUT être, inclusions comprises : tous les profils possibles */
const CARRE = { cotes: 4, droits: 4, egaux: 4, paires: 2 }, OBLONG = { cotes: 4, droits: 4, egaux: 2, deux: 1, pasEgaux: 1, paires: 2 }, LOS = { cotes: 4, droits: 0, egaux: 4, paires: 2 };
const TRI = [0, 1].flatMap(droits => [1, 2].map(egaux => ({ cotes: 3, droits, egaux }))).concat({ cotes: 3, droits: 0, egaux: 3 }), PARA = { cotes: 4, droits: 0, egaux: 2, deux: 1, pasEgaux: 1, paires: 2 };
const TRAP = [1, 2, 3].flatMap(egaux => [0, 2].map(droits => ({ cotes: 4, droits, egaux, paires: 1, pasEgaux: 1 }))), CUBE = { F: 6, S: 8, A: 12, carrees: 6, memes: 1 }, PAVE = [0, 2].map(carrees => ({ F: 6, S: 8, A: 12, carrees, pasCarrees: 1, pasMemes: 1 }));
const PEUT = {
  disque: [{ cotes: 0 }], carré: [CARRE], rectangle: [CARRE, OBLONG], losange: [CARRE, LOS], triangle: TRI, 'triangle rectangle': TRI.filter(t => t.droits), 'triangle isocèle': TRI.filter(t => t.egaux > 1), 'triangle équilatéral': TRI.filter(t => t.egaux > 2),
  quadrilatère: [CARRE, OBLONG, LOS, PARA, ...TRAP, { cotes: 4, paires: 0 }], pentagone: [{ cotes: 5 }], hexagone: [{ cotes: 6 }], trapèze: [CARRE, OBLONG, LOS, PARA, ...TRAP], 'trapèze rectangle': [CARRE, OBLONG, ...TRAP.filter(t => t.droits)],
  cube: [CUBE], pavé: [CUBE, ...PAVE], 'prisme droit': [CUBE, ...PAVE, { F: 5, S: 6, A: 9, triangles: 2, rectangles: 3 }], pyramide: [{ F: 5, S: 5, A: 8, triangles: 4, carrees: 1, pointe: 1 }, { F: 4, S: 4, A: 6, triangles: 4, pointe: 1 }],
  boule: [{ rond: 1 }], cylindre: [{ disques: 2 }], cône: [{ disques: 1, pointe: 1 }]
};
test('portraits : un seul choix peut avoir ces traits, inclusions comprises', () => {
  for (const it of de('qui').filter(it => it.data.texte)) {
    const { texte, traits } = it.data;
    const i = seul(it.choices, c => PEUT[c.value].some(p => Object.entries(traits).every(([k, v]) => p[k] === v)), it);
    assert.equal(it.choices[i].value, it.answer, it.key);
    for (const [k, mot] of [['cotes', 'côtés'], ['F', 'faces'], ['A', 'arêtes']]) if (traits[k]) assert.ok(new RegExp(`${traits[k]} (?:\\p{L}+ )?${mot}|Mes faces`, 'u').test(texte), texte);
    assert.ok(!texte.toLowerCase().includes(it.answer), texte);
  }
  for (const it of de('qui').filter(it => it.data.forme === 'vrai')) { assert.ok(VRAI.includes(it.answer) && it.choices.every(c => c.value === it.answer || FAUX.includes(c.value)), it.key); assert.ok(it.A >= 3.6); }
  /* « Un X est toujours un Y » : tous les profils de X sont des profils de Y */
  const toujours = s => { const [, x, y] = /^Un (.+) est toujours un (.+)\.$/.exec(s); return PEUT[x].every(p => PEUT[y].includes(p)); };
  assert.ok(VRAI.every(toujours) && !FAUX.some(toujours));
  /* l'article ne vend pas la mèche : aucun adjectif féminin dans un portrait */
  for (const [, , texte] of Object.values(PORTRAITS).flat()) assert.ok(!/je suis \p{L}+e\b/iu.test(texte), texte);
});

/* ---------- solides ---------- */
const EULER = { cube: [6, 12, 8], pave: [6, 12, 8], pyramide: [5, 8, 5], pyramide3: [4, 6, 4], tente: [5, 9, 6], barre: [5, 9, 6], debout: [5, 9, 6] };
const FAMILLE = s => ({ tente: 'prisme', barre: 'prisme', debout: 'prisme', pyramide3: 'pyramide' }[s] || s);
/* un cube est un pavé, un pavé est un prisme droit */
const CONVIENT = (demande, s) => FAMILLE(s) === demande || (demande === 'pave' && s === 'cube') || (demande === 'prisme' && ['cube', 'pave'].includes(s));
/* face vue : le tour, dans l'ordre vu de dehors, tourne dans l'autre sens une fois dessiné par-derrière (aire signée) */
function facesVues({ sommets, faces }) {
  const G = [0, 1, 2].map(k => sommets.reduce((s, p) => s + p[k], 0) / sommets.length), plan = sommets.map(([x, y, z]) => [x + 0.45 * y, -z - 0.32 * y]);
  return faces.map(f => {
    const n = [0, 0, 0], P = f.map(i => sommets[i]);   /* Newell */
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]); });
    const dehors = n.reduce((s, v, k) => s + v * (P[0][k] - G[k]), 0) > 0, tour = dehors ? f : [...f].reverse();
    return tour.reduce((s, i, k) => s + croix(plan[i], plan[tour[(k + 1) % tour.length]]), 0) < -1e-9;
  });
}
test('solides : le bon parmi les dessins, faces, arêtes et sommets comptés, ce qu’on voit et ce qui est caché', () => {
  for (const it of de('solide', 'objets')) {
    const { objets } = it.data, demande = OBJETS[objets[it.answer]][0];
    assert.equal(seul(objets, o => CONVIENT(demande, OBJETS[o][0]), it), it.answer);
    assert.equal(new Set(objets).size, objets.length);
  }
  for (const it of de('solide', 'solides')) assert.equal(seul(it.data.liste, x => CONVIENT(FAMILLE(it.data.liste[it.answer].s), x.s), it), it.answer);
  for (const [s, [F, A, S]] of Object.entries(EULER)) {
    assert.equal(F - A + S, 2);
    for (const dims of [[1, 1, 1], [2, 1, 0.8], [1, 2.4, 1], [1.4, 1.4, 1.8], [1.3, 1.8, 1.1]]) {
      const v = volume(s, dims), r = regarde(v), vues = facesVues(v);
      assert.deepEqual([v.faces.length, r.aretes.length, v.sommets.length], [F, A, S], s);
      assert.deepEqual(r.faces.map(f => f.vue), vues, s);
      assert.ok(vues.filter(Boolean).length >= 2, 'une seule face visible : ' + s);
      for (const a of r.aretes) assert.equal(a.vue, v.faces.some((f, i) => vues[i] && a.bouts.every(b => f.includes(b))), s);
      const L = r.aretes.map(a => long(V(...a.bouts.map(b => r.pts[b])))); assert.ok(Math.min(...L) > 0.12, 'arête écrasée : ' + s + L);
    }
  }
  for (const it of de('solide', 'compter')) {
    const { s, dims, quoi, caches } = it.data, k = ['faces', 'aretes', 'sommets'].indexOf(quoi), r = regarde(volume(s, dims));
    assert.equal(it.answer, EULER[s][k], it.key);
    const vus = [r.faces.filter(f => f.vue).length, r.aretes.filter(a => a.vue).length, r.vus.filter(Boolean).length][k], dit = it.explain.match(/\d+/g).map(Number);
    assert.deepEqual(/tous/.test(it.explain) ? [dit[0], dit[0], 0] : dit.length > 2 ? dit : [...dit, 1], [it.answer, vus, it.answer - vus], it.explain);
    assert.equal(caches, it.A >= 2);
  }
  const formes = { cube: [1, 1, 1] };
  for (const it of de('solide', 'nature')) {
    const { s, dims: [a, b, c], quoi } = it.data;
    if (quoi === 'cube') assert.ok(a === b && b === c && it.answer === 'des carrés' && !it.choices.some(x => /rectangle/.test(x.value)), it.key);
    if (quoi === 'pave') assert.ok(new Set([a, b, c]).size === 3 && Math.min(a / b, b / c, a / c, b / a, c / b, c / a) > 0 && [a / b, b / c, a / c].every(r => Math.max(r, 1 / r) >= 1.3) && it.answer === 'des rectangles', it.key);
    if (quoi === 'paveCarre') assert.equal(it.answer, 2 * [[a, c, b], [a, b, c], [b, c, a]].filter(([x, y]) => x === y).length, it.key);
    if (quoi === 'pyramideN') assert.equal(it.answer, volume(s, [a, b, c]).faces.filter(f => f.length === 3).length);
    formes[quoi] = 1;
  }
  assert.equal(Object.keys(formes).length, 6);
});

test('assemblages de cubes : comptés pile par pile, le cube caché aussi ; ce qu’on voit vérifié en regardant vraiment', () => {
  const oeil = [0.45, -1, 0.32];
  for (const it of de('cubes')) {
    const { h, boite } = it.data, plein = (x, y, z) => z >= 0 && (h[Math.floor(y)]?.[Math.floor(x)] ?? 0) > Math.floor(z), n = h.flat().reduce((s, v) => s + v, 0);
    h.forEach((r, y) => r.forEach((v, x) => { assert.ok((x === 0 || r[x - 1] >= v) && (y === h.length - 1 || h[y + 1][x] >= v), 'pile cachée : ' + it.key); }));
    let vus = 0;
    h.forEach((r, y) => r.forEach((v, x) => { for (let z = 0; z < v; z++) if ([[0.5, 0.5, 1], [0.5, 0, 0.5], [1, 0.5, 0.5]].some(([a, b, c]) => { for (let t = 0.01; t < 6; t += 0.02) if (plein(x + a + t * oeil[0], y + b + t * oeil[1], z + c + t * oeil[2])) return false; return true; })) vus++; }));
    const dit = it.explain.match(/\d+/g).map(Number);
    if (boite) { assert.equal(it.answer, boite[0] * boite[1] * boite[2] - n, it.key); assert.deepEqual(dit.slice(0, 3), [it.answer, boite[0] * boite[1] * boite[2], n]); assert.ok(h.length === boite[1] && h[0].length === boite[0] && Math.max(...h.flat()) === boite[2], it.key); }
    else { assert.equal(it.answer, n, it.key); assert.ok(vus < n && n >= 6 && n <= 15); assert.deepEqual(dit.length > 2 ? dit.slice(1) : [dit[1], 1], [vus, n - vus], it.explain); assert.ok(it.choices.some(c => c.value === vus), 'le nombre de cubes vus n’est pas proposé'); }
  }
});

/* ---------- angles, droites, cercle ---------- */
test('angles : un seul de la sorte demandée ; aigu sous 70°, obtus au-dessus de 110°', () => {
  const sorte = a => (a < 70 ? 'aigu' : Math.abs(a - 90) < 0.6 ? 'droit' : a > 110 ? 'obtus' : assert.fail('angle de ' + a));
  for (const it of de('angle')) {
    const S = it.data.liste.map(([p, s, q]) => sorte(angleEn(p, s, q)));
    if (it.ui === 'choix') { assert.equal(it.answer, S[0], it.key); continue; }
    const demande = /l’angle (\p{L}+)\./u.exec(it.prompt)[1];
    assert.equal(seul(S, s => s === demande, it), it.answer);
    assert.equal(new Set(S).size, 3, it.key);
  }
  /* le plus long côté n'est pas toujours le bon */
  const aigus = de('angle').filter(it => it.ui === 'phrase' && /obtus/.test(it.prompt)), taille = ([p, s, q]) => long(V(s, p)) + long(V(s, q));
  assert.ok(aigus.filter(it => it.data.liste.every(a => taille(a) <= taille(it.data.liste[it.answer]))).length / aigus.length < 0.6);
});
test('droites : une seule carte convient, les autres s’en écartent franchement ; rayon et diamètre', () => {
  for (const it of de('droites', 'cartes')) {
    const { liste, quoi } = it.data, E = liste.map(([[a, b], [c, d]]) => entre(V(a, b), V(c, d))), perp = quoi === 'perp';
    assert.equal(seul(E, e => (perp ? e > 89.4 : e < 0.6), it), it.answer);
    E.forEach((e, i) => assert.ok(i === it.answer || (perp ? e < 72 : e > 14), `${it.key} ${e}`));
    for (const [[a, b], [c, d]] of liste) {
      for (const p of [a, b, c, d]) assert.ok(p.every(v => v >= 3 && v <= 97), it.key);
      const coupe = croix(V(a, b), V(a, c)) * croix(V(a, b), V(a, d)) < 0 && croix(V(c, d), V(c, a)) * croix(V(c, d), V(c, b)) < 0, e = entre(V(a, b), V(c, d));
      assert.equal(coupe, e > 25, 'elles se coupent, ou restent loin l’une de l’autre : ' + it.key + e);
    }
  }
  for (const it of de('droites', 'cercle')) { const { donne, v } = it.data; assert.equal(donne === 'rayon' ? 2 * v : v / 2, it.answer, it.key); assert.ok(it.choices.every(c => c.label === c.value + '\u00A0cm')); assert.ok(it.prompt.includes(donne === 'rayon' ? 'diamètre' : 'rayon')); }
});

/* ---------- planche à clous : tous les bons clous, et rien qu'eux ---------- */
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, aire2 = (a, b, c) => a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]);
const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a)), direction = (a, b) => { const [x, y] = V(a, b), g = pgcd(x, y), s = x < 0 || (x === 0 && y < 0) ? -1 : 1; return [s * x / g + 0, s * y / g + 0].join(); };
const milieux = (a, c, b, d) => a[0] + c[0] === b[0] + d[0] && a[1] + c[1] === b[1] + d[1];
const CLOU = {
  rectangle: (d, [a, b, c]) => milieux(a, c, b, d) && d2(a, c) === d2(b, d), carre: (d, [a, b, c]) => milieux(a, c, b, d) && d2(a, c) === d2(b, d) && d2(a, b) === d2(b, c), losange: (d, [a, b, c]) => milieux(a, c, b, d) && d2(a, b) === d2(b, c),
  alignes: (d, [a, b]) => aire2(a, b, d) === 0, milieu: (d, [a, b]) => 4 * d2(a, d) === d2(a, b) && 4 * d2(b, d) === d2(a, b),
  trirect: (d, [a, b]) => { const [x, y, z] = [d2(a, b), d2(a, d), d2(b, d)].sort((u, v) => u - v); return aire2(a, b, d) !== 0 && x + y === z; }, isocele: (d, [a, b]) => aire2(a, b, d) !== 0 && (d2(a, d) === d2(b, d) || d2(a, d) === d2(a, b) || d2(b, d) === d2(a, b)),
  centre: (d, F, { c }) => d.join() === c.join(), rayon: (d, [c], cercle) => d2(d, cercle.c) === cercle.r2 && c.join() === cercle.c.join(), diametre: (d, [a], { c, r2 }) => d2(a, c) === r2 && d2(d, c) === r2 && d2(a, d) === 4 * r2, distance: (d, [c, a]) => d2(d, c) === d2(a, c),
  perp: (d, [a, b, c]) => { const e = [c[0] + b[0] - a[0], c[1] + b[1] - a[1]]; return d2(d, c) + d2(c, e) === d2(d, e); }, para: (d, [a, b, c]) => direction(a, b) === direction(c, d),
  trapeze: (d, [a, b, c]) => { const P = [a, b, c, d], s = P.map((p, i) => Math.sign(aire2(P[(i + 3) % 4], p, P[(i + 1) % 4]))); return s[0] !== 0 && s.every(x => x === s[0]) && (direction(a, b) === direction(c, d) || direction(b, c) === direction(a, d)); }
};
test('planche à clous : toutes les réponses exactes sont acceptées, aucune autre', () => {
  const plusieurs = {};
  for (const it of de('geoplan')) {
    const { forme, L, H, fixes, bons, cercle } = it.data, pris = new Set((/perp|para/.test(forme) ? fixes.slice(2) : fixes).map(p => p.join())), juste = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (!pris.has(x + ',' + y) && CLOU[forme]([x, y], fixes, cercle)) juste.push(x + ',' + y);
    assert.deepEqual([...bons].sort(), juste.sort(), it.key);
    assert.ok(bons.includes(it.answer) && fixes.every(([x, y]) => x >= 0 && y >= 0 && x < L && y < H) && L <= 6 && H <= 5, it.key);
    if (['trirect', 'isocele', 'trapeze', 'rayon'].includes(forme)) assert.ok(bons.length > 1, it.key);
    if (cercle) for (const k of [0, 1]) assert.ok(cercle.c[k] - Math.sqrt(cercle.r2) > -0.5 && cercle.c[k] + Math.sqrt(cercle.r2) < [L, H][k] - 0.5, 'cercle hors de la planche');
    if (forme === 'carre' || forme === 'rectangle') { const droit = fixes[0][0] === fixes[1][0] || fixes[0][1] === fixes[1][1]; assert.equal(droit, it.notion === 'ma.geo:quadrillage', it.key); if (forme === 'rectangle') assert.notEqual(d2(fixes[0], fixes[1]), d2(fixes[1], fixes[2]), 'c’est un carré : ' + it.key); }
    if (forme === 'losange') assert.notEqual(2 * d2(fixes[0], fixes[1]), d2(fixes[0], fixes[2]), 'c’est un carré : ' + it.key);
    (plusieurs[forme] ||= new Set()).add(it.answer);
  }
  assert.deepEqual(Object.keys(plusieurs).sort(), Object.keys(CLOU).sort());
  for (const [f, s] of Object.entries(plusieurs)) assert.ok(s.size >= 5, `${f} : ${s.size}`);
});

/* ---------- symétrie ---------- */
test('coloriage : chaque case a sa jumelle, à la même distance de l’axe, en face ; jamais la même figure glissée', () => {
  const c = s => [...s].map(v => Number(v) + 0.5), vus = new Set();
  for (const it of de('symetrie')) {
    const { forme, L, H, pleins, sur, cible } = it.data, T = cible.split(' ');
    assert.equal(it.answer, cible); assert.equal(new Set(T).size, pleins.length); assert.deepEqual(T, [...T].sort());
    vus.add(forme);
    if (forme === 'copie') { assert.deepEqual(T, [...pleins].sort()); assert.ok(it.A < 3 && it.notion === 'ma.geo:copier'); continue; }
    const [A, u] = { vertical: [[L / 2, 0], [0, 1]], horizontal: [[0, H / 2], [1, 0]], diagonale: [[0, 0], [1, 1]], autre: [[0, H], [1, -1]] }[forme], cote = p => croix(V(A, p), u);
    for (const p of pleins) seul(T, t => { const a = c(p), b = c(t), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return Math.abs(cote(m)) < 1e-9 && pt(V(a, b), u) === 0; }, it);
    assert.equal(new Set(pleins.map(p => Math.sign(cote(c(p))))).size, 1, 'des deux côtés de l’axe : ' + it.key);
    for (const t of T) { const [x, y] = c(t); assert.ok(x < L && y < H && Math.sign(cote([x, y])) === -Math.sign(cote(c(pleins[0]))), it.key); }
    for (const s of sur) assert.ok(cote(c(s)) === 0, it.key);
    const boite = l => { const P = l.map(c), m = [0, 1].map(k => Math.min(...P.map(p => p[k]))); return P.map(p => V(m, p).join()).sort().join(' '); };
    if (/vertical|horizontal/.test(forme) && it.A >= 3) assert.ok(pleins.every(p => Math.abs(cote(c(p))) > 0.9), 'la figure touche l’axe : ' + it.key);
    if (boite(pleins) === boite(T)) { const dx = c(T[0]), g = c([...pleins].sort()[0]); assert.ok(forme !== 'vertical' || Math.abs(dx[0] - g[0]) !== L / 2, 'il suffit de glisser : ' + it.key); }
  }
  assert.deepEqual([...vus].sort(), ['autre', 'copie', 'diagonale', 'horizontal', 'vertical']);
});
/* repliée pour de bon : des points pris le long des traits, retournés, tombent-ils sur un trait ? le plus mauvais écart */
const surTrait = (p, [a, b]) => { const u = V(a, b), t = Math.max(0, Math.min(1, pt(V(a, p), u) / pt(u, u))); return long(V(p, [a[0] + t * u[0], a[1] + t * u[1]])); };
function pli(traits, c, deg) {
  const r = deg * Math.PI / 180, n = [-Math.sin(r), Math.cos(r)]; let pire = 0;
  for (const [a, b] of traits) for (let k = 0; k <= 6; k++) { const p = [a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6], d = pt(V(c, p), n), q = [p[0] - 2 * d * n[0], p[1] - 2 * d * n[1]]; pire = Math.max(pire, Math.min(...traits.map(t => surTrait(q, t)))); }
  return pire;
}
const barycentre = traits => { const P = traits.flatMap(([a, b]) => Array.from({ length: 200 }, (_, k) => [[a[0] + (b[0] - a[0]) * (k + 0.5) / 200, a[1] + (b[1] - a[1]) * (k + 0.5) / 200], long(V(a, b))])), S = P.reduce((s, [, l]) => s + l, 0); return [0, 1].map(k => P.reduce((s, [p, l]) => s + p[k] * l, 0) / S); };
test('axes de symétrie : comptés en pliant la figure dans toutes les directions', () => {
  const deja = new Map();
  for (const it of de('axe')) {
    const { forme, traits, lignes } = it.data, c = barycentre(traits);
    if (forme === 'lignes') {
      const P = lignes.map(a => pli(traits, c, a));
      assert.equal(seul(P, p => p < 0.8, it), it.answer);
      P.forEach((p, i) => assert.ok(i === it.answer || p > 4, `presque un axe : ${it.key} ${p}`));
      for (const a of lignes) for (const b of lignes) if (a !== b) assert.ok(Math.min(Math.abs(a - b), 180 - Math.abs(a - b)) > 26, 'deux lignes trop proches : ' + it.key);
      continue;
    }
    const cle = JSON.stringify(traits);
    if (!deja.has(cle) && deja.size < 160) { const ok = Array.from({ length: 720 }, (_, i) => pli(traits, c, i / 4) < 1.2); deja.set(cle, ok.filter((x, i) => x && !ok[(i + 719) % 720]).length); }
    if (deja.has(cle)) assert.equal(it.answer, deja.get(cle), it.key + ' ' + (it.data.lettre || ''));
  }
  assert.ok(deja.size > 40, String(deja.size));
});

/* ---------- chemins ---------- */
/* tortue : [x, y, cap] ; à droite = un quart de tour dans le sens des aiguilles d'une montre */
function tortue(de, sens, phrases) {
  let [x, y] = de, [u, v] = [[0, -1], [1, 0], [0, 1], [-1, 0]][sens]; const C = [[x, y]];
  for (const p of phrases) {
    if (p === 'tourne à droite') [u, v] = [-v, u]; else if (p === 'tourne à gauche') [u, v] = [v, -u];
    else { const [, verbe, k] = /^(avance|recule) de (\d)$/.exec(p); for (let i = 0; i < k; i++) { x += verbe === 'avance' ? u : -u; y += verbe === 'avance' ? v : -v; C.push([x, y]); } }
  }
  return C;
}
const PHRASES = o => (o === 'D' ? 'tourne à droite' : o === 'G' ? 'tourne à gauche' : `${o[0] === 'A' ? 'avance' : 'recule'} de ${o[1]}`);
const rangements = l => (l.length ? [...new Set(l)].flatMap(x => { const r = [...l]; r.splice(r.indexOf(x), 1); return rangements(r).map(s => [x, ...s]); }) : [[]]);
test('chemins : la case d’arrivée refaite par une tortue ; un seul ordre des tuiles donne le chemin dessiné', () => {
  for (const it of de('chemin', 'arrivee')) {
    const { L, H, de: d, sens, ordres, chemin } = it.data, C = tortue(d, sens, ordres.map(PHRASES)), fin = C.at(-1);
    assert.deepEqual(C, chemin, it.key);
    assert.equal(it.answer, fin[1] * L + fin[0]);
    assert.ok(C.every(([x, y]) => x >= 0 && y >= 0 && x < L && y < H) && new Set(C.map(String)).size === C.length, it.key);
    const virages = ordres.filter(o => o.length < 2).length;
    assert.ok(virages <= (it.A < 1 ? 2 : 3) && ordres.length <= 7 && (it.A >= 3.8 || !ordres.some(o => o[0] === 'R')), it.key);
    assert.ok(ordres.every((o, i) => !i || (o.length < 2) !== (ordres[i - 1].length < 2)), 'deux ordres du même genre à la suite');
    assert.equal(/recule/.test(it.hint), ordres.some(o => o[0] === 'R'), it.hint);
  }
  for (const it of de('chemin', 'ordre').filter((_, i) => i < 150)) {
    const { de: d, sens, chemin, tuiles } = it.data, bon = R => JSON.stringify(tortue(d, sens, R)) === JSON.stringify(chemin), tous = rangements(tuiles);
    assert.ok(bon(it.answer) && it.answer.join() !== tuiles.join(), it.key);
    assert.equal(tous.filter(bon).length, 1, 'plusieurs rangements : ' + it.key);
    for (const t of tuiles) assert.ok(it.data.dits[t] && !/\d/.test(it.data.dits[t]));
    /* l'explication, suivie sur l'image (« deux cases vers le bas »), mène au bout du chemin */
    const pas = [...it.explain.matchAll(/(une|deux|trois) cases? vers l[ea] (\p{L}+)/gu)].map(([, n, v]) => [{ une: 1, deux: 2, trois: 3 }[n], { haut: [0, -1], droite: [1, 0], bas: [0, 1], gauche: [-1, 0] }[v]]);
    assert.deepEqual(pas.reduce(([x, y], [n, [u, v]]) => [x + n * u, y + n * v], d), chemin.at(-1), it.explain);
  }
});

/* ---------- patrons ---------- */
const voisins = (P, i, j) => { const [x, y, l, h] = P[i], [X, Y, W, H] = P[j]; if (Math.min(y + h, Y + H) > Math.max(y, Y)) { if (x + l === X) return 'droite'; if (X + W === x) return 'gauche'; } if (Math.min(x + l, X + W) > Math.max(x, X)) { if (y + h === Y) return 'bas'; if (Y + H === y) return 'haut'; } return ''; };
/* une boîte qu'on roule d'une case du patron à l'autre : sous elle, une face différente à chaque fois, de la bonne taille */
const ROULE = { droite: f => ({ sous: f.d, d: f.sur, sur: f.g, g: f.sous, a: f.a, r: f.r, dims: [f.dims[2], f.dims[1], f.dims[0]] }), gauche: f => ({ sous: f.g, g: f.sur, sur: f.d, d: f.sous, a: f.a, r: f.r, dims: [f.dims[2], f.dims[1], f.dims[0]] }),
  bas: f => ({ sous: f.a, a: f.sur, sur: f.r, r: f.sous, g: f.g, d: f.d, dims: [f.dims[0], f.dims[2], f.dims[1]] }), haut: f => ({ sous: f.r, r: f.sur, sur: f.a, a: f.sous, g: f.g, d: f.d, dims: [f.dims[0], f.dims[2], f.dims[1]] }) };
/* en collant les faces par ces bords-là (liens), la boîte se ferme-t-elle ? */
function ferme(P, dims, liens) {
  const [, , l, h] = P[0], reste = [...dims]; for (const d of [l, h]) { const i = reste.indexOf(d); if (i < 0) return false; reste.splice(i, 1); }
  const etat = { 0: { sous: 1, sur: 6, d: 2, g: 5, a: 3, r: 4, dims: [l, h, reste[0]] } }, file = [0];
  for (const i of file) for (const [a, b] of liens) for (const [u, v] of [[a, b], [b, a]]) if (u === i && !etat[v]) { etat[v] = ROULE[voisins(P, u, v)](etat[u]); file.push(v); }
  const E = P.map((_, i) => etat[i]);
  return E.every((e, i) => e && e.dims[0] === P[i][2] && e.dims[1] === P[i][3] && liens.every(([a, b]) => a !== i || /droite|gauche/.test(voisins(P, a, b)) ? true : true)) && new Set(E.map(e => e.sous)).size === 6;
}
const parmi = (l, k) => (k ? l.flatMap((x, i) => parmi(l.slice(i + 1), k - 1).map(r => [x, ...r])) : [[]]);
const contacts = P => P.flatMap((_, i) => P.flatMap((_, j) => (i < j && voisins(P, i, j) ? [[i, j]] : [])));
/* bords communs bien en face : même départ, même longueur */
const nets = P => contacts(P).every(([i, j]) => { const k = /droite|gauche/.test(voisins(P, i, j)) ? 1 : 0; return P[i][k] === P[j][k] && P[i][k + 2] === P[j][k + 2]; });
test('patrons : la boîte roulée sur le bon se ferme, sur les autres jamais (quels que soient les bords qu’on colle)', () => {
  for (const it of de('patron')) {
    const { forme, liste } = it.data, bon = liste[it.answer], dims = forme === 'cube' ? [1, 1, 1] : [...new Set(bon.flatMap(r => r.slice(2)))];
    if (dims.length === 2) dims.push(dims.find(d => bon.filter(r => r[2] === d && r[3] === d).length));
    assert.ok(bon.length === 6 && nets(bon) && contacts(bon).length === 5 && ferme(bon, dims, contacts(bon)), it.key);
    liste.forEach((P, i) => {
      P.forEach(([x, y, l, h], a) => P.forEach(([X, Y, W, H], b) => assert.ok(a === b || Math.min(x + l, X + W) <= Math.max(x, X) || Math.min(y + h, Y + H) <= Math.max(y, Y), 'deux faces se recouvrent : ' + it.key)));
      assert.ok(Math.min(...P.map(r => r[0])) === 0 && Math.min(...P.map(r => r[1])) === 0, it.key);
      if (i !== it.answer) assert.ok(P.length !== 6 || !parmi(contacts(P), 5).some(l => ferme(P, dims, l)), `deux patrons : ${it.key} ${JSON.stringify(P)}`);
    });
    assert.equal(new Set(liste.map(P => JSON.stringify(P))).size, liste.length, it.key);
  }
  assert.equal(PATRONS.cube.length, 11);
});

/* ---------- textes ---------- */
test('textes : longueurs, typographie, voix, ton ; la première phrase de l’explication dit la réponse', () => {
  const nombre = /\d+/g;
  for (const it of ITEMS) {
    const t = [it.prompt, it.hint, it.explain, it.say || '', it.data.texte || '', ...(it.choices || []).map(c => c.label)];
    for (const s of [it.prompt, it.hint, it.explain, it.say || '']) assert.equal(s, frTypo(s), s);
    assert.ok(it.prompt.length <= 60, it.prompt); assert.ok(it.hint.length <= 110, it.hint); assert.ok(it.explain.length <= 160, it.explain);
    for (const s of t) {
      assert.equal(s.replace(/[\u00A0\u202F]/g, ' '), frTypo(s).replace(/[\u00A0\u202F]/g, ' '), s);
      assert.ok(!/ {2}|'|"|\bde le\b|\bde les\b|\bà le\b|\bsi il\b|\.\.|[([\]/)]/.test(s), s);
      assert.ok(!/\b(?:faux|fausse|erreur|raté|dommage|vous)\b/i.test(s), s);
    }
    for (const s of [it.prompt, it.hint, it.explain, it.data.texte].filter(Boolean)) assert.match(s, /^[A-ZÀÉÊ«].*[.?!]$/u, s);
    assert.ok(!/\d/.test(it.say || ''), 'chiffre dans la voix : ' + it.say);
    if (it.say) assert.ok(it.say.includes(it.prompt.replace(nombre, '')) || /d’arrivée|Où arrive|dans l’ordre|droite d|dessin|cubes|Qui suis-je|mesure|cercle/.test(it.say) || /\d/.test(it.prompt), it.say);
    const debut = (/^.*?[.!?](?=\s|$)/su.exec(it.explain) || [it.explain])[0], tout = it.explain.length <= 90 ? it.explain : debut;
    if (typeof it.answer === 'number' && it.ui === 'choix') assert.ok(tout.match(nombre)?.map(Number).includes(it.answer) || (it.answer === 1 && /un seul/.test(tout)) || (it.answer === 0 && /aucun/.test(tout)), it.explain);
    else if (it.ui === 'choix') assert.ok(tout.toLowerCase().includes(it.data.forme === 'vrai' ? it.answer.split(' ')[1] : it.answer), it.explain);
    else assert.ok(tout.includes(':') || tout === it.explain, it.explain);
    if (it.ui === 'choix' && typeof it.answer === 'string') assert.ok(!it.hint.toLowerCase().includes(it.answer.toLowerCase()), 'l’indice dit la réponse : ' + it.hint);
  }
});

/* ---------- variété ---------- */
test('variété : douze questions de suite sans répétition, au moins trois sortes ; 40 questions et plus par niveau ; trois par notion', () => {
  for (let A = 0; A <= 5.6; A += 0.5) {
    const cles = new Set();
    for (let p = 0; p < 12; p++) {
      const rng = makeRng(`p${A}-${p}`), avoid = new Set(), sortes = new Set(); let t1, t2;
      for (let q = 0; q < 12; q++) { const it = gen(A, rng, { avoid, ...(t1 && t1 === t2 ? { lasse: t1 } : {}) }); assert.ok(!avoid.has(it.key), 'répétée : ' + it.key); avoid.add(it.key); cles.add(it.key); sortes.add(it.kind); [t1, t2] = [it.kind, t1]; }
      assert.ok(sortes.size >= 3, `A ${A} : ${[...sortes]}`);
    }
    assert.ok(cles.size >= 40, `A ${A} : ${cles.size}`);
  }
  for (const notion of Object.keys(NOTIONS)) {
    const cles = new Set(), rng = makeRng('n' + notion);
    for (let s = 0; s < 40; s++) { const it = gen(5, rng, { notion }); assert.equal(it.notion, notion); cles.add(it.key); }
    assert.ok(cles.size >= 3, `${notion} : ${cles.size}`);
  }
});
test('la réponse ne se devine ni à sa place, ni à sa couleur, ni à son motif', () => {
  for (const [nom, L] of [['phrase', ITEMS.filter(it => it.ui === 'phrase' && it.kind !== 'chemin')], ['choix', ITEMS.filter(it => it.ui === 'choix' && it.kind !== 'angle')]]) {
    const quatre = L.map(it => (nom === 'phrase' ? [it.answer, (it.data.pieces || it.data.objets || it.data.liste || it.data.lignes).length] : [it.choices.findIndex(c => c.value === it.answer), it.choices.length])).filter(([, n]) => n === 4);
    for (let i = 0; i < 4; i++) { const p = quatre.filter(([k]) => k === i).length / quatre.length; assert.ok(p > 0.2 && p < 0.3, `${nom} ${i} : ${p}`); }
  }
  const bonnes = de('figure').map(it => it.data.pieces[it.answer]);
  for (const c of COULEURS) assert.ok(Math.abs(bonnes.filter(p => p.c === c).length / bonnes.length - 1 / 6) < 0.05, c);
  for (const m of MOTIFS) assert.ok(Math.abs(bonnes.filter(p => p.m === m).length / bonnes.length - 1 / 3) < 0.07, m);
  /* nombres : la bonne réponse n'est pas toujours la plus petite, la plus grande ou celle du milieu */
  for (const kind of ['sommets', 'cubes', 'axe', 'droites']) {
    const R = de(kind).filter(it => it.ui === 'choix').map(it => it.choices.map(c => c.value).sort((a, b) => a - b).indexOf(it.answer));
    for (let i = 0; i < 4; i++) assert.ok(R.filter(r => r === i).length / R.length < 0.62, `${kind} : rang ${i}`);
  }
});

test('calendrier : familles, dates dans l’ordre des classes, sources ; notions gardées pour leur classe', () => {
  assert.equal(CALENDAR.notions, NOTIONS); assert.equal(CALENDAR.families, FAMILIES);
  for (const [id, n] of Object.entries(NOTIONS)) { assert.match(id, /^ma\.geo:[A-Za-z0-9_.-]+$/); assert.match(n.fam, FAM_RE); assert.ok(FAMILIES[n.fam], n.fam); assert.match(n.at, /^(CP|CE1|CE2|CM1|CM2)-P[1-5]$/); assert.equal(n.src, 'annee'); assert.ok(ITEMS.some(it => it.notion === id), id); }
  for (const [id, f] of Object.entries(FAMILIES)) { assert.ok(Object.values(NOTIONS).some(n => n.fam === id), id); assert.ok(f.child && f.adult && f.icon && !/^(du|des|de) /.test(f.child), id); }
  /* le vocabulaire arrive avec sa classe (BO 2024 et 2025) */
  for (const it of ITEMS) {
    const t = [it.prompt, it.hint, it.explain, it.data.texte || '', ...(it.choices || []).map(c => c.label)].join(' ');
    if (it.A < 1) assert.ok(!/arête|pyramide|angle droit|angles droits|milieu|centre du|losange|symétr/.test(t), t);
    if (it.A < 2) assert.ok(!/losange|rayon|diamètre|symétrie|patron|pentagone|hexagone|quadrilatère|pointillé/.test(t), t);
    if (it.A < 3) assert.ok(!/isocèle|équilatéral|parallèle|perpendiculaire|prisme/.test(t), t);
    if (it.A < 4) assert.ok(!/trapèze/.test(t), t);
  }
});

/* ---------- l'écran ---------- */
test('écran : chaque dessin suit ses données, ne montre pas la réponse avant l’heure, et compte juste à la fin', () => {
  const compte = (s, x) => s.split(x).length - 1, T = { c: 'bleu', m: 'pois' }, carreau = s => `M${s[0] * 20},${s[1] * 20}h20v20h-20Z`;
  const clous = s => [...s.matchAll(/cx="([\d.]+)" cy="([\d.]+)" r="3\.[24]"/g)].map(m => `${(m[1] - 10) / 20},${(m[2] - 10) / 20}`), propre = (s, it) => { assert.ok(!/NaN|undefined|null|Infinity/.test(s), it.key); return s; };
  for (const it of ITEMS) {
    const d = it.data, bon = it.answer;
    if (d.pieces) for (const p of d.pieces.filter(x => x.pts)) assert.deepEqual([...propre(piece(p), it).matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m => [+m[1], +m[2]]), p.pts.map(q => q.map(v => +v.toFixed(2))), it.key);
    if (it.kind === 'sommets') { assert.equal(compte(propre(figure(d.pts, T), it), '<text'), 0); assert.equal(compte(figure(d.pts, T, d.quoi), d.quoi === 'droits' ? 'cv-fin' : '<text'), bon, it.key); }
    if (d.forme === 'compter') { assert.equal(compte(propre(solide(d, '#fff', d.caches), it), '<text'), 0); assert.equal(compte(solide(d, '#fff', true, d.quoi), '<text'), bon, it.key); }
    if (it.kind === 'cubes') { const n = [...propre(empile(d.h, d.boite, true), it).matchAll(/<text[^>]*>(\d+)/g)].reduce((s, m) => s + +m[1], 0); assert.equal(d.boite ? d.boite[0] * d.boite[1] * d.boite[2] - n : n, bon, it.key); assert.ok(!empile(d.h, d.boite).includes('<text')); }
    if (d.forme === 'cercle') { const cm = v => `>${v}\u00A0cm<`; assert.ok(cercle(d).includes(cm(d.v)) && cercle(d).includes('>?<') && !cercle(d).includes(cm(bon)) && cercle(d, bon).includes(cm(bon)), it.key); }
    if (it.kind === 'patron') for (const R of d.liste) assert.equal(compte(propre(patron(R), it), 'Z'), 2 * R.length);      /* chaque face : le bord, puis les plis */
    if (it.kind === 'geoplan') { assert.ok(!clous(propre(planche(d, ''), it)).some(x => d.bons.includes(x)), 'clou déjà montré : ' + it.key); for (const x of d.bons) assert.ok(clous(propre(planche(d, x, true), it)).includes(x), it.key); }
    if (it.kind === 'symetrie') { const avant = propre(voile(d, d.forme === 'copie' ? [] : [...d.pleins, ...d.sur]), it), apres = voile(d, bon.split(' ')); for (const s of bon.split(' ')) assert.ok(!avant.includes(carreau(s)) && apres.includes(carreau(s)), it.key); }
    if (it.kind === 'chemin') {
      const K = etapes(d), [[x, y], tour] = K.at(-1);
      assert.deepEqual(K[0], [d.de, d.sens]); assert.deepEqual([x, y], d.chemin.at(-1)); assert.equal(K.length, 1 + d.ordres.reduce((s, o) => s + (+o[1] || 1), 0), it.key);
      if (d.forme === 'arrivee') assert.equal(y * d.L + x, bon);
      assert.ok(propre(trajet(d, d.chemin, K.at(-1)), it).includes(`translate(${x * 20 + 10}px, ${y * 20 + 10}px) rotate(${tour * 90}deg)`));
    }
    if (d.forme === 'lignes') { const B = bouts(d); for (const [i, a] of B.entries()) assert.ok(a.every(v => v >= 6 && v <= 94) && B.slice(0, i).every(b => long(V(a, b)) >= 17.5), `lettres trop proches : ${it.key} ${JSON.stringify(B)}`); }      /* pastilles de 46 px sur un dessin de 270 px */
  }
  for (const o of Object.keys(OBJETS)) propre(objet(o), { key: o });
});

test('écran : le module que le registre attend, le compagnon passe par le contexte, couleurs de la maison', () => {
  const js = readFileSync(new URL('../js/games/cerfs.js', import.meta.url), 'utf8'), css = readFileSync(new URL('../css/games/cerfs.css', import.meta.url), 'utf8');
  assert.equal(jeu.id, 'cerfs'); assert.equal(jeu.title, 'L’Atelier des cerfs-volants'); assert.deepEqual(jeu.axes, [axis]); assert.deepEqual(jeu.css, ['css/games/exercice.css', 'css/games/cerfs.css']);
  assert.ok(js.includes('ctx.petSVG(') && !js.includes('mountSVG(') && css.includes('--n-outline'));
});
