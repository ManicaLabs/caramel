// Un animal de plus = un fichier de ce dossier, qui dit tout de son jeu ; index.ts les rassemble.
import type { ReactNode } from 'react';
import type { MusicSequence, SoundNote } from '../../game/audio';
import type { AnimalGameMeta } from '../registry';
import type { StarThreshold } from '../progression';
import type { GameLevels } from '../levels';
import type { Framing } from '../view';
import type { ArcadeGameEngine } from '../types';

export interface AnimalGame {
  meta: AnimalGameMeta;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  engine: ArcadeGameEngine<any>;
  /** 6 phrases (une par niveau), et le but chiffré. */
  levels: GameLevels;
  /** Ce que la caméra montre sur téléphone. */
  framing: Framing;
  /** Scores de la salle des trophées. */
  stars: StarThreshold;
  /** Sa musique à lui. */
  music: MusicSequence;
  /** Son cri, au départ du niveau et à la victoire (même recette que js/content/cries.js). */
  cry: SoundNote[];
  /** Intérieur d'un <svg viewBox="0 0 48 48"> : sa tête. */
  icon: ReactNode;
}

export type { ArcadeInput, ArcadeRuntime, AudioFxBridge } from '../types';
export type { MusicSequence, SoundNote };

/** But : rt.count choses attrapées, `first` au niveau 1 puis `more` de plus par niveau. */
export const counted = (icon: string, first: number, more: number): GameLevels['goal'] => ({
  icon,
  value: (rt) => rt.count ?? 0,
  target: (level) => first + more * (level - 1),
});
/** Tenir jusqu'au bout, en secondes. */
export const seconds = (first: number, more: number): GameLevels['goal'] => ({
  icon: '⏳',
  value: (rt) => Math.floor(rt.state.time),
  target: (level) => first + more * (level - 1),
});
