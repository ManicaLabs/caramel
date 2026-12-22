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
  drawArmoredFoxBoss,
  drawGiantSquidBoss,
  drawKingCrabBoss,
} from '../bossSprites';
import {
  drawBearSprite,
  drawChickSprite,
  drawCrabSprite,
  drawFoxSprite,
  drawHenSprite,
  drawKrillSprite,
  drawSalmonSprite,
  drawSeaMineSprite,
  drawSeedSprite,
  drawStrawBaleSprite,
  drawWhaleCalfSprite,
  drawWhaleSprite,
} from '../sprites';
import {
  drawAnglerfishMonsterSprite,
  drawCompanionAssistBeam,
  drawCompanionTag,
  drawCubBearCompanionSprite,
  drawDriftingLogSprite,
  drawMudPuddleSprite,
  drawPikeMonsterSprite,
  drawRoosterCompanionSprite,
  drawSeaTurtleCompanionSprite,
  drawThornyBrambleSprite,
  drawWeaselMonsterSprite,
  drawWhirlpoolSprite,
} from '../levelElements';

/* ============================================================================
 * 13. OURS — Torrent des Saumons (Saut de rochers, Patte Éclair & combos)
 * ============================================================================ */
export type OursBonusKind = 'frenzy' | 'reflex' | 'shield' | 'honey';

const OURS_BONUS_VIS: Record<OursBonusKind, { color: string; symbol: string; tag: string }> = {
  frenzy: { color: '#facc15', symbol: '⚡', tag: 'Éclair' },
  reflex: { color: '#4ade80', symbol: '»', tag: 'Réflexe+' },
  shield: { color: '#38bdf8', symbol: '🛡', tag: 'Écorce' },
  honey: { color: '#fb923c', symbol: '♥', tag: 'Miel' },
};

export interface OursState {
  rockIdx: number; // 0..2
  swipeTimer: number;
  swipeBufferTimer: number;
  frenzyTimer: number;
  reflexStacks: number;
  shield: number;
  combo: number;
  bonuses: Array<{ rockIdx: number; y: number; vy: number; kind: OursBonusKind; caught: boolean }>;
  popups: FloatingPopup[];
  salmonList: Array<{
    rockIdx: number;
    y: number;
    vy: number;
    kind: 'salmon' | 'golden' | 'crab';
    caught: boolean;
    telegraph: number;
  }>;
  spawnTimer: number;
  winterProgress: number; // 0..100
  boss: {
    rockIdx: number;
    hp: number;
    maxHp: number;
    timer: number;
    state: 'wait' | 'telegraph' | 'snap';
    invuln: number;
    snapHitDone: boolean;
  } | null;
  bossesSpawned: number;
  time: number;
  logs?: Array<{ rockIdx: number; y: number; vy: number; broken: boolean }>;
  logSpawnTimer?: number;
  pikes?: Array<{ rockIdx: number; y: number; vy: number; caught: boolean; telegraph: number }>;
  cubCatchCooldown?: number;
  cubX?: number;
  cubY?: number;
  cubLogCooldown?: number;
  cubBeam?: { x: number; y: number; life: number } | null;
  bearVisX?: number;
  particles?: AnimParticle[];
  discoveredLevel?: number;
}

const ROCK_X = [180, 360, 540] as const;
const anyRock = () => Math.floor(Math.random() * ROCK_X.length);
/** Les sauts montent haut et retombent doucement : on a le temps d'arriver. */
const LEAP_GRAVITY = 380;
const leap = () => -(470 + Math.random() * 45);

