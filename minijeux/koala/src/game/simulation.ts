export type GameModeState = 'title' | 'playing' | 'paused' | 'gameover';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherId = 'sunny' | 'breeze' | 'rain' | 'storm' | 'heatwave';
export type SurvivalSkillId =
  | 'grimpette'
  | 'tri'
  | 'sieste'
  | 'danger'
  | 'saut';
export type ParentRole = 'papa' | 'maman';

export interface SkillProgress {
  level: number;
  xp: number;
}

export interface KoalaChild {
  id: string;
  name: string;
  stage: 'baby' | 'student' | 'graduate';
  growthProgress: number;
  activeSkill: SurvivalSkillId;
  skills: Record<SurvivalSkillId, SkillProgress>;
  energy: number;
  mood: 'joyeux' | 'curieux' | 'fatigué';
}

export interface SeasonConfig {
  id: SeasonId;
  label: string;
  subtitle: string;
  leafSpawnMult: number;
  tenderChance: number;
  hungerDrainMult: number;
  allowedWeathers: WeatherId[];
  skyTop: string;
  skyBottom: string;
  foliageTint: string;
  trunkTint: string;
}

export interface WeatherConfig {
  id: WeatherId;
  label: string;
  impactLabel: string;
  leafRegenMult: number;
  hungerMult: number;
  speedMult: number;
  windPush: number;
}

export interface SurvivalSkillDef {
  id: SurvivalSkillId;
  name: string;
  shortDesc: string;
  bonusPerLevel: string;
}

export interface FamilyBonuses {
  speedBonus: number;
  tenderBonus: number;
  hungerReduction: number;
  dangerMitigation: number;
  jumpBonus: number;
  passiveLeavesPerTick: number;
  graduatedCount: number;
  totalSkillLevels: number;
}

export interface ClimateState {
  day: number;
  dayTime: number; // 0..1
  season: SeasonId;
  weather: WeatherId;
  weatherTimer: number;
  gustWarningTimer: number;
  gustActiveTimer: number;
  gustDirection: -1 | 1;
}

export interface FamilyState {
  activeParent: ParentRole;
  papaSatiety: number;
  mamanSatiety: number;
  babySatiety: number;
  basket: number;
  maxBasket: number;
  nestStock: number;
  totalLeavesDelivered: number;
  score: number;
  children: KoalaChild[];
  nextChildIndex: number;
  sanctuaryCount: number;
  sanctuaryNames: string[];
}

export interface ClanChapter {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  progressLabel: string;
}

export interface ClanProgressSummary {
  chapters: ClanChapter[];
  activeChapter: ClanChapter;
  allCompleted: boolean;
  clanRankLabel: string;
}

export interface SimulationOutcome {
  status: 'ongoing' | 'victory' | 'defeat';
  reason: string;
}

export const DAY_DURATION_SECONDS = 42;
export const DAYS_PER_SEASON = 2;
export const WEATHER_DURATION_SECONDS = 16;
export const TRAIN_COST_LEAVES = 3;
export const TRAIN_XP_GAIN = 40;
export const MAX_SKILL_LEVEL = 3;
export const VICTORY_DAY_TARGET = 9;
/** Niveaux 1 à 4 : tenir jusqu'à ce jour. La famille continue d'un niveau à l'autre. */
export const LEVEL_DAYS = [3, 5, 7, VICTORY_DAY_TARGET];
export const VICTORY_GRADUATES_TARGET = 3;

export const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

