import { perProfile } from './caramel';
import { byId } from './more';
import {
  ANIMAL_GAMES,
  loadAllGameScores,
  saveAnimalHighScore,
  type AnimalGameId,
} from './registry';

export interface StarThreshold {
  oneStar: number;
  twoStars: number;
  threeStars: number;
}

export const STAR_THRESHOLDS: Record<AnimalGameId, StarThreshold> = {
  koala: { oneStar: 350, twoStars: 950, threeStars: 1800 },
  chat: { oneStar: 400, twoStars: 1000, threeStars: 1800 },
  chien: { oneStar: 550, twoStars: 1300, threeStars: 2300 },
  poney: { oneStar: 450, twoStars: 1100, threeStars: 2000 },
  cheval: { oneStar: 400, twoStars: 1000, threeStars: 1900 },
  dauphin: { oneStar: 550, twoStars: 1350, threeStars: 2300 },
  lion: { oneStar: 500, twoStars: 1200, threeStars: 2200 },
  capybara: { oneStar: 350, twoStars: 900, threeStars: 1700 },
  dragon: { oneStar: 400, twoStars: 1000, threeStars: 1900 },
  licorne: { oneStar: 400, twoStars: 1000, threeStars: 1900 },
  ours: { oneStar: 500, twoStars: 1200, threeStars: 2200 },
  baleine: { oneStar: 400, twoStars: 1000, threeStars: 1850 },
  chouette: { oneStar: 500, twoStars: 1200, threeStars: 2100 },
  perroquet: { oneStar: 350, twoStars: 900, threeStars: 1700 },
  pingouin: { oneStar: 400, twoStars: 1000, threeStars: 1900 },
  poussin: { oneStar: 350, twoStars: 900, threeStars: 1600 },
  ...byId((g) => g.stars),
};

export interface AnimalProgressRecord {
  bestScore: number;
  bestLevel: number;
  stars: 0 | 1 | 2 | 3;
  gamesPlayed: number;
  victories: number;
  /** Étoiles de chaque niveau gagné (index 0 = niveau 1). */
  levelStars?: number[];
}

export interface TrophyDef {
  id: string;
  title: string;
  description: string;
  badge: string;
  xpBonus: number;
}

