import type { SoundNote } from '../game/audio';
import type { AnimalGameId } from './registry';

export const ARCADE_W = 720;
export const ARCADE_H = 640;

export type ControlScheme = 'dpad-action' | 'lr-action' | 'rhythm-4' | 'dpad-only';

export type SwipeDirection = 'left' | 'right' | 'up' | 'down' | null;

export interface ArcadeInput {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  action: boolean;
  justLeft: boolean;
  justRight: boolean;
  justUp: boolean;
  justDown: boolean;
  justAction: boolean;
  pointerX: number | null;
  pointerY: number | null;
  pointerDown: boolean;
  justTap: boolean;
  tapX: number | null;
  tapY: number | null;
  /** Tous les doigts posés sur le terrain, et tous ceux qui viennent de s'y poser (position en x). */
  heldXs?: number[];
  tapXs?: number[];
  swipeDir: SwipeDirection;
}

export interface HudMetric {
  label: string;
  value: string;
  tone?: 'normal' | 'good' | 'warn';
}

export interface ArcadeRuntime<TState> {
  state: TState;
  score: number;
  lives: number;
  maxLives: number;
  level: number;
  /** But du niveau choisi (levels.ts) ; absent : partie sans fin, où le niveau monte tout seul. */
  goal?: number;
  /** Étoiles, anneaux, saumons… attrapés depuis le début du niveau. */
  count?: number;
  status: 'playing' | 'victory' | 'gameover';
  statusText: string;
  banner: string | null;
  metrics: HudMetric[];
}

export interface AudioFxBridge {
  jump: () => void;
  good: () => void;
  bonus: () => void;
  hit: () => void;
  warn: () => void;
  win: () => void;
  note: (freq: number, duration?: number) => void;
  sonar: () => void;
  roar: () => void;
  splash: () => void;
  fire: () => void;
  magic: () => void;
  step: () => void;
  land?: () => void;
  shield?: () => void;
  bossHit?: () => void;
  combo?: (streak: number) => void;
  /** Un son écrit par le jeu (cri, bruit de son univers). */
  play: (notes: SoundNote[]) => void;
}

export interface RhythmPadConfig {
  label: string;
  color: string;
  keyHint: string;
}

export interface SongChoice {
  song: number;
  /** À partir de 1. */
  level: number;
}

export interface ArcadeGameEngine<TState> {
  id: AnimalGameId;
  controlScheme: ControlScheme;
  actionLabel?: string;
  /** Petit mot au-dessus du joystick, quand il ne sert pas à se déplacer. */
  stickLabel?: string;
  /** 4 pistes (◄ ▲ ▼ ►) ou 3 (◄ ▲ ►). */
  rhythmPads?: RhythmPadConfig[];
  /** Musiques proposées avant la partie. */
  songs?: string[];
  /** Le doigt déplace l'animal d'autant qu'il glisse, dans ces limites [gauche, haut, droite, bas] ; la vue peut bouger sans rien changer. */
  fingerDrag?: [number, number, number, number];
  backdropColors: [string, string];
  instructions: string;
  createInitial: (choice?: SongChoice) => ArcadeRuntime<TState>;
  step: (
    rt: ArcadeRuntime<TState>,
    input: ArcadeInput,
    dt: number,
    fx: AudioFxBridge,
  ) => void;
  draw: (ctx: CanvasRenderingContext2D, rt: ArcadeRuntime<TState>) => void;
}