export const SEASON_CONFIGS: Record<SeasonId, SeasonConfig> = {
  spring: {
    id: 'spring',
    label: 'Printemps',
    subtitle: 'Jeunes pousses abondantes',
    leafSpawnMult: 1.35,
    tenderChance: 0.42,
    hungerDrainMult: 0.9,
    allowedWeathers: ['sunny', 'breeze', 'rain'],
    skyTop: '#8cc0b8',
    skyBottom: '#f2ead3',
    foliageTint: '#5e8c61',
    trunkTint: '#7a756c',
  },
  summer: {
    id: 'summer',
    label: 'Été',
    subtitle: 'Chaleur sèche & feuilles rares',
    leafSpawnMult: 0.72,
    tenderChance: 0.22,
    hungerDrainMult: 1.28,
    allowedWeathers: ['sunny', 'heatwave', 'breeze'],
    skyTop: '#c9935b',
    skyBottom: '#f7e5c0',
    foliageTint: '#7d8a4b',
    trunkTint: '#877d6d',
  },
  autumn: {
    id: 'autumn',
    label: 'Automne',
    subtitle: 'Alizés & récolte dorée',
    leafSpawnMult: 1.0,
    tenderChance: 0.3,
    hungerDrainMult: 1.05,
    allowedWeathers: ['breeze', 'storm', 'sunny'],
    skyTop: '#7698ad',
    skyBottom: '#ecd6ad',
    foliageTint: '#947b45',
    trunkTint: '#786e64',
  },
  winter: {
    id: 'winter',
    label: 'Hiver',
    subtitle: 'Pluie fraîche & besoin calorique',
    leafSpawnMult: 0.65,
    tenderChance: 0.18,
    hungerDrainMult: 1.32,
    allowedWeathers: ['rain', 'storm', 'breeze'],
    skyTop: '#576f82',
    skyBottom: '#cbd8e1',
    foliageTint: '#486c63',
    trunkTint: '#63686b',
  },
};

export const WEATHER_CONFIGS: Record<WeatherId, WeatherConfig> = {
  sunny: {
    id: 'sunny',
    label: 'Soleil doux',
    impactLabel: 'Croissance régulière',
    leafRegenMult: 1.05,
    hungerMult: 1.0,
    speedMult: 1.0,
    windPush: 0,
  },
  breeze: {
    id: 'breeze',
    label: 'Brise dorée',
    impactLabel: 'Portance douce',
    leafRegenMult: 1.12,
    hungerMult: 0.96,
    speedMult: 1.04,
    windPush: 16,
  },
  rain: {
    id: 'rain',
    label: 'Pluie fine',
    impactLabel: 'Écorce glissante',
    leafRegenMult: 0.85,
    hungerMult: 1.12,
    speedMult: 0.88,
    windPush: 10,
  },
  storm: {
    id: 'storm',
    label: 'Bourrasque',
    impactLabel: 'Rafales & feuilles secouées',
    leafRegenMult: 0.7,
    hungerMult: 1.22,
    speedMult: 0.86,
    windPush: 110,
  },
  heatwave: {
    id: 'heatwave',
    label: 'Canicule',
    impactLabel: 'Faim accélérée · Feuillage sec',
    leafRegenMult: 0.62,
    hungerMult: 1.34,
    speedMult: 0.92,
    windPush: 0,
  },
};

export const SURVIVAL_SKILLS: Record<SurvivalSkillId, SurvivalSkillDef> = {
  grimpette: {
    id: 'grimpette',
    name: 'Grimpette Agile',
    shortDesc: 'Escalade rapide sur les troncs et branches hautes',
    bonusPerLevel: '+6% vitesse · Aide à la récolte',
  },
  tri: {
    id: 'tri',
    name: 'Tri des Feuilles',
    shortDesc: 'Reconnaître les jeunes pousses riches en eau',
    bonusPerLevel: '+7% jeunes pousses · +1 feuille bonus',
  },
  sieste: {
    id: 'sieste',
    name: 'Sieste Réparatrice',
    shortDesc: 'Économiser son énergie selon la saison',
    bonusPerLevel: '-6% faim familiale',
  },
  danger: {
    id: 'danger',
    name: 'Sens du Danger',
    shortDesc: 'Anticiper les bourrasques et pies curieuses',
    bonusPerLevel: '-14% impact du vent et pertes',
  },
  saut: {
    id: 'saut',
    name: 'Saut de Canopée',
    shortDesc: 'Bondir avec aisance entre les cimes',
    bonusPerLevel: '+5% portée de saut · Récolte autonome',
  },
};

