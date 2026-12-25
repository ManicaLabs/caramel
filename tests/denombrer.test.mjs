/* Compter une collection (axe ma.denombrer, « La Boîte aux nombres ») — js/content/maths/denombrer.js.
   Beaucoup de tirages à tous les niveaux : le nombre est recompté à partir de ce qui est dessiné et de sa description,
   les accords (1 botte, 2 bottes, d’œufs) et les textes sont vérifiés, ainsi que les bornes du programme et la variété. */
import { readFileSync } from 'node:fs';
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { fmtNum, frTypo } from '../js/core/util.js';
import { atLevel, FAM_RE } from '../js/content/calendar.js';
import { axis, gen, KINDS, NOTIONS, FAMILIES, CALENDAR, OBJETS } from '../js/content/maths/denombrer.js';

const ITEMS = [];
for (let i = 0; i <= 56; i++) for (let s = 0; s < 40; s++) ITEMS.push(gen(i / 10, makeRng(`dn-${i}-${s}`)));
for (const kind of KINDS) for (const A of [0, 0.5, 1, 1.5, 2, 2.5, 3.5, 5.6]) {
  const rng = makeRng('dn-' + kind + A);
  for (let s = 0; s < 30; s++) ITEMS.push(gen(A, rng, { kind }));
}
const de = kind => ITEMS.filter(it => it.kind === kind);
const entier = s => Number(s.replace(/\u202F/g, ''));
const total = c => (c.milliers || 0) * 1000 + (c.centaines || 0) * 100 + c.dizaines * 10 + c.unites;
const dessins = c => (c.milliers || 0) + (c.centaines || 0) + c.dizaines + c.unites;
/* recompte depuis la description : « 3 bottes et 4 carottes » */
const relu = (objet, texte) => [...texte.matchAll(/([\d\u202F]+)\u00A0(\p{L}+)/gu)].reduce((s, [, n, mot]) => {
  const rang = [1, 10, 100, 1000].find(r => [OBJETS[objet][r][0], OBJETS[objet][r][0] + 's'].includes(mot));
  assert.ok(rang, 'mot inconnu : ' + mot);
  return s + entier(n) * rang;
}, 0);

test('contrat : champs, clé, niveau, réponse unique parmi des choix tous différents', () => {
  assert.equal(axis, 'ma.denombrer');
  for (const it of ITEMS) {
    assert.ok(it.axis === axis && KINDS.includes(it.kind) && it.leitner === false);
    assert.match(it.key, new RegExp(`^ma\\.denombrer:${it.kind}:[a-z0-9:._-]+$`));
    assert.equal(it.notion, it.notions[0]);
    for (const id of it.notions) assert.ok(NOTIONS[id] && it.A >= atLevel(NOTIONS[id].at) - 1e-9, `${id} avant sa date (${it.A})`);
    assert.ok(it.A >= 0 && it.A <= 3.2, 'au-delà du CE2, le niveau reste celui du CE2');
    if (it.ui === 'pave') assert.ok(Number.isInteger(it.answer) && it.answer > 0 && !it.choices, it.key);
    else if (it.ui === 'geste') assert.ok(it.kind === 'prepare' && Number.isInteger(it.answer) && !it.choices, it.key);
    else {
      assert.equal(it.ui, 'choix');
      assert.equal(it.choices.length, it.kind === 'comparer' ? 3 : 4, it.key);
      assert.equal(new Set(it.choices.map(c => c.label)).size, it.choices.length, it.key);
      assert.equal(it.choices.filter(c => c.value === it.answer).length, 1, it.key);
    }
  }
});

test('même graine, même question ; niveaux hors bornes acceptés', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, 9, undefined, NaN]) assert.ok(gen(A, makeRng('h')).key);
});

