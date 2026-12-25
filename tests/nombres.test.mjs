/* Lire et écrire les nombres (axe ma.nombres, « La Boîte aux nombres ») — js/content/maths/nombres.js.
   Beaucoup de tirages à tous les niveaux : contrat des champs, réponses recalculées (le nom du nombre est relu par
   parseSpoken, indépendant de la génération), bornes du programme, textes lisibles par la voix, calendrier, variété. */
import { readFileSync } from 'node:fs';
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { fmtNum, frTypo } from '../js/core/util.js';
import { parseSpoken, spell } from '../js/core/numbers-fr.js';
import { atLevel, FAM_RE } from '../js/content/calendar.js';
import { axis, gen, KINDS, NOTIONS, FAMILIES, CALENDAR, confusions, PALIERS } from '../js/content/maths/nombres.js';

const ITEMS = [];
for (let i = 0; i <= 56; i++) for (let s = 0; s < 40; s++) ITEMS.push(gen(i / 10, makeRng(`nb-${i}-${s}`)));
for (const kind of KINDS) for (const A of [0, 0.5, 1, 1.5, 2, 2.5, 3.5, 4.5, 5.6]) {
  const rng = makeRng('nb-' + kind + A);
  for (let s = 0; s < 30; s++) ITEMS.push(gen(A, rng, { kind }));
}
const de = kind => ITEMS.filter(it => it.kind === kind);
const voix = it => [].concat(it.say || []).map(x => x.t || x).join(' ');      /* tout ce que la question fait dire */
const VALEUR = { unité: 1, dizaine: 10, centaine: 100, millier: 1e3, 'dizaine de milliers': 1e4, 'centaine de milliers': 1e5,
  million: 1e6, 'dizaine de millions': 1e7, 'centaine de millions': 1e8 };
const entier = s => Number(s.replace(/\u202F/g, ''));

test('contrat : champs, clé, niveau, réponse unique parmi des choix tous différents', () => {
  assert.equal(axis, 'ma.nombres');
  for (const it of ITEMS) {
    assert.equal(it.axis, axis);
    assert.ok(KINDS.includes(it.kind), it.kind);
    assert.match(it.key, new RegExp(`^ma\\.nombres:${it.kind}:[a-z0-9:._-]+$`));
    assert.equal(it.notion, it.notions[0]);
    for (const id of it.notions) assert.ok(NOTIONS[id] && it.A >= atLevel(NOTIONS[id].at) - 1e-9, `${id} avant sa date (${it.A})`);
    assert.ok(it.A >= 0 && it.A <= 5.6 && it.leitner === false);
    if (it.ui === 'pave') assert.ok(Number.isInteger(it.answer) && it.answer >= 0 && !it.choices && !it.data.decimal, it.key);
    else if (it.ui === 'tuiles') assert.ok(it.kind === 'cartes' && !it.choices, it.key);
    else {
      assert.equal(it.ui, 'choix');
      assert.ok(it.choices.length === 4, `${it.key} : ${it.choices.length} choix`);
      assert.equal(new Set(it.choices.map(c => c.label)).size, 4, it.key);
      assert.equal(new Set(it.choices.map(c => c.value)).size, 4, it.key);
      assert.equal(it.choices.filter(c => c.value === it.answer).length, 1, it.key);
    }
  }
});

test('même graine, même question ; niveaux hors bornes acceptés', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 3.8, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, 9, undefined, NaN]) assert.ok(gen(A, makeRng('h')).key);
  assert.ok(gen(3, makeRng('k'), { kind: 'inconnu' }).key);
});

test('dictée et lettres : le nom, relu, redonne bien la réponse ; la voix ne souffle pas un nombre à lire', () => {
  for (const it of [...de('dictee'), ...de('lettres')]) {
    assert.equal(parseSpoken(it.data.lettres), it.answer, it.key);
    assert.equal(it.data.lettres, spell(it.answer));
    if (it.kind === 'dictee') assert.deepEqual(it.say, [it.prompt, { t: fmtNum(it.answer) + '.', c: true }]);
    else assert.equal(it.say, undefined);
  }
});

