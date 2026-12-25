/* Grandeurs et mesures (axe ma.mesures, « La Grange aux mesures ») — js/content/maths/mesures.js, js/games/mesures.js.
   Beaucoup de tirages à tous les niveaux : chaque réponse est refaite à partir de `data` avec les unités écrites ICI, chaque
   instrument est relu sur les graduations dessinées, une seule bonne réponse par question, bornes du programme, textes pour la voix. */
import { readFileSync } from 'node:fs';
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import { atLevel, FAM_RE } from '../js/content/calendar.js';
import { MOUNTS } from '../js/content/companion-data.js';
import { agree } from '../js/content/voice-lines.js';
import { axis, gen, KINDS, NOTIONS, FAMILIES, CALENDAR, minimale, tourDe } from '../js/content/maths/mesures.js';
import { balance, cadran, DESSINS, grille, loupe, OBJETS, plan, regle, verre } from '../js/games/mesures.js';

const ITEMS = [];
for (let i = 0; i <= 56; i++) for (let s = 0; s < 40; s++) ITEMS.push(gen(i / 10, makeRng(`me-${i}-${s}`)));
for (const kind of KINDS) for (const A of [0, 0.4, 0.8, 1.1, 1.5, 1.7, 2, 2.3, 2.7, 3.1, 3.5, 3.9, 4.1, 4.5, 5.6]) {
  const rng = makeRng('me-' + kind + A);
  for (let s = 0; s < 40; s++) ITEMS.push(gen(A, rng, { kind }));
}
const de = (kind, forme) => ITEMS.filter(it => it.kind === kind && (!forme || it.data.forme === forme));

/* unités : écrites ici une seconde fois, exprès */
const VALEUR = { mm: 1, cm: 10, dm: 100, m: 1000, dam: 10000, hm: 100000, km: 1000000, mg: 1, g: 1000, kg: 1000000, t: 1e9,
  mL: 1, cL: 10, dL: 100, L: 1000, hL: 100000, 'cm²': 1, 'dm²': 100, 'm²': 10000 };
const GRANDEUR = { long: 'mm cm dm m dam hm km', masse: 'mg g kg t', eau: 'mL cL dL L hL', aire: 'cm² dm² m²' };
const grandeur = u => Object.keys(GRANDEUR).find(g => GRANDEUR[g].split(' ').includes(u));
const nombre = s => Number(String(s).replace(/[\u202F\u00A0]/g, '').replace(',', '.'));
const MESURE = /(\d[\d\u202F]*(?:,\d+)?)\u00A0(mm|cm²|cm|dm²|dm|dam|m²|mg|mL|m|hm|hL|km|kg|g|t|cL|dL|L)(?![\p{L}²])/gu;
/* « 1 m 20 cm » → 1 200 */
const valeur = s => { const m = [...s.matchAll(MESURE)]; assert.ok(m.length && s.replace(MESURE, '').trim() === '', 'illisible : ' + s); return Math.round(m.reduce((t, x) => t + nombre(x[1]) * VALEUR[x[2]], 0)); };
/* « 1 mètre et 20 centimètres », en toutes lettres et accordé */
const NOMS = { mm: 'millimètre', cm: 'centimètre', dm: 'décimètre', m: 'mètre', dam: 'décamètre', hm: 'hectomètre', km: 'kilomètre', mg: 'milligramme', g: 'gramme', kg: 'kilogramme', t: 'tonne',
  mL: 'millilitre', cL: 'centilitre', dL: 'décilitre', L: 'litre', hL: 'hectolitre', 'cm²': 'centimètre carré', 'dm²': 'décimètre carré', 'm²': 'mètre carré' };
const pluriel = u => NOMS[u].split(' ').map(w => w + 's').join(' '), nomme = (t, u) => t.includes(NOMS[u]) || t.includes(pluriel(u));
const enMots = s => [...s.matchAll(MESURE)].map(x => `${x[1]}\u00A0${nombre(x[1]) < 2 ? NOMS[x[2]] : pluriel(x[2])}`).join(', ').replace(/, ([^,]*)$/, ' et $1');

