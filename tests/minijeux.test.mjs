/* Mini-jeux des animaux (v2.9, js/games/index.js MINI_GAMES) : chacun est lié à un animal qui existe, et sa page compilée
   (minijeux/<id>/ → npm run build → jeux/<id>/) est bien dans le site, sans appel à un service extérieur. */
import { test, assert } from './_t.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { MINI_GAMES, MINI_GAMES_URL } from '../js/games/index.js';
import { MOUNTS } from '../js/content/companion-data.js';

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
