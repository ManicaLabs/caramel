import {
  SEASON_CONFIGS,
  WEATHER_CONFIGS,
  type ClimateState,
  type FamilyBonuses,
  type FamilyState,
  type ParentRole,
} from './simulation';

export const WORLD_WIDTH = 1440;
export const WORLD_HEIGHT = 820;
export const FLOOR_Y = 752;

export interface Trunk {
  x: number;
  width: number;
  topY: number;
  bottomY: number;
}

export interface Branch {
  id: string;
  x1: number;
  x2: number;
  y: number;
  thickness: number;
  tier: number;
  hasFoliage: boolean;
}

export interface LeafNode {
  id: number;
  x: number;
  y: number;
  branchId: string;
  kind: 'normal' | 'tender' | 'blossom';
  available: boolean;
  respawnTimer: number;
  bobPhase: number;
}

export interface MagpieHazard {
  active: boolean;
  warningTimer: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  direction: -1 | 1;
  cooldown: number;
  hasHitThisPass: boolean;
}

export interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'leaf' | 'pollen' | 'rain' | 'wind' | 'heart' | 'sparkle';
}

export interface PlayerKoala {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: -1 | 1;
  onGround: boolean;
  climbing: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  scaleX: number;
  scaleY: number;
  walkCycle: number;
  hitFlashTimer: number;
  invulnTimer: number;
}

export interface WorldZones {
  nest: { x: number; y: number; radius: number };
  school: { x: number; y: number; radius: number };
}

export interface CanopyWorld {
  trunks: Trunk[];
  branches: Branch[];
  leaves: LeafNode[];
  zones: WorldZones;
  player: PlayerKoala;
  magpie: MagpieHazard;
  particles: Particle[];
  particleCursor: number;
  floatingTexts: FloatingText[];
  floatCursor: number;
  hitstopTimer: number;
  cameraTrauma: number;
  passiveHarvestTimer: number;
  ambientTimer: number;
}