export const CHILD_ROSTER_NAMES = [
  'Léo',
  'Noa',
  'Maya',
  'Tilly',
  'Milo',
  'Sora',
  'Bindi',
  'Koby',
  'Pippa',
  'Ozzy',
];

function createEmptySkills(): Record<SurvivalSkillId, SkillProgress> {
  return {
    grimpette: { level: 0, xp: 0 },
    tri: { level: 0, xp: 0 },
    sieste: { level: 0, xp: 0 },
    danger: { level: 0, xp: 0 },
    saut: { level: 0, xp: 0 },
  };
}

export function createChildKoala(
  id: string,
  name: string,
  stage: 'baby' | 'student' | 'graduate',
  activeSkill: SurvivalSkillId = 'grimpette',
): KoalaChild {
  return {
    id,
    name,
    stage,
    growthProgress: stage === 'baby' ? 15 : 100,
    activeSkill,
    skills: createEmptySkills(),
    energy: 90,
    mood: 'curieux',
  };
}

export function createInitialFamilyState(): FamilyState {
  const leo = createChildKoala('child-1', 'Léo', 'student', 'tri');
  leo.skills.tri = { level: 1, xp: 25 };

  const noa = createChildKoala('child-2', 'Noa', 'baby', 'grimpette');

  return {
    activeParent: 'maman',
    papaSatiety: 88,
    mamanSatiety: 90,
    babySatiety: 86,
    basket: 0,
    maxBasket: 10,
    nestStock: 4,
    totalLeavesDelivered: 0,
    score: 0,
    children: [leo, noa],
    nextChildIndex: 2,
    sanctuaryCount: 0,
    sanctuaryNames: [],
  };
}

export function createInitialClimateState(): ClimateState {
  return {
    day: 1,
    dayTime: 0.18,
    season: 'spring',
    weather: 'sunny',
    weatherTimer: WEATHER_DURATION_SECONDS,
    gustWarningTimer: 0,
    gustActiveTimer: 0,
    gustDirection: 1,
  };
}

export function getSeasonForDay(day: number): SeasonId {
  const index = Math.floor((Math.max(1, day) - 1) / DAYS_PER_SEASON) % SEASON_ORDER.length;
  return SEASON_ORDER[index];
}

export function computeFamilyBonuses(
  children: KoalaChild[],
  sanctuaryCount = 0,
): FamilyBonuses {
  let grimpetteTotal = 0;
  let triTotal = 0;
  let siesteTotal = 0;
  let dangerTotal = 0;
  let sautTotal = 0;
  let graduatedCount = 0;
  let totalSkillLevels = 0;

  for (const child of children) {
    if (child.stage === 'baby') continue;
    if (child.stage === 'graduate') {
      graduatedCount += 1;
    }
    grimpetteTotal += child.skills.grimpette.level;
    triTotal += child.skills.tri.level;
    siesteTotal += child.skills.sieste.level;
    dangerTotal += child.skills.danger.level;
    sautTotal += child.skills.saut.level;

    totalSkillLevels +=
      child.skills.grimpette.level +
      child.skills.tri.level +
      child.skills.sieste.level +
      child.skills.danger.level +
      child.skills.saut.level;
  }

  const childPassiveLeaves = children.reduce((acc, child) => {
    if (child.stage === 'baby') return acc;
    const forageRank = child.skills.grimpette.level + child.skills.saut.level;
    if (forageRank >= 2) {
      return acc + (child.stage === 'graduate' ? 2 : 1);
    }
    return acc;
  }, 0);

  const safeSanctuary = Math.max(0, sanctuaryCount);
  const passiveLeavesPerTick = childPassiveLeaves + safeSanctuary;

  return {
    speedBonus: Math.min(0.45, grimpetteTotal * 0.06),
    tenderBonus: Math.min(0.42, triTotal * 0.07),
    hungerReduction: Math.min(0.55, siesteTotal * 0.06 + safeSanctuary * 0.04),
    dangerMitigation: Math.min(0.75, dangerTotal * 0.14),
    jumpBonus: Math.min(0.35, sautTotal * 0.05),
    passiveLeavesPerTick,
    graduatedCount,
    totalSkillLevels,
  };
}

