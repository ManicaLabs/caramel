/* La bibliothèque de la famille (js/core/library.js) : normalisation hostile (frontière de confiance : migrate.js, import
   de sauvegardes), ajout / modification / suppression, attribution à un enfant (copie + src), reprise de l'existant,
   POEMS_MAX, modification d'une poésie avec progression, sauvegardes. Données fictives passées en paramètre pour les
   contenus fournis par Caramel (js/content/library-fr.js). */
import { test, assert, memoryStorage } from './_t.mjs';
import * as L from '../js/core/library.js';
import { normalizeData, migrate } from '../js/core/migrate.js';
import { defaultProfile, normalizeProfile } from '../js/core/profiles.js';
import { POEMS_MAX, poemsOf, applyPoemRun } from '../js/content/poems.js';
import { exportAll, exportProfile, parseBackup } from '../js/ui/backup.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const TODAY = '2026-12-13';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = f => readFileSync(join(root, ...f.split('/')), 'utf8');
const QUATRAIN = 'Le petit lièvre dort dans l’herbe,\nLa lune brille au fond du pré.';
const mkData = (...profs) => normalizeData({ schema: 3, active: profs[0].id, profiles: Object.fromEntries(profs.map(p => [p.id, p])) }, TODAY);
const kid = (id, name = 'Léa', extra = {}) => normalizeProfile({ ...defaultProfile({ id, name, g: 'f', classe: 'CE1', today: TODAY }), ...extra }, TODAY);
const BD = { id: 'bd-ce1-01', classe: 'CE1', title: 'Les mots en -ou', words: [{ w: 'chou' }, { w: 'genou', s: 'Il se blesse au genou' }] };
const BP = { id: 'bp-ce1-01', classe: 'CE1', title: 'Le lièvre', author: 'Anonyme', text: QUATRAIN };