export const TROPHIES: TrophyDef[] = [
  {
    id: 'first_step',
    title: 'Premier Pas',
    description: 'Terminer votre première partie dans L’Arche.',
    badge: '🌱',
    xpBonus: 80,
  },
  {
    id: 'first_star',
    title: 'Première Étoile',
    description: 'Gagner votre toute première étoile.',
    badge: '⭐',
    xpBonus: 100,
  },
  {
    id: 'five_stars',
    title: 'Pluie d’Étoiles',
    description: 'Cumuler 5 étoiles sur l’ensemble des jeux.',
    badge: '🌟',
    xpBonus: 150,
  },
  {
    id: 'fifteen_stars',
    title: 'Constellation',
    description: 'Cumuler 15 étoiles sur l’ensemble des jeux.',
    badge: '✨',
    xpBonus: 220,
  },
  {
    id: 'thirty_stars',
    title: 'Ciel Étoilé',
    description: 'Cumuler 30 étoiles sur l’ensemble des jeux.',
    badge: '🌌',
    xpBonus: 350,
  },
  {
    id: 'master_3star',
    title: 'Maître d’un Compagnon',
    description: 'Décrocher 3 étoiles dans un jeu.',
    badge: '🏅',
    xpBonus: 180,
  },
  {
    id: 'triple_master',
    title: 'Triple Champion',
    description: 'Décrocher 3 étoiles dans 3 jeux différents.',
    badge: '🏆',
    xpBonus: 300,
  },
  {
    id: 'explorer_4',
    title: 'Curieux de Nature',
    description: 'Jouer avec 4 animaux différents.',
    badge: '🧭',
    xpBonus: 120,
  },
  {
    id: 'explorer_8',
    title: 'Tour de l’Arche',
    description: 'Jouer avec 8 animaux différents.',
    badge: '🐾',
    xpBonus: 200,
  },
  {
    id: 'explorer_16',
    title: 'Grand Collectionneur',
    description: 'Jouer avec 16 animaux différents.',
    badge: '👑',
    xpBonus: 400,
  },
  {
    id: 'action_hero',
    title: 'As de l’Action',
    description: 'Obtenir au moins 2 étoiles dans 3 jeux Action & Vol.',
    badge: '⚡',
    xpBonus: 200,
  },
  {
    id: 'brain_master',
    title: 'Cerveau Malin',
    description: 'Obtenir au moins 2 étoiles dans 3 jeux Réflexion & Puzzle.',
    badge: '🧩',
    xpBonus: 200,
  },
  {
    id: 'rhythm_star',
    title: 'Virtuose du Tempo',
    description: 'Obtenir au moins 2 étoiles dans 2 jeux Rythme & Magie.',
    badge: '🎵',
    xpBonus: 200,
  },
  {
    id: 'level_3',
    title: 'Grimpeur Agile',
    description: 'Atteindre le Niveau 3 dans n’importe quel jeu.',
    badge: '📈',
    xpBonus: 130,
  },
  {
    id: 'level_5',
    title: 'Sommet Atteint',
    description: 'Atteindre le Niveau 5 dans n’importe quel jeu.',
    badge: '⛰️',
    xpBonus: 240,
  },
  {
    id: 'victory_first',
    title: 'Belle Victoire',
    description: 'Remporter une victoire complète dans un défi.',
    badge: '🎖️',
    xpBonus: 160,
  },
  {
    id: 'score_1500',
    title: 'Score d’Or',
    description: 'Dépasser 1 500 points dans un jeu.',
    badge: '💎',
    xpBonus: 220,
  },
  {
    id: 'koala_mentor',
    title: 'Gardien des Koalas',
    description: 'Atteindre 1 200 points dans La Canopée des Koalas.',
    badge: '🐨',
    xpBonus: 200,
  },
];

export interface ProgressionState {
  animals: Partial<Record<AnimalGameId, AnimalProgressRecord>>;
  unlockedTrophies: string[];
}

export interface ExplorerRank {
  rankLevel: number;
  title: string;
  xp: number;
  nextRankXp: number;
  progressRatio: number;
}

const PROGRESSION_STORAGE_KEY = perProfile('caramel_animal_progression_v1');

export function computeStarsForScore(id: AnimalGameId, score: number): 0 | 1 | 2 | 3 {
  const th = STAR_THRESHOLDS[id];
  if (score >= th.threeStars) return 3;
  if (score >= th.twoStars) return 2;
  if (score >= th.oneStar) return 1;
  return 0;
}

export function createEmptyProgression(): ProgressionState {
  return {
    animals: {},
    unlockedTrophies: [],
  };
}

