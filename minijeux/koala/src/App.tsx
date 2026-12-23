import { useEffect, useState } from 'react';
import { Home } from 'lucide-react';
import { Card } from './components/Cards';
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
      <main className="mg-night w-full h-full">
        <Card animal={activeGame ?? 'koala'} expr="sleepy" mood="sleep">
          <h1 className="mg-title" role="status">Tu as bien joué aujourd’hui !</h1>
          <p className="mg-hint">Ton compagnon se repose. On rejoue demain.</p>
          <div className="mg-actions">
            <button type="button" onClick={exitToCaramel} className="mg-go">
              {EXIT_LABEL} <i><Home /></i>
            </button>
          </div>
        </Card>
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