test('mots : quatre vrais noms de nombres, un seul pour le nombre affiché', () => {
  for (const it of de('mots')) {
    assert.equal(entier(it.data.texte), it.answer);
    for (const c of it.choices) assert.ok(parseSpoken(c.label) === c.value && c.label.length <= 62, c.label);
    assert.ok(it.say === undefined && it.nommer === false, 'la voix ne lit ni le nombre ni les réponses');
    assert.ok(!it.hint.toLowerCase().includes(spell(it.answer) + ' ') || it.answer < 70, it.hint);
  }
  assert.ok(confusions(72, 100).slice(0, 2).join() === '62,92' && confusions(62, 100)[0] === 72);
  assert.deepEqual(confusions(4025, 10000).filter(v => [425, 4205].includes(v)).length, 2);
  for (const v of [3007, 300007]) assert.ok(confusions(30007, 999999).includes(v), String(v));
  assert.ok(confusions(14, 59).includes(40) && confusions(305, 1000).includes(350));
});

test('décompositions : la somme recalculée depuis le texte affiché ; rangs cités une fois ; plus de 9 dès le CE2 seulement', () => {
  let ordre = 0, grands = 0;
  for (const it of de('decomp')) {
    const { forme, texte, parts } = it.data;
    const lus = forme === 'somme' ? texte.split(' + ').map(entier)
      : [...texte.matchAll(/([\d\u202F]+)\u00A0(dizaines? de mill[a-z]+|centaines? de mill[a-z]+|[a-zé]+)/g)]
        .map(m => entier(m[1]) * VALEUR[m[2].replace(/^(\p{L}+?)s?( de .*)?$/u, '$1$2')]);
    assert.equal(lus.reduce((a, b) => a + b, 0), it.answer, texte);
    assert.equal(lus.length, parts.length, texte);
    assert.equal(new Set(parts.map(p => p.rang)).size, parts.length, texte);
    assert.ok(parts.every(p => p.n > 0), texte);
    if (parts.some((p, i) => i && p.rang > parts[i - 1].rang)) ordre++;
    if (it.notions.includes(axis + ':echange')) { grands++; assert.ok(it.A >= 2 && parts.some(p => p.n > 9), texte); }
    else if (it.A < 3.4) assert.ok(parts.every(p => p.n <= 9), texte);
  }
  assert.ok(ordre > 100 && grands > 40, `${ordre} dans le désordre, ${grands} avec plus de 9`);
});

test('chiffre des / nombre de : réponses recalculées ; les deux questions ne se confondent pas', () => {
  const vus = { chiffre: 0, nombre: 0 };
  for (const it of de('rang')) {
    const { n, texte, rang, question } = it.data;
    assert.equal(entier(texte), n);
    vus[question]++;
    if (question === 'chiffre') {
      assert.equal(it.answer, Math.floor(n / rang) % 10, it.key);
      assert.equal(new Set(String(n)).size, String(n).length, 'un chiffre en double : ' + n);
      assert.match(it.prompt, /^Quel est le chiffre des /);
    } else {
      assert.equal(it.answer, Math.floor(n / rang), it.key);
      assert.match(it.prompt, /^Combien de .* en tout\u202F\?$/);
      assert.ok(it.A >= 2);
      /* l'explication fait le compte : « 4 milliers, c'est 40 centaines. Il y en a encore 7 » */
      const comptes = [...it.explain.matchAll(/(?:c’est|encore) ([\d\u202F]+)/g)].map(m => entier(m[1]));
      assert.equal(comptes.reduce((a, b) => a + b, 0), it.answer, it.explain);
    }
    assert.ok(it.say.startsWith(`Dans ${texte}`));
  }
  assert.ok(vus.chiffre > 100 && vus.nombre > 100, JSON.stringify(vus));
});

