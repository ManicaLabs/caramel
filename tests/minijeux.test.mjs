/* Mini-jeux des animaux (v2.9, js/games/index.js MINI_GAMES) : chacun est lié à un animal qui existe, et sa page compilée
   (minijeux/<id>/ → npm run build → jeux/<id>/) est bien dans le site, sans appel à un service extérieur. */
import { test, assert } from './_t.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { GAMES, MINI_GAMES, MINI_GAMES_URL, miniGamesOf } from '../js/games/index.js';
import { MOUNTS } from '../js/content/companion-data.js';
import { ZONES, zoneOf } from '../js/content/village-data.js';
import { axisSubject } from '../js/core/axes.js';
import { miniStars, MINI_STARS_KEY } from '../js/core/mini-time.js';
import { GAME_ART } from '../js/ui/game-art.js';

test('chaque mini-jeu : un animal connu, un jeu de la page compilée, aucune ressource extérieure', () => {
  assert.ok(MINI_GAMES.length > 0);
  const page = new URL('../' + MINI_GAMES_URL, import.meta.url);
  assert.ok(existsSync(page), MINI_GAMES_URL + ' absent : lancer npm run build dans minijeux/koala');
  assert.doesNotMatch(readFileSync(page, 'utf8'), /(src|href)="(https?:)?\/\//, MINI_GAMES_URL + ' : ressource extérieure');
  const registry = readFileSync(new URL('../minijeux/koala/src/games/registry.ts', import.meta.url), 'utf8');
  /* v2.12 : un fichier par jeu dans more/, rassemblés par index.ts */
  const more = new URL('../minijeux/koala/src/games/more/', import.meta.url);
  const index = readFileSync(new URL('index.ts', more), 'utf8');
  const metas = registry + readdirSync(more).filter(f => /^[a-z-]+\.tsx$/.test(f) && index.includes("'./" + f.slice(0, -4) + "'")).map(f => readFileSync(new URL(f, more), 'utf8')).join('\n');
  const pets = new Set();
  for (const m of MINI_GAMES) {
    assert.ok(MOUNTS[m.pet], m.game + ' : animal inconnu');
    assert.ok(!pets.has(m.pet), m.pet + ' : deux jeux'); pets.add(m.pet);
    assert.ok(metas.includes("id: '" + m.game + "'"), m.game + ' : absent du registre du jeu');
  }
  assert.equal(pets.size, Object.keys(MOUNTS).length, 'un jeu par animal');
});

/* ---------- le menu « Choisis ton jeu » (v2.14, js/ui/balade.js) ---------- */
test('menu, exercices : un dessin, une matière et une phrase pour chaque jeu', () => {
  assert.deepEqual(Object.keys(GAME_ART).sort(), GAMES.map(g => g.id).sort(), 'un dessin par jeu, aucun en trop');
  for (const g of GAMES) {
    assert.match(GAME_ART[g.id], /^<svg viewBox="0 0 96 72"[^>]*aria-hidden="true"/, g.id);
    assert.doesNotMatch(GAME_ART[g.id], /NaN|undefined| id=/, g.id + ' : dessin abîmé, ou identifiant (deux menus à la suite)');
    assert.ok(['fr', 'ma'].includes(axisSubject(g.primary)) && g.axes.every(a => axisSubject(a) === axisSubject(g.primary)), g.id + ' : une seule matière');
    assert.ok(g.short && g.blurb, g.id + ' : nom court et phrase');
  }
});

test('menu, jeux : dans l’ordre des milieux du village, sans en perdre', () => {
  const all = miniGamesOf();
  assert.equal(all.length, MINI_GAMES.length);
  assert.deepEqual([...new Set(all.map(m => zoneOf(m.pet)))], ZONES.map(z => z.id), 'ferme, forêt… : un milieu après l’autre');
  assert.equal(all.filter((m, i) => i && zoneOf(m.pet) !== zoneOf(all[i - 1].pet)).length, ZONES.length - 1, 'un milieu n’est jamais coupé en deux');
  assert.deepEqual(miniGamesOf(['dolphin', 'tiger', 'owl', 'pony']).map(m => m.pet), ['pony', 'owl', 'tiger', 'dolphin']);
  assert.deepEqual(miniGamesOf([]), []);
});

test('menu, étoiles : le total des niveaux ; une note absente ou abîmée ne casse rien', () => {
  const read = v => miniStars('p1', { getItem: k => (k === MINI_STARS_KEY + 'p1' ? (typeof v === 'string' ? v : JSON.stringify(v)) : null) });
  assert.deepEqual(read({ animals: { chat: { stars: 2, levelStars: [3, 2, 1] }, poney: { stars: 2 }, lion: { stars: 0 } } }), { chat: 6, poney: 2, lion: 0 });
  assert.deepEqual(read({ animals: { chat: null, poney: { stars: '3', levelStars: 'x' }, lion: { stars: 99, levelStars: [null, -4, 'a', 7] }, ours: 5 } }), { poney: 3, lion: 3, ours: 0 });
  for (const bad of ['', '{', 'null', '[]', '{"animals":null}', '{"animals":7}']) assert.deepEqual(read(bad), {}, bad);
  assert.deepEqual(miniStars('p1', { getItem: () => { throw new Error('refusé'); } }), {});
  assert.deepEqual(miniStars('p1', { getItem: () => null }), {});
});

test('menu, câblage : « Jeux » depuis le 💛 du compagnon, « Exercices » d’habitude ; l’école et la récompense sans onglets', () => {
  const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const home = src('js/ui/home.js'), bl = src('js/ui/balade.js');
  assert.match(home, /openFreeGames\(\{ title, tab, from: '#\/home' \}\)/);
  assert.match(home, /openGames\(frTypo\('Encore un jeu \?'\)\)/); assert.match(home, /openGames\(frTypo\('Choisis ton jeu'\), 'jeux'\)/);
  assert.match(bl, /tab = 'exos', only = null/); assert.match(bl, /if \(only\) return openGamePicker\(/);
});
