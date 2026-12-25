/* Comparer, fractions, décimaux (axe ma.repres, « Les Formes du nombre ») — js/content/maths/repres.js.
   Beaucoup de tirages à tous les niveaux : chaque réponse est recalculée à partir de ce qui est affiché (comparaison, dessin,
   égalité, écriture, encadrement, arrondi), une seule bonne réponse par question, bornes du programme, textes pour la voix. */
import { readFileSync } from 'node:fs';
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import { atLevel, FAM_RE } from '../js/content/calendar.js';
import { fracWords } from '../js/content/maths/ligne.js';
import { axis, gen, KINDS, NOTIONS, FAMILIES, CALENDAR } from '../js/content/maths/repres.js';

const ITEMS = [];
for (let i = 0; i <= 56; i++) for (let s = 0; s < 40; s++) ITEMS.push(gen(i / 10, makeRng(`rp-${i}-${s}`)));
for (const kind of KINDS) for (const A of [0, 1.3, 1.5, 1.7, 2, 2.6, 3.1, 3.3, 3.7, 4.1, 4.5, 5.6]) {
  const rng = makeRng('rp-' + kind + A);
  for (let s = 0; s < 40; s++) ITEMS.push(gen(A, rng, { kind }));
}
const de = kind => ITEMS.filter(it => it.kind === kind);
const nombre = s => Number(String(s).replace(/[\u202F\u00A0]/g, '').replace(',', '.'));
/* valeur d'une écriture affichée : « 3 + 4/10 + 5/100 », « 3,45 », « 345/100 » */
const lu = s => String(s).split(' + ').reduce((t, x) => { const [a, b] = x.split('/').map(nombre); return t + (b ? a / b : a); }, 0);
const egal = (x, y) => Math.abs(x - y) < 1e-9;
const fractions = it => [...JSON.stringify([it.prompt, it.data, (it.choices || []).map(c => c.label)]).matchAll(/(\d[\d\u202F]*)\/(\d[\d\u202F]*)/g)].map(m => [nombre(m[1]), nombre(m[2])]);

test('contrat : champs, clé, niveau, réponse unique parmi des choix tous différents', () => {
  assert.equal(axis, 'ma.repres');
  for (const it of ITEMS) {
    assert.ok(it.axis === axis && KINDS.includes(it.kind) && it.leitner === false);
    assert.match(it.key, new RegExp(`^ma\\.repres:${it.kind}:[a-z0-9:._-]+$`));
    assert.equal(it.notion, it.notions[0]);
    for (const id of it.notions) assert.ok(NOTIONS[id] && it.A >= atLevel(NOTIONS[id].at) - 1e-9, `${id} avant sa date (${it.A})`);
    assert.ok(it.A >= 0 && it.A <= 5.6);
    if (it.ui === 'pave') { assert.ok(['egales', 'calcul'].includes(it.kind) && it.data.forme === 'trou' && Number.isInteger(it.answer) && it.answer > 0 && !it.choices, it.key); continue; }
    if (it.ui === 'tuiles') { assert.ok(it.kind === 'ranger' && !it.choices, it.key); continue; }
    if (it.ui === 'geste') { assert.ok(it.kind === 'colorie' && Number.isInteger(it.answer) && !it.choices, it.key); continue; }
    assert.equal(it.ui, 'choix');
    assert.equal(it.choices.length, it.data.forme === 'signe' ? 3 : 4, it.key);
    assert.equal(new Set(it.choices.map(c => c.label)).size, it.choices.length, it.key);
    assert.equal(it.choices.filter(c => c.value === it.answer).length, 1, it.key);
  }
});

test('même graine, même question ; niveaux hors bornes acceptés', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 3.8, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, 9, undefined, NaN]) assert.ok(gen(A, makeRng('h')).key);
});