test('cartes-chiffres : le plus grand, le plus petit de tous les nombres possibles, jamais un zéro devant', () => {
  const rangements = l => (l.length < 2 ? [l] : l.flatMap((x, i) => rangements([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r])));
  const vus = new Set();
  for (const it of de('cartes')) {
    const { n, sens, tuiles } = it.data, t = [...it.answer].sort();
    assert.equal(Number(it.answer.join('')), n, it.key);
    assert.deepEqual([...tuiles].sort(), t, it.key);
    assert.notEqual(tuiles.join(''), it.answer.join(''), it.key);
    if (vus.has(it.key)) continue;
    vus.add(it.key);
    if (t.length < 7) assert.equal(n, Math[sens === 'grand' ? 'max' : 'min'](...rangements(t).filter(r => r[0] !== '0').map(r => Number(r.join('')))), it.key);
    assert.ok(it.prompt.includes(`le plus ${sens} nombre`) && it.explain.includes(fmtNum(n)) && !it.hint.includes(fmtNum(n)), it.key);
  }
  assert.ok(vus.size > 60, String(vus.size));
});

test('pairs, multiples, diviseurs : un seul nombre convient, recalculé depuis la consigne ; la preuve et l’explication sont justes', () => {
  const vus = {};
  for (const it of de('multiple')) {
    const { texte, preuve, rang } = it.data, p = it.prompt.replace(/[\u202F\u00A0]/g, ' '), n = p.match(/\d+/g)?.map(Number) || [];
    const convient = /impair \?/.test(p) ? v => v % 2 === 1 : /pair \?/.test(p) ? v => v % 2 === 0 : /multiple/.test(p) ? v => n.every(k => v % k === 0) : /diviseur de .* \?/.test(p) && !/manque/.test(p) ? v => n.every(k => k % v === 0) : null;
    const type = /juste après/.test(p) ? 'apres' : /manque/.test(p) ? 'manque' : /pair/.test(p) ? 'pair' : (/multiple/.test(p) ? 'multiple' : 'diviseur') + n.length;
    vus[type] = (vus[type] || 0) + 1;
    if (type === 'apres') assert.ok(it.answer > n[0] && it.answer - n[0] <= 2 && (it.answer % 2 === 1) === /impair/.test(p) && ![...Array(it.answer - n[0] - 1)].some((_, i) => (n[0] + 1 + i) % 2 === it.answer % 2), p);
    else if (type === 'manque') {
      const tous = texte.split(', ').map(x => (x === '…' ? it.answer : Number(x)));
      assert.deepEqual(tous, Array.from({ length: n[0] }, (_, i) => i + 1).filter(d => n[0] % d === 0), it.key);
      assert.ok(n[0] <= 30 && it.A >= 4.2);
    } else for (const c of it.choices) assert.equal(convient(c.value), c.value === it.answer, `${p} ${c.label}`);
    if (/^diviseur1/.test(type) && it.A < 4) assert.ok(it.answer <= 10 && it.A >= 3.2, it.key);
    if (type === 'multiple2') assert.ok(n.every(k => k < 15) && it.A >= 4.2, it.key);
    if (type === 'diviseur2') assert.ok(n.every(k => k <= 30) && it.A >= 4.2, it.key);
    if (preuve) for (const e of preuve.split(' et ')) { const v = e.split(' = ').map(x => x.split(' × ').map(entier).reduce((a, b) => a * b, 1)); assert.ok(v.every(x => x === v[0]) && (preuve.includes(fmtNum(it.answer))), preuve); }
    assert.ok(preuve || rang === 1 || it.ui === 'pave', it.key);
    for (const [, a, k, b] of it.explain.matchAll(/([\d\u202F]+) fois ([\d\u202F]+)(?: font|, c’est) (\d+)/g)) assert.equal(entier(a) * entier(k), Number(b), it.explain);
  }
  for (const k of ['pair', 'apres', 'multiple1', 'diviseur1', 'manque', 'multiple2', 'diviseur2']) assert.ok(vus[k] >= 8, `${k} : ${vus[k]}`);
});

