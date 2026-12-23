import { EXIT_LABEL, mayStart, nb, noteJoy, setPlaying } from './caramel';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Home, Lock, Pause, Play, Star } from 'lucide-react';
import { hudSpot } from './bonusVisuals';
import type { NonKoalaAnimalId } from './engineMap';
import { moreGame } from './more';
import { stickKeys, type StickKey } from './stick';
import { computeView, createSurround, easeView, UNDER_CONTROLS, type Insets, type View } from './view';
import { useTouchPad, VirtualJoystick, type JoystickVector } from '../components/VirtualJoystick';
import { GAME_LEVELS, levelDone, startLevel, victoryStars } from './levels';
import { Companion } from '../components/Companion';
import { Card, EndCard, PauseCard } from '../components/Cards';
import { koalaAudio, type MusicSequence, type MusicTheme } from '../game/audio';
import { getAnimalMeta, saveAnimalHighScore } from './registry';
import {
  loadProgression,
  recordGameProgress,
  type TrophyDef,
} from './progression';
import {
  ARCADE_H,
  ARCADE_W,
  type ArcadeGameEngine,
  type ArcadeInput,
  type ArcadeRuntime,
  type AudioFxBridge,
  type HudMetric,
  type SwipeDirection,
} from './types';

interface ArcadeGameShellProps<TState> {
  engine: ArcadeGameEngine<TState>;
  embedMode: boolean;
  onExitToHub: () => void;
}

type PadKey = 'left' | 'right' | 'up' | 'down' | 'action';

function getInitialPlayMode(): 'title' | 'playing' {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'playing';
    }
  }
  return 'title';
}

/** Les horloges d'animation des jeux. */
const CLOCKS = ['time', 'steamPhase', 'wavePhase', 'ponyBob'];
/** Compteurs déjà montrés par le but du niveau. */
const IN_GOAL = ['Pile', 'Prises', 'Sardines', 'Os'];
/** Jeux sans but chiffré : ce compteur « 2/5 » sert de barre. */
const COUNT_GOALS: Record<string, string> = { Souris: '🐭', Étape: '🏁', Sauvés: '🐳', Graines: '🌻' };