test('comparer : le plus grand, le plus petit, le bon signe, recalculés à partir de l’affichage', () => {
  const signes = { '<': 0, '>': 0, '=': 0 };
  let longs = 0, dec = 0;
  for (const it of de('compare')) {
    if (it.data.forme === 'signe') {
      const g = lu(it.data.gauche), d = lu(it.data.droite), bon = egal(g, d) ? '=' : g < d ? '<' : '>';
      assert.equal(it.answer, bon, `${it.data.gauche} ? ${it.data.droite}`);
      assert.notEqual(it.data.gauche, it.data.droite, 'deux fois la même écriture : ' + it.key);
      signes[bon]++;
      assert.deepEqual(it.choices.map(c => c.dit).sort(), ['plus grand que', 'plus petit que', 'égal à']);
    } else {
      const v = it.choices.map(c => lu(c.label)), bon = lu(it.choices.find(c => c.value === it.answer).label);
      assert.ok(egal(bon, it.data.forme === 'max' ? Math.max(...v) : Math.min(...v)), it.key);
      assert.equal(new Set(v.map(x => x.toFixed(9))).size, 4, 'deux fois le même nombre : ' + it.key);
      assert.equal(/petit/.test(it.prompt), it.data.forme === 'min');
      if (it.choices.some(c => c.label.includes(',')) && it.data.forme === 'max') {
        dec++;
        const l = c => c.label.replace(/\D/g, '').length, b = it.choices.find(c => c.value === it.answer);
        if (it.choices.some(c => l(c) > l(b))) longs++;
      }
    }
  }
  assert.ok(Object.values(signes).every(n => n > 120), JSON.stringify(signes));
  assert.ok(longs / dec > 0.3, `le plus grand n’est pas le plus long : ${longs}/${dec}`);
});

test('ranger : quatre valeurs différentes, dans l’ordre demandé ; les tuiles n’arrivent jamais déjà rangées', () => {
  const vus = { croissant: 0, décroissant: 0, petit: 0, grand: 0, virgule: 0, fraction: 0 };
  for (const it of de('ranger')) {
    const v = it.answer.map(lu), sens = it.data.forme === 'max' ? -1 : 1, p = it.prompt;
    assert.ok(v.length === 4 && v.every((x, i) => !i || sens * (x - v[i - 1]) > 1e-9), `${it.key} : ${it.answer}`);
    assert.deepEqual([...it.data.tuiles].sort(), [...it.answer].sort(), it.key);
    assert.notDeepEqual(it.data.tuiles, it.answer, it.key);
    const mot = /ordre (croissant|décroissant)/.exec(p)?.[1], du = mot ? null : / (?:du|de la) plus (petit|grand)/.exec(p)[1];
    assert.equal(mot ? mot === 'croissant' : du === 'petit', sens > 0, p);
    if (mot) assert.ok(it.A >= 2 && it.hint.toLowerCase().startsWith(mot), it.hint);
    assert.equal(it.answer[0].includes('/'), /fractions/.test(p), p);
    vus[mot || du]++;
    if (it.answer.some(x => x.includes(','))) vus.virgule++;
    if (/fractions/.test(p)) vus.fraction++;
  }
  assert.ok(Object.values(vus).every(n => n > 15), JSON.stringify(vus));
});

test('comparer : l’explication suit le chemin de l’aide', () => {
  const RANGS = ['unité', 'dixième', 'centième', 'millième'], entier = /^[\d\u202F]+$/;
  for (const it of de('compare').filter(it => it.data.forme === 'signe')) {
    const { gauche: g, droite: d } = it.data;
    if (entier.test(g) && entier.test(d)) {
      const compte = String(nombre(g)).length !== String(nombre(d)).length && Math.max(nombre(g), nombre(d)) > 99;
      assert.deepEqual([/Compte d’abord les chiffres/.test(it.hint), /chiffres, c’est/.test(it.explain)], [compte, compte], it.hint + it.explain);
      assert.ok(compte || /Si elles sont pareilles|chiffre par chiffre/.test(it.hint), it.hint);
    } else if (/,/.test(g + d)) {
      const [a, b] = [g, d].map(t => { const [u, r = ''] = t.split(','); return [u, ...r.padEnd(3, '0')].map(nombre); }), i = a.findIndex((c, k) => c !== b[k]);
      assert.equal(i < 0, /combien de/.test(it.hint), it.hint);
      if (i >= 0) assert.match(it.explain, new RegExp(` ${a[i]}\u00A0${RANGS[i]}s?, c’est ${a[i] > b[i] ? 'plus' : 'moins'} que ${b[i]}\\.$`), `${g} ? ${d}`);
    }
  }
});

test('dessin et fraction : num parts coloriées sur den ; quatre fractions de valeurs différentes ; dessins dans l’ordre des choix', () => {
  for (const it of [...de('fraction'), ...de('dessin')]) {
    const { den, reste } = it.data, num = reste ? den - it.data.num : it.data.num;      /* « Quelle fraction n'est pas coloriée ? » */
    assert.ok(num > 0 && num < den && it.answer === `${num}/${den}` && /n’est pas/.test(it.prompt) === !!reste, it.key);
    assert.equal(new Set(it.choices.map(c => (c.num / c.den).toFixed(9))).size, 4, it.key);
    for (const c of it.choices) assert.equal(c.label, `${c.num}/${c.den}`);
    if (it.kind === 'dessin') assert.deepEqual(it.data.dessins.map(d => `${d.num}/${d.den}`), it.choices.map(c => c.label));
    for (const d of it.data.dessins || [it.data]) assert.ok(['barre', 'tarte'].includes(d.forme));
    assert.ok(it.explain.includes(fracWords(num, den)) || it.explain.toLowerCase().startsWith(fracWords(num, den)), it.explain);
  }
});

