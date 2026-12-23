import React, { useEffect, useRef } from 'react';
import { koalaAudio } from './audio';
import {
  computeFamilyBonuses,
  SEASON_CONFIGS,
  stepClimate,
  stepFamilyTick,
  WEATHER_CONFIGS,
  type ClimateState,
  type FamilyState,
  type GameModeState,
} from './simulation';
import {
  createCanopyWorld,
  getPlayerNearestZone,
  spawnFloatingText,
  stepCanopyWorld,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type CanopyWorld,
} from './world';
import {
  drawFloating,
  drawGust,
  drawKoala,
  drawLeaf,
  drawLight,
  drawMagpie,
  drawSky,
  drawZones,
  drawForest,
  nightOf,
  type Seen,
} from './canopyArt';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** La caméra dépasse un peu du monde : la cime passe sous le bandeau, le sol au-dessus des commandes. */
const ROOM = 70;

export interface TouchInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  actionJustPressed: boolean;
}

export function createEmptyTouchInput(): TouchInputState {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpHeld: false,
    jumpJustPressed: false,
    actionJustPressed: false,
  };
}

export interface CanopySyncPayload {
  family: FamilyState;
  climate: ClimateState;
  nearestZone: 'nest' | 'school' | null;
}

interface CanopyCanvasProps {
  mode: GameModeState;
  schoolOpen: boolean;
  familyRef: React.MutableRefObject<FamilyState>;
  climateRef: React.MutableRefObject<ClimateState>;
  touchInputRef?: React.MutableRefObject<TouchInputState>;
  resetSignal: number;
  onSyncHud: (payload: CanopySyncPayload) => void;
  onDepositAtNest: () => { babyGraduatedName: string | null; newBabyName: string | null };
  onOpenSchool: () => void;
  onAnnouncement: (msg: string) => void;
}