test('contrat : champs, clé, niveau, réponse unique', () => {
  assert.equal(axis, 'ma.mesures');
  for (const it of ITEMS) {
    assert.ok(it.axis === axis && KINDS.includes(it.kind) && it.leitner === false);
    assert.match(it.key, new RegExp(`^ma\\.mesures:${it.kind}:[a-z0-9:._-]+$`));
    assert.equal(it.notion, it.notions[0]);
    for (const id of it.notions) assert.ok(NOTIONS[id] && it.A >= atLevel(NOTIONS[id].at) - 1e-9, `${id} avant sa date (${it.A})`);
    assert.ok(it.A >= 0 && it.A <= 5.6);
    const uis = { compare: ['phrase', 'choix'], unite: ['choix'], regler: ['geste'], peser: ['geste'], enclos: ['geste'] }[it.kind] || ['pave'];
    assert.ok(uis.includes(it.ui), it.key + ' ' + it.ui);
    if (it.ui === 'choix') {
      assert.equal(new Set(it.choices.map(c => c.label)).size, 3, it.key);
      assert.equal(it.choices.filter(c => c.value === it.answer).length, 1, it.key);
      for (const c of it.choices) assert.ok(c.dit && !/\d\u00A0?(?:c?m|k?g)(?!\p{L})/u.test(c.dit), c.dit);
    } else assert.ok(!it.choices, it.key);
    if (it.ui === 'pave') {
      assert.ok(Number.isFinite(it.answer) && it.answer > 0 && String(it.answer).length <= 7, `${it.key} : ${it.answer}`);
      assert.equal(Number.isInteger(it.answer) || it.data.decimal === true, true, 'virgule sans touche virgule : ' + it.key);
    }
  }
});

test('même graine, même question ; niveaux hors bornes acceptés', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 3.8, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, 9, undefined, NaN]) assert.ok(gen(A, makeRng('h')).key);
});

test('comparer : le bon ruban, le bon plateau, la bonne étiquette ; le plus grand nombre écrit est souvent un piège', () => {
  for (const it of de('compare', 'rubans')) {
    const { rubans, sens, max } = it.data, n = rubans.map(r => r.n);
    assert.equal(n[it.answer], (sens === 'long' ? Math.max : Math.min)(...n), it.key);
    assert.ok(new Set(n).size === 3 && new Set(rubans.map(r => r.c)).size === 3 && rubans.every(r => r.de >= 0 && r.de + r.n <= max), it.key);
    assert.ok(it.prompt.includes(sens) && it.explain.includes('ruban ' + rubans[it.answer].c), it.explain);
  }
  let trompeurs = 0, inegaux = 0;
  for (const it of de('compare', 'paquets')) {
    const { gauche, droite, penche, sens } = it.data, lourd = penche === 'gauche' ? gauche.nom : penche === 'droite' ? droite.nom : 'pareil', leger = penche === 'gauche' ? droite.nom : penche === 'droite' ? gauche.nom : 'pareil';
    assert.equal(it.answer, sens === 'lourd' ? lourd : leger, it.key);
    if (penche && gauche.t !== droite.t) { inegaux++; if ((gauche.t > droite.t) !== (penche === 'gauche')) trompeurs++; }
  }
  assert.ok(trompeurs / inegaux > 0.5, 'le plus gros paquet est trop souvent le plus lourd');
  let pieges = 0, total = 0;
  for (const it of de('compare', 'etiquettes')) {
    const { liste, sens, objet } = it.data, v = liste.map(x => valeur(x.texte));
    assert.deepEqual(liste.map(x => x.v), v, it.key);
    assert.equal(new Set(v).size, v.length, 'deux mesures égales : ' + it.key);
    assert.equal(v[it.answer], (sens === 'max' ? Math.max : Math.min)(...v), it.key);
    assert.equal(liste.length, it.A < 2 ? 3 : 4, it.key);
    for (const x of liste) { assert.equal(x.dit, enMots(x.texte)); assert.ok(it.say.includes(x.dit), it.say); }
    assert.equal(new Set(liste.flatMap(x => [...x.texte.matchAll(MESURE)].map(m => grandeur(m[2])))).size, 1);
    assert.equal({ ruban: 'long', chemin: 'long', sac: 'masse', bidon: 'eau' }[objet], grandeur([...liste[0].texte.matchAll(MESURE)][0][2]));
    const gros = liste.map(x => Math.max(...[...x.texte.matchAll(MESURE)].map(m => nombre(m[1])))), seul = new Set(liste.map(x => [...x.texte.matchAll(MESURE)].map(m => m[2]).join())).size === 1;
    if (!seul) { total++; if (gros[it.answer] !== (sens === 'max' ? Math.max : Math.min)(...gros)) pieges++; }
  }
  assert.ok(pieges / total > 0.5, `pièges : ${pieges}/${total}`);
});