test('colorier : le nombre de parts vaut la fraction demandée ; ni tout, ni rien ; l’égalité écrite à la fin est juste', () => {
  const vus = new Set();
  for (const it of de('colorie')) {
    const { forme, num, den, parts, formes, fin } = it.data;
    assert.ok(['barre', 'tarte'].includes(forme) && [1, 2].includes(formes) && parts % den === 0 && parts <= 12, it.key);
    assert.equal(it.answer * den, num * parts, it.key);
    assert.ok(it.answer > 0 && it.answer < parts * formes && (formes === 1 || it.answer > parts), `${it.key} : ${it.answer}`);
    assert.ok(egal(lu(it.prompt.match(/\d+(?:[/,]\d+)(?!.*\d)/)[0]), num / den), it.prompt);
    const v = fin.split(' = ').map(lu);
    assert.ok(v.every(x => egal(x, num / den)), `${it.key} : ${fin}`);
    if (parts !== den) { const [, n, k, fois, , font] = /c’est (\d+)\D+(\d+)\D+(?:(\d+) fois (\d+) font (\d+))?\.$/u.exec(it.explain); assert.ok(+n === it.answer && k * num === it.answer && (num === 1 || (+fois === num && +font === it.answer)), it.explain); }
    vus.add(parts === den ? (formes > 1 ? 'plus1' : /,/.test(it.prompt) ? 'dec' : 'simple') : 'egale');
  }
  assert.equal(vus.size, 4, [...vus].join(' '));
});