export function isChildGraduated(child: KoalaChild): boolean {
  const masteredCount = (Object.values(child.skills) as SkillProgress[]).filter(
    (s) => s.level >= 2,
  ).length;
  const totalLevels = (Object.values(child.skills) as SkillProgress[]).reduce(
    (sum, s) => sum + s.level,
    0,
  );
  return masteredCount >= 2 || totalLevels >= 5;
}

export function applySkillXp(
  child: KoalaChild,
  skillId: SurvivalSkillId,
  xpAmount: number,
): { child: KoalaChild; leveledUp: boolean; graduatedNow: boolean } {
  if (child.stage === 'baby') {
    return { child, leveledUp: false, graduatedNow: false };
  }

  const prev = child.skills[skillId];
  if (prev.level >= MAX_SKILL_LEVEL) {
    return { child, leveledUp: false, graduatedNow: false };
  }

  let newXp = prev.xp + xpAmount;
  let newLevel = prev.level;
  let leveledUp = false;

  while (newXp >= 100 && newLevel < MAX_SKILL_LEVEL) {
    newXp -= 100;
    newLevel += 1;
    leveledUp = true;
  }

  if (newLevel >= MAX_SKILL_LEVEL) {
    newXp = 100;
  }

  const updated: KoalaChild = {
    ...child,
    skills: {
      ...child.skills,
      [skillId]: { level: newLevel, xp: newXp },
    },
    mood: leveledUp ? 'joyeux' : child.mood,
  };

  let graduatedNow = false;
  if (updated.stage === 'student' && isChildGraduated(updated)) {
    updated.stage = 'graduate';
    graduatedNow = true;
  }

  return { child: updated, leveledUp, graduatedNow };
}

export function setChildActiveSkill(
  family: FamilyState,
  childId: string,
  skillId: SurvivalSkillId,
): FamilyState {
  return {
    ...family,
    children: family.children.map((c) =>
      c.id === childId && c.stage !== 'baby' ? { ...c, activeSkill: skillId } : c,
    ),
  };
}

export function trainChildAtSchool(
  family: FamilyState,
  childId: string,
): {
  family: FamilyState;
  trained: boolean;
  leveledUp: boolean;
  graduatedNow: boolean;
  reason?: string;
} {
  const target = family.children.find((c) => c.id === childId);
  if (!target) {
    return { family, trained: false, leveledUp: false, graduatedNow: false, reason: 'Enfant introuvable' };
  }
  if (target.stage === 'baby') {
    return {
      family,
      trained: false,
      leveledUp: false,
      graduatedNow: false,
      reason: 'Bébé doit encore grandir avant l’école',
    };
  }
  if (target.skills[target.activeSkill].level >= MAX_SKILL_LEVEL) {
    return {
      family,
      trained: false,
      leveledUp: false,
      graduatedNow: false,
      reason: 'Compétence déjà maîtrisée au niveau maximal',
    };
  }

  const totalAvailable = family.basket + family.nestStock;
  if (totalAvailable < TRAIN_COST_LEAVES) {
    return {
      family,
      trained: false,
      leveledUp: false,
      graduatedNow: false,
      reason: `Il faut ${TRAIN_COST_LEAVES} feuilles pour la séance`,
    };
  }

  let remainingCost = TRAIN_COST_LEAVES;
  let newNestStock = family.nestStock;
  let newBasket = family.basket;

  const fromNest = Math.min(newNestStock, remainingCost);
  newNestStock -= fromNest;
  remainingCost -= fromNest;

  if (remainingCost > 0) {
    newBasket = Math.max(0, newBasket - remainingCost);
  }

  let leveledUp = false;
  let graduatedNow = false;
  const nextChildren = family.children.map((child) => {
    if (child.id !== childId) return child;
    const res = applySkillXp(child, child.activeSkill, TRAIN_XP_GAIN);
    leveledUp = res.leveledUp;
    graduatedNow = res.graduatedNow;
    return res.child;
  });

  const bonuses = computeFamilyBonuses(nextChildren, family.sanctuaryCount);

  return {
    family: {
      ...family,
      nestStock: newNestStock,
      basket: newBasket,
      maxBasket: Math.min(
        22,
        10 + Math.floor(bonuses.totalSkillLevels / 2) + family.sanctuaryCount * 2,
      ),
      children: nextChildren,
      score: family.score + (leveledUp ? 120 : 35) + (graduatedNow ? 250 : 0),
    },
    trained: true,
    leveledUp,
    graduatedNow,
  };
}