test('lire : la réponse est ce que montre l’instrument, dans l’unité demandée', () => {
  let decales = 0, entre = 0, tous = 0;
  for (const it of de('lire')) {
    const d = it.data;
    if (d.forme === 'regle') {
      assert.equal(it.answer * VALEUR[d.unite], d.a - d.de, it.key);
      assert.ok(d.de >= 0 && d.a <= d.max && (d.unite === 'mm' || (d.a % 10 === 0 && d.de % 10 === 0)), it.key);
      if (d.de) { decales++; assert.ok(it.A >= 1.2 && it.answer !== d.a / 10); }
    } else if (d.forme === 'masses') {
      assert.equal(it.answer * (d.unite === 'kg' ? 1000 : 1), d.masses.reduce((s, x) => s + x, 0), it.key);
      assert.ok(d.masses.length > 1 && d.masses.length < 5);
    } else {
      assert.equal(it.answer, d.valeur);
      assert.equal(d.valeur * VALEUR[d.unite] * d.div, d.div * d.valeur * VALEUR[d.unite]);
      assert.equal(VALEUR[d.gradue], d.div * VALEUR[d.unite], 'nombres écrits et unité demandée : ' + it.key);
      assert.ok(d.valeur > d.pas && d.valeur < d.max && Math.abs(d.valeur / d.pas - Math.round(d.valeur / d.pas)) < 1e-6, it.key);
      tous++; if (Math.abs(d.valeur / d.grand - Math.round(d.valeur / d.grand)) > 1e-6) entre++;
    }
    assert.ok(it.say.includes(pluriel(d.unite)), it.say);
  }
  assert.ok(decales > 40 && entre / tous > 0.7, `${decales} ${entre}/${tous}`);
});

test('régler, peser : la consigne et la réponse disent la même mesure ; on peut toujours la faire', () => {
  for (const it of de('regler')) {
    const d = it.data;
    if (d.forme === 'copie') { assert.equal(it.answer, d.modele.n); assert.ok(d.modele.de + d.modele.n <= d.max && it.answer > 1); continue; }
    const demande = /demi-litre/.test(it.prompt) ? 500 : valeur([...it.prompt.matchAll(MESURE)][0][0]);
    if (d.forme === 'regle') { assert.equal(it.answer, demande, it.key); assert.ok(d.cible === it.answer && it.answer % d.pas === 0 && it.answer > d.pas && d.de + it.answer <= d.max && it.answer !== d.de, it.key); }
    else { assert.equal(it.answer * VALEUR[d.gradue], demande, it.key); assert.ok(d.cible === it.answer && it.answer % d.pas === 0 && it.answer <= d.max, it.key); }
  }
  for (const it of de('peser')) {
    const { n, texte, prises } = it.data, m = minimale(n, prises);
    assert.equal(it.answer, n);
    assert.equal(valeur(texte), n * 1000, it.key);
    assert.ok(it.say.includes(enMots(texte)), it.say);
    assert.equal(m.reduce((s, x) => s + x, 0), n, 'impossible à faire : ' + it.key);
    assert.ok(m.length > 1 && m.length <= 7 && prises.length <= 5 && prises.every((p, i) => !i || p < prises[i - 1]), it.key);
  }
});

test('choisir : une seule réponse raisonnable, les autres au moins 4 fois trop grandes ou trop petites', () => {
  for (const it of de('unite')) {
    if (it.notion === 'ma.mesures:unites.m') {
      for (const c of it.choices) { assert.equal(valeur(c.label), c.value * 10, c.label); assert.equal(c.dit, enMots(c.label)); if (c.value !== it.answer) assert.ok(c.value / it.answer >= 4 || it.answer / c.value >= 4, it.key); }
      continue;
    }
    const g = grandeur(it.answer);
    for (const c of it.choices) if (c.value !== it.answer) { const r = VALEUR[c.value] / VALEUR[it.answer]; assert.ok(grandeur(c.value) !== g || r >= 10 || r <= 0.1, `${it.key} ${c.value}`); }
    assert.ok(nomme(it.explain, it.answer) && it.say.includes(it.data.phrase), it.explain);
    assert.ok(!it.data.phrase.includes('☐') && /\d$/.test(it.data.phrase), it.data.phrase);
  }
});

test('convertir : l’égalité écrite est juste une fois le trou rempli ; l’indice donne la bonne relation', () => {
  const formes = new Set();
  for (const it of de('convertir')) {
    const { avant, apres, gros, petit, k } = it.data, [gauche, droite] = avant.split('=').map(s => s.trim());
    assert.equal(k, VALEUR[gros] / VALEUR[petit]);
    const reste = droite ? valeur(droite.replace(/ (?:et|\+)$/, '')) : 0;
    assert.equal(valeur(gauche), Math.round(reste + it.answer * VALEUR[apres]), `${avant} ${it.answer} ${apres}`);
    assert.equal(!!it.data.decimal, it.key.endsWith('-virgule'), it.key);
    if (/ et$/.test(avant)) assert.ok(it.answer < k, 'le reste est trop grand : ' + it.key);
    assert.ok(nomme(it.hint, gros) && nomme(it.hint, petit), it.hint);
    assert.ok(it.answer !== 1 && !/(^|\D)0\u00A0/.test(avant), it.key);
    formes.add(it.key.split('-').pop());
  }
  assert.deepEqual([...formes].sort(), ['centiemes', 'complement', 'compose', 'dixiemes', 'envers', 'reste', 'simple', 'trois', 'virgule']);
});