test('compter : le nombre recompté sur le dessin et sur sa description ; dessins en nombre raisonnable', () => {
  let desordre = 0, vides = 0, trop = 0, vrac = 0;
  for (const it of de('compter')) {
    const d = it.data, o = OBJETS[d.objet];
    assert.equal(total(d), it.answer, it.key);
    assert.equal(relu(d.objet, d.texte), it.answer, d.texte);
    assert.ok(dessins(d) <= 24, `${it.key} : ${dessins(d)} dessins`);
    const montres = ['milliers', 'centaines', 'dizaines', 'unites'].filter(k => d[k]);
    assert.deepEqual([...d.ordre].sort(), [...montres].sort(), it.key);
    if (d.ordre.join() !== montres.join()) { desordre++; assert.ok(it.A >= 2, 'désordre avant le CE2'); }
    for (const [k, r] of [['dizaines', 10], ['centaines', 100], ['milliers', 1000]]) assert.equal(!!d[k], d.rappel.includes(` ${o[r][0]}, `), d.rappel);
    assert.ok(it.say.endsWith(d.rappel || '?'));
    if (d.rangees) assert.ok(d.rangees === 5 && d.unites > 5); else assert.ok(d.unites <= 12);
    if (d.unites > 5 && !d.rangees) vrac++;
    if (it.answer > 100 && String(it.answer).slice(1).includes('0')) vides++;
    if (d.dizaines > 9 || d.unites > 9 || d.centaines > 9) if (montres.length > 1) { trop++; assert.ok(it.A >= 0.8, 'à regrouper avant la fin du CP'); }
    if (d.dizaines > 10 || d.centaines > 9) assert.ok(it.A >= 2, 'plus de 9 dizaines avant le CE2');
    assert.equal(it.ui, it.A < 0.15 ? 'choix' : 'pave');
    for (const c of it.choices || []) assert.ok(c.value > 0 && c.value <= 23);
  }
  assert.ok(desordre > 100 && vides > 150 && trop > 80 && vrac > 20, JSON.stringify({ desordre, vides, trop, vrac }));
});

test('préparer un colis : toujours possible avec les paquets proposés, sans en prendre trop ; l’explication donne le bon compte', () => {
  let sans = 0, zeros = 0;
  for (const it of de('prepare')) {
    const { objet, n, prises, sans: manque } = it.data, o = OBJETS[objet];
    assert.equal(it.answer, n, it.key);
    let v = n, k = 0;
    for (const t of prises) { k += Math.floor(v / t); v %= t; }
    assert.ok(v === 0 && k <= 17 && prises.at(-1) === 1, `${it.key} : ${k} paquets`);
    assert.equal(relu(objet, it.explain.split('c’est ')[1].replace(/ de [\d\u202F]+/g, '')), n, it.explain);
    assert.ok(it.prompt.includes(fmtNum(n)) && !it.hint.includes(o[prises[0]][0] + 's et'), it.prompt);
    if (manque) { sans++; assert.ok(!prises.includes(manque) && n > manque && it.prompt.startsWith('Sans ' + o[manque][0]), it.prompt); }
    else assert.ok(prises[0] === 10 ? n <= 100 : n >= prises[0], it.key);
    if (/0/.test(String(n))) zeros++;
  }
  assert.ok(sans > 10 && zeros > 10, `${sans} ${zeros}`);
});

test('combien de paquets pleins : division refaite ; un paquet qui se remplit', () => {
  const tailles = new Set();
  for (const it of de('combien_de_paquets')) {
    const { objet, n, taille } = it.data, [mot] = OBJETS[objet][taille];
    tailles.add(taille);
    assert.ok(it.answer * taille <= n && (it.answer + 1) * taille > n && it.answer >= 1, it.key);
    assert.ok(!['botte', 'bouquet'].includes(mot), it.prompt);
    assert.ok(it.prompt.includes(`combien de ${mot}s de `), it.prompt);
    const reste = n - it.answer * taille;
    assert.ok(reste ? it.explain.includes(`Il reste ${String(reste).replace(/(\d)(\d{3})$/, '$1\u202F$2')}\u00A0`) : it.explain.endsWith('Il ne reste rien.'), it.explain);
  }
  assert.deepEqual([...tailles].sort((a, b) => a - b), [10, 100, 1000]);
});

test('comparer : la bonne réponse recalculée ; souvent, le plus grand nombre a moins de dessins', () => {
  let pieges = 0, dizaines = 0, autant = 0;
  for (const it of de('comparer')) {
    const { collections: [a, b], sens, objet } = it.data, x = total(a), y = total(b);
    assert.ok(relu(objet, a.texte) === x && relu(objet, b.texte) === y);
    assert.equal(it.answer, x === y ? 'autant' : (x > y) === (sens === 'plus') ? a.nom : b.nom, it.key);
    assert.deepEqual(it.choices.map(c => c.value).sort(), [a.nom, b.nom, 'autant'].sort());
    assert.ok(dessins(a) < 20 && dessins(b) < 20, it.key);
    assert.ok(it.prompt.includes(' le ' + sens + ' '));
    if (/^Compare/.test(it.hint)) assert.match(it.hint, /^Compare d’abord les .+\. Si c’est pareil, compare les .+ seule?s\.$/);
    if (x === y) autant++;
    else if (a.dizaines || b.dizaines) { dizaines++; if ((x - y) * (dessins(a) - dessins(b)) < 0) pieges++; }
  }
  assert.ok(pieges / dizaines > 0.5 && autant > 20, `${pieges}/${dizaines}, ${autant}`);
});

