import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_SKILL_LEVEL,
  checkSimulationOutcome,
  computeFamilyBonuses,
  createInitialClimateState,
  createInitialFamilyState,
  depositLeavesToFamily,
  getClanChapterProgress,
  getSeasonForDay,
  graduateChildToSanctuary,
  isChildFullyMastered,
  setChildActiveSkill,
  stepClimate,
  stepFamilyTick,
  trainChildAtSchool,
} from './simulation';

test('seasons cycle every two days across spring, summer, autumn, winter', () => {
  assert.equal(getSeasonForDay(1), 'spring');
  assert.equal(getSeasonForDay(2), 'spring');
  assert.equal(getSeasonForDay(3), 'summer');
  assert.equal(getSeasonForDay(5), 'autumn');
  assert.equal(getSeasonForDay(7), 'winter');
  assert.equal(getSeasonForDay(9), 'spring');
});

test('weather and seasons alter hunger drain and winter drains faster than spring', () => {
  const springClimate = createInitialClimateState();
  springClimate.season = 'spring';
  springClimate.weather = 'sunny';

  const winterClimate = createInitialClimateState();
  winterClimate.season = 'winter';
  winterClimate.weather = 'storm';

  const familySpring = createInitialFamilyState();
  const familyWinter = createInitialFamilyState();

  const afterSpring = stepFamilyTick(familySpring, springClimate, 10);
  const afterWinter = stepFamilyTick(familyWinter, winterClimate, 10);

  assert.ok(
    afterWinter.family.papaSatiety < afterSpring.family.papaSatiety,
    'Winter storm should drain satiety faster than sunny spring',
  );
});

test('koala school allows switching skills, training with leaves, and graduating students', () => {
  let family = createInitialFamilyState();
  family.nestStock = 15;

  family = setChildActiveSkill(family, 'child-1', 'sieste');
  const leoBefore = family.children.find((c) => c.id === 'child-1')!;
  assert.equal(leoBefore.activeSkill, 'sieste');

  // Train 3 times -> +120 XP -> reaches level 1 + 20 XP
  const train1 = trainChildAtSchool(family, 'child-1');
  assert.equal(train1.trained, true);
  family = train1.family;

  const train2 = trainChildAtSchool(family, 'child-1');
  family = train2.family;

  const train3 = trainChildAtSchool(family, 'child-1');
  family = train3.family;
  assert.equal(train3.leveledUp, true);

  const leoAfter = family.children.find((c) => c.id === 'child-1')!;
  assert.equal(leoAfter.skills.sieste.level, 1);

  const bonuses = computeFamilyBonuses(family.children);
  assert.ok(bonuses.hungerReduction > 0);
});

test('depositing leaves feeds family, grows baby into student, and welcomes a new baby', () => {
  let family = createInitialFamilyState();
  family.papaSatiety = 50;
  family.mamanSatiety = 50;
  family.babySatiety = 50;
  family.basket = 20;

  const res = depositLeavesToFamily(family, 20);
  assert.equal(res.deposited, 20);
  assert.ok(res.family.papaSatiety > 50);
  assert.ok(res.family.babySatiety > 50);
  assert.equal(res.babyGraduatedName, 'Noa');
  assert.equal(res.newBabyName, 'Maya');
  assert.equal(res.family.children.length, 3);
  assert.equal(res.family.children.find((c) => c.name === 'Noa')?.stage, 'student');
});

test('stepClimate advances day and triggers gust warnings during storms', () => {
  const climate = createInitialClimateState();
  climate.day = 5;
  climate.dayTime = 0.95;
  climate.season = 'autumn';
  climate.weather = 'storm';

  const stepped = stepClimate(climate, 5);
  assert.equal(stepped.dayChanged, true);
  assert.equal(stepped.climate.day, 6);
  assert.ok(stepped.climate.gustWarningTimer > 0);
});

test('outcome detects defeat when a parent or baby reaches zero satiety and victory on day target', () => {
  const family = createInitialFamilyState();
  const climate = createInitialClimateState();

  assert.equal(checkSimulationOutcome(family, climate).status, 'ongoing');

  const starving = { ...family, babySatiety: 0 };
  assert.equal(checkSimulationOutcome(starving, climate).status, 'defeat');

  const victoriousClimate = { ...climate, day: 9 };
  assert.equal(checkSimulationOutcome(family, victoriousClimate).status, 'victory');
  assert.equal(checkSimulationOutcome(family, { ...climate, day: 3 }, 3).status, 'victory', 'niveau 1 : jour 3');
  assert.equal(checkSimulationOutcome(family, { ...climate, day: 4 }, 5).status, 'ongoing', 'niveau 2 : jour 5');
});

test('sanctuary graduation grants permanent clan bonuses, welcomes next generation, and advances chapters', () => {
  let family = createInitialFamilyState();
  // Remove baby temporarily so sanctuary graduation can spawn a new baby cleanly
  family = {
    ...family,
    children: family.children
      .filter((c) => c.stage !== 'baby')
      .map((c) => ({
        ...c,
        stage: 'graduate' as const,
        skills: {
          grimpette: { level: MAX_SKILL_LEVEL, xp: 100 },
          tri: { level: MAX_SKILL_LEVEL, xp: 100 },
          sieste: { level: MAX_SKILL_LEVEL, xp: 100 },
          danger: { level: MAX_SKILL_LEVEL, xp: 100 },
          saut: { level: MAX_SKILL_LEVEL, xp: 100 },
        },
      })),
  };

  const leo = family.children[0];
  assert.equal(isChildFullyMastered(leo), true);

  const grad = graduateChildToSanctuary(family, leo.id);
  assert.equal(grad.graduatedName, 'Léo');
  assert.ok(grad.newBabyName !== null);
  assert.equal(grad.family.sanctuaryCount, 1);
  assert.deepEqual(grad.family.sanctuaryNames, ['Léo']);
  assert.ok(grad.family.maxBasket >= 12);
  assert.ok(grad.family.score >= 650);

  const bonuses = computeFamilyBonuses(grad.family.children, grad.family.sanctuaryCount);
  assert.ok(bonuses.passiveLeavesPerTick >= 1);
  assert.ok(bonuses.hungerReduction >= 0.04);

  const climate = createInitialClimateState();
  const progress = getClanChapterProgress(grad.family, climate);
  assert.equal(progress.clanRankLabel, 'Famille des cimes');
  assert.equal(progress.chapters[1].completed, true);
  assert.equal(progress.chapters[2].completed, true);
});