test('fractions égales et écritures : une seule écriture égale à celle de la question', () => {
  const formes = new Set();
  for (const it of de('egales')) {
    const { num, den, den2, texte } = it.data;
    if (it.data.forme === 'trou') { assert.equal(it.answer * den, num * den2, texte); assert.equal(texte, `${num}/${den} = ?/${den2}`); }
    else for (const c of it.choices) assert.equal(c.num * den === num * c.den, c.value === it.answer, `${num}/${den} et ${c.label}`);
    assert.ok(num !== it.answer || den !== den2);
  }
  for (const it of de('ecritures')) {
    const v = lu(it.data.texte);
    assert.ok(it.prompt.includes(it.data.texte) && it.data.de !== it.data.vers);
    if (v < 1 && it.data.vers === 'fraction') assert.ok(!/unité/.test(it.hint), it.hint);
    const font = [...it.explain.matchAll(/ en f(?:ont|ait) ([\d\u202F]*\d)/g)].map(m => nombre(m[1]));
    if (font.length) assert.equal(font.reduce((s, n) => s + n, +/encore (\d)\.$/.exec(it.explain)[1]), nombre(/^[\d\u202F]+/.exec(it.explain)[0]), it.explain);
    formes.add(it.data.de + '>' + it.data.vers);
    for (const c of it.choices) assert.equal(egal(lu(c.label), v), c.value === it.answer, `${it.data.texte} et ${c.label}`);
    const forme = c => (c.includes(',') ? 'virgule' : (c.match(/\//g) || []).length > 1 ? 'rangs' : c.includes('+') ? 'somme' : 'fraction');
    if (it.data.vers !== 'rangs') for (const c of it.choices) assert.equal(forme(c.label), it.data.vers, `${it.data.vers} : ${c.label}`);
  }
  assert.ok(formes.size >= 10, [...formes].join(' '));
});

test('calculer : le résultat recalculé à partir de l’affichage ; aucune autre réponse ne lui est égale ; additionner aussi les dénominateurs est proposé', () => {
  const signes = {};
  let piege = 0, plus = 0;
  for (const it of de('calcul')) {
    const { texte, den2, a, b } = it.data, [, x, s, y] = /^(\S+) ([+−×]) (\S+)$/.exec(texte), [u, v] = [lu(x), lu(y)], bon = s === '+' ? u + v : s === '−' ? u - v : u * v;
    signes[s] = (signes[s] || 0) + 1;
    assert.ok(bon > 0 && egal(lu(it.data.forme === 'trou' ? it.answer + '/' + den2 : it.answer), bon), `${texte} → ${it.answer}`);
    if (it.choices) for (const c of it.choices) assert.equal(egal(c.num / c.den, bon), c.value === it.answer, `${texte} et ${c.label}`);
    if (s === '×') assert.ok(it.A >= 4 && !b, it.key); else assert.ok(egal(a.num / a.den, u) && egal(b.num / b.den, v), it.key);
    if (bon > 1) assert.ok(it.A >= 3.2, 'au-delà de 1 avant le CM1 : ' + it.key);
    if (s === '+' && it.choices && it.A >= 3.2 && a.den !== b.den) { plus++; if (it.choices.some(c => c.den === a.den + b.den)) piege++; }
    if (a.den !== b?.den && s !== '×') assert.ok(it.A >= 2.6 && (a.num % a.den === 0 || Math.max(a.den, b.den) % Math.min(a.den, b.den) === 0), it.key);
  }
  assert.ok(signes['+'] > 100 && signes['−'] > 100 && signes['×'] > 20, JSON.stringify(signes));
  assert.ok(piege / plus > 0.15, `1/2 + 1/4 = 2/6 trop rarement proposé : ${piege}/${plus}`);
});

test('encadrer et arrondir : recalculés ; aucune mauvaise réponse n’encadre le nombre', () => {
  const pas = { unite: 1, dixieme: 0.1, centieme: 0.01 };
  let demis = 0;
  for (const it of de('encadre')) {
    const v = lu(it.data.texte);
    for (const c of it.choices) {
      const [a, b] = c.label.split(' et ').map(nombre);
      assert.ok(egal(b - a, pas[it.data.a]), `${it.key} : ${c.label}`);
      assert.equal(a < v && v < b, c.value === it.answer, `${it.data.texte} : ${c.label}`);
    }
  }
  for (const it of de('arrondi')) {
    const mil = Math.round(lu(it.data.texte) * 1000), p = Math.round(pas[it.data.a] * 1000);
    assert.equal(Math.round(it.answer * 1000), Math.floor((mil + p / 2) / p) * p, `${it.data.texte} ${it.data.a} → ${it.answer}`);
    if ((mil % p) * 2 === p) demis++;
    if (it.data.a !== 'unite') assert.ok(it.A >= 5, 'arrondi au dixième : programme de 6e');
  }
  assert.ok(demis > 3, 'jamais de moitié juste (3,5 → 4)');
});

test('bornes du programme : dénominateurs, fractions plus grandes que 1, chiffres après la virgule', () => {
  for (const it of ITEMS) {
    for (const [n, d] of fractions(it)) {
      assert.ok(it.A >= 1.2, 'fraction avant le CE1-P2 : ' + it.key);
      if (it.A < 2) assert.ok([2, 3, 4, 5, 6, 8, 10].includes(d), `${it.key} : dénominateur ${d}`);
      if (it.A < 3) assert.ok(n <= d && d <= 12, `${it.key} : ${n}/${d}`);
    }
    const textes = [it.prompt, it.data.gauche, it.data.droite, it.data.texte, ...(it.choices || []).map(c => c.label)].join(' ');
    const apres = Math.max(0, ...[...textes.matchAll(/\d,(\d+)/g)].map(m => (m[1].startsWith('10') && /^10+$/.test(m[1]) ? 0 : m[1].length)));
    if (apres) assert.ok(it.A >= 3.2, 'virgule avant le CM1-P2 : ' + it.key);
    if (apres > 2 && it.kind !== 'ecritures') assert.ok(it.A >= 4, 'millièmes avant le CM2 : ' + it.key);
    const entiers = Math.max(0, ...(it.kind === 'compare' ? textes.match(/\d[\d\u202F]*/g) || [] : []).map(nombre));
    assert.ok(entiers <= (it.A < 0.2 ? 20 : it.A < 0.4 ? 59 : it.A < 1 ? 100 : it.A < 1.2 ? 500 : it.A < 2 ? 1000 : it.A < 2.2 ? 5000 : it.A < 3.4 ? 10000 : it.A < 4.4 ? 999999 : 999999999), `${it.key} : ${entiers}`);
    for (const c of [it.data.gauche, it.data.droite]) assert.ok(!c || c.length <= 25, 'trop long pour l’ardoise : ' + c);
  }
});

test('textes : longueurs, typographie ; tout ce que la voix lit se dit ; l’indice ne donne pas la réponse', () => {
  for (const it of ITEMS) {
    assert.ok(it.prompt.length <= 60, it.prompt);
    assert.ok(it.hint.length <= 110, `${it.hint.length} : ${it.hint}`);
    assert.ok(it.explain.length <= 160, `${it.explain.length} : ${it.explain}`);
    for (const t of [it.prompt, it.say || '', it.hint, it.explain]) {
      assert.ok(!/ {2}|\s$|^\s|['"]| [.,]|undefined|NaN|null|Infinity/.test(t), t);
      assert.equal(frTypo(t), t, 'typographie : ' + t);
      assert.ok(!/\b(de les?|à les?|que une?\b|que ils?|faux|erreur|raté)/i.test(t), t);
      assert.ok(!/(?<![\d\u202F])[01]\u00A0(unités|dizaines|centaines|milliers|dixièmes|centièmes|millièmes|parts)/.test(t), 'accord : ' + t);
      assert.ok(!/(?:[2-9]|\d[\d\u202F]*\d)\u00A0(unité|dizaine|centaine|millier|dixième|centième|millième|part)(?!\p{L})/u.test(t), 'accord : ' + t);
    }
    const voix = it.say || it.prompt;
    for (const t of [voix, it.hint, it.explain]) assert.ok(!/[/()<>=×÷+?]\s*\d|\d[/,]\d|[/<>=+]|virgule \d/.test(t), 'illisible par la voix : ' + t);
    const bon = String(it.ui !== 'choix' ? it.answer : it.choices.find(c => c.value === it.answer).label);
    const dit = /^\d+\/\d+$/.test(bon) ? fracWords(...bon.split('/').map(Number)) : bon;
    if (!['=', '<', '>'].includes(bon)) assert.ok(!new RegExp(`(?<![\\d\\p{L}-])${dit.replace(/[+/.]/g, '\\$&')}(?![\\d\\p{L}-])`, 'iu').test(it.hint), `l’indice donne la réponse : ${it.key} ${it.hint}`);
  }
});

test('variété : 12 questions sans redite, au moins 40 questions par demi-année', () => {
  for (let i = 0; i <= 11; i++) {
    const A = i / 2;
    for (let s = 0; s < 6; s++) {
      const rng = makeRng(`v${i}-${s}`), avoid = new Set(), sujets = new Set();
      for (let k = 0; k < 12; k++) { const it = gen(A, rng, { avoid }); assert.ok(!avoid.has(it.key), it.key); avoid.add(it.key); sujets.add(it.key.split(':')[2]); }
      assert.equal(sujets.size, 12, `A=${A} : deux fois le même nombre`);
    }
    const rng = makeRng('q' + i), cles = new Set(), types = new Set();
    for (let k = 0; k < 900; k++) { const it = gen(A, rng); cles.add(it.key); types.add(it.kind); }
    assert.ok(cles.size >= 40, `A=${A} : ${cles.size} questions`);
    assert.ok(types.size >= (A < 1.2 ? 1 : 3), `A=${A} : ${[...types]}`);
  }
});

test('calendrier : notions et familles déclarables ; verrou et type respectés ; module pur et léger', () => {
  assert.ok(CALENDAR.notions === NOTIONS && CALENDAR.families === FAMILIES);
  for (const [id, n] of Object.entries(NOTIONS)) {
    assert.ok(FAM_RE.test(id) && id.startsWith(axis + ':') && Number.isFinite(atLevel(n.at)) && FAMILIES[n.fam], id);
    assert.ok(['bo', 'livret', '2019', 'annee', 'courant', 'caramel'].includes(n.src), id);
    assert.ok(ITEMS.some(it => it.notions.includes(id)), 'notion jamais servie : ' + id);
  }
  for (const f of Object.values(FAMILIES)) assert.ok(/^[a-zà]/.test(f.child) && !/[.?!]$/.test(f.child) && f.adult && f.icon, f.child);
  const verrou = new Set([axis + ':dec1', axis + ':frac.sup1', axis + ':encadre']), rng = makeRng('verrou');
  for (let k = 0; k < 200; k++) assert.ok(!gen(3.5, rng, { locked: verrou }).notions.some(id => verrou.has(id)));
  assert.ok(gen(0, rng, { locked: new Set(Object.keys(NOTIONS)) }).key, 'tout verrouillé : une question quand même');
  for (const kind of KINDS) assert.equal(gen(1.5, rng, { kind }).kind, kind);
  const src = readFileSync(new URL('../js/content/maths/repres.js', import.meta.url), 'utf8');
  assert.ok(src.length < 60000 && !/\bdocument\b|\bwindow\b|Math\.random|Date\.now/.test(src));
});
