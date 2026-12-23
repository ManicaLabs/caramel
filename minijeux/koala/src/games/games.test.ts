import test from 'node:test';
import assert from 'node:assert/strict';
import { ANIMAL_GAMES, isValidAnimalId } from './registry';
import { ARCADE_ENGINES, type NonKoalaAnimalId } from './engineMap';
import { PERROQUET_SONGS, PONEY_SONGS } from './engines/cozyRhythmGames';
import type { ArcadeInput, AudioFxBridge } from './types';
import { stickKeys, type StickKey } from './stick';
import { readable, stepFloatingPopups, type FloatingPopup } from './bonusVisuals';
import { backdrop, strip } from './decor/pinceaux';
import { nb } from './caramel';
import { computeView, UNDER_CONTROLS } from './view';
import { bonusPills, DRAGON_BOSSES, GAME_LEVELS, levelDone, startLevel, victoryStars } from './levels';

function emptyInput(): ArcadeInput {
  return {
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
    pointerX: null,
    pointerY: null,
    pointerDown: false,
    justTap: false,
    tapX: null,
    tapY: null,
    swipeDir: null,
  };
}

function stubFx(): AudioFxBridge {
  return {
    jump: () => {},
    good: () => {},
    bonus: () => {},
    hit: () => {},
    warn: () => {},
    win: () => {},
    note: () => {},
    sonar: () => {},
    roar: () => {},
    splash: () => {},
    play: () => {},
    fire: () => {},
    magic: () => {},
    step: () => {},
  };
}

const fx = stubFx();

test('ANIMAL_GAMES registers unique animals and diverse genres', () => {
  assert.ok(ANIMAL_GAMES.length >= 16);

  const ids = new Set(ANIMAL_GAMES.map((g) => g.id));
  const titles = new Set(ANIMAL_GAMES.map((g) => g.title));
  const genres = new Set(ANIMAL_GAMES.map((g) => g.genre));

  assert.equal(ids.size, ANIMAL_GAMES.length, 'All animal IDs must be unique');
  assert.equal(titles.size, ANIMAL_GAMES.length, 'All game titles must be unique');
  assert.equal(genres.size, ANIMAL_GAMES.length, 'All game genres must be unique');

  assert.equal(isValidAnimalId('koala'), true);
  assert.equal(isValidAnimalId('baleine'), true);
  assert.equal(isValidAnimalId('unknown'), false);
  assert.equal(isValidAnimalId(null), false);

  for (const meta of ANIMAL_GAMES) {
    if (meta.id !== 'koala') {
      const engine = ARCADE_ENGINES[meta.id as NonKoalaAnimalId];
      assert.ok(engine, `Missing engine for ${meta.id}`);
      assert.equal(engine.id, meta.id);
    }
  }
});

test('all 15 arcade engines initialize cleanly and survive 2.5s without input', () => {
  const fx = stubFx();
  const neutral = emptyInput();

  for (const [id, engine] of Object.entries(ARCADE_ENGINES)) {
    const rt = engine.createInitial();
    assert.equal(rt.status, 'playing', `${id} should start in playing state`);
    assert.ok(Number.isFinite(rt.score), `${id} initial score must be finite`);

    for (let i = 0; i < 150; i++) {
      engine.step(rt, neutral, 1 / 60, fx);
    }

    assert.equal(
      rt.status,
      'playing',
      `${id} must survive the first 2.5 seconds without player input`,
    );
    assert.ok(
      Number.isFinite(rt.score),
      `${id} score must stay finite after stepping`,
    );
    for (const m of rt.metrics) assert.doesNotMatch(`${m.label} ${m.value}`, /[a-zé]\+\d| · /, `${id} : des mots entiers`);
  }
});

test('distinct core mechanics & mobile touch gestures work across genres', () => {
  let splashCount = 0;
  let fireCount = 0;
  let magicCount = 0;
  const fx: AudioFxBridge = {
    ...stubFx(),
    splash: () => {
      splashCount += 1;
    },
    fire: () => {
      fireCount += 1;
    },
    magic: () => {
      magicCount += 1;
    },
  };

  // 1. Chien: sniff radar reveals buried bones + touch-drag steering moves toward finger
  const chienRt = ARCADE_ENGINES.chien.createInitial();
  const startChienX = chienRt.state.x;
  ARCADE_ENGINES.chien.step(
    chienRt,
    {
      ...emptyInput(),
      justAction: true,
      pointerDown: true,
      pointerX: startChienX + 120,
      pointerY: chienRt.state.y,
    },
    0.05,
    fx,
  );
  assert.ok(chienRt.state.sniffPulseAlpha > 0, 'Chien should emit sniff pulse');
  assert.ok(
    chienRt.state.x > startChienX,
    'Chien touch-drag should steer toward finger',
  );
  assert.ok(
    chienRt.state.bones.some((b: { revealedTimer: number }) => b.revealedTimer > 0),
    'Chien sniff radar should reveal at least one buried bone',
  );

  // 2. Baleine: sonar reveals deep-sea calves & mines
  const baleineRt = ARCADE_ENGINES.baleine.createInitial();
  ARCADE_ENGINES.baleine.step(
    baleineRt,
    { ...emptyInput(), justAction: true },
    0.016,
    fx,
  );
  assert.ok(baleineRt.state.sonarAlpha > 0, 'Baleine should emit sonar ring');
  assert.ok(
    baleineRt.state.calves.every((c: { revealed: number }) => c.revealed > 0),
    'Baleine sonar should reveal lost calves',
  );

  // 3. Poussin: canvas swipe right moves one tile
  const poussinRt = ARCADE_ENGINES.poussin.createInitial();
  const startX = poussinRt.state.px;
  ARCADE_ENGINES.poussin.step(
    poussinRt,
    { ...emptyInput(), swipeDir: 'right' },
    0.016,
    fx,
  );
  assert.equal(poussinRt.state.px, startX + 1, 'Poussin swipe right moves one tile');

  // 4. Capybara: Zen dip stabilizes tilt angle & triggers splash sound
  const capyRt = ARCADE_ENGINES.capybara.createInitial();
  capyRt.state.tiltAngle = 0.4;
  ARCADE_ENGINES.capybara.step(
    capyRt,
    { ...emptyInput(), justAction: true },
    0.016,
    fx,
  );
  assert.ok(capyRt.state.dipTimer > 0, 'Capybara should enter zen dip');
  assert.ok(splashCount > 0, 'Capybara zen dip should trigger splash sound');
  assert.ok(
    Math.abs(capyRt.state.tiltAngle) < 0.25,
    'Zen dip should stabilize capybara tilt',
  );

  // 5. Perroquet: direct bird tap on canvas works during repeat phase
  const perroRt = ARCADE_ENGINES.perroquet.createInitial();
  for (let i = 0; i < 200; i++) {
    ARCADE_ENGINES.perroquet.step(perroRt, emptyInput(), 0.02, fx);
    if (perroRt.state.phase === 'repeat') break;
  }
  assert.equal(perroRt.state.phase, 'repeat');
  const firstExpected = perroRt.state.sequence[0];
  const birdX = [140, 285, 435, 580][firstExpected];
  const birdY = [340, 240, 240, 340][firstExpected];
  ARCADE_ENGINES.perroquet.step(
    perroRt,
    { ...emptyInput(), justTap: true, tapX: birdX, tapY: birdY },
    0.016,
    fx,
  );
  assert.ok(perroRt.score > 0, 'Tapping matching parrot directly on canvas should score');

  // 6. Dragon: fires fireball + fire fx on tap/action
  const dragonRt = ARCADE_ENGINES.dragon.createInitial();
  ARCADE_ENGINES.dragon.step(
    dragonRt,
    { ...emptyInput(), justAction: true },
    0.016,
    fx,
  );
  assert.ok(
    dragonRt.state.fireballs.length > 0 && fireCount > 0,
    'Dragon should launch fireball & play fire sound',
  );

  // 7. Licorne: weaves rainbow bridge segments + plays magic shimmer on touch hold
  const licorneRt = ARCADE_ENGINES.licorne.createInitial();
  const initialBridges = licorneRt.state.bridges.length;
  ARCADE_ENGINES.licorne.step(
    licorneRt,
    { ...emptyInput(), pointerDown: true, pointerX: 300, pointerY: 300 },
    0.05,
    fx,
  );
  assert.ok(
    licorneRt.state.bridges.length > initialBridges && magicCount > 0,
    'Licorne should weave rainbow bridges on touch hold and trigger magic shimmer',
  );
});

import {
  applyRunToProgression,
  computeExplorerRank,
  computeStarsForScore,
  createEmptyProgression,
} from './progression';

test('reachability fixes: chat jumps, dauphin leaps, licorne & chouette climb, poussin mazes are BFS-solvable', () => {
  const fx = stubFx();

  // Chat: jumping from bottom rooftop (y=540) reaches upper platform height (<= 425)
  const chatRt = ARCADE_ENGINES.chat.createInitial();
  let chatMinY = chatRt.state.y;
  ARCADE_ENGINES.chat.step(chatRt, { ...emptyInput(), justAction: true }, 1 / 60, fx);
  for (let i = 0; i < 45; i++) {
    ARCADE_ENGINES.chat.step(chatRt, emptyInput(), 1 / 60, fx);
    chatMinY = Math.min(chatMinY, chatRt.state.y);
  }
  assert.ok(
    chatMinY <= 425,
    `Chat jump peak (${chatMinY.toFixed(1)}) must reach upper platform (y=425)`,
  );

  // Dauphin: diving then surging up reaches upper hoop zone (y <= 220)
  const dauphinRt = ARCADE_ENGINES.dauphin.createInitial();
  for (let i = 0; i < 65; i++) {
    ARCADE_ENGINES.dauphin.step(dauphinRt, { ...emptyInput(), down: true }, 1 / 60, fx);
  }
  let dolphinMinY = dauphinRt.state.y;
  for (let i = 0; i < 75; i++) {
    ARCADE_ENGINES.dauphin.step(
      dauphinRt,
      { ...emptyInput(), up: true, justUp: i === 0 },
      1 / 60,
      fx,
    );
    dolphinMinY = Math.min(dolphinMinY, dauphinRt.state.y);
  }
  assert.ok(
    dolphinMinY <= 220,
    `Dauphin breach peak (${dolphinMinY.toFixed(1)}) must reach upper hoops (y<=220)`,
  );

  // Licorne: holding Up climbs strictly higher than starting y=340
  const licRt = ARCADE_ENGINES.licorne.createInitial();
  const licStartY = licRt.state.y;
  for (let i = 0; i < 40; i++) {
    ARCADE_ENGINES.licorne.step(licRt, { ...emptyInput(), up: true }, 1 / 60, fx);
  }
  assert.ok(
    licRt.state.y < licStartY - 25,
    `Licorne holding Up should climb cleanly (y=${licRt.state.y.toFixed(1)} < ${licStartY})`,
  );

  // Chouette: holding Up climbs strictly higher than starting y=160
  const owlRt = ARCADE_ENGINES.chouette.createInitial();
  const owlStartY = owlRt.state.y;
  for (let i = 0; i < 30; i++) {
    ARCADE_ENGINES.chouette.step(owlRt, { ...emptyInput(), up: true }, 1 / 60, fx);
  }
  assert.ok(
    owlRt.state.y < owlStartY - 30,
    `Chouette holding Up should climb cleanly (y=${owlRt.state.y.toFixed(1)} < ${owlStartY})`,
  );

  // Poussin: BFS reachability on both Level 1 and Level 2
  const checkMazeReachable = (level: number) => {
    const rt = ARCADE_ENGINES.poussin.createInitial();
    if (level === 2) {
      // Walk to henX, henY directly by setting pos to trigger level 2
      rt.state.px = rt.state.henX;
      rt.state.py = rt.state.henY;
      ARCADE_ENGINES.poussin.step(rt, emptyInput(), 0.016, fx);
      assert.equal(rt.level, 2);
    }
    const s = rt.state;
    const queue: Array<[number, number]> = [[s.px, s.py]];
    const visited = new Set<string>([`${s.px},${s.py}`]);
    while (queue.length > 0) {
      const [cx, cy] = queue.shift()!;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = cx + dx;
        const ny = cy + dy;
        const k = `${nx},${ny}`;
        if (
          nx >= 0 &&
          nx < s.cols &&
          ny >= 0 &&
          ny < s.rows &&
          !s.walls.has(k) &&
          !visited.has(k)
        ) {
          visited.add(k);
          queue.push([nx, ny]);
        }
      }
    }
    for (const seed of s.seeds) {
      assert.equal(
        s.walls.has(`${seed.x},${seed.y}`),
        false,
        `Poussin level ${level} seed (${seed.x},${seed.y}) must not be inside a wall`,
      );
      assert.equal(
        visited.has(`${seed.x},${seed.y}`),
        true,
        `Poussin level ${level} seed (${seed.x},${seed.y}) must be reachable`,
      );
    }
    assert.equal(
      visited.has(`${s.henX},${s.henY}`),
      true,
      `Poussin level ${level} Maman Poule must be reachable`,
    );
  };
  checkMazeReachable(1);
  checkMazeReachable(2);

  // Capybara: tall 20-item stack keeps catch height visible inside canvas
  const capyRt = ARCADE_ENGINES.capybara.createInitial();
  while (capyRt.state.stack.length < 20) {
    capyRt.state.stack.push({ kind: 'yuzu', offsetX: 0 });
  }
  capyRt.state.falling = [{ x: capyRt.state.x, y: 135, vy: 0, kind: 'frog' }];
  ARCADE_ENGINES.capybara.step(capyRt, emptyInput(), 0.016, fx);
  assert.equal(
    capyRt.state.stack.length,
    21,
    'Capybara should catch falling fruit cleanly even on a 20-item stack',
  );
});