export function createCanopyWorld(): CanopyWorld {
  const trunks: Trunk[] = [
    { x: 205, width: 42, topY: 165, bottomY: FLOOR_Y },
    { x: 515, width: 52, topY: 130, bottomY: FLOOR_Y },
    { x: 925, width: 48, topY: 145, bottomY: FLOOR_Y },
    { x: 1235, width: 40, topY: 185, bottomY: FLOOR_Y },
  ];

  const branches: Branch[] = [
    // Tier 1 (low)
    { id: 'b1', x1: 95, x2: 370, y: 635, thickness: 18, tier: 1, hasFoliage: true },
    { id: 'b2', x1: 420, x2: 750, y: 615, thickness: 20, tier: 1, hasFoliage: true },
    { id: 'b3', x1: 830, x2: 1340, y: 630, thickness: 18, tier: 1, hasFoliage: true },

    // Tier 2 (mid — Nest is at x=515, y=475)
    { id: 'b4', x1: 120, x2: 640, y: 475, thickness: 22, tier: 2, hasFoliage: true },
    { id: 'b5', x1: 685, x2: 1020, y: 455, thickness: 18, tier: 2, hasFoliage: true },
    { id: 'b6', x1: 1060, x2: 1355, y: 485, thickness: 17, tier: 2, hasFoliage: true },

    // Tier 3 (upper — School is at x=1065, y=315)
    { id: 'b7', x1: 155, x2: 465, y: 315, thickness: 16, tier: 3, hasFoliage: true },
    { id: 'b8', x1: 490, x2: 835, y: 295, thickness: 18, tier: 3, hasFoliage: true },
    { id: 'b9', x1: 880, x2: 1280, y: 315, thickness: 19, tier: 3, hasFoliage: true },

    // Tier 4 (treetop sun-crown)
    { id: 'b10', x1: 270, x2: 640, y: 180, thickness: 14, tier: 4, hasFoliage: true },
    { id: 'b11', x1: 790, x2: 1120, y: 185, thickness: 14, tier: 4, hasFoliage: true },
  ];

  const leafSpots: Array<{ branchId: string; x: number; y: number; kind: 'normal' | 'tender' | 'blossom' }> = [
    { branchId: 'b1', x: 135, y: 600, kind: 'normal' },
    { branchId: 'b1', x: 315, y: 598, kind: 'tender' },
    { branchId: 'b2', x: 640, y: 580, kind: 'normal' },
    { branchId: 'b3', x: 990, y: 594, kind: 'normal' },
    { branchId: 'b3', x: 1190, y: 594, kind: 'tender' },
    { branchId: 'b4', x: 165, y: 438, kind: 'normal' },
    { branchId: 'b4', x: 295, y: 438, kind: 'blossom' },
    { branchId: 'b5', x: 750, y: 418, kind: 'normal' },
    { branchId: 'b5', x: 885, y: 418, kind: 'tender' },
    { branchId: 'b6', x: 1150, y: 448, kind: 'normal' },
    { branchId: 'b6', x: 1300, y: 448, kind: 'tender' },
    { branchId: 'b7', x: 215, y: 278, kind: 'tender' },
    { branchId: 'b7', x: 390, y: 278, kind: 'normal' },
    { branchId: 'b8', x: 575, y: 258, kind: 'normal' },
    { branchId: 'b8', x: 745, y: 258, kind: 'blossom' },
    { branchId: 'b9', x: 935, y: 278, kind: 'normal' },
    { branchId: 'b10', x: 365, y: 145, kind: 'tender' },
    { branchId: 'b10', x: 555, y: 145, kind: 'blossom' },
    { branchId: 'b11', x: 870, y: 150, kind: 'tender' },
    { branchId: 'b11', x: 1055, y: 150, kind: 'normal' },
  ];

  const leaves: LeafNode[] = leafSpots.map((spot, idx) => ({
    id: idx + 1,
    x: spot.x,
    y: spot.y,
    branchId: spot.branchId,
    kind: spot.kind,
    available: true,
    respawnTimer: 0,
    bobPhase: idx * 0.7,
  }));

  const particles: Particle[] = Array.from({ length: 140 }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 4,
    life: 0,
    maxLife: 1,
    color: '#95c48a',
    kind: 'leaf',
  }));

  const floatingTexts: FloatingText[] = Array.from({ length: 24 }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -30,
    life: 0,
    maxLife: 1,
    text: '',
    color: '#ffffff',
  }));

  return {
    trunks,
    branches,
    leaves,
    zones: {
      nest: { x: 515, y: 475, radius: 74 },
      school: { x: 1110, y: 315, radius: 74 },
    },
    player: {
      x: 565,
      y: 475,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      climbing: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      scaleX: 1,
      scaleY: 1,
      walkCycle: 0,
      hitFlashTimer: 0,
      invulnTimer: 0,
    },
    magpie: {
      active: false,
      warningTimer: 0,
      x: -100,
      y: 300,
      vx: 0,
      vy: 0,
      targetY: 300,
      direction: 1,
      cooldown: 11,
      hasHitThisPass: false,
    },
    particles,
    particleCursor: 0,
    floatingTexts,
    floatCursor: 0,
    hitstopTimer: 0,
    cameraTrauma: 0,
    passiveHarvestTimer: 0,
    ambientTimer: 0,
  };
}

export function spawnParticle(
  world: CanopyWorld,
  x: number,
  y: number,
  vx: number,
  vy: number,
  size: number,
  maxLife: number,
  color: string,
  kind: Particle['kind'],
): void {
  const p = world.particles[world.particleCursor];
  world.particleCursor = (world.particleCursor + 1) % world.particles.length;
  p.active = true;
  p.x = x;
  p.y = y;
  p.vx = vx;
  p.vy = vy;
  p.size = size;
  p.life = maxLife;
  p.maxLife = maxLife;
  p.color = color;
  p.kind = kind;
}

export function spawnFloatingText(
  world: CanopyWorld,
  x: number,
  y: number,
  text: string,
  color: string,
): void {
  const ft = world.floatingTexts[world.floatCursor];
  world.floatCursor = (world.floatCursor + 1) % world.floatingTexts.length;
  ft.active = true;
  ft.x = x;
  ft.y = y;
  ft.vy = -42;
  ft.life = 1.15;
  ft.maxLife = 1.15;
  ft.text = text;
  ft.color = color;
}

