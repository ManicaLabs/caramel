import React, { useEffect, useState } from 'react';
import { LOOK } from '../games/caramel';
import type { AnimalGameId } from '../games/registry';

type Draw = (type: string, worn: string[], size: number, mood: string, opts: Record<string, unknown>) => string;
interface App { mountSVG: Draw; petOf: Record<string, string> }

// Le dessin des compagnons est lu dans l'appli, à côté du jeu compilé : un seul dessin pour les deux, toujours à jour.
let app: App | null = null;
const fromApp = (path: string) => import(/* @vite-ignore */ new URL(`../../js/${path}`, window.location.href).href);
const loading =
  typeof window === 'undefined'
    ? null
    : Promise.all([fromApp('ui/mount-svg.js'), fromApp('games/index.js')])
        .then(([{ mountSVG }, { MINI_GAMES }]) => {
          app = {
            mountSVG,
            petOf: Object.fromEntries(MINI_GAMES.map((m: { game: string; pet: string }) => [m.game, m.pet])),
          };
        })
        .catch(() => undefined); // sans lui, le jeu marche : il manque seulement le portrait

interface CompanionProps {
  animal: AnimalGameId;
  size: number;
  /** Classes d'humeur de l'appli : joy, dance, sleep… */
  mood?: string;
  expr?: string;
  /** Tête seule, immobile, sans accessoire : les petites pastilles. */
  portrait?: boolean;
  className?: string;
}

/** Le vrai compagnon de l'enfant, avec sa taille et sa tenue (js/ui/mount-svg.js). */
export const Companion = React.memo(function Companion({ animal, size, mood = '', expr, portrait, className }: CompanionProps) {
  const [ready, setReady] = useState(app !== null);
  useEffect(() => {
    if (!ready) loading?.then(() => setReady(app !== null));
  }, [ready]);
  const html = app
    ? app.mountSVG(app.petOf[animal], portrait ? [] : LOOK.worn, size, mood, {
        expr,
        stage: portrait ? 2 : LOOK.stage,
        view: portrait ? 'portrait' : undefined,
      })
    : '';
  return (
    <span
      className={`${portrait ? 'pet-face' : 'pet'} ${className ?? ''}`}
      style={{ width: size, height: portrait ? size : size * 0.84 }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});
