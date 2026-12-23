import type { AnimalGame } from './kit';
import { cochonInde } from './cochon-inde';
import { serpent } from './serpent';
import { kangourou } from './kangourou';
import { lapin } from './lapin';
import { loup } from './loup';
import { tigre } from './tigre';
import { crocodile } from './crocodile';
import { hippopotame } from './hippopotame';
import { flamant } from './flamant';
import { girafe } from './girafe';
import { panda } from './panda';
import { pandaRoux } from './panda-roux';

export type MoreId =
  | 'panda' | 'panda-roux' | 'crocodile' | 'hippopotame' | 'serpent' | 'cochon-inde'
  | 'loup' | 'tigre' | 'flamant' | 'girafe' | 'lapin' | 'kangourou';

/** Un import et une ligne par animal. */
export const MORE_GAMES: AnimalGame[] = [
  lapin,
  kangourou,
  flamant,
  girafe,
  loup,
  tigre,
  serpent,
  cochonInde,
  crocodile,
  hippopotame,
  panda,
  pandaRoux,
];

export const moreGame = (id: string): AnimalGame | undefined => MORE_GAMES.find((g) => g.meta.id === id);

/** { id: valeur } pour compléter les tables des 15 premiers jeux. */
export function byId<T>(pick: (g: AnimalGame) => T): Record<MoreId, T> {
  return Object.fromEntries(MORE_GAMES.map((g) => [g.meta.id, pick(g)])) as Record<MoreId, T>;
}
