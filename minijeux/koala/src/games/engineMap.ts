import type { AnimalGameId } from './registry';
import { byId } from './more';
import type { ArcadeGameEngine } from './types';
import { chatEngine, chienEngine, lionEngine } from './engines/stealthParkGames';
import { chevalEngine, dauphinEngine, pingouinEngine } from './engines/speedWaveGames';
import { chouetteEngine, dragonEngine, licorneEngine } from './engines/skyFlightGames';
import { capybaraEngine, perroquetEngine, poneyEngine } from './engines/cozyRhythmGames';
import { baleineEngine, oursEngine, poussinEngine } from './engines/waterMazeGames';

export type NonKoalaAnimalId = Exclude<AnimalGameId, 'koala'>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ARCADE_ENGINES: Record<NonKoalaAnimalId, ArcadeGameEngine<any>> = {
  chat: chatEngine,
  chien: chienEngine,
  lion: lionEngine,
  cheval: chevalEngine,
  dauphin: dauphinEngine,
  pingouin: pingouinEngine,
  dragon: dragonEngine,
  licorne: licorneEngine,
  chouette: chouetteEngine,
  poney: poneyEngine,
  capybara: capybaraEngine,
  perroquet: perroquetEngine,
  ours: oursEngine,
  baleine: baleineEngine,
  poussin: poussinEngine,
  ...byId((g) => g.engine),
};
