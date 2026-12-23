import { perProfile } from './caramel';
import { MORE_GAMES, type MoreId } from './more';
export type AnimalGameId =
  | 'koala'
  | 'chat'
  | 'chien'
  | 'poney'
  | 'cheval'
  | 'dauphin'
  | 'lion'
  | 'capybara'
  | 'dragon'
  | 'licorne'
  | 'ours'
  | 'baleine'
  | 'chouette'
  | 'perroquet'
  | 'pingouin'
  | 'poussin'
  | MoreId;

export type GameCategory = 'action' | 'reflexion' | 'rythme';

export interface AnimalGameMeta {
  id: AnimalGameId;
  animalName: string;
  title: string;
  genre: string;
  category: GameCategory;
  tagline: string;
  controlsHint: string;
  accentColor: string;
  cardBg: string;
  badgeText: string;
}

export const ANIMAL_GAMES: AnimalGameMeta[] = [
  {
    id: 'koala',
    animalName: 'Koala',
    title: 'La Canopée des Koalas',
    genre: 'Simulation & École',
    category: 'reflexion',
    tagline: 'Cueille des feuilles, nourris la famille et emmène les petits à l’école.',
    controlsHint: 'Flèches/WASD · Espace Sauter · K École · O Défis',
    accentColor: '#84cc16',
    cardBg: '#1c2f23',
    badgeText: 'Canopée',
  },
  {
    id: 'chat',
    animalName: 'Chat',
    title: 'Chat sur les Toits',
    genre: 'Infiltration nocturne',
    category: 'action',
    tagline: 'Faufile-toi entre les cheminées et attrape les souris.',
    controlsHint: 'Flèches Déplacer · Espace Sauter · Bas/E Se tapir',
    accentColor: '#a78bfa',
    cardBg: '#1d1f36',
    badgeText: 'Furtivité',
  },
  {
    id: 'chien',
    animalName: 'Chien',
    title: 'Le Jardin du Toutou',
    genre: 'Radar olfactif & Fouille',
    category: 'reflexion',
    tagline: 'Flaire les os enfouis, creuse et rapporte le frisbee.',
    controlsHint: 'Flèches Courir · Espace/E Flairer & Creuser',
    accentColor: '#fbbf24',
    cardBg: '#2b2519',
    badgeText: 'Flair 360°',
  },
  {
    id: 'poney',
    animalName: 'Poney',
    title: 'Paddock en Rythme',
    genre: 'Rythme équestre',
    category: 'rythme',
    tagline: 'Danse en rythme sur trois pistes fleuries.',
    controlsHint: 'Gauche / Haut / Droite au bon tempo',
    accentColor: '#f472b6',
    cardBg: '#2e1d2a',
    badgeText: 'Rythme 3 pistes',
  },
  {
    id: 'cheval',
    animalName: 'Cheval',
    title: 'Grand Galop de la Prairie',
    genre: 'Endurance & Haies',
    category: 'action',
    tagline: 'Trot, galop ou sprint : saute les haies et bois aux abreuvoirs.',
    controlsHint: 'Gauche/Droite Allure · Espace Sauter · Haut Boire',
    accentColor: '#fb923c',
    cardBg: '#2d2018',
    badgeText: 'Galop',
  },
  {
    id: 'dauphin',
    animalName: 'Dauphin',
    title: 'Vagues & Anneaux',
    genre: 'Plongée & Acrobaties',
    category: 'action',
    tagline: 'Plonge, puis jaillis des vagues dans les cerceaux.',
    controlsHint: 'Haut/Bas Nager · Gauche/Droite Rotation en l’air',
    accentColor: '#38bdf8',
    cardBg: '#12293b',
    badgeText: 'Acrobatie',
  },
  {
    id: 'lion',
    animalName: 'Lion',
    title: 'Roi de la Savane',
    genre: 'Embuscade & Territoire',
    category: 'action',
    tagline: 'Protège les lionceaux et rugis contre les hyènes.',
    controlsHint: 'Flèches Rôder · Espace Bondir · E/Bas Rugir',
    accentColor: '#f59e0b',
    cardBg: '#302214',
    badgeText: 'Savane',
  },
  {
    id: 'capybara',
    animalName: 'Capybara',
    title: 'Source Chaude Zen',
    genre: 'Équilibre & Empilement',
    category: 'reflexion',
    tagline: 'Garde l’équilibre dans le bain, des fruits plein la tête.',
    controlsHint: 'Gauche/Droite Équilibrer · Espace Plouf Zen',
    accentColor: '#fdba74',
    cardBg: '#2b241d',
    badgeText: 'Équilibre',
  },
  {
    id: 'dragon',
    animalName: 'Dragon',
    title: 'Gardien des Cavernes',
    genre: 'Vol & Tir de feu',
    category: 'action',
    tagline: 'Vole dans le volcan et protège ton nid d’œufs dorés.',
    controlsHint: 'Flèches Voler · Espace Boule de feu',
    accentColor: '#ef4444',
    cardBg: '#2f1618',
    badgeText: 'Arcade Tir',
  },
  {
    id: 'licorne',
    animalName: 'Licorne',
    title: 'Tisseuse d’Arc-en-Ciel',
    genre: 'Création de ponts',
    category: 'rythme',
    tagline: 'Galope entre les nuages sur des ponts arc-en-ciel.',
    controlsHint: 'Haut/Bas Viser · Espace/Maintenir Tisser un pont',
    accentColor: '#e879f9',
    cardBg: '#291c36',
    badgeText: 'Magie',
  },
  {
    id: 'ours',
    animalName: 'Ours',
    title: 'Torrent des Saumons',
    genre: 'Réflexe sur cascade',
    category: 'action',
    tagline: 'Saute de rocher en rocher et attrape les saumons.',
    controlsHint: 'Gauche/Droite Rocher · Espace Coup de patte',
    accentColor: '#d97706',
    cardBg: '#26201a',
    badgeText: 'Cascade',
  },
  {
    id: 'baleine',
    animalName: 'Baleine',
    title: 'Chant des Abysses',
    genre: 'Exploration Sonar',
    category: 'reflexion',
    tagline: 'Chante pour voir dans le noir et ramène les bébés.',
    controlsHint: 'Flèches Nager · Espace/E Émettre un Sonar',
    accentColor: '#60a5fa',
    cardBg: '#0f1f33',
    badgeText: 'Sonar',
  },
  {
    id: 'chouette',
    animalName: 'Chouette',
    title: 'Chasse au Clair de Lune',
    genre: 'Vol plané & Piqué',
    category: 'action',
    tagline: 'Plane dans la forêt la nuit et pique vers le sol.',
    controlsHint: 'Gauche/Droite Voler · Bas Piqué · Haut Battre',
    accentColor: '#cbd5e1',
    cardBg: '#19222e',
    badgeText: 'Nocturne',
  },
  {
    id: 'perroquet',
    animalName: 'Perroquet',
    title: 'Écho de la Jungle',
    genre: 'Mémoire musicale',
    category: 'rythme',
    tagline: 'Écoute la mélodie des oiseaux et rejoue-la.',
    controlsHint: '4 boutons / Flèches correspondant aux 4 perroquets',
    accentColor: '#34d399',
    cardBg: '#142c24',
    badgeText: 'Mémoire',
  },
  {
    id: 'pingouin',
    animalName: 'Pingouin',
    title: 'Glissade sur Banquise',
    genre: 'Glisse & Inertie',
    category: 'action',
    tagline: 'Glisse sur le ventre, attrape les sardines et saute les trous.',
    controlsHint: 'Gauche/Droite Virer · Haut Accélérer · Espace Sauter',
    accentColor: '#67e8f9',
    cardBg: '#152936',
    badgeText: 'Inertie',
  },
  {
    id: 'poussin',
    animalName: 'Poussin',
    title: 'Labyrinthe Basse-Cour',
    genre: 'Puzzle & Labyrinthe',
    category: 'reflexion',
    tagline: 'Pousse la paille pour bloquer le renard et rejoins Maman Poule.',
    controlsHint: 'Flèches Se déplacer & Pousser les bottes',
    accentColor: '#fde047',
    cardBg: '#2e2915',
    badgeText: 'Puzzle',
  },
  ...MORE_GAMES.map((g) => g.meta),
];

