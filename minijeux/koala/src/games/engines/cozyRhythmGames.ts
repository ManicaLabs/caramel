import { ARCADE_H, ARCADE_W, type ArcadeGameEngine } from '../types';
import {
  drawFloatingPopups,
  drawParticles,
  drawPowerOrb,
  drawShieldAura,
  drawSpeedStreaks,
  spawnParticles,
  stepFloatingPopups,
  stepParticles,
  type AnimParticle,
  type FloatingPopup,
} from '../bonusVisuals';
import {
  drawCapybaraSprite,
  drawOnsenItemSprite,
  drawParrotSprite,
  drawPonySprite,
} from '../sprites';
import {
  drawCompanionAssistBeam,
  drawCompanionTag,
  drawCrowMonsterSprite,
  drawDucklingCompanionSprite,
  drawFoalCompanionSprite,
  drawIceCubeObstacleSprite,
  drawTeasingMonkeySprite,
  drawToucanCompanionSprite,
} from '../levelElements';

/* ============================================================================
 * 10. PONEY — Paddock en Rythme (Vraies mélodies, notes tenues & Fièvre ×2)
 * ============================================================================ */
/** Niveau à partir duquel le poney peut envoyer 3 notes ensemble (avant : 2 au plus, pour deux doigts). */
export const PONEY_THREE_NOTES_LEVEL = 6;

export type PoneyCueKind = 'normal' | 'golden' | 'heart' | 'shield' | 'thorn';

export interface PoneyMelodyNote {
  lane: 0 | 1 | 2;
  freq: number;
  gap: number;
  holdSec: number;
  harmonyLane?: 0 | 1 | 2;
}

export interface PoneySong {
  title: string;
  notes: PoneyMelodyNote[];
}

export const PONEY_SONGS: PoneySong[] = [
  {
    title: 'Au Clair de la Lune',
    notes: [
      { lane: 0, freq: 523.25, gap: 0.56, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.56, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.56, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.56, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 1.15, holdSec: 0.72 },
      { lane: 1, freq: 587.33, gap: 1.1, holdSec: 0.68 },
      { lane: 0, freq: 523.25, gap: 0.56, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.56, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.56, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.56, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 1.35, holdSec: 0.85 },
    ],
  },
  {
    title: 'Frère Jacques',
    notes: [
      { lane: 0, freq: 523.25, gap: 0.54, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.54, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.54, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.65, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.54, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.54, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.54, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.65, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.54, holdSec: 0 },
      { lane: 0, freq: 698.46, gap: 0.54, holdSec: 0 },
      { lane: 1, freq: 783.99, gap: 1.2, holdSec: 0.75 },
      { lane: 2, freq: 659.25, gap: 0.54, holdSec: 0 },
      { lane: 0, freq: 698.46, gap: 0.54, holdSec: 0 },
      { lane: 1, freq: 783.99, gap: 1.3, holdSec: 0.82 },
    ],
  },
  {
    title: 'Brille, Petite Étoile',
    notes: [
      { lane: 0, freq: 523.25, gap: 0.55, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.55, holdSec: 0 },
      { lane: 1, freq: 783.99, gap: 0.55, holdSec: 0 },
      { lane: 1, freq: 783.99, gap: 0.55, holdSec: 0 },
      { lane: 2, freq: 880.0, gap: 0.55, holdSec: 0 },
      { lane: 2, freq: 880.0, gap: 0.55, holdSec: 0 },
      { lane: 1, freq: 783.99, gap: 1.25, holdSec: 0.8 },
      { lane: 0, freq: 698.46, gap: 0.55, holdSec: 0 },
      { lane: 0, freq: 698.46, gap: 0.55, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.55, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.55, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.55, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.55, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 1.35, holdSec: 0.88 },
    ],
  },
  {
    title: 'Ode à la Joie',
    notes: [
      { lane: 2, freq: 659.25, gap: 0.52, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.52, holdSec: 0 },
      { lane: 0, freq: 698.46, gap: 0.52, holdSec: 0 },
      { lane: 1, freq: 783.99, gap: 0.52, holdSec: 0 },
      { lane: 1, freq: 783.99, gap: 0.52, holdSec: 0 },
      { lane: 0, freq: 698.46, gap: 0.52, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.52, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.52, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.52, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.52, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.52, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.62, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 1.1, holdSec: 0.72 },
      { lane: 1, freq: 587.33, gap: 0.52, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 1.3, holdSec: 0.85 },
    ],
  },
  {
    title: 'Sur le Pont d’Avignon',
    notes: [
      { lane: 0, freq: 523.25, gap: 0.5, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.5, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.52, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.52, holdSec: 0 },
      { lane: 2, freq: 783.99, gap: 0.95, holdSec: 0.62 },
      { lane: 2, freq: 659.25, gap: 0.5, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.5, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.55, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.5, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.5, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 1.25, holdSec: 0.8, harmonyLane: 2 },
    ],
  },
  {
    title: 'À la Claire Fontaine',
    notes: [
      { lane: 0, freq: 523.25, gap: 0.52, holdSec: 0 },
      { lane: 1, freq: 659.25, gap: 0.52, holdSec: 0 },
      { lane: 1, freq: 659.25, gap: 0.52, holdSec: 0 },
      { lane: 0, freq: 587.33, gap: 0.52, holdSec: 0 },
      { lane: 1, freq: 659.25, gap: 0.52, holdSec: 0 },
      { lane: 0, freq: 587.33, gap: 0.95, holdSec: 0.6 },
      { lane: 0, freq: 523.25, gap: 0.52, holdSec: 0 },
      { lane: 1, freq: 659.25, gap: 0.52, holdSec: 0 },
      { lane: 2, freq: 783.99, gap: 0.52, holdSec: 0, harmonyLane: 0 },
      { lane: 1, freq: 659.25, gap: 1.2, holdSec: 0.78 },
    ],
  },
  {
    title: 'Alouette',
    notes: [
      { lane: 0, freq: 523.25, gap: 0.48, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.48, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.48, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.48, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.48, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.48, holdSec: 0 },
      { lane: 1, freq: 587.33, gap: 0.48, holdSec: 0 },
      { lane: 2, freq: 659.25, gap: 0.48, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 0.95, holdSec: 0.65, harmonyLane: 2 },
      { lane: 2, freq: 783.99, gap: 1.2, holdSec: 0.8 },
    ],
  },
  {
    title: 'Valse des Étoiles',
    notes: [
      { lane: 0, freq: 523.25, gap: 0.48, holdSec: 0, harmonyLane: 2 },
      { lane: 1, freq: 659.25, gap: 0.48, holdSec: 0 },
      { lane: 2, freq: 783.99, gap: 0.55, holdSec: 0 },
      { lane: 0, freq: 587.33, gap: 0.48, holdSec: 0, harmonyLane: 2 },
      { lane: 2, freq: 880.0, gap: 0.95, holdSec: 0.65 },
      { lane: 1, freq: 698.46, gap: 0.48, holdSec: 0 },
      { lane: 1, freq: 659.25, gap: 0.48, holdSec: 0 },
      { lane: 0, freq: 523.25, gap: 1.3, holdSec: 0.85, harmonyLane: 2 },
    ],
  },
];

export interface PoneyCue {
  lane: 0 | 1 | 2;
  y: number;
  freq: number;
  holdSec: number;
  holdLength: number;
  holding: boolean;
  holdTime: number;
  hit: boolean;
  missed: boolean;
  kind: PoneyCueKind;
}

export interface PoneyState {
  cues: PoneyCue[];
  songIdx: number;
  noteIdx: number;
  spawnTimer: number;
  streak: number;
  feverTimer: number;
  shield: number;
  rings: Array<{ x: number; y: number; r: number; alpha: number; color: string }>;
  popups: FloatingPopup[];
  activeFlash: [number, number, number];
  laneBufferTimers: [number, number, number];
  /** Niveaux de difficulté de la partie : [premier, dernier]. */
  band: [number, number];
  ponyBob: number;
  lastJudgement: string;
  foalCooldown: number;
  foalX?: number;
  foalFacing?: -1 | 1;
  foalAssist?: { x: number; y: number; timer: number } | null;
  particles?: AnimParticle[];
  crowX: number;
  crowVx: number;
}

const LANE_X = [204, 360, 516] as const;
const LANE_COLORS = ['#f472b6', '#fde047', '#38bdf8'] as const;
const LANE_NOTES = [523.25, 659.25, 783.99] as const;
const LANE_LABELS = ['◄ Rose', '▲ Or', '► Bleu'] as const;

/** Difficulté : de quel niveau à quel niveau elle monte, au fil des mélodies. */
const PONEY_BANDS: Array<[number, number]> = [[1, 2], [3, 5], [PONEY_THREE_NOTES_LEVEL, 99]];
const poneyDifficulty = (level: number, [from, to]: [number, number]) => Math.min(to, from + level - 1);
const LANE_TOP_Y = 124;
const STRIKE_Y = 458;