export function depositLeavesToFamily(
  family: FamilyState,
  leavesFromBasket?: number,
): {
  family: FamilyState;
  deposited: number;
  babyGraduatedName: string | null;
  newBabyName: string | null;
} {
  const amount =
    leavesFromBasket !== undefined
      ? Math.min(family.basket, Math.max(0, leavesFromBasket))
      : family.basket;

  if (amount <= 0) {
    return {
      family,
      deposited: 0,
      babyGraduatedName: null,
      newBabyName: null,
    };
  }

  const bonuses = computeFamilyBonuses(family.children, family.sanctuaryCount);
  const bonusLeaf = bonuses.tenderBonus >= 0.14 ? 1 : 0;
  const effectiveLeaves = amount + bonusLeaf;

  const papaGain = effectiveLeaves * 5.2;
  const mamanGain = effectiveLeaves * 5.2;
  const babyGain = effectiveLeaves * 6.5;

  let babyGraduatedName: string | null = null;
  let newBabyName: string | null = null;

  let nextChildren = family.children.map((child) => {
    if (child.stage !== 'baby') return child;
    const nextGrowth = Math.min(100, child.growthProgress + effectiveLeaves * 5.5);
    if (nextGrowth >= 100) {
      babyGraduatedName = child.name;
      return {
        ...child,
        stage: 'student' as const,
        growthProgress: 100,
        mood: 'joyeux' as const,
      };
    }
    return {
      ...child,
      growthProgress: nextGrowth,
      mood: 'joyeux' as const,
    };
  });

  let nextChildIndex = family.nextChildIndex;
  const hasBabyAlready = nextChildren.some((c) => c.stage === 'baby');
  if (babyGraduatedName && nextChildren.length < 4 && !hasBabyAlready) {
    const rawName = CHILD_ROSTER_NAMES[nextChildIndex % CHILD_ROSTER_NAMES.length];
    const generationTier = Math.floor(nextChildIndex / CHILD_ROSTER_NAMES.length);
    const generationSuffix = generationTier > 0 ? ` ${'I'.repeat(Math.min(4, generationTier + 1))}` : '';
    const babyName = `${rawName}${generationSuffix}`;
    nextChildIndex += 1;
    newBabyName = babyName;
    nextChildren = [
      ...nextChildren,
      createChildKoala(`child-${nextChildIndex}-${nextChildren.length + 1}`, babyName, 'baby', 'sieste'),
    ];
  }

  const leftoverStock = Math.max(0, Math.floor(effectiveLeaves * 0.45));

  return {
    family: {
      ...family,
      basket: family.basket - amount,
      nestStock: Math.min(30, family.nestStock + leftoverStock),
      papaSatiety: Math.min(100, family.papaSatiety + papaGain),
      mamanSatiety: Math.min(100, family.mamanSatiety + mamanGain),
      babySatiety: Math.min(100, family.babySatiety + babyGain),
      totalLeavesDelivered: family.totalLeavesDelivered + amount,
      score: family.score + effectiveLeaves * 20,
      children: nextChildren,
      nextChildIndex,
    },
    deposited: amount,
    babyGraduatedName,
    newBabyName,
  };
}

