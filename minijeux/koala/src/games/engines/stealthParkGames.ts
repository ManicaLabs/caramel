import { bossTime, levelNow } from '../levels';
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
  drawAlphaHyenaBoss,
  drawGuardTomCatBoss,
  drawMegaMoleBoss,
} from '../bossSprites';
import {
  drawBoneSprite,
  drawCatSprite,
  drawDogTopDownSprite,
  drawFrisbeeSprite,
  drawGazelleSprite,
  drawHyenaSprite,
  drawLionCubSprite,
  drawLionTopDownSprite,
  drawMouseSprite,
  drawSquirrelSprite,
} from '../sprites';
import {
  drawCompanionAssistBeam,
  drawCompanionTag,
  drawCrowMonsterSprite,
  drawElectricSparkPadSprite,
  drawHedgehogMonsterSprite,
  drawKittenCompanionSprite,
  drawLionessCompanionSprite,
  drawMudPuddleSprite,
  drawPuppyCompanionSprite,
  drawThornyBrambleSprite,
  drawVultureMonsterSprite,
} from '../levelElements';

/* ============================================================================
 * 1. CHAT — Chat sur les Toits (Furtivité nocturne, combos & gadgets de voleur)
 * ============================================================================ */
export type ChatBonusKind = 'cape' | 'boots' | 'magnet' | 'milk';

const CHAT_BONUS_VIS: Record<ChatBonusKind, { color: string; symbol: string; tag: string }> = {
  cape: { color: '#a855f7', symbol: '☾', tag: 'Cape' },
  boots: { color: '#4ade80', symbol: '»', tag: 'Agilité+' },
  magnet: { color: '#facc15', symbol: '◎', tag: 'Aimant' },
  milk: { color: '#fb7185', symbol: '♥', tag: 'Lait' },
};

export interface ChatState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: -1 | 1;
  onGround: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  crouching: boolean;
  hiddenInShadow: boolean;
  suspicion: number; // 0..100
  invuln: number;
  caughtMice: number;
  capeTimer: number;
  bootsStacks: number;
  magnetTimer: number;
  combo: number;
  comboTimer: number;
  bonuses: Array<{ x: number; y: number; kind: ChatBonusKind }>;
  popups: FloatingPopup[];
  platforms: Array<{ x: number; y: number; w: number; h: number }>;
  chimneys: Array<{ x: number; y: number; w: number; h: number }>;
  spotlights: Array<{ x: number; baseAngle: number; speed: number; range: number; width: number }>;
  mice: Array<{ x: number; y: number; vx: number; minX: number; maxX: number; alive: boolean; golden: boolean }>;
  crow?: { x: number; y: number; vx: number; minX: number; maxX: number; stunned: number } | null;
  sparkPads?: Array<{ x: number; y: number; phase: number }>;
  kitten?: { x: number; y: number; facing: -1 | 1; cooldown: number; trail?: Array<{ x: number; y: number }>; dashing?: boolean };
  particles?: AnimParticle[];
  boss: { x: number; y: number; vx: number; hp: number; maxHp: number; invuln: number; sweepAngle: number } | null;
  time: number;
}

function buildChatLevel(
  level: number,
): Pick<ChatState, 'platforms' | 'chimneys' | 'spotlights' | 'mice' | 'bonuses' | 'crow' | 'sparkPads' | 'boss'> {
  const platforms = [
    { x: 0, y: 540, w: 320, h: 100 },
    { x: 370, y: 510, w: 350, h: 130 },
    { x: 60, y: 425, w: 250, h: 20 },
    { x: 350, y: 390, w: 265, h: 20 },
    { x: 145, y: 280, w: 445, h: 20 },
    { x: 500, y: 175, w: 195, h: 18 },
  ];
  const chimneys = [
    { x: 140, y: 472, w: 46, h: 68 },
    { x: 485, y: 442, w: 48, h: 68 },
    { x: 240, y: 212, w: 46, h: 68 },
    { x: 435, y: 322, w: 44, h: 68 },
  ];
  const spotlights = [
    { x: 240, baseAngle: 0.4, speed: 0.58 + level * 0.09, range: 280, width: 0.21 },
    { x: 560, baseAngle: -0.5, speed: -0.68 - level * 0.09, range: 295, width: 0.2 },
  ];
  if (level >= 3) {
    spotlights.push({ x: 380, baseAngle: 0.1, speed: 0.85 + level * 0.08, range: 240, width: 0.19 });
  }
  const mice = [
    { x: 110, y: 411, vx: 45 + level * 5, minX: 80, maxX: 290, alive: true, golden: false },
    { x: 430, y: 376, vx: -50 - level * 5, minX: 365, maxX: 595, alive: true, golden: false },
    { x: 320, y: 266, vx: 55 + level * 6, minX: 165, maxX: 570, alive: true, golden: false },
    { x: 590, y: 161, vx: 40, minX: 520, maxX: 675, alive: true, golden: true },
    { x: 610, y: 496, vx: -48 - level * 4, minX: 390, maxX: 695, alive: true, golden: false },
  ];
  const bonusKinds: ChatBonusKind[] = ['cape', 'boots', 'magnet', 'milk'];
  const bonuses: ChatState['bonuses'] = [
    { x: 205, y: 395, kind: bonusKinds[(level - 1) % bonusKinds.length] },
    { x: 395, y: 250, kind: bonusKinds[level % bonusKinds.length] },
  ];
  const crow =
    level >= 2
      ? { x: 240, y: 242, vx: 95 + level * 10, minX: 155, maxX: 575, stunned: 0 }
      : null;
  const sparkPads: Array<{ x: number; y: number; phase: number }> =
    level >= 3
      ? [
          { x: 225, y: 425, phase: 0 },
          { x: 480, y: 280, phase: 1.8 },
        ]
      : [];
  const boss =
    level % 2 === 0
      ? {
          x: 540,
          y: 510,
          vx: -(72 + Math.min(45, level * 5)),
          hp: 3,
          maxHp: 3,
          invuln: 0,
          sweepAngle: -Math.PI * 0.65,
        }
      : null;
  return { platforms, chimneys, spotlights, mice, bonuses, crow, sparkPads, boss };
}