export const poneyEngine: ArcadeGameEngine<PoneyState> = {
  id: 'poney',
  controlScheme: 'rhythm-4',
  rhythmPads: LANE_LABELS.map((label, i) => ({ label, color: LANE_COLORS[i], keyHint: label[0] })),
  songs: PONEY_SONGS.map((song) => song.title),
  songLevels: [
    { label: 'Facile', hint: 'Une note à la fois, sans piège' },
    { label: 'Moyen', hint: 'Des ronces à éviter, parfois deux notes' },
    { label: 'Difficile', hint: 'Plus vite, jusqu’à trois notes' },
  ],
  backdropColors: ['#3b1b35', '#1b1122'],
  instructions:
    'Tape quand la note arrive sur le rond. Garde le doigt posé sur les longs rubans !',
  createInitial: (choice) => ({
    state: {
      cues: [
        {
          lane: PONEY_SONGS[choice?.song ?? 0].notes[0].lane,
          y: 155,
          freq: PONEY_SONGS[choice?.song ?? 0].notes[0].freq,
          holdSec: 0,
          holdLength: 0,
          holding: false,
          holdTime: 0,
          hit: false,
          missed: false,
          kind: 'normal',
        },
      ],
      songIdx: choice?.song ?? 0,
      band: choice ? PONEY_BANDS[choice.level] : [1, 99],
      noteIdx: 1,
      spawnTimer: 0.72,
      streak: 0,
      feverTimer: 0,
      shield: 0,
      rings: [],
      popups: [],
      activeFlash: [0, 0, 0],
      laneBufferTimers: [0, 0, 0],
      ponyBob: 0,
      lastJudgement: PONEY_SONGS[choice?.song ?? 0].title,
      foalCooldown: 0,
      foalX: 272,
      foalFacing: 1,
      foalAssist: null,
      particles: [],
      crowX: 110,
      crowVx: 95,
    },
    score: 0,
    lives: 5,
    maxLives: 5,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: `Mélodie : ${PONEY_SONGS[choice?.song ?? 0].title}`,
    metrics: [
      { label: 'Série', value: '0' },
      { label: 'Mélodie', value: 'Niv. 1' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    let diff = poneyDifficulty(rt.level, s.band);
    s.ponyBob += dt * (s.feverTimer > 0 ? 10 : 7);
    s.feverTimer = Math.max(0, s.feverTimer - dt);
    s.foalCooldown = Math.max(0, (s.foalCooldown ?? 0) - dt);
    s.particles = s.particles ?? [];
    stepParticles(s.particles, dt);
    if (s.foalAssist) {
      s.foalAssist.timer -= dt;
      if (s.foalAssist.timer <= 0) s.foalAssist = null;
    }

    // Level 2+: Foal trots along stage toward next upcoming note lane
    const nextCue = s.cues.find((c) => !c.hit && !c.missed && c.kind !== 'thorn');
    const foalTargetX = nextCue ? Math.max(78, Math.min(ARCADE_W - 78, LANE_X[nextCue.lane] * 0.55 + 162)) : 272;
    const prevFoalX = s.foalX ?? 272;
    s.foalX = prevFoalX + (foalTargetX - prevFoalX) * Math.min(1, 5.2 * dt);
    if (Math.abs(foalTargetX - prevFoalX) > 2) {
      s.foalFacing = foalTargetX >= prevFoalX ? 1 : -1;
    }

    if (diff >= 3) {
      s.crowX = (s.crowX ?? 110) + (s.crowVx ?? 95) * dt;
      if (s.crowX < 75) {
        s.crowX = 75;
        s.crowVx = Math.abs(s.crowVx ?? 95);
      } else if (s.crowX > ARCADE_W - 75) {
        s.crowX = ARCADE_W - 75;
        s.crowVx = -Math.abs(s.crowVx ?? 95);
      }
    }
    stepFloatingPopups(s.popups, dt);

    for (let i = s.rings.length - 1; i >= 0; i--) {
      const rg = s.rings[i];
      rg.r += 140 * dt;
      rg.alpha -= 2.4 * dt;
      if (rg.alpha <= 0) s.rings.splice(i, 1);
    }

    for (let i = 0; i < 3; i++) {
      s.activeFlash[i] = Math.max(0, s.activeFlash[i] - dt * 3.5);
      s.laneBufferTimers[i] = Math.max(0, s.laneBufferTimers[i] - dt);
    }

    const speed = 106 + Math.min(44, (diff - 1) * 7);
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      const song = PONEY_SONGS[s.songIdx % PONEY_SONGS.length];
      if (s.noteIdx >= song.notes.length) {
        s.songIdx = (s.songIdx + 1) % PONEY_SONGS.length;
        s.noteIdx = 0;
        rt.level += 1;
        const before = diff;
        diff = poneyDifficulty(rt.level, s.band);
        rt.score += 250;
        if (s.shield < 2) s.shield += 1;
        fx.win();
        const nextSong = PONEY_SONGS[s.songIdx];
        s.popups.push({ x: 360, y: 155, text: `Mélodie finie +250!`, color: '#fde047', life: 1.3 });
        const discovery =
          diff === before
            ? ''
            : diff === 2
            ? ' · Compagnon : Poulain sauveur !'
            : diff === 3
              ? ' · Nouvel obstacle : Notes-Ronces (ne pas taper) & Pie !'
              : diff === 4
                ? ' · Accords en Duo débloqués !'
                : '';
        rt.banner = `Niv. ${rt.level} · Mélodie : ${nextSong.title}${discovery}`;
      }
      const nextNote = PONEY_SONGS[s.songIdx % PONEY_SONGS.length].notes[s.noteIdx];
      s.noteIdx += 1;
      const paceScale = Math.max(0.78, 1 - (diff - 1) * 0.04);
      s.spawnTimer = nextNote.gap * paceScale;
      const roll = Math.random();
      const kind: PoneyCueKind =
        roll < 0.09 ? 'shield' : roll < 0.18 ? 'heart' : roll < 0.34 ? 'golden' : 'normal';
      s.cues.push({
        lane: nextNote.lane,
        y: LANE_TOP_Y - 12,
        freq: nextNote.freq,
        holdSec: nextNote.holdSec,
        holdLength: nextNote.holdSec > 0 ? nextNote.holdSec * speed : 0,
        holding: false,
        holdTime: 0,
        hit: false,
        missed: false,
        kind,
      });

      // Sur téléphone, on joue à deux doigts : jamais plus de 2 notes ensemble (ronces comprises, elles se voient
      // comme des notes), 3 seulement aux niveaux avancés.
      const spawnY = LANE_TOP_Y - 12;
      const maxTogether = diff >= PONEY_THREE_NOTES_LEVEL ? 3 : 2;
      const together = () =>
        s.cues.filter((c) => !c.hit && !c.missed && c.y - c.holdLength <= spawnY + 0.3 * speed).length;

      // un accord prévu par la mélodie, ou de temps en temps au niveau difficile
      const harmonyLane =
        nextNote.harmonyLane ??
        (diff >= PONEY_THREE_NOTES_LEVEL && nextNote.holdSec === 0 && Math.random() < 0.2
          ? (((nextNote.lane + 1) % 3) as 0 | 1 | 2)
          : undefined);
      // Level 4+ spawns duo harmony chord notes on selected steps
      if (
        diff >= 4 &&
        harmonyLane !== undefined &&
        together() < maxTogether
      ) {
        s.cues.push({
          lane: harmonyLane,
          y: LANE_TOP_Y - 12,
          freq: LANE_NOTES[harmonyLane],
          holdSec: 0,
          holdLength: 0,
          holding: false,
          holdTime: 0,
          hit: false,
          missed: false,
          kind: 'golden',
        });
      }

      // Level 3+ teasing magpie drops occasional crimson thorn obstacle note in an open lane
      const thornLane = ((nextNote.lane + 2) % 3) as 0 | 1 | 2;
      if (
        diff >= 3 &&
        Math.random() < 0.15 &&
        nextNote.holdSec === 0 &&
        together() < maxTogether &&
        !s.cues.some((c) => c.lane === thornLane && c.y <= spawnY + 0.3 * speed) // jamais sur une note à taper
      ) {
        s.cues.push({
          lane: thornLane,
          y: LANE_TOP_Y - 12,
          freq: 185,
          holdSec: 0,
          holdLength: 0,
          holding: false,
          holdTime: 0,
          hit: false,
          missed: false,
          kind: 'thorn',
        });
      }
    }

    const isLaneHeld = (lane: number): boolean => {
      if (lane === 0 && input.left) return true;
      if (lane === 1 && (input.up || input.down)) return true;
      if (lane === 2 && input.right) return true;
      return (input.heldXs ?? []).some((x) => Math.abs(x - LANE_X[lane]) < 78);
    };

    const pressedLane: number[] = [];
    if (input.justLeft) pressedLane.push(0);
    if (input.justUp || input.justDown) pressedLane.push(1);
    if (input.justRight) pressedLane.push(2);
    for (const x of input.tapXs ?? []) {
      const lane = LANE_X.findIndex((lx) => Math.abs(x - lx) < 78);
      if (lane >= 0 && !pressedLane.includes(lane)) pressedLane.push(lane);
    }

    const awardSpecialCue = (c: PoneyCue, pts: number) => {
      if (c.kind === 'heart') {
        if (rt.lives < rt.maxLives) rt.lives = Math.min(rt.maxLives, rt.lives + 1);
        s.popups.push({ x: LANE_X[c.lane], y: STRIKE_Y - 28, text: `+1 Vie +${pts}`, color: '#fda4af', life: 1.0 });
      } else if (c.kind === 'shield') {
        s.shield = Math.min(2, s.shield + 1);
        s.popups.push({ x: LANE_X[c.lane], y: STRIKE_Y - 28, text: `Bouclier +${pts}`, color: '#38bdf8', life: 1.0 });
      }
    };

    const triggerLaneHit = (lane: number, fromBuffer: boolean) => {
      const candidate =
        s.cues.find(
          (c) => !c.hit && !c.missed && !c.holding && c.kind !== 'thorn' && c.lane === lane && Math.abs(c.y - STRIKE_Y) < 78,
        ) ??
        s.cues.find(
          (c) => !c.hit && !c.missed && !c.holding && c.kind === 'thorn' && c.lane === lane && Math.abs(c.y - STRIKE_Y) < 44,
        );
      if (candidate) {
        s.laneBufferTimers[lane] = 0;
        if (candidate.kind === 'thorn') {
          candidate.missed = true;
          if (s.shield > 0) {
            s.shield -= 1;
            fx.shield?.();
            s.popups.push({ x: LANE_X[lane], y: STRIKE_Y - 26, text: 'Bouclier!', color: '#38bdf8', life: 0.9 });
          } else {
            s.streak = 0;
            rt.lives -= 1;
            fx.hit();
            rt.banner = 'Aïe ! Ronce épineuse — laissez-la passer sans appuyer !';
            s.popups.push({ x: LANE_X[lane], y: STRIKE_Y - 26, text: 'Ronce!', color: '#fca5a5', life: 0.9 });
          }
          return;
        }
        s.streak += 1;
        if (s.streak > 0 && s.streak % 5 === 0) {
          s.feverTimer = Math.max(s.feverTimer, 9);
          rt.banner = 'Fièvre Arc-en-Ciel activée : tous les points ×2 !';
          s.popups.push({ x: 360, y: 155, text: 'FIÈVRE ×2!', color: '#f472b6', life: 1.2 });
        }
        const mult = (s.feverTimer > 0 ? 2 : 1) * (candidate.kind === 'golden' ? 2 : 1);

        if (candidate.holdLength > 0) {
          candidate.holding = true;
          const startPts = 75 * mult;
          rt.score += startPts;
          fx.note(candidate.freq, Math.max(0.65, candidate.holdSec));
          s.rings.push({ x: LANE_X[lane], y: STRIKE_Y, r: 22, alpha: 1, color: LANE_COLORS[lane] });
          s.lastJudgement = 'Maintenez !';
          s.popups.push({ x: LANE_X[lane], y: STRIKE_Y - 28, text: 'Tenez ♪', color: '#fde047', life: 0.85 });
          awardSpecialCue(candidate, startPts);
        } else {
          candidate.hit = true;
          const perfect = Math.abs(candidate.y - STRIKE_Y) < 32;
          const pts = ((perfect ? 120 : 75) + Math.min(100, s.streak * 10)) * mult;
          rt.score += pts;
          if (candidate.kind === 'heart' || candidate.kind === 'shield') {
            awardSpecialCue(candidate, pts);
          } else {
            s.popups.push({
              x: LANE_X[lane],
              y: STRIKE_Y - 26,
              text: perfect ? `Parfait +${pts}!` : `+${pts}`,
              color: perfect ? '#fde047' : '#ffffff',
              life: 0.9,
            });
          }
          s.rings.push({ x: LANE_X[lane], y: STRIKE_Y, r: 20, alpha: 1, color: LANE_COLORS[lane] });
          spawnParticles(s.particles!, LANE_X[lane], STRIKE_Y, perfect ? 7 : 4, {
            color: LANE_COLORS[lane],
            kind: perfect ? 'note' : 'spark',
            speed: 115,
            size: 4.5,
            life: 0.65,
          });
          s.lastJudgement = perfect ? `Parfait ! +${pts}` : `Bien ! +${pts}`;
          fx.note(candidate.freq || LANE_NOTES[lane], 0.25);
        }
      } else if (!fromBuffer) {
        const alreadyHolding = s.cues.some((c) => c.holding && c.lane === lane);
        if (!alreadyHolding) {
          const approaching = s.cues.some(
            (c) => !c.hit && !c.missed && !c.holding && c.lane === lane && c.y < STRIKE_Y && c.y >= STRIKE_Y - 125,
          );
          if (approaching) {
            s.laneBufferTimers[lane] = 0.09;
          } else {
            s.streak = 0;
            fx.warn();
          }
        }
      }
    };

    for (const lane of pressedLane) {
      s.activeFlash[lane] = 1;
      triggerLaneHit(lane, false);
    }

    for (let i = s.cues.length - 1; i >= 0; i--) {
      const c = s.cues[i];
      c.y += speed * dt;

      if (c.holding && !c.hit) {
        const tailY = c.y - c.holdLength;
        const heldNow = isLaneHeld(c.lane);
        if (heldNow) {
          s.activeFlash[c.lane] = 0.85;
          c.holdTime += dt;
          const mult = (s.feverTimer > 0 ? 2 : 1) * (c.kind === 'golden' ? 2 : 1);
          rt.score += Math.round(160 * mult * dt);
          if (Math.floor((c.holdTime - dt) * 4) !== Math.floor(c.holdTime * 4)) {
            s.rings.push({ x: LANE_X[c.lane], y: STRIKE_Y, r: 20, alpha: 0.85, color: LANE_COLORS[c.lane] });
          }
          if (tailY >= STRIKE_Y - 14) {
            c.hit = true;
            c.holding = false;
            const bonusPts = 140 * mult;
            rt.score += bonusPts;
            s.lastJudgement = `Tenue Parfaite ! +${bonusPts}`;
            fx.good();
            s.popups.push({ x: LANE_X[c.lane], y: STRIKE_Y - 28, text: `Tenue +${bonusPts}!`, color: '#a3e635', life: 1.0 });
          }
        } else {
          c.holding = false;
          c.hit = true;
          if (tailY >= STRIKE_Y - 52) {
            rt.score += 60;
            s.lastJudgement = 'Bien tenu !';
            s.popups.push({ x: LANE_X[c.lane], y: STRIKE_Y - 26, text: '+60', color: '#fde047', life: 0.8 });
          } else {
            s.lastJudgement = 'Relâché tôt';
          }
        }
      }

      if (!c.hit && !c.missed && !c.holding && c.y > STRIKE_Y + 48) {
        c.missed = true;
        if (c.kind === 'thorn') {
          c.hit = true;
          rt.score += 65;
          fx.good();
          s.popups.push({ x: LANE_X[c.lane], y: STRIKE_Y - 24, text: 'Esquivé +65!', color: '#a3e635', life: 0.85 });
        } else if (diff >= 2 && s.foalCooldown <= 0) {
          s.foalCooldown = 5.5;
          c.hit = true;
          rt.score += 95;
          s.foalAssist = { x: LANE_X[c.lane], y: STRIKE_Y, timer: 0.52 };
          s.rings.push({ x: LANE_X[c.lane], y: STRIKE_Y, r: 22, alpha: 1, color: '#fde047' });
          spawnParticles(s.particles!, LANE_X[c.lane], STRIKE_Y, 8, {
            color: '#fde047',
            kind: 'note',
            speed: 120,
            size: 5,
            life: 0.72,
          });
          fx.note(c.freq || LANE_NOTES[c.lane], 0.25);
          s.popups.push({ x: LANE_X[c.lane], y: STRIKE_Y - 26, text: 'Poulain ♪ +95!', color: '#fde047', life: 1.0 });
          rt.banner = 'Poulain Compagnon a rattrapé la note au galop !';
        } else if (s.shield > 0) {
          s.shield -= 1;
          s.lastJudgement = 'Bouclier!';
          if (fx.shield) fx.shield();
          else fx.warn();
          s.popups.push({ x: LANE_X[c.lane], y: STRIKE_Y - 26, text: 'Bouclier!', color: '#38bdf8', life: 0.95 });
        } else {
          s.streak = 0;
          rt.lives -= 1;
          s.lastJudgement = 'Manqué !';
          fx.hit();
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Le numéro de dressage s’est terminé !';
            return;
          }
        }
      }
      if (c.hit || c.y - c.holdLength > ARCADE_H + 30) {
        s.cues.splice(i, 1);
      }
    }

    for (let lane = 0; lane < 3; lane++) {
      if (s.laneBufferTimers[lane] > 0) {
        triggerLaneHit(lane, true);
      }
    }

    const passives: string[] = [];
    if (s.feverTimer > 0) passives.push(`Fièvre ${Math.ceil(s.feverTimer)}s`);
    if (s.shield > 0) passives.push(`Boucl×${s.shield}`);
    const songTitle = PONEY_SONGS[s.songIdx % PONEY_SONGS.length].title;

    rt.metrics = [
      { label: 'Série', value: `${s.streak}`, tone: s.streak >= 5 ? 'good' : 'normal' },
      { label: 'Air', value: songTitle.split(' ').slice(0, 2).join(' ') },
      ...(passives.length > 0 ? [{ label: 'Bonus', value: passives.join(' · '), tone: 'good' as const }] : []),
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const diff = poneyDifficulty(rt.level, s.band);
    const bg = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
    bg.addColorStop(0, s.feverTimer > 0 ? '#6b21a8' : '#502145');
    bg.addColorStop(1, '#26142b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // 3 vertical columns aligned left-to-right with bottom buttons
    for (let i = 0; i < 3; i++) {
      const cx = LANE_X[i];
      ctx.fillStyle = s.activeFlash[i] > 0 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)';
      ctx.beginPath();
      ctx.roundRect(cx - 73, LANE_TOP_Y, 146, 396, 16);
      ctx.fill();

      // Subtle column guide tint
      ctx.strokeStyle = s.activeFlash[i] > 0 ? LANE_COLORS[i] : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Strike target circle
      ctx.fillStyle = s.activeFlash[i] > 0 ? 'rgba(255,255,255,0.22)' : 'rgba(15, 23, 42, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, STRIKE_Y, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = LANE_COLORS[i];
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Bottom direction cue aligned with the mobile/keyboard pad
      ctx.fillStyle = LANE_COLORS[i];
      ctx.font = '800 13px Andika, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(LANE_LABELS[i], cx, 504);
    }

    // Strike horizontal bar
    ctx.strokeStyle = s.feverTimer > 0 ? 'rgba(250, 204, 21, 0.78)' : 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(LANE_X[0] - 78, STRIKE_Y);
    ctx.lineTo(LANE_X[2] + 78, STRIKE_Y);
    ctx.stroke();

    // Hit ripple rings
    for (const rg of s.rings) {
      ctx.save();
      ctx.strokeStyle = rg.color;
      ctx.globalAlpha = Math.max(0, rg.alpha);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Clip falling cues cleanly inside the lane curtain below the pony stage
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, LANE_TOP_Y, ARCADE_W, ARCADE_H - LANE_TOP_Y);
    ctx.clip();

    for (const c of s.cues) {
      if (c.hit) continue;
      const baseColor = c.missed
        ? '#64748b'
        : c.kind === 'thorn'
          ? '#dc2626'
          : c.kind === 'golden'
            ? '#facc15'
            : c.kind === 'heart'
              ? '#fb7185'
              : c.kind === 'shield'
                ? '#38bdf8'
                : LANE_COLORS[c.lane];
      const cx = LANE_X[c.lane];
      const headY = c.holding ? STRIKE_Y : c.y;

      if (c.holdLength > 0) {
        const tailY = c.y - c.holdLength;
        const topY = Math.max(LANE_TOP_Y, tailY);
        const bottomY = headY;
        if (bottomY > topY) {
          ctx.save();
          ctx.fillStyle = c.holding ? '#fef08a' : baseColor;
          ctx.globalAlpha = c.holding ? 0.92 : 0.65;
          ctx.beginPath();
          ctx.roundRect(cx - 13, topY, 26, bottomY - topY, 13);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();

          if (bottomY - topY >= 46) {
            ctx.save();
            ctx.translate(cx, (topY + bottomY) / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.fillStyle = '#0f172a';
            ctx.font = '800 9px Andika, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(c.holding ? 'MAINTENU ♪' : 'MAINTENIR', 0, 0);
            ctx.restore();
          }
          ctx.restore();
        }
      }

      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.arc(cx, headY, c.kind === 'normal' ? 25 : 27, 0, Math.PI * 2);
      ctx.fill();
      if (c.kind !== 'normal' || c.holdLength > 0) {
        ctx.strokeStyle = c.kind === 'thorn' ? '#fecaca' : '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.fillStyle = c.kind === 'thorn' ? '#ffffff' : '#111827';
      ctx.font = '700 18px sans-serif';
      ctx.textAlign = 'center';
      const label =
        c.kind === 'thorn'
          ? '✖'
          : c.kind === 'heart'
            ? '♥'
            : c.kind === 'shield'
              ? '🛡'
              : c.kind === 'golden'
                ? '★'
                : LANE_LABELS[c.lane][0];
      ctx.fillText(label, cx, headY + 6);
    }

    ctx.restore();

    if (s.feverTimer > 0) drawShieldAura(ctx, 360, 86, 44, 1, '244, 114, 182');
    drawShieldAura(ctx, 360, 86, 36, s.shield, '56, 189, 248');

    // Pony trotting joyfully on top stage + Level 2+ Foal Companion + Level 3+ Crow Hazard
    drawPonySprite(ctx, 360, 86, s.ponyBob);
    if (diff >= 2) {
      const fxPos = s.foalX ?? 272;
      if (s.foalAssist) {
        drawCompanionAssistBeam(ctx, fxPos, 86, s.foalAssist.x, s.foalAssist.y, '#fde047', s.foalAssist.timer / 0.52);
      }
      drawFoalCompanionSprite(ctx, fxPos, 92, s.ponyBob, (s.foalCooldown ?? 0) <= 0, s.foalFacing ?? 1);
      drawCompanionTag(ctx, fxPos, 114, (s.foalCooldown ?? 0) <= 0 ? 'Poulain Prêt' : 'Poulain', '#fde047');
    }
    if (diff >= 3) {
      drawCrowMonsterSprite(ctx, s.crowX ?? 110, 62, s.crowVx ?? 95, s.ponyBob * 0.2);
    }
    drawParticles(ctx, s.particles ?? []);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 11. CAPYBARA — Source Chaude Zen (Empilement, Thé Zen & Canard magique)
 * ============================================================================ */
export type CapyBonusKind = 'tea' | 'towel' | 'duck' | 'peach';

const CAPY_BONUS_VIS: Record<CapyBonusKind, { color: string; symbol: string; tag: string }> = {
  tea: { color: '#4ade80', symbol: '✦', tag: 'Thé Zen+' },
  towel: { color: '#38bdf8', symbol: '»', tag: 'Glisse+' },
  duck: { color: '#facc15', symbol: '✧', tag: 'Canard' },
  peach: { color: '#fb7185', symbol: '♥', tag: 'Pêche' },
};

export interface CapybaraState {
  x: number;
  vx: number;
  stack: Array<{ kind: 'yuzu' | 'mandarin' | 'frog' | 'lotus'; offsetX: number }>;
  tiltAngle: number;
  tiltVel: number;
  teaStacks: number;
  towelStacks: number;
  duckTimer: number;
  bonuses: Array<{ x: number; y: number; vy: number; kind: CapyBonusKind }>;
  popups: FloatingPopup[];
  falling: Array<{ x: number; y: number; vy: number; kind: 'yuzu' | 'mandarin' | 'frog' | 'lotus' }>;
  iceCubes?: Array<{ x: number; y: number; vx: number; vy: number }>;
  monkeyX?: number;
  monkeyDir?: number;
  monkeyThrowTimer?: number;
  duckSaveCooldown?: number;
  duckMeltCooldown?: number;
  duckX?: number;
  duckAssist?: { x: number; y: number; timer: number; color: string } | null;
  particles?: AnimParticle[];
  wavePushPhase?: number;
  discoveredLevel?: number;
  spawnTimer: number;
  dipTimer: number;
  catchSquash: number;
  steamPhase: number;
}

export const capybaraEngine: ArcadeGameEngine<CapybaraState> = {
  id: 'capybara',
  controlScheme: 'lr-action',
  actionLabel: 'Plouf Zen',
  backdropColors: ['#78350f', '#291c11'],
  instructions:
    'Empilez les agrumes sur le capybara ! Dès le Niv.2 : le Caneton compagnon vous aide et les glaçons tombent ; Niv.3 : Singe taquin ; Niv.4 : vaguelettes chaudes !',
  createInitial: () => ({
    state: {
      x: ARCADE_W / 2,
      vx: 0,
      stack: [{ kind: 'yuzu', offsetX: 0 }],
      tiltAngle: 0,
      tiltVel: 0,
      teaStacks: 0,
      towelStacks: 0,
      duckTimer: 0,
      bonuses: [{ x: ARCADE_W / 2 - 90, y: 120, vy: 82, kind: 'duck' }],
      popups: [],
      falling: [{ x: ARCADE_W / 2 + 40, y: 60, vy: 85, kind: 'mandarin' }],
      iceCubes: [],
      monkeyX: 160,
      monkeyDir: 1,
      monkeyThrowTimer: 3.4,
      duckSaveCooldown: 0,
      duckMeltCooldown: 0,
      duckX: ARCADE_W / 2 + 68,
      duckAssist: null,
      particles: [],
      wavePushPhase: 0,
      discoveredLevel: 1,
      spawnTimer: 1.9,
      dipTimer: 0,
      catchSquash: 0,
      steamPhase: 0,
    },
    score: 0,
    lives: 5,
    maxLives: 5,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Attrapez agrumes et orbes zen pour garder la tour en équilibre !',
    metrics: [
      { label: 'Pile', value: '1' },
      { label: 'Équilibre', value: '100%' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.steamPhase += dt * 2.5;
    s.dipTimer = Math.max(0, s.dipTimer - dt);
    s.duckTimer = Math.max(0, s.duckTimer - dt);
    s.catchSquash = Math.max(0, s.catchSquash - dt);
    s.duckSaveCooldown = Math.max(0, (s.duckSaveCooldown ?? 0) - dt);
    s.duckMeltCooldown = Math.max(0, (s.duckMeltCooldown ?? 0) - dt);
    s.wavePushPhase = (s.wavePushPhase ?? 0) + dt * 1.4;
    s.iceCubes = s.iceCubes ?? [];
    s.particles = s.particles ?? [];
    stepParticles(s.particles, dt);
    if (s.duckAssist) {
      s.duckAssist.timer -= dt;
      if (s.duckAssist.timer <= 0) s.duckAssist = null;
    }
    s.discoveredLevel = s.discoveredLevel ?? rt.level;
    stepFloatingPopups(s.popups, dt);

    let dir = 0;
    if (input.left) dir -= 1;
    if (input.right) dir += 1;
    if (dir === 0 && input.pointerDown && input.pointerX !== null) {
      const diff = input.pointerX - s.x;
      if (Math.abs(diff) > 8) dir = Math.max(-1, Math.min(1, diff / 65));
    }
    const glideSpeed = 260 * (1 + s.towelStacks * 0.16);
    const prevVx = s.vx;
    const warmDrift = rt.level >= 4 ? Math.sin(s.wavePushPhase) * 26 : 0;
    s.vx += (dir * glideSpeed + warmDrift - s.vx) * 8 * dt;
    s.x = Math.max(70, Math.min(ARCADE_W - 70, s.x + s.vx * dt));

    const accelX = (s.vx - prevVx) / Math.max(0.016, dt);
    const stackWeight = 1 + Math.min(1.1, s.stack.length * 0.055);
    const stabilityMult = Math.max(0.35, 1 - s.teaStacks * 0.2);
    s.tiltVel += (-accelX * 0.00020 + Math.sin(s.tiltAngle) * 0.88 * stackWeight) * stabilityMult * dt;
    if (s.duckTimer > 0) {
      s.tiltAngle *= Math.pow(0.2, dt);
      s.tiltVel *= Math.pow(0.2, dt);
    }
    // Level 2+ Duckling companion gently calms extreme tilts
    if (rt.level >= 2 && Math.abs(s.tiltAngle) > 0.24) {
      s.tiltAngle *= Math.pow(0.75, dt);
    }
    s.tiltVel *= Math.pow(0.24, dt);

    if (input.justAction && s.dipTimer <= 0) {
      s.dipTimer = 1.6;
      s.tiltAngle *= 0.4;
      s.tiltVel *= 0.25;
      spawnParticles(s.particles!, s.x, 488, 9, {
        color: '#bae6fd',
        kind: 'bubble',
        speed: 110,
        size: 5,
        life: 0.7,
      });
      fx.splash();
      rt.banner = 'Plouf zen ! La pile est stabilisée.';
    }

    s.tiltAngle += s.tiltVel * dt;

    if (Math.abs(s.tiltAngle) > 0.78) {
      s.tiltAngle = 0;
      s.tiltVel = 0;
      s.stack = s.stack.slice(0, Math.max(1, Math.floor(s.stack.length / 2)));
      rt.lives -= 1;
      fx.hit();
      rt.banner = 'Oups ! La tour d’agrumes a glissé dans le bain !';
      if (rt.lives <= 0) {
        rt.status = 'gameover';
        rt.statusText = `Pile maximale empilée ! Score final : ${rt.score}`;
        return;
      }
    }

    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      s.spawnTimer = Math.max(1.0, 1.9 - rt.level * 0.07);
      const kinds: CapybaraState['falling'][0]['kind'][] = ['yuzu', 'mandarin', 'lotus', 'frog'];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      s.falling.push({
        x: 90 + Math.random() * (ARCADE_W - 180),
        y: -20,
        vy: 82 + rt.level * 8,
        kind,
      });

      // Level 2+ falling ice cube obstacle to dodge
      if (rt.level >= 2 && s.iceCubes.length < 2 && Math.random() < 0.3) {
        s.iceCubes.push({
          x: 95 + Math.random() * (ARCADE_W - 190),
          y: -22,
          vx: 0,
          vy: 92 + rt.level * 7,
        });
      }

      if (s.bonuses.length < 2 && Math.random() < 0.34) {
        const pool: CapyBonusKind[] = ['duck'];
        if (s.teaStacks < 3) pool.push('tea');
        if (s.towelStacks < 3) pool.push('towel');
        if (rt.lives < rt.maxLives || Math.abs(s.tiltAngle) > 0.2) pool.push('peach');
        s.bonuses.push({
          x: 95 + Math.random() * (ARCADE_W - 190),
          y: -20,
          vy: 78,
          kind: pool[Math.floor(Math.random() * pool.length)],
        });
      }
    }

    // Level 3+ Teasing Monkey patrolling top edge and tossing angled ice cubes
    if (rt.level >= 3) {
      s.monkeyX = (s.monkeyX ?? 160) + (s.monkeyDir ?? 1) * 95 * dt;
      if (s.monkeyX < 85) {
        s.monkeyX = 85;
        s.monkeyDir = 1;
      } else if (s.monkeyX > ARCADE_W - 85) {
        s.monkeyX = ARCADE_W - 85;
        s.monkeyDir = -1;
      }
      s.monkeyThrowTimer = (s.monkeyThrowTimer ?? 3.4) - dt;
      if (s.monkeyThrowTimer <= 0) {
        s.monkeyThrowTimer = Math.max(2.5, 4.2 - rt.level * 0.2);
        s.iceCubes.push({
          x: s.monkeyX,
          y: 70,
          vx: Math.max(-85, Math.min(85, (s.x - s.monkeyX) * 0.32)),
          vy: 112 + rt.level * 7,
        });
      }
    }

    const stackHeightPx = Math.min(s.stack.length * 22, 310);
    const headY = 445 - stackHeightPx;
    const headTipX = s.x + Math.sin(s.tiltAngle) * Math.min(s.stack.length * 18, 250);

    // Level 2+: Duckling swims dynamically near capybara toward nearby fruits or falling ice
    const desiredDuckBase = Math.max(46, Math.min(ARCADE_W - 46, s.x + 68));
    const nearTarget =
      s.falling.find((f) => f.y > 260 && Math.abs(f.x - desiredDuckBase) < 130) ??
      s.iceCubes.find((ice) => ice.y > 240 && Math.abs(ice.x - s.x) < 130);
    const targetDuckX =
      rt.level >= 2 && nearTarget ? Math.max(46, Math.min(ARCADE_W - 46, nearTarget.x)) : desiredDuckBase;
    const prevDuckX = s.duckX ?? desiredDuckBase;
    s.duckX = prevDuckX + (targetDuckX - prevDuckX) * Math.min(1, 5.5 * dt);
    const duckX = s.duckX;

    // Dodge falling ice cubes (Duckling melts nearby ice with warm steam on cooldown!)
    for (let i = s.iceCubes.length - 1; i >= 0; i--) {
      const ice = s.iceCubes[i];
      ice.x += ice.vx * dt;
      ice.y += ice.vy * dt;
      if (rt.level >= 2 && (s.duckMeltCooldown ?? 0) <= 0 && ice.y > 260 && Math.hypot(ice.x - duckX, ice.y - 472) < 92) {
        s.duckMeltCooldown = 4.2;
        s.duckAssist = { x: ice.x, y: ice.y, timer: 0.48, color: '#fde047' };
        spawnParticles(s.particles!, ice.x, ice.y, 8, { color: '#bae6fd', kind: 'bubble', speed: 95, size: 4.5, life: 0.65 });
        rt.score += 80;
        fx.bonus();
        s.popups.push({ x: ice.x, y: ice.y - 12, text: 'Caneton Fondu +80!', color: '#fde047', life: 0.95 });
        s.iceCubes.splice(i, 1);
        continue;
      }
      const hitStack = Math.abs(ice.y - Math.max(245, headY)) < 26 && Math.abs(ice.x - headTipX) < 34;
      const hitBody = Math.hypot(ice.x - s.x, ice.y - 472) < 42;
      if (hitStack || hitBody) {
        s.iceCubes.splice(i, 1);
        if (s.duckTimer > 0) {
          rt.score += 60;
          fx.bonus();
          s.popups.push({ x: ice.x, y: ice.y, text: 'Fondu +60!', color: '#fde047', life: 0.9 });
        } else {
          s.tiltVel += (ice.x >= s.x ? -1 : 1) * 0.85;
          rt.lives -= 1;
          fx.hit();
          s.popups.push({ x: ice.x, y: ice.y - 12, text: 'Brrr Glaçon!', color: '#7dd3fc', life: 1.0 });
          rt.banner = 'Glaçon froid ! Esquivez les glaçons pour protéger le bain chaud !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = `Refroidi par les glaçons ! Score final : ${rt.score}`;
            return;
          }
        }
      } else if (ice.y > 520) {
        s.iceCubes.splice(i, 1);
      }
    }

    // Catch bonus orbs with body or head stack
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      bn.y += bn.vy * dt;
      const hitHead = Math.abs(bn.y - headY) < 28 && Math.abs(bn.x - headTipX) < 52;
      const hitBody = Math.hypot(bn.x - s.x, bn.y - 472) < 54;
      if (hitHead || hitBody) {
        s.bonuses.splice(i, 1);
        s.catchSquash = 0.18;
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'tea') {
          if (s.teaStacks < 3) {
            s.teaStacks += 1;
            rt.banner = `Thé Vert Zen ×${s.teaStacks} : pile beaucoup plus stable !`;
            s.popups.push({ x: s.x, y: headY - 24, text: `Thé+${s.teaStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'towel') {
          if (s.towelStacks < 3) {
            s.towelStacks += 1;
            rt.banner = `Serviette Glisse ×${s.towelStacks} : déplacements accélérés !`;
            s.popups.push({ x: s.x, y: headY - 24, text: `Glisse+${s.towelStacks}`, color: '#38bdf8', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'duck') {
          s.duckTimer = Math.min(22, s.duckTimer + 12);
          s.tiltAngle *= 0.3;
          rt.banner = 'Canard Magique (12s) : équilibre automatique & points ×2 !';
          s.popups.push({ x: s.x, y: headY - 24, text: 'Canard ×2!', color: '#fde047', life: 1.1 });
        } else {
          s.tiltAngle = 0;
          s.tiltVel = 0;
          if (rt.lives < rt.maxLives) rt.lives = Math.min(rt.maxLives, rt.lives + 1);
          rt.score += 105;
          rt.banner = 'Pêche Dorée : +1 vie et équilibre parfait !';
          s.popups.push({ x: s.x, y: headY - 24, text: '+1 Vie!', color: '#fda4af', life: 1.1 });
        }
      } else if (bn.y > 520) {
        s.bonuses.splice(i, 1);
      }
    }

    for (let i = s.falling.length - 1; i >= 0; i--) {
      const f = s.falling[i];
      f.y += f.vy * dt;
      const caughtByDuck =
        rt.level >= 2 && s.duckSaveCooldown <= 0 && Math.abs(f.y - 472) < 44 && Math.abs(f.x - duckX) < 52;
      if (Math.abs(f.y - headY) < 26 && Math.abs(f.x - headTipX) < 46) {
        const off = Math.max(-14, Math.min(14, (f.x - headTipX) * 0.4));
        s.stack.push({ kind: f.kind, offsetX: off });
        s.catchSquash = 0.16;
        s.tiltVel += off * 0.04 * stabilityMult;
        const pts = (f.kind === 'frog' ? 180 : f.kind === 'lotus' ? 140 : 100) * (s.duckTimer > 0 ? 2 : 1);
        rt.score += pts;
        fx.bonus();
        spawnParticles(s.particles!, headTipX, headY, 6, {
          color: f.kind === 'frog' ? '#a7f3d0' : '#fde047',
          kind: 'spark',
          speed: 95,
          size: 4,
          life: 0.5,
        });
        s.popups.push({ x: headTipX, y: headY - 18, text: `+${pts}!`, color: f.kind === 'frog' ? '#a7f3d0' : '#fde047', life: 0.95 });
        if (s.stack.length % 5 === 0) {
          rt.score += 200;
          if (fx.combo) fx.combo(Math.min(6, Math.floor(s.stack.length / 5) + 1));
          else fx.win();
          s.popups.push({ x: s.x, y: headY - 40, text: `Pile ${s.stack.length} +200!`, color: '#f9a8d4', life: 1.2 });
        }
        rt.banner =
          f.kind === 'frog'
            ? `Grenouille zen posée (+${pts}) !`
            : `Empilé (${s.stack.length}) +${pts} pts !`;
        s.falling.splice(i, 1);
      } else if (caughtByDuck) {
        s.duckSaveCooldown = 3.4;
        s.duckAssist = { x: f.x, y: f.y, timer: 0.46, color: '#a7f3d0' };
        const pts = 115;
        rt.score += pts;
        fx.bonus();
        spawnParticles(s.particles!, duckX, 478, 7, { color: '#fde047', kind: 'bubble', speed: 85, size: 4, life: 0.55 });
        s.popups.push({ x: duckX, y: 446, text: `Caneton +${pts}!`, color: '#fde047', life: 1.0 });
        s.falling.splice(i, 1);
      } else if (f.y > 515) {
        s.falling.splice(i, 1);
      }
    }

    rt.level = Math.max(1, Math.floor(s.stack.length / 4) + 1);
    if (rt.level > s.discoveredLevel) {
      s.discoveredLevel = rt.level;
      if (rt.level === 2) {
        rt.banner = 'Niv.2 : Caneton compagnon rejoint le bain & attention aux Glaçons !';
      } else if (rt.level === 3) {
        rt.banner = 'Niv.3 : Un Singe Taquin lance des glaçons depuis les poutres !';
      } else if (rt.level === 4) {
        rt.banner = 'Niv.4 : Courants chauds & pluie d’agrumes dorés !';
      }
    }

    const stability = Math.max(0, Math.round((1 - Math.abs(s.tiltAngle) / 0.68) * 100));
    const passives: string[] = [];
    if (s.duckTimer > 0) passives.push(`Canard ${Math.ceil(s.duckTimer)}s`);
    if (s.teaStacks > 0) passives.push(`Thé+${s.teaStacks}`);
    if (s.towelStacks > 0) passives.push(`Glis+${s.towelStacks}`);

    rt.metrics = [
      { label: 'Pile', value: `${s.stack.length}`, tone: 'good' },
      { label: 'Équilibre', value: `${stability}%`, tone: stability < 35 ? 'warn' : 'normal' },
      ...(passives.length > 0 ? [{ label: 'Bonus', value: passives.join(' · '), tone: 'good' as const }] : []),
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    ctx.fillStyle = '#452b17';
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);
    ctx.fillStyle = '#78502e';
    for (let x = 0; x < ARCADE_W; x += 60) {
      ctx.fillRect(x, 0, 56, 480);
    }

    // Steaming hot spring water
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, 485, ARCADE_W, 155);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 6; i++) {
      const sx = 90 + i * 110 + Math.sin(s.steamPhase + i) * 18;
      const sy = 450 - ((s.steamPhase * 24 + i * 40) % 120);
      ctx.beginPath();
      ctx.arc(sx, sy, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Level 4+ warm current ripples
    if (rt.level >= 4) {
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
      ctx.lineWidth = 3;
      const flowDir = Math.sin(s.wavePushPhase ?? 0) >= 0 ? 1 : -1;
      for (let i = 0; i < 4; i++) {
        const rx = ((i * 180 + (s.steamPhase * 45 * flowDir + 720)) % (ARCADE_W - 80)) + 40;
        ctx.beginPath();
        ctx.moveTo(rx - 18, 515 + (i % 2) * 20);
        ctx.quadraticCurveTo(rx, 507 + (i % 2) * 20, rx + 18, 515 + (i % 2) * 20);
        ctx.stroke();
      }
    }

    // Level 3+ Teasing Monkey on top beam
    if (rt.level >= 3) {
      drawTeasingMonkeySprite(ctx, s.monkeyX ?? 160, 56, s.steamPhase);
      drawCompanionTag(ctx, s.monkeyX ?? 160, 26, 'Singe Taquin', '#fb923c');
    }

    for (const f of s.falling) {
      drawOnsenItemSprite(ctx, f.x, f.y, f.kind);
    }

    // Falling ice cube hazards
    for (const ice of s.iceCubes ?? []) {
      drawIceCubeObstacleSprite(ctx, ice.x, ice.y);
    }

    for (const bn of s.bonuses) {
      const vis = CAPY_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.steamPhase, vis.color, vis.symbol, vis.tag);
    }

    drawSpeedStreaks(ctx, s.x, 488, s.towelStacks, true, '56, 189, 248');
    if (s.duckTimer > 0) drawShieldAura(ctx, s.x, 476, 48, 1, '250, 204, 21');

    // Level 2+ Duckling companion swimming nearby
    if (rt.level >= 2) {
      const duckX = s.duckX ?? Math.max(46, Math.min(ARCADE_W - 46, s.x + 68));
      if (s.duckAssist) {
        drawCompanionAssistBeam(ctx, duckX, 480, s.duckAssist.x, s.duckAssist.y, s.duckAssist.color, s.duckAssist.timer / 0.48);
      }
      drawDucklingCompanionSprite(ctx, duckX, 492, s.steamPhase, (s.duckMeltCooldown ?? 0) <= 0);
      drawCompanionTag(ctx, duckX, 464, 'Caneton', '#fde047');
    }

    // Capybara soaking
    const dipOffset = (s.dipTimer > 1.1 ? 10 : 0) + s.catchSquash * 22;
    drawCapybaraSprite(ctx, s.x, 488, dipOffset, s.steamPhase);

    // Tilting head-stack tower
    const stepSpacing = s.stack.length > 14 ? Math.max(10, 308 / s.stack.length) : 22;
    ctx.save();
    ctx.translate(s.x, 488 + dipOffset - 36);
    ctx.rotate(s.tiltAngle);
    s.stack.forEach((item, idx) => {
      drawOnsenItemSprite(ctx, item.offsetX, -10 - idx * stepSpacing, item.kind);
    });
    ctx.restore();
    drawParticles(ctx, s.particles ?? []);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 12. PERROQUET — Écho de la Jungle (8 mélodies, Toucan compagnon & Accords Duo)
 * ============================================================================ */
export interface ParrotMelodyStep {
  bird: 0 | 1 | 2 | 3;
  freq: number;
  holdSec: number;
  harmonyBird?: 0 | 1 | 2 | 3;
  harmonyFreq?: number;
}

export interface ParrotSong {
  title: string;
  steps: ParrotMelodyStep[];
}

export const PERROQUET_SONGS: ParrotSong[] = [
  {
    title: 'Frère Jacques',
    steps: [
      { bird: 0, freq: 523.25, holdSec: 0 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 2, freq: 659.25, holdSec: 0.65 },
      { bird: 0, freq: 523.25, holdSec: 0 },
      { bird: 2, freq: 659.25, holdSec: 0 },
      { bird: 3, freq: 783.99, holdSec: 0.72 },
    ],
  },
  {
    title: 'Au Clair de la Lune',
    steps: [
      { bird: 0, freq: 523.25, holdSec: 0 },
      { bird: 0, freq: 523.25, holdSec: 0 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 2, freq: 659.25, holdSec: 0.7 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 0, freq: 523.25, holdSec: 0.72 },
    ],
  },
  {
    title: 'Brille Étoile',
    steps: [
      { bird: 0, freq: 523.25, holdSec: 0 },
      { bird: 3, freq: 783.99, holdSec: 0 },
      { bird: 3, freq: 880.0, holdSec: 0.68 },
      { bird: 2, freq: 783.99, holdSec: 0 },
      { bird: 2, freq: 698.46, holdSec: 0 },
      { bird: 1, freq: 659.25, holdSec: 0 },
      { bird: 0, freq: 523.25, holdSec: 0.75 },
    ],
  },
  {
    title: 'Dans la Forêt Lointaine',
    steps: [
      { bird: 2, freq: 659.25, holdSec: 0 },
      { bird: 3, freq: 783.99, holdSec: 0.62 },
      { bird: 2, freq: 659.25, holdSec: 0 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 0, freq: 523.25, holdSec: 0 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 2, freq: 659.25, holdSec: 0.72 },
    ],
  },
  {
    title: 'Sur le Pont d’Avignon',
    steps: [
      { bird: 0, freq: 523.25, holdSec: 0 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 2, freq: 659.25, holdSec: 0 },
      { bird: 0, freq: 523.25, holdSec: 0 },
      { bird: 3, freq: 783.99, holdSec: 0.68 },
      { bird: 2, freq: 659.25, holdSec: 0 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 0, freq: 523.25, holdSec: 0.75 },
    ],
  },
  {
    title: 'Alouette de la Jungle',
    steps: [
      { bird: 0, freq: 523.25, holdSec: 0 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 2, freq: 659.25, holdSec: 0, harmonyBird: 0, harmonyFreq: 523.25 },
      { bird: 2, freq: 659.25, holdSec: 0 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 0, freq: 523.25, holdSec: 0.68 },
      { bird: 3, freq: 783.99, holdSec: 0.72 },
    ],
  },
  {
    title: 'Danse du Toucan',
    steps: [
      { bird: 3, freq: 783.99, holdSec: 0, harmonyBird: 1, harmonyFreq: 587.33 },
      { bird: 2, freq: 659.25, holdSec: 0 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 3, freq: 783.99, holdSec: 0.65 },
      { bird: 0, freq: 523.25, holdSec: 0, harmonyBird: 2, harmonyFreq: 659.25 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 3, freq: 783.99, holdSec: 0.75 },
    ],
  },
  {
    title: 'Carnaval Tropical',
    steps: [
      { bird: 0, freq: 523.25, holdSec: 0, harmonyBird: 2, harmonyFreq: 659.25 },
      { bird: 2, freq: 659.25, holdSec: 0 },
      { bird: 3, freq: 783.99, holdSec: 0.68, harmonyBird: 1, harmonyFreq: 587.33 },
      { bird: 1, freq: 587.33, holdSec: 0 },
      { bird: 2, freq: 659.25, holdSec: 0 },
      { bird: 3, freq: 783.99, holdSec: 0 },
      { bird: 0, freq: 523.25, holdSec: 0.76, harmonyBird: 3, harmonyFreq: 783.99 },
    ],
  },
];

export interface PerroquetState {
  sequence: number[];
  melodySteps: ParrotMelodyStep[];
  songIdx: number;
  playerIndex: number;
  phase: 'show' | 'repeat' | 'pause';
  showStep: number;
  timer: number;
  litBird: number | null;
  litHarmonyBird?: number | null;
  activeHoldBird: number | null;
  holdElapsed: number;
  holdTarget: number;
  roundsWon: number;
  streak: number;
  shield: number;
  toucanHelpReady?: boolean;
  toucanX?: number;
  toucanY?: number;
  toucanCooldown?: number;
  toucanAssist?: { x: number; y: number; timer: number; color: string } | null;
  particles?: AnimParticle[];
  coconuts?: Array<{ x: number; y: number; vy: number }>;
  monkeyX?: number;
  coconutTimer?: number;
  ripples: Array<{ x: number; y: number; r: number; alpha: number; color: string }>;
  popups: FloatingPopup[];
  bonuses: Array<{ x: number; y: number; kind: 'feather' | 'mango' }>;
  time: number;
}

const BIRD_X = [140, 285, 435, 580] as const;
const BIRD_Y = [340, 240, 240, 340] as const;
const BIRD_COLORS = ['#ef4444', '#fde047', '#38bdf8', '#22c55e'] as const;
const BIRD_NOTES = [523.25, 587.33, 659.25, 783.99] as const;

export const perroquetEngine: ArcadeGameEngine<PerroquetState> = {
  id: 'perroquet',
  controlScheme: 'rhythm-4',
  rhythmPads: [
    { label: '◄ Rouge', color: '#ef4444', keyHint: '◄' },
    { label: '▲ Jaune', color: '#fde047', keyHint: '▲' },
    { label: '▼ Bleu', color: '#38bdf8', keyHint: '▼' },
    { label: '► Vert', color: '#22c55e', keyHint: '►' },
  ],
  backdropColors: ['#064e3b', '#022c22'],
  instructions:
    'Répétez les 8 mélodies des aras (maintenez les notes dorées) ! Dès le Niv.2 : le Toucan souffleur vous aide ; Niv.3 : Singe lanceur de noix de coco à cliquer ; Niv.4 : harmonies à 2 oiseaux !',
  createInitial: () => {
    const initialSteps = PERROQUET_SONGS[0].steps.slice(0, 2);
    return {
      state: {
        sequence: initialSteps.map((st) => st.bird),
        melodySteps: initialSteps,
        songIdx: 0,
        playerIndex: 0,
        phase: 'pause',
        showStep: 0,
        timer: 0.7,
        litBird: null,
        litHarmonyBird: null,
        activeHoldBird: null,
        holdElapsed: 0,
        holdTarget: 0.36,
        roundsWon: 0,
        streak: 1,
        shield: 1,
        toucanHelpReady: true,
        toucanX: 360,
        toucanY: 148,
        toucanCooldown: 0,
        toucanAssist: null,
        particles: [],
        coconuts: [],
        monkeyX: 360,
        coconutTimer: 3.5,
        ripples: [],
        popups: [],
        bonuses: [],
        time: 0,
      },
      score: 0,
      lives: 5,
      maxLives: 5,
      level: 1,
      status: 'playing',
      statusText: '',
      banner: 'Écoutez la mélodie : Frère Jacques (1 Plume Bouclier active) !',
      metrics: [
        { label: 'Notes', value: '2' },
        { label: 'Phase', value: 'Écoute' },
      ],
    };
  },
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.timer -= dt;
    s.toucanCooldown = Math.max(0, (s.toucanCooldown ?? 0) - dt);
    s.coconuts = s.coconuts ?? [];
    s.particles = s.particles ?? [];
    stepParticles(s.particles, dt);
    if (s.toucanAssist) {
      s.toucanAssist.timer -= dt;
      if (s.toucanAssist.timer <= 0) s.toucanAssist = null;
    }
    stepFloatingPopups(s.popups, dt);

    for (let i = s.ripples.length - 1; i >= 0; i--) {
      const rp = s.ripples[i];
      rp.r += 110 * dt;
      rp.alpha -= 1.6 * dt;
      if (rp.alpha <= 0) s.ripples.splice(i, 1);
    }

    const emitBirdRipple = (idx: number) => {
      s.ripples.push({
        x: BIRD_X[idx],
        y: BIRD_Y[idx],
        r: 28,
        alpha: 0.9,
        color: BIRD_COLORS[idx],
      });
      spawnParticles(s.particles!, BIRD_X[idx], BIRD_Y[idx] - 10, 5, {
        color: BIRD_COLORS[idx],
        kind: 'note',
        speed: 85,
        size: 4.5,
        life: 0.65,
      });
    };

    const getStepMeta = (stepIdx: number): ParrotMelodyStep => {
      const fromMelody = s.melodySteps[stepIdx];
      if (fromMelody && fromMelody.bird === s.sequence[stepIdx]) {
        return fromMelody;
      }
      const b = (s.sequence[stepIdx] ?? 0) as 0 | 1 | 2 | 3;
      return { bird: b, freq: BIRD_NOTES[b], holdSec: 0 };
    };

    // Level 2+: Toucan guides smoothly toward next expected bird and swoops to pop coconuts / grab bonuses
    const guideBird =
      s.phase === 'repeat' && s.melodySteps[s.playerIndex]
        ? s.melodySteps[s.playerIndex].bird
        : s.litBird;
    const tTargetX = guideBird !== null && guideBird !== undefined ? 360 + (BIRD_X[guideBird] - 360) * 0.45 : 360;
    const tTargetY = guideBird !== null && guideBird !== undefined ? 138 : 148;
    s.toucanX = (s.toucanX ?? 360) + (tTargetX - (s.toucanX ?? 360)) * Math.min(1, 5 * dt);
    s.toucanY = (s.toucanY ?? 148) + (tTargetY - (s.toucanY ?? 148)) * Math.min(1, 5 * dt);

    // Level 3+: Teasing monkey drops distracting coconuts that give bonus points if tapped (or zapped by Toucan!)
    if (rt.level >= 3) {
      s.monkeyX = 360 + Math.sin(s.time * 1.1) * 210;
      s.coconutTimer = (s.coconutTimer ?? 3.5) - dt;
      if (s.coconutTimer <= 0 && s.coconuts.length < 2) {
        s.coconutTimer = 4.2;
        s.coconuts.push({ x: s.monkeyX, y: 85, vy: 85 });
      }
      for (let i = s.coconuts.length - 1; i >= 0; i--) {
        const coco = s.coconuts[i];
        coco.y += coco.vy * dt;
        if (s.toucanCooldown <= 0 && coco.y > 110 && coco.y < 235) {
          s.toucanCooldown = 5.0;
          s.toucanAssist = { x: coco.x, y: coco.y, timer: 0.46, color: '#fde047' };
          s.coconuts.splice(i, 1);
          rt.score += 120;
          fx.bonus();
          spawnParticles(s.particles!, coco.x, coco.y, 7, { color: '#fde047', kind: 'feather', speed: 105, size: 4.5, life: 0.6 });
          s.popups.push({ x: coco.x, y: coco.y - 14, text: 'Toucan +120!', color: '#fde047', life: 1.0 });
          continue;
        }
        if (coco.y > ARCADE_H - 60) {
          s.coconuts.splice(i, 1);
        }
      }
    }

    // Allow tapping floating tropical bonuses or falling coconuts during any phase
    if (input.justTap && input.tapX !== null && input.tapY !== null) {
      for (let i = s.coconuts.length - 1; i >= 0; i--) {
        const coco = s.coconuts[i];
        if (Math.hypot(input.tapX - coco.x, input.tapY - coco.y) < 36) {
          s.coconuts.splice(i, 1);
          rt.score += 120;
          fx.bonus();
          s.popups.push({ x: coco.x, y: coco.y - 14, text: 'Coco +120!', color: '#fde047', life: 1.0 });
          break;
        }
      }
      for (let i = s.bonuses.length - 1; i >= 0; i--) {
        const bn = s.bonuses[i];
        if (Math.hypot(input.tapX - bn.x, input.tapY - bn.y) < 38) {
          s.bonuses.splice(i, 1);
          fx.bonus();
          if (bn.kind === 'feather') {
            s.shield = Math.min(2, s.shield + 1);
            rt.score += 100;
            rt.banner = `Plume Bouclier ×${s.shield} activée (+100 pts) !`;
            s.popups.push({ x: bn.x, y: bn.y - 16, text: 'Plume!', color: '#38bdf8', life: 1.1 });
          } else {
            if (rt.lives < rt.maxLives) rt.lives = Math.min(rt.maxLives, rt.lives + 1);
            rt.score += 200;
            rt.banner = 'Mangue Dorée : +1 vie et +200 pts !';
            s.popups.push({ x: bn.x, y: bn.y - 16, text: '+200 +1 Vie!', color: '#fde047', life: 1.1 });
          }
          break;
        }
      }
    }

    const playShowStep = (stepIdx: number) => {
      const meta = getStepMeta(stepIdx);
      const isLong = meta.holdSec > 0;
      s.timer = isLong ? 0.96 : 0.62;
      s.litBird = meta.bird;
      s.litHarmonyBird = rt.level >= 4 && meta.harmonyBird !== undefined ? meta.harmonyBird : null;
      emitBirdRipple(meta.bird);
      if (s.litHarmonyBird !== null) {
        emitBirdRipple(s.litHarmonyBird);
        if (meta.harmonyFreq) fx.note(meta.harmonyFreq, isLong ? meta.holdSec : 0.28);
      }
      if (isLong) {
        s.ripples.push({ x: BIRD_X[meta.bird], y: BIRD_Y[meta.bird], r: 42, alpha: 0.95, color: '#fde047' });
        s.popups.push({ x: BIRD_X[meta.bird], y: BIRD_Y[meta.bird] - 34, text: 'Tenir ♪', color: '#fde047', life: 0.85 });
      }
      fx.note(meta.freq, isLong ? meta.holdSec : 0.28);
    };

    const advanceRound = () => {
      s.roundsWon += 1;
      s.streak = Math.min(4, s.streak + 1);
      rt.level = s.roundsWon + 1;
      const clearPts = 130 * s.streak;
      rt.score += clearPts;

      const curSong = PERROQUET_SONGS[s.songIdx % PERROQUET_SONGS.length];
      if (s.melodySteps.length < curSong.steps.length) {
        const nextStep = curSong.steps[s.melodySteps.length];
        s.melodySteps.push(nextStep);
        s.sequence.push(nextStep.bird);
      } else {
        s.songIdx = (s.songIdx + 1) % PERROQUET_SONGS.length;
        const nextSong = PERROQUET_SONGS[s.songIdx];
        s.melodySteps = nextSong.steps.slice(0, 3);
        s.sequence = s.melodySteps.map((st) => st.bird);
      }
      s.phase = 'pause';
      s.timer = 0.9;
      s.activeHoldBird = null;
      s.holdElapsed = 0;
      s.litHarmonyBird = null;
      if (rt.level >= 2 && s.roundsWon % 2 === 1) {
        s.toucanHelpReady = true;
      }
      fx.win();
      s.popups.push({ x: ARCADE_W / 2, y: 150, text: `Bravo ×${s.streak - 1} +${clearPts}!`, color: '#fde047', life: 1.2 });

      if (s.bonuses.length < 2) {
        const kind = s.roundsWon % 2 === 1 ? 'mango' : 'feather';
        s.bonuses.push({
          x: 220 + (s.roundsWon % 3) * 140,
          y: 440,
          kind,
        });
      }
      if (s.roundsWon % 2 === 0 && s.shield < 2) {
        s.shield += 1;
      }
      const songTitle = PERROQUET_SONGS[s.songIdx % PERROQUET_SONGS.length].title;
      if (rt.level === 2) {
        rt.banner = `Niv.2 : Toucan Souffleur vous accompagne ! (${songTitle})`;
      } else if (rt.level === 3) {
        rt.banner = `Niv.3 : Un Singe lance des cocos bonus ! (${songTitle})`;
      } else if (rt.level === 4) {
        rt.banner = `Niv.4 : Accords en duo activés ! (${songTitle})`;
      } else {
        rt.banner = `Bravo (+${clearPts}) ! ${songTitle} (${s.sequence.length} notes)...`;
      }
    };

    if (s.phase === 'pause') {
      s.litBird = null;
      s.litHarmonyBird = null;
      s.activeHoldBird = null;
      if (s.timer <= 0) {
        s.phase = 'show';
        s.showStep = 0;
        playShowStep(0);
      }
    } else if (s.phase === 'show') {
      const curMeta = getStepMeta(s.showStep);
      const cutWindow = curMeta.holdSec > 0 ? 0.16 : 0.14;
      if (s.timer <= cutWindow) {
        s.litBird = null;
        s.litHarmonyBird = null;
      }
      if (s.timer <= 0) {
        s.showStep += 1;
        if (s.showStep >= s.sequence.length) {
          s.phase = 'repeat';
          s.playerIndex = 0;
          s.litBird = null;
          s.litHarmonyBird = null;
          s.activeHoldBird = null;
          s.holdElapsed = 0;
          rt.banner = 'À vous ! Tapez ou maintenez les notes longues !';
        } else {
          playShowStep(s.showStep);
        }
      }
    } else if (s.phase === 'repeat') {
      if (s.timer <= 0 && s.activeHoldBird === null) {
        s.litBird = null;
        s.litHarmonyBird = null;
      }

      const isBirdHeld = (bird: number): boolean => {
        if (bird === 0 && input.left) return true;
        if (bird === 1 && input.up) return true;
        if (bird === 2 && input.down) return true;
        if (bird === 3 && input.right) return true;
        if (input.pointerDown && input.pointerX !== null && input.pointerY !== null) {
          return Math.hypot(input.pointerX - BIRD_X[bird], input.pointerY - BIRD_Y[bird]) < 72;
        }
        return false;
      };

      // Progress an active sustained note hold
      if (s.activeHoldBird !== null) {
        const expectedMeta = getStepMeta(s.playerIndex);
        if (isBirdHeld(s.activeHoldBird)) {
          s.litBird = s.activeHoldBird;
          s.holdElapsed += dt;
          if (s.holdElapsed >= s.holdTarget) {
            const heldBird = s.activeHoldBird;
            s.activeHoldBird = null;
            s.holdElapsed = 0;
            s.playerIndex += 1;
            const notePts = 110 * s.streak;
            rt.score += notePts;
            fx.good();
            emitBirdRipple(heldBird);
            s.popups.push({ x: BIRD_X[heldBird], y: BIRD_Y[heldBird] - 34, text: `Longue ♪ +${notePts}`, color: '#fde047', life: 0.9 });
            if (s.playerIndex >= s.sequence.length) {
              advanceRound();
            }
          }
          return;
        } else {
          s.activeHoldBird = null;
          s.holdElapsed = 0;
          s.litBird = null;
          if (expectedMeta.holdSec > 0) {
            rt.banner = 'Maintenez le bouton appuyé sur la note longue !';
          }
        }
      }

      let chosen: number | null = null;
      if (input.justLeft) chosen = 0;
      else if (input.justUp) chosen = 1;
      else if (input.justDown) chosen = 2;
      else if (input.justRight) chosen = 3;
      else if (input.justTap && input.tapX !== null && input.tapY !== null) {
        let bestBird = -1;
        let bestDist = 74;
        for (let i = 0; i < 4; i++) {
          const d = Math.hypot(input.tapX - BIRD_X[i], input.tapY - BIRD_Y[i]);
          if (d < bestDist) {
            bestDist = d;
            bestBird = i;
          }
        }
        if (bestBird >= 0) chosen = bestBird;
      }

      if (chosen !== null) {
        s.litBird = chosen;
        s.timer = 0.25;
        emitBirdRipple(chosen);
        const expectedMeta = getStepMeta(s.playerIndex);
        if (chosen === expectedMeta.bird) {
          if (rt.level >= 4 && expectedMeta.harmonyBird !== undefined && expectedMeta.harmonyFreq) {
            s.litHarmonyBird = expectedMeta.harmonyBird;
            emitBirdRipple(expectedMeta.harmonyBird);
            fx.note(expectedMeta.harmonyFreq, 0.28);
          }
          if (expectedMeta.holdSec > 0) {
            s.activeHoldBird = chosen;
            s.holdElapsed = 0;
            fx.note(expectedMeta.freq, expectedMeta.holdSec);
            rt.banner = 'Maintenez appuyé jusqu’au bout du cercle doré !';
          } else {
            fx.note(expectedMeta.freq, 0.26);
            s.playerIndex += 1;
            const notePts = (rt.level >= 4 && expectedMeta.harmonyBird !== undefined ? 75 : 55) * s.streak;
            rt.score += notePts;
            s.popups.push({ x: BIRD_X[chosen], y: BIRD_Y[chosen] - 32, text: `♪ +${notePts}`, color: BIRD_COLORS[chosen], life: 0.75 });
            if (s.playerIndex >= s.sequence.length) {
              advanceRound();
            }
          }
        } else {
          if (s.shield > 0) {
            s.shield -= 1;
            if (fx.shield) fx.shield();
            else fx.warn();
            s.popups.push({ x: BIRD_X[chosen], y: BIRD_Y[chosen] - 30, text: 'Plume!', color: '#38bdf8', life: 1.0 });
            s.phase = 'pause';
            s.timer = 0.9;
            rt.banner = 'Plume Bouclier a protégé votre série ! Réécoutez...';
          } else if (rt.level >= 2 && s.toucanHelpReady) {
            s.toucanHelpReady = false;
            fx.warn();
            s.popups.push({ x: ARCADE_W / 2, y: 120, text: 'Toucan Aide!', color: '#fde047', life: 1.0 });
            s.phase = 'pause';
            s.timer = 0.9;
            rt.banner = 'Le Toucan souffleur rejoue la phrase sans perdre de vie !';
          } else {
            s.streak = 1;
            rt.lives -= 1;
            fx.hit();
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = `Vous avez retenu jusqu’à ${s.sequence.length} notes tropicales !`;
              return;
            }
            s.phase = 'pause';
            s.timer = 0.9;
            rt.banner = 'Fausse note ! Réécoutez bien la séquence...';
          }
        }
      }
    }

    const songTitle = PERROQUET_SONGS[s.songIdx % PERROQUET_SONGS.length].title;
    rt.metrics = [
      { label: 'Notes', value: `${s.sequence.length} · ×${s.streak}`, tone: 'good' },
      {
        label: 'Phase',
        value: s.phase === 'repeat' ? 'À vous !' : songTitle.split(' ')[0],
        tone: s.phase === 'repeat' ? 'good' : 'normal',
      },
      ...(s.shield > 0 ? [{ label: 'Bouclier', value: `Plume×${s.shield}`, tone: 'good' as const }] : []),
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const bg = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
    bg.addColorStop(0, '#065f46');
    bg.addColorStop(1, '#022c22');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Jungle branch
    ctx.strokeStyle = '#5c3c1e';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(60, 385);
    ctx.quadraticCurveTo(360, 260, 660, 385);
    ctx.stroke();

    // Level 2+ Toucan companion perched & guiding along the upper canopy
    if (rt.level >= 2) {
      const tx = s.toucanX ?? 360;
      const ty = s.toucanY ?? 148;
      if (s.toucanAssist) {
        drawCompanionAssistBeam(ctx, tx, ty, s.toucanAssist.x, s.toucanAssist.y, s.toucanAssist.color, s.toucanAssist.timer / 0.46);
      }
      drawToucanCompanionSprite(ctx, tx, ty, s.time, Boolean(s.toucanHelpReady), s.toucanAssist ? 1.8 : 1);
      drawCompanionTag(
        ctx,
        tx,
        ty - 32,
        s.toucanHelpReady ? 'Toucan Aide' : 'Toucan',
        s.toucanHelpReady ? '#fde047' : '#cbd5e1',
      );
      if (s.phase === 'repeat' && s.melodySteps[s.playerIndex]) {
        const hintBird = s.melodySteps[s.playerIndex].bird;
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.34)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty + 4);
        ctx.lineTo(BIRD_X[hintBird], BIRD_Y[hintBird] - 28);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Level 3+ Teasing Monkey & coconuts
    if (rt.level >= 3) {
      drawTeasingMonkeySprite(ctx, s.monkeyX ?? 360, 66, s.time);
      for (const coco of s.coconuts ?? []) {
        ctx.fillStyle = '#78350f';
        ctx.strokeStyle = '#292524';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(coco.x, coco.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawCompanionTag(ctx, coco.x, coco.y - 20, '+120', '#fde047');
      }
    }

    // Musical ripple rings
    for (const rp of s.ripples) {
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Floating jungle bonus fruits/feathers
    for (const bn of s.bonuses) {
      drawPowerOrb(
        ctx,
        bn.x,
        bn.y,
        s.time,
        bn.kind === 'mango' ? '#facc15' : '#38bdf8',
        bn.kind === 'mango' ? '♥' : '🛡',
        bn.kind === 'mango' ? 'Mangue' : 'Plume',
      );
    }

    // Active hold gauge arc when repeating a sustained note
    if (s.activeHoldBird !== null) {
      const idx = s.activeHoldBird;
      const pct = Math.min(1, s.holdElapsed / Math.max(0.1, s.holdTarget));
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(BIRD_X[idx], BIRD_Y[idx], 44, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Prompt ring on next expected held note during repeat
    if (s.phase === 'repeat' && s.melodySteps[s.playerIndex]?.holdSec > 0 && s.activeHoldBird === null) {
      const b = s.melodySteps[s.playerIndex].bird;
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(BIRD_X[b], BIRD_Y[b], 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4 Colorful Macaws
    const hints = ['◄', '▲', '▼', '►'];
    for (let i = 0; i < 4; i++) {
      drawParrotSprite(
        ctx,
        BIRD_X[i],
        BIRD_Y[i],
        BIRD_COLORS[i],
        s.litBird === i || s.litHarmonyBird === i,
        s.time,
        hints[i],
      );
    }
    drawParticles(ctx, s.particles ?? []);
    drawFloatingPopups(ctx, s.popups);
  },
};
