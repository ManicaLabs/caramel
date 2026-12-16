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
  drawKingBisonBoss,
  drawMegaOctopusBoss,
  drawWalrusBoss,
} from '../bossSprites';
import {
  drawDolphinSprite,
  drawHorseSprite,
  drawJellyfishSprite,
  drawPenguinSprite,
  drawSardineSprite,
} from '../sprites';
import {
  drawBabySealCompanionSprite,
  drawCompanionAssistBeam,
  drawCompanionTag,
  drawCrowMonsterSprite,
  drawFoalCompanionSprite,
  drawIceBoulderSprite,
  drawMudPuddleSprite,
  drawPufferfishMonsterSprite,
  drawSeaTurtleCompanionSprite,
  drawSeagullMonsterSprite,
  drawThornyBrambleSprite,
  drawWhirlpoolSprite,
} from '../levelElements';

/* ============================================================================
 * 4. CHEVAL — Grand Galop de la Prairie (Allures, sauts, Pégase & passifs)
 * ============================================================================ */
export type ChevalBonusKind = 'horseshoe' | 'wings' | 'shield' | 'carrot';

const CHEVAL_BONUS_VIS: Record<ChevalBonusKind, { color: string; symbol: string; tag: string }> = {
  horseshoe: { color: '#4ade80', symbol: '»', tag: 'Fer+' },
  wings: { color: '#facc15', symbol: '✦', tag: 'Pégase' },
  shield: { color: '#34d399', symbol: '🛡', tag: 'Armure' },
  carrot: { color: '#fb7185', symbol: '♥', tag: 'Carotte' },
};

export interface ChevalState {
  gait: 1 | 2 | 3; // 1 Trot, 2 Galop, 3 Sprint
  stamina: number;
  distance: number;
  targetDist: number;
  y: number;
  vy: number;
  onGround: boolean;
  jumpBufferTimer: number;
  airJumpsLeft: number;
  invuln: number;
  horseshoeStacks: number;
  wingsTimer: number;
  shield: number;
  combo: number;
  obstacles: Array<{ x: number; kind: 'fence' | 'wall' | 'trough' | 'apple' | 'mud' | 'bramble'; hit: boolean; cleared?: boolean }>;
  crows?: Array<{ x: number; y: number; hit: boolean }>;
  discoveredLevel?: number;
  bonuses: Array<{ x: number; y: number; kind: ChevalBonusKind }>;
  popups: FloatingPopup[];
  boss: {
    hp: number;
    maxHp: number;
    x: number;
    attackTimer: number;
    waveX: number | null;
    waveCleared: boolean;
    invuln: number;
  } | null;
  spawnTimer: number;
  legPhase: number;
  foalY?: number;
  foalMudCooldown?: number;
  foalAssist?: { x: number; y: number; timer: number } | null;
  particles?: AnimParticle[];
  time: number;
}

