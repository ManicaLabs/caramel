import { EXIT_LABEL, EXIT_SHORT, FROM_CARAMEL, mayStart, setPlaying } from './caramel';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
  Home,
  Music,
  Pause,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { bossBarSpot } from './bonusVisuals';
import type { NonKoalaAnimalId } from './engineMap';
import { computeView, createSurround, easeView, type Insets, type View } from './view';
import { AnimalBadgeIcon } from '../components/AnimalIcons';
import { koalaAudio, type MusicTheme } from '../game/audio';
import { getAnimalMeta, loadAllGameScores, saveAnimalHighScore } from './registry';
import {
  computeStarsForScore,
  getNextStarTarget,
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
  type SongChoice,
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

function detectTouchLikely(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 1280 ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  );
}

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
  const [showTouchPad, setShowTouchPad] = useState<boolean>(detectTouchLikely);
  const [pressedPad, setPressedPad] = useState<Record<PadKey, boolean>>({
    left: false,
    right: false,
    up: false,
    down: false,
    action: false,
  });
  const [choice, setChoice] = useState<SongChoice>({ song: 0, level: 0 });
  const [bestScore, setBestScore] = useState(
    () => loadAllGameScores()[engine.id] ?? 0,
  );
  const [earnedStars, setEarnedStars] = useState<0 | 1 | 2 | 3>(0);
  const [unlockedThisRun, setUnlockedThisRun] = useState<TrophyDef[]>([]);
  const [trophyToast, setTrophyToast] = useState<string | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const prevLevelRef = useRef<number>(1);
  const prevStarsRef = useRef<number>(0);

  const runtimeRef = useRef<ArcadeRuntime<TState>>(engine.createInitial());
  const [hudSnapshot, setHudSnapshot] = useState(() => ({
    score: runtimeRef.current.score,
    lives: runtimeRef.current.lives,
    maxLives: runtimeRef.current.maxLives,
    level: runtimeRef.current.level,
    banner: runtimeRef.current.banner,
    metrics: runtimeRef.current.metrics as HudMetric[],
    status: runtimeRef.current.status,
    statusText: runtimeRef.current.statusText,
  }));

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const musicTheme: MusicTheme = useMemo(() => {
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
  }, [engine.id]);

  const showToast = useCallback((msg: string) => {
    setTrophyToast(msg);
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setTrophyToast(null);
    }, 3400);
  }, []);

  const headerRef = useRef<HTMLElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const viewRef = useRef<View | null>(null);
  const [topInset, setTopInset] = useState(0);

  const activePointersRef = useRef<Map<number, PadKey>>(new Map());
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
    }),
    [],
  );

  const syncHudFromRuntime = useCallback(() => {
    const rt = runtimeRef.current;
    setHudSnapshot({
      score: rt.score,
      lives: rt.lives,
      maxLives: rt.maxLives,
      level: rt.level,
      banner: rt.banner,
      metrics: rt.metrics,
      status: rt.status,
      statusText: rt.statusText,
    });
  }, []);

  const clearAllTouchInputs = useCallback(() => {
    activePointersRef.current.clear();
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

  const resetAndPlay = useCallback(() => {
    if (!mayStart()) return;
    koalaAudio.unlock();
    koalaAudio.playUiClick();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    clearAllTouchInputs();
    runtimeRef.current = engine.createInitial(engine.songs ? choice : undefined);
    prevLevelRef.current = runtimeRef.current.level;
    prevStarsRef.current = 0;
    setEarnedStars(0);
    setUnlockedThisRun([]);
    setTrophyToast(null);
    syncHudFromRuntime();
    setMode('playing');
    koalaAudio.startMusic(musicTheme);
    window.dispatchEvent(new Event('arcade-canvas-sync'));
  }, [choice, clearAllTouchInputs, engine, musicTheme, syncHudFromRuntime]);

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
      if (toastTimeoutRef.current) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    runtimeRef.current = engine.createInitial();
    prevLevelRef.current = runtimeRef.current.level;
    prevStarsRef.current = 0;
    setBestScore(loadAllGameScores()[engine.id] ?? 0);
    syncHudFromRuntime();
  }, [engine, syncHudFromRuntime]);

  useEffect(() => {
    const onResizeCheck = () => {
      if (window.innerWidth < 1280) {
        setShowTouchPad(true);
      }
    };
    window.addEventListener('resize', onResizeCheck);
    return () => window.removeEventListener('resize', onResizeCheck);
  }, []);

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
      if (cssH <= 500) {
        // téléphone en paysage : les touches sont sur les côtés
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
        // la caméra bouge sous un doigt immobile : la position visée se recalcule à chaque image
        const g = canvasGestureRef.current;
        if (t.pointerDown) {
          if (engine.fingerDrag) {
            // la croix a la main tant qu'elle est tenue ; le doigt reprend de là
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

        engine.step(runtimeRef.current, input, dt, fxBridge);

        const rt = runtimeRef.current;
        const liveStars = computeStarsForScore(engine.id, rt.score);
        if (rt.level > prevLevelRef.current) {
          prevLevelRef.current = rt.level;
          const mid = recordGameProgress(engine.id, rt.score, rt.level, false, false);
          if (mid.newlyUnlocked.length > 0) {
            setUnlockedThisRun((prev) => [...prev, ...mid.newlyUnlocked]);
            koalaAudio.playTrophy();
            showToast(`🏆 Trophée débloqué : ${mid.newlyUnlocked[0].title} !`);
          } else {
            showToast(`📈 Niveau ${rt.level} atteint !`);
          }
        } else if (liveStars > prevStarsRef.current) {
          prevStarsRef.current = liveStars;
          const mid = recordGameProgress(engine.id, rt.score, rt.level, false, false);
          if (mid.newlyUnlocked.length > 0) {
            setUnlockedThisRun((prev) => [...prev, ...mid.newlyUnlocked]);
            koalaAudio.playTrophy();
            showToast(`🏆 Trophée débloqué : ${mid.newlyUnlocked[0].title} !`);
          } else {
            koalaAudio.playTrophy();
            showToast(`⭐ ${liveStars} étoile${liveStars > 1 ? 's' : ''} gagnée${liveStars > 1 ? 's' : ''} !`);
          }
        }

        if (rt.status !== 'playing') {
          const savedBest = saveAnimalHighScore(engine.id, rt.score);
          const result = recordGameProgress(
            engine.id,
            rt.score,
            rt.level,
            rt.status === 'victory',
            true,
          );
          setBestScore(savedBest);
          setEarnedStars(result.runStars);
          if (result.newlyUnlocked.length > 0) {
            setUnlockedThisRun((prev) => [...prev, ...result.newlyUnlocked]);
            koalaAudio.playTrophy();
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
        bossBarSpot.x = ((insets.left + cssW - insets.right) / 2 - view.ox) / view.s;
        bossBarSpot.y = Math.max(20, (insets.top + (cssH <= 500 ? 14 : 62) - view.oy) / view.s);
        const k = ratio * view.s;
        ctx.save();
        ctx.setTransform(k, 0, 0, k, view.ox * ratio, view.oy * ratio);
        ctx.beginPath();
        ctx.rect(0, 0, ARCADE_W, ARCADE_H);
        ctx.clip();
        engine.draw(ctx, runtimeRef.current);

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
        if (elapsed > 3) {
          yieldId = window.setTimeout(() => {
            if (loopRunning) {
              rafId = requestAnimationFrame(frame);
            }
          }, 16);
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
    const t = touchStateRef.current;
    t.left = next.left;
    t.right = next.right;
    t.up = next.up;
    t.down = next.down;
    t.action = next.action;
    setPressedPad(next);
  };

  // Un doigt est suivi par son groupe de touches (croix, bouton d'action, pistes du rythme) : il peut glisser
  // d'une touche à l'autre sans se relever ; hors des touches, il garde la dernière (pouce qui déborde).
  const setPadKey = (pointerId: number, key: PadKey) => {
    if (activePointersRef.current.get(pointerId) === key) return;
    activePointersRef.current.set(pointerId, key);
    const t = touchStateRef.current;
    if (key === 'left') t.justLeft = true;
    if (key === 'right') t.justRight = true;
    if (key === 'up') t.justUp = true;
    if (key === 'down') t.justDown = true;
    if (key === 'action') t.justAction = true;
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

  const pads = engine.rhythmPads ?? [
    { label: '◄', color: '#ef4444', keyHint: '◄' },
    { label: '▲', color: '#eab308', keyHint: '▲' },
    { label: '▼', color: '#3b82f6', keyHint: '▼' },
    { label: '►', color: '#22c55e', keyHint: '►' },
  ];

  const padBtnClass = (active: boolean) =>
    `min-w-[58px] h-14 rounded-2xl border font-bold text-[#fefce8] flex items-center justify-center shadow-lg transition-transform select-none touch-none ${
      active
        ? 'scale-95 border-white bg-white/25'
        : 'border-white/25 bg-[#121a16]/88 active:scale-95'
    }`;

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
      {/* Top HUD */}
      <header ref={headerRef} className="relative z-20 shrink-0 px-2 pt-2 pb-1 md:px-5 md:pt-3 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none *:pointer-events-auto">
        <div
          className="rounded-xl px-3 py-1.5 border border-white/15 flex items-center gap-2.5 shadow-lg"
          style={{ backgroundColor: 'rgba(15, 22, 20, 0.86)' }}
        >
          <AnimalBadgeIcon animal={engine.id} className="w-7 h-7 shrink-0" />
          <div>
            <div className="text-xs font-bold text-[#fefce8] leading-tight">
              {meta.title}
            </div>
            <div className="text-[11px] text-[#b9c8be] leading-tight flex items-center gap-1.5 flex-wrap">
              <span>
                Score{' '}
                <strong
                  className="font-mono-num text-[#fde047]"
                  data-testid="arcade-score"
                >
                  {Math.round(hudSnapshot.score)}
                </strong>
              </span>
              <span>·</span>
              <span>
                Niv.{' '}
                <strong
                  className="font-mono-num text-[#e2f2e5]"
                  data-testid="arcade-level"
                >
                  {hudSnapshot.level}
                </strong>
              </span>
              <span className="inline-flex items-center gap-0.5 ml-0.5" title={(() => {
                const next = getNextStarTarget(engine.id, hudSnapshot.score);
                return next.nextStars
                  ? `Prochaine étoile (${next.nextStars}★) à ${next.targetScore} pts`
                  : '3 étoiles atteintes !';
              })()}>
                {[1, 2, 3].map((st) => (
                  <Star
                    key={st}
                    className={`w-3 h-3 ${
                      st <= computeStarsForScore(engine.id, hudSnapshot.score)
                        ? 'text-[#fde047] fill-[#fde047]'
                        : 'text-white/25'
                    }`}
                  />
                ))}
              </span>
              {bestScore > 0 && (
                <span className="hidden sm:inline text-[#9eb2a4]">
                  · Record <strong className="font-mono-num">{bestScore}</strong>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic game metrics & lives */}
        <div
          className="max-w-full order-last sm:order-none [@media(max-height:500px)]:order-none max-sm:w-full rounded-xl px-2.5 sm:px-3 py-1 sm:py-1.5 border border-white/15 flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-3 gap-y-1 text-[11px] sm:text-xs shadow-lg"
          style={{ backgroundColor: 'rgba(15, 22, 20, 0.86)' }}
        >
          {hudSnapshot.maxLives > 0 && (
            <div className="flex items-center gap-1 shrink-0" title="Vies">
              {Array.from({ length: hudSnapshot.maxLives }).map((_, idx) => (
                <span
                  key={idx}
                  className={`inline-block w-2.5 h-2.5 rounded-full ${
                    idx < hudSnapshot.lives ? 'bg-[#fb7185]' : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
          )}

          {hudSnapshot.metrics.map((m) => (
            <div key={m.label} className="whitespace-nowrap">
              <span className="text-[#9cb0a3]">{m.label} </span>
              <strong
                className={`font-mono-num ${
                  m.tone === 'warn'
                    ? 'text-[#fca5a5]'
                    : m.tone === 'good'
                      ? 'text-[#a3e635]'
                      : 'text-[#fefce8]'
                }`}
              >
                {m.value}
              </strong>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          {!embedMode && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="back-to-hub-btn"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                koalaAudio.playUiClick();
                onExitToHub();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/15 text-xs font-semibold text-[#fefce8] hover:bg-white/10 transition-colors shadow-lg cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'rgba(15, 22, 20, 0.86)' }}
            >
              <Home className="w-3.5 h-3.5" />
              <span className="max-sm:sr-only [@media(max-height:500px)]:sr-only">{EXIT_SHORT}</span>
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            data-testid="toggle-touch-btn"
            aria-label={
              showTouchPad
                ? 'Masquer les touches tactiles'
                : 'Afficher les touches tactiles'
            }
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              koalaAudio.playUiClick();
              setShowTouchPad((v) => !v);
            }}
            className={`max-sm:hidden [@media(max-height:500px)]:hidden w-9 h-9 rounded-xl border flex items-center justify-center transition-colors shadow-lg cursor-pointer ${
              showTouchPad
                ? 'border-[#a3e635]/70 text-[#a3e635]'
                : 'border-white/15 text-[#fefce8] hover:bg-white/10'
            }`}
            style={{ backgroundColor: 'rgba(15, 22, 20, 0.86)' }}
          >
            <Gamepad2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="arcade-music-btn"
            aria-label={musicOn ? 'Couper la musique' : 'Activer la musique'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setMusicOn(koalaAudio.toggleMusic())}
            className={`max-sm:hidden [@media(max-height:500px)]:hidden w-9 h-9 rounded-xl border flex items-center justify-center transition-colors shadow-lg cursor-pointer ${
              musicOn
                ? 'border-[#a3e635]/60 text-[#a3e635]'
                : 'border-white/15 text-[#9cb0a3]'
            }`}
            style={{ backgroundColor: 'rgba(15, 22, 20, 0.86)' }}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setMuted(koalaAudio.toggleMute())}
            className="w-9 h-9 rounded-xl border border-white/15 flex items-center justify-center text-[#fefce8] hover:bg-white/10 transition-colors shadow-lg cursor-pointer"
            style={{ backgroundColor: 'rgba(15, 22, 20, 0.86)' }}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {mode === 'playing' && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Pause"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                koalaAudio.playUiClick();
                setMode('paused');
              }}
              className="w-9 h-9 rounded-xl border border-white/15 flex items-center justify-center text-[#fefce8] hover:bg-white/10 transition-colors shadow-lg cursor-pointer"
              style={{ backgroundColor: 'rgba(15, 22, 20, 0.86)' }}
            >
              <Pause className="w-4 h-4" />
            </button>
          )}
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
            <div
              key={hudSnapshot.banner}
              className="banner-brief rounded-xl px-4 py-1.5 text-xs font-semibold text-[#fefce8] border border-white/20 shadow-lg text-center"
              style={{ backgroundColor: 'rgba(15, 22, 20, 0.9)' }}
            >
              {hudSnapshot.banner}
            </div>
          </div>
        )}

        {/* Trophy / Level-Up Toast (bottom-center so top boss bars stay clear) */}
        {mode === 'playing' && trophyToast && (
          <div className="absolute inset-x-0 bottom-36 [@media(max-height:500px)]:bottom-3 z-30 flex justify-center pointer-events-none px-4">
            <div
              data-testid="arcade-trophy-toast"
              className="rounded-xl px-4 py-1.5 text-xs font-bold text-[#111827] bg-[#fde047] shadow-xl text-center"
            >
              {trophyToast}
            </div>
          </div>
        )}
      </div>

      {/* Multi-Touch Controls Footer */}
      {mode === 'playing' && (
        <footer ref={footerRef} className="relative z-20 shrink-0 px-3 pb-3 pt-1 flex flex-col gap-2 [@media(max-height:500px)]:absolute [@media(max-height:500px)]:inset-x-0 [@media(max-height:500px)]:bottom-0 [@media(max-height:500px)]:pointer-events-none">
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
                className="flex items-end justify-between gap-2 max-w-3xl mx-auto w-full [@media(max-height:500px)]:max-w-none"
                data-testid="mobile-touch-pad"
              >
                {/* Directional Pad */}
                <div className="flex items-center gap-1.5 touch-none pointer-events-auto" {...padGroupHandlers}>
                  <button
                    type="button"
                    aria-label={engine.leftLabel ?? 'Gauche'}
                    data-pad="left"
                    className={`${padBtnClass(pressedPad.left)} px-2.5 gap-1`}
                  >
                    <ArrowLeft className="w-5 h-5" />
                    {engine.leftLabel && (
                      <span className="text-[11px] whitespace-nowrap">
                        {engine.leftLabel}
                      </span>
                    )}
                  </button>

                  {engine.controlScheme !== 'lr-action' && (
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        aria-label="Haut"
                        data-pad="up"
                        className={`w-14 h-12 rounded-xl border border-white/25 active:scale-95 text-[#fefce8] flex items-center justify-center shadow-lg touch-none ${
                          pressedPad.up ? 'bg-white/25 border-white' : 'bg-[#121a16]/88'
                        }`}
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Bas"
                        data-pad="down"
                        className={`w-14 h-12 rounded-xl border border-white/25 active:scale-95 text-[#fefce8] flex items-center justify-center shadow-lg touch-none ${
                          pressedPad.down ? 'bg-white/25 border-white' : 'bg-[#121a16]/88'
                        }`}
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    aria-label={engine.rightLabel ?? 'Droite'}
                    data-pad="right"
                    className={`${padBtnClass(pressedPad.right)} px-2.5 gap-1`}
                  >
                    {engine.rightLabel && (
                      <span className="text-[11px] whitespace-nowrap">
                        {engine.rightLabel}
                      </span>
                    )}
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Action Button */}
                {engine.controlScheme !== 'dpad-only' && (
                  <button
                    type="button"
                    data-testid="mobile-action-btn"
                    data-pad="action"
                    {...padGroupHandlers}
                    className={`pointer-events-auto touch-none px-4 min-w-[112px] h-16 rounded-2xl border font-bold text-sm text-[#111827] shadow-lg transition-transform whitespace-nowrap select-none cursor-pointer ${
                      pressedPad.action
                        ? 'scale-95 border-white ring-2 ring-white/80'
                        : 'border-white/30'
                    }`}
                    style={{ backgroundColor: meta.accentColor }}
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

      {/* Title Overlay */}
      {mode === 'title' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/55">
          <div className={`w-full max-w-md max-h-full overflow-y-auto touch-pan-y rounded-2xl border border-white/20 bg-[#17211c] text-[#f6f3ea] shadow-2xl text-center ${engine.songs ? 'p-4 space-y-3 [@media(max-height:500px)]:max-w-2xl [@media(max-height:500px)]:p-3 [@media(max-height:500px)]:space-y-1.5' : 'p-6 space-y-5'}`}>
            {!engine.songs && <AnimalBadgeIcon animal={engine.id} className="w-16 h-16 mx-auto" />}
            <div className={engine.songs ? '[@media(max-height:500px)]:hidden space-y-1' : 'space-y-1.5'}>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#a3e635]">
                {meta.animalName} · {meta.genre}
              </div>
              <h1 className="font-display text-2xl font-bold text-[#fefce8]">
                {meta.title}
              </h1>
              <p className="text-sm text-[#c4d3c8] leading-relaxed">
                {engine.instructions}
              </p>
            </div>

            {engine.songs && engine.songLevels && (
              <>
                <div role="group" aria-label="Musique" className="grid grid-cols-2 [@media(max-height:500px)]:grid-cols-4 gap-2">
                  {engine.songs.map((title, song) => (
                    <button
                      key={title}
                      type="button"
                      aria-pressed={choice.song === song}
                      onClick={() => {
                        koalaAudio.playUiClick();
                        setChoice((c) => ({ ...c, song }));
                      }}
                      className={`min-h-12 px-2 py-1.5 rounded-xl border-2 text-sm font-semibold leading-tight cursor-pointer ${
                        choice.song === song ? 'border-[#fde047] bg-white/20 text-[#fefce8]' : 'border-white/15 text-[#d6e2d9]'
                      }`}
                    >
                      {choice.song === song ? '♪ ' : ''}{title}
                    </button>
                  ))}
                </div>
                <div role="group" aria-label="Niveau" className="flex gap-2">
                  {engine.songLevels.map((lv, level) => (
                    <button
                      key={lv.label}
                      type="button"
                      aria-pressed={choice.level === level}
                      onClick={() => {
                        koalaAudio.playUiClick();
                        setChoice((c) => ({ ...c, level }));
                      }}
                      className={`flex-1 min-h-12 px-2 rounded-xl border-2 text-sm font-bold cursor-pointer ${
                        choice.level === level ? 'border-[#fde047] bg-white/20 text-[#fefce8]' : 'border-white/15 text-[#d6e2d9]'
                      }`}
                    >
                      {'⭐'.repeat(level + 1)}<br />{lv.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-[#c4d3c8]" aria-live="polite">{engine.songLevels[choice.level].hint}</p>
              </>
            )}

            {bestScore > 0 && (
              <div className="text-xs text-[#fde047] font-semibold">
                Meilleur score :{' '}
                <span className="font-mono-num">{bestScore}</span>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={resetAndPlay}
                className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm text-[#111827] transition-transform active:scale-95 cursor-pointer"
                style={{ backgroundColor: meta.accentColor }}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Jouer</span>
              </button>

              {!embedMode && (
                <button
                  type="button"
                  onClick={() => {
                    koalaAudio.playUiClick();
                    onExitToHub();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/15 hover:bg-white/10 text-xs font-semibold text-[#d6e2d9] cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>{FROM_CARAMEL ? EXIT_LABEL : "Retour au menu des animaux"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {mode === 'paused' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/65"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/20 bg-[#17211c] text-[#f6f3ea] p-6 shadow-2xl space-y-4 text-center">
            <h2 className="font-display text-xl font-bold text-[#fefce8]">
              Pause — {meta.title}
            </h2>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  koalaAudio.playUiClick();
                  setMode('playing');
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-bold text-sm text-[#111827] cursor-pointer"
                style={{ backgroundColor: meta.accentColor }}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Reprendre</span>
              </button>
              <button
                type="button"
                onClick={resetAndPlay}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Recommencer</span>
              </button>
              {engine.songs && (
                <button
                  type="button"
                  onClick={() => {
                    koalaAudio.playUiClick();
                    setMode('title');
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold cursor-pointer"
                >
                  <Music className="w-4 h-4" />
                  <span>Changer de musique</span>
                </button>
              )}
              {/* petit écran : ces deux réglages quittent le bandeau */}
              <div className="hidden max-sm:flex [@media(max-height:500px)]:flex gap-2">
                <button
                  type="button"
                  aria-pressed={musicOn}
                  onClick={() => setMusicOn(koalaAudio.toggleMusic())}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-white/10 text-sm font-semibold cursor-pointer"
                >
                  <Music className="w-4 h-4" />
                  <span>{musicOn ? 'Musique : oui' : 'Musique : non'}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={showTouchPad}
                  onClick={() => setShowTouchPad((v) => !v)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-white/10 text-sm font-semibold cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>{showTouchPad ? 'Touches : oui' : 'Touches : non'}</span>
                </button>
              </div>
              {!embedMode && (
                <button
                  type="button"
                  onClick={() => {
                    koalaAudio.playUiClick();
                    onExitToHub();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/15 hover:bg-white/10 text-sm font-semibold text-[#c9d6cd] cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>{EXIT_LABEL}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* End / Game Over / Victory Overlay */}
      {mode === 'ended' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/70"
          role="dialog"
          aria-modal="true"
          data-testid="arcade-ended-modal"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/20 bg-[#17211c] text-[#f6f3ea] p-6 shadow-2xl space-y-5 text-center">
            <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-white/10">
              <Trophy
                className="w-6 h-6"
                style={{ color: meta.accentColor }}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2" aria-label={`${earnedStars} étoiles`}>
                {[1, 2, 3].map((st) => (
                  <Star
                    key={st}
                    className={`w-7 h-7 ${
                      st <= earnedStars
                        ? 'text-[#fde047] fill-[#fde047]'
                        : 'text-white/20'
                    }`}
                  />
                ))}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#fefce8]">
                {hudSnapshot.status === 'victory'
                  ? 'Bravo champion !'
                  : 'Fin de partie'}
              </h2>
              <p className="text-sm text-[#c4d3c8]">{hudSnapshot.statusText}</p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-black/25 border border-white/10 p-3">
                <div className="text-[11px] uppercase text-[#9db2a3]">
                  Score
                </div>
                <div className="font-mono-num text-lg font-bold text-[#fefce8]">
                  {Math.round(hudSnapshot.score)}
                </div>
              </div>
              <div className="rounded-xl bg-black/25 border border-white/10 p-3">
                <div className="text-[11px] uppercase text-[#9db2a3]">
                  Niveau
                </div>
                <div className="font-mono-num text-lg font-bold text-[#a3e635]">
                  {hudSnapshot.level}
                </div>
              </div>
              <div className="rounded-xl bg-black/25 border border-white/10 p-3">
                <div className="text-[11px] uppercase text-[#9db2a3]">
                  Record
                </div>
                <div className="font-mono-num text-lg font-bold text-[#fde047]">
                  {bestScore}
                </div>
              </div>
            </div>

            {unlockedThisRun.length > 0 && (
              <div className="rounded-xl border border-[#fde047]/40 bg-[#252418] p-3 text-left space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#fde047]">
                  Nouveaux trophées débloqués
                </div>
                {unlockedThisRun.map((tr) => (
                  <div key={tr.id} className="flex items-center gap-2 text-xs text-[#fef9c3]">
                    <span>{tr.badge}</span>
                    <span className="font-semibold">{tr.title}</span>
                  </div>
                ))}
              </div>
            )}

            {engine.songs && (
              <button
                type="button"
                onClick={() => {
                  koalaAudio.playUiClick();
                  setMode('title');
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 text-sm font-semibold cursor-pointer"
              >
                <Music className="w-4 h-4" />
                <span>Changer de musique</span>
              </button>
            )}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={resetAndPlay}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-bold text-sm text-[#111827] cursor-pointer"
                style={{ backgroundColor: meta.accentColor }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer</span>
              </button>
              {!embedMode && (
                <button
                  type="button"
                  onClick={() => {
                    koalaAudio.playUiClick();
                    onExitToHub();
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border border-white/15 hover:bg-white/10 text-sm font-semibold cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>{EXIT_SHORT}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
