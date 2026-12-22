import { useEffect, useState } from 'react';
import { HubMenu } from './components/HubMenu';
import { ArcadeGameShell } from './games/ArcadeGameShell';
import { KoalaGameView } from './games/KoalaGameView';
import { ARCADE_ENGINES, type NonKoalaAnimalId } from './games/engineMap';
import { isValidAnimalId, type AnimalGameId } from './games/registry';
import { EXIT_LABEL, FROM_CARAMEL, exitToCaramel } from './games/caramel';
import { koalaAudio } from './game/audio';

interface InitialRouteState {
  selectedGame: AnimalGameId | null;
  embedMode: boolean;
}

function parseInitialRoute(): InitialRouteState {
  if (typeof window === 'undefined') {
    return { selectedGame: null, embedMode: false };
  }
  const params = new URLSearchParams(window.location.search);
  const rawGame = params.get('game') ?? params.get('animal');
  const embedMode = params.get('embed') === '1';

  if (isValidAnimalId(rawGame)) {
    return { selectedGame: rawGame, embedMode };
  }

  // Keep ?autostart=1 working for direct Koala testing if no ?game is specified
  if (params.get('autostart') === '1') {
    return { selectedGame: 'koala', embedMode };
  }

  return { selectedGame: null, embedMode };
}

export default function App() {
  const [route] = useState<InitialRouteState>(parseInitialRoute);
  const [activeGame, setActiveGame] = useState<AnimalGameId | null>(
    route.selectedGame,
  );

  const [timeUp, setTimeUp] = useState(false);
  useEffect(() => {
    const onTimeUp = () => {
      koalaAudio.stopMusic();
      setTimeUp(true);
    };
    window.addEventListener('caramel-time-up', onTimeUp);
    return () => window.removeEventListener('caramel-time-up', onTimeUp);
  }, []);

  if (timeUp) {
    return (
      <main className="w-full h-full flex flex-col items-center justify-center gap-5 p-6 text-center">
        <div className="text-6xl" aria-hidden="true">💤</div>
        <p className="font-display text-2xl font-bold max-w-md" role="status">
          Tu as bien joué aujourd’hui ! Ton compagnon se repose. On rejoue demain.
        </p>
        <button
          type="button"
          onClick={exitToCaramel}
          className="px-8 py-4 rounded-2xl bg-[#fbbf24] text-[#451a03] font-bold text-lg cursor-pointer"
        >
          {EXIT_LABEL}
        </button>
      </main>
    );
  }

  if (activeGame === null) {
    return (
      <main className="relative w-full h-full overflow-hidden">
        <HubMenu onSelectGame={(id) => setActiveGame(id)} />
      </main>
    );
  }

  if (activeGame === 'koala') {
    return (
      <main className="relative w-full h-full overflow-hidden">
        <KoalaGameView
          embedMode={route.embedMode}
          onExitToHub={FROM_CARAMEL ? exitToCaramel : () => setActiveGame(null)}
        />
      </main>
    );
  }

  const engine = ARCADE_ENGINES[activeGame as NonKoalaAnimalId];
  return (
    <main className="relative w-full h-full overflow-hidden">
      <ArcadeGameShell
        key={engine.id}
        engine={engine}
        embedMode={route.embedMode}
        onExitToHub={FROM_CARAMEL ? exitToCaramel : () => setActiveGame(null)}
      />
    </main>
  );
}
