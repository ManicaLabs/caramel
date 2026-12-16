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
  drawKoalaCharacter,
  FLOOR_Y,
  getPlayerNearestZone,
  spawnFloatingText,
  stepCanopyWorld,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type CanopyWorld,
} from './world';

// écran tactile : on ne parle pas des touches du clavier
const COARSE_POINTER =
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches);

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
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const staticLayer = document.createElement('canvas');
    staticLayer.width = WORLD_WIDTH;
    staticLayer.height = WORLD_HEIGHT;
    const staticCtx = staticLayer.getContext('2d');
    let lastStaticKey = '';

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
          const sCfg = SEASON_CONFIGS[climateStep.climate.season];
          callbacksRef.current.onAnnouncement(
            `Nouvelle saison : ${sCfg.label} (${sCfg.subtitle})`,
          );
        } else if (climateStep.weatherChanged) {
          const wCfg = WEATHER_CONFIGS[climateStep.climate.weather];
          callbacksRef.current.onAnnouncement(
            `Météo : ${wCfg.label} · ${wCfg.impactLabel}`,
          );
        }

        const famStep = stepFamilyTick(family, climateStep.climate, dt);
        familyRef.current = famStep.family;

        if (famStep.graduatedChildren.length > 0) {
          koalaAudio.playSchoolSuccess(true);
          callbacksRef.current.onAnnouncement(
            `${famStep.graduatedChildren[0]} est diplômé de l’École Koala !`,
          );
        } else if (famStep.leveledUpChildren.length > 0) {
          koalaAudio.playSchoolSuccess(false);
          callbacksRef.current.onAnnouncement(
            `${famStep.leveledUpChildren[0]} a progressé à l’école !`,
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
              `+${bonuses.passiveLeavesPerTick} Récolte élèves`,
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
                  `${res.babyGraduatedName} entre à l’École des Koalas !`,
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

        const timeBucket = Math.floor(climateRef.current.dayTime * 32);
        const staticKey = `${climateRef.current.season}-${climateRef.current.weather}-${timeBucket}`;
        if (staticCtx && staticKey !== lastStaticKey) {
          lastStaticKey = staticKey;
          staticCtx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
          drawWorldBackdrop(staticCtx, climateRef.current, world);
          drawStaticTrees(staticCtx, climateRef.current, world);
        }

        const isPortrait = cw < ch;
        const scale = isPortrait
          ? Math.max(cw / 560, ch / 1120)
          : Math.max(cw / WORLD_WIDTH, ch / WORLD_HEIGHT);
        const visibleWorldW = cw / scale;
        const rawOffsetX =
          visibleWorldW < WORLD_WIDTH
            ? cw * 0.5 - world.player.x * scale
            : (cw - WORLD_WIDTH * scale) * 0.5;
        const minOffsetX = cw - WORLD_WIDTH * scale;
        const offsetX =
          visibleWorldW < WORLD_WIDTH
            ? Math.max(minOffsetX, Math.min(0, rawOffsetX))
            : rawOffsetX;

        const worldScaledH = WORLD_HEIGHT * scale;
        const offsetY = isPortrait
          ? Math.max(
              (ch - worldScaledH) * 0.5,
              Math.min(ch * 0.17, ch - worldScaledH - ch * 0.08),
            )
          : (ch - worldScaledH) * 0.5;

        if (isPortrait) {
          const sCfg = SEASON_CONFIGS[climateRef.current.season];
          const nightMix =
            Math.max(
              0,
              Math.sin((climateRef.current.dayTime - 0.68) * Math.PI * 2),
            ) * 0.55;
          ctx.fillStyle = sCfg.skyTop;
          ctx.fillRect(0, 0, cw, ch * 0.65);
          if (nightMix > 0.05) {
            ctx.fillStyle = `rgba(18, 28, 42, ${nightMix.toFixed(2)})`;
            ctx.fillRect(0, 0, cw, ch * 0.65);
          }
          ctx.fillStyle = '#334d3a';
          ctx.fillRect(0, Math.max(0, offsetY + FLOOR_Y * scale), cw, ch);
        }

        const shakePower = world.cameraTrauma * world.cameraTrauma * 14;
        const shakeX = (Math.random() - 0.5) * shakePower;
        const shakeY = (Math.random() - 0.5) * shakePower;

        ctx.save();
        ctx.translate(offsetX + shakeX, offsetY + shakeY);
        ctx.scale(scale, scale);

        if (staticLayer) {
          ctx.drawImage(staticLayer, 0, 0);
        }
        drawGustOverlay(ctx, climateRef.current);
        drawDynamicZones(ctx, familyRef.current, world);
        drawLeaves(ctx, world);
        drawKoalasAndHazards(ctx, world, familyRef.current);
        drawParticlesAndText(ctx, world);

        ctx.restore();
      }

      if (isActivePlay) {
        const frameElapsed = performance.now() - frameStart;
        if (frameElapsed > 8) {
          yieldTimeoutId = window.setTimeout(() => {
            if (loopRunning) {
              rafId = requestAnimationFrame(renderScene);
            }
          }, 16);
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

function drawWorldBackdrop(
  ctx: CanvasRenderingContext2D,
  climate: ClimateState,
  world: CanopyWorld,
): void {
  const seasonCfg = SEASON_CONFIGS[climate.season];
  const nightMix = Math.max(0, Math.sin((climate.dayTime - 0.68) * Math.PI * 2)) * 0.55;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
  skyGrad.addColorStop(0, seasonCfg.skyTop);
  skyGrad.addColorStop(1, seasonCfg.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  if (nightMix > 0.05) {
    ctx.fillStyle = `rgba(18, 28, 42, ${nightMix.toFixed(2)})`;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  // Sun / Moon arc
  const sunX = 180 + climate.dayTime * 1080;
  const sunY = 175 - Math.sin(climate.dayTime * Math.PI) * 105;
  ctx.fillStyle =
    climate.weather === 'heatwave'
      ? 'rgba(249, 115, 22, 0.35)'
      : 'rgba(254, 240, 138, 0.32)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 32, 0, Math.PI * 2);
  ctx.fill();

  // Distant eucalyptus mist hills
  ctx.fillStyle = 'rgba(54, 79, 64, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, WORLD_HEIGHT);
  ctx.lineTo(0, 560);
  ctx.quadraticCurveTo(320, 470, 690, 545);
  ctx.quadraticCurveTo(1060, 610, WORLD_WIDTH, 510);
  ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(40, 62, 48, 0.36)';
  ctx.beginPath();
  ctx.moveTo(0, WORLD_HEIGHT);
  ctx.lineTo(0, 635);
  ctx.quadraticCurveTo(440, 565, 860, 630);
  ctx.quadraticCurveTo(1180, 680, WORLD_WIDTH, 600);
  ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Mossy floor
  ctx.fillStyle = '#334d3a';
  ctx.fillRect(0, FLOOR_Y, WORLD_WIDTH, WORLD_HEIGHT - FLOOR_Y);
  ctx.fillStyle = '#47694e';
  ctx.fillRect(0, FLOOR_Y, WORLD_WIDTH, 10);
  void world;
}

function drawGustOverlay(
  ctx: CanvasRenderingContext2D,
  climate: ClimateState,
): void {
  if (climate.gustWarningTimer <= 0 && climate.gustActiveTimer <= 0) return;
  ctx.save();
  ctx.strokeStyle =
    climate.gustActiveTimer > 0
      ? 'rgba(241, 245, 249, 0.45)'
      : 'rgba(253, 224, 71, 0.38)';
  ctx.lineWidth = climate.gustActiveTimer > 0 ? 3 : 2;
  ctx.setLineDash([18, 14]);
  const dir = climate.gustDirection;
  const shift = (performance.now() * 0.25 * dir) % 240;
  for (let i = 0; i < 6; i++) {
    const y = 150 + i * 105;
    ctx.beginPath();
    ctx.moveTo(120 + shift, y);
    ctx.lineTo(360 + shift, y + 10);
    ctx.moveTo(760 + shift, y + 25);
    ctx.lineTo(1020 + shift, y + 32);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStaticTrees(
  ctx: CanvasRenderingContext2D,
  climate: ClimateState,
  world: CanopyWorld,
): void {
  const seasonCfg = SEASON_CONFIGS[climate.season];

  // Background distant trunks for depth
  ctx.fillStyle = 'rgba(72, 84, 74, 0.28)';
  for (const bx of [85, 360, 725, 1110, 1375]) {
    ctx.beginPath();
    ctx.moveTo(bx - 16, FLOOR_Y + 4);
    ctx.quadraticCurveTo(bx - 10, 440, bx - 7, 130);
    ctx.lineTo(bx + 7, 130);
    ctx.quadraticCurveTo(bx + 10, 440, bx + 16, FLOOR_Y + 4);
    ctx.closePath();
    ctx.fill();
  }

  // Main Eucalyptus Trunks with organic taper & root flares
  for (const trunk of world.trunks) {
    const halfW = trunk.width * 0.5;
    ctx.fillStyle = seasonCfg.trunkTint;
    ctx.strokeStyle = '#1d2821';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(trunk.x - halfW * 1.45, trunk.bottomY + 4);
    ctx.quadraticCurveTo(trunk.x - halfW * 0.92, trunk.bottomY - 90, trunk.x - halfW * 0.85, (trunk.topY + trunk.bottomY) * 0.5);
    ctx.quadraticCurveTo(trunk.x - halfW * 0.72, trunk.topY + 40, trunk.x - halfW * 0.52, trunk.topY);
    ctx.lineTo(trunk.x + halfW * 0.52, trunk.topY);
    ctx.quadraticCurveTo(trunk.x + halfW * 0.72, trunk.topY + 40, trunk.x + halfW * 0.85, (trunk.topY + trunk.bottomY) * 0.5);
    ctx.quadraticCurveTo(trunk.x + halfW * 0.92, trunk.bottomY - 90, trunk.x + halfW * 1.45, trunk.bottomY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit peeling eucalyptus bark strips
    ctx.strokeStyle = 'rgba(245, 236, 214, 0.28)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let y = trunk.topY + 26; y < trunk.bottomY - 34; y += 50) {
      ctx.beginPath();
      ctx.moveTo(trunk.x - 7, y);
      ctx.quadraticCurveTo(trunk.x - 10, y + 14, trunk.x - 4, y + 28);
      ctx.moveTo(trunk.x + 7, y + 12);
      ctx.quadraticCurveTo(trunk.x + 11, y + 26, trunk.x + 5, y + 40);
      ctx.stroke();
    }
  }

  // Organic multi-layered foliage clouds behind branches
  for (const br of world.branches) {
    if (br.hasFoliage) {
      const span = br.x2 - br.x1;
      const clusterCount = Math.max(3, Math.floor(span / 80));
      for (let i = 0; i <= clusterCount; i++) {
        const cx = br.x1 + (span * i) / clusterCount;
        const jitterY = ((i % 2 === 0 ? -1 : 1) * 7);

        // Deep canopy shadow cloud
        ctx.fillStyle = 'rgba(35, 58, 43, 0.42)';
        ctx.beginPath();
        ctx.ellipse(cx - 12, br.y - 12 + jitterY, 44, 25, -0.1, 0, Math.PI * 2);
        ctx.ellipse(cx + 18, br.y - 14 - jitterY, 40, 23, 0.12, 0, Math.PI * 2);
        ctx.fill();

        // Seasonal mid foliage
        ctx.fillStyle = seasonCfg.foliageTint;
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.ellipse(cx, br.y - 18 + jitterY * 0.5, 46, 26, 0, 0, Math.PI * 2);
        ctx.fill();

        // Sunlit upper highlight tuft
        ctx.fillStyle = climate.season === 'autumn' ? '#c8a951' : '#8bbf7e';
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.ellipse(cx - 6, br.y - 25 + jitterY * 0.4, 28, 14, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Hanging eucalyptus sprigs under branch
      ctx.strokeStyle = 'rgba(42, 68, 48, 0.7)';
      ctx.lineWidth = 1.6;
      for (let sx = br.x1 + 38; sx < br.x2 - 28; sx += 110) {
        ctx.beginPath();
        ctx.moveTo(sx, br.y + br.thickness * 0.5);
        ctx.quadraticCurveTo(sx + 4, br.y + 24, sx - 2, br.y + 36);
        ctx.stroke();
        ctx.fillStyle = seasonCfg.foliageTint;
        ctx.beginPath();
        ctx.ellipse(sx - 4, br.y + 26, 7, 3.5, -0.6, 0, Math.PI * 2);
        ctx.ellipse(sx + 3, br.y + 34, 6, 3, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tapered organic branch limb
    const h = br.thickness;
    ctx.fillStyle = '#736555';
    ctx.strokeStyle = '#1c261f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(br.x1, br.y - h * 0.25);
    ctx.quadraticCurveTo((br.x1 + br.x2) * 0.5, br.y - h * 0.52, br.x2, br.y - h * 0.28);
    ctx.arc(br.x2, br.y + h * 0.05, h * 0.34, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.quadraticCurveTo((br.x1 + br.x2) * 0.5, br.y + h * 0.58, br.x1, br.y + h * 0.42);
    ctx.arc(br.x1, br.y + h * 0.08, h * 0.34, Math.PI * 0.5, Math.PI * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle sunlit top edge on branch
    ctx.strokeStyle = 'rgba(235, 224, 198, 0.26)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(br.x1 + 10, br.y - h * 0.25);
    ctx.quadraticCurveTo((br.x1 + br.x2) * 0.5, br.y - h * 0.42, br.x2 - 10, br.y - h * 0.22);
    ctx.stroke();
  }
}

function drawDynamicZones(
  ctx: CanvasRenderingContext2D,
  family: FamilyState,
  world: CanopyWorld,
): void {
  // Family Nest at zones.nest
  const nest = world.zones.nest;
  ctx.save();
  ctx.translate(nest.x, nest.y);
  // Warm mossy woven nest
  ctx.fillStyle = '#6d4c2f';
  ctx.strokeStyle = '#1b2d22';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -6, 56, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#789b55';
  ctx.beginPath();
  ctx.ellipse(0, -10, 48, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Partner koala waiting at the nest
  const waitingPartner = family.activeParent === 'maman' ? 'papa' : 'maman';
  drawKoalaCharacter(
    ctx,
    -24,
    -8,
    1,
    0.85,
    0.85,
    waitingPartner,
    0,
    false,
    false,
    0,
    false,
  );

  // Baby koala sitting in the nest
  const baby = family.children.find((c) => c.stage === 'baby');
  if (baby) {
    ctx.fillStyle = '#c4ccd0';
    ctx.strokeStyle = '#1b2d22';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(16, -22, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -29, 4.5, 0, Math.PI * 2);
    ctx.arc(22, -29, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#252a2e';
    ctx.beginPath();
    ctx.ellipse(16, -21, 2.1, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Diegetic wooden sign "Nid"
  ctx.fillStyle = 'rgba(26, 39, 30, 0.82)';
  ctx.beginPath();
  ctx.roundRect(-42, 14, 84, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#f6f3ea';
  ctx.font = '600 12px Andika, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Nid Familial', 0, 29);
  ctx.restore();

  // Koala School Treehouse Branch at zones.school
  const school = world.zones.school;
  ctx.save();
  ctx.translate(school.x, school.y);
  // Wooden roof & slate board
  ctx.fillStyle = '#8b5e3c';
  ctx.strokeStyle = '#1b2d22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-58, -56);
  ctx.lineTo(0, -86);
  ctx.lineTo(58, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Slate chalkboard
  ctx.fillStyle = '#233b2e';
  ctx.beginPath();
  ctx.roundRect(-34, -54, 68, 36, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d9f99d';
  ctx.font = '600 11px Andika, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ÉCOLE', 0, -33);

  // Student koalas sitting near the school
  const students = family.children.filter((c) => c.stage !== 'baby');
  students.slice(0, 3).forEach((stu, idx) => {
    const sx = -26 + idx * 24;
    ctx.fillStyle = stu.stage === 'graduate' ? '#95b89e' : '#9aa4ab';
    ctx.strokeStyle = '#1b2d22';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(sx, -11, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx - 6, -18, 4, 0, Math.PI * 2);
    ctx.arc(sx + 6, -18, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#252a2e';
    ctx.beginPath();
    ctx.ellipse(sx, -10, 1.8, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = 'rgba(26, 39, 30, 0.85)';
  ctx.beginPath();
  ctx.roundRect(-56, 14, 112, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.font = '600 12px Andika, sans-serif';
  ctx.fillText(COARSE_POINTER ? 'École Koala' : 'École Koala [E]', 0, 29);
  ctx.restore();
}

function drawLeaves(ctx: CanvasRenderingContext2D, world: CanopyWorld): void {
  for (const leaf of world.leaves) {
    if (!leaf.available) continue;
    const bob = Math.sin(leaf.bobPhase) * 4;
    ctx.save();
    ctx.translate(leaf.x, leaf.y + bob);

    if (leaf.kind === 'tender') {
      ctx.fillStyle = 'rgba(190, 242, 100, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
    } else if (leaf.kind === 'blossom') {
      ctx.fillStyle = 'rgba(253, 230, 138, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
    }

    if (leaf.kind === 'blossom') {
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#1b2d22';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 6, Math.sin(a) * 6, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.rotate(-0.4);
      ctx.fillStyle = leaf.kind === 'tender' ? '#a3e635' : '#65a373';
      ctx.strokeStyle = '#1b2d22';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(6, 7, 10, 5, 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawKoalasAndHazards(
  ctx: CanvasRenderingContext2D,
  world: CanopyWorld,
  family: FamilyState,
): void {
  const p = world.player;
  const hasBabyOnBack =
    family.activeParent === 'maman' &&
    family.children.some((c) => c.stage === 'baby');

  drawKoalaCharacter(
    ctx,
    p.x,
    p.y,
    p.facing,
    p.scaleX,
    p.scaleY,
    family.activeParent,
    p.walkCycle,
    p.climbing,
    hasBabyOnBack,
    family.basket,
    p.hitFlashTimer > 0,
  );

  // Magpie warning & active swoop
  const m = world.magpie;
  if (m.warningTimer > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(0, m.targetY - 22);
    ctx.lineTo(WORLD_WIDTH, m.targetY - 22);
    ctx.stroke();

    ctx.fillStyle = '#fee2e2';
    ctx.font = '700 13px Andika, sans-serif';
    ctx.textAlign = m.direction === 1 ? 'left' : 'right';
    ctx.fillText(
      'Pie curieuse !',
      m.direction === 1 ? 26 : WORLD_WIDTH - 26,
      m.targetY - 34,
    );
    ctx.restore();
  } else if (m.active) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.scale(m.direction, 1);
    ctx.fillStyle = '#1f2937';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // White wing patch
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(-2, -6, 10, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Beak
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(15, -2);
    ctx.lineTo(24, 1);
    ctx.lineTo(15, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawParticlesAndText(ctx: CanvasRenderingContext2D, world: CanopyWorld): void {
  for (const pt of world.particles) {
    if (!pt.active) continue;
    const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = pt.color;
    if (pt.kind === 'rain') {
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x - 3, pt.y + pt.size * 1.8);
      ctx.stroke();
    } else if (pt.kind === 'wind') {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 28, pt.y + 3);
      ctx.stroke();
    } else if (pt.kind === 'heart') {
      ctx.beginPath();
      ctx.arc(pt.x - 2, pt.y, pt.size * 0.45, 0, Math.PI * 2);
      ctx.arc(pt.x + 2, pt.y, pt.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, pt.size, pt.size * 0.6, pt.life * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const ft of world.floatingTexts) {
    if (!ft.active) continue;
    const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 15px Andika, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(18, 28, 22, 0.9)';
    ctx.lineWidth = 4;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}