/* contour recompté autrement : 4 côtés par carreau, moins 2 par paire de voisins */
const contour = p => { let n = 0; p.forEach((r, y) => [...r].forEach((c, x) => { if (c === '1') n += 4 - 2 * (r[x + 1] === '1') - 2 * ((p[y + 1] || '')[x] === '1'); })); return n; };
const connexe = p => { const cases = new Set(); p.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '0') cases.add(x + ',' + y); })); const vus = new Set(), pile = [[...cases][0]];
  while (pile.length) { const c = pile.pop(); if (!cases.has(c) || vus.has(c)) continue; vus.add(c); const [x, y] = c.split(',').map(Number); pile.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1].map(Number)); for (let i = pile.length - 4; i < pile.length; i++) pile[i] = String(pile[i]); }
  return vus.size === cases.size; };
const longueurs = pts => pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]); });

test('périmètre et aire : comptés sur le plan, ou recalculés avec les longueurs écrites ; dessin à l’échelle', () => {
  const vus = new Set();
  for (const it of [...de('perimetre'), ...de('aire')]) {
    const d = it.data;
    if (d.forme === 'carreaux') {
      assert.ok(d.plan.every(r => r.length === d.plan[0].length && r.length <= 8) && d.plan.length <= 5 && connexe(d.plan), it.key);
      const demis = [...d.plan.join('')].filter(c => /[A-D]/.test(c)).length, pleins = [...d.plan.join('')].filter(c => c === '1').length;
      if (it.kind === 'perimetre') { assert.equal(it.answer, contour(d.plan), it.key); assert.equal(tourDe(d.plan), it.answer); assert.equal(demis, 0); } else assert.equal(it.answer, pleins + demis / 2, it.key);
      vus.add(it.kind + d.unite);
      continue;
    }
    /* les longueurs non écrites (null) et cherchée ('?') se déduisent : côtés opposés d'un rectangle, quatre côtés d'un carré */
    const cotes = d.cotes.map((c, i) => (c === '?' ? it.answer : c)), n = cotes.length;
    if (d.figure === 'carre') cotes.fill(cotes[0]);
    if (d.figure === 'rectangle') { cotes[2] = cotes[0]; cotes[3] = cotes[1]; }
    assert.ok(cotes.every(c => c > 0) && n === d.pts.length, it.key);
    const L = longueurs(d.pts), e = L.map((x, i) => x / cotes[i]), tour = cotes.reduce((s, x) => s + x, 0);
    L.forEach((x, i) => assert.ok(Math.abs(cotes[i] - x * tour / L.reduce((s, y) => s + y, 0)) < 1.2, `pas à l’échelle : ${it.key} ${e}`));
    const manque = d.cotes.includes('?');
    if (it.kind === 'aire' && !manque) { assert.equal(it.answer, cotes[0] * cotes[1], it.key); assert.match(d.unite, /²$/); }
    else if (it.kind === 'aire') { assert.equal(valeur(d.connu.replace('Aire : ', '')), cotes[0] * cotes[1] * 10000, it.key); assert.equal(d.unite, 'm'); }
    else if (manque) assert.equal(valeur(d.connu.replace('Tour : ', '')), tour * 1000, it.key);
    else assert.ok(Math.abs(it.answer - tour) < 1e-9, it.key);
    assert.equal(!!d.connu, manque);
    vus.add(it.kind + d.figure + manque);
  }
  assert.ok(vus.size >= 12, [...vus].join(' '));
});

test('enclos : la solution donnée convient ; toutes les bonnes tiennent sur la grille', () => {
  for (const it of de('enclos')) {
    const { but, n, tour, L, H, solution: { l, h } } = it.data, v = (x, y) => ({ tour: 2 * (x + y), aire: x * y, deux: `${x * y}-${2 * (x + y)}` })[but];
    assert.equal(v(l, h), it.answer, it.key);
    assert.ok(l <= L && h <= H && v(1, 1) !== it.answer, it.key);
    const dit = [...it.prompt.matchAll(/\d+/g)].map(x => +x[0]);
    assert.deepEqual(dit, but === 'deux' ? [n, tour] : [it.answer], it.prompt);
    if (but === 'deux') assert.equal(`${n}-${tour}`, it.answer);
  }
});