export function getPlayerNearestZone(world: CanopyWorld): 'nest' | 'school' | null {
  const p = world.player;
  const distNest = Math.hypot(p.x - world.zones.nest.x, p.y - world.zones.nest.y);
  if (distNest <= world.zones.nest.radius) return 'nest';
  const distSchool = Math.hypot(p.x - world.zones.school.x, p.y - world.zones.school.y);
  if (distSchool <= world.zones.school.radius) return 'school';
  return null;
}

export interface InputSnapshot {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  actionPressed: boolean;
}

export interface StepWorldCallbacks {
  onJump: () => void;
  onLand: () => void;
  onHarvest: (amount: number, isTender: boolean, isBlossom: boolean) => void;
  onDepositPrompt: () => void;
  onSchoolPrompt: () => void;
  onMagpieWarning: () => void;
  onMagpieHit: (lostLeaves: number) => void;
  onGustWarning: () => void;
}

export function stepCanopyWorld(
  world: CanopyWorld,
  input: InputSnapshot,
  climate: ClimateState,
  family: FamilyState,
  bonuses: FamilyBonuses,
  dt: number,
  callbacks: StepWorldCallbacks,
): void {
  const seasonCfg = SEASON_CONFIGS[climate.season];
  const weatherCfg = WEATHER_CONFIGS[climate.weather];

  // Camera trauma & hit flash always tick in real dt
  world.cameraTrauma = Math.max(0, world.cameraTrauma - dt * 1.9);
  world.player.hitFlashTimer = Math.max(0, world.player.hitFlashTimer - dt);
  world.player.invulnTimer = Math.max(0, world.player.invulnTimer - dt);

  if (world.hitstopTimer > 0) {
    world.hitstopTimer = Math.max(0, world.hitstopTimer - dt);
    return;
  }

  const p = world.player;
  const speedScale = weatherCfg.speedMult * (1 + bonuses.speedBonus);
  const moveSpeed = 290 * speedScale;
  const climbSpeed = 240 * speedScale;
  const jumpVelocity = -595 * (1 + bonuses.jumpBonus);

  // Squash & stretch exponential damping back to 1
  const damp = 1 - Math.exp(-16 * dt);
  p.scaleX += (1 - p.scaleX) * damp;
  p.scaleY += (1 - p.scaleY) * damp;

  // Check trunk overlap for climbing
  const nearTrunk = world.trunks.find(
    (t) =>
      Math.abs(p.x - t.x) <= t.width * 0.72 &&
      p.y >= t.topY - 8 &&
      p.y <= t.bottomY + 4,
  );

  if (nearTrunk && (input.up || input.down)) {
    p.climbing = true;
    p.onGround = false;
    p.vy = 0;
  } else if (!nearTrunk) {
    p.climbing = false;
  }

  // Horizontal intent + gust push
  let dirX = 0;
  if (input.left) dirX -= 1;
  if (input.right) dirX += 1;
  if (dirX !== 0) p.facing = dirX < 0 ? -1 : 1;

  let gustPush = 0;
  if (climate.gustActiveTimer > 0) {
    gustPush =
      climate.gustDirection *
      weatherCfg.windPush *
      (1 - bonuses.dangerMitigation);
  }

  if (p.climbing && nearTrunk) {
    // Softly center onto trunk while climbing
    p.x += (nearTrunk.x - p.x) * Math.min(1, dt * 10) + dirX * moveSpeed * 0.45 * dt;
    let climbDir = 0;
    if (input.up) climbDir -= 1;
    if (input.down) climbDir += 1;
    p.vy = climbDir * climbSpeed;
    p.y = Math.max(nearTrunk.topY, Math.min(FLOOR_Y, p.y + p.vy * dt));
    p.walkCycle += Math.abs(p.vy) * dt * 0.04;

    if (input.jumpPressed) {
      p.climbing = false;
      p.vy = jumpVelocity * 0.92;
      p.vx = dirX * moveSpeed * 1.1;
      p.scaleX = 0.84;
      p.scaleY = 1.2;
      callbacks.onJump();
    } else if (dirX !== 0 && !input.up && !input.down) {
      // Assist stepping smoothly onto an intersecting branch while climbing past it
      const nearBranch = world.branches.find(
        (br) =>
          p.x >= br.x1 - 12 &&
          p.x <= br.x2 + 12 &&
          Math.abs(p.y - br.y) <= 18,
      );
      if (nearBranch) {
        p.y = nearBranch.y;
        p.vy = 0;
        p.onGround = true;
      }
    }
  } else {
    const targetVx = dirX * moveSpeed + gustPush;
    const accel = p.onGround ? 14 : 9;
    p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);

    // Coyote & Jump buffering
    if (p.onGround) {
      p.coyoteTimer = 0.1;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      p.jumpBufferTimer = 0.12;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0 && !input.down) {
      p.vy = jumpVelocity;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.scaleX = 0.84;
      p.scaleY = 1.2;
      callbacks.onJump();
      for (let i = 0; i < 4; i++) {
        spawnParticle(
          world,
          p.x + (Math.random() - 0.5) * 18,
          p.y,
          (Math.random() - 0.5) * 60,
          -20 - Math.random() * 40,
          3.5,
          0.45,
          '#c2d9b0',
          'pollen',
        );
      }
    }

    // Variable jump height on early release
    if (!input.jumpHeld && p.vy < -180) {
      p.vy *= 0.65;
    }

    // Drop through branch with Down + Jump or tapping Down when on a branch
    const dropThrough = input.down && input.jumpPressed && p.y < FLOOR_Y - 10;
    if (dropThrough) {
      p.y += 12;
      p.onGround = false;
    }

    const prevY = p.y;
    p.vy = Math.min(780, p.vy + 1320 * dt);
    p.x = Math.max(48, Math.min(WORLD_WIDTH - 48, p.x + p.vx * dt));
    p.y += p.vy * dt;

    p.walkCycle += Math.abs(p.vx) * dt * 0.032;

    // One-way branch collision from above
    let landed = false;
    if (p.vy >= 0 && !dropThrough) {
      for (const br of world.branches) {
        if (p.x >= br.x1 - 12 && p.x <= br.x2 + 12) {
          if (prevY <= br.y + 8 && p.y >= br.y) {
            if (!p.onGround && p.vy > 180) {
              p.scaleX = 1.22;
              p.scaleY = 0.78;
              callbacks.onLand();
            }
            p.y = br.y;
            p.vy = 0;
            p.onGround = true;
            landed = true;
            break;
          }
        }
      }
    }

    if (!landed && p.y >= FLOOR_Y) {
      if (!p.onGround && p.vy > 180) {
        p.scaleX = 1.22;
        p.scaleY = 0.78;
        callbacks.onLand();
      }
      p.y = FLOOR_Y;
      p.vy = 0;
      p.onGround = true;
      landed = true;
    }

    if (!landed) {
      p.onGround = false;
    }
  }

  // Leaf harvesting & climate-driven regeneration
  const regenRate = seasonCfg.leafSpawnMult * weatherCfg.leafRegenMult;
  for (const leaf of world.leaves) {
    leaf.bobPhase += dt * (climate.weather === 'storm' ? 4.8 : 2.1);

    if (!leaf.available) {
      leaf.respawnTimer -= dt * regenRate;
      if (leaf.respawnTimer <= 0) {
        leaf.available = true;
        const tenderRoll = Math.random();
        const tenderThresh = Math.min(0.68, seasonCfg.tenderChance + bonuses.tenderBonus);
        if (tenderRoll < 0.14) {
          leaf.kind = 'blossom';
        } else if (tenderRoll < 0.14 + tenderThresh) {
          leaf.kind = 'tender';
        } else {
          leaf.kind = 'normal';
        }
      }
      continue;
    }

    const dist = Math.hypot(p.x - leaf.x, p.y - 24 - leaf.y);
    if (dist < 42 && family.basket < family.maxBasket) {
      leaf.available = false;
      leaf.respawnTimer = 8.5 + Math.random() * 5.5;
      const yieldAmt = leaf.kind === 'tender' ? 3 : leaf.kind === 'blossom' ? 2 : 1;
      const clampedYield = Math.min(yieldAmt, family.maxBasket - family.basket);
      callbacks.onHarvest(
        clampedYield,
        leaf.kind === 'tender',
        leaf.kind === 'blossom',
      );
      const label =
        leaf.kind === 'tender'
          ? `+${clampedYield} Pousse tendre`
          : leaf.kind === 'blossom'
            ? `+${clampedYield} Fleur dorée`
            : `+${clampedYield} Feuille`;
      const color =
        leaf.kind === 'tender'
          ? '#d9f99d'
          : leaf.kind === 'blossom'
            ? '#fde68a'
            : '#bbf7d0';
      spawnFloatingText(world, leaf.x, leaf.y - 16, label, color);
      for (let i = 0; i < 6; i++) {
        spawnParticle(
          world,
          leaf.x,
          leaf.y,
          (Math.random() - 0.5) * 110,
          -40 - Math.random() * 70,
          5,
          0.65,
          color,
          'leaf',
        );
      }
    }
  }

  // Zone interaction (Nest deposit or Koala School)
  const zone = getPlayerNearestZone(world);
  if (zone === 'nest' && family.basket > 0) {
    // Auto-deliver smoothly at the nest or when pressing E
    callbacks.onDepositPrompt();
    for (let i = 0; i < 8; i++) {
      spawnParticle(
        world,
        world.zones.nest.x + (Math.random() - 0.5) * 44,
        world.zones.nest.y - 25,
        (Math.random() - 0.5) * 55,
        -35 - Math.random() * 55,
        6,
        0.9,
        '#fda4af',
        'heart',
      );
    }
    spawnFloatingText(
      world,
      world.zones.nest.x,
      world.zones.nest.y - 54,
      'Famille nourrie !',
      '#fecdd3',
    );
  } else if (zone === 'school' && input.actionPressed) {
    callbacks.onSchoolPrompt();
  }

  // Magpie hazard with clear windup telegraph
  const magpie = world.magpie;
  if (!magpie.active && magpie.warningTimer <= 0) {
    magpie.cooldown -= dt * (climate.season === 'spring' ? 0.75 : 1.15);
    if (magpie.cooldown <= 0) {
      const tiers = [180, 305, 465];
      magpie.targetY = tiers[Math.floor(Math.random() * tiers.length)];
      magpie.direction = Math.random() < 0.5 ? 1 : -1;
      magpie.x = magpie.direction === 1 ? -40 : WORLD_WIDTH + 40;
      magpie.y = magpie.targetY - 22;
      magpie.warningTimer = 0.85 + bonuses.dangerMitigation * 0.4;
      magpie.hasHitThisPass = false;
      callbacks.onMagpieWarning();
    }
  } else if (magpie.warningTimer > 0) {
    magpie.warningTimer -= dt;
    if (magpie.warningTimer <= 0) {
      magpie.active = true;
      magpie.vx = magpie.direction * (climate.season === 'autumn' ? 390 : 340);
    }
  } else if (magpie.active) {
    magpie.x += magpie.vx * dt;
    magpie.y = magpie.targetY - 24 + Math.sin(magpie.x * 0.025) * 18;

    const distToPlayer = Math.hypot(magpie.x - p.x, magpie.y - (p.y - 24));
    if (
      !magpie.hasHitThisPass &&
      p.invulnTimer <= 0 &&
      distToPlayer < 40 &&
      zone !== 'nest'
    ) {
      magpie.hasHitThisPass = true;
      p.hitFlashTimer = 0.08;
      p.invulnTimer = 1.2;
      p.vx = magpie.direction * 180;
      p.vy = -170;
      world.hitstopTimer = 0.045;
      world.cameraTrauma = 0.45;
      const loss = bonuses.dangerMitigation >= 0.4 ? 1 : 2;
      const actualLoss = Math.min(family.basket, loss);
      callbacks.onMagpieHit(actualLoss);
      if (actualLoss > 0) {
        spawnFloatingText(
          world,
          p.x,
          p.y - 48,
          `Pie curieuse ! -${actualLoss} feuille${actualLoss > 1 ? 's' : ''}`,
          '#fca5a5',
        );
      } else {
        spawnFloatingText(world, p.x, p.y - 48, 'Esquive agile !', '#fde68a');
      }
    }

    if (
      (magpie.direction === 1 && magpie.x > WORLD_WIDTH + 90) ||
      (magpie.direction === -1 && magpie.x < -90)
    ) {
      magpie.active = false;
      magpie.cooldown = 14 + Math.random() * 8;
    }
  }

  // Ambient weather particles
  world.ambientTimer -= dt;
  if (world.ambientTimer <= 0) {
    if (climate.weather === 'rain') {
      world.ambientTimer = 0.03;
      spawnParticle(
        world,
        Math.random() * WORLD_WIDTH,
        -10,
        -45,
        520,
        8,
        1.7,
        'rgba(186, 230, 253, 0.55)',
        'rain',
      );
    } else if (climate.weather === 'storm' || climate.gustActiveTimer > 0) {
      world.ambientTimer = 0.05;
      spawnParticle(
        world,
        climate.gustDirection === 1 ? -10 : WORLD_WIDTH + 10,
        80 + Math.random() * 620,
        climate.gustDirection * 480,
        45 + Math.random() * 40,
        6,
        2.5,
        'rgba(226, 232, 240, 0.55)',
        'wind',
      );
    } else {
      world.ambientTimer = 0.24;
      spawnParticle(
        world,
        Math.random() * WORLD_WIDTH,
        -10,
        (Math.random() - 0.5) * 28,
        32 + Math.random() * 25,
        4.5,
        7.5,
        climate.season === 'autumn' ? '#eab308' : '#d9f99d',
        'pollen',
      );
    }
  }

  // Update pooled particles in-place
  for (const pt of world.particles) {
    if (!pt.active) continue;
    pt.life -= dt;
    if (pt.life <= 0) {
      pt.active = false;
      continue;
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.kind === 'leaf') {
      pt.vy += 120 * dt;
    }
  }

  // Update floating texts in-place
  for (const ft of world.floatingTexts) {
    if (!ft.active) continue;
    ft.life -= dt;
    if (ft.life <= 0) {
      ft.active = false;
      continue;
    }
    ft.y += ft.vy * dt;
  }
}

