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
}

export interface RhythmPadConfig {
  label: string;
  color: string;
  keyHint: string;
}

export interface ArcadeGameEngine<TState> {
  id: AnimalGameId;
  controlScheme: ControlScheme;
  actionLabel?: string;
  leftLabel?: string;
  rightLabel?: string;
  rhythmPads?: [RhythmPadConfig, RhythmPadConfig, RhythmPadConfig, RhythmPadConfig];
  backdropColors: [string, string];
  instructions: string;
  createInitial: () => ArcadeRuntime<TState>;
  step: (
    rt: ArcadeRuntime<TState>,
    input: ArcadeInput,
    dt: number,
    fx: AudioFxBridge,
  ) => void;
  draw: (ctx: CanvasRenderingContext2D, rt: ArcadeRuntime<TState>) => void;
}
