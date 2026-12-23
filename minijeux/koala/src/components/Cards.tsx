import React from 'react';
import { Gamepad2, Heart, Home, Music, Play, RotateCcw, Star, Volume2, VolumeX } from 'lucide-react';
import { EXIT_LABEL, EXIT_SHORT, JOY_TRY, JOY_WIN, nb, PROFILE_ID } from '../games/caramel';
import type { TrophyDef } from '../games/progression';
import type { AnimalGameId } from '../games/registry';
import { Companion } from './Companion';
import { Confetti, VictoryStars } from './Victory';

interface CardProps {
  /** Le compagnon debout sur la carte ; sans lui, une carte simple. */
  animal?: AnimalGameId;
  expr?: string;
  mood?: string;
  size?: number;
  className?: string;
  /** Titre lu par un lecteur d'écran : la carte est alors une boîte de dialogue. */
  label?: string;
  testId?: string;
  before?: React.ReactNode;
  children: React.ReactNode;
}

/** La carte de l'appli. */
export const Card: React.FC<CardProps> = ({ animal, expr, mood, size = 168, className = '', label, testId, before, children }) => (
  <div className="mg-veil" role={label && 'dialog'} aria-modal={label ? true : undefined} aria-label={label} data-testid={testId}>
    {before}
    <div className={`mg-card ${animal ? '' : 'is-plain'} ${className}`}>
      {animal && <Companion animal={animal} size={size} mood={mood} expr={expr} className="mg-pet" />}
      {children}
    </div>
  </div>
);

interface PauseCardProps {
  animal: AnimalGameId;
  hint: string;
  onResume: () => void;
  onRestart: () => void;
  onLevels?: () => void;
  onLeave?: () => void;
  musicOn: boolean;
  onMusic: () => void;
  muted: boolean;
  onSound: () => void;
  /** Afficher ou cacher les touches à l'écran (ordinateur seulement). */
  pad?: boolean;
  onPad?: () => void;
}

export const PauseCard: React.FC<PauseCardProps> = (p) => (
  <Card animal={p.animal} expr="sleepy" label="Pause" testId="pause-modal">
    <h2 className="mg-title">Pause</h2>
    <p className="mg-hint">{nb(p.hint)}</p>
    <div className="mg-actions">
      <button type="button" onClick={p.onResume} className="mg-go">
        Reprendre <i><Play /></i>
      </button>
      <div className="mg-row">
        <button type="button" onClick={p.onRestart} className="mg-btn"><RotateCcw /> Recommencer</button>
        {p.onLevels && <button type="button" onClick={p.onLevels} className="mg-btn"><Star /> Niveaux</button>}
      </div>
      <div className="mg-row">
        <button type="button" data-testid="arcade-music-btn" aria-pressed={p.musicOn} onClick={p.onMusic} className="mg-btn is-toggle"><Music /> Musique</button>
        <button type="button" aria-pressed={!p.muted} onClick={p.onSound} className="mg-btn is-toggle">{p.muted ? <VolumeX /> : <Volume2 />} Sons</button>
        {p.onPad && <button type="button" data-testid="toggle-touch-btn" aria-pressed={p.pad} onClick={p.onPad} className="mg-btn is-toggle is-pad"><Gamepad2 /> Touches</button>}
      </div>
      {p.onLeave && <button type="button" onClick={p.onLeave} className="mg-btn"><Home /> {EXIT_LABEL}</button>}
    </div>
  </Card>
);

interface EndCardProps {
  animal: AnimalGameId;
  won: boolean;
  stars: 0 | 1 | 2 | 3;
  text: string;
  trophies: TrophyDef[];
  /** Niveau suivant, s'il y en a un. */
  next?: { level: number; go: () => void };
  onReplay: () => void;
  onLevels?: () => void;
  onLeave?: () => void;
}

/** Fin du niveau : la page Victoire, ou un encouragement. */
export const EndCard: React.FC<EndCardProps> = ({ animal, won, stars, text, trophies, next, onReplay, onLevels, onLeave }) => (
  <Card
    animal={animal}
    expr={won ? 'delighted' : 'focused'}
    mood={won ? 'dance' : ''}
    size={184}
    className={won ? 'is-won' : ''}
    label={won ? 'Victoire' : 'Presque'}
    testId="arcade-ended-modal"
    before={won && <Confetti />}
  >
    {won && <VictoryStars stars={stars} />}
    <h2 className="mg-title is-big">{won ? 'Victoire !' : 'Presque !'}</h2>
    <p className="mg-hint">{nb(text)}</p>
    <div className="mg-gains">
      {PROFILE_ID && <p className="mg-joy" data-testid="arcade-joy"><Heart /> +{won ? JOY_WIN : JOY_TRY} de joie</p>}
      {trophies.length > 0 && (
        <p className="mg-trophy">
          {trophies.length === 1
            ? `Nouveau trophée : ${trophies[0].badge} ${trophies[0].title}`
            : `${trophies.length} nouveaux trophées : ${trophies.map((tr) => tr.badge).join(' ')}`}
        </p>
      )}
    </div>
    <div className="mg-actions">
      <button type="button" data-start="true" onClick={next ? next.go : onReplay} className="mg-go">
        {next ? `Niveau ${next.level}` : won ? 'Rejouer' : 'Réessayer'}
        <i>{next ? <Play /> : <RotateCcw />}</i>
      </button>
      <div className="mg-row">
        {/* le koala n'a pas de choix de niveau : rejouer effacerait sa famille, c'est dans Pause (« Recommencer ») */}
        {next && onLevels && <button type="button" onClick={onReplay} className="mg-btn"><RotateCcw /> Rejouer</button>}
        {onLevels && <button type="button" onClick={onLevels} className="mg-btn"><Star /> Niveaux</button>}
        {onLeave && <button type="button" onClick={onLeave} className="mg-btn"><Home /> {EXIT_SHORT}</button>}
      </div>
    </div>
  </Card>
);