/* ---------- normalisation hostile ---------- */
test('normLibrary : n’importe quoi donne une bibliothèque vide valide', () => {
  for (const v of [null, undefined, 3, 'x', [], { dictees: 'a', poems: 5 }, { dictees: [null, 3, {}, { words: [] }], poems: [{ text: '' }, 'x'] }]) {
    assert.deepEqual(L.normLibrary(v), { dictees: [], poems: [] });
  }
});
test('normLibrary : éléments nettoyés, ids validés et uniques, bornes LIB_MAX', () => {
  const v = {
    dictees: [
      { id: 'ldabc', title: '  Chats  {x}  ', words: ['chat', { w: 'Chat' }, { w: 'rat', s: 'le rat dort' }], d: '2026-12-01' },
      { id: 'ldabc', words: [{ w: 'lune' }], d: 'pas une date' },          /* id en double */
      { id: '../../etc', title: 3, words: [{ w: 'ciel' }] },                 /* id invalide, titre invalide */
      { id: 'lpabc', words: [{ w: 'pré' }] }                                /* mauvais préfixe */
    ],
    poems: [{ id: 'lpxyz', title: 'T', author: 'A'.repeat(200), text: QUATRAIN + '\u0007', created: '2026-12-02', stage: 5, best: 5, runs: 9, src: 'x' }]
  };
  const lib = L.normLibrary(v);
  assert.equal(lib.dictees.length, 4);
  assert.equal(new Set(lib.dictees.map(x => x.id)).size, 4, 'ids uniques');
  for (const x of lib.dictees) assert.match(x.id, /^ld[a-z0-9]{1,16}$/);
  assert.equal(lib.dictees[0].id, 'ldabc');
  assert.deepEqual(lib.dictees[0].words, [{ w: 'chat' }, { w: 'rat', s: 'Le rat dort.' }], 'doublon retiré, phrase nettoyée');
  assert.equal(lib.dictees[0].title, 'Chats x', 'jetons de template retirés');
  assert.equal(lib.dictees[0].d, '2026-12-01');
  assert.match(lib.dictees[1].d, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(lib.dictees[1].title, /^Dictée du /, 'titre par défaut');
  assert.deepEqual(Object.keys(lib.poems[0]).sort(), ['author', 'created', 'id', 'text', 'title'], 'ni progression ni champ inconnu dans la bibliothèque');
  assert.ok(lib.poems[0].author.length <= 40);
  assert.equal(lib.poems[0].id, 'lpxyz');
  assert.deepEqual(L.normLibrary(lib), lib, 'idempotent');
  const big = { dictees: Array.from({ length: 80 }, (_, i) => ({ words: [{ w: 'mot' + 'abcdefghij'[i % 10] + String.fromCharCode(97 + (i % 26)) }] })), poems: Array.from({ length: 80 }, (_, i) => ({ text: 'vers ' + i })) };
  const b = L.normLibrary(big);
  assert.equal(b.dictees.length, L.LIB_MAX);
  assert.equal(b.poems.length, L.LIB_MAX);
});
test('normLibrary : clés __proto__ rejetées, rien ne pollue Object', () => {
  const v = JSON.parse('{"__proto__":{"polluted":1},"dictees":[{"__proto__":{"polluted":2},"constructor":"x","words":[{"w":"chat","__proto__":{"p":1}}]}],"poems":[{"__proto__":{"polluted":3},"text":"un vers","constructor":{"prototype":{"x":1}}}]}');
  const lib = L.normLibrary(v);
  assert.equal({}.polluted, undefined);
  assert.equal(lib.dictees.length, 1);
  assert.equal(Object.keys(lib).sort().join(), 'dictees,poems');
  assert.equal(Object.prototype.hasOwnProperty.call(lib.dictees[0], 'constructor'), false);
  const data = normalizeData(JSON.parse('{"schema":3,"profiles":{},"library":{"__proto__":{"polluted":4},"dictees":[],"poems":[]}}'), TODAY);
  assert.equal({}.polluted, undefined);
  assert.deepEqual(data.library, { dictees: [], poems: [] });
});
test('migrate / normalizeData : la bibliothèque est normalisée au chargement et à l’import, absente si absente', () => {
  const st = memoryStorage({ 'caramel-v3': JSON.stringify({ schema: 3, active: 'p1', profiles: { p1: kid('p1') },
    library: { dictees: [{ id: 'ldaa', title: 'Ok', words: [{ w: 'chat' }, 7, null] }, { words: 5 }], poems: [{ text: QUATRAIN }, { text: 7 }] } }) });
  const { data } = migrate(st, TODAY);
  assert.equal(data.library.dictees.length, 1);
  assert.equal(data.library.poems.length, 1);
  assert.deepEqual(data.library.dictees[0].words, [{ w: 'chat' }]);
  const none = normalizeData({ schema: 3, profiles: { p1: kid('p1') } }, TODAY);
  assert.equal('library' in none, false, 'pas de clé créée toute seule');
});

/* ---------- ajouter, modifier, supprimer ---------- */
test('ajouter, modifier, supprimer : la plus récente en tête, titre par défaut, bornes', () => {
  const lib = L.normLibrary(null);
  const a = L.addDictee(lib, { title: '', words: [{ w: 'chat' }], d: '2026-12-13' }, 1000);
  assert.equal(a.ok, true);
  assert.equal(a.item.title, 'Dictée du 13 décembre');
  const b = L.addDictee(lib, { title: 'Les -ou', words: [{ w: 'chou' }] }, 2000);
  assert.deepEqual(lib.dictees.map(x => x.id), [b.item.id, a.item.id]);
  assert.notEqual(a.item.id, b.item.id);
  assert.deepEqual(L.addDictee(lib, { words: [] }), { ok: false, reason: 'invalid' });
  const u = L.updateDictee(lib, a.item.id, { title: 'Chats', words: [{ w: 'chat' }, { w: 'chaton' }] });
  assert.equal(u.ok, true);
  assert.equal(lib.dictees[1].title, 'Chats');
  assert.equal(lib.dictees[1].id, a.item.id, 'même id, même place');
  assert.equal(L.updateDictee(lib, 'ldnope', { words: [{ w: 'x1' }] }).reason, 'missing');
  assert.equal(L.removeItem(lib, 'd', a.item.id), true);
  assert.equal(L.removeItem(lib, 'd', a.item.id), false);
  const p = L.addPoem(lib, { title: '', text: QUATRAIN, author: 'X' });
  assert.equal(p.item.title, 'Le petit lièvre dort dans l’herbe', 'titre : premier vers');
  assert.equal(L.updatePoem(lib, p.item.id, { title: 'Lièvre', text: QUATRAIN + '\nFin du vers.' }).item.created, p.item.created);
  assert.equal(L.removeItem(lib, 'p', p.item.id), true);
  const full = L.normLibrary(null);
  for (let i = 0; i < L.LIB_MAX; i++) assert.equal(L.addPoem(full, { text: 'vers ' + i }, 5000 + i).ok, true);
  assert.deepEqual(L.addPoem(full, { text: 'un de plus' }), { ok: false, reason: 'full' });
  const c = L.copyDictee(lib, BD, 9000);
  assert.equal(c.ok, true);
  assert.equal(c.item.id.startsWith('ld'), true, 'une copie est un élément familial (jamais bd-…)');
});

/* ---------- attribuer ---------- */
test('assignDictee : copie la liste, d = aujourd’hui, src = id (élément familial ou fourni)', () => {
  const lib = L.normLibrary(null);
  const it = L.addDictee(lib, { title: 'T', words: [{ w: 'chat' }, { w: 'rat', s: 'Le rat.' }], d: '2026-01-01' }).item;
  const p = kid('p1', 'Léa', { dictee: { words: [{ w: 'ancien' }], d: '2026-10-01', src: 'ldvieux' } });
  assert.equal(L.assignDictee(p, it, TODAY), true);
  assert.deepEqual(p.dictee, { words: [{ w: 'chat' }, { w: 'rat', s: 'Le rat.' }], d: TODAY, src: it.id });
  p.dictee.words[0].w = 'changé';
  assert.equal(it.words[0].w, 'chat', 'copie indépendante');
  assert.equal(L.assignDictee(p, BD, TODAY), true);
  assert.equal(p.dictee.src, 'bd-ce1-01');
  assert.equal(L.assignDictee(p, { id: 'x', words: [] }, TODAY), false);
  assert.equal(p.dictee.src, 'bd-ce1-01', 'une liste vide ne remplace rien');
  /* normDictee garde src à travers normalizeProfile (rechargement, import) */
  assert.equal(normalizeProfile(JSON.parse(JSON.stringify(p)), TODAY).dictee.src, 'bd-ce1-01');
});
test('assignPoem : copie avec src, pas de doublon, progression gardée, POEMS_MAX respecté, unassignPoem', () => {
  const lib = L.normLibrary(null);
  const it = L.addPoem(lib, { title: 'Lièvre', author: 'X', text: QUATRAIN }).item;
  const p = kid('p1');
  assert.deepEqual(L.assignPoem(p, it, TODAY), { ok: true });
  const mine = poemsOf(p);
  assert.equal(mine.length, 1);
  assert.equal(mine[0].src, it.id);
  assert.notEqual(mine[0].id, it.id);
  assert.equal(mine[0].stage, 1);
  assert.equal(mine[0].author, 'X');
  /* l'enfant progresse, puis on rajoute la même : rien ne bouge */
  mine[0].best = 2; mine[0].stage = 3; mine[0].runs = 4;
  assert.deepEqual(L.assignPoem(p, it, TODAY), { ok: false, reason: 'dup' });
  assert.equal(poemsOf(p).length, 1);
  assert.equal(poemsOf(p)[0].stage, 3);
  assert.equal(L.assignPoem(p, BP, TODAY).ok, true);
  assert.equal(poemsOf(p)[0].src, 'bp-ce1-01', 'la plus récente en tête');
  assert.equal(L.unassignPoem(p, poemsOf(p)[0].id), true);
  assert.equal(L.unassignPoem(p, 'poinconnu'), false);
  assert.equal(lib.poems.length, 1, 'la bibliothèque n’est pas touchée');
  assert.equal(L.unassignPoem(p, poemsOf(p)[0].id), true);
  assert.equal('poems' in p, false, 'plus de poésie : le champ disparaît');
  for (let i = 0; i < POEMS_MAX; i++) assert.equal(L.assignPoem(p, { id: 'bp-x-' + i, title: 'P' + i, text: 'vers numéro ' + i }, TODAY, 100 + i).ok, true);
  assert.deepEqual(L.assignPoem(p, { id: 'bp-x-plein', text: 'un vers de plus' }, TODAY), { ok: false, reason: 'full' });
  assert.equal(poemsOf(p).length, POEMS_MAX);
  assert.equal(new Set(poemsOf(p).map(x => x.id)).size, POEMS_MAX, 'ids distincts');
  assert.deepEqual(L.assignPoem(kid('p2'), { id: 'bp-vide', text: '' }, TODAY), { ok: false, reason: 'invalid' });
});

/* ---------- modification d'une poésie de la famille ---------- */
test('syncPoemCopies : titre et auteur mis à jour partout, progression gardée ; texte changé : étape 1', () => {
  const lib = L.normLibrary(null);
  const it = L.addPoem(lib, { title: 'Lièvre', text: QUATRAIN }).item;
  const a = kid('p1', 'Léa'), b = kid('p2', 'Tom');
  L.assignPoem(a, it, TODAY); L.assignPoem(b, it, TODAY); L.assignPoem(b, BP, TODAY);
  const pa = poemsOf(a)[0], pb = poemsOf(b).find(x => x.src === it.id);
  Object.assign(pa, { best: 3, stage: 4, runs: 7, last: '2026-12-10' });
  Object.assign(pb, { best: 5, stage: 5, runs: 9, done: '2026-12-01', lex: 'm1', oov: ['x'] });
  const data = mkData(a, b);
  const A = data.profiles.p1, B = data.profiles.p2;
  const ra = poemsOf(A)[0], rb = poemsOf(B).find(x => x.src === it.id);
  /* 1. titre et auteur seulement */
  assert.equal(L.updatePoem(lib, it.id, { title: 'Le Lièvre', author: 'La Fontaine', text: QUATRAIN }).ok, true);
  assert.equal(L.syncPoemCopies(data, lib.poems[0]), 2);
  assert.equal(ra.title, 'Le Lièvre'); assert.equal(ra.author, 'La Fontaine');
  assert.deepEqual([ra.best, ra.stage, ra.runs], [3, 4, 7], 'progression gardée');
  assert.deepEqual([rb.best, rb.done, rb.lex], [5, '2026-12-01', 'm1'], 'sue par cœur : gardé, mots déjà vérifiés');
  assert.equal(poemsOf(B).find(x => x.src === 'bp-ce1-01').title, 'Le lièvre', 'les autres poésies ne bougent pas');
  /* 2. texte changé : étape 1 */
  const t2 = QUATRAIN + '\nIl ira courir.';
  const r2 = L.updatePoem(lib, it.id, { title: 'Le Lièvre', author: 'La Fontaine', text: t2 });
  L.syncPoemCopies(data, r2.item);
  for (const x of [ra, rb]) {
    assert.equal(x.text, r2.item.text);
    assert.deepEqual([x.best, x.stage], [0, 1]);
    assert.equal(x.done, undefined); assert.equal(x.lex, undefined); assert.equal(x.oov, undefined);
  }
  assert.equal(ra.runs, 7, 'les entraînements passés restent comptés');
  assert.equal(L.syncPoemCopies(data, { id: 'lpinconnu', title: 'x', text: 'y' }), 0);
  /* la copie modifiée reste lisible par la normalisation du profil */
  assert.equal(normalizeProfile(JSON.parse(JSON.stringify(A)), TODAY).poems[0].src, it.id);
});
test('la progression par cœur d’une copie ne dépend pas des autres enfants', () => {
  const it = { id: 'lpshared', title: 'T', text: QUATRAIN };
  const a = kid('p1'), b = kid('p2');
  L.assignPoem(a, it, TODAY); L.assignPoem(b, it, TODAY);
  applyPoemRun(a, poemsOf(a)[0].id, { stage: 1, read: 14, total: 14, helps: 0, verses: 2, ms: 1000 }, TODAY);
  assert.equal(poemsOf(a)[0].best, 1);
  assert.equal(poemsOf(b)[0].best, 0);
});

/* ---------- reprise de l'existant ---------- */
test('adoptExisting : liste et poésies sans src entrent une fois dans la bibliothèque, dédoublonnées par contenu', () => {
  const words = [{ w: 'chat' }, { w: 'rat', s: 'Le rat.' }];
  const a = kid('p1', 'Léa', { dictee: { words, d: '2026-11-20' }, poems: [{ id: 'poa1', title: 'Lièvre', text: QUATRAIN, created: '2026-11-01', best: 2, stage: 3, runs: 5 }] });
  const b = kid('p2', 'Tom', { dictee: { words, d: '2026-12-01' }, poems: [{ id: 'pob1', title: 'Autre titre', text: QUATRAIN }, { id: 'pob2', title: 'Seconde', text: 'Un autre vers\nEt un second' }] });
  const c = kid('p3', 'Zoé', { dictee: { words: [{ w: 'lune' }], d: '2026-12-02', src: 'bd-ce1-01' } });
  const data = mkData(a, b, c);
  assert.equal(L.needsAdopt(data), true);
  const n = L.adoptExisting(data);
  assert.ok(n >= 5);
  assert.equal(data.library.dictees.length, 1, 'même liste chez deux enfants : un seul élément');
  assert.equal(data.library.poems.length, 2, 'même texte chez deux enfants : un seul élément');
  assert.equal(data.library.dictees[0].d, '2026-11-20');
  assert.equal(data.profiles.p1.dictee.src, data.library.dictees[0].id);
  assert.equal(data.profiles.p2.dictee.src, data.library.dictees[0].id);
  assert.equal(data.profiles.p3.dictee.src, 'bd-ce1-01', 'src déjà là : intact');
  const pa = poemsOf(data.profiles.p1)[0];
  assert.equal(pa.src, poemsOf(data.profiles.p2)[0].src);
  assert.deepEqual([pa.best, pa.stage, pa.runs, pa.id], [2, 3, 5, 'poa1'], 'progression et id du profil intacts');
  assert.deepEqual(L.normLibrary(data.library), data.library);
  assert.equal(L.needsAdopt(data), false);
  assert.equal(L.adoptExisting(data), 0, 'idempotent');
  assert.equal(JSON.stringify(normalizeData(JSON.parse(JSON.stringify(data)), TODAY)), JSON.stringify(data), 'stable au rechargement');
  assert.equal(L.adoptExisting(mkData(kid('p1'))), 0);
  assert.equal(L.adoptExisting(null), 0);
});
test('adoptExisting : src illisible (non texte) repris comme absent ; bibliothèque pleine : pas de src, pas de perte', () => {
  const a = kid('p1', 'Léa', { dictee: { words: [{ w: 'chat' }], d: TODAY, src: { x: 1 } } });
  const data = mkData(a);
  assert.equal(L.adoptExisting(data), 1);
  assert.equal(typeof data.profiles.p1.dictee.src, 'string');
  const full = mkData(kid('p1', 'Léa', { dictee: { words: [{ w: 'chat' }], d: TODAY } }));
  full.library = L.normLibrary({ dictees: Array.from({ length: L.LIB_MAX }, (_, i) => ({ words: [{ w: 'x' + String.fromCharCode(97 + i % 26) + String.fromCharCode(97 + (i / 26 | 0)) }] })) });
  assert.equal(full.library.dictees.length, L.LIB_MAX);
  L.adoptExisting(full);
  assert.equal(full.profiles.p1.dictee.src, undefined);
  assert.deepEqual(full.profiles.p1.dictee.words, [{ w: 'chat' }], 'la liste de l’enfant est intacte');
});

/* ---------- contenus fournis ---------- */
test('builtinFor : filtre par classe, ordre CP → CM2, éléments invalides ignorés', () => {
  const list = [{ id: 'bd-cm1-01', classe: 'CM1' }, { id: 'bd-cp-01', classe: 'CP' }, { id: 'bd-cp-02', classe: 'CP' }, null, { classe: 'CP' }, { id: 'bd-ce1-01', classe: 'CE1' }];
  assert.deepEqual(L.builtinFor(list, 'CP').map(x => x.id), ['bd-cp-01', 'bd-cp-02']);
  assert.deepEqual(L.builtinFor(list, '').map(x => x.id), ['bd-cp-01', 'bd-cp-02', 'bd-ce1-01', 'bd-cm1-01']);
  assert.deepEqual(L.builtinFor(list, 'CM2'), []);
  assert.deepEqual(L.builtinFor(null, 'CP'), []);
});

/* ---------- sauvegardes ---------- */
test('sauvegardes : exportAll contient la bibliothèque, exportProfile les copies (src) ; l’import la normalise', () => {
  const a = kid('p1');
  const data = mkData(a);
  const lib = L.ensureLibrary(data);
  const d = L.addDictee(lib, { title: 'Les -ou', words: [{ w: 'chou' }] }).item;
  const po = L.addPoem(lib, { title: 'Lièvre', text: QUATRAIN }).item;
  L.assignDictee(data.profiles.p1, d, TODAY);
  L.assignPoem(data.profiles.p1, po, TODAY);
  const all = JSON.parse(exportAll(data, { today: TODAY }).json);
  assert.deepEqual(all.data.library, data.library);
  const one = JSON.parse(exportProfile(data.profiles.p1, { today: TODAY }).json);
  assert.equal(one.profile.dictee.src, d.id);
  assert.equal(one.profile.poems[0].src, po.id);
  assert.equal('library' in one, false);
  /* import « tout remplacer » : une sauvegarde hostile passe par normalizeData */
  all.data.library.dictees.push({ id: '__proto__', words: [{ w: 'x' }], title: '<img onerror=1>' });
  all.data.library.poems.push({ text: 5 });
  const back = normalizeData(JSON.parse(JSON.stringify(all.data)), TODAY);
  assert.equal(back.library.dictees.length, 2);
  assert.equal(back.library.poems.length, 1);
  assert.equal(back.library.dictees[1].title.includes('__proto__'), false);
  assert.equal(typeof parseBackup, 'function');
});

/* ---------- l'espace parents (sources) ---------- */
test('espace parents : les deux cartes passent par la bibliothèque, sans toucher aux jeux ; vouvoiement', () => {
  const dic = SRC('js/ui/dictee-parents.js'), poe = SRC('js/ui/poems-parents.js'), lib = SRC('js/ui/library-parents.js');
  for (const s of [dic, poe, lib]) assert.match(s, /core\/library\.js/);
  assert.match(dic, /Choisir une autre dictée/);
  assert.match(dic, /Nouvelle dictée/);
  assert.match(poe, /Ajouter depuis la bibliothèque/);
  assert.match(poe, /Nouvelle poésie/);
  assert.match(lib, /content\/library-fr\.js/);
  for (const f of ['js/core/library.js', 'js/ui/library-parents.js', 'js/ui/dictee-parents.js', 'js/ui/poems-parents.js']) {
    assert.equal([...SRC(f)].filter(c => { const n = c.codePointAt(0); return n === 0xa0 || n === 0x202f || (n >= 0x2000 && n <= 0x200d) || n === 0x2028 || n === 0x2029 || n === 0x2060 || n === 0xfeff; }).length, 0, f + ' : espaces spéciales en escape, pas en littéral');
  }
  assert.doesNotMatch(lib, /\btu\b|\bton\b|\bta\b/i, 'vouvoiement');
  assert.doesNotMatch(SRC('js/games/dictee.js'), /library/i, 'le jeu lit profile.dictee, pas la bibliothèque');
  assert.doesNotMatch(SRC('js/games/course.js'), /library/i);
});
