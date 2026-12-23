// Lien avec Caramel : le village ouvre un jeu avec ?game=<animal>&p=<id du profil>.

const params =
  typeof window === 'undefined' ? null : new URLSearchParams(window.location.search);

/** Id du profil Caramel : une partie par enfant sur un appareil partagé. */
export const PROFILE_ID = params?.get('p') || '';

/** Taille et tenue de l'animal, choisies dans Caramel. */
export const LOOK = {
  worn: (params?.get('worn') ?? '').split(',').filter(Boolean),
  stage: Number(params?.get('stage')) || 2,
};

/** Couleurs choisies dans Caramel (css/themes.css). */
export const THEME = params?.get('theme') || 'caramel';

/** Ouvert depuis le village (et non depuis le menu des animaux, réservé aux essais). */
export const FROM_CARAMEL = Boolean(params?.get('game'));

/** Clé de stockage propre au profil (même forme qu'en 2.9.0, pour garder les parties du koala). */
export const perProfile = (key: string): string => key + (PROFILE_ID ? ':' + PROFILE_ID : '');

/** Retour au village : retour arrière si on vient de Caramel, sinon lien direct. */
export function exitToCaramel(): void {
  if (window.history.length > 1 && document.referrer.startsWith(window.location.origin)) {
    window.history.back();
  } else {
    window.location.href = '../../#/village';
  }
}

/** Coupures de ligne : jamais un « ! » ou un « : » seul en début de ligne, ni « Cache- / toi ». */
export const nb = (text: string): string =>
  text.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/-(?=[a-zà-ÿ])/gi, '-\u2060');

/** Libellés du bouton de sortie : le village dans Caramel, le menu des animaux sinon. */
export const EXIT_LABEL = FROM_CARAMEL ? 'Retour au village' : 'Menu des animaux';
export const EXIT_SHORT = FROM_CARAMEL ? 'Village' : 'Menu';

// ---------- temps de jeu du jour (réglé par les parents dans Caramel) ----------
// Le temps joué ici est noté à part ; Caramel le range au retour (js/core/mini-time.js).
const TIME_KEY = 'caramel-mini-temps:' + PROFILE_ID;
const leftParam = Number.parseFloat(params?.get('left') ?? '');
const LEFT_MS = Number.isFinite(leftParam) ? leftParam * 60000 : Infinity;
/** Une partie commencée se finit, mais certains jeux n'ont pas de fin : on arrête 5 minutes après la limite. */
const GRACE_MS = 5 * 60000;

const today = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const played = (): number => {
  try {
    const note = JSON.parse(localStorage.getItem(TIME_KEY) ?? 'null');
    return note?.d === today() ? Number(note.ms) || 0 : 0;
  } catch {
    return 0;
  }
};

let playing = false;
export const setPlaying = (on: boolean): void => {
  playing = on;
};

const announceTimeUp = () => {
  playing = false;
  window.dispatchEvent(new Event('caramel-time-up'));
};

/** À appeler avant chaque nouvelle partie : faux (et écran « À demain ») si le temps du jour est fini. */
export function mayStart(): boolean {
  if (played() < LEFT_MS) return true;
  announceTimeUp();
  return false;
}

if (typeof window !== 'undefined' && PROFILE_ID) {
  let last = performance.now();
  window.setInterval(() => {
    const now = performance.now();
    const step = Math.min(2000, now - last);
    last = now;
    if (!playing || document.hidden) return;
    const ms = played() + step;
    try {
      localStorage.setItem(TIME_KEY, JSON.stringify({ d: today(), ms: Math.round(ms) }));
    } catch {
      // stockage plein ou refusé : le jeu continue sans compter
    }
    if (ms >= LEFT_MS + GRACE_MS) announceTimeUp();
  }, 1000);
}

// ---------- joie du compagnon ----------
// Notée comme le temps de jeu ; Caramel la verse dans la jauge du compagnon au retour (js/core/mini-time.js).
const JOY_KEY = 'caramel-mini-joie:' + PROFILE_ID;
export const JOY_WIN = 20;
export const JOY_TRY = 8;

/** Partie finie : le compagnon est content, un peu plus après une victoire. */
export function noteJoy(won: boolean): void {
  if (!PROFILE_ID) return;
  try {
    const had = Number(localStorage.getItem(JOY_KEY)) || 0;
    localStorage.setItem(JOY_KEY, String(Math.min(100, had + (won ? JOY_WIN : JOY_TRY))));
  } catch {
    // stockage plein ou refusé : la partie reste gagnée
  }
}