test('taille des nombres : celle du programme, à chaque date', () => {
  const max = A => (A < 0.2 ? 20 : A < 0.4 ? 59 : A < 1 ? 100 : A < 1.2 ? 500 : A < 2 ? 1000 : A < 2.2 ? 5000 : A < 3.4 ? 10000
    : A < 4.4 ? 999999 : 999999999);
  for (const it of ITEMS) {
    /* plus de 9 dans un rang : le total peut dépasser un peu le palier, jamais le nombre de chiffres du programme */
    const m = it.notions.includes(axis + ':echange') ? 10 * max(it.A) : max(it.A);
    assert.ok(it.data.n <= m, `${it.key} à A=${it.A}`);
    for (const c of it.kind === 'mots' ? it.choices : []) assert.ok(c.value <= Math.max(m, 59), `${it.key} : choix ${c.value}`);
  }
  const rng = makeRng('zeros'), grands = Array.from({ length: 400 }, () => PALIERS.n999999.tire(rng));
  assert.ok(grands.filter(n => /0/.test(String(n).slice(1, -1))).length > 200, 'zéros à l’intérieur');
  const cp = Array.from({ length: 400 }, () => PALIERS.n100.tire(rng));
  assert.ok(cp.filter(n => n >= 60).length > 280, '60 à 99 d’abord');
});