test('bornes du programme : unités et nombres de chaque classe', () => {
  const debut = { cm: 0.4, m: 0.6, km: 1.2, kg: 1, g: 1.4, mm: 2, dm: 2.2, L: 2.4, dL: 2.4, cL: 2.4, t: 2.6, dam: 3, hm: 3, mL: 3, hL: 3, mg: 3, 'cm²': 3.6, 'm²': 4, 'dm²': 4.6 };
  for (const it of ITEMS) {
    const { v, ...d } = it.data, vu = JSON.stringify([it.prompt, d.liste ? d.liste.map(x => x.texte) : [d.texte, d.avant, d.apres, d.connu, d.unite, d.gradue], (it.choices || []).map(c => c.label)]);
    const unites = new Set([...vu.matchAll(MESURE)].map(m => m[2]).concat([d.unite, d.gradue, d.apres, ...(it.kind === 'unite' && it.choices.every(c => VALEUR[c.label]) ? it.choices.map(c => c.label) : [])]).filter(u => VALEUR[u]));
    for (const u of unites) assert.ok(it.A >= debut[u] - 1e-9, `${u} trop tôt : ${it.key} (${it.A})`);
    const n = [...vu.matchAll(MESURE)].map(m => nombre(m[1])).concat(it.ui === 'pave' ? it.answer : 0);
    assert.ok(Math.max(...n) <= (it.A < 1 ? 100 : it.A < 1.2 ? 500 : it.A < 2 ? 1000 : it.A < 2.2 ? 9000 : it.A < 3 ? 10000 : 1e5), `${it.key} (${it.A}) : ${Math.max(...n)}`);
    if (/\d,\d/.test(vu) || !Number.isInteger(it.ui === 'pave' ? it.answer : 1)) assert.ok(it.A >= 3.8, 'virgule avant la fin du CM1 : ' + it.key);
  }
});