export function drawKoalaCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: -1 | 1,
  scaleX: number,
  scaleY: number,
  role: ParentRole,
  walkCycle: number,
  climbing: boolean,
  hasBabyOnBack: boolean,
  basketCount: number,
  hitFlash: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scaleX, scaleY);

  const bob = climbing ? Math.sin(walkCycle * 2.5) * 2 : Math.abs(Math.sin(walkCycle)) * 2.5;
  const stride = climbing ? Math.sin(walkCycle * 2.5) * 3.5 : Math.sin(walkCycle) * 4.5;
  const furBase = hitFlash ? '#ffffff' : role === 'papa' ? '#7b8994' : '#b2a7c0';
  const furShade = hitFlash ? '#ffffff' : role === 'papa' ? '#58646e' : '#8d829b';
  const belly = hitFlash ? '#ffffff' : role === 'papa' ? '#efe8dc' : '#faf0f5';

  const makeFurGrad = (cx: number, cy: number, r: number) => {
    if (hitFlash) return '#ffffff';
    const g = ctx.createRadialGradient(cx + 3, cy - 4, 2, cx, cy, r);
    g.addColorStop(0, furBase);
    g.addColorStop(1, furShade);
    return g;
  };

  // Soft shadow on branch
  ctx.fillStyle = 'rgba(20, 30, 22, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Far-side arm & foot for depth
  ctx.fillStyle = furShade;
  ctx.strokeStyle = '#1b2d22';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-6 - stride * 0.6, -2.5, 5.2, 3.6, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Optional tiny baby peeking from Maman's back
  if (hasBabyOnBack) {
    ctx.save();
    ctx.translate(-12.5, -26 - bob * 0.5);
    const babyGrad = ctx.createRadialGradient(2, -2, 1.5, 0, 0, 10);
    babyGrad.addColorStop(0, '#d0d7dc');
    babyGrad.addColorStop(1, '#9ca6ae');
    ctx.fillStyle = babyGrad;
    ctx.strokeStyle = '#1b2d22';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-6, -5.5, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5d0dc';
    ctx.beginPath();
    ctx.arc(-6, -5.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = babyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Baby nose, eye & rosy cheek
    ctx.fillStyle = '#252a2e';
    ctx.beginPath();
    ctx.ellipse(4.5, 0, 2.1, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#162019';
    ctx.beginPath();
    ctx.arc(1.2, -2.2, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(1.5, -2.6, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
    ctx.beginPath();
    ctx.ellipse(2, 2.5, 2.2, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body with fur gradient
  ctx.fillStyle = makeFurGrad(0, -18 - bob, 19);
  ctx.strokeStyle = '#1b2d22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -18 - bob, 15, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Belly patch
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(4, -17 - bob, 8.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Woven leaf basket on side/back if carrying leaves
  if (basketCount > 0) {
    ctx.fillStyle = '#c48d4e';
    ctx.strokeStyle = '#1b2d22';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-18, -23 - bob, 13, 13.5, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#925d27';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-17, -18 - bob);
    ctx.lineTo(-6, -18 - bob);
    ctx.moveTo(-17, -14 - bob);
    ctx.lineTo(-6, -14 - bob);
    ctx.stroke();
    ctx.fillStyle = '#84cc16';
    ctx.beginPath();
    ctx.ellipse(-12, -25 - bob, 5.2, 3, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(-8.5, -26 - bob, 4, 2.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head + ears
  ctx.strokeStyle = '#1b2d22';
  ctx.lineWidth = 2;
  // Back ear
  ctx.fillStyle = makeFurGrad(-8, -40 - bob, 9);
  ctx.beginPath();
  ctx.arc(-8, -40 - bob, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#efe5d8';
  ctx.beginPath();
  ctx.arc(-8, -40 - bob, 4.3, 0, Math.PI * 2);
  ctx.fill();

  // Head circle
  ctx.fillStyle = makeFurGrad(3, -36 - bob, 15);
  ctx.beginPath();
  ctx.arc(3, -36 - bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front ear
  ctx.fillStyle = makeFurGrad(-2, -45 - bob, 8);
  ctx.beginPath();
  ctx.arc(-2, -45 - bob, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#efe5d8';
  ctx.beginPath();
  ctx.arc(-2, -45 - bob, 3.8, 0, Math.PI * 2);
  ctx.fill();

  // Leathery nose with highlight & gentle smile + eye
  ctx.fillStyle = '#252a2e';
  ctx.beginPath();
  ctx.ellipse(12, -35 - bob, 3.4, 4.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(11.3, -37 - bob, 1.1, 1.6, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#162019';
  ctx.beginPath();
  ctx.arc(6.5, -39 - bob, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(7, -39.6 - bob, 0.75, 0, Math.PI * 2);
  ctx.fill();

  // Distinct role outfit (Papa wears amber scarf with tail, Maman wears rosy cheek & 5-petal blossom crown)
  if (role === 'papa') {
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-5, -26 - bob, 16, 4.8, 2.2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-7, -24 - bob, 5, 7, 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
    ctx.beginPath();
    ctx.ellipse(8.5, -32.5 - bob, 3.2, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(-4 + Math.cos(a) * 3.1, -50 - bob + Math.sin(a) * 3.1, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-4, -50 - bob, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Near-side articulated arm & foot
  ctx.fillStyle = furBase;
  ctx.strokeStyle = '#1b2d22';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(6 + stride * 0.5, -2.5, 5.4, 3.8, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(
    climbing ? 11 : 7 + stride * 0.35,
    climbing ? -23 - bob : -14 - bob,
    4.6,
    6.4,
    climbing ? -0.55 : -0.35,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