export const oursEngine: ArcadeGameEngine<OursState> = {
  id: 'ours',
  controlScheme: 'lr-action',
  actionLabel: 'Coup de patte',
  backdropColors: ['#1e3a8a', '#0f172a'],
  instructions:
    'Saute de rocher en rocher et donne un coup de patte aux saumons.',
  createInitial: () => ({
    state: {
      rockIdx: 1,
      swipeTimer: 0,
      swipeBufferTimer: 0,
      frenzyTimer: 0,
      reflexStacks: 0,
      shield: 0,
      combo: 1,
      bonuses: [{ rockIdx: 0, y: 520, vy: -480, kind: 'frenzy', caught: false }],
      popups: [],
      salmonList: [
        { rockIdx: 1, y: 520, vy: -490, kind: 'salmon', caught: false, telegraph: 0.9 },
      ],
      spawnTimer: 1.5,
      winterProgress: 0,
      boss: null,
      bossesSpawned: 0,
      time: 0,
      logs: [],
      logSpawnTimer: 3.0,
      pikes: [],
      cubCatchCooldown: 3.0,
      cubX: ROCK_X[0],
      cubY: 472,
      cubLogCooldown: 0,
      cubBeam: null,
      bearVisX: ROCK_X[1],
      particles: [],
      discoveredLevel: 1,
    },
    score: 0,
    lives: 4,
    maxLives: 4,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Frappez les saumons et les orbes bonus quand ils bondissent !',
    metrics: [
      { label: 'Hiver', value: '0%' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.swipeTimer = Math.max(0, s.swipeTimer - dt);
    s.swipeBufferTimer = Math.max(0, s.swipeBufferTimer - dt);
    s.frenzyTimer = Math.max(0, s.frenzyTimer - dt);
    s.logs ??= [];
    s.logSpawnTimer = Math.max(0, (s.logSpawnTimer ?? 2.5) - dt);
    s.pikes ??= [];
    s.cubCatchCooldown = Math.max(0, (s.cubCatchCooldown ?? 3.0) - dt);
    s.cubLogCooldown = Math.max(0, (s.cubLogCooldown ?? 0) - dt);
    s.cubX = s.cubX ?? ROCK_X[s.rockIdx > 0 ? s.rockIdx - 1 : 1];
    s.cubY = s.cubY ?? 472;
    if (s.cubBeam) {
      s.cubBeam.life -= dt;
      if (s.cubBeam.life <= 0) s.cubBeam = null;
    }
    s.bearVisX = s.bearVisX ?? ROCK_X[s.rockIdx];
    s.particles ??= [];
    s.discoveredLevel = s.discoveredLevel ?? 1;
    stepFloatingPopups(s.popups, dt);
    stepParticles(s.particles, dt);

    s.winterProgress = Math.min(100, s.winterProgress + 1.3 * dt);
    if (!s.boss) {
      if ((rt.goal ? bossTime(rt, rt.count ?? 0) : s.winterProgress >= 40) && s.bossesSpawned === 0) {
        s.bossesSpawned = 1;
        s.boss = { rockIdx: 1, hp: 3, maxHp: 3, timer: 2.2, state: 'wait', invuln: 0, snapHitDone: false };
        fx.warn();
        rt.banner = 'BOSS : Roi Crabe surgit sur le torrent ! Frappez-le avec Coup de patte !';
      } else if (!rt.goal && s.winterProgress >= 80 && s.bossesSpawned === 1) {
        s.bossesSpawned = 2;
        s.boss = { rockIdx: 2, hp: 3, maxHp: 3, timer: 2.0, state: 'wait', invuln: 0, snapHitDone: false };
        fx.warn();
        rt.banner = 'BOSS FINAL : Roi Crabe revient défier l’ours !';
      }
    }
    if (s.winterProgress >= 100) {
      rt.status = 'gameover';
      rt.statusText = 'L’hiver est arrivé trop tôt !';
      return;
    }

    const prevRock = s.rockIdx;
    if (input.justLeft && s.rockIdx > 0) {
      s.rockIdx -= 1;
      fx.jump();
    } else if (input.justRight && s.rockIdx < ROCK_X.length - 1) {
      s.rockIdx += 1;
      fx.jump();
    } else if (input.justTap && input.tapX !== null) {
      let nearest = s.rockIdx;
      let bestDist = 999;
      for (let i = 0; i < ROCK_X.length; i++) {
        const d = Math.abs(input.tapX - ROCK_X[i]);
        if (d < bestDist) {
          bestDist = d;
          nearest = i;
        }
      }
      if (nearest !== s.rockIdx) {
        s.rockIdx = nearest;
        fx.jump();
      }
    }
    if (s.rockIdx !== prevRock) {
      spawnParticles(s.particles, ROCK_X[s.rockIdx], 492, 5, { color: '#bae6fd', kind: 'bubble', speed: 85 });
    }
    s.bearVisX += (ROCK_X[s.rockIdx] - s.bearVisX) * Math.min(1, dt * 16);

    if (input.justAction || (input.justTap && input.tapY !== null && input.tapY < 435)) {
      s.swipeBufferTimer = 0.12;
    }
    if (s.swipeBufferTimer > 0 && s.swipeTimer <= 0) {
      s.swipeBufferTimer = 0;
      s.swipeTimer = Math.max(0.16, 0.32 - s.reflexStacks * 0.05);
      const rockReach = s.frenzyTimer > 0 ? 1 : 0;
      const minY = 175 - s.reflexStacks * 18;
      const maxY = 475 + s.reflexStacks * 12;
      let hit = false;

      // Catch leaping bonus orbs
      for (const bn of s.bonuses) {
        if (!bn.caught && Math.abs(bn.rockIdx - s.rockIdx) <= rockReach && bn.y < maxY && bn.y > minY) {
          bn.caught = true;
          hit = true;
          rt.score += 75;
          fx.bonus();
          if (bn.kind === 'frenzy') {
            s.frenzyTimer = Math.min(20, s.frenzyTimer + 10);
            rt.banner = 'Patte Éclair (10s) : frappe sur 3 rochers & brise les crabes !';
            s.popups.push({ x: ROCK_X[bn.rockIdx], y: bn.y - 20, text: 'Patte Éclair!', color: '#fde047', life: 1.1 });
          } else if (bn.kind === 'reflex') {
            if (s.reflexStacks < 3) {
              s.reflexStacks += 1;
              rt.banner = `Bottes Torrent ×${s.reflexStacks} : coup de patte ultra rapide !`;
              s.popups.push({ x: ROCK_X[bn.rockIdx], y: bn.y - 20, text: `Réflexe+${s.reflexStacks}`, color: '#4ade80', life: 1.1 });
            } else {
              rt.score += 120;
            }
          } else if (bn.kind === 'shield') {
            if (s.shield < 2) {
              s.shield += 1;
              rt.banner = `Écorce Bouclier ×${s.shield} : protège des crabes !`;
              s.popups.push({ x: ROCK_X[bn.rockIdx], y: bn.y - 20, text: 'Écorce!', color: '#38bdf8', life: 1.1 });
            } else {
              rt.score += 120;
            }
          } else {
            s.winterProgress = Math.max(0, s.winterProgress - 12);
            if (rt.lives < rt.maxLives) rt.lives = Math.min(rt.maxLives, rt.lives + 1);
            rt.score += 75;
            rt.banner = 'Miel Doré : +1 vie et répit sur l’hiver (-12%) !';
            s.popups.push({ x: ROCK_X[bn.rockIdx], y: bn.y - 20, text: 'Miel +1 Vie!', color: '#fb923c', life: 1.1 });
          }
        }
      }

      for (const sm of s.salmonList) {
        if (!sm.caught && sm.telegraph <= 0 && Math.abs(sm.rockIdx - s.rockIdx) <= rockReach && sm.y < maxY && sm.y > minY) {
          sm.caught = true;
          hit = true;
          if (sm.kind === 'crab') {
            if (s.frenzyTimer > 0) {
              rt.score += 120;
              fx.good();
              s.popups.push({ x: ROCK_X[sm.rockIdx], y: sm.y - 16, text: 'Crabe KO +120!', color: '#fde047', life: 1.0 });
            } else if (s.shield > 0) {
              s.shield -= 1;
              if (fx.shield) fx.shield();
              else fx.warn();
              s.popups.push({ x: ROCK_X[sm.rockIdx], y: sm.y - 16, text: 'Écorce!', color: '#38bdf8', life: 1.0 });
              rt.banner = 'Écorce Bouclier a bloqué la pince du crabe !';
            } else {
              s.combo = 1;
              rt.lives -= 1;
              fx.hit();
              rt.banner = 'Aïe ! Un crabe pincé !';
              if (rt.lives <= 0) {
                rt.status = 'gameover';
                rt.statusText = 'Trop de pinces de crabes dans le torrent !';
                return;
              }
            }
          } else {
            rt.count = (rt.count ?? 0) + 1;
            const pts = (sm.kind === 'golden' ? 220 : 110) * s.combo;
            rt.score += pts;
            const streak = s.combo;
            s.combo = Math.min(5, s.combo + 1);
            if (streak > 1 && fx.combo) fx.combo(streak);
            else fx.bonus();
            s.popups.push({ x: ROCK_X[sm.rockIdx], y: sm.y - 18, text: `+${pts}!`, color: sm.kind === 'golden' ? '#fde047' : '#ffffff', life: 1.0 });
            rt.banner = sm.kind === 'golden' ? `Saumon royal ! +${pts} (×${s.combo - 1})` : `Belle prise ! +${pts}`;

            if (s.bonuses.length < 2 && Math.random() < 0.28) {
              const pool: OursBonusKind[] = ['frenzy', 'honey'];
              if (s.reflexStacks < 3) pool.push('reflex');
              if (s.shield < 2) pool.push('shield');
              s.bonuses.push({
                rockIdx: anyRock(),
                y: 525,
                vy: -480,
                kind: pool[Math.floor(Math.random() * pool.length)],
                caught: false,
              });
            }
          }
        }
      }
      // Hit leaping Pike monsters (Level 3+)
      for (const pk of s.pikes) {
        if (!pk.caught && pk.telegraph <= 0 && Math.abs(pk.rockIdx - s.rockIdx) <= rockReach && pk.y < maxY && pk.y > minY) {
          pk.caught = true;
          hit = true;
          rt.score += 140 * s.combo;
          fx.good();
          s.popups.push({ x: ROCK_X[pk.rockIdx], y: pk.y - 18, text: 'Brochet KO!', color: '#fde047', life: 1.0 });
        }
      }

      // Smash drifting logs (Level 2+)
      for (const lg of s.logs) {
        if (!lg.broken && Math.abs(lg.rockIdx - s.rockIdx) <= rockReach && lg.y >= 390 && lg.y <= 495) {
          lg.broken = true;
          hit = true;
          rt.score += 90;
          fx.good();
          s.popups.push({ x: ROCK_X[lg.rockIdx], y: lg.y - 18, text: 'Tronc brisé +90!', color: '#fde047', life: 1.0 });
        }
      }

      // Hit King Crab Boss
      if (
        s.boss &&
        s.boss.hp > 0 &&
        s.boss.invuln <= 0 &&
        Math.abs(s.boss.rockIdx - s.rockIdx) <= rockReach &&
        (s.boss.state !== 'snap' || s.frenzyTimer > 0)
      ) {
        hit = true;
        s.boss.hp -= 1;
        s.boss.invuln = 0.55;
        if (s.boss.hp <= 0) {
          const rx = ROCK_X[s.boss.rockIdx];
          rt.score += 600;
          fx.win();
          s.popups.push({ x: rx, y: 350, text: 'ROI CRABE KO +600!', color: '#fde047', life: 1.4 });
          rt.banner = 'Roi Crabe renversé (+600 pts) !';
          s.bonuses.push({ rockIdx: s.boss.rockIdx, y: 420, vy: -390, kind: 'honey', caught: false });
          s.boss = null;
        } else {
          rt.score += 200;
          if (fx.bossHit) fx.bossHit();
          else fx.good();
          s.popups.push({ x: ROCK_X[s.boss.rockIdx], y: 360, text: `Frappe! (${s.boss.hp} PV)`, color: '#fb923c', life: 1.0 });
          rt.banner = `Roi Crabe touché ! Encore ${s.boss.hp} coup(s) !`;
        }
      }

      if (!hit) {
        s.combo = 1;
        fx.splash();
      }
    }

    // Step King Crab Boss state machine
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      b.timer -= dt;
      if (b.timer <= 0) {
        if (b.state === 'wait') {
          b.state = 'telegraph';
          b.timer = 1.1;
        } else if (b.state === 'telegraph') {
          b.state = 'snap';
          b.timer = 0.6;
          b.snapHitDone = false;
        } else {
          b.state = 'wait';
          b.timer = 2.1;
          b.rockIdx = (b.rockIdx + 1) % ROCK_X.length;
        }
      }
      if (b.state === 'snap' && !b.snapHitDone && b.rockIdx === s.rockIdx && s.frenzyTimer <= 0) {
        b.snapHitDone = true;
        if (s.shield > 0) {
          s.shield -= 1;
          fx.warn();
          s.popups.push({ x: ROCK_X[s.rockIdx], y: 410, text: 'Écorce!', color: '#38bdf8', life: 1.0 });
          rt.banner = 'Écorce a bloqué la pince du Roi Crabe !';
        } else {
          rt.lives -= 1;
          s.combo = 1;
          fx.hit();
          rt.banner = 'Roi Crabe a claqué des pinces ! Sautez sur un autre rocher quand il tremble !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Le Roi Crabe défend son torrent !';
            return;
          }
        }
      }
    }

    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      s.spawnTimer = Math.max(0.75, 1.5 - rt.level * 0.06);
      const roll = Math.random();
      const crabs = Math.min(0.2, (rt.level - 1) * 0.06);
      const kind = roll < crabs ? 'crab' : roll < crabs + 0.23 ? 'golden' : 'salmon';
      // jamais un crabe et un saumon sur le même rocher : on sait toujours quoi taper
      const free = ROCK_X.map((_, i) => i).filter(
        (i) => !s.salmonList.some((o) => o.rockIdx === i && (kind === 'crab' || o.kind === 'crab')),
      );
      if (free.length > 0) {
        s.salmonList.push({
          rockIdx: free[Math.floor(Math.random() * free.length)],
          y: 530,
          vy: leap(),
          kind,
          caught: false,
          telegraph: 0.85,
        });
      }
    }

    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      bn.vy += LEAP_GRAVITY * dt;
      bn.y += bn.vy * dt;
      if (bn.caught || bn.y > 570) s.bonuses.splice(i, 1);
    }

    for (let i = s.salmonList.length - 1; i >= 0; i--) {
      const sm = s.salmonList[i];
      if (sm.telegraph > 0) {
        sm.telegraph -= dt;
        continue;
      }
      sm.vy += LEAP_GRAVITY * dt;
      sm.y += sm.vy * dt;
      if (sm.caught || sm.y > 570) {
        s.salmonList.splice(i, 1);
      }
    }

    // Level 2+: Bébé Ourson companion hops along safe boulders, catches salmon & bats away drifting logs
    const cubRockIdx = s.rockIdx > 0 ? s.rockIdx - 1 : 1;
    if (rt.level >= 2) {
      s.cubX += (ROCK_X[cubRockIdx] - s.cubX) * Math.min(1, dt * 9);
      if (s.cubCatchCooldown <= 0) {
        const helperTarget = s.salmonList.find(
          (sm) => !sm.caught && sm.telegraph <= 0 && sm.kind !== 'crab' && sm.y < 470 && Math.abs(sm.rockIdx - cubRockIdx) <= 1,
        );
        if (helperTarget) {
          helperTarget.caught = true;
          rt.count = (rt.count ?? 0) + 1;
          s.cubCatchCooldown = 3.0;
          const tx = ROCK_X[helperTarget.rockIdx];
          s.cubBeam = { x: tx, y: helperTarget.y, life: 0.36 };
          rt.score += helperTarget.kind === 'golden' ? 160 : 95;
          fx.bonus();
          spawnParticles(s.particles, tx, helperTarget.y, 7, { color: '#fde68a', kind: 'bubble', speed: 100 });
          s.popups.push({ x: tx, y: helperTarget.y - 14, text: 'Ourson +95!', color: '#fde68a', life: 1.0 });
        }
      }
      if (s.cubLogCooldown <= 0) {
        const nearLog = s.logs.find(
          (lg) => !lg.broken && lg.y > 270 && lg.y < 475 && Math.abs(lg.rockIdx - cubRockIdx) <= 1,
        );
        if (nearLog) {
          nearLog.broken = true;
          s.cubLogCooldown = 4.5;
          const lx = ROCK_X[nearLog.rockIdx];
          s.cubBeam = { x: lx, y: nearLog.y, life: 0.36 };
          rt.score += 90;
          fx.good();
          spawnParticles(s.particles, lx, nearLog.y, 7, { color: '#fde047', kind: 'spark', speed: 105 });
          s.popups.push({ x: lx, y: nearLog.y - 14, text: 'Ourson Tronc +90!', color: '#fde047', life: 1.0 });
        }
      }
    }

    // Level 2+: Drifting Logs descend river lanes
    if (rt.level >= 2) {
      if (s.logSpawnTimer <= 0 && s.logs.length < (rt.level >= 4 ? 2 : 1)) {
        s.logSpawnTimer = 3.2;
        s.logs.push({
          rockIdx: anyRock(),
          y: 110,
          vy: 115 + rt.level * 12,
          broken: false,
        });
      }
      for (let i = s.logs.length - 1; i >= 0; i--) {
        const lg = s.logs[i];
        lg.y += lg.vy * dt;
        if (!lg.broken && lg.y >= 445 && lg.y <= 478 && lg.rockIdx === s.rockIdx) {
          lg.broken = true;
          if (s.swipeTimer > 0 || s.frenzyTimer > 0) {
            rt.score += 90;
            fx.good();
            s.popups.push({ x: ROCK_X[lg.rockIdx], y: 420, text: 'Tronc +90!', color: '#fde047', life: 1.0 });
          } else if (s.shield > 0) {
            s.shield -= 1;
            if (fx.shield) fx.shield();
            else fx.warn();
          } else {
            rt.lives -= 1;
            s.combo = 1;
            fx.hit();
            rt.banner = 'Tronc dérivant ! Sautez sur un autre rocher ou frappez-le !';
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = 'Un tronc dérivant vous a fait chuter du rocher !';
              return;
            }
          }
        }
        if (lg.broken || lg.y > 570) s.logs.splice(i, 1);
      }
    }

    // Level 3+: Leaping Pike monsters
    if (rt.level >= 3 && s.spawnTimer <= 0.04 && s.pikes.length < (rt.level >= 4 ? 2 : 1)) {
      s.pikes.push({
        rockIdx: anyRock(),
        y: 530,
        vy: -500,
        caught: false,
        telegraph: 0.9,
      });
    }
    for (let i = s.pikes.length - 1; i >= 0; i--) {
      const pk = s.pikes[i];
      if (pk.telegraph > 0) {
        pk.telegraph -= dt;
        continue;
      }
      pk.vy += LEAP_GRAVITY * dt;
      pk.y += pk.vy * dt;
      if (!pk.caught && pk.vy > 0 && pk.y >= 435 && pk.y <= 472 && pk.rockIdx === s.rockIdx) {
        pk.caught = true;
        if (s.frenzyTimer > 0 || s.swipeTimer > 0) {
          rt.score += 140;
          fx.good();
        } else if (s.shield > 0) {
          s.shield -= 1;
          if (fx.shield) fx.shield();
          else fx.warn();
        } else {
          rt.lives -= 1;
          s.combo = 1;
          fx.hit();
          rt.banner = 'Brochet bondissant ! Frappez-le en vol !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Les brochets du torrent ont surpris l’ours !';
            return;
          }
        }
      }
      if (pk.caught || pk.y > 570) s.pikes.splice(i, 1);
    }

    rt.level = levelNow(rt, Math.floor(rt.score / 500) + 1);
    if (rt.level > s.discoveredLevel) {
      s.discoveredLevel = rt.level;
      if (rt.level === 2) {
        rt.banner = 'Niveau 2 : Bébé Ourson allié & Troncs Dérivants débloqués !';
        s.popups.push({ x: ROCK_X[cubRockIdx], y: 440, text: 'Bébé Ourson!', color: '#fde68a', life: 1.4 });
      } else if (rt.level === 3) {
        rt.banner = 'Niveau 3 : Brochet Bondissant surgit du torrent !';
      } else if (rt.level >= 4) {
        rt.banner = 'Niveau 4 : Double Troncs & Brochets dans les rapides !';
      }
    }
    const passives: string[] = [];
    if (s.frenzyTimer > 0) passives.push(`Écl ${Math.ceil(s.frenzyTimer)}s`);
    if (s.reflexStacks > 0) passives.push(`Réf+${s.reflexStacks}`);
    if (s.shield > 0) passives.push(`Éc×${s.shield}`);

    rt.metrics = [
      { label: 'Hiver', value: `${Math.round(s.winterProgress)}%`, tone: s.winterProgress > 75 ? 'warn' : 'normal' },
      { label: 'Combo', value: `×${s.combo}`, tone: s.combo > 1 ? 'good' : 'normal' },
      ...(passives.length > 0 ? [{ label: 'Bonus', value: passives.join(' · '), tone: 'good' as const }] : []),
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const sky = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
    sky.addColorStop(0, '#0c4a6e');
    sky.addColorStop(0.5, '#0284c7');
    sky.addColorStop(1, '#0369a1');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Waterfall foam columns
    ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
    for (const rx of ROCK_X) {
      ctx.fillRect(rx - 26, 0, 52, 540);
    }
    ctx.fillStyle = '#075985';
    ctx.fillRect(0, 510, ARCADE_W, 130);

    // Boulders
    for (let i = 0; i < ROCK_X.length; i++) {
      const rx = ROCK_X[i];
      ctx.fillStyle = s.frenzyTimer > 0 && Math.abs(i - s.rockIdx) <= 1 ? '#78716c' : '#57534e';
      ctx.strokeStyle = s.frenzyTimer > 0 && Math.abs(i - s.rockIdx) <= 1 ? '#facc15' : '#1c1917';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(rx, 495, 42, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Bonus Orbs leaping
    for (const bn of s.bonuses) {
      if (bn.caught) continue;
      const vis = OURS_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, ROCK_X[bn.rockIdx], bn.y, s.time, vis.color, vis.symbol, vis.tag);
    }

    // Salmon & Telegraphs
    for (const sm of s.salmonList) {
      const rx = ROCK_X[sm.rockIdx];
      if (sm.telegraph > 0) {
        ctx.strokeStyle = sm.kind === 'crab' ? '#fca5a5' : '#bae6fd';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(rx, 518, 22, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (sm.kind === 'crab') {
        drawCrabSprite(ctx, rx, sm.y, s.time);
      } else {
        drawSalmonSprite(ctx, rx, sm.y, sm.vy, sm.kind === 'golden');
      }
    }

    const bearX = s.bearVisX ?? ROCK_X[s.rockIdx];
    if (s.frenzyTimer > 0) drawShieldAura(ctx, bearX, 456, 44, 1, '250, 204, 21');
    drawShieldAura(ctx, bearX, 456, 36, s.shield, '56, 189, 248');

    // King Crab Boss
    if (s.boss && s.boss.hp > 0) {
      drawKingCrabBoss(ctx, ROCK_X[s.boss.rockIdx], 392, s.boss.state, s.boss.invuln, s.time);
      drawBossHealthBar(ctx, 'Roi Crabe du Torrent', s.boss.hp, s.boss.maxHp, '#f97316');
    }

    // Level 2+: Drifting logs & Level 3+ Leaping Pikes
    if (rt.level >= 2) {
      for (const lg of s.logs ?? []) {
        if (!lg.broken) drawDriftingLogSprite(ctx, ROCK_X[lg.rockIdx], lg.y);
      }
    }
    if (rt.level >= 3) {
      for (const pk of s.pikes ?? []) {
        const rx = ROCK_X[pk.rockIdx];
        if (pk.telegraph > 0) {
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(rx, 518, 24, 9, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (!pk.caught) {
          drawPikeMonsterSprite(ctx, rx, pk.y, pk.vy);
        }
      }
    }

    // Bear on active rock & swipe arc indicator
    if (s.swipeTimer > 0) {
      ctx.save();
      ctx.strokeStyle = s.frenzyTimer > 0 ? 'rgba(250, 204, 21, 0.85)' : 'rgba(224, 242, 254, 0.85)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(bearX, 425, s.frenzyTimer > 0 ? 78 : 52, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
    }
    if (rt.level >= 2) {
      const cubRock = s.rockIdx > 0 ? s.rockIdx - 1 : 1;
      const cx = s.cubX ?? ROCK_X[cubRock];
      const cy = s.cubY ?? 472;
      if (s.cubBeam) {
        drawCompanionAssistBeam(ctx, cx, cy - 8, s.cubBeam.x, s.cubBeam.y, '#fde68a', s.cubBeam.life / 0.36);
      }
      const cubSwiping = (s.cubCatchCooldown ?? 0) > 2.4 || (s.cubLogCooldown ?? 0) > 3.9;
      drawCubBearCompanionSprite(ctx, cx, cy, s.time, cubSwiping);
      drawCompanionTag(ctx, cx, cy - 26, 'Ourson', '#fde68a');
    }
    drawParticles(ctx, s.particles ?? []);
    drawBearSprite(ctx, bearX, 456, s.swipeTimer, s.time);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 14. BALEINE — Chant des Abysses (Exploration Sonar, lanternes & passifs)
 * ============================================================================ */
export type BaleineBonusKind = 'megasonar' | 'current' | 'shell' | 'lantern';

const BALEINE_BONUS_VIS: Record<BaleineBonusKind, { color: string; symbol: string; tag: string }> = {
  megasonar: { color: '#38bdf8', symbol: '◎', tag: 'Écho+' },
  current: { color: '#4ade80', symbol: '»', tag: 'Nage+' },
  shell: { color: '#f472b6', symbol: '🛡', tag: 'Corail' },
  lantern: { color: '#facc15', symbol: '✧', tag: 'Lanterne' },
};

export interface BaleineState {
  x: number;
  y: number;
  sonarRadius: number;
  sonarAlpha: number;
  sonarCooldown: number;
  megasonarStacks: number;
  currentStacks: number;
  shell: number;
  lanternOrbs: number;
  orbitAngle: number;
  bonuses: Array<{ x: number; y: number; revealed: number; kind: BaleineBonusKind }>;
  popups: FloatingPopup[];
  calves: Array<{ x: number; y: number; revealed: number; rescued: boolean; following: boolean }>;
  mines: Array<{ x: number; y: number; revealed: number }>;
  krill: Array<{ x: number; y: number; revealed: number; taken: boolean }>;
  boss: { x: number; y: number; vx: number; hp: number; maxHp: number; revealed: number; invuln: number } | null;
  rescuedCount: number;
  invuln: number;
  time: number;
  currents?: Array<{ x: number; y: number; r: number }>;
  anglers?: Array<{ x: number; y: number; vx: number; stunTimer: number; revealed: number }>;
  turtleX?: number;
  turtleY?: number;
  turtlePulseCooldown?: number;
  turtleBeam?: { x: number; y: number; life: number } | null;
  trail?: Array<{ x: number; y: number }>;
  particles?: AnimParticle[];
}

export const baleineEngine: ArcadeGameEngine<BaleineState> = {
  id: 'baleine',
  controlScheme: 'dpad-action',
  actionLabel: 'Sonar',
  backdropColors: ['#020617', '#0f172a'],
  instructions:
    'Appuie sur Sonar pour voir dans le noir. Remonte les bébés à la surface.',
  createInitial: () => ({
    state: {
      x: 360,
      y: 120,
      sonarRadius: 0,
      sonarAlpha: 0,
      sonarCooldown: 0,
      megasonarStacks: 0,
      currentStacks: 0,
      shell: 0,
      lanternOrbs: 0,
      orbitAngle: 0,
      bonuses: [
        { x: 360, y: 310, revealed: 3.5, kind: 'lantern' },
        { x: 165, y: 350, revealed: 3.5, kind: 'current' },
      ],
      popups: [],
      calves: [
        { x: 140, y: 470, revealed: 2.5, rescued: false, following: false },
        { x: 560, y: 520, revealed: 2.5, rescued: false, following: false },
      ],
      mines: [
        { x: 250, y: 310, revealed: 2.5 },
        { x: 460, y: 370, revealed: 2.5 },
        { x: 350, y: 490, revealed: 2.5 },
      ],
      krill: [
        { x: 180, y: 270, revealed: 2.5, taken: false },
        { x: 520, y: 240, revealed: 2.5, taken: false },
      ],
      boss: null,
      rescuedCount: 0,
      invuln: 0,
      time: 0,
      currents: [{ x: 360, y: 245, r: 40 }],
      anglers: [],
      turtleX: 306,
      turtleY: 100,
      turtlePulseCooldown: 4.0,
      turtleBeam: null,
      trail: [],
      particles: [],
    },
    score: 0,
    lives: 4,
    maxLives: 4,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Appuyez sur Sonar pour révéler baleineaux et orbes abyssaux !',
    metrics: [
      { label: 'Sauvés', value: '0/2' },
      { label: 'Profondeur', value: '120m' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.orbitAngle += dt * 2.8;
    s.sonarCooldown = Math.max(0, s.sonarCooldown - dt * (rt.level >= 2 ? 1.2 : 1));
    s.invuln = Math.max(0, s.invuln - dt);
    s.currents ??= [{ x: 360, y: 245, r: 40 }];
    s.anglers ??= [];
    s.turtleX = s.turtleX ?? Math.max(40, s.x - 54);
    s.turtleY = s.turtleY ?? Math.min(ARCADE_H - 40, s.y - 24);
    s.turtlePulseCooldown = Math.max(0, (s.turtlePulseCooldown ?? 4.0) - dt);
    if (s.turtleBeam) {
      s.turtleBeam.life -= dt;
      if (s.turtleBeam.life <= 0) s.turtleBeam = null;
    }
    s.trail ??= [];
    s.particles ??= [];
    stepFloatingPopups(s.popups, dt);
    stepParticles(s.particles, dt);

    if (s.sonarAlpha > 0) {
      s.sonarRadius += (420 + s.megasonarStacks * 110) * dt;
      s.sonarAlpha = Math.max(0, s.sonarAlpha - (0.85 - s.megasonarStacks * 0.14) * dt);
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
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      const swimSpeed = 215 * (1 + s.currentStacks * 0.18);
      s.x = Math.max(44, Math.min(ARCADE_W - 44, s.x + (dx / len) * swimSpeed * dt));
      s.y = Math.max(70, Math.min(ARCADE_H - 44, s.y + (dy / len) * swimSpeed * dt));
    }
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 10) s.trail.shift();

    // Level 2+: Luminous Sea Turtle companion guides toward lost calves, illuminates surroundings & fires auto mini-sonar pulses
    if (rt.level >= 2) {
      const lostCalf = s.calves.find((c) => !c.rescued && !c.following) ?? null;
      const guideTX = lostCalf
        ? Math.max(40, Math.min(ARCADE_W - 40, s.x + Math.sign(lostCalf.x - s.x) * 58))
        : Math.max(40, s.x - 54);
      const guideTY = lostCalf
        ? Math.max(66, Math.min(ARCADE_H - 40, s.y + Math.sign(lostCalf.y - s.y) * 32))
        : Math.min(ARCADE_H - 40, s.y - 24);
      const tlerp = Math.min(1, dt * 6);
      s.turtleX += (guideTX - s.turtleX) * tlerp;
      s.turtleY += (guideTY - s.turtleY) * tlerp;

      for (const c of s.calves) {
        if (Math.hypot(c.x - s.turtleX, c.y - s.turtleY) < 120) c.revealed = Math.max(c.revealed, 2.0);
      }
      for (const k of s.krill) {
        if (Math.hypot(k.x - s.turtleX, k.y - s.turtleY) < 120) k.revealed = Math.max(k.revealed, 2.0);
      }

      if (s.turtlePulseCooldown <= 0) {
        s.turtlePulseCooldown = 6.5;
        spawnParticles(s.particles, s.turtleX, s.turtleY, 6, { color: '#86efac', kind: 'bubble', speed: 85 });
        for (const c of s.calves) c.revealed = Math.max(c.revealed, 3.5);
        for (const m of s.mines) m.revealed = Math.max(m.revealed, 3.5);
        const nearAngler = s.anglers.find((a) => a.stunTimer <= 0 && Math.hypot(a.x - s.turtleX!, a.y - s.turtleY!) < 180);
        if (nearAngler) {
          nearAngler.stunTimer = 2.8;
          nearAngler.revealed = 4.0;
          s.turtleBeam = { x: nearAngler.x, y: nearAngler.y, life: 0.42 };
          rt.score += 90;
          fx.sonar();
          s.popups.push({ x: nearAngler.x, y: nearAngler.y - 16, text: 'Écho Tortue +90!', color: '#86efac', life: 1.0 });
        } else if (lostCalf) {
          s.turtleBeam = { x: lostCalf.x, y: lostCalf.y, life: 0.42 };
        }
      }
    }

    const tapNearWhale =
      input.justTap &&
      input.tapX !== null &&
      input.tapY !== null &&
      Math.hypot(input.tapX - s.x, input.tapY - s.y) < 62;
    if ((input.justAction || input.action || tapNearWhale) && s.sonarCooldown <= 0) {
      s.sonarCooldown = Math.max(0.35, 0.85 - s.megasonarStacks * 0.14);
      s.sonarRadius = 30;
      s.sonarAlpha = 1;
      fx.sonar();
      const revealTime = 6.5 + s.megasonarStacks * 2.5;
      for (const c of s.calves) c.revealed = revealTime;
      for (const m of s.mines) m.revealed = revealTime;
      for (const k of s.krill) k.revealed = revealTime;
      for (const bn of s.bonuses) bn.revealed = revealTime;
      const sonarReach = 270 + s.megasonarStacks * 55;
      for (const ang of s.anglers) {
        ang.revealed = revealTime;
        if (ang.stunTimer <= 0 && Math.hypot(ang.x - s.x, ang.y - s.y) < sonarReach) {
          ang.stunTimer = 4.5;
          rt.score += 150;
          fx.good();
          s.popups.push({ x: ang.x, y: ang.y - 20, text: 'Baudroie étourdie +150!', color: '#67e8f9', life: 1.1 });
        }
      }
      if (s.boss && s.boss.hp > 0) {
        s.boss.revealed = revealTime;
        if (s.boss.invuln <= 0 && Math.hypot(s.boss.x - s.x, s.boss.y - s.y) < sonarReach) {
          s.boss.hp -= 1;
          s.boss.invuln = 0.6;
          if (s.boss.hp <= 0) {
            rt.score += 750;
            fx.win();
            s.popups.push({ x: s.boss.x, y: s.boss.y - 30, text: 'CALMAR KO +750!', color: '#fde047', life: 1.4 });
            rt.banner = 'Calmar Géant repoussé dans les abysses (+750 pts) !';
            s.bonuses.push({ x: s.boss.x, y: s.boss.y, revealed: 6, kind: 'lantern' });
            s.boss = null;
          } else {
            rt.score += 180;
            if (fx.bossHit) fx.bossHit();
            else fx.good();
            s.popups.push({ x: s.boss.x, y: s.boss.y - 30, text: `Sonar! (${s.boss.hp} PV)`, color: '#67e8f9', life: 1.0 });
            rt.banner = `Onde Sonar sur le Calmar Géant ! Encore ${s.boss.hp} onde(s) !`;
          }
        }
      }
    }

    // Collect abyssal bonus orbs
    for (let i = s.bonuses.length - 1; i >= 0; i--) {
      const bn = s.bonuses[i];
      bn.revealed = Math.max(0, bn.revealed - dt);
      if (Math.hypot(bn.x - s.x, bn.y - s.y) < 42) {
        s.bonuses.splice(i, 1);
        rt.score += 75;
        fx.bonus();
        if (bn.kind === 'megasonar') {
          if (s.megasonarStacks < 3) {
            s.megasonarStacks += 1;
            rt.banner = `Écho Titan ×${s.megasonarStacks} : sonar plus rapide et durable !`;
            s.popups.push({ x: s.x, y: s.y - 28, text: `Écho+${s.megasonarStacks}`, color: '#38bdf8', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'current') {
          if (s.currentStacks < 3) {
            s.currentStacks += 1;
            rt.banner = `Courant Marin ×${s.currentStacks} : nage +${s.currentStacks * 18}% !`;
            s.popups.push({ x: s.x, y: s.y - 28, text: `Nage+${s.currentStacks}`, color: '#4ade80', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else if (bn.kind === 'shell') {
          if (s.shell < 2) {
            s.shell += 1;
            rt.banner = `Carapace Corail ×${s.shell} : détruit une mine au contact !`;
            s.popups.push({ x: s.x, y: s.y - 28, text: 'Corail!', color: '#f472b6', life: 1.1 });
          } else {
            rt.score += 120;
          }
        } else {
          if (s.lanternOrbs < 2) {
            s.lanternOrbs += 1;
            rt.banner = `Méduse Lanterne ×${s.lanternOrbs} : éclaire & désarme les mines !`;
            s.popups.push({ x: s.x, y: s.y - 28, text: 'Lanterne!', color: '#fde047', life: 1.1 });
          } else {
            rt.score += 120;
          }
        }
      }
    }

    // Orbiting lantern companions disarm mines they touch!
    if (s.lanternOrbs > 0) {
      for (let k = 0; k < s.lanternOrbs; k++) {
        const ang = s.orbitAngle + k * Math.PI;
        const ox = s.x + Math.cos(ang) * 52;
        const oy = s.y + Math.sin(ang) * 52;
        for (let i = s.mines.length - 1; i >= 0; i--) {
          if (Math.hypot(s.mines[i].x - ox, s.mines[i].y - oy) < 30) {
            rt.score += 120;
            fx.good();
            s.popups.push({ x: s.mines[i].x, y: s.mines[i].y - 16, text: 'Mine désarmée +120!', color: '#fde047', life: 1.0 });
            s.mines.splice(i, 1);
          }
        }
      }
    }

    let escortBatch = 0;
    for (const c of s.calves) {
      c.revealed = Math.max(0, c.revealed - dt);
      if (c.rescued) continue;
      if (!c.following && Math.hypot(c.x - s.x, c.y - s.y) < 48) {
        c.following = true;
        fx.good();
        rt.banner = 'Baleineau trouvé ! Remontez vers la surface lumineuse.';
      }
      if (c.following) {
        c.x += (s.x - 42 - c.x) * 4 * dt;
        c.y += (s.y + 18 - c.y) * 4 * dt;
        if (s.y < 120) {
          c.rescued = true;
          c.following = false;
          s.rescuedCount += 1;
          escortBatch += 1;
          const pts = 250 * escortBatch;
          rt.score += pts;
          fx.win();
          s.popups.push({ x: s.x, y: s.y + 10, text: `Sauvé +${pts}!`, color: '#a7f3d0', life: 1.2 });
          rt.banner = escortBatch > 1 ? `Double sauvetage (+${pts} pts) !` : `Baleineau sauvé à la surface (+${pts} pts) !`;
        }
      }
    }

    for (const k of s.krill) {
      k.revealed = Math.max(0, k.revealed - dt);
      if (!k.taken && Math.hypot(k.x - s.x, k.y - s.y) < 42) {
        k.taken = true;
        rt.score += 90;
        fx.bonus();
        s.popups.push({ x: k.x, y: k.y - 14, text: '+90!', color: '#fda4af', life: 0.9 });
      }
    }

    for (let i = s.mines.length - 1; i >= 0; i--) {
      const m = s.mines[i];
      if (rt.level >= 2) {
        m.x = Math.max(55, Math.min(ARCADE_W - 55, m.x + Math.cos(s.time * 0.9 + i) * 24 * dt));
      }
      m.revealed = Math.max(0, m.revealed - dt);
      if (s.invuln <= 0 && Math.hypot(m.x - s.x, m.y - s.y) < 29) {
        if (s.shell > 0) {
          s.shell -= 1;
          s.invuln = 1.5;
          s.mines.splice(i, 1);
          if (fx.shield) fx.shield();
          else fx.warn();
          s.popups.push({ x: s.x, y: s.y - 24, text: 'Corail!', color: '#f472b6', life: 1.0 });
          rt.banner = 'Carapace Corail a détruit la mine !';
        } else {
          s.invuln = 2.0;
          rt.lives -= 1;
          fx.hit();
          rt.banner = 'Mine heurtée dans les abysses !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Votre baleine a été blessée dans les grands fonds.';
            return;
          }
        }
      }
    }

    // Giant Squid Boss (even trenches)
    if (s.boss && s.boss.hp > 0) {
      const b = s.boss;
      b.invuln = Math.max(0, b.invuln - dt);
      b.revealed = Math.max(0, b.revealed - dt);
      b.x += b.vx * dt;
      if (b.x < 95 || b.x > ARCADE_W - 95) b.vx *= -1;
      b.y = 295 + Math.sin(s.time * 1.8) * 32;
      if (s.invuln <= 0 && Math.hypot(b.x - s.x, b.y - s.y) < 42) {
        if (s.shell > 0) {
          s.shell -= 1;
          s.invuln = 1.6;
          if (fx.shield) fx.shield();
          else fx.warn();
          rt.banner = 'Carapace Corail protège contre le Calmar Géant ! Utilisez Sonar !';
        } else {
          s.invuln = 2.0;
          rt.lives -= 1;
          fx.hit();
          rt.banner = 'Repoussé par le Calmar Géant ! Frappez-le avec Sonar !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Le Calmar Géant règne sur la fosse !';
            return;
          }
        }
      }
    }

    if (s.calves.every((c) => c.rescued) && s.boss && s.boss.hp > 0) {
      rt.banner = `Boss : chassez le Calmar Géant avec Sonar (${s.boss.hp} PV) !`;
    }

    // Level 2+: Abyssal Whirlpools swirl gently
    if (rt.level >= 2) {
      for (const cur of s.currents) {
        if (Math.hypot(cur.x - s.x, cur.y - s.y) < cur.r + 14) {
          s.x = Math.max(44, Math.min(ARCADE_W - 44, s.x + Math.cos(s.time * 4) * 55 * dt));
          s.y = Math.max(70, Math.min(ARCADE_H - 44, s.y + Math.sin(s.time * 4) * 55 * dt));
        }
      }
    }

    // Level 3+: Abyssal Anglerfish stalks whale (stunned by Sonar)
    for (const ang of s.anglers) {
      ang.revealed = Math.max(0, ang.revealed - dt);
      if (ang.stunTimer > 0) {
        ang.stunTimer = Math.max(0, ang.stunTimer - dt);
        continue;
      }
      const dA = Math.hypot(s.x - ang.x, s.y - ang.y);
      if (dA > 4) {
        const angSpeed = 78 + rt.level * 6;
        ang.x += ((s.x - ang.x) / dA) * angSpeed * dt;
        ang.y += ((s.y - ang.y) / dA) * angSpeed * dt;
      }
      if (s.invuln <= 0 && dA < 30) {
        if (s.shell > 0) {
          s.shell -= 1;
          s.invuln = 1.6;
          ang.stunTimer = 3.0;
          if (fx.shield) fx.shield();
          else fx.warn();
          rt.banner = 'Carapace Corail repousse la Baudroie !';
        } else {
          s.invuln = 2.0;
          rt.lives -= 1;
          ang.stunTimer = 2.5;
          fx.hit();
          rt.banner = 'Baudroie Abyssale ! Utilisez Sonar pour l’étourdir !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Les baudroies des grands fonds ont épuisé votre baleine.';
            return;
          }
        }
      }
    }

    if (s.calves.every((c) => c.rescued) && (!s.boss || s.boss.hp <= 0)) {
      rt.level += 1;
      rt.score += 300;
      s.calves = Array.from({ length: Math.min(4, 1 + rt.level) }, (_, i) => ({
        x: 100 + ((i * 190 + 60) % (ARCADE_W - 200)),
        y: 380 + ((i * 75) % 180),
        revealed: 3.0,
        rescued: false,
        following: false,
      }));
      s.mines.push({
        x: 120 + Math.random() * (ARCADE_W - 240),
        y: 220 + Math.random() * 260,
        revealed: 3.0,
      });
      if (rt.level >= 4 && s.currents.length < 2) {
        s.currents.push({ x: 520, y: 390, r: 40 });
      }
      if (rt.level >= 3 && s.anglers.length < (rt.level >= 4 ? 2 : 1)) {
        s.anglers.push({
          x: s.anglers.length === 0 ? 150 : 570,
          y: 380,
          vx: 54,
          stunTimer: 0,
          revealed: 3.5,
        });
      }
      for (const k of s.krill) {
        k.taken = false;
        k.revealed = 3.0;
      }
      if (s.bonuses.length < 2) {
        const pool: BaleineBonusKind[] = [];
        if (s.megasonarStacks < 3) pool.push('megasonar');
        if (s.currentStacks < 3) pool.push('current');
        if (s.shell < 2) pool.push('shell');
        if (s.lanternOrbs < 2) pool.push('lantern');
        if (pool.length > 0) {
          s.bonuses.push({
            x: 140 + Math.random() * (ARCADE_W - 280),
            y: 230 + Math.random() * 220,
            revealed: 3.5,
            kind: pool[Math.floor(Math.random() * pool.length)],
          });
        }
      }
      s.boss =
        rt.level % 2 === 0
          ? {
              x: 360,
              y: 295,
              vx: 95 + rt.level * 6,
              hp: 3,
              maxHp: 3,
              revealed: 4.0,
              invuln: 0,
            }
          : null;
      rt.banner = s.boss
        ? `Fosse ${rt.level} (+300) · BOSS Calmar Géant apparaît !`
        : rt.level === 3
          ? `Fosse 3 (+300) · Baudroie Abyssale rôde : étourdissez-la au Sonar !`
          : `Fosse ${rt.level} (+300) · Tortue Lumineuse & Tourbillons actifs !`;
    }

    const saved = s.calves.filter((c) => c.rescued).length;
    const passives: string[] = [];
    if (s.megasonarStacks > 0) passives.push(`Éch+${s.megasonarStacks}`);
    if (s.currentStacks > 0) passives.push(`Nag+${s.currentStacks}`);
    if (s.lanternOrbs > 0) passives.push(`Lant×${s.lanternOrbs}`);
    if (s.shell > 0) passives.push(`Cor×${s.shell}`);

    rt.metrics = [
      { label: 'Sauvés', value: `${saved}/${s.calves.length}`, tone: 'good' },
      { label: 'Profondeur', value: `${Math.round(s.y)}m` },
      ...(passives.length > 0 ? [{ label: 'Passifs', value: passives.join(' · '), tone: 'good' as const }] : []),
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const bg = ctx.createLinearGradient(0, 0, 0, ARCADE_H);
    bg.addColorStop(0, '#0ea5e9');
    bg.addColorStop(0.22, '#0c2442');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    // Sunlit safe zone surface banner
    ctx.fillStyle = 'rgba(186, 230, 253, 0.2)';
    ctx.fillRect(0, 0, ARCADE_W, 115);

    // Sonar ring
    if (s.sonarAlpha > 0) {
      ctx.strokeStyle = `rgba(103, 232, 249, ${s.sonarAlpha.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.sonarRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    const nearDist = 145 + s.lanternOrbs * 65 + s.megasonarStacks * 35 + (rt.level >= 2 ? 75 : 0);

    if (rt.level >= 2) {
      for (const cur of s.currents ?? []) {
        drawWhirlpoolSprite(ctx, cur.x, cur.y, cur.r, s.time);
      }
    }

    for (const k of s.krill) {
      if (k.taken) continue;
      const vis = k.revealed > 0 || Math.hypot(k.x - s.x, k.y - s.y) < nearDist;
      if (!vis) continue;
      drawKrillSprite(ctx, k.x, k.y);
    }

    for (const bn of s.bonuses) {
      const vis = bn.revealed > 0 || Math.hypot(bn.x - s.x, bn.y - s.y) < nearDist;
      if (!vis) continue;
      const bVis = BALEINE_BONUS_VIS[bn.kind];
      drawPowerOrb(ctx, bn.x, bn.y, s.time, bVis.color, bVis.symbol, bVis.tag);
    }

    for (const m of s.mines) {
      const vis = m.revealed > 0 || Math.hypot(m.x - s.x, m.y - s.y) < nearDist;
      if (!vis) continue;
      drawSeaMineSprite(ctx, m.x, m.y, s.time);
    }

    for (const ang of s.anglers ?? []) {
      const vis = ang.revealed > 0 || Math.hypot(ang.x - s.x, ang.y - s.y) < nearDist + 45;
      if (!vis) continue;
      drawAnglerfishMonsterSprite(ctx, ang.x, ang.y, ang.stunTimer, s.time);
    }

    for (const c of s.calves) {
      if (c.rescued) continue;
      const vis =
        c.following || c.revealed > 0 || Math.hypot(c.x - s.x, c.y - s.y) < nearDist;
      if (!vis) continue;
      if (!c.following) {
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 24 + Math.sin(s.time * 5) * 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawWhaleCalfSprite(ctx, c.x, c.y, s.time);
    }

    // Orbiting bioluminescent lantern jellyfish friends
    if (s.lanternOrbs > 0) {
      for (let k = 0; k < s.lanternOrbs; k++) {
        const ang = s.orbitAngle + k * Math.PI;
        const ox = s.x + Math.cos(ang) * 52;
        const oy = s.y + Math.sin(ang) * 52;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.32)';
        ctx.beginPath();
        ctx.arc(ox, oy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(ox, oy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawSpeedStreaks(ctx, s.x, s.y, s.currentStacks, true, '56, 189, 248');
    drawShieldAura(ctx, s.x, s.y, 40, s.shell, '244, 114, 182');

    // Giant Squid Boss (always visible as glowing silhouette once spawned or revealed)
    if (s.boss && s.boss.hp > 0) {
      drawGiantSquidBoss(ctx, s.boss.x, s.boss.y, s.boss.invuln, s.time);
      drawBossHealthBar(ctx, 'Calmar Géant', s.boss.hp, s.boss.maxHp, '#c084fc');
    }

    // Level 2+: Luminous Sea Turtle companion
    if (rt.level >= 2) {
      const tx = s.turtleX ?? Math.max(40, s.x - 54);
      const ty = s.turtleY ?? Math.min(ARCADE_H - 40, s.y - 24);
      if (s.turtleBeam) {
        drawCompanionAssistBeam(ctx, tx, ty, s.turtleBeam.x, s.turtleBeam.y, '#86efac', s.turtleBeam.life / 0.42);
      }
      drawSeaTurtleCompanionSprite(ctx, tx, ty, s.time, (s.turtlePulseCooldown ?? 0) < 0.85);
      drawCompanionTag(ctx, tx, ty - 20, 'Tortue', '#86efac');
    }

    drawMotionTrail(ctx, s.trail ?? [], '#67e8f9', 6);
    drawParticles(ctx, s.particles ?? []);

    // Mother Whale
    drawWhaleSprite(ctx, s.x, s.y, s.invuln, s.time);
    drawFloatingPopups(ctx, s.popups);
  },
};

/* ============================================================================
 * 15. POUSSIN — Labyrinthe Basse-Cour (Puzzle grille, piment, plume & récolte)
 * ============================================================================ */
export type PoussinBonusKind = 'chili' | 'feather' | 'corn';

const POUSSIN_BONUS_VIS: Record<PoussinBonusKind, { color: string; symbol: string; tag: string }> = {
  chili: { color: '#f97316', symbol: '⚡', tag: 'Piment' },
  feather: { color: '#38bdf8', symbol: '🛡', tag: 'Plume' },
  corn: { color: '#facc15', symbol: '★', tag: 'Épi Or' },
};

export interface PoussinState {
  cols: number;
  rows: number;
  px: number;
  py: number;
  henX: number;
  henY: number;
  walls: Set<string>;
  bales: Array<{ x: number; y: number }>;
  seeds: Array<{ x: number; y: number; taken: boolean }>;
  bonuses: Array<{ x: number; y: number; taken: boolean; kind: PoussinBonusKind }>;
  fox: { x: number; y: number; dx: number; dy: number; stepTimer: number; stunTimer: number };
  bossFox: { x: number; y: number; dx: number; dy: number; hp: number; maxHp: number; stepTimer: number; stunTimer: number } | null;
  featherShield: number;
  chiliTimer: number;
  popups: FloatingPopup[];
  moves: number;
  repeatTimer: number;
  visX: number;
  visY: number;
  queuedDir: 'left' | 'right' | 'up' | 'down' | null;
  queueTimer: number;
  time: number;
  mudTiles?: Array<{ x: number; y: number }>;
  brambleTiles?: Array<{ x: number; y: number }>;
  weasel?: { x: number; y: number; dx: number; dy: number; stepTimer: number; stunTimer: number } | null;
  roosterCooldown?: number;
  roosterX?: number;
  roosterY?: number;
  roosterSaveCooldown?: number;
  roosterBeam?: { x: number; y: number; life: number } | null;
  particles?: AnimParticle[];
}

function key(x: number, y: number): string {
  return `${x},${y}`;
}

function buildChickMaze(
  level: number,
): Omit<
  PoussinState,
  'moves' | 'repeatTimer' | 'visX' | 'visY' | 'queuedDir' | 'queueTimer' | 'time' | 'featherShield' | 'chiliTimer' | 'popups'
> {
  const cols = 11;
  const rows = 9;
  const walls = new Set<string>();
  for (let x = 0; x < cols; x++) {
    walls.add(key(x, 0));
    walls.add(key(x, rows - 1));
  }
  for (let y = 0; y < rows; y++) {
    walls.add(key(0, y));
    walls.add(key(cols - 1, y));
  }
  const layoutIdx = ((Math.max(1, level) - 1) % 4) + 1;
  const innerWalls =
    layoutIdx === 1
      ? [
          [3, 2], [3, 3], [3, 4], [6, 4], [6, 5], [6, 6], [8, 2], [8, 3],
        ]
      : layoutIdx === 2
        ? [
            [2, 3], [3, 3], [4, 3], [5, 5], [6, 5], [7, 5], [7, 2], [3, 6],
          ]
        : layoutIdx === 3
          ? [
              [2, 2], [2, 3], [4, 5], [4, 6], [6, 2], [6, 3], [8, 5], [8, 6],
            ]
          : [
              [2, 4], [3, 4], [5, 2], [5, 3], [7, 4], [7, 5], [8, 4], [4, 6],
            ];
  for (const [wx, wy] of innerWalls) walls.add(key(wx, wy));

  const bales =
    layoutIdx === 3
      ? [
          { x: 3, y: 3 },
          { x: 5, y: 5 },
          { x: 7, y: 2 },
        ]
      : layoutIdx === 4
        ? [
            { x: 4, y: 2 },
            { x: 6, y: 4 },
            { x: 2, y: 6 },
          ]
        : [
            { x: 4, y: 2 },
            { x: 5, y: 4 },
            { x: 7, y: 6 },
          ];

  const seeds =
    layoutIdx === 3
      ? [
          { x: 1, y: 2, taken: false },
          { x: 5, y: 2, taken: false },
          { x: 3, y: 6, taken: false },
          { x: 7, y: 5, taken: false },
        ]
      : layoutIdx === 4
        ? [
            { x: 2, y: 2, taken: false },
            { x: 6, y: 2, taken: false },
            { x: 3, y: 6, taken: false },
            { x: 8, y: 2, taken: false },
          ]
        : [
            { x: 2, y: 2, taken: false },
            { x: 5, y: 2, taken: false },
            { x: 4, y: 6, taken: false },
            { x: 8, y: 5, taken: false },
          ];

  const bonuses: PoussinState['bonuses'] =
    layoutIdx === 1
      ? [
          { x: 1, y: 4, taken: false, kind: 'chili' },
          { x: 7, y: 2, taken: false, kind: 'feather' },
          { x: 9, y: 6, taken: false, kind: 'corn' },
        ]
      : layoutIdx === 2
        ? [
            { x: 1, y: 2, taken: false, kind: 'feather' },
            { x: 6, y: 2, taken: false, kind: 'chili' },
            { x: 8, y: 6, taken: false, kind: 'corn' },
          ]
        : layoutIdx === 3
          ? [
              { x: 1, y: 5, taken: false, kind: 'chili' },
              { x: 7, y: 1, taken: false, kind: 'feather' },
              { x: 9, y: 4, taken: false, kind: 'corn' },
            ]
          : [
              { x: 1, y: 3, taken: false, kind: 'chili' },
              { x: 7, y: 2, taken: false, kind: 'feather' },
              { x: 9, y: 5, taken: false, kind: 'corn' },
            ];

  const mudTiles =
    level >= 2
      ? layoutIdx === 3
        ? [
            { x: 2, y: 4 },
            { x: 6, y: 5 },
          ]
        : layoutIdx === 4
          ? [
              { x: 4, y: 3 },
              { x: 6, y: 5 },
            ]
          : [
              { x: 4, y: 4 },
              { x: 8, y: 3 },
            ]
      : [];

  const brambleTiles =
    level >= 4
      ? [
          { x: 3, y: 2 },
          { x: 8, y: 6 },
        ]
      : [];

  return {
    cols,
    rows,
    px: 1,
    py: 7,
    henX: 9,
    henY: 1,
    walls,
    bales,
    seeds,
    bonuses,
    fox:
      layoutIdx === 3
        ? { x: 5, y: 1, dx: 1, dy: 0, stepTimer: 0.78, stunTimer: 0 }
        : layoutIdx === 4
          ? { x: 5, y: 4, dx: 1, dy: 0, stepTimer: 0.76, stunTimer: 0 }
          : { x: 5, y: 3, dx: 1, dy: 0, stepTimer: 0.82, stunTimer: 0 },
    bossFox:
      level % 2 === 0
        ? layoutIdx === 4
          ? { x: 6, y: 6, dx: -1, dy: 0, hp: 2, maxHp: 2, stepTimer: 0.76, stunTimer: 0 }
          : { x: 5, y: 4, dx: -1, dy: 0, hp: 2, maxHp: 2, stepTimer: 0.78, stunTimer: 0 }
        : null,
    mudTiles,
    brambleTiles,
    weasel:
      level >= 3
        ? layoutIdx === 3
          ? { x: 3, y: 4, dx: 1, dy: 0, stepTimer: 0.62, stunTimer: 0 }
          : { x: 3, y: 1, dx: 1, dy: 0, stepTimer: 0.6, stunTimer: 0 }
        : null,
    roosterCooldown: 6.0,
    roosterX: 9,
    roosterY: 7,
    roosterSaveCooldown: 0,
    roosterBeam: null,
  };
}

export const poussinEngine: ArcadeGameEngine<PoussinState> = {
  id: 'poussin',
  controlScheme: 'dpad-only',
  backdropColors: ['#713f12', '#3f2305'],
  instructions:
    'Avance case par case. Pousse les bottes de paille pour bloquer le renard.',
  createInitial: () => ({
    state: {
      ...buildChickMaze(1),
      featherShield: 0,
      chiliTimer: 0,
      popups: [],
      moves: 0,
      repeatTimer: 0,
      visX: 1,
      visY: 7,
      queuedDir: null,
      queueTimer: 0,
      time: 0,
      particles: [],
    },
    score: 0,
    lives: 5,
    maxLives: 5,
    level: 1,
    status: 'playing',
    statusText: '',
    banner: 'Picorez les graines, attrapez les bonus et rejoignez Maman Poule !',
    metrics: [
      { label: 'Graines', value: '0/4' },
      { label: 'Coups', value: '0' },
    ],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    s.time += dt;
    s.repeatTimer = Math.max(0, s.repeatTimer - dt);
    s.queueTimer = Math.max(0, s.queueTimer - dt);
    if (s.queueTimer <= 0) s.queuedDir = null;
    s.chiliTimer = Math.max(0, s.chiliTimer - dt);
    s.fox.stunTimer = Math.max(0, s.fox.stunTimer - dt);
    s.mudTiles ??= [];
    s.brambleTiles ??= [];
    if (s.weasel) s.weasel.stunTimer = Math.max(0, s.weasel.stunTimer - dt);
    s.roosterCooldown = Math.max(0, (s.roosterCooldown ?? 6.0) - dt);
    s.roosterX = s.roosterX ?? 9;
    s.roosterY = s.roosterY ?? 7;
    s.roosterSaveCooldown = Math.max(0, (s.roosterSaveCooldown ?? 0) - dt);
    if (s.roosterBeam) {
      s.roosterBeam.life -= dt;
      if (s.roosterBeam.life <= 0) s.roosterBeam = null;
    }
    s.particles ??= [];
    stepFloatingPopups(s.popups, dt);
    stepParticles(s.particles, dt);

    const tile = 54;
    const ox = (ARCADE_W - s.cols * tile) / 2;
    const oy = (ARCADE_H - s.rows * tile) / 2 + 12;

    let mx = 0;
    let my = 0;
    let reqDir: PoussinState['queuedDir'] = null;
    const holdRepeat = s.chiliTimer > 0 ? 0.1 : 0.16;
    if (input.justLeft || input.swipeDir === 'left') {
      mx = -1;
      reqDir = 'left';
      s.repeatTimer = 0.22;
    } else if (input.justRight || input.swipeDir === 'right') {
      mx = 1;
      reqDir = 'right';
      s.repeatTimer = 0.22;
    } else if (input.justUp || input.swipeDir === 'up') {
      my = -1;
      reqDir = 'up';
      s.repeatTimer = 0.22;
    } else if (input.justDown || input.swipeDir === 'down') {
      my = 1;
      reqDir = 'down';
      s.repeatTimer = 0.22;
    } else if (s.repeatTimer <= 0 && (input.left || input.right || input.up || input.down)) {
      if (input.left) mx = -1;
      else if (input.right) mx = 1;
      else if (input.up) my = -1;
      else if (input.down) my = 1;
      s.repeatTimer = holdRepeat;
    } else if (input.justTap && input.tapX !== null && input.tapY !== null) {
      const cx = ox + s.px * tile + tile / 2;
      const cy = oy + s.py * tile + tile / 2;
      const dx = input.tapX - cx;
      const dy = input.tapY - cy;
      if (Math.hypot(dx, dy) > 20) {
        if (Math.abs(dx) > Math.abs(dy)) mx = dx > 0 ? 1 : -1;
        else my = dy > 0 ? 1 : -1;
      }
    }

    // Consume buffered corner-turn input once the corridor opens
    if (mx === 0 && my === 0 && s.queuedDir && s.queueTimer > 0 && s.repeatTimer <= 0.14) {
      const qmx = s.queuedDir === 'left' ? -1 : s.queuedDir === 'right' ? 1 : 0;
      const qmy = s.queuedDir === 'up' ? -1 : s.queuedDir === 'down' ? 1 : 0;
      if (!s.walls.has(key(s.px + qmx, s.py + qmy))) {
        mx = qmx;
        my = qmy;
        s.queuedDir = null;
        s.queueTimer = 0;
        s.repeatTimer = holdRepeat;
      }
    }

    if (mx !== 0 || my !== 0) {
      const nx = s.px + mx;
      const ny = s.py + my;
      if (!s.walls.has(key(nx, ny))) {
        s.queuedDir = null;
        s.queueTimer = 0;
        const bale = s.bales.find((b) => b.x === nx && b.y === ny);
        if (bale) {
          const bx = nx + mx;
          const by = ny + my;
          if (s.bossFox && s.bossFox.hp > 0 && bx === s.bossFox.x && by === s.bossFox.y) {
            s.bossFox.hp -= 1;
            s.bossFox.stunTimer = 3.0;
            const bpx = ox + s.bossFox.x * tile + tile / 2;
            const bpy = oy + s.bossFox.y * tile;
            if (s.bossFox.hp <= 0) {
              rt.score += 450;
              fx.win();
              s.popups.push({ x: bpx, y: bpy, text: 'RENARD KO +450!', color: '#fde047', life: 1.3 });
              rt.banner = 'Chef Renard Blindé vaincu par la paille (+450 pts) !';
              s.bossFox = null;
            } else {
              rt.score += 180;
              if (fx.bossHit) fx.bossHit();
              else fx.good();
              s.popups.push({ x: bpx, y: bpy, text: `Botte! (${s.bossFox.hp} PV)`, color: '#fb923c', life: 1.0 });
              rt.banner = 'Bien joué ! Encore 1 botte de paille sur le Chef Renard !';
            }
          } else {
            const blocked =
              s.walls.has(key(bx, by)) ||
              s.bales.some((other) => other.x === bx && other.y === by) ||
              (bx === s.fox.x && by === s.fox.y);
            if (!blocked) {
              bale.x = bx;
              bale.y = by;
              s.px = nx;
              s.py = ny;
              s.moves += 1;
              fx.good();
            }
          }
        } else {
          const hitBramble = s.brambleTiles.some((br) => br.x === nx && br.y === ny);
          if (hitBramble) {
            if (s.featherShield > 0) {
              s.featherShield -= 1;
              s.brambleTiles = s.brambleTiles.filter((br) => !(br.x === nx && br.y === ny));
              s.px = nx;
              s.py = ny;
              if (fx.shield) fx.shield();
              else fx.warn();
              rt.banner = 'Plume Bouclier a dégagé les ronces !';
            } else {
              rt.lives -= 1;
              fx.hit();
              rt.banner = 'Ronces épineuses ! Contournez les buissons rouges !';
              if (rt.lives <= 0) {
                rt.status = 'gameover';
                rt.statusText = 'Les ronces gardent la basse-cour !';
                return;
              }
            }
          } else {
            s.px = nx;
            s.py = ny;
            s.moves += 1;
            if (s.mudTiles.some((md) => md.x === nx && md.y === ny) && s.chiliTimer <= 0) {
              s.repeatTimer += 0.12;
            }
            fx.step();
          }
        }
      } else if (reqDir) {
        s.queuedDir = reqDir;
        s.queueTimer = 0.2;
      }
    }

    for (const sd of s.seeds) {
      if (!sd.taken && sd.x === s.px && sd.y === s.py) {
        sd.taken = true;
        rt.score += 100;
        fx.bonus();
        s.popups.push({ x: ox + sd.x * tile + tile / 2, y: oy + sd.y * tile, text: '+100!', color: '#fde047', life: 0.9 });
      }
    }

    // Collect farm puzzle bonuses
    for (const bn of s.bonuses) {
      if (!bn.taken && bn.x === s.px && bn.y === s.py) {
        bn.taken = true;
        const bx = ox + bn.x * tile + tile / 2;
        const by = oy + bn.y * tile;
        fx.bonus();
        if (bn.kind === 'chili') {
          s.chiliTimer = 6;
          s.fox.stunTimer = 6;
          if (s.weasel) s.weasel.stunTimer = 6;
          rt.score += 120;
          rt.banner = 'Graine Piment ! Prédateurs figés 6s & super vitesse !';
          s.popups.push({ x: bx, y: by, text: 'Piment 6s!', color: '#fb923c', life: 1.1 });
        } else if (bn.kind === 'feather') {
          s.featherShield = Math.min(2, s.featherShield + 1);
          rt.score += 100;
          rt.banner = 'Plume Bouclier ramassée : protège du renard !';
          s.popups.push({ x: bx, y: by, text: 'Plume!', color: '#38bdf8', life: 1.1 });
        } else {
          rt.score += 250;
          rt.banner = 'Épi Doré récolté (+250 pts) !';
          s.popups.push({ x: bx, y: by, text: '+250!', color: '#fde047', life: 1.1 });
        }
      }
    }

    // Patrol fox (paused while stunned by Chili or Feather)
    if (s.fox.stunTimer <= 0) {
      s.fox.stepTimer -= dt;
      if (s.fox.stepTimer <= 0) {
        s.fox.stepTimer = Math.max(0.56, 0.84 - rt.level * 0.04);
        const fxNext = s.fox.x + s.fox.dx;
        const fyNext = s.fox.y + s.fox.dy;
        const foxBlocked =
          s.walls.has(key(fxNext, fyNext)) ||
          s.bales.some((b) => b.x === fxNext && b.y === fyNext);
        if (foxBlocked) {
          s.fox.dx *= -1;
          s.fox.dy *= -1;
        } else {
          s.fox.x = fxNext;
          s.fox.y = fyNext;
        }
      }
    }

    if (s.fox.x === s.px && s.fox.y === s.py && s.fox.stunTimer <= 0) {
      if (s.featherShield > 0) {
        s.featherShield -= 1;
        s.fox.stunTimer = 3.5;
        if (fx.shield) fx.shield();
        else fx.warn();
        rt.banner = 'Plume Bouclier ! Le renard est étourdi 3,5s !';
        s.popups.push({ x: ox + s.px * tile + tile / 2, y: oy + s.py * tile, text: 'Plume!', color: '#38bdf8', life: 1.1 });
      } else if (rt.level >= 2 && s.roosterSaveCooldown <= 0) {
        s.roosterSaveCooldown = 14.0;
        s.fox.stunTimer = 3.2;
        const cx = ox + s.px * tile + tile / 2;
        const cy = oy + s.py * tile + tile / 2;
        s.roosterBeam = { x: cx, y: cy, life: 0.45 };
        spawnParticles(s.particles, cx, cy, 8, { color: '#fde047', kind: 'feather', speed: 105 });
        fx.bonus();
        rt.banner = 'Coq Protecteur s’interpose et étourdit le renard !';
        s.popups.push({ x: cx, y: cy - 16, text: 'Coq Sauveur!', color: '#fde047', life: 1.2 });
      } else {
        rt.lives -= 1;
        s.px = 1;
        s.py = 7;
        s.visX = 1;
        s.visY = 7;
        fx.hit();
        rt.banner = 'Le renard vous a surpris ! Retour au départ.';
        if (rt.lives <= 0) {
          rt.status = 'gameover';
          rt.statusText = 'Le renard garde la basse-cour !';
          return;
        }
      }
    }

    // Armored Fox Boss (even mazes)
    if (s.bossFox && s.bossFox.hp > 0) {
      const bf = s.bossFox;
      bf.stunTimer = Math.max(0, bf.stunTimer - dt);
      if (bf.stunTimer <= 0) {
        bf.stepTimer -= dt;
        if (bf.stepTimer <= 0) {
          bf.stepTimer = Math.max(0.56, 0.82 - rt.level * 0.03);
          const nx = bf.x + bf.dx;
          const ny = bf.y + bf.dy;
          const bBlocked =
            s.walls.has(key(nx, ny)) || s.bales.some((b) => b.x === nx && b.y === ny);
          if (bBlocked) {
            bf.dx *= -1;
            bf.dy *= -1;
          } else {
            bf.x = nx;
            bf.y = ny;
          }
        }
      }
      if (bf.x === s.px && bf.y === s.py) {
        if (s.chiliTimer > 0) {
          bf.hp -= 1;
          bf.stunTimer = 3.0;
          if (bf.hp <= 0) {
            rt.score += 450;
            fx.win();
            s.popups.push({ x: ox + bf.x * tile + tile / 2, y: oy + bf.y * tile, text: 'RENARD KO +450!', color: '#fde047', life: 1.3 });
            rt.banner = 'Chef Renard Blindé vaincu grâce au Piment (+450 pts) !';
            s.bossFox = null;
          } else {
            rt.score += 180;
            if (fx.bossHit) fx.bossHit();
            else fx.good();
            s.popups.push({ x: ox + bf.x * tile + tile / 2, y: oy + bf.y * tile, text: `Piment! (${bf.hp} PV)`, color: '#fb923c', life: 1.0 });
          }
        } else if (bf.stunTimer <= 0) {
          if (s.featherShield > 0) {
            s.featherShield -= 1;
            bf.stunTimer = 3.2;
            if (fx.shield) fx.shield();
            else fx.warn();
            rt.banner = 'Plume Bouclier repousse le Chef Renard !';
          } else {
            rt.lives -= 1;
            s.px = 1;
            s.py = 7;
            s.visX = 1;
            s.visY = 7;
            fx.hit();
            rt.banner = 'Chef Renard Blindé vous a bloqué ! Poussez-lui une botte ou prenez le Piment !';
            if (rt.lives <= 0) {
              rt.status = 'gameover';
              rt.statusText = 'Le Chef Renard Blindé protège la basse-cour !';
              return;
            }
          }
        }
      }
    }

    // Level 2+: Protector Rooster patrols edge, crows every 6.0s to stun predators & saves chick on cooldown
    if (rt.level >= 2) {
      const targetRX = 8.4 + Math.cos(s.time * 1.4) * 0.6;
      const targetRY = 6.5 + Math.sin(s.time * 1.1) * 0.5;
      s.roosterX += (targetRX - s.roosterX) * Math.min(1, dt * 6);
      s.roosterY += (targetRY - s.roosterY) * Math.min(1, dt * 6);

      if (s.roosterCooldown <= 0) {
        s.roosterCooldown = 6.0;
        s.fox.stunTimer = Math.max(s.fox.stunTimer, 2.5);
        if (s.weasel) s.weasel.stunTimer = Math.max(s.weasel.stunTimer, 2.5);
        if (s.bossFox) s.bossFox.stunTimer = Math.max(s.bossFox.stunTimer, 2.0);
        const rx = ox + s.roosterX * tile + tile / 2;
        const ry = oy + s.roosterY * tile + tile / 2;
        const fxPx = ox + s.fox.x * tile + tile / 2;
        const fxPy = oy + s.fox.y * tile + tile / 2;
        s.roosterBeam = { x: fxPx, y: fxPy, life: 0.45 };
        spawnParticles(s.particles, rx, ry - 8, 7, { color: '#fde047', kind: 'note', speed: 85 });
        fx.good();
        s.popups.push({
          x: rx,
          y: ry - 14,
          text: 'Cocorico!',
          color: '#fde047',
          life: 1.2,
        });
        rt.banner = 'Coq Protecteur : Cocorico ! Prédateurs étourdis !';
      }
    }

    // Level 3+: Agile Weasel patrol
    if (s.weasel) {
      const ws = s.weasel;
      if (ws.stunTimer <= 0) {
        ws.stepTimer -= dt;
        if (ws.stepTimer <= 0) {
          ws.stepTimer = Math.max(0.46, 0.66 - rt.level * 0.03);
          const wxNext = ws.x + ws.dx;
          const wyNext = ws.y + ws.dy;
          const wBlocked =
            s.walls.has(key(wxNext, wyNext)) || s.bales.some((b) => b.x === wxNext && b.y === wyNext);
          if (wBlocked) {
            ws.dx *= -1;
            ws.dy *= -1;
          } else {
            ws.x = wxNext;
            ws.y = wyNext;
          }
        }
      }
      if (ws.x === s.px && ws.y === s.py && ws.stunTimer <= 0) {
        if (s.featherShield > 0) {
          s.featherShield -= 1;
          ws.stunTimer = 3.5;
          if (fx.shield) fx.shield();
          else fx.warn();
          rt.banner = 'Plume Bouclier étourdit la belette agile !';
        } else if (rt.level >= 2 && s.roosterSaveCooldown <= 0) {
          s.roosterSaveCooldown = 14.0;
          ws.stunTimer = 3.2;
          const cx = ox + s.px * tile + tile / 2;
          const cy = oy + s.py * tile + tile / 2;
          s.roosterBeam = { x: cx, y: cy, life: 0.45 };
          spawnParticles(s.particles, cx, cy, 8, { color: '#fde047', kind: 'feather', speed: 105 });
          fx.bonus();
          rt.banner = 'Coq Protecteur repousse la belette agile !';
        } else {
          rt.lives -= 1;
          s.px = 1;
          s.py = 7;
          s.visX = 1;
          s.visY = 7;
          fx.hit();
          rt.banner = 'La belette agile vous a coupé la route !';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'La belette & le renard gardent la basse-cour !';
            return;
          }
        }
      }
    }

    if (s.px === s.henX && s.py === s.henY) {
      const allSeeds = s.seeds.every((sd) => sd.taken);
      rt.level += 1;
      rt.score += allSeeds ? 550 : 300;
      if (allSeeds && rt.lives < rt.maxLives) rt.lives += 1;
      const next = buildChickMaze(rt.level);
      s.px = next.px;
      s.py = next.py;
      s.visX = next.px;
      s.visY = next.py;
      s.queuedDir = null;
      s.queueTimer = 0;
      s.henX = next.henX;
      s.henY = next.henY;
      s.walls = next.walls;
      s.bales = next.bales;
      s.seeds = next.seeds;
      s.bonuses = next.bonuses;
      s.fox = next.fox;
      s.bossFox = next.bossFox;
      s.mudTiles = next.mudTiles;
      s.brambleTiles = next.brambleTiles;
      s.weasel = next.weasel;
      s.roosterCooldown = next.roosterCooldown;
      s.roosterX = next.roosterX;
      s.roosterY = next.roosterY;
      s.roosterSaveCooldown = 0;
      s.roosterBeam = null;
      fx.win();
      rt.banner = s.bossFox
        ? `Basse-cour ${rt.level} · BOSS Chef Renard Blindé & nouveaux obstacles !`
        : rt.level === 3
          ? `Basse-cour 3 (+${allSeeds ? 550 : 300}) · Belette Agile patrouille !`
          : allSeeds
            ? `Récolte Parfaite (+550) ! Basse-cour ${rt.level}`
            : `Maman Poule retrouvée (+300) ! Basse-cour ${rt.level}`;
    }

    // Smooth visual tile glide for Chick while keeping grid logic deterministic
    const glide = Math.min(1, dt * 20);
    s.visX += (s.px - s.visX) * glide;
    s.visY += (s.py - s.visY) * glide;

    const eaten = s.seeds.filter((sd) => sd.taken).length;
    const passives: string[] = [];
    if (s.chiliTimer > 0) passives.push(`Piment ${Math.ceil(s.chiliTimer)}s`);
    if (s.featherShield > 0) passives.push(`Plume×${s.featherShield}`);

    rt.metrics = [
      { label: 'Graines', value: `${eaten}/${s.seeds.length}`, tone: 'good' },
      { label: 'Coups', value: `${s.moves}` },
      ...(passives.length > 0 ? [{ label: 'Bonus', value: passives.join(' · '), tone: 'good' as const }] : []),
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);

    const tile = 54;
    const ox = (ARCADE_W - s.cols * tile) / 2;
    const oy = (ARCADE_H - s.rows * tile) / 2 + 12;

    for (let y = 0; y < s.rows; y++) {
      for (let x = 0; x < s.cols; x++) {
        const tx = ox + x * tile;
        const ty = oy + y * tile;
        if (s.walls.has(key(x, y))) {
          ctx.fillStyle = '#78350f';
          ctx.fillRect(tx + 2, ty + 2, tile - 4, tile - 4);
          ctx.fillStyle = '#92400e';
          ctx.fillRect(tx + 4, ty + 10, tile - 8, 8);
          ctx.fillRect(tx + 4, ty + tile - 18, tile - 8, 8);
        } else {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#fef3c7' : '#fde68a';
          ctx.fillRect(tx + 1, ty + 1, tile - 2, tile - 2);
        }
      }
    }

    // Mud puddles & thorny brambles
    for (const md of s.mudTiles ?? []) {
      drawMudPuddleSprite(ctx, ox + md.x * tile + tile / 2, oy + md.y * tile + tile / 2, 20, 13);
    }
    for (const br of s.brambleTiles ?? []) {
      drawThornyBrambleSprite(ctx, ox + br.x * tile + tile / 2, oy + br.y * tile + tile / 2, 18);
    }

    // Seeds
    for (const sd of s.seeds) {
      if (sd.taken) continue;
      drawSeedSprite(ctx, ox + sd.x * tile + tile / 2, oy + sd.y * tile + tile / 2, s.time);
    }

    // Farm bonus orbs
    for (const bn of s.bonuses) {
      if (bn.taken) continue;
      const vis = POUSSIN_BONUS_VIS[bn.kind];
      drawPowerOrb(
        ctx,
        ox + bn.x * tile + tile / 2,
        oy + bn.y * tile + tile / 2,
        s.time,
        vis.color,
        vis.symbol,
        vis.tag,
      );
    }

    // Pushable Straw Bales
    for (const b of s.bales) {
      drawStrawBaleSprite(ctx, ox + b.x * tile + 6, oy + b.y * tile + 6, tile - 12);
    }

    // Maman Poule Goal
    const hx = ox + s.henX * tile + tile / 2;
    const hy = oy + s.henY * tile + tile / 2;
    drawHenSprite(ctx, hx, hy, s.time);

    // Level 2+: Protector Rooster Companion patrolling near farm yard
    if (rt.level >= 2) {
      const rx = ox + (s.roosterX ?? 9) * tile + tile / 2;
      const ry = oy + (s.roosterY ?? 7) * tile + tile / 2;
      if (s.roosterBeam) {
        drawCompanionAssistBeam(ctx, rx, ry, s.roosterBeam.x, s.roosterBeam.y, '#fde047', s.roosterBeam.life / 0.45);
      }
      drawRoosterCompanionSprite(ctx, rx, ry, s.time, (s.roosterCooldown ?? 0) > 5.0);
      drawCompanionTag(ctx, rx, ry - 20, 'Coq', '#fde047');
    }

    // Fox Patrol (faded when frozen)
    const fxX = ox + s.fox.x * tile + tile / 2;
    const fxY = oy + s.fox.y * tile + tile / 2;
    ctx.save();
    if (s.fox.stunTimer > 0) ctx.globalAlpha = 0.45;
    drawFoxSprite(ctx, fxX, fxY, s.fox.dx, s.time);
    ctx.restore();

    // Level 3+: Agile Weasel Patrol
    if (s.weasel) {
      const wx = ox + s.weasel.x * tile + tile / 2;
      const wy = oy + s.weasel.y * tile + tile / 2;
      ctx.save();
      if (s.weasel.stunTimer > 0) ctx.globalAlpha = 0.45;
      drawWeaselMonsterSprite(ctx, wx, wy, s.weasel.dx, s.time);
      ctx.restore();
    }

    // Armored Fox Boss
    if (s.bossFox && s.bossFox.hp > 0) {
      const bfX = ox + s.bossFox.x * tile + tile / 2;
      const bfY = oy + s.bossFox.y * tile + tile / 2;
      drawArmoredFoxBoss(ctx, bfX, bfY, s.bossFox.dx, s.bossFox.stunTimer, s.time);
      drawBossHealthBar(ctx, 'Chef Renard Blindé', s.bossFox.hp, s.bossFox.maxHp, '#f97316');
    }

    drawParticles(ctx, s.particles ?? []);

    // Chick Player (interpolated tile coordinates for silky visual step)
    const px = ox + s.visX * tile + tile / 2;
    const py = oy + s.visY * tile + tile / 2;
    if (s.chiliTimer > 0) drawShieldAura(ctx, px, py, 24, 1, '249, 115, 22');
    drawShieldAura(ctx, px, py, 21, s.featherShield, '56, 189, 248');
    drawChickSprite(ctx, px, py, s.time);
    drawFloatingPopups(ctx, s.popups);
  },
};