export function stepClimate(
  climate: ClimateState,
  dt: number,
  dangerMitigation = 0,
  pickWeatherFn?: (allowed: WeatherId[]) => WeatherId,
): { climate: ClimateState; dayChanged: boolean; seasonChanged: boolean; weatherChanged: boolean } {
  const prevDay = climate.day;
  const prevSeason = climate.season;
  const prevWeather = climate.weather;

  let dayTime = climate.dayTime + dt / DAY_DURATION_SECONDS;
  let day = climate.day;
  let dayChanged = false;

  if (dayTime >= 1) {
    dayTime -= 1;
    day += 1;
    dayChanged = true;
  }

  const season = getSeasonForDay(day);
  const seasonChanged = season !== prevSeason;
  const seasonCfg = SEASON_CONFIGS[season];

  let weather = climate.weather;
  let weatherTimer = climate.weatherTimer - dt;
  let weatherChanged = false;

  if (weatherTimer <= 0 || (seasonChanged && !seasonCfg.allowedWeathers.includes(weather))) {
    weatherTimer = WEATHER_DURATION_SECONDS;
    const allowed = seasonCfg.allowedWeathers;
    if (pickWeatherFn) {
      weather = pickWeatherFn(allowed);
    } else {
      const currentIdx = allowed.indexOf(weather);
      weather = allowed[(currentIdx + 1) % allowed.length];
    }
    weatherChanged = weather !== prevWeather;
  }

  let gustWarningTimer = Math.max(0, climate.gustWarningTimer - dt);
  let gustActiveTimer = Math.max(0, climate.gustActiveTimer - dt);
  let gustDirection = climate.gustDirection;

  if (weather === 'storm') {
    if (gustWarningTimer === 0 && gustActiveTimer === 0) {
      gustWarningTimer = 1.6 + dangerMitigation * 0.8;
      gustDirection = day % 2 === 0 ? -1 : 1;
    } else if (climate.gustWarningTimer > 0 && gustWarningTimer === 0) {
      gustActiveTimer = 2.1;
    }
  } else {
    gustWarningTimer = 0;
    gustActiveTimer = 0;
  }

  return {
    climate: {
      day,
      dayTime,
      season,
      weather,
      weatherTimer,
      gustWarningTimer,
      gustActiveTimer,
      gustDirection,
    },
    dayChanged,
    seasonChanged,
    weatherChanged,
  };
}

export function stepFamilyTick(
  family: FamilyState,
  climate: ClimateState,
  dt: number,
): {
  family: FamilyState;
  leveledUpChildren: string[];
  graduatedChildren: string[];
} {
  const seasonCfg = SEASON_CONFIGS[climate.season];
  const weatherCfg = WEATHER_CONFIGS[climate.weather];
  const bonuses = computeFamilyBonuses(family.children, family.sanctuaryCount);

  const drainMult =
    seasonCfg.hungerDrainMult *
    weatherCfg.hungerMult *
    (1 - bonuses.hungerReduction);

  // Gentle primary-school friendly drain while keeping seasons noticeably impactful
  const baseDrain = 0.56 * drainMult * dt;
  const babyDrain = 0.68 * drainMult * dt;

  let papaSatiety = Math.max(0, family.papaSatiety - baseDrain);
  let mamanSatiety = Math.max(0, family.mamanSatiety - baseDrain);
  let babySatiety = Math.max(0, family.babySatiety - babyDrain);
  let nestStock = family.nestStock;

  // Nest stock automatically feeds anyone dipping below 38% satiety
  if (nestStock > 0 && (papaSatiety < 38 || mamanSatiety < 38 || babySatiety < 42)) {
    nestStock -= 1;
    papaSatiety = Math.min(100, papaSatiety + 6);
    mamanSatiety = Math.min(100, mamanSatiety + 6);
    babySatiety = Math.min(100, babySatiety + 8);
  }

  const avgFamilySatiety = (papaSatiety + mamanSatiety + babySatiety) / 3;
  const leveledUpChildren: string[] = [];
  const graduatedChildren: string[] = [];

  const nextChildren = family.children.map((child) => {
    if (child.stage === 'baby') {
      const mood: KoalaChild['mood'] =
        babySatiety < 35 ? 'fatigué' : babySatiety > 70 ? 'joyeux' : 'curieux';
      return { ...child, mood };
    }

    // Student & graduate koalas study passively during daylight when family is decently fed
    const isDaylight = climate.dayTime >= 0.1 && climate.dayTime <= 0.82;
    if (isDaylight && avgFamilySatiety >= 35 && child.stage === 'student') {
      const passiveXp = 4.2 * dt;
      const res = applySkillXp(child, child.activeSkill, passiveXp);
      if (res.leveledUp) leveledUpChildren.push(child.name);
      if (res.graduatedNow) graduatedChildren.push(child.name);
      return {
        ...res.child,
        energy: Math.max(25, Math.min(100, child.energy - 0.3 * dt)),
        mood: avgFamilySatiety > 70 ? ('joyeux' as const) : ('curieux' as const),
      };
    }

    return {
      ...child,
      energy: Math.min(100, child.energy + 1.5 * dt),
      mood: avgFamilySatiety < 35 ? ('fatigué' as const) : ('curieux' as const),
    };
  });

  return {
    family: {
      ...family,
      papaSatiety,
      mamanSatiety,
      babySatiety,
      nestStock,
      children: nextChildren,
    },
    leveledUpChildren,
    graduatedChildren,
  };
}

