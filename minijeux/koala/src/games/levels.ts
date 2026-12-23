import type { NonKoalaAnimalId } from './engineMap';
import { byId } from './more';
import { counted, seconds } from './more/kit';
import type { ArcadeGameEngine, ArcadeInput, ArcadeRuntime, AudioFxBridge, HudMetric } from './types';

// Chaque jeu a 6 niveaux, le dragon 20 ; un niveau a un but, donc une fin.

export type DragonBossKind = 'magma' | 'glace' | 'pierre' | 'ombre';
/** Dragon, à partir du niveau 7 : les boss du niveau, l'un après l'autre (avant : le Roi Magma aux niveaux pairs). */
export const DRAGON_BOSSES: Record<number, DragonBossKind[]> = {
  7: ['glace'],
  8: ['magma', 'glace'],
  9: ['pierre'],
  10: ['magma', 'pierre'],
  11: ['glace', 'pierre'],
  12: ['ombre'],
  13: ['magma', 'ombre'],
  14: ['glace', 'ombre'],
  15: ['pierre', 'ombre'],
  16: ['magma', 'glace', 'pierre'],
  17: ['glace', 'magma', 'ombre'],
  18: ['pierre', 'glace', 'ombre'],
  19: ['ombre', 'magma', 'pierre'],
  20: ['magma', 'glace', 'pierre', 'ombre'],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Rt = ArcadeRuntime<any>;

export interface GameLevels {
  /** Ce qui change à chaque niveau, en une phrase. */
  hints: string[];
  /** But chiffré. Sans lui, le niveau est fini quand le moteur passe au suivant (toits nettoyés, étape finie…). */
  goal?: { icon: string; value: (rt: Rt) => number; target: (level: number) => number };
  /** Remplit la condition de fin du tableau en cours : sert à construire directement le tableau du niveau N. */
  clear?: (state: Rt['state']) => void;
}

export const GAME_LEVELS: Record<NonKoalaAnimalId, GameLevels> = {
  chat: {
    hints: [
      'Attrape toutes les souris sans te faire voir.',
      'Un chaton t’aide. Saute sur la tête du Gros Matou !',
      'Attention aux fils électriques.',
      'Trois projecteurs, et le Gros Matou revient.',
      'Les souris courent plus vite.',
      'La grande nuit : tout va vite, avec le Gros Matou.',
    ],
    clear: (s) => {
      for (const m of s.mice) m.alive = false;
      s.boss = null;
    },
  },
  chien: {
    hints: [
      'Déterre assez d’os avant la fin du temps.',
      'Un chiot t’aide. Chasse la Méga-Taupe !',
      'Un hérisson se promène dans le jardin.',
      'Des ronces, et la Méga-Taupe revient.',
      'Encore plus d’os à trouver.',
      'Le grand jardin, avec la Méga-Taupe.',
    ],
    goal: { icon: '🦴', value: (rt) => rt.state.dugCount, target: (level) => 8 + 2 * level },
    clear: (s) => {
      for (const b of s.bones) b.dug = true;
      s.boss = null;
    },
  },
  poney: {
    hints: [
      'Une note à la fois.',
      'Un poulain rattrape une note pour toi.',
      'Ne touche pas les ronces !',
      'Parfois deux notes en même temps.',
      'Ça va plus vite.',
      'Très vite, jusqu’à trois notes.',
    ],
    goal: {
      icon: '🎵',
      // le couplet compte quand sa dernière note est passée
      value: (rt) => rt.state.verses - (rt.state.verses > 0 && rt.state.cues.length > 0 ? 1 : 0),
      target: (level) => 2 + Math.ceil(level / 2),
    },
  },
  cheval: {
    hints: [
      'Saute les haies, puis les ondes du Roi Bison.',
      'Un poulain t’accompagne. Attention à la boue.',
      'Des ronces et des corbeaux.',
      'La course est plus longue.',
      'Les obstacles arrivent plus vite.',
      'La grande course !',
    ],
  },
  dauphin: {
    hints: [
      'Bondis dans les anneaux.',
      'Une tortue t’aide contre la Méga-Pieuvre.',
      'Évite le poisson-globe.',
      'Plus de méduses, et la Méga-Pieuvre.',
      'Le courant est plus rapide.',
      'Le grand océan, avec la Méga-Pieuvre.',
    ],
    goal: counted('⭕', 6, 2),
  },
  lion: {
    hints: [
      'Protège les lionceaux jusqu’au bout.',
      'Une lionne t’aide contre la Hyène Alpha.',
      'Un vautour rôde : fais-le fuir.',
      'Quatre hyènes, et la Hyène Alpha.',
      'Les hyènes courent plus vite.',
      'La grande savane, avec la Hyène Alpha.',
    ],
    goal: seconds(45, 5),
  },
  capybara: {
    hints: [
      'Empile les fruits sans faire tomber la tour.',
      'Un caneton t’aide. Évite les glaçons.',
      'Un singe lance des glaçons.',
      'Le courant te pousse un peu.',
      'Les fruits tombent plus vite.',
      'La plus grande tour !',
    ],
    goal: { icon: '🍊', value: (rt) => rt.state.stack.length, target: (level) => 8 + 2 * level },
  },
  dragon: {
    hints: [
      'Protège les œufs avec ton feu jusqu’au bout.',
      'Bébé Dragon t’aide contre le Roi Magma.',
      'Un diablotin de feu apparaît.',
      'Deux diablotins, et le Roi Magma.',
      'Tout tombe plus vite.',
      'La grande caverne, avec le Roi Magma.',
      'La Reine de Glace ! Casse sa bulle, puis touche-la.',
      'Des chauves-souris casquées, et deux boss.',
      'Le Golem de Pierre est très solide.',
      'Le Roi Magma, puis le Golem de Pierre.',
      'Des diablotins casqués, la Reine et le Golem.',
      'Le Dragon d’Ombre disparaît et revient ailleurs !',
      'Trois diablotins, le Roi Magma et l’Ombre.',
      'La Reine de Glace, puis le Dragon d’Ombre.',
      'Des casques plus solides, le Golem et l’Ombre.',
      'Trois boss à la suite !',
      'La Reine, le Roi Magma et l’Ombre.',
      'Le Golem, la Reine et l’Ombre.',
      'L’Ombre, le Roi Magma et le Golem.',
      'La bataille finale : les quatre boss !',
    ],
    goal: {
      icon: '⏳',
      // tous les boss du niveau doivent être venus avant la fin
      value: (rt) => {
        const left = (DRAGON_BOSSES[rt.level]?.length ?? 0) > (rt.state.bossesSeen ?? 0);
        return Math.floor(Math.min(rt.state.time, left ? (rt.goal ?? 0) - 1 : Infinity));
      },
      target: (level) => 45 + 5 * Math.min(level, 6) + 2 * Math.max(0, level - 6),
    },
  },
  licorne: {
    hints: [
      'Tisse des ponts et attrape les étoiles.',
      'Une fée t’aide contre le Roi Tempête.',
      'Un corbeau traverse le ciel.',
      'Deux tourbillons, et le Roi Tempête.',
      'Le ciel défile plus vite.',
      'Le grand arc-en-ciel, avec le Roi Tempête.',
    ],
    goal: counted('⭐', 8, 4),
  },
  ours: {
    hints: [
      'Attrape les saumons quand ils sautent.',
      'Un ourson t’aide. Ne tape pas les crabes !',
      'Des brochets bondissent.',
      'Plus de troncs, et le Roi Crabe.',
      'Les saumons sautent plus vite.',
      'La grande pêche, avec le Roi Crabe.',
    ],
    goal: counted('🐟', 10, 2),
  },
  baleine: {
    hints: [
      'Trouve les bébés avec le sonar et remonte-les.',
      'Trois bébés à sauver, et le Calmar Géant.',
      'Un poisson des abysses te suit : sonar !',
      'Deux poissons des abysses, et le Calmar Géant.',
      'Les profondeurs sont pleines de mines.',
      'La grande fosse, avec le Calmar Géant.',
    ],
    clear: (s) => {
      for (const c of s.calves) c.rescued = true;
      s.boss = null;
    },
  },
  chouette: {
    hints: [
      'Pique sur les cercles avant le matin.',
      'Une luciole t’aide contre l’Aigle Royal.',
      'Un deuxième rapace vole dans la nuit.',
      'Des branches piquantes, et l’Aigle Royal.',
      'Encore plus de proies à trouver.',
      'La grande nuit, avec l’Aigle Royal.',
    ],
    goal: { icon: '🐭', value: (rt) => rt.state.catches, target: (level) => 7 + level },
  },
  perroquet: {
    hints: [
      'Écoute, puis répète la mélodie.',
      'Une nouvelle chanson. Un toucan t’aide.',
      'Un singe lance des noix de coco.',
      'Deux oiseaux chantent ensemble.',
      'Des mélodies plus longues.',
      'Le grand concert !',
    ],
    goal: { icon: '🎵', value: (rt) => rt.state.roundsWon, target: () => 5 },
  },
  pingouin: {
    hints: [
      'Glisse et attrape les sardines.',
      'Un bébé phoque t’aide contre le Roi Morse.',
      'Des mouettes voleuses arrivent.',
      'Plus de rochers, et le Roi Morse.',
      'La pente est plus raide.',
      'La grande descente, avec le Roi Morse.',
    ],
    goal: { icon: '🐟', value: (rt) => rt.state.sardinesCaught, target: (level) => 15 + 3 * (level - 1) },
  },
  poussin: {
    hints: [
      'Mange les graines et rejoins Maman Poule.',
      'Un coq te protège du Chef Renard.',
      'Une belette se promène.',
      'Des ronces, et le Chef Renard.',
      'Le renard marche plus vite.',
      'La grande basse-cour, avec le Chef Renard.',
    ],
    clear: (s) => {
      s.px = s.henX;
      s.py = s.henY;
    },
  },
  ...byId((g) => g.levels),
};

/** Bonus en cours, en mots entiers : « Aimant 8 s », « Bouclier ×2 ». Les améliorations durables se voient dans le jeu. */
export const bonusPills = (timers: Record<string, number>, shield = 0): HudMetric[] => [
  ...Object.entries(timers).filter(([, t]) => t > 0).map(([label, t]) => ({ label, value: `${Math.ceil(t)} s`, tone: 'good' as const })),
  ...(shield > 0 ? [{ label: 'Bouclier', value: `×${shield}`, tone: 'good' as const }] : []),
];
/** Niveau choisi : il ne bouge plus. Partie sans but (tests des moteurs) : il monte avec les progrès. */
export const levelNow = (rt: Rt, reached: number): number => (rt.goal ? rt.level : Math.max(1, reached));

/** Le boss arrive à mi-chemin du but, aux niveaux pairs. */
export const bossTime = (rt: Rt, value: number): boolean =>
  !rt.goal || (rt.level % 2 === 0 && value >= rt.goal / 2);

const NO_INPUT: ArcadeInput = {
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
};
const nothing = () => {};
const SILENT: AudioFxBridge = {
  jump: nothing, good: nothing, bonus: nothing, hit: nothing, warn: nothing, win: nothing, note: nothing, sonar: nothing,
  roar: nothing, splash: nothing, fire: nothing, magic: nothing, step: nothing, play: nothing,
};

/** Une partie prête à jouer au niveau demandé, avec ce que les niveaux d'avant ont apporté (compagnons, obstacles). */
export function startLevel<T>(engine: ArcadeGameEngine<T>, level: number, song = 0): ArcadeRuntime<T> {
  const { goal, clear, hints } = GAME_LEVELS[engine.id as NonKoalaAnimalId];
  const rt = engine.createInitial({ song, level });
  if (goal) rt.goal = Infinity;
  const banner = rt.banner;
  const popups = (rt.state as { popups?: unknown[] }).popups;
  while (rt.level < level) {
    if (goal) rt.level += 1;
    clear?.(rt.state);
    engine.step(rt, NO_INPUT, 0.001, SILENT);
  }
  if (goal) rt.goal = goal.target(level);
  if (popups) popups.length = 0;
  rt.score = 0;
  rt.count = 0;
  rt.lives = rt.maxLives;
  rt.banner = level === 1 && engine.songs ? banner : hints[level - 1];
  return rt;
}

/** Le but est atteint, et le boss vaincu s'il y en avait un. */
export function levelDone(engine: ArcadeGameEngine<unknown>, rt: Rt, level: number): boolean {
  const { goal } = GAME_LEVELS[engine.id as NonKoalaAnimalId];
  return goal ? goal.value(rt) >= (rt.goal ?? Infinity) && !rt.state.boss : rt.level > level;
}

/** Étoiles d'une victoire : 3 sans perdre de vie, 1 de justesse (jeu sans vies : selon le temps qui reste). */
export function victoryStars(rt: Rt): 1 | 2 | 3 {
  const left = rt.maxLives > 0 ? rt.lives / rt.maxLives : (rt.state.timer ?? 0) / 25;
  return left >= 1 ? 3 : left >= 0.5 ? 2 : 1;
}
