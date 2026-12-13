/* Mini-jeux des animaux (v2.9, js/games/index.js MINI_GAMES) : chacun est lié à un animal qui existe, et sa page compilée
   (minijeux/<id>/ → npm run build → jeux/<id>/) est bien dans le site, sans appel à un service extérieur. */
import { test, assert } from './_t.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { MINI_GAMES } from '../js/games/index.js';
import { MOUNTS } from '../js/content/companion-data.js';

test('chaque mini-jeu : un animal connu, une page compilée, aucune ressource extérieure', () => {
  assert.ok(MINI_GAMES.length > 0);
  for (const m of MINI_GAMES) {
    assert.ok(MOUNTS[m.pet], m.id + ' : animal inconnu');
    const page = new URL('../' + m.url, import.meta.url);
    assert.ok(existsSync(page), m.url + ' absent : lancer npm run build dans minijeux/' + m.id);
    assert.doesNotMatch(readFileSync(page, 'utf8'), /(src|href)="(https?:)?\/\//, m.url + ' : ressource extérieure');
  }
});