export const chatEngine: ArcadeGameEngine<ChatState> = {
  id: 'chat',
  controlScheme: 'dpad-action',
  actionLabel: 'Sauter',
  backdropColors: ['#0f172a', '#1e1b4b'],
  instructions:
    'Cours et saute sur les toits. Cache-toi des lumières et attrape les souris.',
  createInitial: () => {
    const lvl = buildChatLevel(1);
    return {
      state: {
        x: 70,
        y: 540,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: true,
        coyoteTimer: 0.11,
        jumpBufferTimer: 0,
        crouching: false,
        hiddenInShadow: false,
        suspicion: 0,
        invuln: 0,
        caughtMice: 0,
        capeTimer: 0,
        bootsStacks: 0,
        magnetTimer: 0,
        combo: 1,
        comboTimer: 0,
        kitten: { x: 44, y: 540, facing: 1, cooldown: 0, trail: [], dashing: false },
        particles: [],
        popups: [],
        time: 0,
        ...lvl,
      },
      score: 0,
      lives: 4,
      maxLives: 4,
      level: 1,
      status: 'playing',
      statusText: '',
      banner: 'Nuit 1 · Attrapez les orbes et enchaînez les souris !',
      metrics: [
        { label: 'Souris', value: '0/5' },
        { label: 'Alerte', value: '0%' },
      ],
    };
  },
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.invuln = Math.max(0, s.invuln - dt);
    s.capeTimer = Math.max(0, s.capeTimer - dt);
    s.magnetTimer = Math.max(0, s.magnetTimer - dt);
    s.particles = s.particles ?? [];
    stepParticles(s.particles, dt);
    if (s.comboTimer > 0) {
      s.comboTimer = Math.max(0, s.comboTimer - dt);
      if (s.comboTimer === 0) s.combo = 1;
    }
    stepFloatingPopups(s.popups, dt);

    s.coyoteTimer = s.onGround ? 0.11 : Math.max(0, s.coyoteTimer - dt);
    s.jumpBufferTimer = Math.max(0, s.jumpBufferTimer - dt);
    if (input.justAction || input.justUp || input.swipeDir === 'up') {
      s.jumpBufferTimer = 0.12;
    }

    s.crouching = (input.down || input.swipeDir === 'down') && s.onGround;
    const speedMult = 1 + s.bootsStacks * 0.16;
    const speed = (s.crouching ? 115 : 235) * speedMult;
    let dir = 0;
    if (input.left) dir -= 1;
    if (input.right) dir += 1;
    if (dir === 0 && input.pointerDown && input.pointerX !== null) {
      const diff = input.pointerX - s.x;
      if (Math.abs(diff) > 16) dir = diff < 0 ? -1 : 1;
    }
    if (dir !== 0) s.facing = dir < 0 ? -1 : 1;
    s.vx = dir * speed;

    if (s.jumpBufferTimer > 0 && s.coyoteTimer > 0) {
      s.vy = -(630 + s.bootsStacks * 22);
      s.onGround = false;
      s.coyoteTimer = 0;
      s.jumpBufferTimer = 0;
      spawnParticles(s.particles!, s.x, s.y, 5, { color: '#cbd5e1', kind: 'dust', speed: 65, size: 4, life: 0.38 });
      fx.jump();
    }

    const prevY = s.y;
    const fallSpeed = s.vy;
    const wasOnGround = s.onGround;
    s.vy = Math.min(720, s.vy + 1180 * dt);
    s.x = Math.max(24, Math.min(ARCADE_W - 24, s.x + s.vx * dt));
    s.y += s.vy * dt;

    s.onGround = false;
    if (s.vy >= 0) {
      for (const p of s.platforms) {
        if (s.x >= p.x - 10 && s.x <= p.x + p.w + 10) {
          if (prevY <= p.y + 8 && s.y >= p.y) {
            s.y = p.y;
            s.vy = 0;
            s.onGround = true;
            if (!wasOnGround && fallSpeed > 180) {
              spawnParticles(s.particles!, s.x, s.y, 6, { color: '#94a3b8', kind: 'dust', speed: 75, size: 4, life: 0.4 });
              fx.land?.();
            }
            break;
          }
        }
      }
    }
    if (s.y > ARCADE_H + 30) {
      s.x = 70;
      s.y = 540;
      s.vy = 0;
      s.combo = 1;
      rt.lives -= 1;
      fx.hit();
      if (rt.lives <= 0) {
        rt.status = 'gameover';
        rt.statusText = 'Vous avez glissé du toit !';
        return;
      }
    }

    // Collect rooftop bonuses
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      if (Math.hypot(bn.x - s.x, bn.y - (s.y - 18)) < 38) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'cape') {
          s.capeTimer = Math.min(20, s.capeTimer + 10);
          s.suspicion = 0;
          rt.banner = 'Cape d’Ombre activée : invisible aux projecteurs (10s) !';
          s.popups.push({ x: s.x, y: s.y - 34, text: 'Cape Ombre!', color: '#d8b4fe', life: 1.1 });
        } else if (bn.kind === 'boots') {
          if (s.bootsStacks < 3) {
            s.bootsStacks += 1;
            rt.banner = `Agilité Féline ×${s.bootsStacks} : course et saut boostés !`;
            s.popups.push({ x: s.x, y: s.y - 34, text: `Agilité+${s.bootsStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
            s.popups.push({ x: s.x, y: s.y - 34, text: '+195!', color: '#4ade80', life: 1.0 });
          }
        } else if (bn.kind === 'magnet') {
          s.magnetTimer = Math.min(22, s.magnetTimer + 12);
          rt.banner = 'Aimant à Souris activé (12s) : portée + score doublés !';
          s.popups.push({ x: s.x, y: s.y - 34, text: 'Aimant!', color: '#fde047', life: 1.1 });
        } else {
          if (rt.lives < rt.maxLives) {
            rt.lives = Math.min(rt.maxLives, rt.lives + 1);
            rt.banner = 'Lait Doré : +1 vie et +75 pts !';
            s.popups.push({ x: s.x, y: s.y - 34, text: '+1 Vie!', color: '#fda4af', life: 1.1 });
          } else {
            rt.score += 125;
            rt.banner = 'Lait Doré : +200 pts !';
            s.popups.push({ x: s.x, y: s.y - 34, text: '+200!', color: '#fda4af', life: 1.1 });
          }
        }
      }
    }

    // Check chimney cover stealth or shadow cape
    s.hiddenInShadow =
      s.capeTimer > 0 ||
      (s.crouching &&
        s.chimneys.some(
          (c) => s.x >= c.x - 8 && s.x <= c.x + c.w + 8 && Math.abs(s.y - (c.y + c.h)) < 16,
        ));

    // Spotlight detection
    let spotted = false;
    if (!s.hiddenInShadow && s.invuln <= 0) {
      for (const sp of s.spotlights) {
        const angle = Math.PI * 0.5 + Math.sin(s.time * sp.speed + sp.baseAngle) * 0.72;
        const dx = s.x - sp.x;
        const dy = s.y - 18 - 40;
        const dist = Math.hypot(dx, dy);
        if (dist <= sp.range) {
          const pAngle = Math.atan2(dy, dx);
          if (Math.abs(pAngle - angle) < sp.width) {
            spotted = true;
            break;
          }
        }
      }
    }

    if (spotted) {
      s.suspicion = Math.min(100, s.suspicion + 65 * dt);
      if (s.suspicion >= 100) {
        s.suspicion = 0;
        s.combo = 1;
        s.invuln = 2.2;
        rt.lives -= 1;
        fx.hit();
        rt.banner = 'Oups, repéré par la lumière ! Cache-toi près des cheminées.';
        if (rt.lives <= 0) {
          rt.status = 'gameover';
          rt.statusText = 'Les gardiens des toits t’ont repéré !';
          return;
        }
      }
    } else {
      s.suspicion = Math.max(0, s.suspicion - 42 * dt);
    }

    // Level 2+: Kitten companion chases nearby mice or leaps along behind Cat
    const kit = s.kitten ?? { x: s.x - 28, y: s.y, facing: s.facing, cooldown: 0, trail: [], dashing: false };
    s.kitten = kit;
    kit.cooldown = Math.max(0, kit.cooldown - dt);
    const chaseMouse =
      rt.level >= 2 && kit.cooldown <= 0
        ? s.mice.find((m) => m.alive && Math.hypot(m.x - s.x, m.y - s.y) < 190)
        : undefined;
    const targetKitX = chaseMouse ? chaseMouse.x : s.x - s.facing * 28;
    const targetKitY = chaseMouse ? chaseMouse.y + 8 : s.y;
    const kitLerp = chaseMouse ? Math.min(1, 9.5 * dt) : Math.min(1, 6.2 * dt);
    kit.dashing = Boolean(chaseMouse);
    kit.x += (targetKitX - kit.x) * kitLerp;
    kit.y += (targetKitY - kit.y) * Math.min(1, 8.5 * dt);
    kit.facing = targetKitX >= kit.x ? 1 : -1;
    kit.trail = kit.trail ?? [];
    if (rt.level >= 2) {
      kit.trail.push({ x: kit.x, y: kit.y - 8 });
      if (kit.trail.length > 7) kit.trail.shift();
    }

    // Move & catch mice (with magnet, kitten helper & combo)
    let remaining = 0;
    const catchDist = s.magnetTimer > 0 ? 64 : 38;
    for (const m of s.mice) {
      if (!m.alive) continue;
      remaining += 1;
      m.x += m.vx * dt;
      if (m.x < m.minX || m.x > m.maxX) {
        m.vx *= -1;
        m.x = Math.max(m.minX, Math.min(m.maxX, m.x));
      }
      const caughtByKitten =
        rt.level >= 2 && kit.cooldown <= 0 && Math.hypot(m.x - kit.x, m.y - (kit.y - 10)) < 48;
      if (Math.hypot(m.x - s.x, m.y - (s.y - 16)) < catchDist || caughtByKitten) {
        if (caughtByKitten) {
          kit.cooldown = 3.8;
          spawnParticles(s.particles!, kit.x, kit.y - 10, 8, { color: '#fbbf24', kind: 'spark', speed: 105, size: 4, life: 0.5 });
        } else {
          spawnParticles(s.particles!, m.x, m.y, 7, { color: m.golden ? '#fde047' : '#a7f3d0', kind: 'spark', speed: 95, size: 4, life: 0.5 });
        }
        m.alive = false;
        remaining -= 1;
        s.caughtMice += 1;
        const basePts = m.golden ? 250 : 100;
        const mult = s.combo * (s.magnetTimer > 0 ? 2 : 1);
        const pts = basePts * mult;
        rt.score += pts;
        const hitStreak = s.combo;
        s.combo = Math.min(4, s.combo + 1);
        s.comboTimer = 5.5;
        if (hitStreak > 1 && fx.combo) fx.combo(hitStreak);
        else fx.bonus();
        s.popups.push({
          x: m.x,
          y: m.y - 16,
          text: caughtByKitten ? `Chaton +${pts}!` : `+${pts}!`,
          color: m.golden ? '#fde047' : '#a7f3d0',
          life: 1.0,
        });
        rt.banner = m.golden
          ? `Souris dorée ! +${pts} pts (Combo ×${s.combo - 1})`
          : caughtByKitten
            ? `Chaton allié a bondi sur une souris (+${pts} pts) !`
            : `Chasse silencieuse +${pts} pts !`;

        // Chance to drop extra rooftop bonus
        if (s.bonuses.length < 3 && Math.random() < 0.45) {
          const pool: ChatBonusKind[] = ['cape', 'boots', 'magnet', 'milk'];
          s.bonuses.push({
            x: m.x,
            y: m.y - 16,
            kind: pool[Math.floor(Math.random() * pool.length)],
          });
        }
      }
    }

    // Level 2+: Crow monster patrolling upper roof
    if (s.crow) {
      s.crow.stunned = Math.max(0, s.crow.stunned - dt);
      if (s.crow.stunned <= 0) {
        s.crow.x += s.crow.vx * dt;
        if (s.crow.x < s.crow.minX || s.crow.x > s.crow.maxX) {
          s.crow.vx *= -1;
          s.crow.x = Math.max(s.crow.minX, Math.min(s.crow.maxX, s.crow.x));
        }
        const distCrow = Math.hypot(s.x - s.crow.x, s.y - 16 - s.crow.y);
        if (s.vy > 0 && s.y <= s.crow.y + 8 && Math.abs(s.x - s.crow.x) < 32) {
          s.crow.stunned = 4.5;
          s.vy = -460;
          rt.score += 150;
          fx.good();
          s.popups.push({ x: s.crow.x, y: s.crow.y - 18, text: 'Corbeau +150!', color: '#fde047', life: 1.0 });
        } else if (distCrow < 26 && !s.hiddenInShadow && s.invuln <= 0) {
          s.invuln = 1.6;
          s.suspicion = Math.min(100, s.suspicion + 40);
          fx.warn();
          s.popups.push({ x: s.x, y: s.y - 28, text: 'Croa!', color: '#f87171', life: 0.9 });
          rt.banner = 'Corbeau alerteur ! Sautez-lui dessus ou accroupissez-vous !';
        }
      }
    }

    // Level 3+: Electric spark pads cycling on rooftops
    if (s.sparkPads && s.sparkPads.length > 0 && s.invuln <= 0 && s.capeTimer <= 0) {
      for (const pad of s.sparkPads) {
        const cyc = (s.time + pad.phase) % 4.2;
        const active = cyc >= 2.8;
        if (active && Math.abs(s.x - pad.x) < 24 && Math.abs(s.y - pad.y) < 18) {
          s.invuln = 1.7;
          s.vy = -340;
          s.combo = 1;
          rt.lives -= 1;
          fx.hit();
          s.popups.push({ x: s.x, y: s.y - 26, text: 'Zzzap!', color: '#f87171', life: 1.0 });
          rt.banner = 'Fil électrique ! Attendez qu’il soit éteint pour passer !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Touché par un câble sous tension sur les toits !';
            return;
          }
          break;
        }
      }
    }

    // Patrol & battle Rooftop Guard Boss (even nights)
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      b.x += b.vx * dt;
      if (b.x < 405) {
        b.x = 405;
        b.vx = Math.abs(b.vx);
      } else if (b.x > 685) {
        b.x = 685;
        b.vx = -Math.abs(b.vx);
      }
      b.sweepAngle = (b.vx >= 0 ? -0.35 : -Math.PI + 0.35) + Math.sin(s.time * 2.2) * 0.25;

      // Stomp from above to damage the Guard Tom Cat Boss
      if (b.invuln <= 0 && s.vy > 0 && s.y <= b.y - 10 && Math.abs(s.x - b.x) < 42 && s.y >= b.y - 54) {
        b.hp -= 1;
        b.invuln = 0.7;
        s.vy = -520;
        s.onGround = false;
        if (b.hp <= 0) {
          rt.score += 600;
          fx.win();
          s.popups.push({ x: b.x, y: b.y - 45, text: 'BOSS KO +600!', color: '#fde047', life: 1.4 });
          rt.banner = 'Gros Matou Vigile vaincu (+600 pts) !';
          s.bonuses.push({ x: b.x, y: b.y - 30, kind: 'cape' });
          s.boss = null;
        } else {
          rt.score += 200;
          if (fx.bossHit) fx.bossHit();
          else fx.good();
          s.popups.push({ x: b.x, y: b.y - 45, text: `Touché! (${b.hp} PV)`, color: '#fb923c', life: 1.0 });
          rt.banner = `Bon saut sur Gros Matou ! Encore ${b.hp} coup(s) !`;
        }
      } else if (
        b.invuln <= 0 &&
        !s.hiddenInShadow &&
        s.invuln <= 0 &&
        Math.hypot(s.x - b.x, s.y - b.y) < 34
      ) {
        s.invuln = 1.8;
        s.combo = 1;
        rt.lives -= 1;
        fx.hit();
        rt.banner = 'Gros Matou vous a attrapé ! Sautez sur sa tête !';
        if (rt.lives <= 0) {
          rt.status = 'gameover';
          rt.statusText = 'Le Gros Matou Vigile garde les toits !';
          return;
        }
      }
    }

    if (remaining === 0 && s.boss && s.boss.hp > 0) {
      rt.banner = `Boss de fin de nuit : sautez sur le Gros Matou (${s.boss.hp} PV) !`;
    }

    if (remaining === 0 && (!s.boss || s.boss.hp <= 0)) {
      rt.level += 1;
      rt.score += 300;
      const next = buildChatLevel(rt.level);
      s.platforms = next.platforms;
      s.chimneys = next.chimneys;
      s.spotlights = next.spotlights;
      s.mice = next.mice;
      s.bonuses = next.bonuses;
      s.crow = next.crow;
      s.sparkPads = next.sparkPads;
      s.boss = next.boss;
      s.x = 70;
      s.y = 540;
      s.suspicion = 0;
      fx.win();
      if (rt.level === 2) {
        rt.banner = 'Nuit 2 (+300) · Chaton compagnon, Corbeau & BOSS Gros Matou !';
      } else if (rt.level === 3) {
        rt.banner = 'Nuit 3 (+300) · Attention aux fils électriques et au 3e projecteur !';
      } else {
        rt.banner = s.boss
          ? `Nuit ${rt.level} (+300) · BOSS Gros Matou Vigile en patrouille !`
          : `Toits nettoyés (+300) ! Nuit ${rt.level}`;
      }
    }

    const activeEffects: string[] = [];
    if (s.capeTimer > 0) activeEffects.push(`Cape ${Math.ceil(s.capeTimer)}s`);
    if (s.magnetTimer > 0) activeEffects.push(`Aimant ${Math.ceil(s.magnetTimer)}s`);
    if (s.bootsStacks > 0) activeEffects.push(`Agil+${s.bootsStacks}`);

    rt.metrics = [
      { label: 'Souris', value: `${5 - remaining}/5`, tone: 'good' },
      { label: 'Combo', value: `×${s.combo}`, tone: s.combo > 1 ? 'good' : 'normal' },
      activeEffects.length > 0
        ? { label: 'Bonus', value: activeEffects.join(' · '), tone: 'good' }
        : {
            label: 'Alerte',
            value: `${Math.round(s.suspicion)}%`,
            tone: s.suspicion > 55 ? 'warn' : 'normal',
          },
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const sky = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
    sky.addColorStop(0, '#0b1026');
    sky.addColorStop(1, '#26244f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Moon & stars
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(620, 78, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 24; i++) {
      ctx.fillRect((i * 97) % ARCADE_W, (i * 53) % 240, 2, 2);
    }

    // Spotlights
    for (const sp of s.spotlights) {
      const angle = Math.PI * 0.5 + Math.sin(s.time * sp.speed + sp.baseAngle) * 0.72;
      ctx.save();
      ctx.translate(sp.x, 40);
      ctx.fillStyle = s.suspicion > 40 ? 'rgba(248,113,113,0.22)' : 'rgba(254,240,138,0.16)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, sp.range, angle - sp.width, angle + sp.width);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Rooftops
    for (const p of s.platforms) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(p.x, p.y, p.w, 6);
    }

    // Level 3+: Electric rooftop cables
    for (const pad of s.sparkPads ?? []) {
      const cyc = (s.time + pad.phase) % 4.2;
      drawElectricSparkPadSprite(ctx, pad.x, pad.y, cyc >= 2.8, cyc >= 1.9 && cyc < 2.8, s.time);
    }

    // Chimneys (hiding cover)
    for (const c of s.chimneys) {
      ctx.fillStyle = '#7c2d12';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.strokeRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(c.x - 4, c.y, c.w + 8, 10);
    }

    // Rooftop bonuses
    for (const bn of s.bonuses) {
      const vis = CHAT_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.time, vis.color, vis.symbol, vis.tag);
    }

    // Mice
    for (const m of s.mice) {
      if (!m.alive) continue;
      drawMouseSprite(ctx, m.x, m.y - 5, m.vx >= 0 ? 1 : -1, m.golden, s.time);
    }

    // Level 2+: Crow monster
    if (s.crow && s.crow.stunned <= 0) {
      drawCrowMonsterSprite(ctx, s.crow.x, s.crow.y, s.crow.vx, s.time);
    }

    // Active auras on Cat
    if (s.capeTimer > 0) drawShieldAura(ctx, s.x, s.y - 16, 30, 1, '192, 132, 252');
    if (s.magnetTimer > 0) drawShieldAura(ctx, s.x, s.y - 16, 36, 1, '250, 204, 21');
    drawSpeedStreaks(ctx, s.x, s.y - 14, s.bootsStacks, true);

    // Level 2+: Kitten companion
    if (rt.level >= 2 && s.kitten) {
      drawMotionTrail(ctx, s.kitten.trail ?? [], '#fbbf24', 5);
      drawKittenCompanionSprite(ctx, s.kitten.x, s.kitten.y, s.kitten.facing, s.time, Boolean(s.kitten.dashing));
      drawCompanionTag(ctx, s.kitten.x, s.kitten.y - 34, 'Chaton', '#fbbf24');
    }

    // Rooftop Boss
    if (s.boss && s.boss.hp > 0) {
      drawGuardTomCatBoss(
        ctx,
        s.boss.x,
        s.boss.y,
        s.boss.vx >= 0 ? 1 : -1,
        s.boss.invuln,
        s.boss.sweepAngle,
        s.time,
      );
      drawBossHealthBar(ctx, 'Gros Matou Vigile', s.boss.hp, s.boss.maxHp, '#f97316');
    }

    // Player Cat
    drawCatSprite(
      ctx,
      s.x,
      s.y,
      s.facing,
      s.crouching,
      s.hiddenInShadow,
      s.invuln,
      s.time,
    );
    drawParticles(ctx, s.particles ?? []);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 2. CHIEN — Le Jardin du Toutou (Vue de dessus : Radar, fouille, combos & bonus)
 * ============================================================================ */
export type ChienBonusKind = 'turbo' | 'radar' | 'magnet' | 'treat';

const CHIEN_BONUS_VIS: Record<ChienBonusKind, { color: string; symbol: string; tag: string }> = {
  turbo: { color: '#4ade80', symbol: '»', tag: 'Turbo+' },
  radar: { color: '#38bdf8', symbol: '◎', tag: 'Flair+' },
  magnet: { color: '#facc15', symbol: '✦', tag: 'Aimant' },
  treat: { color: '#fb7185', symbol: '⏱', tag: '+5s' },
};

export interface ChienState {
  x: number;
  y: number;
  facingAngle: number;
  sniffCooldown: number;
  sniffPulseRadius: number;
  sniffPulseAlpha: number;
  turboStacks: number;
  radarStacks: number;
  magnetTimer: number;
  combo: number;
  comboTimer: number;
  bonuses: Array<{ x: number; y: number; kind: ChienBonusKind }>;
  popups: FloatingPopup[];
  bones: Array<{ x: number; y: number; revealedTimer: number; dug: boolean; golden: boolean }>;
  squirrels: Array<{ x: number; y: number; vx: number; vy: number; scaredTimer: number }>;
  puddles?: Array<{ x: number; y: number; rx: number; ry: number }>;
  hedgehogs?: Array<{ x: number; y: number; vx: number; vy: number; curledTimer: number }>;
  brambles?: Array<{ x: number; y: number; r: number }>;
  puppy?: { x: number; y: number; barkTimer: number; digCooldown?: number; assist?: { x: number; y: number; timer: number } | null };
  particles?: AnimParticle[];
  frisbee: { x: number; y: number; vx: number; vy: number; active: boolean; timer: number };
  boss: {
    x: number;
    y: number;
    hp: number;
    maxHp: number;
    popTimer: number;
    exposed: boolean;
    invuln: number;
    stunned: number;
    moundIdx: number;
  } | null;
  /** Un seul combat par niveau. */
  moleSeen?: boolean;
  timer: number;
  dugCount: number;
  time: number;
  moving: boolean;
}

function spawnGardenBones(count: number, shift = 0): ChienState['bones'] {
  return Array.from({ length: count }, (_, i) => {
    let x = 90 + (((i + shift) * 173 + 67) % (ARCADE_W - 180));
    let y = 110 + (((i + shift) * 139 + 55) % (ARCADE_H - 200));
    if (Math.hypot(x - ARCADE_W / 2, y - ARCADE_H / 2) < 95) {
      x = x < ARCADE_W / 2 ? 120 : ARCADE_W - 120;
    }
    return {
      x,
      y,
      revealedTimer: 0,
      dug: false,
      golden: i === 0,
    };
  });
}

function spawnGardenBonuses(count: number): ChienState['bonuses'] {
  const pool: ChienBonusKind[] = ['turbo', 'radar', 'magnet', 'treat'];
  return Array.from({ length: count }, (_, i) => ({
    x: 130 + ((i * 251 + 40) % (ARCADE_W - 260)),
    y: 130 + ((i * 181 + 35) % (ARCADE_H - 260)),
    kind: pool[i % pool.length],
  }));
}

export const chienEngine: ArcadeGameEngine<ChienState> = {
  id: 'chien',
  controlScheme: 'dpad-action',
  actionLabel: 'Flairer / Creuser',
  backdropColors: ['#2d5a27', '#1e3f1b'],
  instructions:
    'Appuie sur Flairer pour trouver les os, puis creuse.',
  createInitial: () => ({
    state: {
      x: ARCADE_W / 2,
      y: ARCADE_H / 2,
      facingAngle: 0,
      sniffCooldown: 0,
      sniffPulseRadius: 0,
      sniffPulseAlpha: 0,
      turboStacks: 0,
      radarStacks: 0,
      magnetTimer: 0,
      combo: 1,
      comboTimer: 0,
      bonuses: spawnGardenBonuses(2),
      popups: [],
      bones: spawnGardenBones(5),
      squirrels: [
        { x: 140, y: 150, vx: 104, vy: 86, scaredTimer: 0 },
        { x: 580, y: 490, vx: -98, vy: -84, scaredTimer: 0 },
      ],
      puddles: [],
      hedgehogs: [],
      brambles: [],
      puppy: { x: ARCADE_W / 2 - 42, y: ARCADE_H / 2 + 28, barkTimer: 2.8, digCooldown: 0, assist: null },
      particles: [],
      frisbee: { x: -40, y: 200, vx: 155, vy: 32, active: false, timer: 4 },
      boss: null,
      timer: 58,
      dugCount: 0,
      time: 0,
      moving: false,
    },
    score: 0,
    lives: 0,
    maxLives: 0,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Appuyez sur Flairer pour détecter les os et attrapez les bonus !',
    metrics: [
      { label: 'Os', value: '0/5' },
      { label: 'Temps', value: '58s' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.timer = Math.max(0, s.timer - dt);
    s.magnetTimer = Math.max(0, s.magnetTimer - dt);
    s.particles = s.particles ?? [];
    stepParticles(s.particles, dt);
    if (s.puppy?.assist) {
      s.puppy.assist.timer -= dt;
      if (s.puppy.assist.timer <= 0) s.puppy.assist = null;
    }
    if (s.comboTimer > 0) {
      s.comboTimer = Math.max(0, s.comboTimer - dt);
      if (s.comboTimer === 0) s.combo = 1;
    }
    stepFloatingPopups(s.popups, dt);

    if (s.timer <= 0) {
      rt.status = 'gameover';
      rt.statusText = `Fin du temps ! Tu as déterré ${s.dugCount} os dans le jardin.`;
      return;
    }

    s.sniffCooldown = Math.max(0, s.sniffCooldown - dt);
    if (s.sniffPulseAlpha > 0) {
      s.sniffPulseRadius += 440 * dt;
      s.sniffPulseAlpha = Math.max(0, s.sniffPulseAlpha - 1.15 * dt);
    }

    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;
    if (dx === 0 && dy === 0 && input.pointerDown && input.pointerX !== null && input.pointerY !== null) {
      const pdx = input.pointerX - s.x;
      const pdy = input.pointerY - s.y;
      if (Math.hypot(pdx, pdy) > 12) {
        dx = pdx;
        dy = pdy;
      }
    }
    s.moving = dx !== 0 || dy !== 0;
    const inMud = (s.puddles ?? []).some(
      (p) => Math.hypot((s.x - p.x) / p.rx, (s.y - p.y) / p.ry) < 1,
    );
    const mudMult = inMud && s.turboStacks < 2 ? 0.65 : 1;
    if (s.moving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      s.facingAngle = Math.atan2(dy, dx);
      const runSpeed = 255 * (1 + s.turboStacks * 0.16) * mudMult;
      s.x = Math.max(38, Math.min(ARCADE_W - 38, s.x + dx * runSpeed * dt));
      s.y = Math.max(68, Math.min(ARCADE_H - 48, s.y + dy * runSpeed * dt));
    }
    for (const br of s.brambles ?? []) {
      const db = Math.hypot(s.x - br.x, s.y - br.y);
      if (db < br.r + 18 && db > 0.1) {
        const nx = (s.x - br.x) / db;
        const ny = (s.y - br.y) / db;
        s.x = Math.max(38, Math.min(ARCADE_W - 38, br.x + nx * (br.r + 20)));
        s.y = Math.max(68, Math.min(ARCADE_H - 48, br.y + ny * (br.r + 20)));
      }
    }

    // Collect garden orbs
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      if (Math.hypot(bn.x - s.x, bn.y - s.y) < 38) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'turbo') {
          if (s.turboStacks < 4) {
            s.turboStacks += 1;
            rt.banner = `Pattes Turbo ×${s.turboStacks} : course +${s.turboStacks * 16}% !`;
            s.popups.push({ x: s.x, y: s.y - 24, text: `Turbo+${s.turboStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'radar') {
          if (s.radarStacks < 3) {
            s.radarStacks += 1;
            rt.banner = `Super Flair ×${s.radarStacks} : portée radar augmentée !`;
            s.popups.push({ x: s.x, y: s.y - 24, text: `Flair+${s.radarStacks}`, color: '#38bdf8', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'magnet') {
          s.magnetTimer = Math.min(24, s.magnetTimer + 12);
          rt.banner = 'Aimant à Os activé (12s) : attire et déterre automatiquement !';
          s.popups.push({ x: s.x, y: s.y - 24, text: 'Aimant Os!', color: '#fde047', life: 1.1 });
        } else {
          s.timer = Math.min(72, s.timer + 5);
          rt.score += 75;
          rt.banner = 'Croquette Chrono : +5s et +150 pts !';
          s.popups.push({ x: s.x, y: s.y - 24, text: '+5s!', color: '#fda4af', life: 1.1 });
        }
      }
    }

    const digBone = (b: ChienState['bones'][number]) => {
      b.dug = true;
      s.dugCount += 1;
      const pts = (b.golden ? 220 : 100) * s.combo;
      rt.score += pts;
      const streak = s.combo;
      s.combo = Math.min(4, s.combo + 1);
      s.comboTimer = 6.5;
      if (streak > 1 && fx.combo) fx.combo(streak);
      else fx.bonus();
      spawnParticles(s.particles!, b.x, b.y, 9, {
        color: b.golden ? '#fde047' : '#d6b48c',
        kind: b.golden ? 'spark' : 'dust',
        speed: 105,
        size: 4.5,
        life: 0.55,
      });
      s.popups.push({ x: b.x, y: b.y - 14, text: `+${pts}!`, color: b.golden ? '#fde047' : '#ffffff', life: 1.0 });
      rt.banner = b.golden
        ? `Os en or déterré (+${pts}, Combo ×${s.combo - 1}) !`
        : `Wouf ! Os trouvé (+${pts})`;
      if (s.bonuses.length < 3 && (b.golden || Math.random() < 0.35)) {
        const pool: ChienBonusKind[] = ['turbo', 'radar', 'magnet', 'treat'];
        s.bonuses.push({
          x: Math.max(70, Math.min(ARCADE_W - 70, b.x + (Math.random() - 0.5) * 60)),
          y: Math.max(95, Math.min(ARCADE_H - 75, b.y + (Math.random() - 0.5) * 60)),
          kind: pool[Math.floor(Math.random() * pool.length)],
        });
      }
    };

    // Magnet auto-pulls/digs nearby revealed bones
    if (s.magnetTimer > 0) {
      for (const b of s.bones) {
        if (!b.dug && Math.hypot(b.x - s.x, b.y - s.y) < 92) {
          b.revealedTimer = Math.max(b.revealedTimer, 2);
          digBone(b);
        }
      }
    }

    // Sniff OR Dig on action (or direct tap near the dog / bone)
    const tapNearDog =
      input.justTap &&
      input.tapX !== null &&
      input.tapY !== null &&
      Math.hypot(input.tapX - s.x, input.tapY - s.y) < 55;
    if (input.justAction || tapNearDog) {
      const nearBone = s.bones.find(
        (b) => !b.dug && Math.hypot(b.x - s.x, b.y - s.y) < 54 + s.radarStacks * 6,
      );
      if (nearBone) {
        digBone(nearBone);
      } else if (s.sniffCooldown <= 0) {
        s.sniffCooldown = Math.max(0.38, 0.8 - s.radarStacks * 0.12);
        s.sniffPulseRadius = 16;
        s.sniffPulseAlpha = 1;
        fx.sonar();
        const sniffRange = 420 + s.radarStacks * 140;
        const revealDur = 6.0 + s.radarStacks * 2.5;
        for (const b of s.bones) {
          if (!b.dug && Math.hypot(b.x - s.x, b.y - s.y) < sniffRange) {
            b.revealedTimer = revealDur;
          }
        }
        // Barking scares close squirrels & hedgehogs away!
        for (const sq of s.squirrels) {
          if (Math.hypot(sq.x - s.x, sq.y - s.y) < 165) {
            sq.scaredTimer = 3.0;
          }
        }
        for (const hg of s.hedgehogs ?? []) {
          if (hg.curledTimer <= 0 && Math.hypot(hg.x - s.x, hg.y - s.y) < 155) {
            hg.curledTimer = 4.0;
            rt.score += 90;
            s.popups.push({ x: hg.x, y: hg.y - 16, text: 'Hérisson +90!', color: '#fde047', life: 1.0 });
          }
        }
      }
    }

    for (const b of s.bones) {
      b.revealedTimer = Math.max(0, b.revealedTimer - dt);
    }

    // Frisbee bonus across park
    if (!s.frisbee.active) {
      s.frisbee.timer -= dt;
      if (s.frisbee.timer <= 0) {
        s.frisbee.active = true;
        s.frisbee.x = -20;
        s.frisbee.y = 120 + Math.random() * (ARCADE_H - 240);
        s.frisbee.vx = 185 + rt.level * 15;
        s.frisbee.vy = (Math.random() - 0.5) * 90;
        rt.banner = 'Frisbee lancé ! Attrapez-le pour gagner un bonus !';
      }
    } else {
      s.frisbee.x += s.frisbee.vx * dt;
      s.frisbee.y += s.frisbee.vy * dt;
      if (Math.hypot(s.frisbee.x - s.x, s.frisbee.y - s.y) < 42) {
        s.frisbee.active = false;
        s.frisbee.timer = 6;
        const pts = 180 * s.combo;
        rt.score += pts;
        s.timer = Math.min(72, s.timer + 4);
        fx.win();
        s.popups.push({ x: s.x, y: s.y - 24, text: `Frisbee +${pts}!`, color: '#38bdf8', life: 1.2 });
        rt.banner = `Super prise de frisbee (+${pts} pts, +4s) !`;
        const pool: ChienBonusKind[] = ['turbo', 'radar', 'magnet', 'treat'];
        s.bonuses.push({
          x: Math.max(80, Math.min(ARCADE_W - 80, s.x)),
          y: Math.max(110, Math.min(ARCADE_H - 90, s.y - 45)),
          kind: pool[Math.floor(Math.random() * pool.length)],
        });
      } else if (s.frisbee.x > ARCADE_W + 40) {
        s.frisbee.active = false;
        s.frisbee.timer = 7;
      }
    }

    // Squirrels patrol & cover revealed spots (unless scared by bark)
    for (const sq of s.squirrels) {
      sq.scaredTimer = Math.max(0, sq.scaredTimer - dt);
      const mult = sq.scaredTimer > 0 ? 1.8 : 1;
      sq.x += sq.vx * mult * dt;
      sq.y += sq.vy * mult * dt;
      if (sq.x < 50 || sq.x > ARCADE_W - 50) sq.vx *= -1;
      if (sq.y < 80 || sq.y > ARCADE_H - 50) sq.vy *= -1;
      if (sq.scaredTimer <= 0) {
        for (const b of s.bones) {
          if (!b.dug && b.revealedTimer > 0 && Math.hypot(b.x - sq.x, b.y - sq.y) < 28) {
            b.revealedTimer = 0;
          }
        }
      }
    }

    // Step Garden Boss (Méga-Taupe on even sectors)
    const MOLE_MOUNDS: Array<[number, number]> = [
      [195, 220],
      [525, 220],
      [360, 445],
    ];
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      b.stunned = Math.max(0, b.stunned - dt);
      b.popTimer -= dt;
      if (b.popTimer <= 0) {
        if (b.exposed) {
          b.exposed = false;
          b.popTimer = 1.1;
          b.moundIdx = (b.moundIdx + 1) % MOLE_MOUNDS.length;
          b.x = MOLE_MOUNDS[b.moundIdx][0];
          b.y = MOLE_MOUNDS[b.moundIdx][1];
        } else {
          b.exposed = true;
          b.popTimer = 3.8;
        }
      }

      const distToBoss = Math.hypot(b.x - s.x, b.y - s.y);
      const booped =
        b.exposed &&
        b.invuln <= 0 &&
        ((input.justAction || tapNearDog) && distToBoss < 120 + s.radarStacks * 25);

      if (booped) {
        b.hp -= 1;
        b.invuln = 0.7;
        b.stunned = 1.2;
        if (b.hp <= 0) {
          rt.score += 600;
          s.timer = Math.min(72, s.timer + 6);
          fx.win();
          s.popups.push({ x: b.x, y: b.y - 26, text: 'TAUPE KO +600!', color: '#fde047', life: 1.3 });
          rt.banner = 'Méga-Taupe chassée du jardin (+600 pts, +6s) !';
          s.bonuses.push({ x: b.x, y: b.y, kind: 'turbo' });
          s.boss = null;
        } else {
          rt.score += 180;
          if (fx.bossHit) fx.bossHit();
          else fx.good();
          s.popups.push({ x: b.x, y: b.y - 26, text: `Flair! (${b.hp} PV)`, color: '#fb923c', life: 1.0 });
          rt.banner = `Méga-Taupe touchée ! Encore ${b.hp} coup(s) !`;
        }
      }
    }

    // Level 2+: Puppy companion trots toward unrevealed/nearby bones, sniffs them out, and auto-digs close bones!
    if (rt.level >= 2) {
      const pup = s.puppy ?? { x: s.x - 36, y: s.y + 24, barkTimer: 3, digCooldown: 0, assist: null };
      s.puppy = pup;
      pup.digCooldown = Math.max(0, (pup.digCooldown ?? 0) - dt);
      const nearestBone = s.bones.find((b) => !b.dug && Math.hypot(b.x - s.x, b.y - s.y) < 175);
      const targetPupX = nearestBone ? nearestBone.x : s.x - Math.cos(s.facingAngle) * 40;
      const targetPupY = nearestBone ? nearestBone.y : s.y - Math.sin(s.facingAngle) * 40;
      pup.x += (targetPupX - pup.x) * Math.min(1, (nearestBone ? 6.2 : 5) * dt);
      pup.y += (targetPupY - pup.y) * Math.min(1, (nearestBone ? 6.2 : 5) * dt);
      pup.barkTimer -= dt;
      if (pup.barkTimer <= 0) {
        pup.barkTimer = 3.6;
        const hidden = s.bones.find((b) => !b.dug && b.revealedTimer <= 0);
        if (hidden) {
          hidden.revealedTimer = 7.0;
          pup.assist = { x: hidden.x, y: hidden.y, timer: 0.55 };
          fx.sonar();
          s.popups.push({ x: pup.x, y: pup.y - 18, text: 'Ouaf! Flair!', color: '#fde047', life: 1.0 });
        }
      }
      if (pup.digCooldown <= 0) {
        const digTarget = s.bones.find((b) => !b.dug && b.revealedTimer > 0 && Math.hypot(b.x - pup.x, b.y - pup.y) < 42);
        if (digTarget) {
          pup.digCooldown = 5.2;
          pup.assist = { x: digTarget.x, y: digTarget.y, timer: 0.5 };
          digBone(digTarget);
          rt.banner = 'Chiot Éclaireur a déterré un os pour toi !';
        }
      }
    }

    // Level 3+: Grumpy hedgehogs patrol the park
    for (const hg of s.hedgehogs ?? []) {
      hg.curledTimer = Math.max(0, hg.curledTimer - dt);
      if (hg.curledTimer <= 0) {
        hg.x += hg.vx * dt;
        hg.y += hg.vy * dt;
        if (hg.x < 55 || hg.x > ARCADE_W - 55) hg.vx *= -1;
        if (hg.y < 85 || hg.y > ARCADE_H - 55) hg.vy *= -1;
        const dh = Math.hypot(s.x - hg.x, s.y - hg.y);
        if (dh < 30 && dh > 0.1) {
          const awayA = Math.atan2(s.y - hg.y, s.x - hg.x);
          s.x = Math.max(38, Math.min(ARCADE_W - 38, s.x + Math.cos(awayA) * 42));
          s.y = Math.max(68, Math.min(ARCADE_H - 48, s.y + Math.sin(awayA) * 42));
          hg.curledTimer = 1.6;
          s.timer = Math.max(1, s.timer - 3);
          fx.warn();
          s.popups.push({ x: hg.x, y: hg.y - 18, text: 'Pique! -3s', color: '#f87171', life: 0.9 });
          rt.banner = 'Hérisson grognon ! Utilisez Flairer pour l’effrayer !';
        }
      }
    }

    const leftBones = s.bones.filter((b) => !b.dug).length;
    if (leftBones === 0 && s.boss && s.boss.hp > 0) {
      rt.banner = `Boss : approchez la Méga-Taupe et appuyez sur Flairer (${s.boss.hp} PV) !`;
    }
    if (leftBones === 0 && (!s.boss || s.boss.hp <= 0)) {
      if (!rt.goal) rt.level += 1;
      rt.score += 220;
      s.timer = Math.min(72, s.timer + 8);
      s.bones = spawnGardenBones(5 + Math.min(3, rt.level), s.dugCount);
      if (s.bonuses.length < 2) {
        s.bonuses.push(...spawnGardenBonuses(1));
      }
      if (rt.level >= 2) {
        s.puddles = [
          { x: 215, y: 195, rx: 42, ry: 22 },
          { x: 515, y: 425, rx: 44, ry: 22 },
        ];
      }
      if (rt.level >= 3) {
        s.hedgehogs = [
          { x: 240, y: 455, vx: 112, vy: -68, curledTimer: 0 },
          ...(rt.level >= 4 ? [{ x: 485, y: 165, vx: -108, vy: 70, curledTimer: 0 }] : []),
        ];
      }
      if (rt.level >= 4) {
        s.brambles = [
          { x: 170, y: 335, r: 22 },
          { x: 550, y: 310, r: 22 },
        ];
      }
      if (rt.level % 2 === 0 && bossTime(rt, s.dugCount) && !(rt.goal && s.moleSeen)) {
        s.moleSeen = true;
        s.boss = {
          x: MOLE_MOUNDS[0][0],
          y: MOLE_MOUNDS[0][1],
          hp: 3,
          maxHp: 3,
          popTimer: 3.5,
          exposed: true,
          invuln: 0,
          stunned: 0,
          moundIdx: 0,
        };
      }
      fx.win();
      if (rt.goal) {
        rt.banner = s.boss ? 'La Méga-Taupe sort de terre !' : 'Encore des os un peu plus loin !';
      } else if (rt.level === 2) {
        rt.banner = 'Secteur 2 (+8s) · Chiot allié, Flaques de boue & BOSS Méga-Taupe !';
      } else if (rt.level === 3) {
        rt.banner = 'Secteur 3 (+8s) · Hérisson grognon dans la pelouse !';
      } else if (rt.level === 4) {
        rt.banner = 'Secteur 4 (+8s) · Buissons de ronces & 2e Hérisson !';
      } else {
        rt.banner = s.boss
          ? `Secteur ${rt.level} (+8s) · BOSS Méga-Taupe sort de terre !`
          : `Nouveau secteur du parc (Niv. ${rt.level}, +8s) !`;
      }
    }

    const passives: string[] = [];
    if (s.turboStacks > 0) passives.push(`Tur+${s.turboStacks}`);
    if (s.radarStacks > 0) passives.push(`Flr+${s.radarStacks}`);
    if (s.magnetTimer > 0) passives.push(`Aim ${Math.ceil(s.magnetTimer)}s`);

    rt.metrics = [
      { label: 'Os', value: `${s.bones.length - leftBones}/${s.bones.length}`, tone: 'good' },
      { label: 'Temps', value: `${Math.ceil(s.timer)}s`, tone: s.timer < 12 ? 'warn' : 'normal' },
      passives.length > 0
        ? { label: 'Passifs', value: passives.join(' · '), tone: 'good' }
        : { label: 'Combo', value: `×${s.combo}`, tone: s.combo > 1 ? 'good' : 'normal' },
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    // Lawn checkerboard
    ctx.fillStyle = '#4d8b44';
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);
    ctx.fillStyle = '#447e3c';
    for (let gx = 0; gx < ARCADE_W; gx += 60) {
      for (let gy = 0; gy < ARCADE_H; gy += 60) {
        if (((gx + gy) / 60) % 2 === 0) ctx.fillRect(gx, gy, 60, 60);
      }
    }
    // Wooden fence border
    ctx.strokeStyle = '#7c4a21';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, ARCADE_W - 24, ARCADE_H - 24);

    // Level 2+: Mud puddles & Level 4+: Brambles
    for (const p of s.puddles ?? []) {
      drawMudPuddleSprite(ctx, p.x, p.y, p.rx, p.ry);
    }
    for (const br of s.brambles ?? []) {
      drawThornyBrambleSprite(ctx, br.x, br.y, br.r);
    }

    // Sniff radar pulse
    if (s.sniffPulseAlpha > 0) {
      ctx.strokeStyle = `rgba(253, 224, 71, ${s.sniffPulseAlpha.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.sniffPulseRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Buried bones
    for (const b of s.bones) {
      if (b.dug) continue;
      if (b.revealedTimer > 0) {
        drawBoneSprite(ctx, b.x, b.y, b.golden);
      } else {
        ctx.fillStyle = 'rgba(101, 67, 33, 0.36)';
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, 10, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Garden power-up orbs
    for (const bn of s.bonuses) {
      const vis = CHIEN_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.time, vis.color, vis.symbol, vis.tag);
    }

    // Squirrels & Level 3+ Hedgehogs
    for (const sq of s.squirrels) {
      drawSquirrelSprite(ctx, sq.x, sq.y, sq.vx, s.time);
    }
    for (const hg of s.hedgehogs ?? []) {
      if (hg.curledTimer <= 0) drawHedgehogMonsterSprite(ctx, hg.x, hg.y, s.time);
    }

    // Level 2+ Puppy companion
    if (rt.level >= 2 && s.puppy) {
      if (s.puppy.assist) {
        drawCompanionAssistBeam(ctx, s.puppy.x, s.puppy.y, s.puppy.assist.x, s.puppy.assist.y, '#fde047', s.puppy.assist.timer / 0.55);
      }
      drawPuppyCompanionSprite(ctx, s.puppy.x, s.puppy.y, s.time, s.puppy.barkTimer < 0.6);
      drawCompanionTag(ctx, s.puppy.x, s.puppy.y - 22, 'Chiot', '#fde047');
    }

    // Frisbee
    if (s.frisbee.active) {
      drawFrisbeeSprite(ctx, s.frisbee.x, s.frisbee.y, s.time);
    }

    if (s.magnetTimer > 0) drawShieldAura(ctx, s.x, s.y, 38, 1, '250, 204, 21');
    drawSpeedStreaks(ctx, s.x, s.y, s.turboStacks, true);

    if (s.boss && s.boss.hp > 0) {
      drawMegaMoleBoss(
        ctx,
        s.boss.x,
        s.boss.y,
        s.boss.exposed,
        s.boss.stunned,
        s.boss.invuln,
        s.time,
      );
      drawBossHealthBar(ctx, 'Méga-Taupe du Parc', s.boss.hp, s.boss.maxHp, '#f59e0b');
    }

    // Top-down Dog
    drawDogTopDownSprite(ctx, s.x, s.y, s.facingAngle, s.time, s.moving);
    drawParticles(ctx, s.particles ?? []);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 3. LION — Roi de la Savane (Embuscade, rugissement, esprits & passifs royaux)
 * ============================================================================ */
export type LionBonusKind = 'megaroar' | 'swift' | 'mane' | 'cubheal';

const LION_BONUS_VIS: Record<LionBonusKind, { color: string; symbol: string; tag: string }> = {
  megaroar: { color: '#facc15', symbol: '⚡', tag: 'MégaRugi' },
  swift: { color: '#4ade80', symbol: '»', tag: 'Foulée+' },
  mane: { color: '#fb923c', symbol: '✧', tag: 'Esprit' },
  cubheal: { color: '#fb7185', symbol: '♥', tag: 'Soin' },
};

export interface LionState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  pounceTimer: number;
  roarRadius: number;
  roarAlpha: number;
  roarCooldown: number;
  inGrass: boolean;
  megaroarTimer: number;
  swiftStacks: number;
  maneOrbs: number;
  orbitAngle: number;
  combo: number;
  comboTimer: number;
  bonuses: Array<{ x: number; y: number; kind: LionBonusKind }>;
  popups: FloatingPopup[];
  gazelles: Array<{ x: number; y: number; vx: number; vy: number; alerted: boolean }>;
  hyenas: Array<{ x: number; y: number; speed: number; scared: boolean; vx: number; vy: number }>;
  brambles?: Array<{ x: number; y: number; r: number }>;
  vulture?: { x: number; y: number; vx: number; vy: number; stunned: number; swoopPhase: number } | null;
  lionessAngle?: number;
  lionessX?: number;
  lionessY?: number;
  lionessCooldown?: number;
  lionessAssist?: { x: number; y: number; timer: number } | null;
  particles?: AnimParticle[];
  discoveredLevel?: number;
  boss: { x: number; y: number; hp: number; maxHp: number; invuln: number; stunned: number } | null;
  lastBossLevel: number;
  grassPatches: Array<{ x: number; y: number; r: number }>;
  cubSafety: number;
  facingAngle: number;
  time: number;
}

export const lionEngine: ArcadeGameEngine<LionState> = {
  id: 'lion',
  controlScheme: 'dpad-action',
  actionLabel: 'Rugir',
  backdropColors: ['#78350f', '#451a03'],
  instructions:
    'Reste près des lionceaux et rugis quand les hyènes approchent.',
  createInitial: () => ({
    state: {
      x: 360,
      y: 405,
      vx: 0,
      vy: 0,
      pounceTimer: 0,
      roarRadius: 0,
      roarAlpha: 0,
      roarCooldown: 0,
      inGrass: false,
      megaroarTimer: 0,
      swiftStacks: 0,
      maneOrbs: 0,
      orbitAngle: 0,
      combo: 1,
      comboTimer: 0,
      bonuses: [],
      popups: [],
      grassPatches: [
        { x: 170, y: 190, r: 78 },
        { x: 540, y: 200, r: 80 },
        { x: 165, y: 480, r: 78 },
        { x: 550, y: 470, r: 80 },
      ],
      gazelles: [
        { x: 120, y: 140, vx: 48, vy: 30, alerted: false },
        { x: 600, y: 500, vx: -46, vy: -32, alerted: false },
        { x: 560, y: 150, vx: -42, vy: 36, alerted: false },
      ],
      hyenas: [
        { x: 40, y: 320, speed: 48, scared: false, vx: 0, vy: 0 },
        { x: ARCADE_W - 40, y: 200, speed: 52, scared: false, vx: 0, vy: 0 },
      ],
      brambles: [],
      vulture: null,
      lionessAngle: 0,
      lionessX: 444,
      lionessY: 320,
      lionessCooldown: 0,
      lionessAssist: null,
      particles: [],
      discoveredLevel: 1,
      boss: null,
      lastBossLevel: 1,
      cubSafety: 100,
      facingAngle: 0,
      time: 0,
    },
    score: 0,
    lives: 5,
    maxLives: 5,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Approchez ou rugissez sur les hyènes et ramassez les bonus royaux !',
    metrics: [
      { label: 'Lionceaux', value: '100%' },
      { label: 'Hyènes', value: '2' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    const rockX = 360;
    const rockY = 320;
    s.time += dt;
    s.orbitAngle += dt * 3.2;
    s.roarCooldown = Math.max(0, s.roarCooldown - dt);
    s.pounceTimer = Math.max(0, s.pounceTimer - dt);
    s.megaroarTimer = Math.max(0, s.megaroarTimer - dt);
    s.lionessCooldown = Math.max(0, (s.lionessCooldown ?? 0) - dt);
    s.particles = s.particles ?? [];
    stepParticles(s.particles, dt);
    if (s.lionessAssist) {
      s.lionessAssist.timer -= dt;
      if (s.lionessAssist.timer <= 0) s.lionessAssist = null;
    }
    if (s.comboTimer > 0) {
      s.comboTimer = Math.max(0, s.comboTimer - dt);
      if (s.comboTimer === 0) s.combo = 1;
    }
    stepFloatingPopups(s.popups, dt);

    if (s.roarAlpha > 0) {
      s.roarRadius += (s.megaroarTimer > 0 ? 780 : 560) * dt;
      s.roarAlpha = Math.max(0, s.roarAlpha - 1.85 * dt);
    }

    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;
    if (dx === 0 && dy === 0 && input.pointerDown && input.pointerX !== null && input.pointerY !== null) {
      const pdx = input.pointerX - s.x;
      const pdy = input.pointerY - s.y;
      if (Math.hypot(pdx, pdy) > 12) {
        dx = pdx;
        dy = pdy;
      }
    }

    s.inGrass = s.grassPatches.some((g) => Math.hypot(g.x - s.x, g.y - s.y) < g.r);
    const swiftMult = 1 + s.swiftStacks * 0.16;
    const speed = (s.pounceTimer > 0 ? 410 : s.inGrass ? 185 : 235) * swiftMult;
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      s.vx = (dx / len) * speed;
      s.vy = (dy / len) * speed;
      s.facingAngle = Math.atan2(s.vy, s.vx);
    } else {
      s.vx *= 0.78;
      s.vy *= 0.78;
    }

    const computeOutwardFleeAngle = (hx: number, hy: number): number => {
      const outRockX = hx - rockX;
      const outRockY = hy - rockY;
      const outRockLen = Math.max(1, Math.hypot(outRockX, outRockY));
      const rx = outRockX / outRockLen;
      const ry = outRockY / outRockLen;

      const awayLionX = hx - s.x;
      const awayLionY = hy - s.y;
      const awayLionLen = Math.max(1, Math.hypot(awayLionX, awayLionY));
      const lx = awayLionX / awayLionLen;
      const ly = awayLionY / awayLionLen;

      const dot = rx * lx + ry * ly;
      if (dot > 0.15) {
        return Math.atan2(ry * 0.65 + ly * 0.35, rx * 0.65 + lx * 0.35);
      }
      return Math.atan2(ry, rx);
    };

    const maybeDropBonus = (x: number, y: number) => {
      if (s.bonuses.length >= 3) return;
      if (Math.random() > 0.42) return;
      const pool: LionBonusKind[] = ['megaroar'];
      if (s.swiftStacks < 4) pool.push('swift');
      if (s.maneOrbs < 2) pool.push('mane');
      if (s.cubSafety < 95) pool.push('cubheal');
      s.bonuses.push({
        x: Math.max(70, Math.min(ARCADE_W - 70, x)),
        y: Math.max(90, Math.min(ARCADE_H - 70, y)),
        kind: pool[Math.floor(Math.random() * pool.length)],
      });
    };

    const scareHyena = (h: LionState['hyenas'][number]) => {
      if (h.scared) return;
      h.scared = true;
      const a = computeOutwardFleeAngle(h.x, h.y);
      h.vx = Math.cos(a) * 320;
      h.vy = Math.sin(a) * 320;
      rt.score += 120;
      s.popups.push({ x: h.x, y: h.y - 18, text: '+120!', color: '#fde047', life: 1.0 });
      rt.banner = 'Rugissement ! Hyène mise en fuite (+120)';
      maybeDropBonus(h.x, h.y);
    };

    const tapNearLion =
      input.justTap &&
      input.tapX !== null &&
      input.tapY !== null &&
      Math.hypot(input.tapX - s.x, input.tapY - s.y) < 58;

    const hitAlphaBoss = () => {
      if (!s.boss || s.boss.hp <= 0 || s.boss.invuln > 0) return;
      const b = s.boss;
      b.hp -= 1;
      b.invuln = 0.65;
      b.stunned = 1.1;
      const pushA = computeOutwardFleeAngle(b.x, b.y);
      b.x = Math.max(40, Math.min(ARCADE_W - 40, b.x + Math.cos(pushA) * 90));
      b.y = Math.max(70, Math.min(ARCADE_H - 40, b.y + Math.sin(pushA) * 90));
      if (b.hp <= 0) {
        rt.score += 600;
        s.lastBossLevel = Math.max(s.lastBossLevel, Math.floor(rt.score / 500) + 1);
        fx.win();
        s.popups.push({ x: b.x, y: b.y - 24, text: 'ALPHA KO +600!', color: '#fde047', life: 1.4 });
        rt.banner = 'Hyène Alpha vaincue (+600 pts) !';
        s.bonuses.push({ x: b.x, y: b.y, kind: 'megaroar' });
        s.boss = null;
      } else {
        rt.score += 200;
        if (fx.bossHit) fx.bossHit();
        else fx.good();
        s.popups.push({ x: b.x, y: b.y - 24, text: `Repoussée! (${b.hp} PV)`, color: '#fb923c', life: 1.0 });
        rt.banner = `Hyène Alpha repoussée ! Encore ${b.hp} rugissement(s) !`;
      }
    };

    if ((input.justAction || input.action || tapNearLion) && s.roarCooldown <= 0) {
      s.roarCooldown = s.megaroarTimer > 0 ? 0.52 : 0.85;
      s.roarRadius = 32;
      s.roarAlpha = 1;
      s.pounceTimer = 0.25;
      fx.roar();

      const roarRange = s.megaroarTimer > 0 ? 480 : 290;
      for (const h of s.hyenas) {
        if (Math.hypot(h.x - s.x, h.y - s.y) < roarRange) {
          scareHyena(h);
        }
      }
      if (s.boss && Math.hypot(s.boss.x - s.x, s.boss.y - s.y) < roarRange) {
        hitAlphaBoss();
      }
      if (s.vulture && s.vulture.stunned <= 0 && Math.hypot(s.vulture.x - s.x, s.vulture.y - s.y) < roarRange) {
        s.vulture.stunned = 5.5;
        rt.score += 160;
        fx.good();
        s.popups.push({ x: s.vulture.x, y: s.vulture.y - 18, text: 'Vautour +160!', color: '#fde047', life: 1.0 });
      }
    }

    s.x = Math.max(32, Math.min(ARCADE_W - 32, s.x + s.vx * dt));
    s.y = Math.max(60, Math.min(ARCADE_H - 36, s.y + s.vy * dt));
    for (const br of s.brambles ?? []) {
      const db = Math.hypot(s.x - br.x, s.y - br.y);
      if (db < br.r + 18 && db > 0.1) {
        const nx = (s.x - br.x) / db;
        const ny = (s.y - br.y) / db;
        s.x = Math.max(32, Math.min(ARCADE_W - 32, br.x + nx * (br.r + 20)));
        s.y = Math.max(60, Math.min(ARCADE_H - 36, br.y + ny * (br.r + 20)));
      }
    }

    // Collect savanna orbs
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      if (Math.hypot(bn.x - s.x, bn.y - s.y) < 40) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'megaroar') {
          s.megaroarTimer = Math.min(24, s.megaroarTimer + 12);
          rt.banner = 'Méga Rugissement activé (12s) : onde dorée géante !';
          s.popups.push({ x: s.x, y: s.y - 26, text: 'MégaRugi!', color: '#fde047', life: 1.1 });
        } else if (bn.kind === 'swift') {
          if (s.swiftStacks < 4) {
            s.swiftStacks += 1;
            rt.banner = `Foulée Royale ×${s.swiftStacks} : vitesse +${s.swiftStacks * 16}% !`;
            s.popups.push({ x: s.x, y: s.y - 26, text: `Foulée+${s.swiftStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'mane') {
          if (s.maneOrbs < 2) {
            s.maneOrbs += 1;
            rt.banner = `Esprit Gardien ×${s.maneOrbs} : repousse les hyènes automatiquement !`;
            s.popups.push({ x: s.x, y: s.y - 26, text: `Esprit×${s.maneOrbs}`, color: '#fb923c', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else {
          s.cubSafety = Math.min(100, s.cubSafety + 25);
          rt.score += 80;
          rt.banner = 'Soin Royal : +25% protection des lionceaux !';
          s.popups.push({ x: s.x, y: s.y - 26, text: '+25% Lionceaux!', color: '#fda4af', life: 1.1 });
        }
      }
    }

    // Orbiting mane spirits scare nearby hyenas automatically
    if (s.maneOrbs > 0) {
      for (let k = 0; k < s.maneOrbs; k++) {
        const ang = s.orbitAngle + k * Math.PI;
        const ox = s.x + Math.cos(ang) * 52;
        const oy = s.y + Math.sin(ang) * 52;
        for (const h of s.hyenas) {
          if (!h.scared && Math.hypot(h.x - ox, h.y - oy) < 48) {
            scareHyena(h);
            fx.roar();
          }
        }
      }
    }

    // Gazelles flee if lion is visible outside grass
    for (const gz of s.gazelles) {
      const dist = Math.hypot(gz.x - s.x, gz.y - s.y);
      if (!s.inGrass && dist < 140) {
        gz.alerted = true;
        const away = Math.atan2(gz.y - s.y, gz.x - s.x);
        gz.vx = Math.cos(away) * 200;
        gz.vy = Math.sin(away) * 200;
      } else {
        gz.alerted = false;
      }
      gz.x += gz.vx * dt;
      gz.y += gz.vy * dt;
      if (gz.x < 40 || gz.x > ARCADE_W - 40) gz.vx *= -1;
      if (gz.y < 70 || gz.y > ARCADE_H - 40) gz.vy *= -1;

      if (dist < 36) {
        const pts = (s.inGrass ? 180 : 140) * s.combo;
        rt.score += pts;
        const streak = s.combo;
        s.combo = Math.min(4, s.combo + 1);
        s.comboTimer = 6.5;
        if (streak > 1 && fx.combo) fx.combo(streak);
        else fx.good();
        s.popups.push({ x: gz.x, y: gz.y - 16, text: `+${pts}!`, color: '#a7f3d0', life: 1.1 });
        rt.banner = `Embuscade réussie (+${pts}, Combo ×${s.combo - 1}) !`;
        maybeDropBonus(gz.x, gz.y);
        gz.x = Math.random() < 0.5 ? 65 : ARCADE_W - 65;
        gz.y = 95 + Math.random() * (ARCADE_H - 180);
        gz.vx = (Math.random() - 0.5) * 140;
        gz.vy = (Math.random() - 0.5) * 140;
      }
    }

    // Hyenas creep toward Pride Rock (360, 320), unless blocked/scared by the lion
    for (let i = s.hyenas.length - 1; i >= 0; i--) {
      const h = s.hyenas[i];
      if (!h.scared) {
        const distLion = Math.hypot(h.x - s.x, h.y - s.y);
        if (distLion < 48 || (s.pounceTimer > 0 && distLion < 86)) {
          scareHyena(h);
          fx.roar();
        } else if (distLion < 78) {
          const pushAngle = computeOutwardFleeAngle(h.x, h.y);
          h.x += Math.cos(pushAngle) * 195 * dt;
          h.y += Math.sin(pushAngle) * 195 * dt;
          continue;
        }
      }

      if (h.scared) {
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        if (h.x < -30 || h.x > ARCADE_W + 30 || h.y < -30 || h.y > ARCADE_H + 30) {
          h.scared = false;
          const edge = Math.floor(Math.random() * 4);
          h.x = edge === 0 ? 10 : edge === 1 ? ARCADE_W - 10 : Math.random() * ARCADE_W;
          h.y = edge === 2 ? 40 : edge === 3 ? ARCADE_H - 10 : Math.random() * ARCADE_H;
        }
      } else {
        const a = Math.atan2(rockY - h.y, rockX - h.x);
        h.x += Math.cos(a) * (h.speed + rt.level * 3) * dt;
        h.y += Math.sin(a) * (h.speed + rt.level * 3) * dt;
        if (Math.hypot(h.x - rockX, h.y - rockY) < 42) {
          s.cubSafety = Math.max(0, s.cubSafety - 13 * dt);
          if (s.cubSafety <= 0) {
            rt.lives = 0;
            rt.status = 'gameover';
            rt.statusText = 'Les hyènes ont envahi le rocher des lionceaux.';
            return;
          }
        }
      }
    }

    // Alpha Hyena Boss (spawns once per even level >= 2)
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      b.stunned = Math.max(0, b.stunned - dt);
      const distLion = Math.hypot(b.x - s.x, b.y - s.y);
      if (distLion < 54 && b.invuln <= 0) {
        hitAlphaBoss();
      } else if (s.boss && b.stunned <= 0) {
        if (distLion < 78) {
          const pushA = computeOutwardFleeAngle(b.x, b.y);
          b.x += Math.cos(pushA) * 165 * dt;
          b.y += Math.sin(pushA) * 165 * dt;
        } else {
          const a = Math.atan2(rockY - b.y, rockX - b.x);
          b.x += Math.cos(a) * (50 + rt.level * 3.5) * dt;
          b.y += Math.sin(a) * (50 + rt.level * 3.5) * dt;
          if (Math.hypot(b.x - rockX, b.y - rockY) < 46) {
            s.cubSafety = Math.max(0, s.cubSafety - 16 * dt);
            if (s.cubSafety <= 0) {
              rt.lives = 0;
              rt.status = 'gameover';
              rt.statusText = 'L’Hyène Alpha a pris le rocher des lionceaux.';
              return;
            }
          }
        }
      }
    }

    // Level 2+: Guarding Lioness actively intercepts approaching hyenas & swats swooping vultures
    if (rt.level >= 2) {
      const threatHyena = s.hyenas
        .filter((h) => !h.scared && Math.hypot(h.x - rockX, h.y - rockY) < 220)
        .sort((a, b) => Math.hypot(a.x - rockX, a.y - rockY) - Math.hypot(b.x - rockX, b.y - rockY))[0];
      if (threatHyena) {
        const targetA = Math.atan2(threatHyena.y - rockY, threatHyena.x - rockX);
        const curA = s.lionessAngle ?? 0;
        let diff = targetA - curA;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        s.lionessAngle = curA + Math.max(-3.6 * dt, Math.min(3.6 * dt, diff));
      } else {
        s.lionessAngle = (s.lionessAngle ?? 0) + dt * 1.65;
      }
      const lx = rockX + Math.cos(s.lionessAngle) * 86;
      const ly = rockY + Math.sin(s.lionessAngle) * 86;
      s.lionessX = lx;
      s.lionessY = ly;
      for (const h of s.hyenas) {
        if (!h.scared && Math.hypot(h.x - lx, h.y - ly) < 62 && (s.lionessCooldown ?? 0) <= 0) {
          s.lionessCooldown = 3.0;
          s.lionessAssist = { x: h.x, y: h.y, timer: 0.45 };
          spawnParticles(s.particles!, h.x, h.y, 8, { color: '#fde047', kind: 'spark', speed: 120, size: 4.5, life: 0.55 });
          scareHyena(h);
          fx.roar();
          rt.banner = 'Lionne Gardienne a repoussé une hyène !';
          break;
        }
      }
      if (s.vulture && s.vulture.stunned <= 0 && Math.hypot(s.vulture.x - lx, s.vulture.y - ly) < 76) {
        s.vulture.stunned = 5.0;
        s.lionessAssist = { x: s.vulture.x, y: s.vulture.y, timer: 0.45 };
        rt.score += 140;
        fx.good();
        spawnParticles(s.particles!, s.vulture.x, s.vulture.y, 8, { color: '#fde047', kind: 'feather', speed: 110, size: 4, life: 0.55 });
        s.popups.push({ x: s.vulture.x, y: s.vulture.y - 18, text: 'Lionne +140!', color: '#fde047', life: 1.0 });
      }
    }

    // Level 3+: Swooping Vulture monster dives periodically at the lion/cubs unless roared away
    if (s.vulture) {
      s.vulture.stunned = Math.max(0, s.vulture.stunned - dt);
      if (s.vulture.stunned <= 0) {
        s.vulture.swoopPhase += dt * 1.8;
        s.vulture.x += s.vulture.vx * dt;
        s.vulture.y += s.vulture.vy * dt + Math.sin(s.vulture.swoopPhase) * 35 * dt;
        if (s.vulture.x < 55 || s.vulture.x > ARCADE_W - 55) s.vulture.vx *= -1;
        if (s.vulture.y < 80 || s.vulture.y > ARCADE_H - 80) s.vulture.vy *= -1;
        if (Math.hypot(s.vulture.x - rockX, s.vulture.y - rockY) < 44) {
          s.cubSafety = Math.max(0, s.cubSafety - 11 * dt);
        }
      }
    }

    rt.level = levelNow(rt, Math.floor(rt.score / 500) + 1);
    s.discoveredLevel = s.discoveredLevel ?? 1;
    if (rt.level > s.discoveredLevel) {
      s.discoveredLevel = rt.level;
      if (rt.level >= 2 && (!s.brambles || s.brambles.length === 0)) {
        s.brambles = [
          { x: 245, y: 320, r: 22 },
          { x: 475, y: 320, r: 22 },
        ];
      }
      if (rt.level >= 3 && !s.vulture) {
        s.vulture = { x: 140, y: 120, vx: 115, vy: 75, stunned: 0, swoopPhase: 0 };
      }
      if (rt.level >= 4 && (s.brambles?.length ?? 0) < 3) {
        s.brambles = [...(s.brambles ?? []), { x: 360, y: 165, r: 22 }];
      }
      if (rt.level === 3) {
        rt.banner = 'Niv.3 : Vautour Piqueur rôde ! Rugissez pour le faire fuir !';
      } else if (rt.level === 4) {
        rt.banner = 'Niv.4 : Ronces épaisses et meute de 4 hyènes !';
      }
    }
    if (rt.level >= 2 && rt.level % 2 === 0 && s.lastBossLevel < rt.level && !s.boss && bossTime(rt, s.time)) {
      s.lastBossLevel = rt.level;
      s.boss = { x: ARCADE_W - 45, y: 110, hp: 4, maxHp: 4, invuln: 0, stunned: 0 };
      fx.warn();
      rt.banner = 'BOSS Hyène Alpha + Lionne alliée & buissons de ronces !';
    }
    while (s.hyenas.length < Math.min(4, Math.max(2, rt.level))) {
      s.hyenas.push({
        x: ARCADE_W - 20,
        y: 80 + s.hyenas.length * 120,
        speed: 48 + rt.level * 4.5,
        scared: false,
        vx: 0,
        vy: 0,
      });
    }

    const passives: string[] = [];
    if (s.megaroarTimer > 0) passives.push(`Méga ${Math.ceil(s.megaroarTimer)}s`);
    if (s.swiftStacks > 0) passives.push(`Foul+${s.swiftStacks}`);
    if (s.maneOrbs > 0) passives.push(`Espr×${s.maneOrbs}`);

    rt.metrics = [
      { label: 'Lionceaux', value: `${Math.round(s.cubSafety)}%`, tone: s.cubSafety < 45 ? 'warn' : 'good' },
      { label: 'Combo', value: `×${s.combo}`, tone: s.combo > 1 ? 'good' : 'normal' },
      passives.length > 0
        ? { label: 'Bonus', value: passives.join(' · '), tone: 'good' }
        : { label: 'Hyènes', value: `${s.hyenas.length}` },
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    ctx.fillStyle = '#c89b52';
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Tall grass stealth patches
    for (const g of s.grassPatches) {
      ctx.fillStyle = '#6f7f32';
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8da042';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(g.x + i * 16, g.y + 18);
        ctx.lineTo(g.x + i * 16 - 5, g.y - 12);
        ctx.stroke();
      }
    }

    // Level 2+: Thorny savanna brambles
    for (const br of s.brambles ?? []) {
      drawThornyBrambleSprite(ctx, br.x, br.y, br.r);
    }

    // Pride Rock & Cubs
    ctx.fillStyle = '#78716c';
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(360, 320, 44, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawLionCubSprite(ctx, 349, 316);
    drawLionCubSprite(ctx, 371, 322);

    // Level 2+: Guarding Lioness companion orbiting Pride Rock
    if (rt.level >= 2) {
      const ang = s.lionessAngle ?? 0;
      const lx = s.lionessX ?? 360 + Math.cos(ang) * 86;
      const ly = s.lionessY ?? 320 + Math.sin(ang) * 86;
      if (s.lionessAssist) {
        drawCompanionAssistBeam(ctx, lx, ly, s.lionessAssist.x, s.lionessAssist.y, '#fde047', s.lionessAssist.timer / 0.45);
      }
      drawLionessCompanionSprite(ctx, lx, ly, ang + Math.PI / 2, s.time, Boolean(s.lionessAssist));
      drawCompanionTag(ctx, lx, ly - 24, 'Lionne', '#fde047');
    }

    // Roar shockwave
    if (s.roarAlpha > 0) {
      ctx.strokeStyle =
        s.megaroarTimer > 0
          ? `rgba(250, 204, 21, ${s.roarAlpha.toFixed(2)})`
          : `rgba(254, 240, 138, ${s.roarAlpha.toFixed(2)})`;
      ctx.lineWidth = s.megaroarTimer > 0 ? 7 : 5;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.roarRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Savanna power-up orbs
    for (const bn of s.bonuses) {
      const vis = LION_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.time, vis.color, vis.symbol, vis.tag);
    }

    // Gazelles
    for (const gz of s.gazelles) {
      drawGazelleSprite(ctx, gz.x, gz.y, gz.vx, gz.alerted, s.time);
    }

    // Hyenas
    for (const h of s.hyenas) {
      const hyAngle = h.scared ? Math.atan2(h.vy, h.vx) : Math.atan2(320 - h.y, 360 - h.x);
      drawHyenaSprite(ctx, h.x, h.y, hyAngle, h.scared, s.time);
    }

    // Level 3+: Swooping Vulture
    if (s.vulture && s.vulture.stunned <= 0) {
      drawVultureMonsterSprite(
        ctx,
        s.vulture.x,
        s.vulture.y,
        0.85 + Math.sin(s.vulture.swoopPhase) * 0.25,
        s.time,
      );
    }

    // Orbiting guardian mane spirits
    if (s.maneOrbs > 0) {
      for (let k = 0; k < s.maneOrbs; k++) {
        const ang = s.orbitAngle + k * Math.PI;
        const ox = s.x + Math.cos(ang) * 52;
        const oy = s.y + Math.sin(ang) * 52;
        ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
        ctx.beginPath();
        ctx.arc(ox, oy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(ox, oy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (s.megaroarTimer > 0) drawShieldAura(ctx, s.x, s.y, 34, 1, '250, 204, 21');
    drawSpeedStreaks(ctx, s.x, s.y, s.swiftStacks, true);

    // Alpha Hyena Boss
    if (s.boss && s.boss.hp > 0) {
      const bAngle = Math.atan2(320 - s.boss.y, 360 - s.boss.x);
      drawAlphaHyenaBoss(ctx, s.boss.x, s.boss.y, bAngle, s.boss.invuln, s.boss.stunned, s.time);
      drawBossHealthBar(ctx, 'Hyène Alpha', s.boss.hp, s.boss.maxHp, '#fb923c');
    }

    // Lion
    drawLionTopDownSprite(
      ctx,
      s.x,
      s.y,
      s.facingAngle,
      s.inGrass,
      s.pounceTimer > 0,
      s.time,
    );
    drawParticles(ctx, s.particles ?? []);
    drawFloatingPopups(ctx, s.popups);
  },
};