test('textes : longueurs, typographie, accords ; tout ce que la voix lit se dit', () => {
  for (const it of ITEMS) {
    assert.ok(it.prompt.length <= 60, it.prompt);
    assert.ok(it.hint.length <= 110, `${it.hint.length} : ${it.hint}`);
    assert.ok(it.explain.length <= 160, `${it.explain.length} : ${it.explain}`);
    for (const t of [it.prompt, voix(it), it.hint, it.explain, it.data.texte || '', it.data.lettres || '']) {
      assert.ok(!/ {2}|\s$|^\s|['"]| [.,]|undefined|NaN|null/.test(t), t);
      assert.equal(frTypo(t), t, 'typographie : ' + t);
      assert.ok(!/\b(de les?|à les?|que ils?|de [aeiouyéèê]\w+|faux|erreur|raté)\b/i.test(t), t);
      assert.ok(!/(?<![\d\u202F])[01]\u00A0(unités|dizaines|centaines|milliers|millions)\b/.test(t), 'accord : ' + t);
      assert.ok(!/(?:[2-9]|\d[\d\u202F]*\d)\u00A0(unité|dizaine|centaine|millier|million)\b(?!s)/.test(t), 'accord : ' + t);
    }
    for (const t of [voix(it), it.hint, it.explain]) assert.ok(!/[/()<>=×÷+]/.test(t), 'illisible par la voix : ' + t);
    const chiffres = it.hint.match(/\d[\d\u202F]*/g) || [];
    if (it.ui === 'pave') assert.ok(!chiffres.map(entier).includes(it.answer), `l’indice donne la réponse : ${it.key} ${it.hint}`);
  }
});

test('aides : autant de zéros que la phrase en annonce, le bon rang, rien à lire après trois zéros', () => {
  for (const it of ITEMS) {
    const { n } = it.data, ctx = `${n} : ${it.hint}`;
    if (/dictee|lettres/.test(it.kind) && n >= 1000) {
      const fin = String(n).slice(n < 1e6 ? -3 : -6), vides = fin.split('0').length - 1;
      if (/des zéros gardent/i.test(it.hint)) assert.ok(vides > 1, ctx);
      if (/un zéro garde la place vide/i.test(it.hint)) assert.equal(vides, 1, ctx);
      if (/un zéro garde la place des centaines/.test(it.hint)) assert.match(fin, /^0[1-9]/, ctx);
      assert.ok(!/laisse un espace/.test(it.hint), ctx);          /* le pavé n'a pas de touche espace */
    }
    const rang = it.kind === 'decomp' && it.hint.match(/(\d) est le chiffre des (.+)\.$/);
    if (rang) assert.equal(Math.floor(n / VALEUR[rang[2].replace('s', '')]) % 10, Number(rang[1]), ctx);
    if (it.kind === 'mots' && n >= 1000 && n < 1e6) assert.ok(n % 1000 ? n > 2000 || !/avant l’espace, puis/.test(it.hint) : !/la fin|la suite/.test(it.hint), ctx);
  }
  const mille = Array.from({ length: 600 }, (_, s) => gen(1.5, makeRng('mille' + s), { kind: 'mots' })).find(it => it.data.n === 1000);
  assert.match(mille.hint, /trois zéros\u202F: c’est 10\u00A0centaines/);
});

test('variété : 12 questions sans redite, au moins 40 questions par demi-année', () => {
  for (let i = 0; i <= 11; i++) {
    const A = i / 2;
    for (let s = 0; s < 6; s++) {
      const rng = makeRng(`v${i}-${s}`), avoid = new Set(), sujets = new Set();
      for (let k = 0; k < 12; k++) { const it = gen(A, rng, { avoid }); assert.ok(!avoid.has(it.key), it.key); avoid.add(it.key); sujets.add(it.data.n); }
      assert.equal(sujets.size, 12, `A=${A} : deux fois le même nombre`);
    }
    const rng = makeRng('q' + i), cles = new Set();
    for (let k = 0; k < 900; k++) cles.add(gen(A, rng).key);
    assert.ok(cles.size >= 40, `A=${A} : ${cles.size} questions`);
  }
});

test('calendrier : notions et familles déclarables, dates du programme, verrou et type respectés, une révision sur quatre', () => {
  assert.equal(CALENDAR.notions, NOTIONS);
  for (const [id, n] of Object.entries(NOTIONS)) {
    assert.ok(FAM_RE.test(id) && id.startsWith(axis + ':') && Number.isFinite(atLevel(n.at)) && FAMILIES[n.fam], id);
    assert.ok(['bo', 'livret', '2019', 'annee', 'courant', 'caramel'].includes(n.src), id);
    assert.ok(ITEMS.some(it => it.notions.includes(id)), 'notion jamais servie : ' + id);
  }
  for (const f of Object.values(FAMILIES)) assert.ok(/^[a-zà]/.test(f.child) && !/[.?!]$/.test(f.child) && f.adult && f.icon, f.child);
  const verrou = new Set([axis + ':lettres', axis + ':n1000', axis + ':dizaines']), rng = makeRng('verrou');
  for (let k = 0; k < 200; k++) assert.ok(!gen(1.6, rng, { locked: verrou }).notions.some(id => verrou.has(id)));
  assert.ok(gen(0, rng, { locked: new Set(Object.keys(NOTIONS)) }).key, 'tout verrouillé : une question quand même');
  for (const kind of KINDS) assert.equal(gen(2.5, rng, { kind }).kind, kind);
  for (const A of [2.5, 3.5, 4.8]) {
    const vieilles = Array.from({ length: 600 }, () => gen(A, rng)).filter(it => it.A < A - 0.05).length / 600;
    assert.ok(vieilles > 0.12 && vieilles < 0.4, `révisions à A=${A} : ${vieilles}`);
  }
});

test('module pur et léger', () => {
  const src = readFileSync(new URL('../js/content/maths/nombres.js', import.meta.url), 'utf8');
  assert.ok(src.length < 60000 && !/\bdocument\b|\bwindow\b|Math\.random|Date\.now/.test(src));
  assert.equal(fmtNum(4025), '4\u202F025');
});

test('sans voix possible (opts.muet), aucune dictée ; avec la voix, il y en a', () => {
  const kinds = muet => new Set(Array.from({ length: 300 }, (_, i) => gen((i % 57) / 10, makeRng('muet' + i), { muet }).kind));
  assert.ok(!kinds(true).has('dictee') && kinds(false).has('dictee'));
});