export function evaluateUnlockedTrophies(state: ProgressionState): string[] {
  const unlocked = new Set(state.unlockedTrophies);
  const entries = Object.entries(state.animals) as Array<
    [AnimalGameId, AnimalProgressRecord]
  >;

  const totalPlayed = entries.reduce((sum, [, rec]) => sum + rec.gamesPlayed, 0);
  const distinctAnimals = entries.filter(([, rec]) => rec.gamesPlayed > 0 || rec.bestScore > 0).length;
  const totalStars = entries.reduce((sum, [, rec]) => sum + rec.stars, 0);
  const threeStarGames = entries.filter(([, rec]) => rec.stars >= 3).length;
  const maxLevel = entries.reduce((mx, [, rec]) => Math.max(mx, rec.bestLevel), 0);
  const maxScore = entries.reduce((mx, [, rec]) => Math.max(mx, rec.bestScore), 0);
  const totalVictories = entries.reduce((sum, [, rec]) => sum + rec.victories, 0);

  const countCategory2Stars = (category: 'action' | 'reflexion' | 'rythme') =>
    ANIMAL_GAMES.filter(
      (g) => g.category === category && (state.animals[g.id]?.stars ?? 0) >= 2,
    ).length;

  if (totalPlayed >= 1 || maxScore > 0) unlocked.add('first_step');
  if (totalStars >= 1) unlocked.add('first_star');
  if (totalStars >= 5) unlocked.add('five_stars');
  if (totalStars >= 15) unlocked.add('fifteen_stars');
  if (totalStars >= 30) unlocked.add('thirty_stars');
  if (threeStarGames >= 1) unlocked.add('master_3star');
  if (threeStarGames >= 3) unlocked.add('triple_master');
  if (distinctAnimals >= 4) unlocked.add('explorer_4');
  if (distinctAnimals >= 8) unlocked.add('explorer_8');
  if (distinctAnimals >= 16) unlocked.add('explorer_16');
  if (countCategory2Stars('action') >= 3) unlocked.add('action_hero');
  if (countCategory2Stars('reflexion') >= 3) unlocked.add('brain_master');
  if (countCategory2Stars('rythme') >= 2) unlocked.add('rhythm_star');
  if (maxLevel >= 3) unlocked.add('level_3');
  if (maxLevel >= 5) unlocked.add('level_5');
  if (totalVictories >= 1) unlocked.add('victory_first');
  if (maxScore >= 1500) unlocked.add('score_1500');
  if ((state.animals.koala?.bestScore ?? 0) >= 1200) unlocked.add('koala_mentor');

  return TROPHIES.map((t) => t.id).filter((id) => unlocked.has(id));
}

export function loadProgression(): ProgressionState {
  const base = createEmptyProgression();
  if (typeof window === 'undefined') return base;

  try {
    const raw = window.localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProgressionState>;
      if (parsed.animals && typeof parsed.animals === 'object') {
        base.animals = parsed.animals;
      }
      if (Array.isArray(parsed.unlockedTrophies)) {
        base.unlockedTrophies = parsed.unlockedTrophies.filter(
          (id): id is string => typeof id === 'string',
        );
      }
    }
  } catch {
    // ignore storage errors
  }

  // Merge legacy highscores seamlessly so prior runs immediately grant stars & trophies
  const legacyScores = loadAllGameScores();
  for (const game of ANIMAL_GAMES) {
    const legacy = legacyScores[game.id] ?? 0;
    const prev = base.animals[game.id];
    const bestScore = Math.max(prev?.bestScore ?? 0, legacy);
    if (bestScore > 0 || prev) {
      base.animals[game.id] = {
        bestScore,
        bestLevel: Math.max(prev?.bestLevel ?? 1, 1),
        stars: Math.max(prev?.stars ?? 0, computeStarsForScore(game.id, bestScore)) as 0 | 1 | 2 | 3,
        gamesPlayed: Math.max(prev?.gamesPlayed ?? 0, bestScore > 0 ? 1 : 0),
        victories: prev?.victories ?? 0,
        levelStars: Array.isArray(prev?.levelStars) ? prev.levelStars : [],
      };
    }
  }

  base.unlockedTrophies = evaluateUnlockedTrophies(base);
  return base;
}

export function saveProgression(state: ProgressionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore WebView quota restrictions
  }
}