export const CanopyCanvas: React.FC<CanopyCanvasProps> = ({
  mode,
  schoolOpen,
  familyRef,
  climateRef,
  touchInputRef,
  resetSignal,
  onSyncHud,
  onDepositAtNest,
  onOpenSchool,
  onAnnouncement,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<CanopyWorld>(createCanopyWorld());

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const schoolOpenRef = useRef(schoolOpen);
  schoolOpenRef.current = schoolOpen;

  const callbacksRef = useRef({
    onSyncHud,
    onDepositAtNest,
    onOpenSchool,
    onAnnouncement,
  });
  callbacksRef.current = {
    onSyncHud,
    onDepositAtNest,
    onOpenSchool,
    onAnnouncement,
  };

  useEffect(() => {
    worldRef.current = createCanopyWorld();
  }, [resetSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = mountRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const keysHeld = new Set<string>();
    const justPressed = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      if (modeRef.current !== 'playing' || schoolOpenRef.current) return;
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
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

    const clearInputs = () => {
      keysHeld.clear();
      justPressed.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let cam: { x: number; y: number } | null = null;
    // le koala sourit quand il cueille ; la famille saute de joie quand on la nourrit
    let basketWas = familyRef.current.basket;
    let pickedAt = -9;
    let fedAt = -9;

    let lastTime = performance.now();
    let syncTimer = 0;
    let rafId = 0;
    let yieldTimeoutId = 0;
    let needsStaticDraw = true;
    let loopRunning = false;

    const renderScene = (now: number) => {
      const frameStart = performance.now();
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      const world = worldRef.current;
      const family = familyRef.current;
      const climate = climateRef.current;
      const isActivePlay = modeRef.current === 'playing' && !schoolOpenRef.current;

      if (isActivePlay) {
        const bonuses = computeFamilyBonuses(
          family.children,
          family.sanctuaryCount,
        );

        const climateStep = stepClimate(
          climate,
          dt,
          bonuses.dangerMitigation,
        );
        climateRef.current = climateStep.climate;

        if (climateStep.seasonChanged) {
          callbacksRef.current.onAnnouncement(SEASON_CONFIGS[climateStep.climate.season].news);
        } else if (climateStep.weatherChanged) {
          callbacksRef.current.onAnnouncement(WEATHER_CONFIGS[climateStep.climate.weather].news);
        }

        const famStep = stepFamilyTick(family, climateStep.climate, dt);
        familyRef.current = famStep.family;

        if (famStep.graduatedChildren.length > 0) {
          koalaAudio.playSchoolSuccess(true);
          callbacksRef.current.onAnnouncement(
            `${famStep.graduatedChildren[0]} a son diplôme !`,
          );
        } else if (famStep.leveledUpChildren.length > 0) {
          koalaAudio.playSchoolSuccess(false);
          callbacksRef.current.onAnnouncement(
            `${famStep.leveledUpChildren[0]} fait des progrès à l’école !`,
          );
        }

        // Autonomous child foraging bonus at school mastery
        if (bonuses.passiveLeavesPerTick > 0) {
          world.passiveHarvestTimer += dt;
          if (world.passiveHarvestTimer >= 12) {
            world.passiveHarvestTimer = 0;
            familyRef.current = {
              ...familyRef.current,
              nestStock: Math.min(
                30,
                familyRef.current.nestStock + bonuses.passiveLeavesPerTick,
              ),
            };
            spawnFloatingText(
              world,
              world.zones.school.x,
              world.zones.school.y - 52,
              `+${bonuses.passiveLeavesPerTick} des élèves`,
              '#a7f3d0',
            );
          }
        }

        const touch = touchInputRef?.current;
        const inputSnapshot = {
          left: keysHeld.has('ArrowLeft') || keysHeld.has('KeyA') || Boolean(touch?.left),
          right: keysHeld.has('ArrowRight') || keysHeld.has('KeyD') || Boolean(touch?.right),
          up: keysHeld.has('ArrowUp') || keysHeld.has('KeyW') || Boolean(touch?.up),
          down: keysHeld.has('ArrowDown') || keysHeld.has('KeyS') || Boolean(touch?.down),
          jumpPressed:
            justPressed.has('Space') ||
            justPressed.has('KeyW') ||
            justPressed.has('ArrowUp') ||
            Boolean(touch?.jumpJustPressed),
          jumpHeld:
            keysHeld.has('Space') ||
            keysHeld.has('KeyW') ||
            keysHeld.has('ArrowUp') ||
            Boolean(touch?.jumpHeld),
          actionPressed:
            justPressed.has('KeyE') ||
            justPressed.has('Enter') ||
            Boolean(touch?.actionJustPressed),
        };
        justPressed.clear();
        if (touch) {
          touch.jumpJustPressed = false;
          touch.actionJustPressed = false;
        }

        stepCanopyWorld(
          world,
          inputSnapshot,
          climateRef.current,
          familyRef.current,
          bonuses,
          dt,
          {
            onJump: () => koalaAudio.playJump(),
            onLand: () => koalaAudio.playLand(),
            onHarvest: (amount, isTender, isBlossom) => {
              koalaAudio.playHarvest(isTender || isBlossom);
              const cur = familyRef.current;
              familyRef.current = {
                ...cur,
                basket: Math.min(cur.maxBasket, cur.basket + amount),
                score: cur.score + amount * (isTender ? 15 : 10),
              };
            },
            onDepositPrompt: () => {
              koalaAudio.playFeedFamily();
              const res = callbacksRef.current.onDepositAtNest();
              if (res.babyGraduatedName) {
                callbacksRef.current.onAnnouncement(
                  `${res.babyGraduatedName} entre à l’école !`,
                );
              }
            },
            onSchoolPrompt: () => {
              callbacksRef.current.onOpenSchool();
            },
            onMagpieWarning: () => {
              koalaAudio.playWarning();
            },
            onMagpieHit: (lostLeaves) => {
              koalaAudio.playHit();
              if (lostLeaves > 0) {
                const cur = familyRef.current;
                familyRef.current = {
                  ...cur,
                  basket: Math.max(0, cur.basket - lostLeaves),
                };
              }
            },
            onGustWarning: () => {
              koalaAudio.playWarning();
            },
          },
        );

        syncTimer += dt;
        if (syncTimer >= 0.16) {
          syncTimer = 0;
          callbacksRef.current.onSyncHud({
            family: familyRef.current,
            climate: climateRef.current,
            nearestZone: getPlayerNearestZone(world),
          });
        }
        needsStaticDraw = true;
      }

      if (isActivePlay || needsStaticDraw) {
        needsStaticDraw = false;
        const cw = canvas.width;
        const ch = canvas.height;
        ctx.clearRect(0, 0, cw, ch);

        const p = world.player;
        const time = now / 1000;
        const cssH = container.clientHeight;
        const scale =
          cw < ch
            ? Math.max(cw / 560, Math.min(ch / 840, cw / 400))
            : Math.max(cw / WORLD_WIDTH, ch / (cssH <= 500 ? 470 : WORLD_HEIGHT));
        const seen: Seen = { x: 0, y: 0, w: cw / scale, h: ch / scale };
        const aim = {
          x: clamp(p.x - seen.w / 2, 0, Math.max(0, WORLD_WIDTH - seen.w)),
          y: Math.max(-ROOM, Math.min(WORLD_HEIGHT + ROOM - seen.h, p.y - seen.h * 0.56)),
        };
        const ease = cam ? 1 - Math.exp(-dt * 7) : 1;
        cam = {
          x: (cam?.x ?? 0) + (aim.x - (cam?.x ?? 0)) * ease,
          y: (cam?.y ?? 0) + (aim.y - (cam?.y ?? 0)) * ease,
        };
        const shake = world.cameraTrauma * world.cameraTrauma * 14;
        // calée sur les pixels : décor et personnages glissent d'un bloc
        seen.x = Math.round((cam.x + (Math.random() - 0.5) * shake) * scale) / scale;
        seen.y = Math.round((cam.y + (Math.random() - 0.5) * shake) * scale) / scale;

        const family = familyRef.current;
        const climate = climateRef.current;
        if (family.basket > basketWas) pickedAt = time;
        if (family.basket < basketWas && getPlayerNearestZone(world) === 'nest') fedAt = time;
        basketWas = family.basket;

        ctx.save();
        ctx.scale(scale, scale);
        ctx.translate(-seen.x, -seen.y);
        drawSky(ctx, climate, seen, time);
        drawForest(ctx, climate.season, world);
        drawLight(ctx, climate, seen, time);
        drawZones(ctx, family, world, seen, nightOf(climate.dayTime), time, fedAt);
        for (const leaf of world.leaves) drawLeaf(ctx, leaf, seen, time);
        const speed = Math.min(1, Math.abs(p.vx) / 170);
        // touché : il clignote un court instant
        ctx.globalAlpha = p.invulnTimer > 0 && Math.floor(time * 12) % 2 ? 0.55 : 1;
        drawKoala(ctx, p.x, p.y, {
          who: family.activeParent,
          size: 1.12,
          facing: p.facing,
          time,
          step: p.walkCycle,
          gait: p.onGround ? speed : 0,
          air: p.onGround || p.climbing ? 0 : clamp(-p.vy / 420, -1, 1) || 0.01,
          climbing: p.climbing,
          squash: [p.scaleX, p.scaleY],
          mood: p.invulnTimer > 0.6 ? 'ouch' : time - pickedAt < 0.7 || time - fedAt < 1.2 ? 'joy' : 'open',
          basket: family.basket,
          rider: family.activeParent === 'maman' && family.children.some((c) => c.stage === 'baby'),
        });
        ctx.globalAlpha = 1;
        drawMagpie(ctx, world, seen, time);
        drawGust(ctx, climate, seen, time);
        drawFloating(ctx, world);
        ctx.restore();
      }

      if (isActivePlay) {
        const frameElapsed = performance.now() - frameStart;
        // image trop longue pour tenir 60 par seconde : on laisse souffler la page un instant
        if (frameElapsed > 14) {
          yieldTimeoutId = window.setTimeout(() => {
            if (loopRunning) {
              rafId = requestAnimationFrame(renderScene);
            }
          }, 4);
        } else {
          rafId = requestAnimationFrame(renderScene);
        }
      } else {
        loopRunning = false;
      }
    };

    const startOrDrawOnce = () => {
      needsStaticDraw = true;
      lastTime = performance.now();
      if (!loopRunning) {
        loopRunning = true;
        rafId = requestAnimationFrame(renderScene);
      }
    };

    const onStatePoke = () => startOrDrawOnce();
    window.addEventListener('koala-canvas-sync', onStatePoke);
    startOrDrawOnce();

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(yieldTimeoutId);
      loopRunning = false;
      ro.disconnect();
      window.removeEventListener('koala-canvas-sync', onStatePoke);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
    };
  }, [familyRef, climateRef]);

  useEffect(() => {
    window.dispatchEvent(new Event('koala-canvas-sync'));
  }, [mode, schoolOpen, resetSignal]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 w-full h-full overflow-hidden"
      data-testid="canopy-stage"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
