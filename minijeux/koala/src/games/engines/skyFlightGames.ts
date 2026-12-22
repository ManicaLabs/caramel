import { bossTime, DRAGON_BOSSES, levelNow, type DragonBossKind } from '../levels';
import { ARCADE_H, ARCADE_W, type ArcadeGameEngine } from '../types';
import {
  drawBossHealthBar,
  drawFloatingPopups,
  drawMotionTrail,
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
  drawIceQueenBoss,
  drawMagmaKingBoss,
  drawRoyalEagleBoss,
  drawShadowDragonBoss,
  drawStoneGolemBoss,
  drawStormKingBoss,
} from '../bossSprites';
import {
  drawCloudSprite,
  drawDragonEggSprite,
  drawDragonSprite,
  drawGargoyleBatSprite,
  drawHawkSprite,
  drawOwlSprite,
  drawStalactiteSprite,
  drawUnicornSprite,
} from '../sprites';
import {
  drawBabyDragonCompanionSprite,
  drawCompanionAssistBeam,
  drawCompanionTag,
  drawCrowMonsterSprite,
  drawFairyButterflySprite,
  drawFireImpMonsterSprite,
  drawFireflyCompanionSprite,
  drawThornyBrambleSprite,
  drawWhirlpoolSprite,
} from '../levelElements';

/* ============================================================================
 * 7. DRAGON — Gardien des Cavernes (Vol 360°, armes cumulables & passifs)
 * ============================================================================ */
export type DragonWeaponKind =
  | 'normal'
  | 'triple'
  | 'phoenix'
  | 'plasma'
  | 'meteor'
  | 'lightning'
  | 'vortex';

export type DragonBonusKind =
  | 'triple'
  | 'phoenix'
  | 'plasma'
  | 'meteor'
  | 'lightning'
  | 'vortex'
  | 'speed'
  | 'firerate'
  | 'orb'
  | 'shield'
  | 'heal';

export interface DragonFireball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: DragonWeaponKind;
  damage: number;
  pierce: number;
  radius: number;
  bounces?: number;
  phase?: number;
}

/** Charge du Roi Magma : il attend, prévient, fonce là où était le dragon, puis remonte. */
interface DragonBossCharge {
  phase: 'wait' | 'warn' | 'dive' | 'back';
  timer: number;
  tx: number;
  ty: number;
}

export interface DragonState {
  x: number;
  y: number;
  fireCooldown: number;
  weaponMode: DragonWeaponKind;
  weaponLevel: number;
  weaponTimer: number;
  speedStacks: number;
  fireRateStacks: number;
  orbCount: number;
  shield: number;
  powerStacks?: number;
  extraWeapons?: Array<Exclude<DragonWeaponKind, 'normal'>>;
  orbitAngle: number;
  killsSinceDrop: number;
  fireballs: DragonFireball[];
  bonuses: Array<{ x: number; y: number; vy: number; kind: DragonBonusKind }>;
  threats: Array<{ x: number; y: number; vy: number; kind: 'stalactite' | 'drone'; hp: number; armor?: number }>;
  boss: { x: number; y: number; vx: number; hp: number; maxHp: number; fireTimer: number; invuln: number; charge?: DragonBossCharge;
    kind?: DragonBossKind;
    /** Bulle de glace : coups à donner avant de la toucher. */
    guard?: number;
    /** Compte à rebours : la bulle revient (glace), il change de place (ombre). */
    trick?: number;
    /** Dragon d'Ombre : invisible, rien ne le touche. */
    blink?: number;
  } | null;
  /** Boss du niveau déjà venus (à partir du niveau 7). */
  bossesSeen?: number;
  lastBossLevel: number;
  popups: FloatingPopup[];
  spawnTimer: number;
  eggsRemaining: number;
  invuln: number;
  time: number;
  imps?: Array<{ x: number; y: number; vx: number; vy: number; hp: number; shootTimer: number; armor?: number }>;
  enemyEmbers?: Array<{ x: number; y: number; vx: number; vy: number }>;
  babyCooldown?: number;
  babyX?: number;
  babyY?: number;
  babyBeam?: { x: number; y: number; life: number } | null;
  trail?: Array<{ x: number; y: number }>;
  particles?: AnimParticle[];
  discoveredLevel?: number;
}

const DRAGON_MIN_X = 128;
const DRAGON_MAX_X = ARCADE_W - 128;
const BOSS_MIN_X = DRAGON_MIN_X + 42;
const BOSS_MAX_X = DRAGON_MAX_X - 42;
const BOSS_Y = 112;
/** Il s'arrête au-dessus du nid. */
const BOSS_DIVE_MAX_Y = ARCADE_H - 150;

/** Cumul des pouvoirs : il en reste beaucoup, sans rendre le dragon invincible. */
const DRAGON_CAP = { weapon: 4, extras: 1, speed: 3, fireRate: 3, orbs: 3, power: 6, killsPerDrop: 3 };

const BOSS_NAME: Record<DragonBossKind, string> = {
  magma: 'Roi Magma',
  glace: 'Reine de Glace',
  pierre: 'Golem de Pierre',
  ombre: 'Dragon d’Ombre',
};
const BOSS_INTRO: Record<DragonBossKind, string> = {
  magma: 'le Roi Magma fonce sur toi !',
  glace: 'Reine de Glace ! Casse sa bulle.',
  pierre: 'Golem de Pierre ! Il est très solide.',
  ombre: 'Dragon d’Ombre ! Il change de place.',
};
const BOSS_COLOR: Record<DragonBossKind, string> = { magma: '#f97316', glace: '#38bdf8', pierre: '#a8a29e', ombre: '#a855f7' };
const bossHp = (kind: DragonBossKind, level: number) =>
  level < 7 || kind === 'magma' ? 12 + level * 2 + (level < 7 ? 0 : 20) : (kind === 'ombre' ? 40 : 32) + level;
const iceGuard = (level: number) => 4 + Math.floor(level / 4);
/** Casques des monstres : chaque point arrête un tir, même très fort. */
const helmet = (level: number) => (level < 8 ? 0 : level < 15 ? 1 : 2);
/** Vitesse des chutes : elle monte moins vite après le niveau 6, ce sont les défenses qui montent. */
const pace = (level: number) => Math.min(level, 6) + Math.max(0, level - 6) * 0.3;

const WEAPON_LABELS: Record<DragonWeaponKind, string> = {
  normal: 'Normal',
  triple: 'Triple',
  phoenix: 'Phénix',
  plasma: 'Méga',
  meteor: 'Météore',
  lightning: 'Éclair',
  vortex: 'Vortex',
};

const BONUS_VISUALS: Record<
  DragonBonusKind,
  { color: string; symbol: string; tag: string }
> = {
  triple: { color: '#fb923c', symbol: '×3', tag: 'Triple' },
  phoenix: { color: '#facc15', symbol: '★', tag: 'Phénix' },
  plasma: { color: '#38bdf8', symbol: '◎', tag: 'Méga' },
  meteor: { color: '#f97316', symbol: '☄', tag: 'Météore' },
  lightning: { color: '#a855f7', symbol: '⚡', tag: 'Éclair' },
  vortex: { color: '#2dd4bf', symbol: '🌀', tag: 'Vortex' },
  speed: { color: '#4ade80', symbol: '»', tag: 'Vit+' },
  firerate: { color: '#f43f5e', symbol: '✦', tag: 'Cad+' },
  orb: { color: '#fbbf24', symbol: '✧', tag: 'Orbe' },
  shield: { color: '#34d399', symbol: '🛡', tag: 'Bouclier' },
  heal: { color: '#fb7185', symbol: '♥', tag: 'Soin' },
};

const BOSS_DRAW = { magma: drawMagmaKingBoss, glace: drawIceQueenBoss, pierre: drawStoneGolemBoss, ombre: drawShadowDragonBoss };

/** Casque d'acier : doré tant qu'il arrête encore plusieurs tirs. */
function drawHelmet(ctx: CanvasRenderingContext2D, x: number, y: number, armor = 0) {
  if (!armor) return;
  ctx.save();
  ctx.translate(x, y - 8);
  ctx.fillStyle = armor > 1 ? '#fbbf24' : '#cbd5e1';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 17, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-3, -23, 6, 8);
  ctx.strokeRect(-3, -23, 6, 8);
  ctx.restore();
}

