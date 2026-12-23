import React from 'react';
import { Home, Play } from 'lucide-react';
import { EXIT_LABEL } from '../games/caramel';
import { koalaAudio } from '../game/audio';
import { LEVEL_DAYS } from '../game/simulation';
import { getAnimalMeta } from '../games/registry';
import titleBgImg from '../assets/images/title_bg.webp';
import { Card } from './Cards';

interface TitleScreenProps {
  level: number;
  onStart: () => void;
  onBackToHub?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ level, onStart, onBackToHub }) => {
  const target = LEVEL_DAYS[level - 1];
  return (
    <div className="mg-painting" style={{ '--painting': `url(${titleBgImg})` } as React.CSSProperties} data-testid="title-screen">
      <Card>
        <h1 className="mg-title">{getAnimalMeta('koala').title}</h1>
        <p className="mg-hint">
          {target
            ? `Niveau ${level} : cueille des feuilles et nourris ta famille jusqu’au jour ${target}.`
            : 'Cueille des feuilles et nourris ta famille, aussi longtemps que tu veux.'}
        </p>
        <div className="mg-actions">
          <button
            type="button"
            data-start="true"
            onClick={() => {
              koalaAudio.unlock();
              koalaAudio.playUiClick();
              onStart();
            }}
            className="mg-go"
          >
            Jouer <i><Play /></i>
          </button>
          {onBackToHub && (
            <button
              type="button"
              onClick={() => {
                koalaAudio.playUiClick();
                onBackToHub();
              }}
              className="mg-btn"
            >
              <Home /> {EXIT_LABEL}
            </button>
          )}
        </div>
      </Card>
    </div>
  );
};
