// Lien avec Caramel : le village ouvre un jeu avec ?game=<animal>&p=<id du profil>.

const params =
  typeof window === 'undefined' ? null : new URLSearchParams(window.location.search);

/** Id du profil Caramel : une partie par enfant sur un appareil partagé. */
export const PROFILE_ID = params?.get('p') || '';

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

/** Libellés du bouton de sortie : le village dans Caramel, le menu des animaux sinon. */
export const EXIT_LABEL = FROM_CARAMEL ? 'Retour au village' : 'Menu des animaux';
export const EXIT_SHORT = FROM_CARAMEL ? 'Village' : 'Menu';