export const dragonEngine: ArcadeGameEngine<DragonState> = {
  id: 'dragon',
  controlScheme: 'dpad-action',
  actionLabel: 'Boule de feu',
  fingerDrag: [DRAGON_MIN_X, 60, DRAGON_MAX_X, ARCADE_H - 90],
  backdropColors: ['#450a0a', '#180707'],
  instructions:
    'Glisse le doigt pour voler. Casse les rochers et les chauves-souris avec ton feu.',
  createInitial: () => ({
    state: {
      x: ARCADE_W / 2,
      y: 420,
      fireCooldown: 0,
      weaponMode: 'normal',
      weaponLevel: 1,
      weaponTimer: 0,
      speedStacks: 0,
      fireRateStacks: 0,
      orbCount: 0,
      shield: 0,
      powerStacks: 0,
      extraWeapons: [],
      orbitAngle: 0,
      killsSinceDrop: 0,
      fireballs: [],
      bonuses: [],
      threats: [{ x: 240, y: 40, vy: 58, kind: 'stalactite', hp: 1 }],
      boss: null,
      lastBossLevel: 1,
      popups: [],
      spawnTimer: 1.8,
      eggsRemaining: 5,
      invuln: 0,
      time: 0,
      imps: [],
      enemyEmbers: [],
      babyCooldown: 0,
      babyX: ARCADE_W / 2 - 46,
      babyY: 430,
      babyBeam: null,
      trail: [],
      particles: [],
      discoveredLevel: 1,
    },
    score: 0,
    lives: 5,
    maxLives: 5,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Protégez vos 5 œufs dorés et cumulez les bonus des monstres !',
    metrics: [
      { label: 'Œufs', value: '5/5', tone: 'good' },
      { label: 'Tir', value: 'Normal' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.orbitAngle += dt * 3.4;
    s.fireCooldown = Math.max(0, s.fireCooldown - dt);
    s.invuln = Math.max(0, s.invuln - dt);
    s.imps ??= [];
    s.enemyEmbers ??= [];
    s.babyCooldown = Math.max(0, (s.babyCooldown ?? 0) - dt);
    s.babyX = s.babyX ?? Math.max(DRAGON_MIN_X + 10, s.x - 46);
    s.babyY = s.babyY ?? Math.max(70, s.y + 10);
    if (s.babyBeam) {
      s.babyBeam.life -= dt;
      if (s.babyBeam.life <= 0) s.babyBeam = null;
    }
    s.trail ??= [];
    s.particles ??= [];
    s.powerStacks = s.powerStacks ?? 0;
    s.extraWeapons ??= [];
    s.discoveredLevel = s.discoveredLevel ?? 1;
    stepFloatingPopups(s.popups, dt);
    stepParticles(s.particles, dt);

    if (s.weaponTimer > 0) {
      s.weaponTimer = Math.max(0, s.weaponTimer - dt);
      if (s.weaponTimer === 0) {
        s.weaponMode = 'normal';
        s.weaponLevel = 1;
        s.extraWeapons = [];
      }
    }

    const powerStacks = Math.min(DRAGON_CAP.power, s.powerStacks);
    const speedMult = 1 + s.speedStacks * 0.22;
    const cdMult = Math.max(0.32, 1 - s.fireRateStacks * 0.13 - powerStacks * 0.025);
    const radBonus = Math.min(10, powerStacks * 1.25);

    let dx = 0;
    let dy = 0;
    let usingPointer = false;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;
    if (dx === 0 && dy === 0 && input.pointerDown && input.pointerX !== null && input.pointerY !== null) {
      const pdx = input.pointerX - s.x;
      const pdy = input.pointerY - s.y;
      if (Math.hypot(pdx, pdy) > 4) {
        dx = pdx;
        dy = pdy;
        usingPointer = true;
      }
    }
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      const stepX = (dx / len) * 560 * speedMult * dt;
      const stepY = (dy / len) * 495 * speedMult * dt;
      const moveX = usingPointer && Math.abs(dx) < Math.abs(stepX) ? dx : stepX;
      const moveY = usingPointer && Math.abs(dy) < Math.abs(stepY) ? dy : stepY;
      s.x = Math.max(DRAGON_MIN_X, Math.min(DRAGON_MAX_X, s.x + moveX));
      s.y = Math.max(60, Math.min(ARCADE_H - 90, s.y + moveY));
    }
    s.trail.push({ x: s.x, y: s.y + 8 });
    if (s.trail.length > 10) s.trail.shift();

    const wLvl = Math.max(1, Math.min(DRAGON_CAP.weapon, s.weaponLevel));

    if ((input.action || input.justAction || input.justTap || input.pointerDown) && s.fireCooldown <= 0) {
      if (s.weaponMode === 'triple') {
        s.fireCooldown = 0.22 * cdMult;
        const spread =
          wLvl === 1
            ? [-160, 0, 160]
            : wLvl === 2
              ? [-195, -72, 72, 195]
              : wLvl === 3
                ? [-225, -112, 0, 112, 225]
                : [-245, -148, -50, 50, 148, 245];
        for (const vx of spread) {
          s.fireballs.push({
            x: s.x,
            y: s.y - 24,
            vx,
            vy: -560,
            kind: 'triple',
            damage: wLvl >= 3 ? 2 : 1,
            pierce: wLvl >= 4 ? 1 : 0,
            radius: 12 + radBonus,
          });
        }
      } else if (s.weaponMode === 'phoenix') {
        s.fireCooldown = 0.13 * cdMult;
        const offsets =
          wLvl === 1
            ? [
                { ox: -14, vx: -28 },
                { ox: 14, vx: 28 },
              ]
            : wLvl === 2
              ? [
                  { ox: -18, vx: -52 },
                  { ox: 0, vx: 0 },
                  { ox: 18, vx: 52 },
                ]
              : wLvl === 3
                ? [
                    { ox: -22, vx: -78 },
                    { ox: -8, vx: -26 },
                    { ox: 8, vx: 26 },
                    { ox: 22, vx: 78 },
                  ]
                : [
                    { ox: -26, vx: -105 },
                    { ox: -13, vx: -52 },
                    { ox: 0, vx: 0 },
                    { ox: 13, vx: 52 },
                    { ox: 26, vx: 105 },
                  ];
        for (const o of offsets) {
          s.fireballs.push({
            x: s.x + o.ox,
            y: s.y - 24,
            vx: o.vx,
            vy: -640,
            kind: 'phoenix',
            damage: wLvl >= 3 ? 2 : 1,
            pierce: wLvl >= 2 ? 2 + Math.floor((wLvl - 2) / 2) : 1,
            radius: 12.5 + radBonus,
          });
        }
      } else if (s.weaponMode === 'plasma') {
        s.fireCooldown = 0.31 * cdMult;
        s.fireballs.push({
          x: s.x,
          y: s.y - 28,
          vx: 0,
          vy: -490,
          kind: 'plasma',
          damage: 2 + wLvl,
          pierce: wLvl >= 3 ? 1 : 0,
          radius: 18 + wLvl * 3.5 + radBonus,
        });
        if (wLvl >= 2) {
          const wingVxs = wLvl >= 4 ? [-155, -75, 75, 155] : [-120, 120];
          for (const vx of wingVxs) {
            s.fireballs.push({
              x: s.x,
              y: s.y - 22,
              vx,
              vy: -525,
              kind: 'triple',
              damage: wLvl >= 4 ? 2 : 1,
              pierce: 0,
              radius: 11 + radBonus,
            });
          }
        }
      } else if (s.weaponMode === 'meteor') {
        s.fireCooldown = 0.28 * cdMult;
        const meteorVxs =
          wLvl === 1
            ? [-205, 205]
            : wLvl === 2
              ? [-235, 0, 235]
              : wLvl === 3
                ? [-265, -110, 110, 265]
                : [-285, -155, 0, 155, 285];
        for (const vx of meteorVxs) {
          s.fireballs.push({
            x: s.x,
            y: s.y - 24,
            vx,
            vy: -455,
            kind: 'meteor',
            damage: wLvl >= 3 ? 3 : 2,
            pierce: wLvl >= 2 ? 1 : 0,
            radius: 14.5 + radBonus,
            bounces: 3 + wLvl,
          });
        }
      } else if (s.weaponMode === 'lightning') {
        s.fireCooldown = 0.18 * cdMult;
        const boltVxs =
          wLvl === 1
            ? [0]
            : wLvl === 2
              ? [-90, 90]
              : wLvl === 3
                ? [-135, 0, 135]
                : [-170, -60, 60, 170];
        for (const vx of boltVxs) {
          s.fireballs.push({
            x: s.x,
            y: s.y - 26,
            vx,
            vy: -600,
            kind: 'lightning',
            damage: wLvl >= 4 ? 3 : 2,
            pierce: wLvl >= 3 ? 1 : 0,
            radius: 12.5 + radBonus,
          });
        }
      } else if (s.weaponMode === 'vortex') {
        s.fireCooldown = 0.20 * cdMult;
        const count = Math.min(6, wLvl + 1); // 2 to 6 spiraling bolts
        for (let k = 0; k < count; k++) {
          const phaseOffset = (k / count) * Math.PI * 2;
          s.fireballs.push({
            x: s.x,
            y: s.y - 22,
            vx: (k - (count - 1) / 2) * 38,
            vy: -510,
            kind: 'vortex',
            damage: wLvl >= 3 ? 2 : 1,
            pierce: 1 + wLvl,
            radius: 13.5 + radBonus,
            phase: s.time * 4 + phaseOffset,
          });
        }
      } else {
        s.fireCooldown = 0.20 * cdMult;
        s.fireballs.push({
          x: s.x,
          y: s.y - 24,
          vx: 0,
          vy: -545,
          kind: 'normal',
          damage: powerStacks >= 5 ? 2 : 1,
          pierce: powerStacks >= 6 ? 1 : 0,
          radius: 13 + radBonus,
        });
        if (powerStacks >= 3) {
          for (const vx of [-95, 95]) {
            s.fireballs.push({
              x: s.x,
              y: s.y - 20,
              vx,
              vy: -520,
              kind: 'normal',
              damage: 1,
              pierce: 0,
              radius: 10 + radBonus * 0.6,
            });
          }
        }
      }

      // Fire stacked companion weapons simultaneously 
      if (s.weaponMode !== 'normal' && s.extraWeapons && s.extraWeapons.length > 0) {
        for (const extra of s.extraWeapons) {
          if (extra === 'triple') {
            for (const vx of [-155, 155]) {
              s.fireballs.push({ x: s.x, y: s.y - 20, vx, vy: -535, kind: 'triple', damage: 1, pierce: 0, radius: 10.5 + radBonus * 0.5 });
            }
          } else if (extra === 'phoenix') {
            s.fireballs.push({ x: s.x, y: s.y - 26, vx: 0, vy: -620, kind: 'phoenix', damage: 2, pierce: 2, radius: 11.5 + radBonus * 0.5 });
          } else if (extra === 'plasma') {
            s.fireballs.push({ x: s.x, y: s.y - 26, vx: 0, vy: -480, kind: 'plasma', damage: 2, pierce: 0, radius: 15 + radBonus * 0.5 });
          } else if (extra === 'meteor') {
            for (const vx of [-185, 185]) {
              s.fireballs.push({ x: s.x, y: s.y - 22, vx, vy: -445, kind: 'meteor', damage: 2, pierce: 0, radius: 13 + radBonus * 0.5, bounces: 3 });
            }
          } else if (extra === 'lightning') {
            s.fireballs.push({ x: s.x, y: s.y - 24, vx: 0, vy: -590, kind: 'lightning', damage: 2, pierce: 0, radius: 11.5 + radBonus * 0.5 });
          } else if (extra === 'vortex') {
            s.fireballs.push({ x: s.x, y: s.y - 22, vx: 0, vy: -505, kind: 'vortex', damage: 1, pierce: 2, radius: 12 + radBonus * 0.5, phase: s.time * 4 });
          }
        }
      }
      fx.fire();
    }

    for (let i = s.fireballs.length - 1; i >= 0; i--) {
      const fb = s.fireballs[i];
      if (fb.kind === 'lightning') {
        const targets: Array<{ x: number; y: number }> = [
          ...s.threats,
          ...(s.imps ?? []),
          ...(s.boss && s.boss.hp > 0 ? [{ x: s.boss.x, y: s.boss.y }] : []),
        ];
        if (targets.length > 0) {
          let nearest = targets[0];
          let bestDist = Infinity;
          for (const th of targets) {
            const d = Math.hypot(th.x - fb.x, th.y - fb.y);
            if (d < bestDist) {
              bestDist = d;
              nearest = th;
            }
          }
          if (bestDist > 2) {
            const desiredVx = ((nearest.x - fb.x) / bestDist) * 600;
            const desiredVy = ((nearest.y - fb.y) / bestDist) * 600;
            const blend = Math.min(1, dt * 12);
            fb.vx += (desiredVx - fb.vx) * blend;
            fb.vy += (desiredVy - fb.vy) * blend;
          }
        }
      } else if (fb.kind === 'vortex') {
        fb.phase = (fb.phase ?? 0) + dt * 12;
        fb.x += Math.cos(fb.phase) * 185 * dt;
      }

      fb.x += fb.vx * dt;
      fb.y += fb.vy * dt;

      if (fb.kind === 'meteor' && (fb.bounces ?? 0) > 0) {
        if (fb.x < DRAGON_MIN_X + 6) {
          fb.x = DRAGON_MIN_X + 6;
          fb.vx = Math.abs(fb.vx);
          fb.bounces = (fb.bounces ?? 1) - 1;
        } else if (fb.x > DRAGON_MAX_X - 6) {
          fb.x = DRAGON_MAX_X - 6;
          fb.vx = -Math.abs(fb.vx);
          fb.bounces = (fb.bounces ?? 1) - 1;
        }
      }

      if (fb.y < -32 || fb.y > ARCADE_H + 20 || fb.x < DRAGON_MIN_X - 40 || fb.x > DRAGON_MAX_X + 40) {
        s.fireballs.splice(i, 1);
      }
    }

    // Collect falling power-up bonuses
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      bn.y += bn.vy * dt;
      if (Math.hypot(bn.x - s.x, bn.y - s.y) < 46) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        s.powerStacks = Math.min(DRAGON_CAP.power, (s.powerStacks ?? 0) + 1);
        fx.bonus();
        if (bn.kind === 'heal') {
          if (rt.lives < rt.maxLives) {
            rt.lives = Math.min(rt.maxLives, rt.lives + 1);
            rt.banner = 'Bonus Cœur : +1 vie et puissance +1 !';
          } else {
            rt.score += 100;
            rt.banner = 'Cœur Draconique : +175 pts & souffle élargi !';
          }
        } else if (bn.kind === 'speed') {
          if (s.speedStacks < DRAGON_CAP.speed) {
            s.speedStacks += 1;
            rt.banner = `Ailes Rapides ×${s.speedStacks} : vol +${s.speedStacks * 22}% !`;
          } else {
            rt.score += 100;
            rt.banner = 'Vitesse MAX : +175 pts !';
          }
        } else if (bn.kind === 'firerate') {
          if (s.fireRateStacks < DRAGON_CAP.fireRate) {
            s.fireRateStacks += 1;
            rt.banner = `Souffle Rapide ×${s.fireRateStacks} : tir accéléré !`;
          } else {
            rt.score += 100;
            rt.banner = 'Cadence MAX : +175 pts !';
          }
        } else if (bn.kind === 'orb') {
          if (s.orbCount < DRAGON_CAP.orbs) {
            s.orbCount += 1;
            rt.banner = `Orbe Gardien ×${s.orbCount} : protège le dragon !`;
          } else {
            rt.score += 120;
            rt.banner = 'Orbes MAX : +195 pts !';
          }
        } else if (bn.kind === 'shield') {
          if (s.shield < 3) {
            s.shield += 1;
            rt.banner = `Bouclier d’Écailles ×${s.shield} activé !`;
          } else {
            rt.score += 100;
            rt.banner = 'Bouclier MAX : +175 pts !';
          }
        } else {
          if (s.weaponMode === bn.kind) {
            s.weaponLevel = Math.min(DRAGON_CAP.weapon, s.weaponLevel + 1);
            s.weaponTimer = Math.min(48, s.weaponTimer + 18);
            const lvlTag = s.weaponLevel >= DRAGON_CAP.weapon ? 'MAX' : `Niv.${s.weaponLevel}`;
            rt.banner = `${WEAPON_LABELS[bn.kind]} amélioré ${lvlTag} (${Math.ceil(s.weaponTimer)}s) !`;
          } else {
            const carriedLevel = s.weaponMode !== 'normal' && s.weaponTimer > 0 ? Math.max(1, s.weaponLevel) : 1;
            if (s.weaponMode !== 'normal' && s.weaponTimer > 0) {
              const prev: Exclude<DragonWeaponKind, 'normal'> = s.weaponMode;
              const currentExtras: Array<Exclude<DragonWeaponKind, 'normal'>> = s.extraWeapons ?? [];
              const nextExtras = [prev, ...currentExtras.filter((w) => w !== bn.kind && w !== prev)];
              s.extraWeapons = nextExtras.slice(0, DRAGON_CAP.extras);
            }
            s.weaponMode = bn.kind;
            s.weaponLevel = carriedLevel;
            s.weaponTimer = Math.min(48, Math.max(24, s.weaponTimer + 14));
            const comboStr = s.extraWeapons && s.extraWeapons.length > 0
              ? ` + ${s.extraWeapons.map((w) => WEAPON_LABELS[w]).join(' + ')}`
              : '';
            const labelMap: Record<Exclude<DragonWeaponKind, 'normal'>, string> = {
              triple: 'Triple Flamme',
              phoenix: 'Rafale Phénix',
              plasma: 'Méga Boule',
              meteor: 'Météores',
              lightning: 'Éclair Dragon',
              vortex: 'Vortex Draconique',
            };
            rt.banner = `${labelMap[bn.kind]}${comboStr} cumulés (Niv.${carriedLevel}, ${Math.ceil(s.weaponTimer)}s) !`;
          }
        }
      } else if (bn.y > ARCADE_H - 35) {
        s.bonuses.splice(i, 1);
      }
    }

    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      s.spawnTimer = Math.max(0.8, 1.75 - pace(rt.level) * 0.08) * (s.boss ? 1.35 : 1);
      const isDrone = Math.random() < 0.48;
      s.threats.push({
        x: DRAGON_MIN_X + 22 + Math.random() * (DRAGON_MAX_X - DRAGON_MIN_X - 44),
        y: -24,
        vy: (isDrone ? 65 : 78) + pace(rt.level) * 8,
        kind: isDrone ? 'drone' : 'stalactite',
        hp: isDrone && rt.level >= 3 ? 2 : 1,
        armor: isDrone ? helmet(rt.level) : 0,
      });
    }

    const maybeDropBonus = (x: number, y: number, wasDrone: boolean) => {
      const clampedX = Math.max(DRAGON_MIN_X + 24, Math.min(DRAGON_MAX_X - 24, x));
      s.killsSinceDrop += 1;
      const shouldDrop =
        s.killsSinceDrop >= DRAGON_CAP.killsPerDrop || Math.random() < (wasDrone ? 0.4 : 0.25);
      if (!shouldDrop) return;
      s.killsSinceDrop = 0;

      if (rt.lives < rt.maxLives && Math.random() < 0.16) {
        s.bonuses.push({ x: clampedX, y, vy: 76, kind: 'heal' });
        return;
      }

      const passivePool: DragonBonusKind[] = [];
      if (s.speedStacks < DRAGON_CAP.speed) passivePool.push('speed');
      if (s.fireRateStacks < DRAGON_CAP.fireRate) passivePool.push('firerate');
      if (s.orbCount < DRAGON_CAP.orbs) passivePool.push('orb');
      if (s.shield < 3) passivePool.push('shield');

      const weaponPool: Array<Exclude<DragonWeaponKind, 'normal'>> = [
        'triple',
        'phoenix',
        'plasma',
        'meteor',
        'lightning',
        'vortex',
      ];
      // Boost odds of dropping the currently equipped weapon to encourage stacking
      if (s.weaponMode !== 'normal') {
        weaponPool.push(s.weaponMode, s.weaponMode);
      }

      const pickPassive = passivePool.length > 0 && Math.random() < 0.46;
      const kind: DragonBonusKind = pickPassive
        ? passivePool[Math.floor(Math.random() * passivePool.length)]
        : weaponPool[Math.floor(Math.random() * weaponPool.length)];
      s.bonuses.push({ x: clampedX, y, vy: 76, kind });
    };

    // Orbiting guardian flame orbs damage threats and intercept enemy embers
    if (s.orbCount > 0) {
      for (let k = 0; k < s.orbCount; k++) {
        const ang = s.orbitAngle + (k * Math.PI * 2) / s.orbCount;
        const ox = s.x + Math.cos(ang) * 46;
        const oy = s.y + Math.sin(ang) * 46;
        for (let i = s.threats.length - 1; i >= 0; i--) {
          const th = s.threats[i];
          if (Math.hypot(ox - th.x, oy - th.y) < 32) {
            th.hp -= 1;
            if (th.hp <= 0) {
              rt.score += th.kind === 'drone' ? 120 : 80;
              fx.good();
              maybeDropBonus(th.x, Math.max(40, th.y), th.kind === 'drone');
              s.threats.splice(i, 1);
            }
          }
        }
        for (let i = s.enemyEmbers.length - 1; i >= 0; i--) {
          const em = s.enemyEmbers[i];
          if (Math.hypot(ox - em.x, oy - em.y) < 28) {
            s.enemyEmbers.splice(i, 1);
            fx.good();
          }
        }
      }
    }

    for (let i = s.threats.length - 1; i >= 0; i--) {
      const th = s.threats[i];
      th.y += th.vy * dt;
      if (th.kind === 'drone') {
        th.x = Math.max(DRAGON_MIN_X + 16, Math.min(DRAGON_MAX_X - 16, th.x + Math.sin(th.y * 0.025) * 48 * dt));
      }

      // Check fireball hits
      let destroyed = false;
      for (let j = s.fireballs.length - 1; j >= 0; j--) {
        const fb = s.fireballs[j];
        if (Math.hypot(fb.x - th.x, fb.y - th.y) < 31 + fb.radius) {
          const hitX = fb.x;
          const hitY = fb.y;
          const isPlasma = fb.kind === 'plasma';
          if (fb.pierce > 0) {
            fb.pierce -= 1;
          } else {
            s.fireballs.splice(j, 1);
          }

          if (th.armor) {
            th.armor -= 1;
            spawnParticles(s.particles, th.x, th.y - 14, 4, { color: '#e2e8f0', kind: 'spark', speed: 110 });
          } else {
            th.hp -= fb.damage;
          }
          if (th.hp <= 0) {
            rt.score += th.kind === 'drone' ? 120 : 80;
            fx.good();
            spawnParticles(s.particles, th.x, th.y, 7, {
              color: isPlasma ? '#67e8f9' : '#fb923c',
              kind: isPlasma ? 'spark' : 'ember',
              speed: 120,
              size: 4.5,
            });
            maybeDropBonus(th.x, Math.max(40, th.y), th.kind === 'drone');
            s.threats.splice(i, 1);
            destroyed = true;
          }

          // Mega Plasma blast damages neighboring threats in wider radius
          if (isPlasma) {
            const blastRadius = 135 + powerStacks * 8;
            for (let k = s.threats.length - 1; k >= 0; k--) {
              if (k === i) continue;
              const other = s.threats[k];
              if (Math.hypot(other.x - hitX, other.y - hitY) < blastRadius) {
                if (other.armor) other.armor -= 1;
                else other.hp -= 2 + Math.floor(wLvl / 2);
                if (other.hp <= 0) {
                  rt.score += other.kind === 'drone' ? 120 : 80;
                  spawnParticles(s.particles, other.x, other.y, 5, { color: '#38bdf8', kind: 'spark', speed: 100 });
                  s.threats.splice(k, 1);
                  if (k < i) i -= 1;
                }
              }
            }
          }
          if (destroyed) break;
        }
      }
      if (destroyed) continue;

      if (s.invuln <= 0 && Math.hypot(th.x - s.x, th.y - s.y) < 28) {
        s.threats.splice(i, 1);
        if (s.shield > 0) {
          s.shield -= 1;
          s.invuln = 1.6;
          if (fx.shield) fx.shield();
          else fx.warn();
          rt.banner = 'Bouclier d’Écailles a absorbé le choc !';
          continue;
        }
        s.invuln = 2.0;
        rt.lives -= 1;
        fx.hit();
        if (rt.lives <= 0) {
          rt.status = 'gameover';
          rt.statusText = 'Votre dragon a reçu trop de chocs !';
          return;
        }
        continue;
      }

      if (th.y > ARCADE_H - 55) {
        s.threats.splice(i, 1);
        s.eggsRemaining -= 1;
        fx.warn();
        rt.banner = 'Un œuf doré a été touché !';
        if (s.eggsRemaining <= 0) {
          rt.status = 'gameover';
          rt.statusText = 'Tous les œufs du nid ont été perdus !';
          return;
        }
      }
    }

    // Boss : Roi Magma, puis Reine de Glace, Golem de Pierre et Dragon d'Ombre à partir du niveau 7
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      const kind = b.kind ?? 'magma';
      b.invuln = Math.max(0, b.invuln - dt);
      b.blink = Math.max(0, (b.blink ?? 0) - dt);
      b.trick = (b.trick ?? 4) - dt;
      if (kind === 'glace' && b.guard) b.trick = 5;
      else if (kind === 'glace' && b.trick <= 0) {
        b.guard = iceGuard(rt.level);
        rt.banner = 'La bulle de glace est revenue !';
      } else if (kind === 'ombre' && b.trick <= 0 && (b.charge?.phase ?? 'wait') === 'wait') {
        b.trick = 4.5;
        b.blink = 0.9;
        b.x = BOSS_MIN_X + Math.random() * (BOSS_MAX_X - BOSS_MIN_X);
      }
      const c = (b.charge ??= { phase: 'wait', timer: 4, tx: b.x, ty: BOSS_Y });
      c.timer -= dt;
      if (c.phase === 'wait') {
        b.x += b.vx * dt;
        if (b.x < BOSS_MIN_X || b.x > BOSS_MAX_X) {
          b.x = Math.max(BOSS_MIN_X, Math.min(BOSS_MAX_X, b.x));
          b.vx *= -1;
        }
        b.fireTimer -= dt;
        if (c.timer <= 0) {
          b.charge = {
            phase: 'warn',
            timer: 0.9,
            tx: Math.max(BOSS_MIN_X, Math.min(BOSS_MAX_X, s.x)),
            ty: Math.max(BOSS_Y + 80, Math.min(BOSS_DIVE_MAX_Y, s.y)),
          };
          fx.warn();
          rt.banner = `${BOSS_NAME[kind]} va foncer : écarte-toi !`;
        }
      } else if (c.phase === 'warn') {
        if (c.timer <= 0) c.phase = 'dive';
      } else {
        const ty = c.phase === 'dive' ? c.ty : BOSS_Y;
        const tx = c.phase === 'dive' ? c.tx : b.x;
        const dist = Math.hypot(tx - b.x, ty - b.y);
        const move = (c.phase === 'dive' ? 520 : 260) * dt;
        if (dist > move) {
          b.x += ((tx - b.x) / dist) * move;
          b.y += ((ty - b.y) / dist) * move;
        } else {
          b.x = tx;
          b.y = ty;
          if (c.phase === 'dive') c.phase = 'back';
          else b.charge = { phase: 'wait', timer: 5 + Math.random() * 2, tx, ty };
        }
        if (s.invuln <= 0 && Math.hypot(b.x - s.x, b.y - s.y) < 54) {
          if (s.shield > 0) {
            s.shield -= 1;
            s.invuln = 1.6;
            if (fx.shield) fx.shield();
            else fx.warn();
            s.popups.push({ x: s.x, y: s.y - 22, text: 'Bouclier!', color: '#34d399', life: 1.0 });
          } else {
            s.invuln = 2.0;
            rt.lives -= 1;
            fx.hit();
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = `${BOSS_NAME[kind]} a bousculé ton dragon !`;
              return;
            }
          }
        }
      }
      if (b.fireTimer <= 0) {
        if (kind === 'glace' || kind === 'ombre') {
          b.fireTimer = 2.6;
          const aim = Math.atan2(Math.max(80, s.y - b.y), s.x - b.x);
          for (const turn of kind === 'glace' ? [-0.4, 0, 0.4] : [-0.2, 0.2]) {
            s.enemyEmbers.push({ x: b.x, y: b.y + 24, vx: Math.cos(aim + turn) * 175, vy: Math.sin(aim + turn) * 175 });
          }
        } else {
          b.fireTimer = 1.95;
          s.threats.push({
            x: b.x,
            y: b.y + 28,
            vy: 112 + pace(rt.level) * 6,
            kind: 'stalactite',
            hp: 1,
            armor: kind === 'pierre' ? 1 : 0,
          });
        }
      }

      // Guardian orbs damage boss
      if (s.orbCount > 0 && b.invuln <= 0 && !b.guard && !b.blink) {
        for (let k = 0; k < s.orbCount; k++) {
          const ang = s.orbitAngle + (k * Math.PI * 2) / s.orbCount;
          const ox = s.x + Math.cos(ang) * 46;
          const oy = s.y + Math.sin(ang) * 46;
          if (Math.hypot(ox - b.x, oy - b.y) < 46) {
            b.hp -= 1;
            b.invuln = 0.2;
            fx.good();
            break;
          }
        }
      }

      // Fireballs damage boss
      for (let j = s.fireballs.length - 1; j >= 0 && b.hp > 0; j--) {
        const fb = s.fireballs[j];
        if (Math.hypot(fb.x - b.x, fb.y - b.y) < 48 + fb.radius) {
          if (b.blink) continue;
          if (fb.pierce > 0) fb.pierce -= 1;
          else s.fireballs.splice(j, 1);
          // boss des niveaux 7 et plus : cuirassé, une rafale ne compte que pour un coup
          if (b.kind && b.invuln > 0) continue;
          if (b.guard) {
            b.guard -= 1;
            b.invuln = 0.14;
            spawnParticles(s.particles, fb.x, fb.y, b.guard ? 3 : 14, { color: '#bae6fd', kind: 'spark', speed: 150 });
            if (!b.guard) rt.banner = 'La bulle est cassée : vas-y !';
            fx.good();
            continue;
          }
          // la pierre arrête les gros tirs : chacun ne compte que pour un
          b.hp -= kind === 'pierre' ? 1 : b.kind ? Math.min(2, fb.damage) : fb.damage;
          b.invuln = b.kind ? 0.14 : 0.08;
          rt.score += 20;
          if (fx.bossHit) fx.bossHit();
          else fx.good();
        }
      }

      if (b.hp <= 0) {
        rt.score += 800;
        s.lastBossLevel = Math.max(s.lastBossLevel, Math.floor(rt.score / 600) + 1);
        fx.win();
        s.popups.push({ x: b.x, y: b.y + 10, text: `${BOSS_NAME[kind].toUpperCase()} KO +800!`, color: '#fde047', life: 1.5 });
        rt.banner = `${BOSS_NAME[kind]} : vaincu ! Attrape les bonus !`;
        s.bonuses.push({ x: Math.max(DRAGON_MIN_X + 24, b.x - 32), y: b.y + 16, vy: 72, kind: 'phoenix' });
        s.bonuses.push({ x: Math.min(DRAGON_MAX_X - 24, b.x + 32), y: b.y + 16, vy: 72, kind: 'speed' });
        s.bonuses.push({ x: b.x, y: b.y + 28, vy: 72, kind: 'orb' });
        s.boss = null;
      }
    }

    // Level 2+: Baby Dragon companion glides dynamically, intercepts enemy embers & fires faster embers
    if (rt.level >= 2) {
      const followX = Math.max(DRAGON_MIN_X + 8, Math.min(DRAGON_MAX_X - 8, s.x - 48 + Math.cos(s.time * 2.1) * 10));
      const followY = Math.max(68, Math.min(ARCADE_H - 84, s.y + 8 + Math.sin(s.time * 3.1) * 8));
      const lerp = Math.min(1, dt * 8);
      s.babyX += (followX - s.babyX) * lerp;
      s.babyY += (followY - s.babyY) * lerp;

      // Intercept nearby enemy fire embers directly
      for (let i = s.enemyEmbers.length - 1; i >= 0; i--) {
        const em = s.enemyEmbers[i];
        if (Math.hypot(em.x - s.babyX, em.y - s.babyY) < 88 && s.babyCooldown <= 0.3) {
          s.enemyEmbers.splice(i, 1);
          s.babyCooldown = 0.75;
          s.babyBeam = { x: em.x, y: em.y, life: 0.32 };
          rt.score += 40;
          fx.good();
          spawnParticles(s.particles, em.x, em.y, 6, { color: '#fde047', kind: 'spark', speed: 95 });
          s.popups.push({ x: em.x, y: em.y - 12, text: 'Intercepté +40!', color: '#fde047', life: 0.8 });
          break;
        }
      }

      if (s.babyCooldown <= 0) {
        const target =
          s.imps[0] ??
          s.threats[0] ??
          (s.boss && s.boss.hp > 0 ? { x: s.boss.x, y: s.boss.y } : null);
        if (target) {
          s.babyCooldown = 0.85;
          const bx = s.babyX;
          const by = s.babyY;
          const dxB = target.x - bx;
          const dyB = target.y - by;
          const distB = Math.max(1, Math.hypot(dxB, dyB));
          s.fireballs.push({
            x: bx,
            y: by - 10,
            vx: (dxB / distB) * 480,
            vy: (dyB / distB) * 480,
            kind: 'normal',
            damage: 1,
            pierce: 0,
            radius: 7.5,
          });
          spawnParticles(s.particles, bx, by - 10, 4, { color: '#fde047', kind: 'ember', speed: 60 });
        }
      }
    }

    // Level 3+: Fire Imp monsters weave and shoot slow embers
    const impCap = rt.level >= 13 ? 3 : rt.level >= 4 ? 2 : rt.level >= 3 ? 1 : 0;
    if (impCap > s.imps.length && s.spawnTimer <= 0.08) {
      s.imps.push({
        x: [200, 520, 360][s.imps.length],
        y: 135 + s.imps.length * 48,
        vx: s.imps.length === 0 ? 125 : -135,
        vy: 0,
        hp: 2,
        armor: rt.level >= 11 ? helmet(rt.level) : 0,
        shootTimer: 1.6,
      });
    }
    for (let i = s.imps.length - 1; i >= 0; i--) {
      const imp = s.imps[i];
      imp.x += imp.vx * dt;
      if (imp.x < DRAGON_MIN_X + 20 || imp.x > DRAGON_MAX_X - 20) imp.vx *= -1;
      imp.y = 140 + i * 44 + Math.sin(s.time * 3 + i) * 18;
      imp.shootTimer -= dt;
      if (imp.shootTimer <= 0) {
        imp.shootTimer = 2.35;
        const dxI = s.x - imp.x;
        const dyI = Math.max(80, s.y - imp.y);
        const dI = Math.max(1, Math.hypot(dxI, dyI));
        s.enemyEmbers.push({ x: imp.x, y: imp.y + 12, vx: (dxI / dI) * 190, vy: (dyI / dI) * 190 });
      }
      for (let j = s.fireballs.length - 1; j >= 0; j--) {
        const fb = s.fireballs[j];
        if (Math.hypot(fb.x - imp.x, fb.y - imp.y) < 29 + fb.radius) {
          if (fb.pierce > 0) fb.pierce -= 1;
          else s.fireballs.splice(j, 1);
          if (imp.armor) imp.armor -= 1;
          else imp.hp -= fb.damage;
          if (imp.hp <= 0) {
            rt.score += 175;
            fx.good();
            s.popups.push({ x: imp.x, y: imp.y - 16, text: 'Diablotin +175!', color: '#fde047', life: 1.0 });
            maybeDropBonus(imp.x, Math.max(60, imp.y), true);
            s.imps.splice(i, 1);
          }
          break;
        }
      }
    }
    for (let i = s.enemyEmbers.length - 1; i >= 0; i--) {
      const em = s.enemyEmbers[i];
      em.x += em.vx * dt;
      em.y += em.vy * dt;
      if (Math.hypot(em.x - s.x, em.y - s.y) < 24) {
        s.enemyEmbers.splice(i, 1);
        if (s.invuln <= 0) {
          if (s.shield > 0) {
            s.shield -= 1;
            s.invuln = 1.5;
            if (fx.shield) fx.shield();
            else fx.warn();
          } else {
            s.invuln = 1.8;
            rt.lives -= 1;
            fx.hit();
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = 'Les braises des diablotins ont vaincu votre dragon !';
              return;
            }
          }
        }
        continue;
      }
      if (em.y > ARCADE_H || em.x < DRAGON_MIN_X - 20 || em.x > DRAGON_MAX_X + 20) s.enemyEmbers.splice(i, 1);
    }

    rt.level = levelNow(rt, Math.floor(rt.score / 600) + 1);
    if (rt.level > s.discoveredLevel) {
      s.discoveredLevel = rt.level;
      if (rt.level === 2) {
        rt.banner = 'Niveau 2 : Bébé Dragon vient t’aider !';
        s.popups.push({ x: s.x, y: s.y - 36, text: 'Bébé Dragon!', color: '#fde047', life: 1.4 });
      } else if (rt.level === 3) {
        rt.banner = 'Niveau 3 : Diablotin de Feu apparaît dans la caverne !';
        s.popups.push({ x: ARCADE_W / 2, y: 120, text: 'Diablotin de Feu!', color: '#fb923c', life: 1.4 });
      } else if (rt.level === 4) {
        rt.banner = 'Niveau 4 : un 2e Diablotin arrive !';
      }
    }
    const wave = rt.goal ? DRAGON_BOSSES[rt.level] : undefined;
    const seen = s.bossesSeen ?? 0;
    if (wave && !s.boss && seen < wave.length && s.time >= ((rt.goal ?? 0) * (seen + 1)) / (wave.length + 1)) {
      const kind = wave[seen];
      const hp = bossHp(kind, rt.level);
      s.bossesSeen = seen + 1;
      s.boss = { x: 360, y: BOSS_Y, vx: 110, hp, maxHp: hp, fireTimer: 1.5, invuln: 0, kind, guard: kind === 'glace' ? iceGuard(rt.level) : 0 };
      fx.warn();
      rt.banner = `Boss ${wave.length > 1 ? `${seen + 1} sur ${wave.length} ` : ''}: ${BOSS_INTRO[kind]}`;
    }
    if (!wave && rt.level >= 2 && rt.level % 2 === 0 && s.lastBossLevel < rt.level && !s.boss && bossTime(rt, s.time)) {
      s.lastBossLevel = rt.level;
      const hp = bossHp('magma', rt.level);
      s.boss = { x: 360, y: BOSS_Y, vx: 110, hp, maxHp: hp, fireTimer: 1.5, invuln: 0 };
      fx.warn();
      rt.banner = 'BOSS DE PALIER : Roi Magma entre dans la caverne !';
    }

    const passiveParts: string[] = [];
    if (powerStacks > 0) passiveParts.push(`Puiss+${powerStacks}`);
    if (s.speedStacks > 0) passiveParts.push(`Vit+${s.speedStacks}`);
    if (s.fireRateStacks > 0) passiveParts.push(`Cad+${s.fireRateStacks}`);
    if (s.orbCount > 0) passiveParts.push(`Orbe×${s.orbCount}`);
    if (s.shield > 0) passiveParts.push(`Boucl×${s.shield}`);

    const extraTag =
      s.extraWeapons && s.extraWeapons.length > 0
        ? `+${s.extraWeapons.map((w) => WEAPON_LABELS[w].slice(0, 3)).join('+')}`
        : '';

    rt.metrics = [
      { label: 'Œufs', value: `${s.eggsRemaining}/5`, tone: s.eggsRemaining <= 2 ? 'warn' : 'good' },
      {
        label: 'Tir',
        value:
          s.weaponMode === 'normal'
            ? powerStacks >= 3
              ? 'Normal+'
              : WEAPON_LABELS.normal
            : `${WEAPON_LABELS[s.weaponMode]}${extraTag} N${s.weaponLevel} ${Math.ceil(s.weaponTimer)}s`,
        tone: s.weaponMode !== 'normal' || powerStacks >= 3 ? 'good' : 'normal',
      },
      ...(passiveParts.length > 0
        ? [{ label: 'Passifs', value: passiveParts.join(' · '), tone: 'good' as const }]
        : []),
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const bg = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
    bg.addColorStop(0, '#270909');
    bg.addColorStop(1, '#58120c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Narrow volcanic cavern side walls framing the active corridor
    const drawCavernWall = (side: 'left' | 'right') => {
      const wallW = DRAGON_MIN_X - 24;
      const baseX = side === 'left' ? 0 : ARCADE_W - wallW;
      ctx.fillStyle = '#1c0a0a';
      ctx.fillRect(baseX, 0, wallW, ARCADE_H);
      ctx.fillStyle = '#3b1512';
      ctx.beginPath();
      if (side === 'left') {
        ctx.moveTo(0, 0);
        ctx.lineTo(wallW + 6, 0);
        for (let step = 1, wy = 48; wy <= ARCADE_H; wy += 48, step++) {
          const jag = step % 2 === 0 ? 14 : -4;
          ctx.lineTo(wallW + jag, wy);
        }
        ctx.lineTo(0, ARCADE_H);
      } else {
        ctx.moveTo(ARCADE_W, 0);
        ctx.lineTo(ARCADE_W - wallW - 6, 0);
        for (let step = 1, wy = 48; wy <= ARCADE_H; wy += 48, step++) {
          const jag = step % 2 === 0 ? 14 : -4;
          ctx.lineTo(ARCADE_W - wallW - jag, wy);
        }
        ctx.lineTo(ARCADE_W, ARCADE_H);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(234, 88, 12, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    };
    drawCavernWall('left');
    drawCavernWall('right');

    // Magma floor & golden eggs nest
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, ARCADE_H - 36, ARCADE_W, 36);
    ctx.fillStyle = '#44403c';
    ctx.beginPath();
    ctx.ellipse(ARCADE_W / 2, ARCADE_H - 34, 175, 26, 0, Math.PI, 0);
    ctx.fill();
    for (let e = 0; e < s.eggsRemaining; e++) {
      drawDragonEggSprite(ctx, ARCADE_W / 2 - 76 + e * 38, ARCADE_H - 44);
    }

    // Power-up Orbs with crisp symbol + readable mini-label
    for (const bn of s.bonuses) {
      const vis = BONUS_VISUALS[bn.kind];
      ctx.save();
      ctx.translate(bn.x, bn.y);
      const pulse = 1 + Math.sin(s.time * 7) * 0.08;
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.fillStyle = `${vis.color}44`;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = vis.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#111827';
      ctx.font = 'bold 12px Andika, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(vis.symbol, 0, 1);
      ctx.restore();

      ctx.font = '800 9.5px Andika, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeText(vis.tag, 0, 24);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(vis.tag, 0, 24);
      ctx.restore();
    }

    // Fireballs by projectile type (scaled with fb.radius so wider shots look visibly larger)
    for (const fb of s.fireballs) {
      if (fb.kind === 'plasma') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, fb.radius + 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#67e8f9';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, fb.radius - 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ecfeff';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, Math.max(6, fb.radius * 0.48), 0, Math.PI * 2);
        ctx.fill();
      } else if (fb.kind === 'meteor') {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.42)';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, fb.radius + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, fb.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(fb.x - 3, fb.y - 3, Math.max(5, fb.radius * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else if (fb.kind === 'lightning') {
        ctx.fillStyle = 'rgba(192, 132, 252, 0.4)';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, fb.radius + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f3e8ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(fb.x, fb.y - fb.radius);
        ctx.lineTo(fb.x - 5, fb.y);
        ctx.lineTo(fb.x + 4, fb.y + 3);
        ctx.lineTo(fb.x - 2, fb.y + fb.radius);
        ctx.stroke();
      } else if (fb.kind === 'vortex') {
        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, fb.radius, s.time * 10, s.time * 10 + Math.PI * 1.45);
        ctx.stroke();
        ctx.fillStyle = '#ccfbf1';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, Math.max(5, fb.radius * 0.42), 0, Math.PI * 2);
        ctx.fill();
      } else if (fb.kind === 'phoenix') {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(fb.x, fb.y, Math.max(7, fb.radius * 0.65), Math.max(15, fb.radius * 1.25), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y + 6, Math.max(6, fb.radius * 0.5), 0, Math.PI * 2);
        ctx.fill();
      } else if (fb.kind === 'triple') {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, fb.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y - 2, Math.max(5, fb.radius * 0.55), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, fb.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(fb.x, fb.y + 5, Math.max(7, fb.radius * 0.68), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Threats
    for (const th of s.threats) {
      if (th.kind === 'stalactite') {
        drawStalactiteSprite(ctx, th.x, th.y);
      } else {
        drawGargoyleBatSprite(ctx, th.x, th.y, th.hp, s.time);
      }
      drawHelmet(ctx, th.x, th.y, th.armor);
    }

    // Speed wind streaks behind the dragon
    if (s.speedStacks > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(74, 222, 128, ${0.22 + s.speedStacks * 0.1})`;
      ctx.lineWidth = 2;
      for (let w = -1; w <= 1; w += 2) {
        ctx.beginPath();
        ctx.moveTo(s.x + w * 22, s.y + 12);
        ctx.lineTo(s.x + w * 28, s.y + 34 + s.speedStacks * 4);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Scale shield protective ring(s)
    if (s.shield > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.78)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 35, 0, Math.PI * 2);
      ctx.stroke();
      if (s.shield >= 2) {
        ctx.strokeStyle = 'rgba(167, 243, 208, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 41, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Orbiting guardian flame orbs
    if (s.orbCount > 0) {
      for (let k = 0; k < s.orbCount; k++) {
        const ang = s.orbitAngle + (k * Math.PI * 2) / s.orbCount;
        const ox = s.x + Math.cos(ang) * 46;
        const oy = s.y + Math.sin(ang) * 46;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.beginPath();
        ctx.arc(ox, oy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(ox, oy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Fire Imps
    for (const imp of s.imps ?? []) {
      drawFireImpMonsterSprite(ctx, imp.x, imp.y, imp.hp, s.time);
      drawHelmet(ctx, imp.x, imp.y, imp.armor);
    }
    for (const em of s.enemyEmbers ?? []) {
      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.arc(em.x, em.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(em.x, em.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Magma King Boss
    if (s.boss && s.boss.hp > 0) {
      const c = s.boss.charge;
      if (c?.phase === 'warn') {
        // la cible clignote là où il va foncer
        ctx.save();
        ctx.globalAlpha = 0.55 + Math.sin(s.time * 22) * 0.3;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 5;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.moveTo(s.boss.x, s.boss.y);
        ctx.lineTo(c.tx, c.ty);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(c.tx, c.ty, 46, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const shake = c?.phase === 'warn' ? Math.sin(s.time * 60) * 5 : 0;
      const kind = s.boss.kind ?? 'magma';
      ctx.save();
      if (s.boss.blink) ctx.globalAlpha = 0.25;
      BOSS_DRAW[kind](ctx, s.boss.x + shake, s.boss.y, s.boss.invuln, s.time);
      ctx.restore();
      if (s.boss.guard) {
        ctx.save();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2 + s.boss.guard;
        ctx.beginPath();
        ctx.arc(s.boss.x + shake, s.boss.y - 6, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      drawBossHealthBar(ctx, BOSS_NAME[kind], s.boss.hp, s.boss.maxHp, BOSS_COLOR[kind]);
    }

    // Level 2+: Baby Dragon Companion
    if (rt.level >= 2) {
      const bx = s.babyX ?? Math.max(40, s.x - 46);
      const by = s.babyY ?? Math.max(70, s.y + 10);
      if (s.babyBeam) {
        drawCompanionAssistBeam(ctx, bx, by, s.babyBeam.x, s.babyBeam.y, '#fde047', s.babyBeam.life / 0.32);
      }
      drawBabyDragonCompanionSprite(ctx, bx, by, s.time, (s.babyCooldown ?? 0) > 0.55);
      drawCompanionTag(ctx, bx, by - 20, 'Bébé Dragon', '#fde047');
    }

    drawMotionTrail(
      ctx,
      s.trail ?? [],
      s.weaponMode === 'phoenix' ? '#fde047' : s.weaponMode === 'plasma' ? '#38bdf8' : '#fb923c',
      7,
    );
    drawParticles(ctx, s.particles ?? []);

    // Dragon
    drawDragonSprite(ctx, s.x, s.y, s.invuln, s.time);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 8. LICORNE — Tisseuse d'Arc-en-Ciel (Ponts prisme, comètes & passifs)
 * ============================================================================ */
export type LicorneBonusKind = 'prism' | 'wings' | 'aura' | 'comet';

const LICORNE_BONUS_VIS: Record<LicorneBonusKind, { color: string; symbol: string; tag: string }> = {
  prism: { color: '#f472b6', symbol: '✦', tag: 'Prisme' },
  wings: { color: '#4ade80', symbol: '»', tag: 'Ailes+' },
  aura: { color: '#38bdf8', symbol: '🛡', tag: 'Aura' },
  comet: { color: '#facc15', symbol: '◎', tag: 'Comète' },
};

export interface LicorneState {
  y: number;
  vy: number;
  weaving: boolean;
  magic: number;
  prismTimer: number;
  wingsStacks: number;
  shield: number;
  cometTimer: number;
  combo: number;
  bonuses: Array<{ x: number; y: number; kind: LicorneBonusKind }>;
  popups: FloatingPopup[];
  bridges: Array<{ x: number; y: number; w: number }>;
  clouds: Array<{ x: number; y: number; w: number; storm: boolean }>;
  stars: Array<{ x: number; y: number; taken: boolean }>;
  boss: { x: number; y: number; hp: number; maxHp: number; invuln: number; beamCooldown: number } | null;
  prismBeams: Array<{ x: number; y: number; vx: number; vy: number }>;
  lastBossLevel: number;
  scrollSpeed: number;
  bridgeSpawnCooldown: number;
  invuln: number;
  time: number;
  whirlpools?: Array<{ x: number; y: number; r: number }>;
  shadowCrows?: Array<{ x: number; y: number; vx: number; vy: number }>;
  fairyX?: number;
  fairyY?: number;
  fairyZapCooldown?: number;
  fairyBeam?: { x: number; y: number; life: number } | null;
  trail?: Array<{ x: number; y: number }>;
  particles?: AnimParticle[];
  discoveredLevel?: number;
}

export const licorneEngine: ArcadeGameEngine<LicorneState> = {
  id: 'licorne',
  controlScheme: 'dpad-action',
  actionLabel: 'Tisser Pont',
  backdropColors: ['#581c87', '#1e1b4b'],
  instructions:
    'Garde le doigt posé pour tisser un pont arc-en-ciel. Attrape les étoiles.',
  createInitial: () => ({
    state: {
      y: 340,
      vy: 0,
      weaving: false,
      magic: 100,
      prismTimer: 0,
      wingsStacks: 0,
      shield: 0,
      cometTimer: 0,
      combo: 1,
      bonuses: [{ x: 460, y: 270, kind: 'comet' }],
      popups: [],
      bridges: [{ x: 60, y: 390, w: 260 }],
      clouds: [
        { x: 420, y: 400, w: 155, storm: false },
        { x: 640, y: 240, w: 110, storm: true },
      ],
      stars: [
        { x: 350, y: 310, taken: false },
        { x: 520, y: 330, taken: false },
        { x: 680, y: 360, taken: false },
      ],
      boss: null,
      prismBeams: [],
      lastBossLevel: 1,
      scrollSpeed: 145,
      bridgeSpawnCooldown: 0,
      invuln: 0,
      time: 0,
      whirlpools: [{ x: 520, y: 260, r: 34 }],
      shadowCrows: [],
      fairyX: 112,
      fairyY: 316,
      fairyZapCooldown: 0,
      fairyBeam: null,
      trail: [],
      particles: [],
      discoveredLevel: 1,
    },
    score: 0,
    lives: 4,
    maxLives: 4,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Maintenez Tisser Pont et attrapez les orbes célestes !',
    metrics: [
      { label: 'Magie', value: '100%' },
      { label: 'Étoiles', value: '0' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.invuln = Math.max(0, s.invuln - dt);
    s.prismTimer = Math.max(0, s.prismTimer - dt);
    s.cometTimer = Math.max(0, s.cometTimer - dt);
    s.bridgeSpawnCooldown = Math.max(0, s.bridgeSpawnCooldown - dt);
    s.whirlpools ??= [{ x: 520, y: 260, r: 34 }];
    s.shadowCrows ??= [];
    s.fairyX = s.fairyX ?? 112;
    s.fairyY = s.fairyY ?? s.y - 24;
    s.fairyZapCooldown = Math.max(0, (s.fairyZapCooldown ?? 0) - dt);
    if (s.fairyBeam) {
      s.fairyBeam.life -= dt;
      if (s.fairyBeam.life <= 0) s.fairyBeam = null;
    }
    s.trail ??= [];
    s.particles ??= [];
    s.discoveredLevel = s.discoveredLevel ?? 1;
    stepFloatingPopups(s.popups, dt);
    stepParticles(s.particles, dt);

    // Level 2+: Fairy Butterfly companion weaves stardust, regenerates magic & zaps nearby storm hazards
    if (rt.level >= 2) {
      s.magic = Math.min(100, s.magic + 12 * dt);
      const nearStar = s.stars.find((st) => !st.taken && st.x > 60 && st.x < 340);
      const targetFX = nearStar ? Math.min(230, nearStar.x) : 114 + Math.cos(s.time * 2.5) * 18;
      const targetFY = nearStar ? nearStar.y : s.y - 26 + Math.sin(s.time * 4.2) * 14;
      const flerp = Math.min(1, dt * 6);
      s.fairyX += (targetFX - s.fairyX) * flerp;
      s.fairyY += (targetFY - s.fairyY) * flerp;

      if (s.fairyZapCooldown <= 0) {
        const threatCloud = s.clouds.find((c) => c.storm && Math.hypot(c.x + c.w / 2 - s.fairyX!, c.y - s.fairyY!) < 150);
        const threatCrow = s.shadowCrows.find((cr) => Math.hypot(cr.x - s.fairyX!, cr.y - s.fairyY!) < 150);
        if (threatCrow) {
          s.fairyZapCooldown = 5.5;
          s.fairyBeam = { x: threatCrow.x, y: threatCrow.y, life: 0.42 };
          spawnParticles(s.particles, threatCrow.x, threatCrow.y, 7, { color: '#f9a8d4', kind: 'spark', speed: 110 });
          threatCrow.x = ARCADE_W + 140;
          rt.score += 140;
          fx.magic();
          s.popups.push({ x: s.fairyX, y: s.fairyY - 16, text: 'Fée +140!', color: '#f9a8d4', life: 1.0 });
        } else if (threatCloud) {
          s.fairyZapCooldown = 5.5;
          threatCloud.storm = false;
          const cx = threatCloud.x + threatCloud.w / 2;
          s.fairyBeam = { x: cx, y: threatCloud.y, life: 0.42 };
          spawnParticles(s.particles, cx, threatCloud.y, 7, { color: '#fde047', kind: 'spark', speed: 110 });
          rt.score += 150;
          fx.magic();
          s.popups.push({ x: cx, y: threatCloud.y - 16, text: 'Purifié +150!', color: '#f9a8d4', life: 1.0 });
        }
      }
    }

    const speed = s.scrollSpeed + rt.level * 10 + (s.prismTimer > 0 ? 35 : 0);
    const wingMult = 1 + s.wingsStacks * 0.14;

    if (input.up) s.vy -= 920 * wingMult * dt;
    if (input.down) s.vy += 580 * dt;
    if (!input.up && !input.down && input.pointerDown && input.pointerY !== null) {
      const diffY = input.pointerY - s.y;
      s.vy += Math.max(-920 * wingMult, Math.min(580, diffY * 4.5)) * dt;
    }

    const wasWeaving = s.weaving;
    s.weaving = (input.action || input.pointerDown) && (s.magic > 3 || s.prismTimer > 0);
    if (s.weaving) {
      if (!wasWeaving) fx.magic();
      if (s.prismTimer <= 0) {
        s.magic = Math.max(0, s.magic - 16 * dt);
      } else {
        s.magic = 100;
      }
      if (s.bridgeSpawnCooldown <= 0) {
        s.bridgeSpawnCooldown = 0.08;
        s.bridges.push({ x: 145, y: s.y + 18, w: s.prismTimer > 0 ? 78 : 54 });
        if (s.bridges.length > 42) s.bridges.shift();
      }
      s.vy *= Math.pow(0.25, dt);
    } else {
      s.magic = Math.min(100, s.magic + (28 + s.wingsStacks * 12) * dt);
      s.vy = Math.max(-360, Math.min(460, s.vy + 540 * dt));
    }

    const prevY = s.y;
    s.y += s.vy * dt;

    for (const pt of s.trail) pt.x -= speed * dt;
    s.trail.push({ x: 148, y: s.y });
    if (s.trail.length > 14) s.trail.shift();

    let grounded = false;
    if (s.vy >= 0) {
      for (const b of s.bridges) {
        if (155 >= b.x - 10 && 155 <= b.x + b.w + 10) {
          if (prevY <= b.y - 10 && s.y >= b.y - 18) {
            s.y = b.y - 18;
            s.vy = 0;
            grounded = true;
            break;
          }
        }
      }
      if (!grounded) {
        for (const c of s.clouds) {
          if (!c.storm && 155 >= c.x && 155 <= c.x + c.w) {
            if (prevY <= c.y - 8 && s.y >= c.y - 18) {
              s.y = c.y - 18;
              s.vy = 0;
              s.magic = Math.min(100, s.magic + 35 * dt);
              grounded = true;
              break;
            }
          }
        }
      }
    }

    if (s.y < 36) {
      s.y = 36;
      s.vy = Math.max(0, s.vy);
    }
    if (s.y > ARCADE_H - 18) {
      s.y = 260;
      s.vy = 0;
      s.magic = 100;
      s.combo = 1;
      rt.lives -= 1;
      fx.hit();
      rt.banner = 'Tissu céleste brisé — remontée !';
      if (rt.lives <= 0) {
        rt.status = 'gameover';
        rt.statusText = 'La licorne est tombée sous les nuages.';
        return;
      }
    }

    for (let i = s.bridges.length - 1; i >= 0; i--) {
      s.bridges[i].x -= speed * dt;
      if (s.bridges[i].x + s.bridges[i].w < -20) s.bridges.splice(i, 1);
    }

    // Collect celestial bonuses
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      bn.x -= speed * dt;
      if (Math.hypot(bn.x - 155, bn.y - s.y) < 42) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'prism') {
          s.prismTimer = Math.min(22, s.prismTimer + 12);
          s.magic = 100;
          rt.banner = 'Pont Prisme (12s) : magie infinie & éclairs neutralisés !';
          s.popups.push({ x: 155, y: s.y - 30, text: 'Prisme!', color: '#f472b6', life: 1.1 });
        } else if (bn.kind === 'wings') {
          if (s.wingsStacks < 3) {
            s.wingsStacks += 1;
            rt.banner = `Ailes Astrales ×${s.wingsStacks} : envol et magie régénérée !`;
            s.popups.push({ x: 155, y: s.y - 30, text: `Ailes+${s.wingsStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'aura') {
          if (s.shield < 2) {
            s.shield += 1;
            rt.banner = `Aura Étoilée ×${s.shield} : protège des orages !`;
            s.popups.push({ x: 155, y: s.y - 30, text: 'Aura!', color: '#38bdf8', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else {
          s.cometTimer = Math.min(24, s.cometTimer + 12);
          rt.banner = 'Comète Aimant (12s) : attire les étoiles & points ×2 !';
          s.popups.push({ x: 155, y: s.y - 30, text: 'Comète!', color: '#fde047', life: 1.1 });
        }
      } else if (bn.x < -50) {
        s.bonuses.splice(i, 1);
      }
    }

    for (const c of s.clouds) {
      c.x -= speed * dt;
      if (
        c.storm &&
        s.invuln <= 0 &&
        155 >= c.x + 16 &&
        155 <= c.x + c.w - 16 &&
        Math.abs(s.y - c.y) < 30
      ) {
        if (s.prismTimer > 0) {
          c.storm = false;
          rt.score += 150;
          fx.magic();
          s.popups.push({ x: c.x + c.w / 2, y: c.y - 16, text: 'Purifié +150!', color: '#f9a8d4', life: 1.0 });
        } else if (s.shield > 0) {
          s.shield -= 1;
          s.invuln = 1.5;
          if (fx.shield) fx.shield();
          else fx.warn();
          s.popups.push({ x: 155, y: s.y - 26, text: 'Aura!', color: '#38bdf8', life: 1.0 });
          rt.banner = 'Aura Étoilée a bloqué l’orage !';
        } else {
          s.invuln = 2.0;
          s.combo = 1;
          rt.lives -= 1;
          fx.hit();
          rt.banner = 'Éclair d’orage !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Les nuages d’orage ont arrêté votre course céleste.';
            return;
          }
        }
      }
      if (c.x + c.w < -40) {
        c.x = ARCADE_W + 60 + Math.random() * 140;
        c.y = 140 + Math.random() * 340;
        c.storm = Math.random() < 0.35;
      }
    }

    for (const st of s.stars) {
      st.x -= speed * dt;
      if (!st.taken) {
        const d = Math.hypot(st.x - 155, st.y - s.y);
        if (s.cometTimer > 0 && d < 180 && d > 1) {
          st.x += ((155 - st.x) / d) * 280 * dt;
          st.y += ((s.y - st.y) / d) * 280 * dt;
        }
        const starRadius = (s.cometTimer > 0 ? 54 : 36) + (rt.level >= 2 ? 16 : 0);
        const fairyGrab =
          rt.level >= 2 &&
          s.fairyX !== undefined &&
          s.fairyY !== undefined &&
          Math.hypot(st.x - s.fairyX, st.y - s.fairyY) < 46;
        if (Math.hypot(st.x - 155, st.y - s.y) < starRadius || fairyGrab) {
          st.taken = true;
          rt.count = (rt.count ?? 0) + 1;
          const pts = 100 * s.combo * (s.cometTimer > 0 ? 2 : 1);
          rt.score += pts;
          s.combo = Math.min(5, s.combo + 1);
          s.magic = Math.min(100, s.magic + 25);
          fx.bonus();
          spawnParticles(s.particles, st.x, st.y, 7, { color: fairyGrab ? '#f9a8d4' : '#fde047', kind: 'spark', speed: 105 });
          s.popups.push({ x: st.x, y: st.y - 16, text: fairyGrab ? `Fée +${pts}!` : `+${pts}!`, color: '#fde047', life: 0.9 });

          if (s.boss && s.boss.hp > 0) {
            const dxB = s.boss.x - 155;
            const dyB = s.boss.y - s.y;
            const dB = Math.max(1, Math.hypot(dxB, dyB));
            s.prismBeams.push({ x: 175, y: s.y, vx: (dxB / dB) * 520, vy: (dyB / dB) * 520 });
          }

          if (s.bonuses.length < 2 && Math.random() < 0.32) {
            const pool: LicorneBonusKind[] = ['prism', 'comet'];
            if (s.wingsStacks < 3) pool.push('wings');
            if (s.shield < 2) pool.push('aura');
            s.bonuses.push({
              x: ARCADE_W + 60,
              y: 140 + Math.random() * 300,
              kind: pool[Math.floor(Math.random() * pool.length)],
            });
          }
        }
      }
      if (st.x < -30) {
        if (!st.taken) s.combo = 1;
        st.x = ARCADE_W + 40 + Math.random() * 120;
        st.y = 120 + Math.random() * 340;
        st.taken = false;
      }
    }

    // Storm King Boss & Unicorn Prism Beams (even levels >= 2)
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      b.beamCooldown = Math.max(0, b.beamCooldown - dt);
      b.y = 260 + Math.sin(s.time * 1.7) * 115;
      if (s.prismTimer > 0 && b.beamCooldown <= 0) {
        b.beamCooldown = 1.25;
        const dxB = b.x - 155;
        const dyB = b.y - s.y;
        const dB = Math.max(1, Math.hypot(dxB, dyB));
        s.prismBeams.push({ x: 175, y: s.y, vx: (dxB / dB) * 520, vy: (dyB / dB) * 520 });
      }
    }
    for (let i = s.prismBeams.length - 1; i >= 0; i--) {
      const pb = s.prismBeams[i];
      pb.x += pb.vx * dt;
      pb.y += pb.vy * dt;
      if (s.boss && s.boss.hp > 0 && s.boss.invuln <= 0 && Math.hypot(pb.x - s.boss.x, pb.y - s.boss.y) < 48) {
        s.prismBeams.splice(i, 1);
        s.boss.hp -= 1;
        s.boss.invuln = 0.45;
        if (s.boss.hp <= 0) {
          rt.score += 700;
          s.lastBossLevel = Math.max(s.lastBossLevel, Math.floor(rt.score / 600) + 1);
          fx.win();
          s.popups.push({ x: s.boss.x, y: s.boss.y - 30, text: 'TEMPÊTE KO +700!', color: '#fde047', life: 1.4 });
          rt.banner = 'Roi Tempête dissipé (+700 pts) ! Arc-en-ciel rayonnant !';
          s.bonuses.push({ x: ARCADE_W - 70, y: 240, kind: 'prism' });
          s.boss = null;
        } else {
          rt.score += 200;
          if (fx.bossHit) fx.bossHit();
          else fx.magic();
          s.popups.push({ x: s.boss.x, y: s.boss.y - 30, text: `Rayon! (${s.boss.hp} PV)`, color: '#f472b6', life: 1.0 });
          rt.banner = `Rayon arc-en-ciel sur Roi Tempête (${s.boss.hp} PV) !`;
        }
      } else if (pb.x > ARCADE_W + 40 || pb.y < -40 || pb.y > ARCADE_H + 40) {
        s.prismBeams.splice(i, 1);
      }
    }

    // Level 2+: Sky Whirlpools swirl altitude gently
    if (rt.level >= 2) {
      for (const wp of s.whirlpools) {
        wp.x -= speed * 0.9 * dt;
        if (Math.hypot(wp.x - 155, wp.y - s.y) < wp.r + 14) {
          s.vy += Math.sin(s.time * 6) * 420 * dt;
        }
        if (wp.x < -50) {
          wp.x = ARCADE_W + 90 + Math.random() * 140;
          wp.y = 140 + Math.random() * 280;
        }
      }
    }

    // Level 3+: Shadow Crows patrol sky lanes
    const crowCap = rt.level >= 4 ? 2 : rt.level >= 3 ? 1 : 0;
    while (s.shadowCrows.length < crowCap) {
      s.shadowCrows.push({
        x: ARCADE_W + 80 + s.shadowCrows.length * 240,
        y: 160 + s.shadowCrows.length * 140,
        vx: -1.35,
        vy: 0,
      });
    }
    for (const cr of s.shadowCrows) {
      cr.x -= speed * 1.35 * dt;
      cr.y = Math.max(90, Math.min(460, cr.y + Math.sin(s.time * 4 + cr.x * 0.02) * 55 * dt));
      if (Math.hypot(cr.x - 155, cr.y - s.y) < 30) {
        if (s.prismTimer > 0) {
          cr.x = ARCADE_W + 140;
          rt.score += 140;
          fx.magic();
          s.popups.push({ x: 155, y: s.y - 26, text: 'Purifié +140!', color: '#f9a8d4', life: 1.0 });
        } else if (s.invuln <= 0) {
          if (s.shield > 0) {
            s.shield -= 1;
            s.invuln = 1.5;
            cr.x = ARCADE_W + 140;
            if (fx.shield) fx.shield();
            else fx.warn();
          } else {
            s.invuln = 2.0;
            s.combo = 1;
            rt.lives -= 1;
            fx.hit();
            rt.banner = 'Corbeau d’Ombre ! Tissez plus haut ou utilisez Prisme !';
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = 'Les corbeaux d’ombre ont arrêté votre vol céleste.';
              return;
            }
          }
        }
      }
      if (cr.x < -50) {
        cr.x = ARCADE_W + 80 + Math.random() * 140;
        cr.y = 130 + Math.random() * 310;
      }
    }

    rt.score += Math.round(speed * dt * 0.08);
    rt.level = levelNow(rt, Math.floor(rt.score / 600) + 1);
    if (rt.level > s.discoveredLevel) {
      s.discoveredLevel = rt.level;
      if (rt.level === 2) {
        rt.banner = 'Niveau 2 : Fée Papillon & Tourbillons Célestes débloqués !';
        s.popups.push({ x: 155, y: s.y - 36, text: 'Fée Papillon!', color: '#f9a8d4', life: 1.4 });
      } else if (rt.level === 3) {
        rt.banner = 'Niveau 3 : Corbeau d’Ombre traverse les cieux !';
      } else if (rt.level === 4 && s.whirlpools.length < 2) {
        s.whirlpools.push({ x: ARCADE_W + 120, y: 360, r: 34 });
        rt.banner = 'Niveau 4 : Double Tourbillons & Corbeaux !';
      }
    }
    if (rt.level >= 2 && rt.level % 2 === 0 && s.lastBossLevel < rt.level && !s.boss && bossTime(rt, rt.count ?? 0)) {
      s.lastBossLevel = rt.level;
      s.boss = { x: 605, y: 260, hp: 3, maxHp: 3, invuln: 0, beamCooldown: 0.9 };
      fx.warn();
      rt.banner = 'BOSS : Roi Tempête ! Attrapez 3 étoiles pour le purifier !';
    }

    const passives: string[] = [];
    if (s.prismTimer > 0) passives.push(`Prisme ${Math.ceil(s.prismTimer)}s`);
    if (s.cometTimer > 0) passives.push(`Comète ${Math.ceil(s.cometTimer)}s`);
    if (s.wingsStacks > 0) passives.push(`Ail+${s.wingsStacks}`);
    if (s.shield > 0) passives.push(`Aur×${s.shield}`);

    rt.metrics = [
      { label: 'Magie', value: s.prismTimer > 0 ? '∞' : `${Math.round(s.magic)}%`, tone: s.magic < 25 ? 'warn' : 'good' },
      { label: 'Combo', value: `×${s.combo}`, tone: s.combo > 1 ? 'good' : 'normal' },
      passives.length > 0
        ? { label: 'Bonus', value: passives.join(' · '), tone: 'good' }
        : { label: 'Ciel', value: grounded ? 'Porté' : 'Vol' },
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const sky = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
    sky.addColorStop(0, '#4c1d95');
    sky.addColorStop(0.55, '#a21caf');
    sky.addColorStop(1, '#f472b6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Rainbow bridges (smooth glowing capsules)
    const bands = ['#ef4444', '#f97316', '#fde047', '#22c55e', '#3b82f6', '#a855f7'];
    for (const b of s.bridges) {
      bands.forEach((col, idx) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y + idx * 3, b.w + 4, 3.4, 2);
        ctx.fill();
      });
    }

    // Clouds
    for (const c of s.clouds) {
      drawCloudSprite(ctx, c.x, c.y, c.w, c.storm, s.time);
    }

    // Celestial bonus orbs
    for (const bn of s.bonuses) {
      const vis = LICORNE_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.time, vis.color, vis.symbol, vis.tag);
    }

    // Stars
    for (const st of s.stars) {
      if (st.taken) continue;
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.rotate(s.time * 1.5);
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = i % 2 === 0 ? 13 : 5.5;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawSpeedStreaks(ctx, 155, s.y, s.wingsStacks, true, '244, 114, 182');
    if (s.prismTimer > 0) drawShieldAura(ctx, 155, s.y, 40, 1, '244, 114, 182');
    if (s.cometTimer > 0) drawShieldAura(ctx, 155, s.y, 44, 1, '250, 204, 21');
    drawShieldAura(ctx, 155, s.y, 34, s.shield, '56, 189, 248');

    // Level 2+: Sky Whirlpools & Shadow Crows
    if (rt.level >= 2) {
      for (const wp of s.whirlpools ?? []) {
        drawWhirlpoolSprite(ctx, wp.x, wp.y, wp.r, s.time);
      }
    }
    for (const cr of s.shadowCrows ?? []) {
      drawCrowMonsterSprite(ctx, cr.x, cr.y, -1, s.time);
    }

    // Prism Beams & Storm King Boss
    for (const pb of s.prismBeams) {
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(pb.x, pb.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (s.boss && s.boss.hp > 0) {
      drawStormKingBoss(ctx, s.boss.x, s.boss.y, s.boss.invuln, s.time);
      drawBossHealthBar(ctx, 'Roi Tempête', s.boss.hp, s.boss.maxHp, '#f472b6');
    }

    // Level 2+: Fairy Butterfly companion
    if (rt.level >= 2) {
      const fxX = s.fairyX ?? 112;
      const fxY = s.fairyY ?? s.y - 24;
      if (s.fairyBeam) {
        drawCompanionAssistBeam(ctx, fxX, fxY, s.fairyBeam.x, s.fairyBeam.y, '#f9a8d4', s.fairyBeam.life / 0.42);
      }
      drawFairyButterflySprite(ctx, fxX, fxY, s.time);
      drawCompanionTag(ctx, fxX, fxY - 22, 'Fée Papillon', '#f9a8d4');
    }

    drawMotionTrail(ctx, s.trail ?? [], s.prismTimer > 0 ? '#fde047' : '#f472b6', 6);
    drawParticles(ctx, s.particles ?? []);

    // Unicorn
    drawUnicornSprite(ctx, 155, s.y, s.invuln, s.time);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 9. CHOUETTE — Chasse au Clair de Lune (Piqué acoustique, combos & lunes)
 * ============================================================================ */
export type ChouetteBonusKind = 'feather' | 'moonlight' | 'shield' | 'hourglass';

const CHOUETTE_BONUS_VIS: Record<ChouetteBonusKind, { color: string; symbol: string; tag: string }> = {
  feather: { color: '#4ade80', symbol: '»', tag: 'Plume+' },
  moonlight: { color: '#facc15', symbol: '☾', tag: 'Lune' },
  shield: { color: '#38bdf8', symbol: '🛡', tag: 'Manteau' },
  hourglass: { color: '#fb7185', symbol: '⏱', tag: '+7s' },
};

export interface ChouetteState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  diving: boolean;
  featherStacks: number;
  moonlightTimer: number;
  shield: number;
  combo: number;
  bonuses: Array<{ x: number; y: number; kind: ChouetteBonusKind }>;
  popups: FloatingPopup[];
  preys: Array<{ x: number; rustlePhase: number; golden: boolean; alive: boolean }>;
  hawks: Array<{ x: number; y: number; vx: number; stunTimer: number }>;
  boss: { x: number; y: number; vx: number; hp: number; maxHp: number; invuln: number } | null;
  bossesDefeated: number;
  timer: number;
  catches: number;
  invuln: number;
  time: number;
  brambles?: Array<{ x: number; y: number; r: number }>;
  fireflyX?: number;
  fireflyY?: number;
  fireflyStunCooldown?: number;
  fireflyBeam?: { x: number; y: number; life: number } | null;
  trail?: Array<{ x: number; y: number }>;
  particles?: AnimParticle[];
  discoveredLevel?: number;
}

export const chouetteEngine: ArcadeGameEngine<ChouetteState> = {
  id: 'chouette',
  controlScheme: 'dpad-action',
  actionLabel: 'Battre des ailes',
  backdropColors: ['#0f172a', '#1e293b'],
  instructions:
    'Vole dans la nuit et pique vers le bas sur les cercles.',
  createInitial: () => ({
    state: {
      x: 360,
      y: 160,
      vx: 0,
      vy: 0,
      diving: false,
      featherStacks: 0,
      moonlightTimer: 0,
      shield: 0,
      combo: 1,
      bonuses: [{ x: 240, y: 210, kind: 'moonlight' }],
      popups: [],
      preys: [
        { x: 180, rustlePhase: 0, golden: false, alive: true },
        { x: 520, rustlePhase: 1.5, golden: true, alive: true },
      ],
      hawks: [{ x: 100, y: 310, vx: 120, stunTimer: 0 }],
      boss: null,
      bossesDefeated: 0,
      timer: 62,
      catches: 0,
      invuln: 0,
      time: 0,
      brambles: [{ x: 470, y: 390, r: 22 }],
      fireflyX: 392,
      fireflyY: 136,
      fireflyStunCooldown: 0,
      fireflyBeam: null,
      trail: [],
      particles: [],
      discoveredLevel: 1,
    },
    score: 0,
    lives: 5,
    maxLives: 5,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Piquez (Bas) sur les ondes au sol ou sur les rapaces d’en haut !',
    metrics: [
      { label: 'Prises', value: '0' },
      { label: 'Nuit', value: '62s' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.timer = Math.max(0, s.timer - dt);
    s.invuln = Math.max(0, s.invuln - dt);
    s.moonlightTimer = Math.max(0, s.moonlightTimer - dt);
    s.brambles ??= [{ x: 470, y: 390, r: 22 }];
    s.fireflyX = s.fireflyX ?? s.x + 32;
    s.fireflyY = s.fireflyY ?? s.y - 24;
    s.fireflyStunCooldown = Math.max(0, (s.fireflyStunCooldown ?? 0) - dt);
    if (s.fireflyBeam) {
      s.fireflyBeam.life -= dt;
      if (s.fireflyBeam.life <= 0) s.fireflyBeam = null;
    }
    s.trail ??= [];
    s.particles ??= [];
    s.discoveredLevel = s.discoveredLevel ?? 1;
    stepFloatingPopups(s.popups, dt);
    stepParticles(s.particles, dt);

    if (s.timer <= 0) {
      rt.status = 'gameover';
      rt.statusText = `Le jour se lève ! Tu as attrapé ${s.catches} proies.`;
      return;
    }

    const featherMult = 1 + s.featherStacks * 0.16;
    let dir = 0;
    if (input.left) dir -= 1;
    if (input.right) dir += 1;
    if (dir === 0 && input.pointerDown && input.pointerX !== null) {
      const diff = input.pointerX - s.x;
      if (Math.abs(diff) > 12) dir = Math.max(-1, Math.min(1, diff / 80));
    }
    s.vx += (dir * 265 * featherMult - s.vx) * 6 * dt;

    s.diving = input.down || (input.pointerDown && input.pointerY !== null && input.pointerY > s.y + 55);
    if (input.justAction || input.justUp || (input.justTap && input.tapY !== null && input.tapY <= s.y + 40)) {
      s.vy = -275 * featherMult;
      fx.jump();
    } else if (input.action || input.up || (input.pointerDown && input.pointerY !== null && input.pointerY < s.y - 35)) {
      s.vy = Math.max(-285 * featherMult, s.vy - 680 * featherMult * dt);
    } else if (s.diving) {
      s.vy = Math.min(560, s.vy + 1150 * dt);
    } else {
      s.vy = Math.min(110, s.vy + 220 * dt);
    }

    s.x = Math.max(36, Math.min(ARCADE_W - 36, s.x + s.vx * dt));
    s.y = Math.max(52, s.y + s.vy * dt);
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 10) s.trail.shift();

    // Level 2+: Firefly Guide illuminates direction of nearest prey & stuns rival hawks periodically
    if (rt.level >= 2) {
      let nearestPrey = s.preys.find((p) => p.alive) ?? null;
      let bestPDist = Infinity;
      for (const p of s.preys) {
        if (!p.alive) continue;
        const d = Math.abs(p.x - s.x);
        if (d < bestPDist) {
          bestPDist = d;
          nearestPrey = p;
        }
      }
      const guideDir = nearestPrey ? Math.sign(nearestPrey.x - s.x) * 34 : Math.cos(s.time * 2.5) * 32;
      const targetFxX = Math.max(32, Math.min(ARCADE_W - 32, s.x + guideDir));
      const targetFxY = Math.max(44, s.y - 26 + Math.sin(s.time * 3.5) * 8);
      const flerp = Math.min(1, dt * 7);
      s.fireflyX += (targetFxX - s.fireflyX) * flerp;
      s.fireflyY += (targetFxY - s.fireflyY) * flerp;

      if (s.fireflyStunCooldown <= 0) {
        const nearHawk = s.hawks.find(
          (hk) => hk.stunTimer <= 0 && (Math.hypot(hk.x - s.fireflyX!, hk.y - s.fireflyY!) < 110 || Math.hypot(hk.x - s.x, hk.y - s.y) < 105),
        );
        if (nearHawk) {
          s.fireflyStunCooldown = 7.5;
          nearHawk.stunTimer = 3.2;
          s.fireflyBeam = { x: nearHawk.x, y: nearHawk.y, life: 0.45 };
          rt.score += 120;
          fx.bonus();
          spawnParticles(s.particles, nearHawk.x, nearHawk.y, 7, { color: '#fde047', kind: 'spark', speed: 105 });
          s.popups.push({ x: nearHawk.x, y: nearHawk.y - 18, text: 'Flash Luciole +120!', color: '#fde047', life: 1.0 });
        }
      }
    }

    const maybeSpawnBonus = (x: number, y: number) => {
      if (s.bonuses.length >= 2) return;
      if (Math.random() > 0.45) return;
      const pool: ChouetteBonusKind[] = ['moonlight', 'hourglass'];
      if (s.featherStacks < 3) pool.push('feather');
      if (s.shield < 2) pool.push('shield');
      s.bonuses.push({
        x: Math.max(70, Math.min(ARCADE_W - 70, x)),
        y: Math.max(120, Math.min(430, y)),
        kind: pool[Math.floor(Math.random() * pool.length)],
      });
    };

    // Collect nocturnal orbs
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      if (Math.hypot(bn.x - s.x, bn.y - s.y) < 40) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'feather') {
          if (s.featherStacks < 3) {
            s.featherStacks += 1;
            rt.banner = `Plume Silencieuse ×${s.featherStacks} : vol plus rapide !`;
            s.popups.push({ x: s.x, y: s.y - 26, text: `Plume+${s.featherStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'moonlight') {
          s.moonlightTimer = Math.min(22, s.moonlightTimer + 12);
          for (const pr of s.preys) pr.golden = true;
          rt.banner = 'Clair de Lune (12s) : proies dorées & portée doublée !';
          s.popups.push({ x: s.x, y: s.y - 26, text: 'Clair de Lune!', color: '#fde047', life: 1.1 });
        } else if (bn.kind === 'shield') {
          if (s.shield < 2) {
            s.shield += 1;
            rt.banner = `Manteau Hibou ×${s.shield} activé !`;
            s.popups.push({ x: s.x, y: s.y - 26, text: 'Manteau!', color: '#38bdf8', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else {
          s.timer = Math.min(78, s.timer + 7);
          rt.score += 60;
          rt.banner = 'Sablier de Nuit : +7s et +135 pts !';
          s.popups.push({ x: s.x, y: s.y - 26, text: '+7s!', color: '#fda4af', life: 1.1 });
        }
      }
    }

    // Forest floor catch check
    if (s.y >= 545) {
      let hitPrey = false;
      const catchWidth = (s.moonlightTimer > 0 ? 72 : 46) + (rt.level >= 2 ? 16 : 0);
      for (const pr of s.preys) {
        if (pr.alive && Math.abs(pr.x - s.x) < catchWidth) {
          pr.alive = false;
          hitPrey = true;
          s.catches += 1;
          const pts = (pr.golden ? 220 : 120) * s.combo * (s.moonlightTimer > 0 ? 2 : 1);
          rt.score += pts;
          const streak = s.combo;
          s.combo = Math.min(4, s.combo + 1);
          if (streak > 1 && fx.combo) fx.combo(streak);
          else fx.bonus();
          spawnParticles(s.particles, pr.x, 545, 7, { color: pr.golden ? '#fde047' : '#e2e8f0', kind: pr.golden ? 'spark' : 'feather', speed: 110 });
          s.popups.push({ x: pr.x, y: 515, text: `+${pts}!`, color: pr.golden ? '#fde047' : '#e2e8f0', life: 1.1 });
          rt.banner = pr.golden
            ? `Luciole dorée ! +${pts} pts (Combo ×${s.combo - 1})`
            : `Piqué silencieux +${pts} pts !`;
          maybeSpawnBonus(pr.x, 220 + Math.random() * 140);
          pr.x = 70 + Math.random() * (ARCADE_W - 140);
          pr.golden = s.moonlightTimer > 0 || Math.random() < 0.35;
          pr.alive = true;
          break;
        }
      }
      if (!hitPrey) {
        s.combo = 1;
        s.timer = Math.max(0, s.timer - 2);
        fx.warn();
        s.popups.push({ x: s.x, y: 515, text: 'Raté -2s', color: '#f87171', life: 0.9 });
        rt.banner = 'Piqué manqué (-2s) ! Visez les ondes au sol.';
      }
      s.y = 540;
      s.vy = -340;
    }

    for (const pr of s.preys) {
      pr.rustlePhase += dt * 4.5;
    }

    for (const hk of s.hawks) {
      if (hk.stunTimer > 0) {
        hk.stunTimer = Math.max(0, hk.stunTimer - dt);
        continue;
      }
      hk.x += hk.vx * dt;
      if (hk.x < 40 || hk.x > ARCADE_W - 40) hk.vx *= -1;
      if (Math.hypot(hk.x - s.x, hk.y - s.y) < 30) {
        // Diving onto a hawk from above stuns it for bonus points!
        if (s.diving && s.vy > 180 && s.y < hk.y + 8) {
          hk.stunTimer = 4.0;
          s.vy = -280;
          const pts = 160 * s.combo;
          rt.score += pts;
          fx.bonus();
          s.popups.push({ x: hk.x, y: hk.y - 20, text: `Rapace KO +${pts}!`, color: '#fde047', life: 1.1 });
          rt.banner = `Piqué aérien ! Rapace étourdi (+${pts} pts)`;
          maybeSpawnBonus(hk.x, hk.y - 40);
        } else if (s.invuln <= 0) {
          if (s.shield > 0) {
            s.shield -= 1;
            s.invuln = 1.6;
            hk.stunTimer = 2.5;
            if (fx.shield) fx.shield();
            else fx.warn();
            s.popups.push({ x: s.x, y: s.y - 24, text: 'Manteau!', color: '#38bdf8', life: 1.0 });
            rt.banner = 'Manteau Hibou a repoussé le rapace !';
          } else {
            s.invuln = 2.0;
            s.combo = 1;
            rt.lives -= 1;
            fx.hit();
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = 'Un rapace rival vous a surpris dans la nuit !';
              return;
            }
          }
        }
      }
    }

    // Royal Eagle Boss (spawns every 4 catches)
    if (s.catches >= 4 && !s.boss && s.bossesDefeated < (rt.goal ? 1 : Math.floor(s.catches / 4)) && bossTime(rt, s.catches)) {
      s.boss = { x: 120, y: 235, vx: 135, hp: 3, maxHp: 3, invuln: 0 };
      fx.warn();
      rt.banner = 'BOSS : Aigle Royal ! Piquez (Bas) sur sa tête 3 fois !';
    }
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      b.x += b.vx * dt;
      if (b.x < 70 || b.x > ARCADE_W - 70) b.vx *= -1;
      b.y = 235 + Math.sin(s.time * 2.2) * 35;

      if (Math.hypot(b.x - s.x, b.y - s.y) < 42) {
        if (s.diving && s.vy > 180 && s.y < b.y + 18 && b.invuln <= 0) {
          b.hp -= 1;
          b.invuln = 0.6;
          s.vy = -290;
          if (b.hp <= 0) {
            s.bossesDefeated += 1;
            rt.score += 600;
            s.timer = Math.min(78, s.timer + 8);
            fx.win();
            s.popups.push({ x: b.x, y: b.y - 24, text: 'AIGLE KO +600!', color: '#fde047', life: 1.4 });
            rt.banner = 'Aigle Royal vaincu (+600 pts, +8s) !';
            s.bonuses.push({ x: b.x, y: b.y, kind: 'moonlight' });
            s.boss = null;
          } else {
            rt.score += 200;
            if (fx.bossHit) fx.bossHit();
            else fx.good();
            s.popups.push({ x: b.x, y: b.y - 24, text: `Piqué! (${b.hp} PV)`, color: '#fb923c', life: 1.0 });
            rt.banner = `Piqué sur l’Aigle Royal ! Encore ${b.hp} coup(s) !`;
          }
        } else if (b.invuln <= 0 && s.invuln <= 0) {
          if (s.shield > 0) {
            s.shield -= 1;
            s.invuln = 1.6;
            if (fx.shield) fx.shield();
            else fx.warn();
            s.popups.push({ x: s.x, y: s.y - 24, text: 'Manteau!', color: '#38bdf8', life: 1.0 });
          } else {
            s.invuln = 2.0;
            s.combo = 1;
            rt.lives -= 1;
            fx.hit();
            rt.banner = 'Piquez depuis le haut sur l’Aigle Royal !';
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = 'L’Aigle Royal domine le ciel nocturne !';
              return;
            }
          }
        }
      }
    }

    // Level 2+: Thorny Brambles floating in night canopy
    if (rt.level >= 2) {
      for (let i = 0; i < s.brambles.length; i++) {
        const br = s.brambles[i];
        br.y = Math.max(240, Math.min(470, br.y + Math.sin(s.time * 1.8 + i * 2) * 18 * dt));
        if (Math.hypot(br.x - s.x, br.y - s.y) < br.r + 16) {
          if (s.diving && s.vy > 180) {
            s.vy = -230;
            fx.good();
          } else if (s.invuln <= 0) {
            if (s.shield > 0) {
              s.shield -= 1;
              s.invuln = 1.6;
              if (fx.shield) fx.shield();
              else fx.warn();
            } else {
              s.invuln = 1.8;
              s.combo = 1;
              s.vy = -190;
              rt.lives -= 1;
              fx.hit();
              rt.banner = 'Ronce épineuse ! Piquez pour rebondir au-dessus !';
              if (rt.lives <= 0) {
                rt.status = 'gameover';
                rt.statusText = 'Les ronces nocturnes ont arrêté la chouette !';
                return;
              }
            }
          }
        }
      }
    }

    rt.level = levelNow(rt, Math.floor(s.catches / 4) + 1);
    if (rt.level > s.discoveredLevel) {
      s.discoveredLevel = rt.level;
      if (rt.level === 2) {
        rt.banner = 'Niveau 2 : Luciole Guide & Branches Épineuses débloquées !';
        s.popups.push({ x: s.x, y: s.y - 32, text: 'Luciole Guide!', color: '#fde047', life: 1.4 });
      } else if (rt.level === 3 && s.hawks.length < 2) {
        s.hawks.push({ x: 600, y: 215, vx: -145, stunTimer: 0 });
        rt.banner = 'Niveau 3 : 2e Rapace nocturne patrouille dans les cieux !';
      } else if (rt.level >= 4 && s.brambles.length < 2) {
        s.brambles.push({ x: 240, y: 325, r: 22 });
      }
    }
    const passives: string[] = [];
    if (s.moonlightTimer > 0) passives.push(`Lune ${Math.ceil(s.moonlightTimer)}s`);
    if (s.featherStacks > 0) passives.push(`Plm+${s.featherStacks}`);
    if (s.shield > 0) passives.push(`Mant×${s.shield}`);

    rt.metrics = [
      { label: 'Prises', value: `${s.catches} · ×${s.combo}`, tone: 'good' },
      { label: 'Nuit', value: `${Math.ceil(s.timer)}s`, tone: s.timer < 12 ? 'warn' : 'normal' },
      ...(passives.length > 0 ? [{ label: 'Bonus', value: passives.join(' · '), tone: 'good' as const }] : []),
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const sky = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
    sky.addColorStop(0, '#09111f');
    sky.addColorStop(1, '#1e293b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Moon
    ctx.fillStyle = s.moonlightTimer > 0 ? '#fde047' : '#fef9c3';
    ctx.beginPath();
    ctx.arc(110, 90, s.moonlightTimer > 0 ? 40 : 32, 0, Math.PI * 2);
    ctx.fill();

    // Pine silhouettes & floor
    ctx.fillStyle = '#14241c';
    ctx.fillRect(0, 565, ARCADE_W, 75);

    // Acoustic rustle rings on forest floor
    for (const pr of s.preys) {
      const pulse = (Math.sin(pr.rustlePhase) + 1) * 0.5;
      ctx.strokeStyle = pr.golden ? 'rgba(253, 224, 71, 0.7)' : 'rgba(148, 163, 184, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(pr.x, 565, 16 + pulse * 18, 6 + pulse * 5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = pr.golden ? '#fde047' : '#cbd5e1';
      ctx.beginPath();
      ctx.arc(pr.x, 560, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nocturnal bonus orbs
    for (const bn of s.bonuses) {
      const vis = CHOUETTE_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.time, vis.color, vis.symbol, vis.tag);
    }

    // Rival hawks (faded while stunned)
    for (const hk of s.hawks) {
      ctx.save();
      if (hk.stunTimer > 0) ctx.globalAlpha = 0.35;
      drawHawkSprite(ctx, hk.x, hk.y, hk.vx, s.time);
      ctx.restore();
    }

    drawSpeedStreaks(ctx, s.x, s.y, s.featherStacks, true, '74, 222, 128');
    if (s.moonlightTimer > 0) drawShieldAura(ctx, s.x, s.y, 40, 1, '250, 204, 21');
    drawShieldAura(ctx, s.x, s.y, 33, s.shield, '56, 189, 248');

    // Royal Eagle Boss
    if (s.boss && s.boss.hp > 0) {
      drawRoyalEagleBoss(ctx, s.boss.x, s.boss.y, s.boss.vx, s.boss.invuln, s.time);
      drawBossHealthBar(ctx, 'Aigle Royal', s.boss.hp, s.boss.maxHp, '#f59e0b');
    }

    // Level 2+: Thorny brambles & Guide Firefly
    if (rt.level >= 2) {
      for (const br of s.brambles ?? []) {
        drawThornyBrambleSprite(ctx, br.x, br.y, br.r);
      }
      const fxX = s.fireflyX ?? s.x + Math.cos(s.time * 2.5) * 32;
      const fxY = s.fireflyY ?? s.y - 24;
      if (s.fireflyBeam) {
        drawCompanionAssistBeam(ctx, fxX, fxY, s.fireflyBeam.x, s.fireflyBeam.y, '#fde047', s.fireflyBeam.life / 0.45);
      }
      drawFireflyCompanionSprite(ctx, fxX, fxY, s.time);
      drawCompanionTag(ctx, fxX, fxY - 18, 'Luciole', '#fde047');
    }

    drawMotionTrail(ctx, s.trail ?? [], s.moonlightTimer > 0 ? '#fde047' : '#94a3b8', 5);
    drawParticles(ctx, s.particles ?? []);

    // Owl
    drawOwlSprite(ctx, s.x, s.y, s.diving, s.invuln, s.time);
    drawFloatingPopups(ctx, s.popups);
  },
};