export const chevalEngine: ArcadeGameEngine<ChevalState> = {
  id: 'cheval',
  controlScheme: 'lr-action',
  actionLabel: 'Sauter',
  leftLabel: 'Allure -',
  rightLabel: 'Allure +',
  backdropColors: ['#c26d38', '#451a03'],
  instructions:
    'Réglez l’allure et sautez ! Dès le Niv.2 : Poulain compagnon & flaques de boue ; Niv.3 : Ronces & Corbeaux rase-motte ; Boss Roi Bison en fin d’étape !',
  createInitial: () => ({
    state: {
      gait: 2,
      stamina: 100,
      distance: 0,
      targetDist: 1000,
      y: 470,
      vy: 0,
      onGround: true,
      jumpBufferTimer: 0,
      airJumpsLeft: 0,
      invuln: 0,
      horseshoeStacks: 0,
      wingsTimer: 0,
      shield: 0,
      combo: 1,
      obstacles: [{ x: 660, kind: 'fence', hit: false }],
      crows: [],
      discoveredLevel: 1,
      bonuses: [{ x: 520, y: 375, kind: 'wings' }],
      popups: [],
      boss: null,
      spawnTimer: 2.0,
      legPhase: 0,
      foalY: 470,
      foalMudCooldown: 0,
      foalAssist: null,
      particles: [],
      time: 0,
    },
    score: 0,
    lives: 5,
    maxLives: 5,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Sautez les haies en rythme et attrapez les orbes de Pégase !',
    metrics: [
      { label: 'Endurance', value: '100%' },
      { label: 'Étape', value: '0/1000m' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.invuln = Math.max(0, s.invuln - dt);
    s.wingsTimer = Math.max(0, s.wingsTimer - dt);
    s.foalMudCooldown = Math.max(0, (s.foalMudCooldown ?? 0) - dt);
    s.particles = s.particles ?? [];
    stepParticles(s.particles, dt);
    if (s.foalAssist) {
      s.foalAssist.timer -= dt;
      if (s.foalAssist.timer <= 0) s.foalAssist = null;
    }
    stepFloatingPopups(s.popups, dt);

    if (input.justRight && s.gait < 3) {
      s.gait = (s.gait + 1) as 1 | 2 | 3;
    } else if (input.justLeft && s.gait > 1) {
      s.gait = (s.gait - 1) as 1 | 2 | 3;
    }

    const baseSpeed = s.gait === 1 ? 155 : s.gait === 2 ? 235 : 325;
    const speed = baseSpeed * (1 + s.horseshoeStacks * 0.1) + (s.wingsTimer > 0 ? 45 : 0);
    const drainMult = Math.max(0.4, 1 - s.horseshoeStacks * 0.15);
    const drain = s.gait === 1 ? -11 : (s.gait === 2 ? 4.2 : 10.5) * drainMult;
    const foalStaminaRegen = rt.level >= 2 ? 4.5 : 0;
    s.stamina = Math.max(0, Math.min(100, s.stamina + (foalStaminaRegen - drain) * dt));
    if (s.stamina <= 0 && s.gait > 1) {
      s.gait = 1;
      fx.warn();
      rt.banner = 'Cheval fatigué — passage au Trot !';
    }

    s.distance += speed * 0.14 * dt;
    s.legPhase += speed * dt * 0.05;
    if (s.onGround && Math.random() < dt * (s.gait === 3 ? 16 : 8)) {
      spawnParticles(s.particles, 136, 472, 1, { color: '#d6b48c', kind: 'dust', speed: 45, size: 3.8, life: 0.35, vyBias: -14 });
    }

    // Level 2+: Foal leaps over obstacles cleanly alongside the Horse
    const nearHazard = s.obstacles.some(
      (o) => !o.hit && (o.kind === 'fence' || o.kind === 'wall' || o.kind === 'bramble' || o.kind === 'mud') && o.x > 65 && o.x < 190,
    );
    const targetFoalY = nearHazard ? 410 : Math.min(470, s.y + 8);
    s.foalY = (s.foalY ?? 470) + (targetFoalY - (s.foalY ?? 470)) * Math.min(1, 10 * dt);

    s.jumpBufferTimer = Math.max(0, s.jumpBufferTimer - dt);
    const wantJump = input.justAction || input.justUp || input.justTap || input.swipeDir === 'up';
    if (wantJump) {
      s.jumpBufferTimer = 0.12;
    }
    if (s.jumpBufferTimer > 0 && (s.onGround || (s.wingsTimer > 0 && s.airJumpsLeft > 0))) {
      if (!s.onGround) s.airJumpsLeft -= 1;
      s.vy = -590;
      s.onGround = false;
      s.jumpBufferTimer = 0;
      spawnParticles(s.particles, 160, s.y, 6, { color: '#fde68a', kind: s.wingsTimer > 0 ? 'feather' : 'dust', speed: 85, size: 4.5, life: 0.45 });
      fx.jump();
    }
    const wasOnGround = s.onGround;
    const gravity = s.wingsTimer > 0 ? 1040 : 1320;
    s.vy = Math.min(820, s.vy + gravity * dt);
    s.y += s.vy * dt;
    if (s.y >= 470) {
      s.y = 470;
      s.vy = 0;
      s.onGround = true;
      s.airJumpsLeft = s.wingsTimer > 0 ? 1 : 0;
      if (!wasOnGround) {
        spawnParticles(s.particles, 160, 472, 6, { color: '#d6b48c', kind: 'dust', speed: 75, size: 4, life: 0.4 });
        fx.land?.();
      }
    }

    s.crows = s.crows ?? [];
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0 && !s.boss) {
      s.spawnTimer = Math.max(0.88, 1.45 - rt.level * 0.08) + Math.random() * 0.65;
      const roll = Math.random();
      let kind: ChevalState['obstacles'][number]['kind'];
      if (rt.level >= 3 && roll < 0.18) {
        kind = 'bramble';
      } else if (rt.level >= 2 && roll < 0.34) {
        kind = 'mud';
      } else if (roll < 0.58) {
        kind = 'fence';
      } else if (roll < 0.78) {
        kind = 'wall';
      } else if (roll < 0.9) {
        kind = 'trough';
      } else {
        kind = 'apple';
      }
      s.obstacles.push({ x: ARCADE_W + 50, kind, hit: false });

      if (rt.level >= 3 && Math.random() < 0.28) {
        s.crows.push({ x: ARCADE_W + 120, y: 368, hit: false });
      }

      if (Math.random() < 0.34 && s.bonuses.length < 2) {
        const pool: ChevalBonusKind[] = ['wings'];
        if (s.horseshoeStacks < 4) pool.push('horseshoe');
        if (s.shield < 2) pool.push('shield');
        if (rt.lives < rt.maxLives || s.stamina < 65) pool.push('carrot');
        s.bonuses.push({
          x: ARCADE_W + 90,
          y: 355 + (Math.random() > 0.5 ? -30 : 35),
          kind: pool[Math.floor(Math.random() * pool.length)],
        });
      }
    }

    // Move & collect bonuses
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      bn.x -= speed * dt;
      if (Math.hypot(bn.x - 160, bn.y - (s.y - 25)) < 44) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'horseshoe') {
          if (s.horseshoeStacks < 4) {
            s.horseshoeStacks += 1;
            rt.banner = `Fer Doré ×${s.horseshoeStacks} : vitesse et endurance renforcées !`;
            s.popups.push({ x: 160, y: s.y - 52, text: `Fer+${s.horseshoeStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'wings') {
          s.wingsTimer = Math.min(20, s.wingsTimer + 10);
          s.airJumpsLeft = 1;
          rt.banner = 'Ailes de Pégase (10s) : double saut céleste activé !';
          s.popups.push({ x: 160, y: s.y - 52, text: 'Pégase!', color: '#fde047', life: 1.1 });
        } else if (bn.kind === 'shield') {
          if (s.shield < 2) {
            s.shield += 1;
            rt.banner = `Armure de Prairie ×${s.shield} activée !`;
            s.popups.push({ x: 160, y: s.y - 52, text: 'Armure!', color: '#34d399', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else {
          s.stamina = 100;
          if (rt.lives < rt.maxLives) rt.lives = Math.min(rt.maxLives, rt.lives + 1);
          rt.score += 100;
          rt.banner = 'Carotte Royale : +1 vie et endurance à 100% !';
          s.popups.push({ x: 160, y: s.y - 52, text: 'Carotte!', color: '#fda4af', life: 1.1 });
        }
      } else if (bn.x < -50) {
        s.bonuses.splice(i, 1);
      }
    }

    for (let i = s.obstacles.length - 1; i >= 0; i--) {
      const ob = s.obstacles[i];
      ob.x -= speed * dt;
      if (!ob.hit && Math.abs(ob.x - 160) < 36) {
        if (ob.kind === 'trough' && s.y >= 425) {
          ob.hit = true;
          s.stamina = Math.min(100, s.stamina + 40);
          fx.splash();
          s.popups.push({ x: 160, y: s.y - 45, text: '+40% Endur!', color: '#38bdf8', life: 0.9 });
          rt.banner = 'Abreuvoir ! +40% endurance';
        } else if (ob.kind === 'mud' && s.y >= 452) {
          ob.hit = true;
          if (rt.level >= 2 && (s.foalMudCooldown ?? 0) <= 0) {
            s.foalMudCooldown = 4.5;
            s.foalAssist = { x: ob.x, y: 468, timer: 0.45 };
            fx.good();
            spawnParticles(s.particles!, ob.x, 464, 7, { color: '#fde047', kind: 'spark', speed: 85, size: 4, life: 0.45 });
            s.popups.push({ x: 140, y: s.y - 38, text: 'Poulain esquive Boue!', color: '#fde047', life: 0.9 });
          } else {
            s.stamina = Math.max(0, s.stamina - 16);
            fx.splash();
            s.popups.push({ x: 160, y: s.y - 35, text: 'Boue -16%', color: '#a16207', life: 0.9 });
            rt.banner = 'Flaque de boue ! Sautez par-dessus pour garder votre élan !';
          }
        } else if (ob.kind === 'apple' && (s.y <= 440 || rt.level >= 2)) {
          ob.hit = true;
          if (rt.level >= 2 && s.y > 440) {
            s.foalAssist = { x: ob.x, y: 385, timer: 0.45 };
          }
          const pts = 120 * s.combo;
          rt.score += pts;
          s.stamina = Math.min(100, s.stamina + 22);
          fx.bonus();
          spawnParticles(s.particles!, ob.x, 385, 6, { color: '#fca5a5', kind: 'spark', speed: 95, size: 4, life: 0.45 });
          s.popups.push({ x: 160, y: s.y - 45, text: rt.level >= 2 ? `Poulain +${pts}!` : `+${pts}!`, color: '#fca5a5', life: 0.9 });
          rt.banner = `Pomme croquante (+${pts} pts) !`;
        } else if ((ob.kind === 'fence' || ob.kind === 'wall' || ob.kind === 'bramble') && s.y > 426 && s.invuln <= 0) {
          ob.hit = true;
          if (s.shield > 0) {
            s.shield -= 1;
            s.invuln = 1.4;
            if (fx.shield) fx.shield();
            else fx.warn();
            s.popups.push({ x: 160, y: s.y - 50, text: 'Armure!', color: '#34d399', life: 1.0 });
            rt.banner = 'Armure de Prairie a absorbé l’obstacle !';
          } else {
            s.invuln = 2.0;
            s.combo = 1;
            rt.lives -= 1;
            fx.hit();
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = `Course arrêtée à ${Math.round(s.distance)}m !`;
              return;
            }
          }
        }
      }
      if (!ob.hit && !ob.cleared && (ob.kind === 'fence' || ob.kind === 'wall' || ob.kind === 'bramble' || ob.kind === 'mud') && ob.x < 120) {
        ob.cleared = true;
        const pts = 40 * s.combo;
        rt.score += pts;
        s.combo = Math.min(5, s.combo + 1);
        s.popups.push({ x: 145, y: 410, text: `Saut ×${s.combo - 1} +${pts}`, color: '#fde047', life: 0.85 });
      }
      if (ob.x < -60) s.obstacles.splice(i, 1);
    }

    // Level 3+: Low-flying crow hazard (duck by staying on ground!)
    for (let i = s.crows.length - 1; i >= 0; i--) {
      const cr = s.crows[i];
      cr.x -= (speed + 95) * dt;
      if (!cr.hit && Math.abs(cr.x - 160) < 32 && Math.abs(s.y - 38 - cr.y) < 32 && s.invuln <= 0) {
        cr.hit = true;
        if (s.shield > 0) {
          s.shield -= 1;
          s.invuln = 1.2;
          fx.shield?.();
          s.popups.push({ x: 160, y: s.y - 50, text: 'Armure!', color: '#34d399', life: 0.9 });
        } else {
          s.invuln = 1.6;
          rt.lives -= 1;
          fx.hit();
          rt.banner = 'Corbeau rase-motte ! Restez au sol pour passer dessous !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = `Stoppé par un corbeau à ${Math.round(s.distance)}m !`;
            return;
          }
        }
      }
      if (cr.x < -50) s.crows.splice(i, 1);
    }

    rt.score += Math.round(speed * 0.08 * dt);

    // King Bison Boss at each distance stage target
    if (s.distance >= s.targetDist && !s.boss) {
      s.boss = {
        hp: 3,
        maxHp: 3,
        x: 600,
        attackTimer: 0.9,
        waveX: null,
        waveCleared: false,
        invuln: 0,
      };
      fx.warn();
      rt.banner = 'BOSS DE FIN D’ÉTAPE : Roi Bison ! Sautez ses 3 ondes de choc !';
    }

    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      if (b.waveX === null) {
        b.attackTimer -= dt;
        if (b.attackTimer <= 0) {
          b.waveX = b.x - 52;
          b.waveCleared = false;
          b.attackTimer = 1.2;
          fx.roar();
        }
      } else {
        b.waveX -= (speed * 1.1 + 80) * dt;
        if (Math.abs(b.waveX - 160) < 32 && s.y > 426 && s.invuln <= 0) {
          b.waveX = null;
          if (s.shield > 0) {
            s.shield -= 1;
            s.invuln = 1.4;
            if (fx.shield) fx.shield();
            else fx.warn();
            s.popups.push({ x: 160, y: s.y - 45, text: 'Armure!', color: '#34d399', life: 1.0 });
            rt.banner = 'Armure a bloqué l’onde du Roi Bison !';
          } else {
            s.invuln = 1.8;
            s.combo = 1;
            rt.lives -= 1;
            fx.hit();
            rt.banner = 'Touché par l’onde ! Sautez par-dessus !';
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = `Le Roi Bison a arrêté votre galop à ${Math.round(s.distance)}m !`;
              return;
            }
          }
        } else if (!b.waveCleared && b.waveX < 115) {
          b.waveCleared = true;
          b.hp -= 1;
          b.invuln = 0.5;
          if (b.hp <= 0) {
            rt.level += 1;
            s.targetDist += 1600;
            rt.score += 700;
            fx.win();
            s.popups.push({ x: b.x, y: 390, text: 'BISON KO +700!', color: '#fde047', life: 1.4 });
            rt.banner = `Roi Bison vaincu (+700 pts) ! En route pour l’étape ${rt.level} !`;
            s.bonuses.push({ x: 580, y: 365, kind: 'carrot' });
            s.boss = null;
          } else {
            rt.score += 220;
            if (fx.bossHit) fx.bossHit();
            else fx.good();
            s.popups.push({ x: b.x, y: 390, text: `Esquivé! (${b.hp} PV)`, color: '#fb923c', life: 1.0 });
            rt.banner = `Onde esquivée ! Roi Bison vacille (${b.hp} PV) !`;
          }
        } else if (b.waveX < -40) {
          b.waveX = null;
        }
      }
    }

    const gaitLabel = s.gait === 1 ? 'Trot' : s.gait === 2 ? 'Galop' : 'Sprint';
    const passives: string[] = [];
    if (s.wingsTimer > 0) passives.push(`Pégase ${Math.ceil(s.wingsTimer)}s`);
    if (s.horseshoeStacks > 0) passives.push(`Fer+${s.horseshoeStacks}`);
    if (s.shield > 0) passives.push(`Arm×${s.shield}`);

    rt.metrics = [
      { label: 'Allure', value: `${gaitLabel} ×${s.combo}`, tone: s.combo >= 3 || s.gait === 3 ? 'good' : 'normal' },
      { label: 'Endur.', value: `${Math.round(s.stamina)}%`, tone: s.stamina < 25 ? 'warn' : 'good' },
      passives.length > 0
        ? { label: 'Bonus', value: passives.join(' · '), tone: 'good' }
        : { label: 'Étape', value: `${Math.round(s.distance)}/${s.targetDist}m` },
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const sky = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
    sky.addColorStop(0, '#f59e0b');
    sky.addColorStop(0.65, '#fed7aa');
    sky.addColorStop(1, '#78350f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Rolling prairie sunset hills & clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    for (const [cx, cy, cr] of [
      [140, 120, 32],
      [480, 95, 40],
      [620, 165, 28],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.arc(cx + cr * 0.8, cy + 6, cr * 0.72, 0, Math.PI * 2);
      ctx.arc(cx - cr * 0.75, cy + 8, cr * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(0, 415);
    ctx.quadraticCurveTo(180, 355, 390, 405);
    ctx.quadraticCurveTo(560, 360, ARCADE_W, 400);
    ctx.lineTo(ARCADE_W, 480);
    ctx.lineTo(0, 480);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#65a30d';
    ctx.fillRect(0, 468, ARCADE_W, 172);
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(0, 468, ARCADE_W, 10);

    // Obstacles & pickups
    for (const ob of s.obstacles) {
      if (ob.hit && (ob.kind === 'apple' || ob.kind === 'trough')) continue;
      if (ob.kind === 'fence') {
        ctx.fillStyle = '#78350f';
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ob.x - 8, 422, 16, 48, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.roundRect(ob.x - 16, 428, 32, 9, 4);
        ctx.roundRect(ob.x - 16, 444, 32, 9, 4);
        ctx.fill();
        ctx.stroke();
      } else if (ob.kind === 'wall') {
        ctx.fillStyle = '#78716c';
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ob.x - 18, 418, 36, 52, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#a8a29e';
        ctx.beginPath();
        ctx.roundRect(ob.x - 14, 424, 13, 12, 3);
        ctx.roundRect(ob.x + 2, 424, 12, 12, 3);
        ctx.roundRect(ob.x - 12, 442, 24, 13, 3);
        ctx.fill();
      } else if (ob.kind === 'trough') {
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ob.x - 22, 450, 44, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.roundRect(ob.x - 18, 452, 36, 7, 3);
        ctx.fill();
      } else if (ob.kind === 'mud') {
        drawMudPuddleSprite(ctx, ob.x, 468, 34, 14);
      } else if (ob.kind === 'bramble') {
        drawThornyBrambleSprite(ctx, ob.x, 452, 22);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(ob.x, 385, 11.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.ellipse(ob.x + 4, 372, 6, 3, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.arc(ob.x - 4, 381, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Level 3+: Low-flying crows
    for (const cr of s.crows ?? []) {
      drawCrowMonsterSprite(ctx, cr.x, cr.y, -120, s.time);
    }

    // Bonus orbs
    for (const bn of s.bonuses) {
      const vis = CHEVAL_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.time, vis.color, vis.symbol, vis.tag);
    }

    drawSpeedStreaks(ctx, 160, s.y - 24, s.horseshoeStacks, true, '250, 204, 21');
    if (s.wingsTimer > 0) drawShieldAura(ctx, 160, s.y - 24, 38, 1, '250, 204, 21');
    drawShieldAura(ctx, 160, s.y - 24, 34, s.shield);

    // King Bison Boss & Dust Shockwave
    if (s.boss && s.boss.hp > 0) {
      if (s.boss.waveX !== null) {
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(s.boss.waveX, 456, 22, 18, 0, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
      }
      drawKingBisonBoss(ctx, s.boss.x, 470, s.boss.invuln, s.time);
      drawBossHealthBar(ctx, 'Roi Bison des Plaines', s.boss.hp, s.boss.maxHp, '#f59e0b', 54);
    }

    // Level 2+: Foal companion galloping beside Horse & leaping obstacles
    if (rt.level >= 2) {
      const fy = s.foalY ?? 470;
      if (s.foalAssist) {
        drawCompanionAssistBeam(ctx, 102, fy - 12, s.foalAssist.x, s.foalAssist.y, '#fde047', s.foalAssist.timer / 0.45);
      }
      drawFoalCompanionSprite(ctx, 102, fy, s.legPhase, (s.foalMudCooldown ?? 0) <= 0, 1);
      drawCompanionTag(ctx, 102, fy - 34, 'Poulain', '#fde047');
    }

    // Horse
    drawHorseSprite(ctx, 160, s.y, s.legPhase, s.onGround, s.invuln, s.time);
    drawParticles(ctx, s.particles ?? []);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 5. DAUPHIN — Vagues & Anneaux (Plongée, vrilles, perles & bulles bouclier)
 * ============================================================================ */
export type DauphinBonusKind = 'turbofin' | 'bubble' | 'pearl' | 'starfish';

const DAUPHIN_BONUS_VIS: Record<DauphinBonusKind, { color: string; symbol: string; tag: string }> = {
  turbofin: { color: '#4ade80', symbol: '»', tag: 'Turbo+' },
  bubble: { color: '#38bdf8', symbol: '🛡', tag: 'Bulle' },
  pearl: { color: '#facc15', symbol: '◎', tag: 'Aimant' },
  starfish: { color: '#fb7185', symbol: '♥', tag: 'Étoile' },
};

export interface DauphinState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  airSpinAcc: number;
  combo: number;
  turboStacks: number;
  shield: number;
  pearlTimer: number;
  pearls: Array<{ x: number; y: number; taken: boolean }>;
  bonuses: Array<{ x: number; y: number; kind: DauphinBonusKind }>;
  popups: FloatingPopup[];
  hoops: Array<{ x: number; y: number; passed: boolean }>;
  jellies: Array<{ x: number; y: number }>;
  whirlpools?: Array<{ x: number; y: number; r: number }>;
  puffers?: Array<{ x: number; y: number; phase: number }>;
  discoveredLevel?: number;
  boss: { x: number; y: number; hp: number; maxHp: number; invuln: number; inkTimer: number } | null;
  inkBubbles: Array<{ x: number; y: number; vx: number }>;
  lastBossLevel: number;
  wavePhase: number;
  invuln: number;
  turtleX?: number;
  turtleY?: number;
  turtleShieldCooldown?: number;
  turtleAssist?: { x: number; y: number; timer: number } | null;
  particles?: AnimParticle[];
}

const WATER_Y = 365;

export const dauphinEngine: ArcadeGameEngine<DauphinState> = {
  id: 'dauphin',
  controlScheme: 'dpad-action',
  actionLabel: 'Plonger / Booster',
  backdropColors: ['#0284c7', '#082f49'],
  instructions:
    'Plongez pour bondir dans les anneaux ! Dès le Niv.2 : Tortue marine alliée, tourbillons & BOSS Méga-Pieuvre ; Niv.3 : Poisson-globe épineux !',
  createInitial: () => ({
    state: {
      x: 190,
      y: 430,
      vx: 240,
      vy: 0,
      angle: 0,
      airSpinAcc: 0,
      combo: 1,
      turboStacks: 0,
      shield: 0,
      pearlTimer: 0,
      pearls: [
        { x: 350, y: 240, taken: false },
        { x: 480, y: 170, taken: false },
        { x: 600, y: 230, taken: false },
      ],
      bonuses: [{ x: 540, y: 290, kind: 'pearl' }],
      popups: [],
      hoops: [
        { x: 420, y: 205, passed: false },
        { x: 650, y: 175, passed: false },
      ],
      jellies: [{ x: 540, y: 470 }],
      whirlpools: [],
      puffers: [],
      discoveredLevel: 1,
      boss: null,
      inkBubbles: [],
      lastBossLevel: 1,
      wavePhase: 0,
      invuln: 0,
      turtleX: 130,
      turtleY: 445,
      turtleShieldCooldown: 0,
      turtleAssist: null,
      particles: [],
    },
    score: 0,
    lives: 5,
    maxLives: 5,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Plongez (Bas) puis relâchez pour bondir dans les anneaux !',
    metrics: [
      { label: 'Combo', value: 'x1' },
      { label: 'Zone', value: 'Océan' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.wavePhase += dt * 3;
    s.invuln = Math.max(0, s.invuln - dt);
    s.pearlTimer = Math.max(0, s.pearlTimer - dt);
    s.turtleShieldCooldown = Math.max(0, (s.turtleShieldCooldown ?? 0) - dt);
    s.particles = s.particles ?? [];
    stepParticles(s.particles, dt);
    if (s.turtleAssist) {
      s.turtleAssist.timer -= dt;
      if (s.turtleAssist.timer <= 0) s.turtleAssist = null;
    }
    stepFloatingPopups(s.popups, dt);

    const surfaceY = WATER_Y + Math.sin(s.wavePhase) * 10;
    const wasInWater = s.y > surfaceY;
    const inWater = wasInWater;
    const finMult = 1 + s.turboStacks * 0.14;

    if (inWater && Math.random() < dt * 10) {
      spawnParticles(s.particles, s.x - 16, s.y, 1, { color: '#bae6fd', kind: 'bubble', speed: 35, size: 4, life: 0.65 });
    }

    if (inWater) {
      if (s.airSpinAcc >= Math.PI * 1.65) {
        const flips = Math.floor(s.airSpinAcc / (Math.PI * 1.8));
        const pts = flips * 140 * s.combo;
        rt.score += pts;
        s.combo = Math.min(5, s.combo + 1);
        fx.bonus();
        spawnParticles(s.particles, s.x, s.y, 9, { color: '#fde047', kind: 'bubble', speed: 120, size: 5, life: 0.7 });
        s.popups.push({ x: s.x, y: s.y - 30, text: `Vrille ×${flips} +${pts}`, color: '#fde047', life: 1.2 });
        rt.banner = `Vrille ×${flips} ! +${pts} pts`;
      } else if (s.vy > 140 && s.y - s.vy * dt <= surfaceY) {
        spawnParticles(s.particles, s.x, surfaceY, 8, { color: '#e0f2fe', kind: 'bubble', speed: 110, size: 4.5, life: 0.6 });
        fx.splash();
      }
      s.airSpinAcc = 0;

      let thrustY = 0;
      if (input.down) thrustY += 820 * finMult;
      if (input.up) thrustY -= 920 * finMult;
      if (input.action) {
        thrustY += (s.y > surfaceY + 95 ? -920 : 820) * finMult;
      }
      if (thrustY === 0 && input.pointerDown && input.pointerY !== null) {
        const diffY = input.pointerY - s.y;
        thrustY = Math.max(-920, Math.min(820, diffY * 6.5)) * finMult;
      }
      const depthFactor = Math.max(0, (s.y - surfaceY) * 4.2);
      s.vy += (thrustY - depthFactor) * dt;
      if ((input.justUp || (input.justAction && s.y > surfaceY + 80)) && s.y < surfaceY + 140) {
        s.vy = Math.min(s.vy, -560 * finMult);
      }
      s.vy *= Math.pow(0.42, dt);
      s.vy = Math.max(-840, Math.min(580, s.vy));
      s.y = Math.min(ARCADE_H - 36, s.y + s.vy * dt);
      s.angle = Math.atan2(s.vy, s.vx);
    } else {
      s.vy += 620 * dt;
      s.y += s.vy * dt;
      const spinRate = 6.4 * finMult;
      if (input.left || (input.pointerDown && input.pointerX !== null && input.pointerX < s.x + 80)) {
        s.angle -= spinRate * dt;
        s.airSpinAcc += spinRate * dt;
      } else if (input.right || (input.pointerDown && input.pointerX !== null && input.pointerX >= s.x + 80)) {
        s.angle += spinRate * dt;
        s.airSpinAcc += spinRate * dt;
      } else {
        s.angle = Math.atan2(s.vy, s.vx);
      }
      if (s.y < 30) {
        s.y = 30;
        s.vy = Math.max(0, s.vy);
      }
    }

    const scroll = (175 + rt.level * 12) * dt;

    // Collect ocean power-up orbs
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      bn.x -= scroll * 0.9;
      if (Math.hypot(bn.x - s.x, bn.y - s.y) < 44) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'turbofin') {
          if (s.turboStacks < 3) {
            s.turboStacks += 1;
            rt.banner = `Nageoire Turbo ×${s.turboStacks} : sauts et vrilles boostés !`;
            s.popups.push({ x: s.x, y: s.y - 26, text: `Turbo+${s.turboStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'bubble') {
          if (s.shield < 2) {
            s.shield += 1;
            rt.banner = `Bulle Bouclier ×${s.shield} : protège des méduses !`;
            s.popups.push({ x: s.x, y: s.y - 26, text: 'Bulle!', color: '#38bdf8', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'pearl') {
          s.pearlTimer = Math.min(24, s.pearlTimer + 12);
          rt.banner = 'Perle Aimant activée (12s) : attire perles & élargit les anneaux !';
          s.popups.push({ x: s.x, y: s.y - 26, text: 'Aimant!', color: '#fde047', life: 1.1 });
        } else {
          if (rt.lives < rt.maxLives) rt.lives = Math.min(rt.maxLives, rt.lives + 1);
          rt.score += 125;
          rt.banner = 'Étoile de Mer : +1 vie et +200 pts !';
          s.popups.push({ x: s.x, y: s.y - 26, text: '+1 Vie!', color: '#fda4af', life: 1.1 });
        }
      } else if (bn.x < -50) {
        s.bonuses.splice(i, 1);
      }
    }

    // Level 2+: Sea Turtle swims smoothly alongside dolphin, collects pearls, and blocks 1 sting/ink on cooldown
    const targetTurtleX = Math.max(48, s.x - 56);
    const targetTurtleY = Math.max(WATER_Y + 34, Math.min(ARCADE_H - 42, s.y + 18));
    s.turtleX = (s.turtleX ?? targetTurtleX) + (targetTurtleX - (s.turtleX ?? targetTurtleX)) * Math.min(1, 5.5 * dt);
    s.turtleY = (s.turtleY ?? targetTurtleY) + (targetTurtleY - (s.turtleY ?? targetTurtleY)) * Math.min(1, 5.5 * dt);
    const tx = s.turtleX;
    const ty = s.turtleY;

    // Pearls (Sea Turtle companion collects nearby pearls cleanly at Level 2+)
    const pearlMagnet = (s.pearlTimer > 0 ? 115 : 36) + (rt.level >= 2 ? 22 : 0);
    for (const pr of s.pearls) {
      pr.x -= scroll;
      if (!pr.taken) {
        const d = Math.hypot(pr.x - s.x, pr.y - s.y);
        if ((s.pearlTimer > 0 || rt.level >= 2) && d < 165 && d > 1) {
          pr.x += ((s.x - pr.x) / d) * (s.pearlTimer > 0 ? 260 : 150) * dt;
          pr.y += ((s.y - pr.y) / d) * (s.pearlTimer > 0 ? 260 : 150) * dt;
        }
        const caughtByTurtle = rt.level >= 2 && Math.hypot(pr.x - tx, pr.y - ty) < 58;
        if (Math.hypot(pr.x - s.x, pr.y - s.y) < pearlMagnet || caughtByTurtle) {
          pr.taken = true;
          if (caughtByTurtle) {
            s.turtleAssist = { x: pr.x, y: pr.y, timer: 0.42 };
          }
          const pts = (caughtByTurtle ? 75 : 60) * s.combo;
          rt.score += pts;
          fx.good();
          spawnParticles(s.particles!, pr.x, pr.y, 5, { color: '#fef08a', kind: 'spark', speed: 85, size: 3.5, life: 0.45 });
          s.popups.push({ x: pr.x, y: pr.y - 14, text: caughtByTurtle ? `Tortue +${pts}` : `+${pts}`, color: '#fef08a', life: 0.8 });
        }
      }
      if (pr.x < -30) {
        pr.x = ARCADE_W + 60 + Math.random() * 140;
        pr.y = 140 + Math.random() * 280;
        pr.taken = false;
      }
    }

    const hoopRadius = s.pearlTimer > 0 ? 74 : 50;
    for (const h of s.hoops) {
      h.x -= scroll;
      if (!h.passed && Math.hypot(h.x - s.x, h.y - s.y) < hoopRadius) {
        h.passed = true;
        const pts = 150 * s.combo;
        rt.score += pts;
        const streak = s.combo;
        s.combo = Math.min(5, s.combo + 1);
        if (streak > 1 && fx.combo) fx.combo(streak);
        else fx.good();
        s.popups.push({ x: h.x, y: h.y - 24, text: `+${pts}!`, color: '#86efac', life: 1.1 });
        rt.banner = `Anneau traversé (+${pts}) ! Combo ×${s.combo}`;

        if (s.boss && s.boss.hp > 0 && s.boss.invuln <= 0) {
          s.boss.hp -= 1;
          s.boss.invuln = 0.5;
          if (s.boss.hp <= 0) {
            rt.score += 700;
            s.lastBossLevel = Math.max(s.lastBossLevel, Math.floor(rt.score / 700) + 1);
            fx.win();
            s.popups.push({ x: s.boss.x, y: s.boss.y - 30, text: 'PIEUVRE KO +700!', color: '#fde047', life: 1.4 });
            rt.banner = 'Méga-Pieuvre chassée (+700 pts) !';
            s.bonuses.push({ x: ARCADE_W - 80, y: 260, kind: 'pearl' });
            s.boss = null;
            s.inkBubbles = [];
          } else {
            rt.score += 200;
            fx.bossHit?.();
            s.popups.push({ x: s.boss.x, y: s.boss.y - 30, text: `Vague! (${s.boss.hp} PV)`, color: '#67e8f9', life: 1.0 });
            rt.banner = `Anneau propulse une vague sur Méga-Pieuvre (${s.boss.hp} PV) !`;
          }
        }

        if (s.bonuses.length < 2 && Math.random() < 0.55) {
          const pool: DauphinBonusKind[] = ['pearl'];
          if (s.turboStacks < 3) pool.push('turbofin');
          if (s.shield < 2) pool.push('bubble');
          if (rt.lives < rt.maxLives) pool.push('starfish');
          s.bonuses.push({
            x: ARCADE_W + 70,
            y: 180 + Math.random() * 240,
            kind: pool[Math.floor(Math.random() * pool.length)],
          });
        }
      }
      if (h.x < -50) {
        h.x = ARCADE_W + 70 + Math.random() * 140;
        h.y = 140 + Math.random() * 140;
        h.passed = false;
      }
    }

    // Mega-Octopus Boss & ink bubbles (even levels >= 2)
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      b.y = 310 + Math.sin(s.wavePhase * 0.7) * 85;
      b.inkTimer -= dt;
      if (b.inkTimer <= 0) {
        b.inkTimer = 2.0;
        s.inkBubbles.push({ x: b.x - 40, y: b.y, vx: -185 });
      }
    }
    for (let i = s.inkBubbles.length - 1; i >= 0; i--) {
      const ib = s.inkBubbles[i];
      ib.x += ib.vx * dt;
      if (s.invuln <= 0 && Math.hypot(ib.x - s.x, ib.y - s.y) < 30) {
        s.inkBubbles.splice(i, 1);
        if (s.shield > 0) {
          s.shield -= 1;
          s.invuln = 1.4;
          if (fx.shield) fx.shield();
          else fx.warn();
          s.popups.push({ x: s.x, y: s.y - 24, text: 'Bulle!', color: '#38bdf8', life: 1.0 });
        } else {
          s.invuln = 1.8;
          s.combo = 1;
          rt.lives -= 1;
          fx.hit();
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'La Méga-Pieuvre a encré les vagues !';
            return;
          }
        }
      } else if (ib.x < -30) {
        s.inkBubbles.splice(i, 1);
      }
    }

    for (const j of s.jellies) {
      j.x -= scroll * 0.85;
      if (s.invuln <= 0 && Math.hypot(j.x - s.x, j.y - s.y) < 28) {
        if (s.shield > 0) {
          s.shield -= 1;
          s.invuln = 1.5;
          j.x = ARCADE_W + 120;
          if (fx.shield) fx.shield();
          else fx.warn();
          s.popups.push({ x: s.x, y: s.y - 26, text: 'Bulle!', color: '#38bdf8', life: 1.0 });
          rt.banner = 'Bulle Bouclier a protégé votre dauphin !';
        } else if (rt.level >= 2 && (s.turtleShieldCooldown ?? 0) <= 0) {
          s.turtleShieldCooldown = 9.0;
          s.invuln = 1.5;
          s.turtleAssist = { x: j.x, y: j.y, timer: 0.48 };
          j.x = ARCADE_W + 140;
          fx.shield?.();
          spawnParticles(s.particles!, s.x, s.y, 9, { color: '#86efac', kind: 'bubble', speed: 120, size: 5, life: 0.65 });
          s.popups.push({ x: s.x, y: s.y - 26, text: 'Carapace Tortue!', color: '#86efac', life: 1.0 });
          rt.banner = 'La Tortue marine vous protège d’une méduse !';
        } else {
          s.invuln = 2.0;
          s.combo = 1;
          rt.lives -= 1;
          fx.hit();
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Les méduses ont épuisé votre dauphin !';
            return;
          }
        }
      }
      if (j.x < -40) {
        j.x = ARCADE_W + 80 + Math.random() * 180;
        j.y = WATER_Y + 60 + Math.random() * 160;
      }
    }

    // Level 2+: Marine Whirlpools pull vertically when nearby
    for (const wp of s.whirlpools ?? []) {
      wp.x -= scroll * 0.85;
      if (Math.hypot(wp.x - s.x, wp.y - s.y) < wp.r + 16) {
        s.vy += 185 * dt;
      }
      if (wp.x < -50) {
        wp.x = ARCADE_W + 120 + Math.random() * 140;
        wp.y = WATER_Y + 95 + Math.random() * 110;
      }
    }

    // Level 3+: Spiky Pufferfish monster cycles between calm & inflated
    for (const pf of s.puffers ?? []) {
      pf.x -= scroll * 0.92;
      pf.phase += dt * 1.9;
      const puffed = Math.sin(pf.phase) > 0.15;
      if (puffed && s.invuln <= 0 && Math.hypot(pf.x - s.x, pf.y - s.y) < 34) {
        if (s.shield > 0) {
          s.shield -= 1;
          s.invuln = 1.4;
          fx.shield?.();
          s.popups.push({ x: s.x, y: s.y - 24, text: 'Bulle!', color: '#38bdf8', life: 0.9 });
        } else {
          s.invuln = 1.8;
          s.combo = 1;
          rt.lives -= 1;
          fx.hit();
          rt.banner = 'Poisson-globe gonflé ! Passez quand il se dégonfle !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Piqué par un poisson-globe !';
            return;
          }
        }
      }
      if (pf.x < -45) {
        pf.x = ARCADE_W + 160 + Math.random() * 160;
        pf.y = WATER_Y + 75 + Math.random() * 150;
      }
    }

    rt.level = Math.max(1, Math.floor(rt.score / 700) + 1);
    s.discoveredLevel = s.discoveredLevel ?? 1;
    if (rt.level > s.discoveredLevel) {
      s.discoveredLevel = rt.level;
      if (rt.level >= 2 && (!s.whirlpools || s.whirlpools.length === 0)) {
        s.whirlpools = [{ x: ARCADE_W + 90, y: WATER_Y + 125, r: 34 }];
      }
      if (rt.level >= 3 && (!s.puffers || s.puffers.length === 0)) {
        s.puffers = [{ x: ARCADE_W + 140, y: WATER_Y + 95, phase: 0 }];
        rt.banner = 'Niv.3 : Poisson-globe épineux aperçu dans les profondeurs !';
      }
      if (rt.level >= 4 && s.jellies.length < 2) {
        s.jellies.push({ x: ARCADE_W + 220, y: WATER_Y + 150 });
      }
    }
    if (rt.level >= 2 && rt.level % 2 === 0 && s.lastBossLevel < rt.level && !s.boss) {
      s.lastBossLevel = rt.level;
      s.boss = { x: 615, y: 310, hp: 3, maxHp: 3, invuln: 0, inkTimer: 1.3 };
      fx.warn();
      rt.banner = 'BOSS Méga-Pieuvre + Tortue alliée & Tourbillons marins !';
    }
    const passives: string[] = [];
    if (s.pearlTimer > 0) passives.push(`Aim ${Math.ceil(s.pearlTimer)}s`);
    if (s.turboStacks > 0) passives.push(`Turb+${s.turboStacks}`);
    if (s.shield > 0) passives.push(`Bul×${s.shield}`);

    rt.metrics = [
      { label: 'Combo', value: `x${s.combo}`, tone: 'good' },
      { label: 'Milieu', value: inWater ? 'Plongée' : 'En vol' },
      ...(passives.length > 0 ? [{ label: 'Bonus', value: passives.join(' · '), tone: 'good' as const }] : []),
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(1, '#bae6fd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARCADE_W, WATER_Y + 30);

    // Sky hoops
    for (const h of s.hoops) {
      ctx.strokeStyle = h.passed ? '#86efac' : '#f59e0b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(h.x, h.y, 16, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ocean waves
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.moveTo(0, ARCADE_H);
    for (let x = 0; x <= ARCADE_W; x += 24) {
      ctx.lineTo(x, WATER_Y + Math.sin(s.wavePhase + x * 0.025) * 10);
    }
    ctx.lineTo(ARCADE_W, ARCADE_H);
    ctx.closePath();
    ctx.fill();

    // Level 2+: Marine Whirlpools
    for (const wp of s.whirlpools ?? []) {
      drawWhirlpoolSprite(ctx, wp.x, wp.y, wp.r, s.wavePhase * 0.5);
    }

    // Sea pearls
    for (const pr of s.pearls) {
      if (pr.taken) continue;
      ctx.fillStyle = '#fef9c3';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Power-up Orbs
    for (const bn of s.bonuses) {
      const vis = DAUPHIN_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.wavePhase * 0.5, vis.color, vis.symbol, vis.tag);
    }

    // Jellyfish & Level 3+ Pufferfish
    for (const j of s.jellies) {
      drawJellyfishSprite(ctx, j.x, j.y, s.wavePhase);
    }
    for (const pf of s.puffers ?? []) {
      drawPufferfishMonsterSprite(ctx, pf.x, pf.y, Math.sin(pf.phase) > 0.15, s.wavePhase * 0.4);
    }

    // Level 2+: Sea Turtle companion
    if (rt.level >= 2) {
      const tx = s.turtleX ?? Math.max(48, s.x - 56);
      const ty = s.turtleY ?? Math.max(WATER_Y + 34, Math.min(ARCADE_H - 42, s.y + 18));
      if (s.turtleAssist) {
        drawCompanionAssistBeam(ctx, tx, ty, s.turtleAssist.x, s.turtleAssist.y, '#86efac', s.turtleAssist.timer / 0.48);
      }
      drawSeaTurtleCompanionSprite(ctx, tx, ty, s.wavePhase * 0.4, (s.turtleShieldCooldown ?? 0) <= 0);
      drawCompanionTag(ctx, tx, ty - 24, 'Tortue', '#86efac');
    }

    drawSpeedStreaks(ctx, s.x, s.y, s.turboStacks, true, '125, 211, 252');
    if (s.pearlTimer > 0) drawShieldAura(ctx, s.x, s.y, 40, 1, '250, 204, 21');
    drawShieldAura(ctx, s.x, s.y, 34, s.shield, '56, 189, 248');

    // Ink Bubbles & Mega-Octopus Boss
    for (const ib of s.inkBubbles) {
      ctx.fillStyle = '#581c87';
      ctx.strokeStyle = '#d8b4fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ib.x, ib.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (s.boss && s.boss.hp > 0) {
      drawMegaOctopusBoss(ctx, s.boss.x, s.boss.y, s.boss.invuln, s.wavePhase * 0.5);
      drawBossHealthBar(ctx, 'Méga-Pieuvre', s.boss.hp, s.boss.maxHp, '#a855f7', 54);
    }

    // Dolphin
    drawDolphinSprite(ctx, s.x, s.y, s.angle, s.invuln, s.wavePhase);
    drawParticles(ctx, s.particles ?? []);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 6. PINGOUIN — Glissade sur Banquise (Inertie polaire, fusée & patins)
 * ============================================================================ */
export type PingouinBonusKind = 'rocket' | 'skates' | 'magnet' | 'igloo';

const PINGOUIN_BONUS_VIS: Record<PingouinBonusKind, { color: string; symbol: string; tag: string }> = {
  rocket: { color: '#f97316', symbol: '⚡', tag: 'Fusée' },
  skates: { color: '#4ade80', symbol: '»', tag: 'Patins+' },
  magnet: { color: '#facc15', symbol: '◎', tag: 'Aimant' },
  igloo: { color: '#38bdf8', symbol: '🛡', tag: 'Givre' },
};

export interface PingouinState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  zJump: number;
  zVel: number;
  jumpBufferTimer: number;
  scrollY: number;
  sardinesCaught: number;
  rocketTimer: number;
  skatesStacks: number;
  magnetTimer: number;
  shield: number;
  combo: number;
  comboTimer: number;
  bonuses: Array<{ x: number; y: number; kind: PingouinBonusKind }>;
  popups: FloatingPopup[];
  sardines: Array<{ x: number; y: number; taken: boolean; golden?: boolean }>;
  fissures: Array<{ x: number; y: number; w: number }>;
  boulders?: Array<{ x: number; y: number; r: number }>;
  seagulls?: Array<{ x: number; y: number; vx: number }>;
  discoveredLevel?: number;
  boss: { x: number; y: number; vx: number; hp: number; maxHp: number; invuln: number; dropTimer: number } | null;
  snowballs: Array<{ x: number; y: number; vy: number }>;
  lastBossLevel: number;
  invuln: number;
  sealX?: number;
  sealSmashCooldown?: number;
  sealAssist?: { x: number; y: number; timer: number } | null;
  trail?: Array<{ x: number; y: number }>;
  particles?: AnimParticle[];
  time: number;
}

export const pingouinEngine: ArcadeGameEngine<PingouinState> = {
  id: 'pingouin',
  controlScheme: 'dpad-action',
  actionLabel: 'Sauter',
  backdropColors: ['#0891b2', '#0f172a'],
  instructions:
    'Glissez avec inertie polaire ! Niv.2 : Bébé Phoque allié, rochers de glace & BOSS Roi Morse ; Niv.3 : Mouettes voleuses en vol !',
  createInitial: () => ({
    state: {
      x: ARCADE_W / 2,
      y: 470,
      vx: 0,
      vy: 140,
      zJump: 0,
      zVel: 0,
      jumpBufferTimer: 0,
      scrollY: 0,
      sardinesCaught: 0,
      rocketTimer: 0,
      skatesStacks: 0,
      magnetTimer: 0,
      shield: 0,
      combo: 1,
      comboTimer: 0,
      bonuses: [{ x: 240, y: 180, kind: 'magnet' }],
      popups: [],
      sardines: Array.from({ length: 6 }, (_, i) => ({
        x: 110 + ((i * 137) % (ARCADE_W - 220)),
        y: 80 + i * 95,
        taken: false,
        golden: i === 0,
      })),
      fissures: [
        { x: 160, y: 110, w: 150 },
        { x: 400, y: 270, w: 165 },
      ],
      boulders: [],
      seagulls: [],
      discoveredLevel: 1,
      boss: null,
      snowballs: [],
      lastBossLevel: 1,
      invuln: 0,
      sealX: ARCADE_W / 2 + 56,
      sealSmashCooldown: 0,
      sealAssist: null,
      trail: [],
      particles: [],
      time: 0,
    },
    score: 0,
    lives: 4,
    maxLives: 4,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Attention à l’inertie de la glace — attrapez les bonus !',
    metrics: [
      { label: 'Vitesse', value: '140' },
      { label: 'Sardines', value: '0' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.invuln = Math.max(0, s.invuln - dt);
    s.rocketTimer = Math.max(0, s.rocketTimer - dt);
    s.magnetTimer = Math.max(0, s.magnetTimer - dt);
    s.sealSmashCooldown = Math.max(0, (s.sealSmashCooldown ?? 0) - dt);
    s.particles = s.particles ?? [];
    stepParticles(s.particles, dt);
    if (s.sealAssist) {
      s.sealAssist.timer -= dt;
      if (s.sealAssist.timer <= 0) s.sealAssist = null;
    }
    if (s.comboTimer > 0) {
      s.comboTimer = Math.max(0, s.comboTimer - dt);
      if (s.comboTimer === 0) s.combo = 1;
    }
    stepFloatingPopups(s.popups, dt);

    // Polar ice drift physics, improved cleanly by Patins+ stacks
    const steerPower = 460 * (1 + s.skatesStacks * 0.2);
    let ax = 0;
    if (input.left) ax -= steerPower;
    if (input.right) ax += steerPower;
    if (ax === 0 && input.pointerDown && input.pointerX !== null) {
      const diff = input.pointerX - s.x;
      if (Math.abs(diff) > 10) {
        ax = Math.max(-steerPower, Math.min(steerPower, diff * 4.8));
      }
    }
    s.vx += ax * dt;
    const damping = Math.max(0.24, 0.45 - s.skatesStacks * 0.06);
    s.vx *= Math.pow(damping, dt);
    s.x += s.vx * dt;

    if (s.x < 46) {
      s.x = 46;
      s.vx = Math.abs(s.vx) * 0.7;
    } else if (s.x > ARCADE_W - 46) {
      s.x = ARCADE_W - 46;
      s.vx = -Math.abs(s.vx) * 0.7;
    }

    const baseSlide = (145 + rt.level * 14) * (1 + s.skatesStacks * 0.1) + (s.rocketTimer > 0 ? 135 : 0);
    const targetSpeed = input.up ? baseSlide + 75 : input.down ? baseSlide - 40 : baseSlide;
    s.vy += (targetSpeed - s.vy) * 3 * dt;
    s.scrollY += s.vy * dt;
    rt.score += Math.round(s.vy * dt * 0.08);
    s.trail = s.trail ?? [];
    if (s.zJump <= 2 && Math.random() < dt * 16) {
      spawnParticles(s.particles, s.x, s.y + 12, 1, { color: '#ffffff', kind: 'dust', speed: 45, size: 3.5, life: 0.35, vyBias: 40 });
    }
    s.trail.push({ x: s.x, y: s.y - s.zJump });
    if (s.trail.length > 8) s.trail.shift();

    s.jumpBufferTimer = Math.max(0, s.jumpBufferTimer - dt);
    if (input.justAction || input.justUp || input.justTap || input.swipeDir === 'up') {
      s.jumpBufferTimer = 0.12;
    }
    if (s.jumpBufferTimer > 0 && s.zJump <= 0.1) {
      s.zVel = 390 + s.skatesStacks * 20;
      s.jumpBufferTimer = 0;
      spawnParticles(s.particles, s.x, s.y, 7, { color: '#bae6fd', kind: 'spark', speed: 95, size: 4, life: 0.42 });
      fx.jump();
      if (s.boss && s.boss.hp > 0) {
        s.snowballs.push({ x: s.x, y: s.y - 24, vy: -470 });
      }
    }
    const wasInAir = s.zJump > 0;
    s.zVel -= 900 * dt;
    s.zJump = Math.max(0, s.zJump + s.zVel * dt);
    if (s.zJump === 0 && s.zVel < 0) {
      s.zVel = 0;
      if (wasInAir) {
        spawnParticles(s.particles, s.x, s.y + 6, 6, { color: '#ffffff', kind: 'dust', speed: 75, size: 4, life: 0.38 });
        fx.land?.();
      }
    }

    // Power-up Orbs
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      bn.y += s.vy * dt;
      if (Math.hypot(bn.x - s.x, bn.y - s.y) < 42) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'rocket') {
          s.rocketTimer = Math.min(20, s.rocketTimer + 9);
          rt.banner = 'Fusée Neige (9s) : glisse invincible + points ×2 !';
          s.popups.push({ x: s.x, y: s.y - 26, text: 'Fusée!', color: '#fb923c', life: 1.1 });
        } else if (bn.kind === 'skates') {
          if (s.skatesStacks < 3) {
            s.skatesStacks += 1;
            rt.banner = `Patins Vifs ×${s.skatesStacks} : virages précis & vitesse+ !`;
            s.popups.push({ x: s.x, y: s.y - 26, text: `Patins+${s.skatesStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'magnet') {
          s.magnetTimer = Math.min(24, s.magnetTimer + 12);
          rt.banner = 'Aimant à Poissons activé (12s) !';
          s.popups.push({ x: s.x, y: s.y - 26, text: 'Aimant!', color: '#fde047', life: 1.1 });
        } else {
          if (s.shield < 2) {
            s.shield += 1;
            rt.banner = `Bouclier Givre ×${s.shield} activé !`;
            s.popups.push({ x: s.x, y: s.y - 26, text: 'Givre!', color: '#38bdf8', life: 1.1 });
          } else {
            rt.score += 120;
          }
        }
      } else if (bn.y > ARCADE_H + 40) {
        s.bonuses.splice(i, 1);
      }
    }

    // Sardines (with magnet pull, smooth Baby Seal companion at Level 2+, & combo)
    const targetSealX = Math.min(ARCADE_W - 46, s.x + 56);
    s.sealX = (s.sealX ?? targetSealX) + (targetSealX - (s.sealX ?? targetSealX)) * Math.min(1, 6.5 * dt);
    const sealX = s.sealX;
    for (const fd of s.sardines) {
      fd.y += s.vy * dt;
      if (!fd.taken) {
        const d = Math.hypot(fd.x - s.x, fd.y - s.y);
        if (s.magnetTimer > 0 && d < 165 && d > 1) {
          fd.x += ((s.x - fd.x) / d) * 280 * dt;
          fd.y += ((s.y - fd.y) / d) * 280 * dt;
        }
        const caughtBySeal = rt.level >= 2 && Math.hypot(fd.x - sealX, fd.y - (s.y + 10)) < 46;
        if (Math.hypot(fd.x - s.x, fd.y - s.y) < (s.magnetTimer > 0 ? 52 : 38) || caughtBySeal) {
          fd.taken = true;
          if (caughtBySeal) {
            s.sealAssist = { x: fd.x, y: fd.y, timer: 0.4 };
          }
          s.sardinesCaught += 1;
          const pts = (fd.golden ? 160 : 80) * s.combo * (s.rocketTimer > 0 ? 2 : 1);
          rt.score += pts;
          s.combo = Math.min(4, s.combo + 1);
          s.comboTimer = 4.5;
          fx.good();
          spawnParticles(s.particles!, fd.x, fd.y, 6, { color: fd.golden ? '#fde047' : '#bae6fd', kind: 'spark', speed: 85, size: 3.5, life: 0.45 });
          s.popups.push({
            x: fd.x,
            y: fd.y - 16,
            text: caughtBySeal ? `Phoque +${pts}` : `+${pts}`,
            color: fd.golden ? '#fde047' : '#ffffff',
            life: 0.9,
          });

          if (s.bonuses.length < 2 && s.sardinesCaught % 5 === 0) {
            const pool: PingouinBonusKind[] = ['rocket', 'magnet'];
            if (s.skatesStacks < 3) pool.push('skates');
            if (s.shield < 2) pool.push('igloo');
            s.bonuses.push({
              x: 90 + Math.random() * (ARCADE_W - 180),
              y: -30,
              kind: pool[Math.floor(Math.random() * pool.length)],
            });
          }
        }
      }
      if (fd.y > ARCADE_H + 30) {
        fd.y = -30 - Math.random() * 60;
        fd.x = 80 + Math.random() * (ARCADE_W - 160);
        fd.taken = false;
        fd.golden = Math.random() < 0.2;
      }
    }

    for (const fi of s.fissures) {
      fi.y += s.vy * dt;
      if (
        s.rocketTimer <= 0 &&
        s.zJump < 14 &&
        s.invuln <= 0 &&
        Math.abs(fi.y - s.y) < 16 &&
        s.x >= fi.x - 6 &&
        s.x <= fi.x + fi.w + 6
      ) {
        if (s.shield > 0) {
          s.shield -= 1;
          s.invuln = 1.4;
          if (fx.shield) fx.shield();
          else fx.warn();
          s.popups.push({ x: s.x, y: s.y - 24, text: 'Bouclier Givre!', color: '#38bdf8', life: 1.0 });
          rt.banner = 'Bouclier Givre vous protège de la fissure !';
        } else {
          s.invuln = 2.0;
          s.combo = 1;
          rt.lives -= 1;
          fx.hit();
          rt.banner = 'Plouf dans la fissure glacée !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'La banquise a eu raison de votre glissade !';
            return;
          }
        }
      }
      if (fi.y > ARCADE_H + 40) {
        fi.y = -40;
        fi.w = 130 + Math.random() * 75;
        fi.x = 50 + Math.random() * (ARCADE_W - 100 - fi.w);
      }
    }

    // Polar Walrus Boss & Penguin Snowballs (even levels >= 2)
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      b.x += b.vx * dt;
      if (b.x < 90 || b.x > ARCADE_W - 90) b.vx *= -1;
      b.dropTimer -= dt;
      if (b.dropTimer <= 0 && s.fissures.length < 4) {
        b.dropTimer = 2.6;
        s.fissures.push({ x: Math.max(50, Math.min(ARCADE_W - 180, b.x - 65)), y: 145, w: 130 });
      }
    }
    for (let i = s.snowballs.length - 1; i >= 0; i--) {
      const sb = s.snowballs[i];
      sb.y += sb.vy * dt;
      if (s.boss && s.boss.hp > 0 && s.boss.invuln <= 0 && Math.hypot(sb.x - s.boss.x, sb.y - s.boss.y) < 46) {
        s.snowballs.splice(i, 1);
        s.boss.hp -= 1;
        s.boss.invuln = 0.5;
        if (s.boss.hp <= 0) {
          rt.score += 650;
          s.lastBossLevel = Math.max(s.lastBossLevel, Math.floor(rt.score / 500) + 1);
          fx.win();
          s.popups.push({ x: s.boss.x, y: s.boss.y + 10, text: 'MORSE KO +650!', color: '#fde047', life: 1.4 });
          rt.banner = 'Roi Morse Polaire vaincu (+650 pts) !';
          s.bonuses.push({ x: s.boss.x, y: 120, kind: 'rocket' });
          s.boss = null;
        } else {
          rt.score += 180;
          if (fx.bossHit) fx.bossHit();
          else fx.good();
          s.popups.push({ x: s.boss.x, y: s.boss.y + 10, text: `Touché! (${s.boss.hp} PV)`, color: '#38bdf8', life: 1.0 });
        }
      } else if (sb.y < -30) {
        s.snowballs.splice(i, 1);
      }
    }

    // Level 2+: Solid Ice Boulders (Baby Seal can smash 1 boulder on cooldown!)
    for (const bd of s.boulders ?? []) {
      bd.y += s.vy * dt;
      if (rt.level >= 2 && (s.sealSmashCooldown ?? 0) <= 0 && Math.hypot(bd.x - sealX, bd.y - (s.y + 10)) < bd.r + 42) {
        s.sealSmashCooldown = 6.5;
        s.sealAssist = { x: bd.x, y: bd.y, timer: 0.5 };
        spawnParticles(s.particles!, bd.x, bd.y, 10, { color: '#7dd3fc', kind: 'spark', speed: 125, size: 5, life: 0.55 });
        bd.y = -65 - Math.random() * 60;
        bd.x = 85 + Math.random() * (ARCADE_W - 170);
        rt.score += 110;
        fx.good();
        s.popups.push({ x: sealX, y: s.y - 16, text: 'Phoque Brise +110!', color: '#bae6fd', life: 1.0 });
        rt.banner = 'Bébé Phoque a brisé un rocher de glace !';
        continue;
      }
      if (s.rocketTimer <= 0 && s.zJump < 20 && s.invuln <= 0 && Math.hypot(bd.x - s.x, bd.y - s.y) < bd.r + 18) {
        if (s.shield > 0) {
          s.shield -= 1;
          s.invuln = 1.4;
          bd.y = -50;
          fx.shield?.();
          s.popups.push({ x: s.x, y: s.y - 24, text: 'Givre!', color: '#38bdf8', life: 0.9 });
        } else {
          s.invuln = 1.8;
          s.combo = 1;
          rt.lives -= 1;
          fx.hit();
          rt.banner = 'Rocher de glace ! Contournez-le ou sautez par-dessus !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Collision avec un rocher de glace !';
            return;
          }
        }
      }
      if (bd.y > ARCADE_H + 40) {
        bd.y = -50 - Math.random() * 80;
        bd.x = 85 + Math.random() * (ARCADE_W - 170);
      }
    }

    // Level 3+: Thieving Seagull monster sweeping horizontally
    for (const sg of s.seagulls ?? []) {
      sg.x += sg.vx * dt;
      if (sg.x < 55 || sg.x > ARCADE_W - 55) sg.vx *= -1;
      if (s.rocketTimer <= 0 && s.invuln <= 0 && Math.hypot(sg.x - s.x, sg.y - (s.y - s.zJump)) < 30) {
        if (s.shield > 0) {
          s.shield -= 1;
          s.invuln = 1.3;
          fx.shield?.();
          s.popups.push({ x: s.x, y: s.y - 24, text: 'Givre!', color: '#38bdf8', life: 0.9 });
        } else {
          s.invuln = 1.6;
          s.combo = 1;
          rt.lives -= 1;
          fx.hit();
          rt.banner = 'Mouette voleuse ! Esquivez sa trajectoire !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Intercepté par les mouettes de la banquise !';
            return;
          }
        }
      }
    }

    rt.level = Math.max(1, Math.floor(rt.score / 500) + 1);
    s.discoveredLevel = s.discoveredLevel ?? 1;
    if (rt.level > s.discoveredLevel) {
      s.discoveredLevel = rt.level;
      if (rt.level >= 2 && (!s.boulders || s.boulders.length === 0)) {
        s.boulders = [{ x: 240, y: -40, r: 22 }];
      }
      if (rt.level >= 3 && (!s.seagulls || s.seagulls.length === 0)) {
        s.seagulls = [{ x: 100, y: 425, vx: 155 }];
        rt.banner = 'Niv.3 : Mouettes voleuses sur la banquise !';
      }
      if (rt.level >= 4 && (s.boulders?.length ?? 0) < 2) {
        s.boulders = [...(s.boulders ?? []), { x: 495, y: -120, r: 24 }];
      }
    }
    if (rt.level >= 2 && rt.level % 2 === 0 && s.lastBossLevel < rt.level && !s.boss) {
      s.lastBossLevel = rt.level;
      s.boss = { x: 360, y: 112, vx: 120 + rt.level * 10, hp: 3, maxHp: 3, invuln: 0, dropTimer: 1.6 };
      fx.warn();
      rt.banner = 'BOSS Roi Morse + Bébé Phoque allié & Rochers de glace !';
    }
    const passives: string[] = [];
    if (s.rocketTimer > 0) passives.push(`Fusée ${Math.ceil(s.rocketTimer)}s`);
    if (s.magnetTimer > 0) passives.push(`Aim ${Math.ceil(s.magnetTimer)}s`);
    if (s.skatesStacks > 0) passives.push(`Pat+${s.skatesStacks}`);
    if (s.shield > 0) passives.push(`Giv×${s.shield}`);

    rt.metrics = [
      { label: 'Sardines', value: `${s.sardinesCaught} · ×${s.combo}`, tone: 'good' },
      passives.length > 0
        ? { label: 'Bonus', value: passives.join(' · '), tone: 'good' }
        : { label: 'Vitesse', value: `${Math.round(s.vy)}` },
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Snow sidebanks
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, 0, 32, ARCADE_H);
    ctx.fillRect(ARCADE_W - 32, 0, 32, ARCADE_H);

    // Ice shine stripes
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const sy = ((s.scrollY + i * 120) % (ARCADE_H + 80)) - 40;
      ctx.beginPath();
      ctx.moveTo(80 + i * 95, sy);
      ctx.lineTo(100 + i * 95, sy + 42);
      ctx.stroke();
    }

    // Ice fissures & Level 2+ Ice Boulders
    for (const fi of s.fissures) {
      ctx.fillStyle = '#0369a1';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(fi.x, fi.y - 11, fi.w, 22, 8);
      ctx.fill();
      ctx.stroke();
    }
    for (const bd of s.boulders ?? []) {
      drawIceBoulderSprite(ctx, bd.x, bd.y, bd.r);
    }

    // Sardines
    for (const fd of s.sardines) {
      if (fd.taken) continue;
      drawSardineSprite(ctx, fd.x, fd.y, s.time);
      if (fd.golden) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(fd.x, fd.y, 16, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Power-up Orbs
    for (const bn of s.bonuses) {
      const vis = PINGOUIN_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.time, vis.color, vis.symbol, vis.tag);
    }

    drawSpeedStreaks(ctx, s.x, s.y, s.skatesStacks + (s.rocketTimer > 0 ? 2 : 0), false, '56, 189, 248');
    if (s.rocketTimer > 0) drawShieldAura(ctx, s.x, s.y - s.zJump, 38, 1, '249, 115, 22');
    if (s.magnetTimer > 0) drawShieldAura(ctx, s.x, s.y - s.zJump, 44, 1, '250, 204, 21');
    drawShieldAura(ctx, s.x, s.y - s.zJump, 32, s.shield, '56, 189, 248');

    // Level 2+: Baby Seal companion sliding beside Penguin
    if (rt.level >= 2) {
      const sealX = s.sealX ?? Math.min(ARCADE_W - 46, s.x + 56);
      if (s.sealAssist) {
        drawCompanionAssistBeam(ctx, sealX, s.y + 10, s.sealAssist.x, s.sealAssist.y, '#bae6fd', s.sealAssist.timer / 0.5);
      }
      drawBabySealCompanionSprite(ctx, sealX, s.y + 10, s.time, (s.sealSmashCooldown ?? 0) <= 0);
      drawCompanionTag(ctx, sealX, s.y - 16, 'Phoque', '#bae6fd');
    }

    // Level 3+: Sweeping Seagulls
    for (const sg of s.seagulls ?? []) {
      drawSeagullMonsterSprite(ctx, sg.x, sg.y, sg.vx, s.time);
    }

    // Snowballs & Polar Walrus Boss
    for (const sb of s.snowballs) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sb.x, sb.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (s.boss && s.boss.hp > 0) {
      drawWalrusBoss(ctx, s.boss.x, s.boss.y, s.boss.invuln, s.time);
      drawBossHealthBar(ctx, 'Roi Morse Polaire', s.boss.hp, s.boss.maxHp, '#38bdf8', 54);
    }

    // Penguin sliding belly-first
    drawMotionTrail(ctx, s.trail ?? [], 'rgba(56, 189, 248, 0.45)', 7);
    drawPenguinSprite(ctx, s.x, s.y, s.vx * 0.0012, s.zJump, s.invuln, s.time);
    drawParticles(ctx, s.particles ?? []);
    drawFloatingPopups(ctx, s.popups);
  },
};