test('taille des nombres : celle du programme, à chaque date', () => {
  const max = A => (A < 0.2 ? 20 : A < 0.4 ? 59 : A < 1 ? 100 : A < 1.2 ? 599 : A < 2 ? 1000 : A < 2.2 ? 6000 : 10000);
  for (const it of ITEMS) for (const n of it.data.collections ? it.data.collections.map(total) : [it.data.n || it.answer]) assert.ok(n <= max(it.A), `${it.key} à A=${it.A}`);
});

test('textes : longueurs, typographie, accords ; tout ce que la voix lit se dit ; l’indice ne donne pas la réponse', () => {
  const noms = Object.values(OBJETS).flatMap(o => [1, 10, 100, 1000].map(r => o[r][0])).join('|');
  for (const it of ITEMS) {
    const d = it.data;
    assert.ok(it.prompt.length <= 60, it.prompt);
    assert.ok(it.hint.length <= 110, `${it.hint.length} : ${it.hint}`);
    assert.ok(it.explain.length <= 160, `${it.explain.length} : ${it.explain}`);
    for (const t of [it.prompt, it.say, it.hint, it.explain, d.texte || '', d.rappel || '', ...(d.collections || []).map(c => c.texte)]) {
      assert.ok(!/ {2}|\s$|^\s|['"]| [.,]|undefined|NaN|null|false/.test(t), t);
      assert.equal(frTypo(t), t, 'typographie : ' + t);
      assert.ok(!/\b(de les?|à les?|que ils?|de œ|d’(?!œ|abord)|faux|erreur|raté)/i.test(t), t);
      assert.ok(!new RegExp(`(?<![\\d\\u202F])[01]\\u00A0(${noms}|rangée)s(?!\\p{L})`, 'u').test(t), 'accord : ' + t);
      assert.ok(!new RegExp(`(?:[2-9]|\\d[\\d\\u202F]*\\d)\\u00A0(${noms}|rangée)(?!\\p{L})`, 'u').test(t), 'accord : ' + t);
    }
    for (const t of [it.say, it.hint, it.explain]) assert.ok(!/[/()<>=×÷+]/.test(t), 'illisible par la voix : ' + t);
    if (it.ui === 'pave') assert.ok(!(it.hint.match(/\d[\d\u202F]*/g) || []).map(entier).includes(it.answer), `l’indice donne la réponse : ${it.key} ${it.hint}`);
    else if (it.ui === 'choix') assert.ok(!it.hint.includes(String(it.answer)), it.hint);      /* un colis : le nombre est dans la consigne, l'indice peut le citer */
  }
});

test('variété : 12 questions sans redite, au moins 40 questions par demi-année', () => {
  for (let i = 0; i <= 11; i++) {
    const A = i / 2;
    for (let s = 0; s < 6; s++) {
      const rng = makeRng(`v${i}-${s}`), avoid = new Set(), nombres = new Set();
      for (let k = 0; k < 12; k++) { const it = gen(A, rng, { avoid }); assert.ok(!avoid.has(it.key), it.key); avoid.add(it.key); nombres.add(it.key.split(':')[2]); }
      assert.equal(nombres.size, 12, `A=${A} : deux fois le même nombre`);
    }
    const rng = makeRng('q' + i), cles = new Set();
    for (let k = 0; k < 600; k++) cles.add(gen(A, rng).key);
    assert.ok(cles.size >= 40, `A=${A} : ${cles.size} questions`);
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
  const verrou = new Set([axis + ':comparer', axis + ':n500']), rng = makeRng('verrou');
  for (let k = 0; k < 200; k++) assert.ok(!gen(1.5, rng, { locked: verrou }).notions.some(id => verrou.has(id)));
  assert.ok(gen(0, rng, { locked: new Set(Object.keys(NOTIONS)) }).key, 'tout verrouillé : une question quand même');
  for (const kind of KINDS) assert.equal(gen(1.5, rng, { kind }).kind, kind);
  const src = readFileSync(new URL('../js/content/maths/denombrer.js', import.meta.url), 'utf8');
  assert.ok(src.length < 60000 && !/\bdocument\b|\bwindow\b|Math\.random|Date\.now/.test(src));
});
