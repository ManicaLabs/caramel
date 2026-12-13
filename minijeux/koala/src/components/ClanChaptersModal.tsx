import React from 'react';
import { Award, CheckCircle2, Circle, Trees, X } from 'lucide-react';
import {
  getClanChapterProgress,
  type ClimateState,
  type FamilyState,
} from '../game/simulation';

interface ClanChaptersModalProps {
  family: FamilyState;
  climate: ClimateState;
  onOpenSchool: () => void;
  onClose: () => void;
}

export const ClanChaptersModal: React.FC<ClanChaptersModalProps> = ({
  family,
  climate,
  onOpenSchool,
  onClose,
}) => {
  const progress = getClanChapterProgress(family, climate);
  const completedCount = progress.chapters.filter((c) => c.completed).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clan-chapters-title"
      data-testid="clan-chapters-modal"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#6e8a73] bg-[#1e2d23] text-[#f6f3ea] shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#384d3e]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#293d30] border border-[#56745d] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-[#fde047]" />
            </div>
            <div>
              <h2
                id="clan-chapters-title"
                className="font-display text-xl font-bold text-[#fefce8]"
              >
                Chapitres du Clan Koala
              </h2>
              <p className="text-xs text-[#b7cab9]">
                Rang actuel :{' '}
                <strong className="text-[#fde68a]">{progress.clanRankLabel}</strong>
                {' · '}
                <span className="font-mono-num">
                  {completedCount}/{progress.chapters.length}
                </span>{' '}
                chapitres complétés
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les chapitres du clan"
            className="w-9 h-9 rounded-lg border border-[#496250] flex items-center justify-center text-[#d8e3da] hover:bg-[#2c4033] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-2.5">
            {progress.chapters.map((ch) => {
              const isActive = !ch.completed && ch.id === progress.activeChapter.id;
              return (
                <div
                  key={ch.id}
                  data-testid={`clan-chapter-${ch.id}`}
                  className={`rounded-xl px-4 py-3 border flex items-start justify-between gap-4 ${
                    ch.completed
                      ? 'bg-[#223528] border-[#6ca368]'
                      : isActive
                        ? 'bg-[#2a3b2c] border-[#fde047]/80'
                        : 'bg-[#17231b] border-[#334639]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {ch.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#a3e635] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#7c9480] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#fefce8]">
                        {ch.title}
                      </div>
                      <p className="text-xs text-[#b7cab9] mt-0.5 leading-relaxed">
                        {ch.description}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-mono-num font-semibold whitespace-nowrap shrink-0 mt-0.5 ${
                      ch.completed ? 'text-[#a3e635]' : 'text-[#fde68a]'
                    }`}
                  >
                    {ch.progressLabel}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl p-4 bg-[#16211a] border border-[#354a3b] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Trees className="w-5 h-5 text-[#86efac] shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <div className="font-semibold text-[#fefce8]">
                  Sanctuaire des Cimes ({family.sanctuaryCount}{' '}
                  {family.sanctuaryCount > 1 ? 'koalas envolés' : 'koala envolé'})
                </div>
                <p className="text-[#b5cab7]">
                  {family.sanctuaryNames.length > 0
                    ? `Anciens élèves installés : ${family.sanctuaryNames.join(', ')}. Chaque envol offre +1 feuille/cycle, -4% faim et accueille un nouveau bébé.`
                    : 'Une fois les 5 compétences maîtrisées (ou un diplôme obtenu), célébrez l’envol à l’École Koala pour libérer une place et obtenir un bonus permanent.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSchool();
              }}
              className="px-4 py-2 rounded-xl bg-[#6aa84f] hover:bg-[#77ba5a] text-[#0f1b12] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Ouvrir l’École Koala
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
