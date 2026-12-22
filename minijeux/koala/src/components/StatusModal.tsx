import { EXIT_LABEL, JOY_TRY, JOY_WIN, PROFILE_ID } from '../games/caramel';
import { Confetti, VictoryStars } from './Victory';
import React from 'react';
import { Play, RotateCcw, Home, Trophy, HeartCrack } from 'lucide-react';
import type { TrophyDef } from '../games/progression';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onToTitle: () => void;
  onBackToHub?: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onToTitle,
  onBackToHub,
}) => {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      data-testid="pause-modal"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#67826c] bg-[#1e2d23] text-[#f6f3ea] p-6 shadow-2xl space-y-5">
        <div className="text-center space-y-1">
          <h2
            id="pause-modal-title"
            className="font-display text-2xl font-bold text-[#fefce8]"
          >
            Pause dans la canopée
          </h2>
          <p className="text-xs text-[#b5cab7]">
            La famille koala se repose doucement au nid.
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#6aa84f] hover:bg-[#77ba5a] text-[#0f1a12] font-bold text-sm transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Reprendre la partie</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2a3e30] hover:bg-[#354f3d] text-[#f6f3ea] font-semibold text-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Recommencer</span>
          </button>

          <button
            type="button"
            onClick={onToTitle}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#445c4b] hover:bg-[#24362a] text-[#cbd5c0] font-semibold text-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Écran titre</span>
          </button>

          {onBackToHub && (
            <button
              type="button"
              onClick={onBackToHub}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#445c4b] hover:bg-[#24362a] text-[#d9f99d] font-semibold text-sm transition-colors cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>{EXIT_LABEL}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export interface OutcomeSnapshot {
  status: 'victory' | 'defeat';
  level: number;
  reason: string;
  day: number;
  score: number;
  leavesDelivered: number;
  graduatedCount: number;
  stars?: 0 | 1 | 2 | 3;
  unlockedTrophies?: TrophyDef[];
}

interface OutcomeModalProps {
  snapshot: OutcomeSnapshot;
  onRestart: () => void;
  onNextLevel?: () => void;
  onToTitle: () => void;
}

export const OutcomeModal: React.FC<OutcomeModalProps> = ({
  snapshot,
  onRestart,
  onNextLevel,
  onToTitle,
}) => {
  const isVictory = snapshot.status === 'victory';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-modal-title"
      data-testid="outcome-modal"
    >
      {isVictory && <Confetti />}
      <div className="relative max-h-full overflow-y-auto touch-pan-y w-full max-w-lg rounded-2xl border border-[#6e8a73] bg-[#1e2d23] text-[#f6f3ea] p-6 shadow-2xl space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-[#283c2f] border border-[#56735c]">
            {isVictory ? (
              <Trophy className="w-6 h-6 text-[#fde047]" />
            ) : (
              <HeartCrack className="w-6 h-6 text-[#fca5a5]" />
            )}
          </div>
          <h2
            id="outcome-modal-title"
            className="font-display text-2xl font-bold text-[#fefce8]"
          >
            {isVictory
              ? 'Victoire !'
              : 'Presque !'}
          </h2>
          <p className="text-sm text-[#c4d5c6]">{snapshot.reason}</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#16211a] border border-[#324638] p-3 text-center">
            <div className="text-[11px] uppercase tracking-wide text-[#9bb39e]">
              Jours vécus
            </div>
            <div className="font-mono-num text-xl font-bold text-[#fefce8] mt-0.5">
              {snapshot.day}
            </div>
          </div>

          <div className="rounded-xl bg-[#16211a] border border-[#324638] p-3 text-center">
            <div className="text-[11px] uppercase tracking-wide text-[#9bb39e]">
              Feuilles livrées
            </div>
            <div className="font-mono-num text-xl font-bold text-[#d9f99d] mt-0.5">
              {snapshot.leavesDelivered}
            </div>
          </div>

          <div className="rounded-xl bg-[#16211a] border border-[#324638] p-3 text-center">
            <div className="text-[11px] uppercase tracking-wide text-[#9bb39e]">
              Diplômés
            </div>
            <div className="font-mono-num text-xl font-bold text-[#fde68a] mt-0.5">
              {snapshot.graduatedCount}
            </div>
          </div>
        </div>

        <VictoryStars stars={snapshot.stars ?? 0} />

        {PROFILE_ID && (
          <p className="text-center text-sm font-semibold text-[#fda4af]">
            💛 +{isVictory ? JOY_WIN : JOY_TRY} de joie pour ton compagnon
          </p>
        )}

        <div className="text-center text-xs text-[#b5cab7]">
          Score familial final :{' '}
          <strong className="font-mono-num text-sm text-[#fefce8]">
            {Math.round(snapshot.score)}
          </strong>
        </div>

        {snapshot.unlockedTrophies && snapshot.unlockedTrophies.length > 0 && (
          <div className="rounded-xl border border-[#fde047]/40 bg-[#252418] p-3 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#fde047]">
              Trophées débloqués
            </div>
            {snapshot.unlockedTrophies.map((tr) => (
              <div key={tr.id} className="flex items-center gap-2 text-xs text-[#fef9c3]">
                <span>{tr.badge}</span>
                <span className="font-semibold">{tr.title}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          {isVictory && onNextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#6aa84f] hover:bg-[#77ba5a] text-[#0f1a12] font-bold text-sm transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Niveau {snapshot.level + 1}</span>
            </button>
          )}

          <button
            type="button"
            data-start="true"
            onClick={onRestart}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#2c4334] hover:bg-[#385542] text-[#fefce8] font-bold text-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Rejouer</span>
          </button>

          <button
            type="button"
            onClick={onToTitle}
            className="px-4 py-3 rounded-xl border border-[#445c4b] hover:bg-[#24362a] text-[#cbd5c0] font-semibold text-sm transition-colors cursor-pointer"
          >
            Accueil
          </button>
        </div>
      </div>
    </div>
  );
};