const SCORES_STORAGE_KEY = perProfile('caramel_animal_scores_v1');
const KOALA_SAVE_KEY = perProfile('koala_canopy_save_v1');

export function getAnimalMeta(id: AnimalGameId): AnimalGameMeta {
  return ANIMAL_GAMES.find((g) => g.id === id) ?? ANIMAL_GAMES[0];
}

export function isValidAnimalId(raw: string | null): raw is AnimalGameId {
  if (!raw) return false;
  return ANIMAL_GAMES.some((g) => g.id === raw);
}

export function loadAllGameScores(): Partial<Record<AnimalGameId, number>> {
  const result: Partial<Record<AnimalGameId, number>> = {};
  if (typeof window === 'undefined') return result;

  try {
    const raw = window.localStorage.getItem(SCORES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, number>;
      for (const game of ANIMAL_GAMES) {
        if (typeof parsed[game.id] === 'number' && parsed[game.id] > 0) {
          result[game.id] = Math.round(parsed[game.id]);
        }
      }
    }
  } catch {
    // ignore storage errors
  }

  // Also read live Koala save score if higher
  try {
    const koalaRaw = window.localStorage.getItem(KOALA_SAVE_KEY);
    if (koalaRaw) {
      const parsed = JSON.parse(koalaRaw) as { family?: { score?: number } };
      const koalaScore = Math.round(parsed.family?.score ?? 0);
      if (koalaScore > (result.koala ?? 0)) {
        result.koala = koalaScore;
      }
    }
  } catch {
    // ignore
  }

  return result;
}

export function saveAnimalHighScore(id: AnimalGameId, score: number): number {
  const rounded = Math.max(0, Math.round(score));
  if (typeof window === 'undefined') return rounded;
  try {
    const current = loadAllGameScores();
    const best = Math.max(current[id] ?? 0, rounded);
    current[id] = best;
    window.localStorage.setItem(SCORES_STORAGE_KEY, JSON.stringify(current));
    return best;
  } catch {
    return rounded;
  }
}