test('gamification computes stars, unlocks trophies, and advances explorer rank', () => {
  assert.equal(computeStarsForScore('chat', 100), 0);
  assert.equal(computeStarsForScore('chat', 450), 1);
  assert.equal(computeStarsForScore('chat', 1100), 2);
  assert.equal(computeStarsForScore('chat', 1900), 3);

  let prog = createEmptyProgression();
  const r1 = applyRunToProgression(prog, 'chat', 1900, 4, true, true);
  prog = r1.next;

  assert.equal(r1.runStars, 3);
  assert.ok(r1.newlyUnlocked.some((t) => t.id === 'first_step'));
  assert.ok(r1.newlyUnlocked.some((t) => t.id === 'master_3star'));
  assert.ok(r1.newlyUnlocked.some((t) => t.id === 'level_3'));
  assert.ok(r1.newlyUnlocked.some((t) => t.id === 'score_1500'));
  assert.ok(r1.newlyUnlocked.some((t) => t.id === 'victory_first'));

  const rank = computeExplorerRank(prog);
  assert.ok(rank.rankLevel >= 2, `Explorer rank should advance above 1 (got ${rank.rankLevel})`);
  assert.ok(rank.xp > 500, 'Explorer XP should accumulate from stars, levels, and trophies');
});

import {
  createInitialClimateState,
  createInitialFamilyState,
  depositLeavesToFamily,
  stepFamilyTick,
} from '../game/simulation';