export function ArcadeGameShell<TState>({
  engine,
  embedMode,
  onExitToHub,
}: ArcadeGameShellProps<TState>) {
  const meta = getAnimalMeta(engine.id);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<'title' | 'playing' | 'paused' | 'ended'>(
    getInitialPlayMode,
  );
  const [muted, setMuted] = useState(() => koalaAudio.isMuted());
  const [musicOn, setMusicOn] = useState(() => koalaAudio.isMusicEnabled());
  const [showTouchPad, setShowTouchPad] = useTouchPad();
  const [pressedPad, setPressedPad] = useState<Record<PadKey, boolean>>({
    left: false,
    right: false,
    up: false,
    down: false,
    action: false,
  });
  const { goal, hints } = GAME_LEVELS[engine.id as NonKoalaAnimalId];
  const [levelStars, setLevelStars] = useState(() => loadProgression().animals[engine.id]?.levelStars ?? []);
  const [song, setSong] = useState(0);
  // le premier niveau pas encore gagné ; au poney tout est ouvert, on choisit sa musique et son niveau
  const reached = Math.min(hints.length, levelStars.length + 1);
  const [level, setLevel] = useState(reached);
  const isOpen = (n: number) => Boolean(engine.songs) || n <= reached;
  const [earnedStars, setEarnedStars] = useState<0 | 1 | 2 | 3>(0);
  const [unlockedThisRun, setUnlockedThisRun] = useState<TrophyDef[]>([]);

  const runtimeRef = useRef<ArcadeRuntime<TState>>(engine.createInitial());
  const playedLevelRef = useRef(level);
  // le jeu attend le premier geste : l'enfant a le temps de regarder et de lire (le perroquet, lui, chante d'abord)
  const waitRef = useRef(engine.id !== 'perroquet');
  const [hudSnapshot, setHudSnapshot] = useState(() => ({
    score: runtimeRef.current.score,
    lives: runtimeRef.current.lives,
    maxLives: runtimeRef.current.maxLives,
    done: 0,
    waiting: waitRef.current,
    banner: runtimeRef.current.banner,
    metrics: runtimeRef.current.metrics as HudMetric[],
    status: runtimeRef.current.status,
    statusText: runtimeRef.current.statusText,
  }));

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const more = moreGame(engine.id);
  const musicTheme: MusicTheme | MusicSequence = useMemo(() => {
    if (more) return more.music;
    if (engine.id === 'chat' || engine.id === 'baleine' || engine.id === 'chouette') {
      return 'night';
    }
    if (
      engine.id === 'capybara' ||
      engine.id === 'poney' ||
      engine.id === 'perroquet' ||
      engine.id === 'poussin'
    ) {
      return 'cozy';
    }
    return 'action';
  }, [engine.id, more]);

  const headerRef = useRef<HTMLElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const viewRef = useRef<View | null>(null);
  const [topInset, setTopInset] = useState(0);

  const activePointersRef = useRef<Map<number, PadKey>>(new Map());
  const stickRef = useRef({ keys: new Set<StickKey>(), heldFor: 0 });
  const canvasGestureRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    clientX: number;
    clientY: number;
    swiped: boolean;
    dragX: number;
    dragY: number;
  }>({ dragX: 0, dragY: 0, pointerId: null, startX: 0, startY: 0, clientX: 0, clientY: 0, swiped: false });

  // tous les doigts posés sur le terrain (position à l'écran)
  const fingersRef = useRef<Map<number, { x: number; y: number }>>(new Map());

  const touchStateRef = useRef({
    left: false,
    right: false,
    up: false,
    down: false,
    action: false,
    justLeft: false,
    justRight: false,
    justUp: false,
    justDown: false,
    justAction: false,
    pointerX: null as number | null,
    pointerY: null as number | null,
    pointerDown: false,
    justTap: false,
    tapX: null as number | null,
    tapY: null as number | null,
    tapXs: [] as number[],
    swipeDir: null as SwipeDirection,
  });

  const fxBridge = useMemo<AudioFxBridge>(
    () => ({
      jump: () => koalaAudio.playJump(),
      good: () => koalaAudio.playHarvest(false),
      bonus: () => koalaAudio.playHarvest(true),
      hit: () => koalaAudio.playHit(),
      warn: () => koalaAudio.playWarning(),
      win: () => koalaAudio.playVictory(),
      note: (freq: number, duration?: number) => koalaAudio.playNote(freq, duration),
      sonar: () => koalaAudio.playSonar(),
      roar: () => koalaAudio.playRoar(),
      splash: () => koalaAudio.playSplash(),
      fire: () => koalaAudio.playFireball(),
      magic: () => koalaAudio.playMagic(),
      step: () => koalaAudio.playStep(),
      land: () => koalaAudio.playLand(),
      shield: () => koalaAudio.playShieldBlock(),
      bossHit: () => koalaAudio.playBossHit(),
      combo: (streak: number) => koalaAudio.playCombo(streak),
      play: (notes) => koalaAudio.play(notes),
    }),
    [],
  );

  const syncHudFromRuntime = useCallback(() => {
    const rt = runtimeRef.current;
    setHudSnapshot({
      score: rt.score,
      lives: rt.lives,
      maxLives: rt.maxLives,
      done: goal && rt.goal ? Math.min(rt.goal, goal.value(rt)) : 0,
      waiting: waitRef.current,
      banner: rt.banner,
      metrics: rt.metrics,
      status: rt.status,
      statusText: rt.statusText,
    });
  }, [goal]);

  const clearAllTouchInputs = useCallback(() => {
    activePointersRef.current.clear();
    stickRef.current = { keys: new Set(), heldFor: 0 };
    fingersRef.current.clear();
    canvasGestureRef.current.pointerId = null;
    const t = touchStateRef.current;
    t.left = false;
    t.right = false;
    t.up = false;
    t.down = false;
    t.action = false;
    t.pointerDown = false;
    setPressedPad({
      left: false,
      right: false,
      up: false,
      down: false,
      action: false,
    });
  }, []);

  const playLevel = useCallback((n: number) => {
    if (!mayStart()) return;
    koalaAudio.unlock();
    koalaAudio.playUiClick();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    clearAllTouchInputs();
    setLevel(n);
    playedLevelRef.current = n;
    runtimeRef.current = startLevel(engine, n, song);
    waitRef.current = engine.id !== 'perroquet';
    setEarnedStars(0);
    setUnlockedThisRun([]);
    syncHudFromRuntime();
    setMode('playing');
    koalaAudio.startMusic(musicTheme);
    if (more) koalaAudio.play(more.cry);
    window.dispatchEvent(new Event('arcade-canvas-sync'));
  }, [clearAllTouchInputs, engine, more, musicTheme, song, syncHudFromRuntime]);
  const resetAndPlay = useCallback(() => playLevel(level), [level, playLevel]);

  useEffect(() => {
    document.body.dataset.state = mode === 'ended' ? 'gameover' : mode;
    setPlaying(mode === 'playing');
    if (mode !== 'playing') {
      clearAllTouchInputs();
    }
    if (mode === 'playing') {
      koalaAudio.startMusic(musicTheme);
    } else if (mode === 'ended' || mode === 'paused') {
      koalaAudio.stopMusic();
    }
  }, [clearAllTouchInputs, mode, musicTheme]);

  useEffect(() => {
    return () => {
      koalaAudio.stopMusic();
    };
  }, []);

  useEffect(() => {
    runtimeRef.current = engine.createInitial();
    syncHudFromRuntime();
  }, [engine, syncHudFromRuntime]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const keysHeld = new Set<string>();
    const justPressed = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      koalaAudio.unlock();
      if (modeRef.current === 'title') {
        if (!e.repeat && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          resetAndPlay();
        }
        return;
      }

      if (e.code === 'KeyM' && !e.repeat) {
        setMuted(koalaAudio.toggleMute());
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (!e.repeat && modeRef.current !== 'ended') {
          e.preventDefault();
          koalaAudio.playUiClick();
          setMode((m) => (m === 'playing' ? 'paused' : 'playing'));
        }
        return;
      }

      if (modeRef.current !== 'playing') return;

      if (
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(
          e.code,
        )
      ) {
        e.preventDefault();
      }
      if (!e.repeat && !keysHeld.has(e.code)) {
        justPressed.add(e.code);
      }
      keysHeld.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeld.delete(e.code);
    };

    const clearKeys = () => {
      keysHeld.clear();
      justPressed.clear();
      clearAllTouchInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);

    let cssW = 1;
    let cssH = 1;
    let ratio = 1;
    let insets: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
    const surround = createSurround();

    const measure = () => {
      cssW = Math.max(1, container.clientWidth);
      cssH = Math.max(1, container.clientHeight);
      // shortcut: 1,5 pixel par pixel CSS au plus, à relever si les téléphones visés suivent
      ratio = Math.min(1.5, window.devicePixelRatio || 1);
      const w = Math.round(cssW * ratio);
      const h = Math.round(cssH * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const top = Math.ceil(headerRef.current?.getBoundingClientRect().bottom ?? 0);
      const next: Insets = { top, right: 0, bottom: 0, left: 0 };
      if (engine.controlScheme !== 'rhythm-4') {
        // joystick et bouton sont transparents, posés sur le jeu ; couché, le terrain est entre les deux
        if (cssH > 500) next.bottom = Math.min(UNDER_CONTROLS, footerRef.current?.offsetHeight ?? 0);
      } else if (cssH <= 500) {
        // téléphone en paysage : les touches de couleur sont sur les côtés
        footerRef.current?.querySelectorAll('[data-pad]').forEach((el) => {
          const b = el.getBoundingClientRect();
          if (b.left + b.width / 2 < cssW / 2) next.left = Math.max(next.left, b.right + 6);
          else next.right = Math.max(next.right, cssW - b.left + 6);
        });
      } else if (footerRef.current) {
        next.bottom = cssH - footerRef.current.getBoundingClientRect().top;
      }
      insets = next;
      viewRef.current = null;
      setTopInset(top);
    };
    measure();
    const onResize = () => {
      measure();
      kick();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let lastTime = performance.now();
    let syncAcc = 0;
    let idle = 0;
    let rafId = 0;
    let yieldId = 0;
    let loopRunning = false;
    let needsSingleDraw = true;

    const frame = (now: number) => {
      const frameStart = performance.now();
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const isPlaying = modeRef.current === 'playing';

      if (isPlaying) {
        const t = touchStateRef.current;
        // rocher ou allure : joystick maintenu, on avance d'un cran de plus de temps en temps
        const stick = stickRef.current;
        if (engine.controlScheme === 'lr-action' && stick.keys.size > 0) {
          stick.heldFor += dt;
          if (stick.heldFor >= 0.45) {
            stick.heldFor = 0;
            if (t.left) t.justLeft = true;
            if (t.right) t.justRight = true;
          }
        }
        // la caméra bouge sous un doigt immobile : la position visée se recalcule à chaque image
        const g = canvasGestureRef.current;
        if (t.pointerDown) {
          if (engine.fingerDrag) {
            // le joystick a la main tant qu'il est tenu ; le doigt reprend de là
            if (t.left || t.right || t.up || t.down) anchorDrag();
            t.pointerX = g.dragX;
            t.pointerY = g.dragY;
          } else {
            const { lx, ly } = toLogicalCoords(g.clientX, g.clientY);
            t.pointerX = lx;
            t.pointerY = ly;
          }
        }
        const input: ArcadeInput = {
          left: keysHeld.has('ArrowLeft') || keysHeld.has('KeyA') || t.left,
          right: keysHeld.has('ArrowRight') || keysHeld.has('KeyD') || t.right,
          up: keysHeld.has('ArrowUp') || keysHeld.has('KeyW') || t.up,
          down: keysHeld.has('ArrowDown') || keysHeld.has('KeyS') || t.down,
          action:
            keysHeld.has('Space') || keysHeld.has('KeyE') || t.action,
          justLeft:
            justPressed.has('ArrowLeft') ||
            justPressed.has('KeyA') ||
            t.justLeft,
          justRight:
            justPressed.has('ArrowRight') ||
            justPressed.has('KeyD') ||
            t.justRight,
          justUp:
            justPressed.has('ArrowUp') || justPressed.has('KeyW') || t.justUp,
          justDown:
            justPressed.has('ArrowDown') ||
            justPressed.has('KeyS') ||
            t.justDown,
          justAction:
            justPressed.has('Space') ||
            justPressed.has('KeyE') ||
            justPressed.has('Enter') ||
            t.justAction,
          pointerX: t.pointerX,
          pointerY: t.pointerY,
          pointerDown: t.pointerDown,
          justTap: t.justTap,
          tapX: t.tapX,
          tapY: t.tapY,
          heldXs: [...fingersRef.current.values()].map((f) => toLogicalCoords(f.x, f.y).lx),
          tapXs: t.tapXs,
          swipeDir: t.swipeDir,
        };
        justPressed.clear();
        t.justLeft = false;
        t.justRight = false;
        t.justUp = false;
        t.justDown = false;
        t.justAction = false;
        t.justTap = false;
        t.tapX = null;
        t.tapY = null;
        t.tapXs = [];
        t.swipeDir = null;

        if (waitRef.current && !Object.values(input).includes(true)) idle += dt;
        else {
          waitRef.current = false;
          engine.step(runtimeRef.current, input, dt, fxBridge);
        }

        const rt = runtimeRef.current;
        const lvl = playedLevelRef.current;
        if (rt.status === 'playing' && levelDone(engine as ArcadeGameEngine<unknown>, rt, lvl)) {
          rt.status = 'victory';
        }

        if (rt.status !== 'playing') {
          saveAnimalHighScore(engine.id, rt.score);
          const result = recordGameProgress(
            engine.id,
            rt.score,
            lvl,
            rt.status === 'victory',
            true,
            rt.status === 'victory' ? victoryStars(rt) : undefined,
          );
          noteJoy(rt.status === 'victory');
          setLevelStars(result.progression.animals[engine.id]?.levelStars ?? []);
          setEarnedStars(result.runStars);
          if (result.newlyUnlocked.length > 0) {
            setUnlockedThisRun((prev) => [...prev, ...result.newlyUnlocked]);
            koalaAudio.playTrophy();
          } else if (rt.status === 'victory') {
            koalaAudio.playVictory();
          }
          syncHudFromRuntime();
          setMode('ended');
          needsSingleDraw = true;
        } else {
          syncAcc += dt;
          if (syncAcc >= 0.1) {
            syncAcc = 0;
            syncHudFromRuntime();
          }
        }
      }

      if (isPlaying || needsSingleDraw) {
        needsSingleDraw = false;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const view = easeView(
          viewRef.current,
          computeView(engine.id as NonKoalaAnimalId, runtimeRef.current.state, cssW, cssH, insets),
          dt,
        );
        viewRef.current = view;
        hudSpot.x = ((insets.left + cssW - insets.right) / 2 - view.ox) / view.s;
        hudSpot.left = -view.ox / view.s;
        hudSpot.right = (cssW - view.ox) / view.s;
        hudSpot.y = Math.max(44, (insets.top + (cssH <= 500 ? 14 : 62) - view.oy) / view.s);
        const k = ratio * view.s;
        ctx.save();
        ctx.setTransform(k, 0, 0, k, view.ox * ratio, view.oy * ratio);
        ctx.beginPath();
        ctx.rect(0, 0, ARCADE_W, ARCADE_H);
        ctx.clip();
        // en attendant, l'horloge du dessin va et vient : les animaux respirent, la partie ne bouge pas
        const st = runtimeRef.current.state as Record<string, number>;
        const clocks = waitRef.current ? CLOCKS.filter((k) => typeof st[k] === 'number').map((k) => [k, st[k]] as const) : [];
        for (const [k, t0] of clocks) st[k] = t0 + 0.8 - 0.8 * Math.cos(idle * 1.5);
        engine.draw(ctx, runtimeRef.current);
        for (const [k, t0] of clocks) st[k] = t0;

        // Subtle live finger target indicator when steering directly on canvas
        const t = touchStateRef.current;
        if (isPlaying && !engine.fingerDrag && t.pointerDown && t.pointerX !== null && t.pointerY !== null) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(t.pointerX, t.pointerY, 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        surround(ctx, view, ratio);
      }

      if (modeRef.current === 'playing') {
        const elapsed = performance.now() - frameStart;
        // image trop longue pour tenir 60 par seconde : on laisse souffler la page un instant
        if (elapsed > 14) {
          yieldId = window.setTimeout(() => {
            if (loopRunning) {
              rafId = requestAnimationFrame(frame);
            }
          }, 4);
        } else {
          rafId = requestAnimationFrame(frame);
        }
      } else {
        loopRunning = false;
      }
    };

    const kick = () => {
      needsSingleDraw = true;
      lastTime = performance.now();
      if (!loopRunning) {
        loopRunning = true;
        rafId = requestAnimationFrame(frame);
      }
    };

    window.addEventListener('arcade-canvas-sync', onResize);
    kick();

    return () => {
      loopRunning = false;
      cancelAnimationFrame(rafId);
      window.clearTimeout(yieldId);
      ro.disconnect();
      window.removeEventListener('arcade-canvas-sync', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, [clearAllTouchInputs, engine, fxBridge, resetAndPlay, syncHudFromRuntime]);

  useEffect(() => {
    window.dispatchEvent(new Event('arcade-canvas-sync'));
  }, [mode, showTouchPad]);

  const recomputePadBooleans = () => {
    const next: Record<PadKey, boolean> = {
      left: false,
      right: false,
      up: false,
      down: false,
      action: false,
    };
    activePointersRef.current.forEach((k) => {
      next[k] = true;
    });
    stickRef.current.keys.forEach((k) => {
      next[k] = true;
    });
    const t = touchStateRef.current;
    t.left = next.left;
    t.right = next.right;
    t.up = next.up;
    t.down = next.down;
    t.action = next.action;
    setPressedPad(next);
  };

  const pressJust = (key: PadKey) => {
    const t = touchStateRef.current;
    if (key === 'left') t.justLeft = true;
    if (key === 'right') t.justRight = true;
    if (key === 'up') t.justUp = true;
    if (key === 'down') t.justDown = true;
    if (key === 'action') t.justAction = true;
  };

  const handleStick = (vec: JoystickVector) => {
    if (vec.active) koalaAudio.unlock();
    const held = stickRef.current.keys;
    const keys = stickKeys(vec.x, vec.y, held, engine.controlScheme);
    if (keys.size === held.size && [...keys].every((k) => held.has(k))) return;
    keys.forEach((k) => {
      if (!held.has(k)) pressJust(k);
    });
    stickRef.current = { keys, heldFor: 0 };
    recomputePadBooleans();
  };

  // Un doigt est suivi par son groupe de touches (bouton d'action, pistes du rythme) : il peut glisser
  // d'une touche à l'autre sans se relever ; hors des touches, il garde la dernière (pouce qui déborde).
  const setPadKey = (pointerId: number, key: PadKey) => {
    if (activePointersRef.current.get(pointerId) === key) return;
    activePointersRef.current.set(pointerId, key);
    pressJust(key);
    recomputePadBooleans();
  };

  const padKeyAt = (group: HTMLElement, x: number, y: number): PadKey | null => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-pad]');
    return el && group.contains(el) ? (el.dataset.pad as PadKey) : null;
  };

  /** Doigt posé entre deux touches : il prend la plus proche, au lieu d'être perdu. */
  const nearestPadKey = (group: HTMLElement, x: number, y: number): PadKey | null => {
    let best: PadKey | null = null;
    let bestDist = 40;
    group.querySelectorAll<HTMLElement>('[data-pad]').forEach((el) => {
      const b = el.getBoundingClientRect();
      if (b.width === 0) return;
      const d = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom));
      if (d < bestDist) {
        bestDist = d;
        best = el.dataset.pad as PadKey;
      }
    });
    return best;
  };

  const padGroupHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      e.preventDefault();
      koalaAudio.unlock();
      const key =
        padKeyAt(e.currentTarget, e.clientX, e.clientY) ?? nearestPadKey(e.currentTarget, e.clientX, e.clientY);
      if (!key) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore synthetic test pointer errors
      }
      setPadKey(e.pointerId, key);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (!activePointersRef.current.has(e.pointerId)) return;
      const key = padKeyAt(e.currentTarget, e.clientX, e.clientY);
      if (key) setPadKey(e.pointerId, key);
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      if (activePointersRef.current.delete(e.pointerId)) recomputePadBooleans();
    },
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => {
      if (activePointersRef.current.delete(e.pointerId)) recomputePadBooleans();
    },
    onLostPointerCapture: (e: React.PointerEvent<HTMLElement>) => {
      if (activePointersRef.current.delete(e.pointerId)) recomputePadBooleans();
    },
    onContextMenu: (e: React.MouseEvent<HTMLElement>) => e.preventDefault(),
  };

  const toLogicalCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const view = viewRef.current;
    if (!canvas || !view) return { lx: ARCADE_W / 2, ly: ARCADE_H / 2 };
    const rect = canvas.getBoundingClientRect();
    return {
      lx: Math.max(0, Math.min(ARCADE_W, (clientX - rect.left - view.ox) / view.s)),
      ly: Math.max(0, Math.min(ARCADE_H, (clientY - rect.top - view.oy) / view.s)),
    };
  };

  /** Point visé = position actuelle de l'animal. */
  const anchorDrag = () => {
    const st = runtimeRef.current.state as { x: number; y: number };
    canvasGestureRef.current.dragX = st.x;
    canvasGestureRef.current.dragY = st.y;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    koalaAudio.unlock();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
    const { lx, ly } = toLogicalCoords(e.clientX, e.clientY);
    const t = touchStateRef.current;
    t.justTap = true;
    t.tapX = lx;
    t.tapY = ly;
    t.tapXs.push(lx);
    fingersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // le premier doigt garde la main : un deuxième ne fait que taper
    if (t.pointerDown) return;
    t.pointerX = lx;
    t.pointerY = ly;
    t.pointerDown = true;

    canvasGestureRef.current = {
      dragX: 0,
      dragY: 0,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      clientX: e.clientX,
      clientY: e.clientY,
      swiped: false,
    };
    if (engine.fingerDrag) anchorDrag();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const finger = fingersRef.current.get(e.pointerId);
    if (finger) {
      finger.x = e.clientX;
      finger.y = e.clientY;
    }
    const g = canvasGestureRef.current;
    if (!touchStateRef.current.pointerDown || g.pointerId !== e.pointerId) return;
    if (engine.fingerDrag && viewRef.current) {
      const [x0, y0, x1, y1] = engine.fingerDrag;
      const gain = 1.25 / viewRef.current.s;
      g.dragX = Math.max(x0, Math.min(x1, g.dragX + (e.clientX - g.clientX) * gain));
      g.dragY = Math.max(y0, Math.min(y1, g.dragY + (e.clientY - g.clientY) * gain));
    }
    g.clientX = e.clientX;
    g.clientY = e.clientY;

    if (!g.swiped) {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      if (Math.hypot(dx, dy) >= 18) {
        g.swiped = true;
        if (Math.abs(dx) > Math.abs(dy)) {
          touchStateRef.current.swipeDir = dx > 0 ? 'right' : 'left';
        } else {
          touchStateRef.current.swipeDir = dy > 0 ? 'down' : 'up';
        }
      }
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    fingersRef.current.delete(e.pointerId);
    const g = canvasGestureRef.current;
    if (g.pointerId !== e.pointerId) return;
    // un autre doigt est encore posé : il prend le relais
    const next = fingersRef.current.entries().next().value;
    if (next) {
      g.pointerId = next[0];
      g.clientX = next[1].x;
      g.clientY = next[1].y;
    } else {
      touchStateRef.current.pointerDown = false;
      g.pointerId = null;
    }
  };

  const count = goal ? undefined : hudSnapshot.metrics.find((m) => COUNT_GOALS[m.label]);
  const total = goal ? runtimeRef.current.goal ?? 0 : parseInt(count?.value.split('/')[1] ?? '', 10) || 0;
  const done = goal ? hudSnapshot.done : parseInt(count?.value ?? '', 10) || 0;
  const bar = total > 0 && {
    icon: goal ? goal.icon : COUNT_GOALS[count!.label],
    done,
    total,
    text: goal && mode !== 'ended' && done >= total ? 'Le boss !' : total > 99 ? `${done} m` : `${done}/${total}`,
  };

  const won = hudSnapshot.status === 'victory';
  const leave = () => {
    koalaAudio.playUiClick();
    onExitToHub();
  };
  const toLevels = () => {
    koalaAudio.playUiClick();
    setMode('title');
  };

  const pads = engine.rhythmPads ?? [
    { label: '◄', color: '#ef4444', keyHint: '◄' },
    { label: '▲', color: '#eab308', keyHint: '▲' },
    { label: '▼', color: '#3b82f6', keyHint: '▼' },
    { label: '►', color: '#22c55e', keyHint: '►' },
  ];

  return (
    <div
      className="fixed inset-0 w-full h-full overflow-hidden select-none flex flex-col justify-between"
      style={{
        background: `linear-gradient(180deg, ${engine.backdropColors[0]} 0%, ${engine.backdropColors[1]} 100%)`,
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch' && !showTouchPad) {
          setShowTouchPad(true);
        }
      }}
      data-testid={`arcade-game-${engine.id}`}
    >
      {/* Bandeau : qui joue, le but, la pause ; le reste est dans la page Pause */}
      <header ref={headerRef} className={`mg-hud ${mode === 'title' ? 'is-off' : ''}`}>
        <div className="mg-chip mg-who">
          <Companion animal={engine.id} size={40} portrait />
          <div>
            {hudSnapshot.maxLives > 0 && (
              <div className="mg-hearts" role="img" aria-label={`Vies : ${hudSnapshot.lives} sur ${hudSnapshot.maxLives}`}>
                {Array.from({ length: hudSnapshot.maxLives }, (_, i) => (
                  <Heart key={i} className={i < hudSnapshot.lives ? 'is-on' : ''} />
                ))}
              </div>
            )}
            <div className="mg-who-lv">
              Niveau <b data-testid="arcade-level">{level}</b>
            </div>
          </div>
        </div>

        {bar && (
          <div
            className="mg-chip mg-goal"
            role="progressbar"
            aria-label="But du niveau"
            aria-valuemin={0}
            aria-valuemax={bar.total}
            aria-valuenow={bar.done}
            data-testid="arcade-goal"
          >
            <span aria-hidden="true">{bar.icon}</span>
            <span className="mg-goal-bar">
              <i style={{ width: `${Math.min(100, (100 * bar.done) / bar.total)}%` }} />
            </span>
            <b>{bar.text}</b>
          </div>
        )}

        <button
          type="button"
          tabIndex={-1}
          aria-label="Pause"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            koalaAudio.playUiClick();
            setMode('paused');
          }}
          className="mg-chip mg-pause"
        >
          <Pause className="w-5 h-5 fill-current" />
        </button>

        <div className="mg-metrics">
          {hudSnapshot.metrics.filter((m) => m !== count && !(goal && IN_GOAL.includes(m.label))).map((m) => (
            <span key={m.label} className={m.tone ? `is-${m.tone}` : ''}>
              {m.label} <b>{m.value}</b>
            </span>
          ))}
          <span data-testid="arcade-score">
            <b>{Math.round(hudSnapshot.score)}</b> point{Math.round(hudSnapshot.score) > 1 ? 's' : ''}
          </span>
        </div>
      </header>

      {/* Playfield Arena */}
      <div
        ref={containerRef}
        className="absolute inset-0"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className="block w-full h-full touch-none"
        />

        {/* Live Banner */}
        {mode === 'playing' && hudSnapshot.banner && (
          <div className="absolute inset-x-0 z-30 flex flex-col items-center pointer-events-none px-4" style={{ top: topInset + 4 }}>
            <div key={hudSnapshot.banner} className={`mg-banner ${hudSnapshot.waiting ? '' : 'banner-brief'}`}>
              {nb(hudSnapshot.banner)}
            </div>
          </div>
        )}

      </div>

      {/* Multi-Touch Controls Footer */}
      {mode === 'playing' && (
        <footer ref={footerRef} onPointerDownCapture={() => { waitRef.current = false; }} className={`absolute inset-x-0 bottom-0 z-20 px-3 pb-3 pt-1 flex flex-col gap-2 pointer-events-none ${hudSnapshot.waiting ? 'is-waiting' : ''}`}>
          {showTouchPad &&
            (engine.controlScheme === 'rhythm-4' ? (
              <div
                className="flex items-center justify-center gap-2.5 touch-none max-w-md mx-auto w-full [@media(max-height:500px)]:max-w-none"
                data-testid="mobile-rhythm-pad"
                {...padGroupHandlers}
              >
                {/* 3 pistes : couché, la touche du milieu est sous les deux pouces */}
                {(pads.length === 3
                  ? ([['left', pads[0]], ['up', pads[1]], ['up', pads[1]], ['right', pads[2]]] as const)
                  : ([['left', pads[0]], ['up', pads[1]], ['down', pads[2]], ['right', pads[3]]] as const)
                ).map(([dir, pad], i) => (
                  <React.Fragment key={i}>
                  {i === 2 && <div className="hidden [@media(max-height:500px)]:block flex-1" aria-hidden="true" />}
                  <button
                    type="button"
                    data-pad={dir}
                    className={`${pads.length === 3 && i === 2 ? 'hidden [@media(max-height:500px)]:block' : ''} pointer-events-auto flex-1 h-14 [@media(max-height:500px)]:flex-none [@media(max-height:500px)]:w-[92px] [@media(max-height:500px)]:h-20 rounded-2xl border font-bold text-xs text-[#111827] shadow-lg transition-transform select-none touch-none cursor-pointer ${
                      pressedPad[dir]
                        ? 'scale-95 border-white ring-2 ring-white/80'
                        : 'border-white/30'
                    }`}
                    style={{ backgroundColor: pad.color }}
                  >
                    {pad.label}
                  </button>
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <div
                className="flex items-end justify-between gap-2 max-w-5xl mx-auto w-full [@media(max-height:500px)]:max-w-none"
                data-testid="mobile-touch-pad"
              >
                <div className="pointer-events-auto flex flex-col items-center gap-1">
                  {engine.stickLabel && (
                    <span className="mg-stick-label">
                      {engine.stickLabel}
                    </span>
                  )}
                  <VirtualJoystick
                    testId="arcade-joystick"
                    label={engine.stickLabel ?? 'Déplacer'}
                    size={window.innerHeight <= 500 ? 104 : 118}
                    accentColor={meta.accentColor}
                    horizontal={engine.controlScheme === 'lr-action'}
                    onVectorChange={handleStick}
                  />
                </div>

                {engine.controlScheme !== 'dpad-only' && (
                  <button
                    type="button"
                    data-testid="mobile-action-btn"
                    data-pad="action"
                    {...padGroupHandlers}
                    className={`mg-act ${pressedPad.action ? 'is-down' : ''}`}
                    style={{ '--acc': meta.accentColor } as React.CSSProperties}
                  >
                    {engine.actionLabel ?? 'Action'}
                  </button>
                )}
              </div>
            ))}

          {/* Desktop Control Hint */}
          <div className="hidden lg:flex justify-center">
            <div
              className="rounded-lg px-3 py-1 text-[11px] text-[#cbd5ce]"
              style={{ backgroundColor: 'rgba(15, 22, 20, 0.78)' }}
            >
              {meta.controlsHint} · P Pause · M Son
            </div>
          </div>
        </footer>
      )}

      {/* Page de titre : le niveau, puis Jouer */}
      {mode === 'title' && (
        <Card animal={engine.id} expr="happy">
          <h1 className="mg-title">{meta.title}</h1>

          {engine.songs && (
            <div role="group" aria-label="Musique" className="mg-songs">
              {engine.songs.map((title, n) => (
                <button
                  key={title}
                  type="button"
                  aria-pressed={song === n}
                  onClick={() => {
                    koalaAudio.playUiClick();
                    setSong(n);
                  }}
                >
                  {song === n ? '♪ ' : ''}{title}
                </button>
              ))}
            </div>
          )}
          <div role="group" aria-label="Niveau" className={`mg-levels ${hints.length > 6 ? 'is-many' : ''}`}>
            {hints.map((hint, i) => {
              const n = i + 1;
              const open = isOpen(n);
              const won = levelStars[i] ?? 0;
              return (
                <button
                  key={hint}
                  type="button"
                  data-level={n}
                  disabled={!open}
                  aria-pressed={level === n}
                  aria-label={`Niveau ${n}${open ? (won ? `, gagné, ${won} étoile${won > 1 ? 's' : ''}` : '') : ', fermé'}`}
                  onClick={() => {
                    koalaAudio.playUiClick();
                    setLevel(n);
                  }}
                >
                  {open ? n : <Lock className="w-4 h-4" />}
                  {open && (
                    <span aria-hidden="true">
                      {[1, 2, 3].map((st) => <Star key={st} className={st <= won ? 'is-on' : ''} />)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mg-hint" aria-live="polite">
            {nb(level === 1 ? engine.instructions : hints[level - 1])}
          </p>

          <div className="mg-actions">
            <button type="button" data-start="true" onClick={resetAndPlay} className="mg-go">
              Jouer <i><Play /></i>
            </button>
            {!embedMode && (
              <button type="button" onClick={leave} className="mg-btn">
                <Home /> {EXIT_LABEL}
              </button>
            )}
          </div>
        </Card>
      )}

      {mode === 'paused' && (
        <PauseCard
          animal={engine.id}
          hint={engine.instructions}
          onResume={() => {
            koalaAudio.playUiClick();
            setMode('playing');
          }}
          onRestart={resetAndPlay}
          onLevels={toLevels}
          onLeave={embedMode ? undefined : leave}
          musicOn={musicOn}
          onMusic={() => setMusicOn(koalaAudio.toggleMusic())}
          muted={muted}
          onSound={() => setMuted(koalaAudio.toggleMute())}
          pad={showTouchPad}
          onPad={() => setShowTouchPad((v) => !v)}
        />
      )}

      {mode === 'ended' && (
        <EndCard
          animal={engine.id}
          won={won}
          stars={earnedStars}
          text={
            !won
              ? nb(hudSnapshot.statusText || 'Essaie encore, tu vas y arriver.')
              : level < hints.length
                ? `Niveau ${level} réussi.`
                : 'Tu as réussi le dernier niveau. Bravo, champion ! 👑'
          }
          trophies={unlockedThisRun}
          next={won && level < hints.length ? { level: level + 1, go: () => playLevel(level + 1) } : undefined}
          onReplay={resetAndPlay}
          onLevels={toLevels}
          onLeave={embedMode ? undefined : leave}
        />
      )}
    </div>
  );
}