export function isChildFullyMastered(child: KoalaChild): boolean {
  return (Object.values(child.skills) as SkillProgress[]).every(
    (s) => s.level >= MAX_SKILL_LEVEL,
  );
}

export function graduateChildToSanctuary(
  family: FamilyState,
  childId: string,
): {
  family: FamilyState;
  graduatedName: string | null;
  newBabyName: string | null;
  reason?: string;
} {
  const target = family.children.find((c) => c.id === childId);
  if (!target) {
    return { family, graduatedName: null, newBabyName: null, reason: 'Enfant introuvable' };
  }
  if (target.stage !== 'graduate' && !isChildFullyMastered(target)) {
    return {
      family,
      graduatedName: null,
      newBabyName: null,
      reason: 'Cet élève doit d’abord obtenir son diplôme à l’école.',
    };
  }

  const remaining = family.children.filter((c) => c.id !== childId);
  const fullMastery = isChildFullyMastered(target);
  const bonusPoints = fullMastery ? 650 : 400;

  let newBabyName: string | null = null;
  let nextChildIndex = family.nextChildIndex;
  const hasBabyAlready = remaining.some((c) => c.stage === 'baby');

  if (remaining.length < 4 && !hasBabyAlready) {
    const rawName = CHILD_ROSTER_NAMES[nextChildIndex % CHILD_ROSTER_NAMES.length];
    const generationSuffix =
      nextChildIndex >= CHILD_ROSTER_NAMES.length
        ? ` II`
        : '';
    newBabyName = `${rawName}${generationSuffix}`;
    nextChildIndex += 1;
    remaining.push(
      createChildKoala(
        `child-${Date.now()}-${nextChildIndex}`,
        newBabyName,
        'baby',
        'grimpette',
      ),
    );
  }

  const nextSanctuaryCount = family.sanctuaryCount + 1;

  return {
    family: {
      ...family,
      children: remaining,
      nextChildIndex,
      sanctuaryCount: nextSanctuaryCount,
      sanctuaryNames: [...family.sanctuaryNames, target.name],
      maxBasket: Math.min(22, Math.max(family.maxBasket, 10 + nextSanctuaryCount * 2)),
      nestStock: Math.min(30, family.nestStock + 4),
      score: family.score + bonusPoints,
    },
    graduatedName: target.name,
    newBabyName,
  };
}