test('lion repels hyenas outward even when positioned on the outer side, dragon drops projectile bonuses, whale exposes Sonar action', () => {
  const fx = stubFx();

  // 1. Lion: roaring when lion is outside hyena still pushes hyena AWAY from Pride Rock (360, 320)
  const lionRt = ARCADE_ENGINES.lion.createInitial();
  assert.equal(ARCADE_ENGINES.lion.controlScheme, 'dpad-action');
  assert.equal(ARCADE_ENGINES.lion.actionLabel, 'Rugir');
  lionRt.state.x = 60;
  lionRt.state.y = 320;
  lionRt.state.hyenas = [{ x: 160, y: 320, speed: 38, scared: false, vx: 0, vy: 0 }];
  ARCADE_ENGINES.lion.step(lionRt, { ...emptyInput(), justAction: true }, 1 / 60, fx);
  assert.equal(lionRt.state.hyenas[0].scared, true);
  assert.ok(
    lionRt.state.hyenas[0].vx < 0,
    `Scared hyena on left of Pride Rock must flee left away from center (vx=${lionRt.state.hyenas[0].vx})`,
  );

  // Lion: walking close to a hyena without pressing roar physically pushes it away from center
  const lionProxRt = ARCADE_ENGINES.lion.createInitial();
  lionProxRt.state.x = 180;
  lionProxRt.state.y = 320;
  lionProxRt.state.hyenas = [{ x: 110, y: 320, speed: 38, scared: false, vx: 0, vy: 0 }];
  const startHyenaX = lionProxRt.state.hyenas[0].x;
  ARCADE_ENGINES.lion.step(lionProxRt, emptyInput(), 0.05, fx);
  assert.ok(
    lionProxRt.state.hyenas[0].x < startHyenaX,
    `Lion proximity must push hyena away from center (${lionProxRt.state.hyenas[0].x} < ${startHyenaX})`,
  );

  // 2. Dragon: killing threats spawns bonus drops & Triple / Phoenix / Plasma fire distinct projectiles
  const dragonRt = ARCADE_ENGINES.dragon.createInitial();
  dragonRt.state.killsSinceDrop = 2; // guarantee drop on next kill
  dragonRt.state.threats = [{ x: dragonRt.state.x, y: 200, vy: 0, kind: 'drone', hp: 1 }];
  ARCADE_ENGINES.dragon.step(dragonRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  for (let i = 0; i < 60; i++) {
    ARCADE_ENGINES.dragon.step(dragonRt, emptyInput(), 0.016, fx);
  }
  assert.ok(dragonRt.state.bonuses.length >= 1, 'Killed dragon threat should drop a power-up bonus');

  dragonRt.state.weaponMode = 'triple';
  dragonRt.state.weaponTimer = 10;
  dragonRt.state.fireCooldown = 0;
  dragonRt.state.fireballs = [];
  ARCADE_ENGINES.dragon.step(dragonRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(dragonRt.state.fireballs.length, 3, 'Triple mode should launch 3 spread fireballs');

  dragonRt.state.weaponMode = 'phoenix';
  dragonRt.state.weaponTimer = 10;
  dragonRt.state.fireCooldown = 0;
  dragonRt.state.fireballs = [];
  ARCADE_ENGINES.dragon.step(dragonRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(dragonRt.state.fireballs.length, 2, 'Phoenix mode should fire twin piercing bolts');
  assert.equal(dragonRt.state.fireballs[0].pierce, 1);

  dragonRt.state.weaponMode = 'plasma';
  dragonRt.state.weaponTimer = 10;
  dragonRt.state.fireCooldown = 0;
  dragonRt.state.fireballs = [];
  ARCADE_ENGINES.dragon.step(dragonRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(dragonRt.state.fireballs[0].damage, 3, 'Mega Plasma bolt should deal 3 damage');

  // 3. Baleine: exposes Sonar mobile action button & triggers on tap on whale
  assert.equal(ARCADE_ENGINES.baleine.controlScheme, 'dpad-action');
  assert.equal(ARCADE_ENGINES.baleine.actionLabel, 'Sonar');
  const whaleRt = ARCADE_ENGINES.baleine.createInitial();
  ARCADE_ENGINES.baleine.step(
    whaleRt,
    { ...emptyInput(), justTap: true, tapX: whaleRt.state.x, tapY: whaleRt.state.y },
    0.016,
    fx,
  );
  assert.ok(whaleRt.state.sonarAlpha > 0, 'Tapping whale should emit Sonar pulse');

  // 4. Koala: activeParent preserves Maman across ticks & nest deposits
  let fam = createInitialFamilyState();
  assert.equal(fam.activeParent, 'maman');
  fam.activeParent = 'papa';
  fam = { ...fam, activeParent: 'maman', basket: 3 };
  const tickRes = stepFamilyTick(fam, createInitialClimateState(), 0.5);
  assert.equal(tickRes.family.activeParent, 'maman');
  const depRes = depositLeavesToFamily(tickRes.family);
  assert.equal(depRes.family.activeParent, 'maman');
});

test('dragon supports meteor/lightning/vortex weapons, weapon level stacking, speed, firerate, guardian orbs, and scale shield', () => {
  const fx = stubFx();

  // 1. Meteor weapon fires bouncing magma meteors that ricochet off side walls
  const meteorRt = ARCADE_ENGINES.dragon.createInitial();
  meteorRt.state.weaponMode = 'meteor';
  meteorRt.state.weaponTimer = 10;
  meteorRt.state.x = 148;
  ARCADE_ENGINES.dragon.step(meteorRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(meteorRt.state.fireballs.length, 2, 'Meteor level 1 should launch 2 angled meteors');
  const leftMeteor = meteorRt.state.fireballs.find((f: { vx: number }) => f.vx < 0)!;
  assert.ok(leftMeteor, 'Meteor should have a leftward bouncing bolt');
  for (let i = 0; i < 10; i++) {
    ARCADE_ENGINES.dragon.step(meteorRt, emptyInput(), 0.02, fx);
  }
  assert.ok(leftMeteor.vx > 0, 'Leftward meteor should bounce rightward off left wall');

  // 2. Lightning weapon steers toward nearby threat
  const lightRt = ARCADE_ENGINES.dragon.createInitial();
  lightRt.state.weaponMode = 'lightning';
  lightRt.state.weaponTimer = 10;
  lightRt.state.x = 200;
  lightRt.state.y = 420;
  lightRt.state.threats = [{ x: 420, y: 200, vy: 0, kind: 'drone', hp: 5 }];
  ARCADE_ENGINES.dragon.step(lightRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(lightRt.state.fireballs[0].kind, 'lightning');
  for (let i = 0; i < 8; i++) {
    ARCADE_ENGINES.dragon.step(lightRt, emptyInput(), 0.02, fx);
  }
  assert.ok(lightRt.state.fireballs[0].vx > 80, 'Lightning bolt must steer right toward threat');

  // 3. Vortex weapon fires twin spiraling piercing projectiles
  const vortexRt = ARCADE_ENGINES.dragon.createInitial();
  vortexRt.state.weaponMode = 'vortex';
  vortexRt.state.weaponTimer = 10;
  ARCADE_ENGINES.dragon.step(vortexRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(vortexRt.state.fireballs.length, 2, 'Vortex level 1 fires twin spiraling bolts');
  assert.ok(vortexRt.state.fireballs[0].pierce >= 2, 'Vortex bolts must pierce multiple threats');

  // 4. Weapon stacking raises weaponLevel 1 -> 2 -> 3 & adds timer + projectiles
  const stackRt = ARCADE_ENGINES.dragon.createInitial();
  stackRt.state.bonuses = [{ x: stackRt.state.x, y: stackRt.state.y, vy: 0, kind: 'triple' }];
  ARCADE_ENGINES.dragon.step(stackRt, emptyInput(), 0.016, fx);
  assert.equal(stackRt.state.weaponMode, 'triple');
  assert.equal(stackRt.state.weaponLevel, 1);

  stackRt.state.bonuses = [{ x: stackRt.state.x, y: stackRt.state.y, vy: 0, kind: 'triple' }];
  ARCADE_ENGINES.dragon.step(stackRt, emptyInput(), 0.016, fx);
  assert.equal(stackRt.state.weaponLevel, 2, 'Collecting matching weapon upgrades to level 2');
  assert.ok(stackRt.state.weaponTimer > 14, 'Stacking extends weapon duration');
  ARCADE_ENGINES.dragon.step(stackRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(stackRt.state.fireballs.length, 4, 'Triple level 2 fires 4 spread projectiles');

  stackRt.state.bonuses = [{ x: stackRt.state.x, y: stackRt.state.y, vy: 0, kind: 'triple' }];
  ARCADE_ENGINES.dragon.step(stackRt, emptyInput(), 0.016, fx);
  assert.equal(stackRt.state.weaponLevel, 3, 'Collecting third matching weapon reaches level 3');
  stackRt.state.fireCooldown = 0;
  stackRt.state.fireballs = [];
  ARCADE_ENGINES.dragon.step(stackRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(stackRt.state.fireballs.length, 5, 'Triple level 3 fires 5 spread projectiles');

  // 5. Passive speed stacks increase movement per tick; firerate stacks lower cooldown
  const baseRt = ARCADE_ENGINES.dragon.createInitial();
  const fastRt = ARCADE_ENGINES.dragon.createInitial();
  fastRt.state.speedStacks = 2;
  fastRt.state.fireRateStacks = 2;
  const startX = baseRt.state.x;
  ARCADE_ENGINES.dragon.step(baseRt, { ...emptyInput(), right: true, justAction: true }, 0.1, fx);
  ARCADE_ENGINES.dragon.step(fastRt, { ...emptyInput(), right: true, justAction: true }, 0.1, fx);
  assert.ok(
    fastRt.state.x - startX > baseRt.state.x - startX,
    'Speed passives must move the dragon faster',
  );
  assert.ok(
    fastRt.state.fireCooldown < baseRt.state.fireCooldown,
    'Fire-rate passives must shorten cooldown between shots',
  );

  // 6. Guardian Orb destroys nearby threats automatically, and Shield absorbs collisions without losing lives
  const guardRt = ARCADE_ENGINES.dragon.createInitial();
  guardRt.state.orbCount = 1;
  guardRt.state.orbitAngle = 0;
  guardRt.state.threats = [{ x: guardRt.state.x + 46, y: guardRt.state.y, vy: 0, kind: 'drone', hp: 1 }];
  ARCADE_ENGINES.dragon.step(guardRt, emptyInput(), 0.016, fx);
  assert.equal(guardRt.state.threats.length, 0, 'Guardian orb must destroy threat in its orbit');

  const shieldRt = ARCADE_ENGINES.dragon.createInitial();
  shieldRt.state.shield = 1;
  shieldRt.state.threats = [{ x: shieldRt.state.x, y: shieldRt.state.y, vy: 0, kind: 'stalactite', hp: 1 }];
  const startLives = shieldRt.lives;
  ARCADE_ENGINES.dragon.step(shieldRt, emptyInput(), 0.016, fx);
  assert.equal(shieldRt.state.shield, 0, 'Scale shield consumes 1 stack on hit');
  assert.equal(shieldRt.lives, startLives, 'Scale shield absorbs hit without losing a life');
  assert.ok(
    shieldRt.metrics.some((m) => m.label === 'Tir'),
    'HUD metrics must remain present',
  );
});

test('chat upgrades: shadow cape hides from spotlights, boots boost speed, magnet widens catch', () => {
  const rt = ARCADE_ENGINES.chat.createInitial();
  rt.state.bonuses = [{ x: rt.state.x, y: rt.state.y - 18, kind: 'cape' }];
  ARCADE_ENGINES.chat.step(rt, emptyInput(), 0.016, fx);
  assert.ok(rt.state.capeTimer > 0, 'Shadow cape orb activates stealth timer');
  assert.equal(rt.state.hiddenInShadow, true, 'Cape keeps cat hidden even standing in open');

  const fastRt = ARCADE_ENGINES.chat.createInitial();
  fastRt.state.bootsStacks = 2;
  const baseRt = ARCADE_ENGINES.chat.createInitial();
  const baseStart = baseRt.state.x;
  const fastStart = fastRt.state.x;
  ARCADE_ENGINES.chat.step(baseRt, { ...emptyInput(), right: true }, 0.1, fx);
  ARCADE_ENGINES.chat.step(fastRt, { ...emptyInput(), right: true }, 0.1, fx);
  assert.ok(fastRt.state.x - fastStart > baseRt.state.x - baseStart, 'Boots stacks increase running speed');

  const magRt = ARCADE_ENGINES.chat.createInitial();
  magRt.state.magnetTimer = 8;
  magRt.state.mice = [
    { x: magRt.state.x + 54, y: magRt.state.y - 16, vx: 0, minX: 0, maxX: 700, alive: true, golden: false },
    { x: 650, y: 161, vx: 0, minX: 500, maxX: 680, alive: true, golden: false },
  ];
  ARCADE_ENGINES.chat.step(magRt, emptyInput(), 0.016, fx);
  assert.equal(magRt.state.mice[0].alive, false, 'Magnet catches mice from wider range');
  assert.ok(magRt.score >= 200, 'Magnet doubles caught mouse points');
});

test('chien upgrades: turbo increases speed, magnet auto-digs bones, treat adds timer', () => {
  const baseRt = ARCADE_ENGINES.chien.createInitial();
  const turboRt = ARCADE_ENGINES.chien.createInitial();
  turboRt.state.turboStacks = 3;
  const x0 = baseRt.state.x;
  const x1 = turboRt.state.x;
  ARCADE_ENGINES.chien.step(baseRt, { ...emptyInput(), right: true }, 0.1, fx);
  ARCADE_ENGINES.chien.step(turboRt, { ...emptyInput(), right: true }, 0.1, fx);
  assert.ok(turboRt.state.x - x1 > baseRt.state.x - x0, 'Turbo stacks boost dog speed');

  const magRt = ARCADE_ENGINES.chien.createInitial();
  magRt.state.magnetTimer = 10;
  magRt.state.bones = [
    { x: magRt.state.x + 70, y: magRt.state.y, revealedTimer: 0, dug: false, golden: true },
    { x: 640, y: 120, revealedTimer: 0, dug: false, golden: false },
  ];
  ARCADE_ENGINES.chien.step(magRt, emptyInput(), 0.016, fx);
  assert.equal(magRt.state.bones[0].dug, true, 'Bone magnet auto-digs nearby bone');
  assert.equal(magRt.state.dugCount, 1);

  const treatRt = ARCADE_ENGINES.chien.createInitial();
  treatRt.state.timer = 40;
  treatRt.state.bonuses = [{ x: treatRt.state.x, y: treatRt.state.y, kind: 'treat' }];
  ARCADE_ENGINES.chien.step(treatRt, emptyInput(), 0.016, fx);
  assert.ok(treatRt.state.timer > 44, 'Treat orb grants +5s timer bonus');
});

test('lion upgrades: mane guardian spirit and mega-roar scare hyenas', () => {
  const spiritRt = ARCADE_ENGINES.lion.createInitial();
  spiritRt.state.maneOrbs = 1;
  spiritRt.state.orbitAngle = 0;
  spiritRt.state.hyenas = [
    { x: spiritRt.state.x + 52, y: spiritRt.state.y, speed: 40, scared: false, vx: 0, vy: 0 },
  ];
  ARCADE_ENGINES.lion.step(spiritRt, emptyInput(), 0.016, fx);
  assert.equal(spiritRt.state.hyenas[0].scared, true, 'Orbiting mane spirit scares touching hyena');

  const megaRt = ARCADE_ENGINES.lion.createInitial();
  megaRt.state.megaroarTimer = 10;
  megaRt.state.x = 120;
  megaRt.state.hyenas = [
    { x: megaRt.state.x + 360, y: megaRt.state.y, speed: 40, scared: false, vx: 0, vy: 0 },
  ];
  ARCADE_ENGINES.lion.step(megaRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(megaRt.state.hyenas[0].scared, true, 'Mega-roar reaches distant hyena beyond normal 290px radius');
});

test('cheval upgrades: pegasus wings enable air jump and prairie armor absorbs fence hit', () => {
  const wingRt = ARCADE_ENGINES.cheval.createInitial();
  wingRt.state.bonuses = [{ x: 160, y: wingRt.state.y - 25, kind: 'wings' }];
  ARCADE_ENGINES.cheval.step(wingRt, emptyInput(), 0.016, fx);
  assert.ok(wingRt.state.wingsTimer > 0, 'Pegasus wings bonus activates glide mode');
  ARCADE_ENGINES.cheval.step(wingRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(wingRt.state.onGround, false);
  ARCADE_ENGINES.cheval.step(wingRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(wingRt.state.airJumpsLeft, 0, 'Second jump in mid-air consumes Pegasus air jump');

  const armorRt = ARCADE_ENGINES.cheval.createInitial();
  armorRt.state.shield = 1;
  armorRt.state.obstacles = [{ x: 165, kind: 'fence', hit: false }];
  const livesBefore = armorRt.lives;
  ARCADE_ENGINES.cheval.step(armorRt, emptyInput(), 0.016, fx);
  assert.equal(armorRt.state.shield, 0, 'Armor absorbs fence hit');
  assert.equal(armorRt.lives, livesBefore, 'Horse keeps all lives when armor absorbs fence');
});

test('dauphin upgrades: bubble shield protects from jellyfish and pearl widens hoop radius', () => {
  const bubRt = ARCADE_ENGINES.dauphin.createInitial();
  bubRt.state.shield = 1;
  bubRt.state.jellies = [{ x: bubRt.state.x, y: bubRt.state.y }];
  const livesBefore = bubRt.lives;
  ARCADE_ENGINES.dauphin.step(bubRt, emptyInput(), 0.016, fx);
  assert.equal(bubRt.state.shield, 0, 'Bubble shield consumes 1 stack on jellyfish hit');
  assert.equal(bubRt.lives, livesBefore, 'Dolphin keeps lives with bubble shield');

  const pearlRt = ARCADE_ENGINES.dauphin.createInitial();
  pearlRt.state.pearlTimer = 10;
  pearlRt.state.hoops = [{ x: pearlRt.state.x + 65, y: pearlRt.state.y, passed: false }];
  ARCADE_ENGINES.dauphin.step(pearlRt, emptyInput(), 0.016, fx);
  assert.equal(pearlRt.state.hoops[0].passed, true, 'Pearl bonus widens ring pass radius');
});

test('pingouin upgrades: snow rocket glides over fissures without damage and skates boost speed', () => {
  const rocketRt = ARCADE_ENGINES.pingouin.createInitial();
  rocketRt.state.rocketTimer = 8;
  rocketRt.state.fissures = [{ x: rocketRt.state.x - 40, y: rocketRt.state.y, w: 120 }];
  const livesBefore = rocketRt.lives;
  ARCADE_ENGINES.pingouin.step(rocketRt, emptyInput(), 0.016, fx);
  assert.equal(rocketRt.lives, livesBefore, 'Snow rocket keeps penguin safe across fissures');

  const skateRt = ARCADE_ENGINES.pingouin.createInitial();
  skateRt.state.skatesStacks = 3;
  const baseRt = ARCADE_ENGINES.pingouin.createInitial();
  ARCADE_ENGINES.pingouin.step(baseRt, emptyInput(), 0.2, fx);
  ARCADE_ENGINES.pingouin.step(skateRt, emptyInput(), 0.2, fx);
  assert.ok(skateRt.state.vy > baseRt.state.vy, 'Skates stacks increase downhill ice speed');
});

test('licorne upgrades: prism mode purifies storm clouds into bonus points and keeps magic full', () => {
  const prismRt = ARCADE_ENGINES.licorne.createInitial();
  prismRt.state.prismTimer = 10;
  prismRt.state.magic = 10;
  prismRt.state.clouds = [{ x: 100, y: prismRt.state.y, w: 120, storm: true }];
  const livesBefore = prismRt.lives;
  ARCADE_ENGINES.licorne.step(prismRt, { ...emptyInput(), action: true }, 0.016, fx);
  assert.equal(prismRt.state.clouds[0].storm, false, 'Prism purifies storm cloud on contact');
  assert.equal(prismRt.lives, livesBefore, 'Prism blocks storm damage');
  assert.equal(prismRt.state.magic, 100, 'Prism weaving keeps magic at 100%');
  assert.ok(prismRt.score >= 150);
});

test('chouette upgrades: diving onto hawk stuns it and owl cloak blocks hawk hit', () => {
  const diveRt = ARCADE_ENGINES.chouette.createInitial();
  diveRt.state.y = 290;
  diveRt.state.vy = 260;
  diveRt.state.hawks = [{ x: diveRt.state.x, y: 310, vx: 0, stunTimer: 0 }];
  ARCADE_ENGINES.chouette.step(diveRt, { ...emptyInput(), down: true }, 0.016, fx);
  assert.ok(diveRt.state.hawks[0].stunTimer > 0, 'Diving onto a hawk from above stuns it');
  assert.ok(diveRt.score >= 160, 'Stunning a hawk grants points');

  const shieldRt = ARCADE_ENGINES.chouette.createInitial();
  shieldRt.state.shield = 1;
  shieldRt.state.vy = 0;
  shieldRt.state.hawks = [{ x: shieldRt.state.x, y: shieldRt.state.y, vx: 0, stunTimer: 0 }];
  const livesBefore = shieldRt.lives;
  ARCADE_ENGINES.chouette.step(shieldRt, emptyInput(), 0.016, fx);
  assert.equal(shieldRt.state.shield, 0);
  assert.equal(shieldRt.lives, livesBefore, 'Owl cloak absorbs hawk hit without losing a life');
});

test('ours upgrades: lightning paw catches across adjacent rocks and bark shield blocks crab', () => {
  const frenzyRt = ARCADE_ENGINES.ours.createInitial();
  frenzyRt.state.rockIdx = 2;
  frenzyRt.state.frenzyTimer = 8;
  frenzyRt.state.salmonList = [
    { rockIdx: 1, y: 350, vy: 0, kind: 'salmon', caught: false, telegraph: 0 },
  ];
  ARCADE_ENGINES.ours.step(frenzyRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(frenzyRt.state.salmonList.length, 0, 'Lightning paw catches salmon on adjacent rock');
  assert.ok(frenzyRt.score >= 110);

  const barkRt = ARCADE_ENGINES.ours.createInitial();
  barkRt.state.rockIdx = 2;
  barkRt.state.shield = 1;
  barkRt.state.salmonList = [
    { rockIdx: 2, y: 350, vy: 0, kind: 'crab', caught: false, telegraph: 0 },
  ];
  const livesBefore = barkRt.lives;
  ARCADE_ENGINES.ours.step(barkRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(barkRt.state.shield, 0);
  assert.equal(barkRt.lives, livesBefore, 'Bark shield blocks crab pinch without losing life');
});

test('baleine upgrades: lantern jellyfish disarms mines and coral shell absorbs mine collision', () => {
  const lantRt = ARCADE_ENGINES.baleine.createInitial();
  lantRt.state.lanternOrbs = 1;
  lantRt.state.orbitAngle = 0;
  lantRt.state.mines = [{ x: lantRt.state.x + 52, y: lantRt.state.y, revealed: 5 }];
  ARCADE_ENGINES.baleine.step(lantRt, emptyInput(), 0.016, fx);
  assert.equal(lantRt.state.mines.length, 0, 'Lantern companion disarms mine in its orbit');
  assert.ok(lantRt.score >= 120);

  const shellRt = ARCADE_ENGINES.baleine.createInitial();
  shellRt.state.shell = 1;
  shellRt.state.mines = [{ x: shellRt.state.x, y: shellRt.state.y, revealed: 5 }];
  const livesBefore = shellRt.lives;
  ARCADE_ENGINES.baleine.step(shellRt, emptyInput(), 0.016, fx);
  assert.equal(shellRt.state.shell, 0);
  assert.equal(shellRt.lives, livesBefore, 'Coral shell destroys colliding mine without losing life');
  assert.equal(shellRt.state.mines.length, 0);
});

test('poussin upgrades: chili stuns fox and feather shield absorbs fox capture', () => {
  const chiliRt = ARCADE_ENGINES.poussin.createInitial();
  chiliRt.state.px = 2;
  chiliRt.state.py = 4;
  chiliRt.state.bonuses = [{ x: 1, y: 4, taken: false, kind: 'chili' }];
  ARCADE_ENGINES.poussin.step(chiliRt, { ...emptyInput(), justLeft: true }, 0.016, fx);
  assert.ok(chiliRt.state.chiliTimer > 0, 'Chili bonus activates speed mode');
  assert.ok(chiliRt.state.fox.stunTimer >= 5.5, 'Chili freezes patrol fox');

  const featherRt = ARCADE_ENGINES.poussin.createInitial();
  featherRt.state.featherShield = 1;
  featherRt.state.px = 5;
  featherRt.state.py = 3;
  featherRt.state.fox.x = 5;
  featherRt.state.fox.y = 3;
  const livesBefore = featherRt.lives;
  ARCADE_ENGINES.poussin.step(featherRt, emptyInput(), 0.016, fx);
  assert.equal(featherRt.state.featherShield, 0);
  assert.equal(featherRt.lives, livesBefore, 'Feather shield prevents life loss on fox tile');
  assert.ok(featherRt.state.fox.stunTimer > 0, 'Feather shield stuns fox');
});

test('poney, capybara & perroquet upgrades: fever, shield, tea stability and echo protection', () => {
  // Poney: 5-streak activates feverTimer, shield cue absorbs miss
  const poneyRt = ARCADE_ENGINES.poney.createInitial();
  const initialY = poneyRt.state.cues[0].y;
  ARCADE_ENGINES.poney.step(poneyRt, emptyInput(), 0.1, fx);
  assert.ok(poneyRt.state.cues[0].y > initialY, 'Poney notes fall top-to-bottom');

  poneyRt.state.streak = 4;
  poneyRt.state.cues = [
    {
      lane: 0,
      y: 458,
      freq: 523.25,
      holdSec: 0,
      holdLength: 0,
      holding: false,
      holdTime: 0,
      hit: false,
      missed: false,
      kind: 'shield',
    },
  ];
  ARCADE_ENGINES.poney.step(poneyRt, { ...emptyInput(), justLeft: true }, 0.016, fx);
  assert.equal(poneyRt.state.streak, 5);
  assert.ok(poneyRt.state.feverTimer > 0, '5-streak triggers Rainbow Fever');
  assert.equal(poneyRt.state.shield, 1, 'Shield cue grants 1 shield stack');
  poneyRt.state.cues = [
    {
      lane: 1,
      y: 520,
      freq: 587.33,
      holdSec: 0,
      holdLength: 0,
      holding: false,
      holdTime: 0,
      hit: false,
      missed: false,
      kind: 'normal',
    },
  ];
  const poneyLives = poneyRt.lives;
  ARCADE_ENGINES.poney.step(poneyRt, emptyInput(), 0.016, fx);
  assert.equal(poneyRt.state.shield, 0);
  assert.equal(poneyRt.lives, poneyLives, 'Poney shield absorbs missed cue');

  // Capybara: duck orb stabilizes tilt and tea reduces tilt torque
  const capyRt = ARCADE_ENGINES.capybara.createInitial();
  capyRt.state.tiltAngle = 0.5;
  capyRt.state.bonuses = [{ x: capyRt.state.x, y: 472, vy: 0, kind: 'duck' }];
  ARCADE_ENGINES.capybara.step(capyRt, emptyInput(), 0.016, fx);
  assert.ok(capyRt.state.duckTimer > 0, 'Duck bonus activates auto-balance mode');
  assert.ok(capyRt.state.tiltAngle < 0.25, 'Duck immediately calms tilt angle');

  // Perroquet: starts with 1 feather shield that absorbs wrong bird tap
  const parrotRt = ARCADE_ENGINES.perroquet.createInitial();
  assert.equal(parrotRt.state.shield, 1, 'Parrot starts with 1 Feather Shield');
  parrotRt.state.phase = 'repeat';
  parrotRt.state.sequence = [0, 1];
  parrotRt.state.playerIndex = 0;
  const parrotLives = parrotRt.lives;
  ARCADE_ENGINES.perroquet.step(parrotRt, { ...emptyInput(), justRight: true }, 0.016, fx);
  assert.equal(parrotRt.state.shield, 0, 'Feather shield absorbs wrong note');
  assert.equal(parrotRt.lives, parrotLives, 'No life lost when Feather shield absorbs mistake');
});

test('music games play real melodies and require held button presses on long notes', () => {
  const noteCalls: Array<{ freq: number; duration?: number }> = [];
  const musicFx: AudioFxBridge = {
    ...stubFx(),
    note: (freq: number, duration?: number) => {
      noteCalls.push({ freq, duration });
    },
  };

  // Poney: held cue enters holding state, plays sustained duration, and awards Tenue Parfaite on completion
  const poneyRt = ARCADE_ENGINES.poney.createInitial();
  poneyRt.state.cues = [
    {
      lane: 2,
      y: 458,
      freq: 659.25,
      holdSec: 0.72,
      holdLength: 81,
      holding: false,
      holdTime: 0,
      hit: false,
      missed: false,
      kind: 'normal',
    },
  ];
  ARCADE_ENGINES.poney.step(poneyRt, { ...emptyInput(), justRight: true, right: true }, 0.016, musicFx);
  assert.equal(poneyRt.state.cues[0].holding, true, 'Poney should enter holding state on long ribbon');
  assert.ok(
    noteCalls.some((n) => (n.duration ?? 0) > 0.5),
    'Poney should trigger sustained audio note for held ribbon',
  );
  const scoreAtStartHold = poneyRt.score;
  for (let i = 0; i < 45; i++) {
    ARCADE_ENGINES.poney.step(poneyRt, { ...emptyInput(), right: true }, 0.02, musicFx);
  }
  assert.ok(poneyRt.score > scoreAtStartHold + 150, 'Holding ribbon accumulates sustain + completion bonus');

  // Perroquet: long melody step requires holding until holdElapsed >= holdTarget; early release does not cost life
  const perRt = ARCADE_ENGINES.perroquet.createInitial();
  perRt.state.phase = 'repeat';
  perRt.state.sequence = [2];
  perRt.state.melodySteps = [{ bird: 2, freq: 659.25, holdSec: 0.65 }];
  perRt.state.playerIndex = 0;
  const livesBefore = perRt.lives;
  ARCADE_ENGINES.perroquet.step(perRt, { ...emptyInput(), justDown: true, down: true }, 0.016, musicFx);
  assert.equal(perRt.state.activeHoldBird, 2, 'Long parrot step enters sustained hold');
  // Early release cancels cleanly without losing a life
  ARCADE_ENGINES.perroquet.step(perRt, emptyInput(), 0.016, musicFx);
  assert.equal(perRt.state.activeHoldBird, null);
  assert.equal(perRt.lives, livesBefore);
  // Hold to completion
  ARCADE_ENGINES.perroquet.step(perRt, { ...emptyInput(), justDown: true, down: true }, 0.016, musicFx);
  for (let i = 0; i < 30; i++) {
    ARCADE_ENGINES.perroquet.step(perRt, { ...emptyInput(), down: true }, 0.02, musicFx);
  }
  assert.ok(perRt.state.roundsWon >= 1, 'Holding parrot long note completes the phrase');
});

test('plateau bosses spawn at stage milestones and can be defeated across all stage games', () => {
  // 1. Chat: Night 2 spawns Gros Matou Vigile; stomping 3 times defeats him
  const chatRt = ARCADE_ENGINES.chat.createInitial();
  chatRt.state.mice.forEach((m: { alive: boolean }) => {
    m.alive = false;
  });
  ARCADE_ENGINES.chat.step(chatRt, emptyInput(), 0.016, fx);
  assert.equal(chatRt.level, 2);
  assert.ok(chatRt.state.boss, 'Chat Night 2 spawns Gros Matou Vigile');
  for (let h = 0; h < 3; h++) {
    chatRt.state.boss!.invuln = 0;
    chatRt.state.x = chatRt.state.boss!.x;
    chatRt.state.y = chatRt.state.boss!.y - 25;
    chatRt.state.vy = 200;
    ARCADE_ENGINES.chat.step(chatRt, emptyInput(), 0.016, fx);
  }
  assert.equal(chatRt.state.boss, null, 'Chat boss defeated after 3 head stomps');

  // 2. Chien: Sector 2 spawns Méga-Taupe; Flairer near exposed mole damages & defeats
  const chienRt = ARCADE_ENGINES.chien.createInitial();
  chienRt.state.bones.forEach((b: { dug: boolean }) => {
    b.dug = true;
  });
  ARCADE_ENGINES.chien.step(chienRt, emptyInput(), 0.016, fx);
  assert.equal(chienRt.level, 2);
  assert.ok(chienRt.state.boss, 'Chien Sector 2 spawns Méga-Taupe');
  for (let h = 0; h < 3; h++) {
    chienRt.state.boss!.exposed = true;
    chienRt.state.boss!.invuln = 0;
    chienRt.state.x = chienRt.state.boss!.x;
    chienRt.state.y = chienRt.state.boss!.y;
    ARCADE_ENGINES.chien.step(chienRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  }
  assert.equal(chienRt.state.boss, null, 'Chien boss defeated after 3 sniff boops');

  // 3. Lion: reaching score 600 spawns Hyène Alpha; roaring defeats her
  const lionRt = ARCADE_ENGINES.lion.createInitial();
  lionRt.score = 600;
  ARCADE_ENGINES.lion.step(lionRt, emptyInput(), 0.016, fx);
  assert.ok(lionRt.state.boss, 'Lion level 2 spawns Hyène Alpha boss');
  for (let h = 0; h < 4; h++) {
    lionRt.state.boss!.invuln = 0;
    lionRt.state.roarCooldown = 0;
    lionRt.state.x = lionRt.state.boss!.x - 60;
    lionRt.state.y = lionRt.state.boss!.y;
    ARCADE_ENGINES.lion.step(lionRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  }
  assert.equal(lionRt.state.boss, null, 'Lion boss defeated by roaring');

  // 4. Ours: winterProgress >= 40 spawns Roi Crabe; swiping defeats him
  const oursRt = ARCADE_ENGINES.ours.createInitial();
  oursRt.state.winterProgress = 40;
  ARCADE_ENGINES.ours.step(oursRt, emptyInput(), 0.016, fx);
  assert.ok(oursRt.state.boss, 'Ours spawns Roi Crabe at 40% winter progress');
  for (let h = 0; h < 3; h++) {
    oursRt.state.boss!.invuln = 0;
    oursRt.state.boss!.state = 'wait';
    oursRt.state.swipeTimer = 0;
    oursRt.state.rockIdx = oursRt.state.boss!.rockIdx;
    ARCADE_ENGINES.ours.step(oursRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  }
  assert.equal(oursRt.state.boss, null, 'Ours King Crab boss defeated by 3 swipes');

  // 5. Baleine: Trench 2 spawns Calmar Géant; Sonar defeats it
  const balRt = ARCADE_ENGINES.baleine.createInitial();
  balRt.state.calves.forEach((c: { rescued: boolean }) => {
    c.rescued = true;
  });
  ARCADE_ENGINES.baleine.step(balRt, emptyInput(), 0.016, fx);
  assert.equal(balRt.level, 2);
  assert.ok(balRt.state.boss, 'Baleine Trench 2 spawns Calmar Géant');
  for (let h = 0; h < 3; h++) {
    balRt.state.boss!.invuln = 0;
    balRt.state.sonarCooldown = 0;
    balRt.state.x = balRt.state.boss!.x;
    balRt.state.y = balRt.state.boss!.y;
    ARCADE_ENGINES.baleine.step(balRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  }
  assert.equal(balRt.state.boss, null, 'Baleine Giant Squid defeated by 3 Sonar pulses');

  // 6. Poussin: Maze 2 spawns Chef Renard Blindé; pushing bale onto him damages & defeats
  const pouRt = ARCADE_ENGINES.poussin.createInitial();
  pouRt.state.px = pouRt.state.henX;
  pouRt.state.py = pouRt.state.henY;
  ARCADE_ENGINES.poussin.step(pouRt, emptyInput(), 0.016, fx);
  assert.equal(pouRt.level, 2);
  assert.ok(pouRt.state.bossFox, 'Poussin Maze 2 spawns Chef Renard Blindé');
  pouRt.state.chiliTimer = 5;
  for (let h = 0; h < 2; h++) {
    pouRt.state.bossFox!.stunTimer = 0;
    pouRt.state.px = pouRt.state.bossFox!.x;
    pouRt.state.py = pouRt.state.bossFox!.y;
    ARCADE_ENGINES.poussin.step(pouRt, emptyInput(), 0.016, fx);
  }
  assert.equal(pouRt.state.bossFox, null, 'Poussin Armored Fox boss defeated');

  // 7. Cheval: reaching targetDist spawns Roi Bison and dodging 3 shockwaves advances stage
  const chevRt = ARCADE_ENGINES.cheval.createInitial();
  chevRt.state.distance = chevRt.state.targetDist;
  ARCADE_ENGINES.cheval.step(chevRt, emptyInput(), 0.016, fx);
  assert.ok(chevRt.state.boss, 'Cheval spawns Roi Bison at stage distance');
  for (let h = 0; h < 3; h++) {
    chevRt.state.boss!.waveX = 110;
    chevRt.state.boss!.waveCleared = false;
    ARCADE_ENGINES.cheval.step(chevRt, emptyInput(), 0.016, fx);
  }
  assert.equal(chevRt.state.boss, null, 'Cheval Roi Bison defeated after jumping 3 waves');
  assert.equal(chevRt.level, 2);

  // 8. Dauphin, Pingouin, Dragon, Licorne, Chouette: level 2 / catch 4 bosses spawn and take damage
  const dauRt = ARCADE_ENGINES.dauphin.createInitial();
  dauRt.score = 700;
  ARCADE_ENGINES.dauphin.step(dauRt, emptyInput(), 0.016, fx);
  assert.ok(dauRt.state.boss, 'Dauphin level 2 spawns Méga-Pieuvre');

  const pinRt = ARCADE_ENGINES.pingouin.createInitial();
  pinRt.score = 500;
  ARCADE_ENGINES.pingouin.step(pinRt, emptyInput(), 0.016, fx);
  assert.ok(pinRt.state.boss, 'Pingouin level 2 spawns Roi Morse Polaire');
  ARCADE_ENGINES.pingouin.step(pinRt, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(pinRt.state.snowballs.length, 1, 'Jumping while Walrus active launches snowball');

  const drgRt = ARCADE_ENGINES.dragon.createInitial();
  drgRt.score = 600;
  ARCADE_ENGINES.dragon.step(drgRt, emptyInput(), 0.016, fx);
  assert.ok(drgRt.state.boss, 'Dragon level 2 spawns Roi Magma');
  const bossHpBefore = drgRt.state.boss!.hp;
  drgRt.state.fireballs = [
    {
      x: drgRt.state.boss!.x,
      y: drgRt.state.boss!.y,
      vx: 0,
      vy: 0,
      kind: 'plasma',
      damage: 5,
      pierce: 0,
      radius: 14,
    },
  ];
  ARCADE_ENGINES.dragon.step(drgRt, emptyInput(), 0.016, fx);
  assert.ok(drgRt.state.boss!.hp < bossHpBefore, 'Fireball damages Roi Magma boss');

  const licRt = ARCADE_ENGINES.licorne.createInitial();
  licRt.score = 600;
  ARCADE_ENGINES.licorne.step(licRt, emptyInput(), 0.016, fx);
  assert.ok(licRt.state.boss, 'Licorne level 2 spawns Roi Tempête');

  const choRt = ARCADE_ENGINES.chouette.createInitial();
  choRt.state.catches = 4;
  ARCADE_ENGINES.chouette.step(choRt, emptyInput(), 0.016, fx);
  assert.ok(choRt.state.boss, 'Chouette spawns Aigle Royal after 4 catches');
});

test('playability polish: coyote time, jump & swipe buffering, and rich SFX bridge hooks trigger reliably', () => {
  let landCalls = 0;
  let shieldCalls = 0;
  let bossHitCalls = 0;
  let comboCalls = 0;
  const richFx: AudioFxBridge = {
    ...stubFx(),
    land: () => {
      landCalls += 1;
    },
    shield: () => {
      shieldCalls += 1;
    },
    bossHit: () => {
      bossHitCalls += 1;
    },
    combo: () => {
      comboCalls += 1;
    },
  };

  // 1. Chat: Coyote time lets cat jump shortly after stepping off ledge
  const coyoteRt = ARCADE_ENGINES.chat.createInitial();
  coyoteRt.state.onGround = false;
  coyoteRt.state.coyoteTimer = 0.09;
  coyoteRt.state.vy = 40;
  ARCADE_ENGINES.chat.step(coyoteRt, { ...emptyInput(), justAction: true }, 0.016, richFx);
  assert.ok(coyoteRt.state.vy < -400, 'Chat should still jump cleanly within coyote time window');

  // Chat: Jump buffer fires automatically upon landing + triggers land SFX
  const bufChatRt = ARCADE_ENGINES.chat.createInitial();
  bufChatRt.state.onGround = false;
  bufChatRt.state.coyoteTimer = 0;
  bufChatRt.state.y = 536;
  bufChatRt.state.vy = 260;
  ARCADE_ENGINES.chat.step(bufChatRt, { ...emptyInput(), justAction: true }, 0.016, richFx);
  assert.ok(landCalls >= 1, 'Landing from high fall should invoke fx.land');
  ARCADE_ENGINES.chat.step(bufChatRt, emptyInput(), 0.016, richFx);
  assert.ok(bufChatRt.state.vy < -400, 'Chat buffered jump should trigger immediately after landing');

  // Chat: combo & bossHit hooks fire on multi-catch and boss stomp
  bufChatRt.state.combo = 2;
  bufChatRt.state.x = 500;
  bufChatRt.state.y = 480;
  bufChatRt.state.mice = [
    { x: bufChatRt.state.x, y: bufChatRt.state.y - 16, vx: 0, minX: 0, maxX: 700, alive: true, golden: false },
    { x: 600, y: 161, vx: 0, minX: 500, maxX: 680, alive: true, golden: false },
  ];
  bufChatRt.state.boss = { x: 500, y: 510, vx: 0, hp: 3, maxHp: 3, invuln: 0, sweepAngle: 0 };
  bufChatRt.state.vy = 200;
  ARCADE_ENGINES.chat.step(bufChatRt, emptyInput(), 0.016, richFx);
  assert.ok(comboCalls >= 1, 'Combo catch should invoke fx.combo');
  assert.ok(bossHitCalls >= 1, 'Stomping boss should invoke fx.bossHit');

  // 2. Cheval: Jump buffer + shield SFX on armor block
  const chevalRt = ARCADE_ENGINES.cheval.createInitial();
  chevalRt.state.onGround = false;
  chevalRt.state.y = 468;
  chevalRt.state.vy = 260;
  ARCADE_ENGINES.cheval.step(chevalRt, { ...emptyInput(), justAction: true }, 0.016, richFx);
  ARCADE_ENGINES.cheval.step(chevalRt, emptyInput(), 0.016, richFx);
  assert.ok(chevalRt.state.vy < -400, 'Cheval buffered jump should trigger immediately upon touching ground');

  chevalRt.state.shield = 1;
  chevalRt.state.y = 470;
  chevalRt.state.obstacles = [{ x: 165, kind: 'fence', hit: false }];
  ARCADE_ENGINES.cheval.step(chevalRt, emptyInput(), 0.016, richFx);
  assert.ok(shieldCalls >= 1, 'Shield block should invoke fx.shield');

  // 3. Pingouin: Jump buffer fires upon landing
  const pinRt = ARCADE_ENGINES.pingouin.createInitial();
  pinRt.state.zJump = 4;
  pinRt.state.zVel = -450;
  ARCADE_ENGINES.pingouin.step(pinRt, { ...emptyInput(), justAction: true }, 0.02, richFx);
  ARCADE_ENGINES.pingouin.step(pinRt, emptyInput(), 0.02, richFx);
  assert.ok(pinRt.state.zVel > 300, 'Pingouin buffered jump should trigger cleanly on touchdown');

  // 4. Ours: Swipe buffer triggers next paw swipe as soon as swipe cooldown finishes
  const oursRt = ARCADE_ENGINES.ours.createInitial();
  oursRt.state.swipeTimer = 0.01;
  ARCADE_ENGINES.ours.step(oursRt, { ...emptyInput(), justAction: true }, 0.016, richFx);
  assert.ok(oursRt.state.swipeTimer > 0.1, 'Ours buffered paw swipe should auto-fire when cooldown expires');

  // 5. Poney: early tap right before strike window hits cleanly via laneBufferTimers, and shield fires fx.shield
  const ponRt = ARCADE_ENGINES.poney.createInitial();
  ponRt.state.cues = [
    {
      lane: 0,
      y: 368, // just above strike zone (458 - 78 = 380)
      freq: 523.25,
      holdSec: 0,
      holdLength: 0,
      holding: false,
      holdTime: 0,
      hit: false,
      missed: false,
      kind: 'normal',
    },
  ];
  ARCADE_ENGINES.poney.step(ponRt, { ...emptyInput(), justLeft: true }, 0.06, richFx);
  assert.equal(ponRt.state.laneBufferTimers[0] > 0 || ponRt.state.cues.length === 0, true);
  ARCADE_ENGINES.poney.step(ponRt, emptyInput(), 0.06, richFx);
  assert.equal(ponRt.state.streak, 1, 'Poney early buffered note tap should catch note entering strike zone');

  const shieldCallsBeforePon = shieldCalls;
  ponRt.state.shield = 1;
  ponRt.state.cues = [
    {
      lane: 1,
      y: 520,
      freq: 587.33,
      holdSec: 0,
      holdLength: 0,
      holding: false,
      holdTime: 0,
      hit: false,
      missed: false,
      kind: 'normal',
    },
  ];
  ARCADE_ENGINES.poney.step(ponRt, emptyInput(), 0.016, richFx);
  assert.ok(shieldCalls > shieldCallsBeforePon, 'Poney shield save should invoke fx.shield');

  // 6. Perroquet: Plume Bouclier invokes fx.shield when absorbing a mistake
  const perShieldRt = ARCADE_ENGINES.perroquet.createInitial();
  perShieldRt.state.phase = 'repeat';
  perShieldRt.state.sequence = [0];
  perShieldRt.state.playerIndex = 0;
  const shieldCallsBeforePer = shieldCalls;
  ARCADE_ENGINES.perroquet.step(perShieldRt, { ...emptyInput(), justRight: true }, 0.016, richFx);
  assert.ok(shieldCalls > shieldCallsBeforePer, 'Perroquet feather shield block should invoke fx.shield');

  // 7. Poussin: corner-turn input buffer queues blocked direction and turns automatically once corridor opens
  const pouBufRt = ARCADE_ENGINES.poussin.createInitial();
  pouBufRt.state.px = 2;
  pouBufRt.state.py = 5;
  // Wall at (3,4) blocks Up from (3,5)? Let's block (2,4) with a wall so Up at (2,5) queues, then move right to (3,5) where (3,4) is open!
  pouBufRt.state.walls.add('2,4');
  pouBufRt.state.walls.delete('3,4');
  ARCADE_ENGINES.poussin.step(pouBufRt, { ...emptyInput(), justUp: true }, 0.016, richFx);
  assert.equal(pouBufRt.state.queuedDir, 'up', 'Blocked Up tap queues corner-turn direction');
  pouBufRt.state.px = 3;
  pouBufRt.state.repeatTimer = 0.05;
  ARCADE_ENGINES.poussin.step(pouBufRt, emptyInput(), 0.016, richFx);
  assert.equal(pouBufRt.state.py, 4, 'Queued Up turn executes automatically once tile opens');

  // Poussin: feather shield save fires fx.shield and Chili boss hit fires fx.bossHit
  const shieldCallsBeforePou = shieldCalls;
  const bossHitsBeforePou = bossHitCalls;
  pouBufRt.state.featherShield = 1;
  pouBufRt.state.px = pouBufRt.state.fox.x;
  pouBufRt.state.py = pouBufRt.state.fox.y;
  ARCADE_ENGINES.poussin.step(pouBufRt, emptyInput(), 0.016, richFx);
  assert.ok(shieldCalls > shieldCallsBeforePou, 'Poussin feather shield save should invoke fx.shield');

  pouBufRt.state.bossFox = { x: 4, y: 4, dx: 1, dy: 0, hp: 2, maxHp: 2, stepTimer: 0.5, stunTimer: 0 };
  pouBufRt.state.chiliTimer = 4;
  pouBufRt.state.px = 4;
  pouBufRt.state.py = 4;
  ARCADE_ENGINES.poussin.step(pouBufRt, emptyInput(), 0.016, richFx);
  assert.ok(bossHitCalls > bossHitsBeforePou, 'Poussin non-lethal bossFox hit should invoke fx.bossHit');
});

test('music games expand playable song catalogs and poussin mazes 1-4 remain BFS-solvable', () => {
  assert.ok(PONEY_SONGS.length >= 8, `Expected >= 8 poney songs, got ${PONEY_SONGS.length}`);
  assert.ok(PERROQUET_SONGS.length >= 8, `Expected >= 8 perroquet songs, got ${PERROQUET_SONGS.length}`);
  for (const song of PONEY_SONGS) {
    assert.ok(song.notes.length >= 6, `Poney song ${song.title} must have >= 6 notes`);
    for (const st of song.notes) {
      assert.ok(st.lane >= 0 && st.lane <= 2);
      assert.ok(st.freq > 100);
    }
  }
  for (const song of PERROQUET_SONGS) {
    assert.ok(song.steps.length >= 5, `Perroquet song ${song.title} must have >= 5 steps`);
    for (const st of song.steps) {
      assert.ok(st.bird >= 0 && st.bird <= 3);
      assert.ok(st.freq > 100);
    }
  }

  // Advance Poussin through mazes 1, 2, 3, 4 and verify BFS reachability from start to hen and all seeds
  const pou = ARCADE_ENGINES.poussin.createInitial();
  for (let lvl = 1; lvl <= 4; lvl++) {
    const s = pou.state;
    const brambleSet = new Set((s.brambleTiles ?? []).map((b: { x: number; y: number }) => `${b.x},${b.y}`));
    const visited = new Set<string>();
    const queue: Array<[number, number]> = [[s.px, s.py]];
    visited.add(`${s.px},${s.py}`);
    while (queue.length > 0) {
      const [cx, cy] = queue.shift()!;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = cx + dx;
        const ny = cy + dy;
        const k = `${nx},${ny}`;
        if (nx >= 0 && nx < s.cols && ny >= 0 && ny < s.rows && !s.walls.has(k) && !brambleSet.has(k) && !visited.has(k)) {
          visited.add(k);
          queue.push([nx, ny]);
        }
      }
    }
    assert.ok(visited.has(`${s.henX},${s.henY}`), `Poussin maze ${lvl} hen must be reachable`);
    for (const sd of s.seeds) {
      assert.ok(visited.has(`${sd.x},${sd.y}`), `Poussin maze ${lvl} seed (${sd.x},${sd.y}) must be reachable`);
    }
    if (lvl >= 3) assert.ok(s.weasel, `Poussin maze ${lvl} unlocks agile weasel monster`);
    // Step onto hen to advance to next maze
    s.px = s.henX;
    s.py = s.henY;
    ARCADE_ENGINES.poussin.step(pou, emptyInput(), 0.016, fx);
  }
});

test('all arcade engines unlock level 2-4 companions, obstacles, and monsters cleanly', () => {
  // Dragon Lv3+: spawns Baby Dragon embers, Lava Geysers & Fire Imps
  const drg = ARCADE_ENGINES.dragon.createInitial();
  drg.score = 1300;
  for (let i = 0; i < 120; i++) ARCADE_ENGINES.dragon.step(drg, emptyInput(), 0.016, fx);
  assert.ok(drg.level >= 3);
  assert.ok((drg.state.imps ?? []).length >= 1, 'Dragon level 3 spawns Fire Imp monster');

  // Licorne Lv3+: spawns Fairy Butterfly regen, Whirlpools & Shadow Crows
  const lic = ARCADE_ENGINES.licorne.createInitial();
  lic.score = 1300;
  for (let i = 0; i < 10; i++) ARCADE_ENGINES.licorne.step(lic, emptyInput(), 0.016, fx);
  assert.ok(lic.level >= 3);
  assert.ok((lic.state.shadowCrows ?? []).length >= 1, 'Licorne level 3 spawns Shadow Crow');

  // Chouette Lv3+: spawns 2nd hawk & brambles
  const cho = ARCADE_ENGINES.chouette.createInitial();
  cho.state.catches = 8;
  ARCADE_ENGINES.chouette.step(cho, emptyInput(), 0.016, fx);
  assert.equal(cho.level, 3);
  assert.ok(cho.state.hawks.length >= 2, 'Chouette level 3 adds 2nd rival hawk');

  // Ours Lv3+: spawns Drifting Logs & Leaping Pikes
  const ours = ARCADE_ENGINES.ours.createInitial();
  ours.score = 1100;
  for (let i = 0; i < 130; i++) ARCADE_ENGINES.ours.step(ours, emptyInput(), 0.016, fx);
  assert.ok(ours.level >= 3);

  // Baleine Fosse 3: spawns Anglerfish stunned by Sonar
  const bal = ARCADE_ENGINES.baleine.createInitial();
  for (let f = 0; f < 2; f++) {
    bal.state.calves.forEach((c: { rescued: boolean }) => {
      c.rescued = true;
    });
    bal.state.boss = null;
    ARCADE_ENGINES.baleine.step(bal, emptyInput(), 0.016, fx);
  }
  assert.equal(bal.level, 3);
  assert.ok((bal.state.anglers ?? []).length >= 1, 'Baleine Trench 3 spawns Anglerfish monster');
  const ang = bal.state.anglers![0];
  bal.state.sonarCooldown = 0;
  bal.state.x = ang.x + 35;
  bal.state.y = ang.y;
  ARCADE_ENGINES.baleine.step(bal, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.ok(ang.stunTimer > 2, 'Sonar pulse stuns Anglerfish monster');

  // Chat Lv3+: spawns Crow & Electric Spark Pads
  const chat = ARCADE_ENGINES.chat.createInitial();
  for (let n = 0; n < 2; n++) {
    chat.state.mice.forEach((m: { alive: boolean }) => {
      m.alive = false;
    });
    chat.state.boss = null;
    ARCADE_ENGINES.chat.step(chat, emptyInput(), 0.016, fx);
  }
  assert.equal(chat.level, 3);
  assert.ok(chat.state.crow, 'Chat Night 3 spawns patrolling Crow');
  assert.ok((chat.state.sparkPads ?? []).length >= 1, 'Chat Night 3 spawns Electric Spark Pads');

  // Lion Lv3+: spawns Swooping Vulture scared by Roar
  const lion = ARCADE_ENGINES.lion.createInitial();
  lion.score = 1300;
  ARCADE_ENGINES.lion.step(lion, emptyInput(), 0.016, fx);
  assert.ok(lion.state.vulture, 'Lion level 3 spawns Swooping Vulture');
  lion.state.roarCooldown = 0;
  lion.state.vulture!.x = lion.state.x + 40;
  lion.state.vulture!.y = lion.state.y;
  ARCADE_ENGINES.lion.step(lion, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.ok(lion.state.vulture!.stunned > 2, 'Roar scares away Swooping Vulture');

  // Chien Lv3+: spawns Hedgehog stunned by Flairer
  const chien = ARCADE_ENGINES.chien.createInitial();
  for (let s = 0; s < 2; s++) {
    chien.state.bones.forEach((b: { dug: boolean }) => {
      b.dug = true;
    });
    chien.state.boss = null;
    ARCADE_ENGINES.chien.step(chien, emptyInput(), 0.016, fx);
  }
  assert.equal(chien.level, 3);
  assert.ok((chien.state.hedgehogs ?? []).length >= 1, 'Chien Sector 3 spawns Hedgehog monster');

  // Dauphin & Pingouin Lv3+: spawn Pufferfish / Seagull
  const dau = ARCADE_ENGINES.dauphin.createInitial();
  dau.score = 1500;
  ARCADE_ENGINES.dauphin.step(dau, emptyInput(), 0.016, fx);
  assert.ok((dau.state.puffers ?? []).length >= 1, 'Dauphin level 3 spawns Pufferfish');

  const pin = ARCADE_ENGINES.pingouin.createInitial();
  pin.score = 1100;
  ARCADE_ENGINES.pingouin.step(pin, emptyInput(), 0.016, fx);
  assert.ok((pin.state.seagulls ?? []).length >= 1, 'Pingouin level 3 spawns Seagull');
});

test('level 2+ companions actively assist players across genres and all engines stay stable at level 2', () => {
  // 1. Capybara: Duckling melts nearby falling ice cubes
  const capy = ARCADE_ENGINES.capybara.createInitial();
  capy.level = 2;
  capy.state.duckMeltCooldown = 0;
  capy.state.duckX = 360;
  capy.state.iceCubes = [{ x: 375, y: 440, vx: 0, vy: 40 }];
  ARCADE_ENGINES.capybara.step(capy, emptyInput(), 0.016, fx);
  assert.equal(capy.state.iceCubes!.length, 0, 'Duckling melts falling ice cube in reach');
  assert.ok(capy.score >= 80);

  // 2. Perroquet: Toucan pops falling coconut on cooldown
  const per = ARCADE_ENGINES.perroquet.createInitial();
  per.level = 3;
  per.state.toucanCooldown = 0;
  per.state.toucanX = 300;
  per.state.toucanY = 180;
  per.state.coconuts = [{ x: 310, y: 210, vy: 40 }];
  ARCADE_ENGINES.perroquet.step(per, emptyInput(), 0.016, fx);
  assert.equal(per.state.coconuts!.length, 0, 'Toucan pops falling coconut');

  // 3. Chat: Kitten dashes to catch nearby mouse (away from Cat itself)
  const chat = ARCADE_ENGINES.chat.createInitial();
  chat.level = 2;
  chat.state.x = 180;
  chat.state.y = 540;
  chat.state.kitten = { x: 300, y: 540, facing: 1, cooldown: 0, trail: [], dashing: false };
  chat.state.mice = [
    { x: 325, y: 530, vx: 0, minX: 200, maxX: 500, alive: true, golden: false },
    { x: 650, y: 160, vx: 0, minX: 500, maxX: 680, alive: true, golden: false },
  ];
  ARCADE_ENGINES.chat.step(chat, emptyInput(), 0.016, fx);
  assert.equal(chat.state.mice[0].alive, false, 'Kitten chases and catches nearby mouse');

  // 4. Chien: Puppy digs revealed bone within close proximity
  const chien = ARCADE_ENGINES.chien.createInitial();
  chien.level = 2;
  chien.state.x = 100;
  chien.state.y = 100;
  chien.state.puppy = { x: 240, y: 300, barkTimer: 2, digCooldown: 0, assist: null };
  chien.state.bones = [
    { x: 250, y: 300, revealedTimer: 2, dug: false, golden: false },
    { x: 600, y: 500, revealedTimer: 0, dug: false, golden: false },
  ];
  ARCADE_ENGINES.chien.step(chien, emptyInput(), 0.016, fx);
  assert.equal(chien.state.bones[0].dug, true, 'Puppy digs revealed bone within 42px');

  // 5. Lion: Lioness intercepts threatening hyena
  const lion = ARCADE_ENGINES.lion.createInitial();
  lion.score = 600;
  lion.level = 2;
  lion.state.lionessCooldown = 0;
  lion.state.hyenas = [{ x: 420, y: 320, speed: 40, scared: false, vx: 0, vy: 0 }];
  ARCADE_ENGINES.lion.step(lion, emptyInput(), 0.016, fx);
  assert.equal(lion.state.hyenas[0].scared, true, 'Lioness intercepts threatening hyena');

  // 6. Cheval: Foal absorbs mud puddle slowdown on cooldown
  const chev = ARCADE_ENGINES.cheval.createInitial();
  chev.level = 2;
  chev.state.y = 470;
  chev.state.foalMudCooldown = 0;
  chev.state.obstacles = [{ x: 165, kind: 'mud', hit: false }];
  ARCADE_ENGINES.cheval.step(chev, emptyInput(), 0.016, fx);
  assert.ok((chev.state.foalMudCooldown ?? 0) > 2, 'Foal absorbs mud puddle slowdown');

  // 7. Dauphin: Sea Turtle shield blocks jellyfish sting
  const dau = ARCADE_ENGINES.dauphin.createInitial();
  dau.score = 700;
  dau.level = 2;
  dau.state.turtleShieldCooldown = 0;
  dau.state.jellies = [{ x: dau.state.x, y: dau.state.y }];
  const dauLives = dau.lives;
  ARCADE_ENGINES.dauphin.step(dau, emptyInput(), 0.016, fx);
  assert.equal(dau.lives, dauLives, 'Sea Turtle blocks jellyfish hit without life loss');

  // 8. Pingouin: Baby Seal shatters blocking ice boulder
  const pin = ARCADE_ENGINES.pingouin.createInitial();
  pin.score = 500;
  pin.level = 2;
  pin.state.sealSmashCooldown = 0;
  pin.state.sealX = pin.state.x + 56;
  pin.state.boulders = [{ x: pin.state.x + 56, y: pin.state.y + 10, r: 22 }];
  ARCADE_ENGINES.pingouin.step(pin, emptyInput(), 0.016, fx);
  assert.ok((pin.state.sealSmashCooldown ?? 0) > 4 && pin.state.boulders![0].y < 0, 'Baby Seal shatters blocking ice boulder');

  // 9. Dragon: Baby Dragon intercepts enemy ember
  const drg = ARCADE_ENGINES.dragon.createInitial();
  drg.score = 600;
  drg.level = 2;
  drg.state.babyCooldown = 0;
  drg.state.babyX = 300;
  drg.state.babyY = 400;
  drg.state.enemyEmbers = [{ x: 315, y: 405, vx: 0, vy: 50 }];
  ARCADE_ENGINES.dragon.step(drg, emptyInput(), 0.016, fx);
  assert.equal(drg.state.enemyEmbers!.length, 0, 'Baby Dragon intercepts nearby enemy ember');

  // 10. Licorne: Fairy Butterfly purifies storm cloud
  const lic = ARCADE_ENGINES.licorne.createInitial();
  lic.score = 600;
  lic.level = 2;
  lic.state.fairyZapCooldown = 0;
  lic.state.fairyX = 200;
  lic.state.fairyY = 250;
  lic.state.clouds = [{ x: 180, y: 250, w: 100, storm: true }];
  ARCADE_ENGINES.licorne.step(lic, emptyInput(), 0.016, fx);
  assert.equal(lic.state.clouds[0].storm, false, 'Fairy Butterfly purifies storm cloud');

  // 11. Chouette: Firefly stuns nearby hawk
  const cho = ARCADE_ENGINES.chouette.createInitial();
  cho.state.catches = 4;
  cho.level = 2;
  cho.state.fireflyStunCooldown = 0;
  cho.state.fireflyX = 220;
  cho.state.fireflyY = 220;
  cho.state.hawks = [{ x: 250, y: 220, vx: 0, stunTimer: 0 }];
  ARCADE_ENGINES.chouette.step(cho, emptyInput(), 0.016, fx);
  assert.ok(cho.state.hawks[0].stunTimer > 2, 'Firefly stuns rival hawk');

  // 12. Ours: Bear cub bats away drifting log
  const ours = ARCADE_ENGINES.ours.createInitial();
  ours.score = 500;
  ours.level = 2;
  ours.state.cubLogCooldown = 0;
  ours.state.rockIdx = 2;
  ours.state.logs = [{ rockIdx: 1, y: 380, vy: 50, broken: false }];
  ARCADE_ENGINES.ours.step(ours, emptyInput(), 0.016, fx);
  assert.equal(ours.state.logs!.length, 0, 'Bear cub bats away drifting log');

  // 13. Poussin: Rooster saves chick on predator touch when shield = 0
  const pou = ARCADE_ENGINES.poussin.createInitial();
  pou.level = 2;
  pou.state.roosterSaveCooldown = 0;
  pou.state.featherShield = 0;
  pou.state.px = pou.state.fox.x;
  pou.state.py = pou.state.fox.y;
  const pouLives = pou.lives;
  ARCADE_ENGINES.poussin.step(pou, emptyInput(), 0.016, fx);
  assert.equal(pou.lives, pouLives, 'Protector Rooster saves chick life on cooldown');
  assert.ok(pou.state.fox.stunTimer > 2, 'Rooster intervention stuns fox');

  // 14. All 15 engines survive 1.5s at level 2 without NaN or crashes
  for (const [id, engine] of Object.entries(ARCADE_ENGINES)) {
    const rt = engine.createInitial();
    rt.level = 2;
    for (let i = 0; i < 90; i++) {
      engine.step(rt, emptyInput(), 1 / 60, fx);
    }
    assert.ok(Number.isFinite(rt.score), `${id} level 2 score remains finite`);
  }
});

test('difficulty balance tightens overly easy games and eases punishing hazards', () => {
  // 1. Chien: tighter 58s initial clock
  const chienLo = ARCADE_ENGINES.chien.createInitial();
  assert.equal(chienLo.state.timer, 58, 'Chien should start with 58s clock');
  chienLo.score = 350;
  chienLo.state.timer = 0.01;
  ARCADE_ENGINES.chien.step(chienLo, emptyInput(), 0.05, fx);
  assert.equal(chienLo.status, 'gameover', 'Chien ends in gameover at timeout');

  // 2. Lion: starts with 2 hyenas and Lv.2 boss spawns with 4 HP
  const lion = ARCADE_ENGINES.lion.createInitial();
  assert.equal(lion.state.hyenas.length, 2, 'Lion should start Level 1 with 2 hyenas');
  lion.score = 600;
  ARCADE_ENGINES.lion.step(lion, emptyInput(), 0.016, fx);
  assert.equal(lion.state.boss?.hp, 4, 'Lion Alpha Boss spawns with 4 HP');

  // 3. Chouette: 62s timer, missed floor dive costs 2s
  const cho = ARCADE_ENGINES.chouette.createInitial();
  assert.equal(cho.state.timer, 62, 'Chouette should start with 62s clock');
  cho.state.x = 360;
  cho.state.y = 550;
  cho.state.preys = [{ x: 100, alive: true, golden: false, rustlePhase: 0 }];
  ARCADE_ENGINES.chouette.step(cho, emptyInput(), 0.016, fx);
  assert.ok(cho.state.timer < 60.1, 'Chouette missed floor dive deducts 2s');

  cho.score = 300;
  cho.state.timer = 0.01;
  ARCADE_ENGINES.chouette.step(cho, emptyInput(), 0.05, fx);
  assert.equal(cho.status, 'gameover', 'Chouette ends in gameover at timeout');

  // 4. Cheval: Galop (gait 2) gradually drains stamina even at Level 1
  const cheval = ARCADE_ENGINES.cheval.createInitial();
  assert.equal(cheval.state.gait, 2);
  for (let i = 0; i < 60; i++) {
    ARCADE_ENGINES.cheval.step(cheval, emptyInput(), 1 / 60, fx);
  }
  assert.ok(cheval.state.stamina < 100, 'Cheval Galop drains stamina over 1s');

  // 5. Baleine: 4 lives & Level 2 mines drift horizontally
  const baleine = ARCADE_ENGINES.baleine.createInitial();
  assert.equal(baleine.lives, 4, 'Baleine starts with 4 lives');
  baleine.score = 600;
  baleine.level = 2;
  baleine.state.mines = [{ x: 300, y: 240 }];
  baleine.state.time = 0;
  ARCADE_ENGINES.baleine.step(baleine, emptyInput(), 0.25, fx);
  assert.notEqual(baleine.state.mines[0].x, 300, 'Baleine Level 2+ mines gently drift');

  // 6. Poney: note-vs-thorn prioritization catches valid note before distant thorn
  const poney = ARCADE_ENGINES.poney.createInitial();
  poney.state.cues = [
    {
      lane: 0,
      y: 405, // 53px away (> 44px thorn window, < 78px note window)
      freq: 523.25,
      holdSec: 0,
      holdLength: 0,
      holding: false,
      holdTime: 0,
      hit: false,
      missed: false,
      kind: 'thorn',
    },
    {
      lane: 0,
      y: 458,
      freq: 523.25,
      holdSec: 0,
      holdLength: 0,
      holding: false,
      holdTime: 0,
      hit: false,
      missed: false,
      kind: 'normal',
    },
  ];
  const poneyLives = poney.lives;
  ARCADE_ENGINES.poney.step(poney, { ...emptyInput(), justLeft: true }, 0.016, fx);
  assert.equal(poney.lives, poneyLives, 'Poney should prioritize normal cue over thorn');
  assert.ok(poney.score > 0, 'Normal note cue awards points');
  assert.equal(poney.state.cues.length, 1, 'Normal cue was hit and cleared, leaving only untouched thorn');
  assert.equal(poney.state.cues[0].kind, 'thorn');

  // 7. Capybara: Lv.4 tall stack (15 items) remains controllable with slight tilt
  const capy = ARCADE_ENGINES.capybara.createInitial();
  while (capy.state.stack.length < 15) {
    capy.state.stack.push({ kind: 'yuzu', offsetX: 0 });
  }
  capy.state.tiltAngle = 0.08;
  capy.state.falling = [];
  for (let i = 0; i < 30; i++) {
    ARCADE_ENGINES.capybara.step(capy, emptyInput(), 1 / 60, fx);
  }
  assert.equal(capy.status, 'playing');
  assert.equal(capy.lives, capy.maxLives, 'Capybara tall stack does not unfairly topple in 0.5s');

  // 8. Dragon: Lv.2 boss spawns with moderated 16 HP
  const dragon = ARCADE_ENGINES.dragon.createInitial();
  dragon.score = 650;
  ARCADE_ENGINES.dragon.step(dragon, emptyInput(), 0.016, fx);
  assert.equal(dragon.state.boss?.hp, 16, 'Dragon Lv.2 Magma King spawns with 16 HP');

  // 9. Progression thresholds reflect tuned difficulty
  assert.equal(computeStarsForScore('chien', 400), 0);
  assert.equal(computeStarsForScore('chien', 550), 1);
  assert.equal(computeStarsForScore('chouette', 500), 1);
});

test('dragon narrows cavern, boosts speed & radius, extends durations, and stacks multiple weapons', () => {
  // 1. Faster dragon speed + tighter cavern walls [128, 592]
  const drg = ARCADE_ENGINES.dragon.createInitial();
  const x0 = drg.state.x;
  ARCADE_ENGINES.dragon.step(drg, { ...emptyInput(), right: true }, 0.1, fx);
  assert.ok(drg.state.x - x0 >= 54, 'Dragon moves swiftly (>= 540 px/s base speed)');

  drg.state.x = 590;
  for (let i = 0; i < 10; i++) {
    ARCADE_ENGINES.dragon.step(drg, { ...emptyInput(), right: true }, 0.05, fx);
  }
  assert.equal(drg.state.x, 592, 'Dragon corridor is clamped cleanly at right cavern wall');

  drg.state.spawnTimer = 0.01;
  ARCADE_ENGINES.dragon.step(drg, emptyInput(), 0.05, fx);
  const newestThreat = drg.state.threats[drg.state.threats.length - 1];
  assert.ok(
    newestThreat.x >= 145 && newestThreat.x <= 575,
    'Spawned threats stay inside the narrowed cavern corridor',
  );

  // 2. Longer initial duration (24s), stacking timer up to 48s, and simultaneous multi-weapon stacking
  const stack = ARCADE_ENGINES.dragon.createInitial();
  stack.state.bonuses = [{ x: stack.state.x, y: stack.state.y, vy: 0, kind: 'triple' }];
  ARCADE_ENGINES.dragon.step(stack, emptyInput(), 0.016, fx);
  assert.ok(stack.state.weaponTimer >= 23.9, 'Initial weapon power lasts ~24s');

  stack.state.bonuses = [{ x: stack.state.x, y: stack.state.y, vy: 0, kind: 'triple' }];
  ARCADE_ENGINES.dragon.step(stack, emptyInput(), 0.016, fx);
  assert.equal(stack.state.weaponLevel, 2);
  assert.ok(stack.state.weaponTimer >= 41, 'Matching weapon stack adds +18s up to 48s');

  stack.state.bonuses = [{ x: stack.state.x, y: stack.state.y, vy: 0, kind: 'phoenix' }];
  ARCADE_ENGINES.dragon.step(stack, emptyInput(), 0.016, fx);
  assert.equal(stack.state.weaponMode, 'phoenix');
  assert.equal(stack.state.weaponLevel, 2, 'Switching weapon preserves accumulated weaponLevel');
  assert.deepEqual(stack.state.extraWeapons, ['triple'], 'Previous weapon stacks into extraWeapons');
  assert.equal(stack.state.powerStacks, 3, 'Each orb pickup stacks permanent Dragon power');

  stack.state.fireCooldown = 0;
  stack.state.fireballs = [];
  ARCADE_ENGINES.dragon.step(stack, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.ok(
    stack.state.fireballs.some((f: { kind: string }) => f.kind === 'phoenix') &&
      stack.state.fireballs.some((f: { kind: string }) => f.kind === 'triple'),
    'Dragon fires both main and stacked extra weapon projectiles simultaneously',
  );

  // 3. Permanent powerStacks widens Normal shot radius and adds twin side embers once >= 3
  stack.state.weaponTimer = 0;
  stack.state.weaponMode = 'normal';
  stack.state.extraWeapons = [];
  stack.state.fireCooldown = 0;
  stack.state.fireballs = [];
  ARCADE_ENGINES.dragon.step(stack, { ...emptyInput(), justAction: true }, 0.016, fx);
  assert.equal(stack.state.fireballs.length, 3, 'Normal mode with powerStacks >= 3 fires twin helper embers');
  assert.ok(stack.state.fireballs[0].radius >= 16, 'Power stacks permanently widen shot radius');

  // 4. Lightning homes toward Fire Imps as well as threats
  const light = ARCADE_ENGINES.dragon.createInitial();
  light.state.weaponMode = 'lightning';
  light.state.weaponTimer = 10;
  light.state.threats = [];
  light.state.imps = [{ x: 520, y: 180, vx: 0, vy: 0, hp: 2, shootTimer: 2 }];
  ARCADE_ENGINES.dragon.step(light, { ...emptyInput(), justAction: true }, 0.016, fx);
  for (let i = 0; i < 6; i++) {
    ARCADE_ENGINES.dragon.step(light, emptyInput(), 0.02, fx);
  }
  assert.ok(light.state.fireballs[0].vx > 80, 'Lightning seeks Fire Imp even when no falling threats exist');
});



test('poney : jamais plus de 2 notes ensemble avant les niveaux avancés (deux doigts sur téléphone)', () => {
  for (const level of [3, 4, 5]) {
    const rt = ARCADE_ENGINES.poney.createInitial();
    let most = 0;
    for (let i = 0; i < 6000; i++) {
      rt.level = level;
      rt.lives = 99;
      ARCADE_ENGINES.poney.step(rt, emptyInput(), 0.016, stubFx());
      // notes apparues ensemble : toutes encore tout en haut des pistes
      const fresh = rt.state.cues.filter((c: { y: number; hit: boolean; missed: boolean }) => !c.hit && !c.missed && c.y < 124);
      most = Math.max(most, fresh.length);
    }
    assert.ok(most <= 2, `niveau ${level} : ${most} notes ensemble`);
    assert.ok(level < 4 || most === 2, `niveau ${level} : les accords à deux notes restent`);
  }
});

test('plein écran : sur téléphone le terrain est agrandi et l’animal reste entre le bandeau et les touches', () => {
  for (const [id, engine] of Object.entries(ARCADE_ENGINES)) {
    const rhythm = engine.controlScheme === 'rhythm-4';
    const side = rhythm ? 200 : 0;
    const screens = [
      { name: 'portrait', w: 390, h: 760, pad: { top: 92, right: 0, bottom: rhythm ? 76 : UNDER_CONTROLS, left: 0 } },
      { name: 'paysage', w: 800, h: 360, pad: { top: 52, right: side, bottom: 0, left: side } },
    ];
    for (const { name, w, h, pad } of screens) {
      const before = Math.min((w - 16) / 720, (h - pad.top - (name === 'portrait' ? 125 : 0) - 12) / 640);
      const state = engine.createInitial().state;
      const free = typeof state.x === 'number' && id !== 'dauphin' && id !== 'pingouin';
      for (const x of free ? [128, 360, 592] : [state.x]) {
        for (const y of typeof state.y === 'number' && id !== 'pingouin' ? [80, 320, 550] : [state.y]) {
          const v = computeView(id as NonKoalaAnimalId, { ...state, x, y }, w, h, pad);
          assert.ok(v.s >= before * 1.2, `${id} ${name} : échelle ${v.s.toFixed(2)} contre ${before.toFixed(2)}`);
          if (x !== undefined) {
            const sx = v.ox + x * v.s;
            assert.ok(sx >= pad.left && sx <= w - pad.right, `${id} ${name} : animal caché en x (${sx})`);
          }
          if (y !== undefined) {
            const sy = v.oy + y * v.s;
            // debout, jamais sous le joystick (118 px + 12 de marge)
            assert.ok(sy >= pad.top && sy <= h - (name === 'portrait' && free ? 125 : pad.bottom), `${id} ${name} : animal caché en y (${sy})`);
          }
        }
      }
    }
  }
});

test('plein écran : en paysage, un boss placé en haut reste visible sous le bandeau', () => {
  const pad = { top: 52, right: 0, bottom: 0, left: 0 };
  for (const [id, y] of [['dragon', 420], ['pingouin', 470]] as const) {
    const v = computeView(id, { x: 360, y, boss: { x: 360, y: 112, hp: 3 } }, 800, 360, pad);
    assert.ok(v.oy + 112 * v.s >= pad.top + 40, `${id} : boss caché`);
    assert.ok(v.oy + y * v.s <= 360 - 20, `${id} : animal caché`);
  }
});

test('poney : on choisit sa musique et son niveau ; le niveau 1 reste sans ronces ni accords, le niveau 6 va jusqu’à 3 notes', () => {
  for (const [level, thorns, most] of [[1, false, 1], [3, true, 2], [6, true, 3]] as const) {
    let sawThorn = false;
    let sawMost = 0;
    for (let run = 0; run < 40; run++) {
      const rt = startLevel(ARCADE_ENGINES.poney, level, 4);
      assert.equal(rt.state.songIdx, 4);
      for (let i = 0; i < 6000 && !levelDone(ARCADE_ENGINES.poney, rt, level); i++) {
        rt.lives = 99;
        ARCADE_ENGINES.poney.step(rt, emptyInput(), 0.016, stubFx());
        const fresh = rt.state.cues.filter((c: { y: number }) => c.y < 124);
        sawMost = Math.max(sawMost, fresh.length);
        sawThorn ||= fresh.some((c: { kind: string }) => c.kind === 'thorn');
        assert.equal(new Set(fresh.map((c: { lane: number }) => c.lane)).size, fresh.length, 'une seule note par piste');
      }
      assert.equal(levelDone(ARCADE_ENGINES.poney, rt, level), true, 'la musique a une fin');
      assert.equal(rt.state.songIdx, 4, 'la musique choisie reste la même');
    }
    assert.equal(sawThorn, thorns, `niveau ${level} : ronces`);
    assert.ok(sawMost <= most && (level === 3 || sawMost === most), `niveau ${level} : ${sawMost} notes ensemble`);
  }
});

test('dragon, niveaux 7 à 20 : tous les boss viennent, et leurs défenses tiennent', () => {
  const eng = ARCADE_ENGINES.dragon;
  for (let level = 7; level <= 20; level++) {
    const rt = startLevel(eng, level);
    const met: string[] = [];
    for (let i = 0; i < 60 * 200 && !levelDone(eng, rt, level); i++) {
      rt.lives = 5;
      rt.state.eggsRemaining = 5;
      if (rt.state.boss && met.length < rt.state.bossesSeen) {
        met.push(rt.state.boss.kind);
        rt.state.boss = null;
      }
      eng.step(rt, emptyInput(), 1 / 60, fx);
    }
    assert.deepEqual(met, DRAGON_BOSSES[level], `niveau ${level}`);
    assert.equal(levelDone(eng, rt, level), true, `niveau ${level} : il a une fin`);
  }
  const hit = (boss: object) => {
    const rt = startLevel(eng, 9);
    rt.state.boss = { x: 360, y: 112, vx: 0, hp: 20, maxHp: 20, fireTimer: 9, invuln: 0, trick: 9, ...boss };
    rt.state.fireballs = [{ x: 360, y: 112, vx: 0, vy: 0, kind: 'plasma', damage: 5, pierce: 0, radius: 10 }];
    eng.step(rt, emptyInput(), 0.001, fx);
    return rt.state.boss;
  };
  assert.equal(hit({}).hp, 15, 'niveaux 1 à 6 : le Roi Magma prend tout');
  assert.equal(hit({ kind: 'magma' }).hp, 18);
  assert.equal(hit({ kind: 'magma', invuln: 0.1 }).hp, 20, 'une rafale compte pour un coup');
  assert.equal(hit({ kind: 'pierre' }).hp, 19, 'la pierre arrête les gros tirs');
  assert.equal(hit({ kind: 'ombre', blink: 0.5 }).hp, 20, 'invisible : rien ne le touche');
  const queen = hit({ kind: 'glace', guard: 3 });
  assert.deepEqual([queen.hp, queen.guard], [20, 2], 'la bulle d’abord');
});

test('ours : 3 rochers, et un saumon reste en l’air au moins 2 secondes à portée de patte', () => {
  const rt = startLevel(ARCADE_ENGINES.ours, 1);
  const seen = new Map<object, number>();
  let top = 999;
  for (let i = 0; i < 60 * 20; i++) {
    ARCADE_ENGINES.ours.step(rt, emptyInput(), 1 / 60, fx);
    for (const f of rt.state.salmonList) {
      assert.ok(f.rockIdx >= 0 && f.rockIdx <= 2);
      assert.notEqual(f.kind, 'crab', 'pas de crabe au niveau 1');
      top = Math.min(top, f.y);
      if (f.telegraph <= 0 && f.y > 175 && f.y < 475) seen.set(f, (seen.get(f) ?? 0) + 1 / 60);
    }
  }
  assert.ok(Math.max(...seen.values()) >= 2 && top < 250 && top > 175, `${top}`);
});

test('niveaux : chaque jeu démarre au niveau choisi, vies pleines, et le niveau a une fin', () => {
  for (const engine of Object.values(ARCADE_ENGINES)) {
    const { hints, goal, clear } = GAME_LEVELS[engine.id as NonKoalaAnimalId];
    assert.equal(hints.length, engine.id === 'dragon' ? 20 : 6);
    for (let level = 1; level <= hints.length; level++) {
      const at = `${engine.id} niveau ${level}`;
      const rt = startLevel(engine, level);
      assert.equal(rt.level, level, at);
      assert.equal(rt.status, 'playing', at);
      assert.equal(rt.lives, rt.maxLives, at);
      assert.equal(rt.score, 0, at);
      assert.equal(levelDone(engine, rt, level), false, `${at} : pas gagné d'avance`);
      for (let i = 0; i < 60; i++) engine.step(rt, emptyInput(), 1 / 60, fx);
      assert.equal(rt.level, level, `${at} : le niveau ne bouge pas tout seul`);
      if (goal) {
        assert.ok(goal.target(level) >= goal.target(1) && Number.isFinite(rt.goal), at);
      } else if (clear) {
        clear(rt.state);
        engine.step(rt, emptyInput(), 1 / 60, fx);
        assert.equal(levelDone(engine, rt, level), true, `${at} : tableau fini = niveau gagné`);
      }
    }
  }
  const rt = startLevel(ARCADE_ENGINES.dragon, 2);
  rt.state.time = 9999;
  rt.state.boss = { hp: 1 };
  assert.equal(levelDone(ARCADE_ENGINES.dragon, rt, 2), false, 'il faut aussi vaincre le boss');
  rt.state.boss = null;
  assert.equal(levelDone(ARCADE_ENGINES.dragon, rt, 2), true);
  assert.equal(victoryStars(rt), 3);
  rt.lives = 1;
  assert.equal(victoryStars(rt), 1);
});

test('poney : deux doigts posés sur deux pistes comptent tous les deux', () => {
  const rt = ARCADE_ENGINES.poney.createInitial();
  const cue = { ...rt.state.cues[0], y: 458, holdSec: 1, holdLength: 100 };
  rt.state.cues = [{ ...cue, lane: 0 }, { ...cue, lane: 2 }];
  ARCADE_ENGINES.poney.step(rt, { ...emptyInput(), tapXs: [204, 516], heldXs: [204, 516] }, 0.016, stubFx());
  ARCADE_ENGINES.poney.step(rt, { ...emptyInput(), heldXs: [204, 516] }, 0.016, stubFx());
  assert.deepEqual(rt.state.cues.slice(0, 2).map((c: { holding: boolean }) => c.holding), [true, true]);
});

test('dragon : le Roi Magma prévient, fonce sur le dragon puis remonte ; s’écarter suffit à l’éviter', () => {
  for (const dodge of [false, true]) {
    const rt = ARCADE_ENGINES.dragon.createInitial();
    rt.score = 600;
    const phases = new Set<string>();
    let lowest = 0;
    let hits = 0;
    for (let i = 0; i < 60 * 9; i++) {
      rt.state.threats = [];
      rt.state.fireballs = [];
      rt.state.enemyEmbers = [];
      const phase = rt.state.boss?.charge?.phase;
      if (phase) phases.add(phase);
      if (phase === 'wait' || !phase) rt.state.x = 360;
      const before = rt.lives;
      ARCADE_ENGINES.dragon.step(rt, { ...emptyInput(), left: dodge && phase === 'warn' }, 1 / 60, stubFx());
      hits += before - rt.lives;
      lowest = Math.max(lowest, rt.state.boss?.y ?? 0);
    }
    assert.deepEqual([...phases].sort(), ['back', 'dive', 'wait', 'warn']);
    assert.ok(lowest > 400, `il descend jusqu’au dragon (${lowest})`);
    assert.equal(hits, dodge ? 0 : 1);
  }
});

test('dragon : cumul de pouvoirs limité, doigt posé = tir continu', () => {
  const rt = ARCADE_ENGINES.dragon.createInitial();
  const s = rt.state;
  for (let k = 0; k < 8; k++) {
    for (const kind of ['speed', 'firerate', 'orb', 'triple', 'phoenix', 'plasma']) {
      s.bonuses = [{ x: s.x, y: s.y, vy: 0, kind }];
      ARCADE_ENGINES.dragon.step(rt, emptyInput(), 0.001, stubFx());
    }
    s.bonuses = [{ x: s.x, y: s.y, vy: 0, kind: 'plasma' }];
    ARCADE_ENGINES.dragon.step(rt, emptyInput(), 0.001, stubFx());
  }
  assert.deepEqual([s.speedStacks, s.fireRateStacks, s.orbCount, s.powerStacks, s.weaponLevel, s.extraWeapons.length], [3, 3, 3, 6, 4, 1]);
  const held = ARCADE_ENGINES.dragon.createInitial();
  let shots = 0;
  for (let i = 0; i < 60; i++) {
    ARCADE_ENGINES.dragon.step(held, { ...emptyInput(), pointerDown: true, pointerX: 360, pointerY: 420 }, 1 / 60, { ...stubFx(), fire: () => { shots += 1; } });
  }
  assert.ok(shots >= 4, `${shots} tirs en une seconde`);
});

test('joystick : diagonales, zone morte, pouce qui tremble, une direction à la fois dans le labyrinthe', () => {
  const keys = (x: number, y: number, held: StickKey[] = [], scheme = 'dpad-action') =>
    [...stickKeys(x, y, new Set(held), scheme)].sort().join(' ');
  assert.equal(keys(0.1, -0.1), '');
  assert.equal(keys(0.7, -0.7), 'right up');
  assert.equal(keys(0.95, -0.3), 'right', 'courir sans sauter par mégarde');
  assert.equal(keys(0.25, 0), '');
  assert.equal(keys(0.25, 0, ['right']), 'right');
  assert.equal(keys(0.1, 0, ['right']), '');
  assert.equal(keys(-0.6, 0.9, [], 'lr-action'), 'left');
  assert.equal(keys(0.66, -0.74, ['right'], 'dpad-only'), 'right');
  assert.equal(keys(0.4, -0.9, ['right'], 'dpad-only'), 'up');
});

test('koala : une victoire vaut toujours au moins une étoile', () => {
  const empty = { animals: {}, unlockedTrophies: [] };
  assert.equal(applyRunToProgression(empty, 'koala', 0, 3, true).runStars, 1);
  assert.equal(applyRunToProgression(empty, 'koala', 0, 2, false).runStars, 0);
  assert.equal(applyRunToProgression(empty, 'koala', 1800, 3, true).runStars, 3);
});

test('décors : peints une seule fois, sans trou au raccord, et les plus anciens sont oubliés', () => {
  const page = globalThis as { document?: unknown };
  const before = page.document;
  const brush = new Proxy({}, { get: () => () => {}, set: () => true });
  page.document = { createElement: () => ({ width: 0, height: 0, getContext: () => brush }) };
  const s = 0.8125; // téléphone de 390 points, 1,5 pixel par point
  let left = 0;
  let spans: [number, number][] = [];
  const ctx = {
    getTransform: () => ({ a: s, b: 0, c: 0, d: s, e: 3.4, f: 0 }), save() {}, restore() {},
    setTransform: (_a: number, _b: number, _c: number, _d: number, e: number) => { left = e; },
    drawImage: (c: { width: number }) => spans.push([left, left + c.width]),
  } as unknown as CanvasRenderingContext2D;
  let painted = 0;
  for (let cam = 0; cam < 2000; cam += 7.3) {
    spans = [];
    strip(ctx, 'plan', 720, 0, 100, cam, () => { painted += 1; });
    assert.ok(spans[0][0] <= 4 && spans[spans.length - 1][1] >= Math.round(3.4 + 720 * s), `bords couverts à ${cam}`);
    for (let i = 1; i < spans.length; i++) assert.ok(spans[i][0] <= spans[i - 1][1] - 1, `raccord à ${cam}`);
  }
  assert.equal(painted, 1);
  for (let i = 0; i < 20; i++) backdrop(ctx, `fond${i}`, () => {});
  strip(ctx, 'plan', 720, 0, 100, 0, () => { painted += 1; });
  assert.equal(painted, 2, 'repeint après avoir été oublié');
  page.document = before;
});

test('étiquettes : mots entiers, et la barre d’étape du cheval reste là quand un bonus est actif', () => {
  assert.deepEqual(bonusPills({ Aimant: 7.2, Cape: 0 }, 2).map((m) => `${m.label} ${m.value}`), ['Aimant 8 s', 'Bouclier ×2']);
  const rt = ARCADE_ENGINES.cheval.createInitial();
  rt.state.shield = 1;
  rt.state.wingsTimer = 5;
  ARCADE_ENGINES.cheval.step(rt, emptyInput(), 1 / 60, stubFx());
  assert.deepEqual(rt.metrics.map((m) => m.label), ['Étape', 'Énergie', 'Ailes', 'Bouclier']);
});

test('messages flottants : une couleur sombre s’éclaircit, une claire ne bouge pas', () => {
  for (const c of ['#3b82f6', '#a855f7', '#dc2626', '#000000']) {
    const [r, g, b] = readable(c).match(/\d+/g)!.map(Number);
    assert.ok(r * 0.3 + g * 0.59 + b * 0.11 >= 178, `${c} → ${readable(c)}`);
  }
  assert.equal(readable('#ffffff'), 'rgb(255, 255, 255)');
  assert.equal(readable('rgba(1, 2, 3, 0.5)'), 'rgba(1, 2, 3, 0.5)');
});

test('messages flottants : jamais l’un sur l’autre', () => {
  const popups: FloatingPopup[] = [];
  for (const text of ['Fée Papillon !', '+400 !', 'Fée +600 !']) popups.push({ x: 155, y: 300, text, color: '#fff', life: 1 });
  stepFloatingPopups(popups, 1 / 60);
  popups.push({ x: 180, y: 296, text: 'Comète !', color: '#fff', life: 1 });
  stepFloatingPopups(popups, 1 / 60);
  const ys = popups.map((p) => p.y).sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] >= 20, ys.join(' '));
  popups.push({ x: 600, y: 296, text: 'Loin !', color: '#fff', life: 1 });
  stepFloatingPopups(popups, 1 / 60);
  assert.ok(Math.abs(popups[4].y - 296) < 1, 'un message éloigné ne bouge pas');
});

test('sans rien toucher, on ne perd jamais en moins de 6 secondes, à aucun niveau', () => {
  for (const [id, engine] of Object.entries(ARCADE_ENGINES))
    for (let level = 1; level <= GAME_LEVELS[id as NonKoalaAnimalId].hints.length; level++)
      for (let n = 0; n < 3; n++) {
        const rt = startLevel(engine, level);
        for (let i = 0; i < 360; i++) engine.step(rt, emptyInput(), 1 / 60, stubFx());
        assert.equal(rt.status, 'playing', `${id}, niveau ${level} : ${rt.statusText}`);
      }
});

test('coupures de ligne : jamais un signe seul en début de ligne, ni un mot composé coupé', () => {
  assert.equal(nb('Cache-toi 10-20'), 'Cache-\u2060toi 10-20');
  assert.equal(nb('Tiens, puis lâche : hop ! « Oui »'), 'Tiens, puis lâche\u00a0: hop\u00a0! «\u00a0Oui\u00a0»');
});