test('textes : longueurs, typographie, unités dites en toutes lettres et accordées ; l’indice ne donne pas la réponse', () => {
  for (const it of ITEMS) {
    assert.ok(it.prompt.length <= 60, it.prompt);
    assert.ok(it.hint.length <= (it.ui === 'pave' ? 88 : 110), `${it.hint.length} : ${it.hint}`);     /* couché, l'indice partage sa colonne avec le pavé */
    assert.ok(it.explain.length <= 160, `${it.explain.length} : ${it.explain}`);
    for (const t of [it.prompt, it.say || '', it.hint, it.explain]) {
      assert.ok(!/ {2}|\s$|^\s|['"]| [.,]|undefined|NaN|null|Infinity/.test(t), t);
      assert.equal(frTypo(t), t, 'typographie : ' + t);
      assert.ok(!/\b(de les?|à les?|que une?\b|que 1\s|que ils?|faux|erreur|raté)|de hect|\btableau/i.test(t), t);
    }
    const voix = [it.say || it.prompt, it.hint, it.explain];
    for (const t of voix) {
      assert.ok(!/[/()<>=×÷+?²]\s*\d|\d[/]\d|[/<>=+²☐]/.test(t), 'illisible par la voix : ' + t);
      assert.ok(!MESURE.test(t), 'unité abrégée : ' + t);
      MESURE.lastIndex = 0;
      for (const m of t.matchAll(/(\d[\d\u202F]*(?:,\d+)?)\u00A0((?:milli|centi|déci|déca|hecto|kilo)?(?:mètre|gramme|litre)|tonne)(s?)( carrés?)?(?!\p{L})/gu)) {
        assert.equal(m[3] === 's', nombre(m[1]) >= 2, 'accord : ' + t);
        if (m[4]) assert.equal(m[4], nombre(m[1]) >= 2 ? ' carrés' : ' carré', 'accord : ' + t);
      }
      for (const m of t.matchAll(/(\d+) (carreaux?|traits?|côtés|rangées?|moitiés|centièmes?|dixièmes?|portes|lits)(?!\p{L})/gu)) assert.equal(/[sx]$/.test(m[2]), +m[1] > 1, 'accord : ' + t);
    }
    assert.ok(!/\bun tonne/.test(agree(it.explain)), it.explain);
    if (it.kind === 'unite' && it.notion !== 'ma.mesures:unites.m') { assert.ok(nomme(it.hint, it.answer) && (it.hint.match(/\p{L}+(?:mètre|gramme|litre)s?|mètre|gramme|litre|tonne/gu) || []).length > 1, 'l’indice ne parle que de la réponse : ' + it.hint); continue; }
    const bon = it.ui === 'pave' ? String(it.answer).replace('.', ',') : it.ui === 'choix' ? it.choices.find(c => c.value === it.answer).dit : it.kind === 'compare' && it.data.liste ? it.data.liste[it.answer].dit : null;      /* « 1 mètre, c'est 100 centimètres » ne montre pas un ruban d'1 m */
    if (bon && !(it.kind === 'compare' && /^1[0\u202F]*\u00A0/.test(bon))) assert.ok(!new RegExp(`(?<![\\d\\p{L},\u202F-])${bon.replace(/[.]/g, '\\$&')}(?![\\d\\p{L}\u202F-]|,\\d)`, 'iu').test(it.hint), `l’indice donne la réponse : ${it.key} ${it.hint}`);
  }
  /* un seul carreau entier : rare, donc cherché exprès */
  const demi = Array.from({ length: 900 }, (_, i) => gen(3.6, makeRng('demi-' + i), { notion: 'ma.mesures:aire.demi' }).explain).filter(t => /^1 /.test(t));
  assert.ok(demi.length > 3 && demi.every(t => t.startsWith('1 carreau entier, et ')), demi.length + ' ' + demi[0]);
});

test('vraisemblance et classe : un objet pèse ce qu’il peut peser ; l’aide connaît toutes les unités proposées ; pas de nombre au-delà de la classe', () => {
  const PLAUSIBLE = { miel: [250, 1000], citrouille: [1000, 10000], fromage: [100, 2000], sac: [0, Infinity] };
  const vus = new Set();
  for (const it of ITEMS) {
    const d = it.data;
    if (it.kind === 'peser' || d.forme === 'cadran' || d.forme === 'masses') {
      const g = it.kind === 'peser' ? d.n : it.answer * VALEUR[d.unite] / 1000, [min, max] = PLAUSIBLE[d.objet];
      assert.ok(g >= min && g <= max, `${d.objet} de ${g} g : ${it.key}`); vus.add(d.objet);
    }
    if (it.kind === 'peser') {
      assert.ok(!/fois [^,:]* et \d/.test(it.explain.split(' : ')[0]), '« 2 fois 1 kg et 50 g » se lit de deux façons : ' + it.explain);
      if (/,/.test(d.texte)) assert.ok(it.explain.includes(enMots(d.n < 1000 ? `${d.n}\u00A0g` : `${Math.floor(d.n / 1000)}\u202F${String(d.n % 1000).padStart(3, '0')}\u00A0g`)) || d.n % 1000 === 0, 'la virgule n’est pas expliquée : ' + it.explain);
    }
    if (it.kind === 'unite' && it.notion !== 'ma.mesures:unites.m') for (const c of it.choices) if (grandeur(c.value) === grandeur(it.answer)) assert.ok(nomme(it.hint, c.value), `${c.value} absent de l’aide : ${it.key} ${it.hint}`);
    if (d.forme === 'etiquettes' && it.A < 2) for (const m of (it.hint + it.explain).matchAll(/\d[\d\u202F]*/g)) assert.ok(nombre(m[0]) <= (it.A < 1 ? 100 : 1000), `trop grand pour la classe (${it.A}) : ${it.hint} ${it.explain}`);
  }
  assert.equal(vus.size, 4);
});

test('variété : 12 questions sans redite, au moins 40 questions par demi-année', () => {
  for (let i = 0; i <= 11; i++) {
    const A = i / 2;
    for (let s = 0; s < 6; s++) {
      const rng = makeRng(`v${i}-${s}`), avoid = new Set(), sujets = new Set();
      for (let k = 0; k < 12; k++) { const it = gen(A, rng, { avoid }); assert.ok(!avoid.has(it.key), it.key); avoid.add(it.key); sujets.add(it.key.split(':')[2]); }
      assert.equal(sujets.size, 12, `A=${A} : deux fois le même sujet`);
    }
    const rng = makeRng('q' + i), cles = new Set(), types = new Set();
    let gestes = 0;
    for (let k = 0; k < 900; k++) { const it = gen(A, rng); cles.add(it.key); types.add(it.kind); if (it.ui === 'geste') gestes++; }
    assert.ok(cles.size >= 40, `A=${A} : ${cles.size} questions`);
    assert.ok(types.size >= (A < 0.4 ? 2 : A < 0.6 ? 3 : 5), `A=${A} : ${[...types]}`);
    assert.ok(gestes > 120 && gestes < 500, `A=${A} : ${gestes} gestes sur 900`);
  }
});

test('calendrier : notions, familles, verrous ; chaque notion se redemande (3 questions, 2 réponses)', () => {
  assert.ok(CALENDAR.notions === NOTIONS && CALENDAR.families === FAMILIES);
  for (const [id, n] of Object.entries(NOTIONS)) {
    assert.match(id, FAM_RE); assert.match(n.fam, FAM_RE);
    assert.ok(FAMILIES[n.fam], n.fam); assert.ok(Number.isFinite(atLevel(n.at)) && n.note && n.src, id);
    const rng = makeRng(id), parType = new Map();
    for (let i = 0; i < 160; i++) { const it = gen(5.6, rng, { notion: id }); assert.equal(it.notions[0], id); const l = parType.get(it.kind) || new Map(); l.set(it.key, String(it.answer)); parType.set(it.kind, l); }
    for (const [k, l] of parType) assert.ok(l.size >= 3 && new Set(l.values()).size >= 2, `${id} ${k} : ${l.size}`);
  }
  for (const f of Object.values(FAMILIES)) assert.ok(f.child && f.adult && f.icon && !/["']/.test(f.child + f.adult));
  for (const f of Object.keys(FAMILIES)) assert.ok(Object.values(NOTIONS).some(n => n.fam === f), 'famille vide : ' + f);
  const locked = new Set(Object.keys(NOTIONS).filter(id => NOTIONS[id].fam.endsWith(':perimetre'))), rng = makeRng('verrou');
  for (let i = 0; i < 200; i++) assert.ok(!gen(2.6, rng, { locked }).notions.some(id => locked.has(id)));
});

/* ================= LES DESSINS : relus sur les graduations ================= */
const textes = svg => [...svg.matchAll(/<text x="(-?[\d.]+)" y="(-?[\d.]+)"[^>]*>([^<]*)<\/text>/g)].map(m => ({ x: +m[1], y: +m[2], t: m[3] }));
const nombres = svg => textes(svg).filter(t => /^\d[\d\u202F]*$/.test(t.t)).map(t => ({ ...t, n: nombre(t.t) }));
/* interpole une position entre les deux nombres écrits les plus éloignés */
const lit = (reperes, pos) => { const s = [...reperes].sort((a, b) => a.n - b.n), a = s[0], b = s[s.length - 1]; return a.n + (pos - a.p) * (b.n - a.n) / (b.p - a.p); };

test('la règle dessinée : les bouts de l’objet tombent sur les bonnes graduations', () => {
  for (const it of [...de('lire', 'regle'), ...de('regler', 'regle')].slice(0, 500)) {
    const d = it.data, bout = it.kind === 'lire' ? d.a : d.de + it.answer, svg = regle(d, bout), g = [...svg.matchAll(/class="me-guide" d="M(-?[\d.]+),/g)].map(m => +m[1]);
    const r = nombres(svg).map(t => ({ n: t.n, p: t.x }));
    assert.equal(r.length, d.max / 10 + 1, it.key);
    assert.equal(g.length, 2, it.key);
    assert.ok(Math.abs(lit(r, g[0]) - d.de / 10) < 0.01 && Math.abs(lit(r, g[1]) - bout / 10) < 0.01, `${it.key} : ${g.map(x => lit(r, x))}`);
    const traits = [...svg.matchAll(/M(-?[\d.]+),[\d.]+v\d/g)].map(m => +m[1]);
    assert.equal(traits.length, (d.unite === 'mm' ? d.max : d.max / 10) + 1, 'traits : ' + it.key);
  }
});
test('le cadran dessiné : l’aiguille montre la réponse', () => {
  for (const it of de('lire', 'cadran').slice(0, 400)) {
    const d = it.data, svg = cadran(d), m = /class="me-aiguille" d="M(-?[\d.]+),(-?[\d.]+)L(-?[\d.]+),(-?[\d.]+)"/.exec(svg), angle = (x, y) => Math.atan2(m[2] - y, x - m[1]);
    const r = nombres(svg).filter(t => t.n * d.div <= d.max).map(t => ({ n: t.n, p: angle(t.x, t.y - 0) }));
    assert.ok(r.length >= 3, it.key);
    const lu = lit(r, angle(+m[3], +m[4])) * d.div;
    assert.ok(Math.abs(lu - d.valeur) < d.pas * 0.35, `${it.key} : ${lu} et ${d.valeur}`);
    assert.equal((svg.match(/class="me-trait/g) || []).length, Math.round(d.max / d.pas) + 1);
    assert.ok(textes(svg).some(t => t.t === d.gradue), 'unité du cadran');
  }
});
test('le verre dessiné : le niveau de l’eau montre la réponse', () => {
  for (const it of [...de('lire', 'verre'), ...de('regler', 'verre')].slice(0, 400)) {
    const d = it.data, svg = verre(d, it.answer), y = +/class="me-niveau" d="M-?[\d.]+,(-?[\d.]+)/.exec(svg)[1], r = [...svg.matchAll(/<text x="[\d.]+" y="(-?[\d.]+)" data-y="(-?[\d.]+)"[^>]*>([\d\u202F]+)<\/text>/g)].map(m => ({ n: nombre(m[3]), p: +m[2] }));
    assert.ok(r.length >= 2, it.key);
    assert.ok(Math.abs(lit(r, y) * d.div - it.answer) < d.pas * 0.05, `${it.key} : ${lit(r, y)}`);
    assert.equal((svg.match(/class="me-trait/g) || []).length, Math.round(d.max / d.pas) + 1);
  }
});
test('le plan dessiné : chaque carreau à sa place, chaque longueur écrite à côté de son côté', () => {
  for (const it of [...de('perimetre', 'carreaux'), ...de('aire', 'carreaux')].slice(0, 300)) {
    const svg = plan(it.data), T = 30, pleins = [...svg.matchAll(/data-c="(\d+),(\d+)"/g)];
    assert.equal(pleins.length, [...it.data.plan.join('')].filter(c => c !== '0').length, it.key);
    for (const [, x, y] of pleins) assert.ok(it.data.plan[y][x] !== '0', it.key);
    /* le trait du bord fait le tour : sa longueur, en carreaux, est le périmètre (sans demi-carreaux) */
    const bord = /class="me-bord" d="([^"]+)"/.exec(svg)[1], segs = [...bord.matchAll(/M(-?[\d.]+),(-?[\d.]+)L(-?[\d.]+),(-?[\d.]+)/g)].map(m => Math.hypot(m[3] - m[1], m[4] - m[2]) / T);
    if (it.kind === 'perimetre') assert.ok(Math.abs(segs.reduce((s, x) => s + x, 0) - it.answer) < 1e-6, it.key);
  }
  for (const it of [...de('perimetre', 'cotes'), ...de('aire', 'cotes')].slice(0, 300)) {
    const ecrits = textes(plan(it.data)).map(t => t.t), attendus = it.data.cotes.filter(c => c !== null).map(c => (c === '?' ? '?' : String(c).replace('.', ',') + '\u00A0' + it.data.unite.replace('²', ''))).concat(it.data.connu || []);
    assert.deepEqual(ecrits, attendus, it.key);
  }
  for (const it of de('enclos').slice(0, 100)) { const { l, h } = it.data.solution; assert.equal((grille(it.data, l, h).match(/data-c="/g) || []).length, l * h, it.key); }
});
test('dessins : un par objet du générateur ; animaux connus ; la balance penche du bon côté', () => {
  for (const it of ITEMS) {
    const d = it.data;
    if (it.kind === 'unite') assert.ok(d.dessin[0] === '@' ? MOUNTS[d.dessin.slice(1)] : DESSINS[d.dessin], d.dessin);
    if (d.objet && it.kind !== 'compare') assert.ok(d.forme === 'regle' || d.forme === 'copie' ? OBJETS[d.objet] : DESSINS[d.objet], d.objet);
    if (d.forme === 'etiquettes') assert.ok(DESSINS[d.objet], d.objet);
  }
  assert.deepEqual([balance(''), balance('gauche'), balance('droite')].map(s => /is-(gauche|droite)/.exec(s)?.[1]), [undefined, 'gauche', 'droite']);
});

test('la loupe de l\'indice cadre l\'aiguille, l\'eau ou le bout, et les deux nombres qui l\'entourent', () => {
  let vus = 0;
  for (const it of ITEMS) {
    const d = it.data;
    if (it.kind !== 'lire' || !(d.forme === 'cadran' || d.forme === 'verre' || d.unite === 'mm')) continue;
    const [x, y, l, h] = loupe(d), s = d.forme === 'cadran' ? cadran(d) : d.forme === 'verre' ? verre(d, d.valeur) : regle(d, d.a), dedans = (a, b) => a >= x && a <= x + l && b >= y && b <= y + h;
    const bout = d.forme === 'cadran' ? /me-aiguille" d="M[\d.]+,[\d.]+L([\d.]+),([\d.]+)/.exec(s) : d.forme === 'verre' ? /me-niveau" d="M([\d.]+),([\d.]+)/.exec(s) : [...s.matchAll(/me-guide" d="M([\d.]+),([\d.]+)/g)][1];
    assert.ok(dedans(+bout[1], +bout[2]), it.key);
    const nombres = [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([\d\u202F,]+)<\/text>/g)].filter(m => dedans(+m[1], +m[2])).map(m => +m[3].replace('\u202F', '').replace(',', '.')), g = (d.grand || 10) / (d.div || 10), v = (d.valeur ?? d.a) / (d.div || 10), bas = Math.floor(v / g + 1e-9) * g;
    if (bas) assert.ok(nombres.some(n => Math.abs(n - bas) < 1e-9), it.key + ' ' + nombres);
    if (bas + g <= d.max / (d.div || 10)) assert.ok(nombres.some(n => Math.abs(n - bas - g) < 1e-9), it.key + ' ' + nombres);
    vus++;
  }
  assert.ok(vus > 100, String(vus));
});

test('modules : purs, légers, sans hasard caché ; couleur de contour commune', () => {
  const lis = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8'), src = lis('js/content/maths/mesures.js');
  assert.ok(!/\b(document|window|localStorage)\b|Math\.random|Date\.now/.test(src));
  for (const f of ['js/content/maths/mesures.js', 'js/games/mesures.js', 'css/games/mesures.css']) assert.ok(lis(f).length < 60000, f);
  assert.match(lis('css/games/mesures.css'), /--n-outline/);
  /* la hauteur de la scène se lit par @container ; l'écran ne compte que pour la pastille « Pas encore appris » posée dessus, et pour le pavé */
  for (const [, bloc] of lis('css/games/mesures.css').matchAll(/@media[^{]*max-height[^{]*\{([\s\S]*?)\n\}/g)) for (const l of bloc.split('\n').filter(x => x.includes('{'))) assert.match(l, /\.ex-later|\.kit-keys/, 'hauteur : @container seulement');
});