export function getClanChapterProgress(
  family: FamilyState,
  climate: ClimateState,
): ClanProgressSummary {
  const bestSkillTotal = family.children.reduce((max, c) => {
    const total = (Object.values(c.skills) as SkillProgress[]).reduce(
      (s, item) => s + item.level,
      0,
    );
    return Math.max(max, total);
  }, 0);

  const hasFullMaster =
    family.children.some((c) => isChildFullyMastered(c)) ||
    family.sanctuaryCount >= 1;

  const ch1Done = family.totalLeavesDelivered >= 25;
  const ch2Done = hasFullMaster;
  const ch3Done = family.sanctuaryCount >= 1;
  const ch4Done = climate.day >= VICTORY_DAY_TARGET;
  const ch5Done = family.sanctuaryCount >= 3 && family.score >= 3000;

  const chapters: ClanChapter[] = [
    {
      id: 1,
      title: '1. Nourrir la famille',
      description: 'Livrez 25 feuilles d’eucalyptus au nid familial pour nourrir Papa, Maman et Bébé.',
      completed: ch1Done,
      progressLabel: `${Math.min(25, family.totalLeavesDelivered)}/25 feuilles`,
    },
    {
      id: 2,
      title: '2. Maître des 5 Savoirs',
      description: 'Amenez les 5 compétences de survie d’un enfant au niveau maximal (3/3) à l’école.',
      completed: ch2Done,
      progressLabel: ch2Done ? 'Complété' : `${bestSkillTotal}/15 niveaux`,
    },
    {
      id: 3,
      title: '3. Envol vers le Sanctuaire',
      description: 'Dans l’École Koala, célébrez l’envol d’un diplômé pour fonder son propre arbre.',
      completed: ch3Done,
      progressLabel: `${Math.min(1, family.sanctuaryCount)}/1 envol`,
    },
    {
      id: 4,
      title: '4. Traverser les Quatre Saisons',
      description: 'Survivez au Printemps, à l’Été, à l’Automne et à l’Hiver jusqu’au Jour 9.',
      completed: ch4Done,
      progressLabel: `Jour ${Math.min(VICTORY_DAY_TARGET, climate.day)}/${VICTORY_DAY_TARGET}`,
    },
    {
      id: 5,
      title: '5. Gardien de la Canopée',
      description: 'Élevez 3 générations envolées au Sanctuaire et atteignez 3 000 pts de clan.',
      completed: ch5Done,
      progressLabel: `${family.sanctuaryCount}/3 envols · ${Math.round(family.score)}/3000 pts`,
    },
  ];

  const activeChapter =
    chapters.find((c) => !c.completed) ?? chapters[chapters.length - 1];
  const allCompleted = chapters.every((c) => c.completed);

  const clanRankLabel =
    family.sanctuaryCount >= 3
      ? 'Clan Légendaire'
      : family.sanctuaryCount >= 1
        ? 'Clan des Cimes'
        : 'Jeune Famille';

  return {
    chapters,
    activeChapter,
    allCompleted,
    clanRankLabel,
  };
}

export function checkSimulationOutcome(
  family: FamilyState,
  climate: ClimateState,
  dayTarget: number = VICTORY_DAY_TARGET,
): SimulationOutcome {
  if (family.papaSatiety <= 0) {
    return {
      status: 'defeat',
      reason: 'Papa Koala est épuisé par manque de feuilles d’eucalyptus.',
    };
  }
  if (family.mamanSatiety <= 0) {
    return {
      status: 'defeat',
      reason: 'Maman Koala est épuisée par manque de feuilles d’eucalyptus.',
    };
  }
  if (family.babySatiety <= 0) {
    return {
      status: 'defeat',
      reason: 'Le bébé koala n’a pas reçu assez de feuilles tendres.',
    };
  }

  if (dayTarget < Infinity) {
    const bonuses = computeFamilyBonuses(family.children, family.sanctuaryCount);
    if (
      (dayTarget >= VICTORY_DAY_TARGET &&
        bonuses.graduatedCount + family.sanctuaryCount >= VICTORY_GRADUATES_TARGET) ||
      climate.day >= dayTarget
    ) {
      return {
        status: 'victory',
        reason:
          dayTarget >= VICTORY_DAY_TARGET &&
          bonuses.graduatedCount + family.sanctuaryCount >= VICTORY_GRADUATES_TARGET
            ? 'Votre famille koala a formé une génération entière à l’école !'
            : dayTarget < VICTORY_DAY_TARGET
              ? `La famille koala a tenu jusqu’au jour ${dayTarget}.`
              : 'La famille koala a traversé toutes les saisons. Bravo, champion ! 👑',
      };
    }
  }

  return { status: 'ongoing', reason: '' };
}
