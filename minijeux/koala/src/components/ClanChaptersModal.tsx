import React from 'react';
import { Check, Play } from 'lucide-react';
import {
  getClanChapterProgress,
  type ClimateState,
  type FamilyState,
} from '../game/simulation';
import { Card } from './Cards';

interface ClanChaptersModalProps {
  family: FamilyState;
  climate: ClimateState;
  onClose: () => void;
}

export const ClanChaptersModal: React.FC<ClanChaptersModalProps> = ({ family, climate, onClose }) => {
  const { chapters, activeChapter, clanRankLabel } = getClanChapterProgress(family, climate);
  return (
    <Card label="Tes défis" testId="clan-chapters-modal" className="is-list">
      <h2 className="mg-title">Tes défis</h2>
      <p className="mg-joy">{clanRankLabel}</p>
      <ol className="mg-list">
        {chapters.map((ch) => (
          <li
            key={ch.id}
            data-testid={`clan-chapter-${ch.id}`}
            className={ch.completed ? 'is-done' : ch.id === activeChapter.id ? 'is-active' : ''}
          >
            <i aria-hidden="true">{ch.completed ? <Check /> : ch.id}</i>
            <span>
              <b>{ch.title}</b>
              <small>{ch.description}</small>
            </span>
            <em>{ch.completed ? 'Réussi' : ch.progressLabel}</em>
          </li>
        ))}
      </ol>
      <div className="mg-actions">
        <button type="button" onClick={onClose} className="mg-go">
          Continuer <i><Play /></i>
        </button>
      </div>
    </Card>
  );
};