export function applyRunToProgression(
  state: ProgressionState,
  id: AnimalGameId,
  score: number,
  level: number,
  victory: boolean,
  countAsPlayed = true,
  stars?: 1 | 2 | 3,
): {
  next: ProgressionState;
  runStars: 0 | 1 | 2 | 3;
  newlyUnlocked: TrophyDef[];
} {
  const roundedScore = Math.max(0, Math.round(score));
  const safeLevel = Math.max(1, Math.round(level));
  // jeux à niveaux : les étoiles viennent de la victoire ; koala : du score, et au moins une s'il a gagné
  const runStars = stars ?? (Math.max(victory ? 1 : 0, computeStarsForScore(id, roundedScore)) as 0 | 1 | 2 | 3);

  const prev = state.animals[id] ?? {
    bestScore: 0,
    bestLevel: 1,
    stars: 0 as const,
    gamesPlayed: 0,
    victories: 0,
  };

  const levelStars = [...(prev.levelStars ?? [])];
  if (victory && stars) {
    for (let i = 0; i < safeLevel; i++) levelStars[i] = levelStars[i] ?? 0;
    levelStars[safeLevel - 1] = Math.max(levelStars[safeLevel - 1], stars);
  }

  const nextAnimals: ProgressionState['animals'] = {
    ...state.animals,
    [id]: {
      bestScore: Math.max(prev.bestScore, roundedScore),
      bestLevel: Math.max(prev.bestLevel, safeLevel),
      stars: Math.max(prev.stars, runStars) as 0 | 1 | 2 | 3,
      gamesPlayed: prev.gamesPlayed + (countAsPlayed ? 1 : 0),
      victories: prev.victories + (victory ? 1 : 0),
      levelStars,
    },
  };

  const beforeSet = new Set(state.unlockedTrophies);
  const draft: ProgressionState = {
    animals: nextAnimals,
    unlockedTrophies: [...state.unlockedTrophies],
  };
  const evaluated = evaluateUnlockedTrophies(draft);
  draft.unlockedTrophies = evaluated;

  const newlyUnlocked = TROPHIES.filter(
    (t) => evaluated.includes(t.id) && !beforeSet.has(t.id),
  );

  return { next: draft, runStars, newlyUnlocked };
}

export function recordGameProgress(
  id: AnimalGameId,
  score: number,
  level: number,
  victory: boolean,
  countAsPlayed = true,
  stars?: 1 | 2 | 3,
): {
  progression: ProgressionState;
  runStars: 0 | 1 | 2 | 3;
  newlyUnlocked: TrophyDef[];
} {
  saveAnimalHighScore(id, score);
  const current = loadProgression();
  const res = applyRunToProgression(
    current,
    id,
    score,
    level,
    victory,
    countAsPlayed,
    stars,
  );
  saveProgression(res.next);
  return {
    progression: res.next,
    runStars: res.runStars,
    newlyUnlocked: res.newlyUnlocked,
  };
}

export function getTotalStars(state: ProgressionState): number {
  return ANIMAL_GAMES.reduce(
    (sum, g) => sum + (state.animals[g.id]?.stars ?? 0),
    0,
  );
}

const RANK_TIERS: Array<{ minXp: number; title: string }> = [
  { minXp: 0, title: 'Apprenti Soigneur' },
  { minXp: 350, title: 'Explorateur Curieux' },
  { minXp: 850, title: 'Ami de la Faune' },
  { minXp: 1550, title: 'Gardien de l’Arche' },
  { minXp: 2500, title: 'Maître Animalier' },
  { minXp: 3800, title: 'Légende de la Nature' },
];

export function computeExplorerRank(state: ProgressionState): ExplorerRank {
  const entries = Object.values(state.animals);
  const stars = getTotalStars(state);
  const levelsSum = entries.reduce((s, r) => s + (r?.bestLevel ?? 0), 0);
  const playedSum = entries.reduce((s, r) => s + Math.min(5, r?.gamesPlayed ?? 0), 0);
  const trophyXp = state.unlockedTrophies.reduce((sum, id) => {
    const def = TROPHIES.find((t) => t.id === id);
    return sum + (def?.xpBonus ?? 100);
  }, 0);

  const xp = stars * 110 + levelsSum * 35 + playedSum * 20 + trophyXp;

  let tierIdx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (xp >= RANK_TIERS[i].minXp) tierIdx = i;
  }

  const currentFloor = RANK_TIERS[tierIdx].minXp;
  const nextTier = RANK_TIERS[tierIdx + 1];
  const nextRankXp = nextTier ? nextTier.minXp : currentFloor + 1000;
  const progressRatio = nextTier
    ? Math.max(0, Math.min(1, (xp - currentFloor) / (nextRankXp - currentFloor)))
    : 1;

  return {
    rankLevel: tierIdx + 1,
    title: RANK_TIERS[tierIdx].title,
    xp,
    nextRankXp,
    progressRatio,
  };
}
