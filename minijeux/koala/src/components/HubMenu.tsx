import React, { useEffect, useMemo, useState } from 'react';
import { Award, Music, Play, Star, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { koalaAudio } from '../game/audio';
import {
  ANIMAL_GAMES,
  type AnimalGameId,
  type GameCategory,
} from '../games/registry';
import {
  TROPHIES,
  computeExplorerRank,
  getTotalStars,
  loadProgression,
} from '../games/progression';
import { AnimalBadgeIcon } from './AnimalIcons';

interface HubMenuProps {
  onSelectGame: (id: AnimalGameId) => void;
}

type FilterTab = 'all' | GameCategory;

const FILTER_TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: `Tous (${ANIMAL_GAMES.length})` },
  { id: 'action', label: 'Action & Vol' },
  { id: 'reflexion', label: 'Réflexion & Puzzle' },
  { id: 'rythme', label: 'Rythme & Magie' },
];

export const HubMenu: React.FC<HubMenuProps> = ({ onSelectGame }) => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [trophiesOpen, setTrophiesOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(() => koalaAudio.isMusicEnabled());
  const [muted, setMuted] = useState(() => koalaAudio.isMuted());

  const progression = useMemo(() => loadProgression(), []);
  const rank = useMemo(() => computeExplorerRank(progression), [progression]);
  const totalStars = useMemo(() => getTotalStars(progression), [progression]);
  const maxStars = ANIMAL_GAMES.length * 3;
  const unlockedSet = useMemo(
    () => new Set(progression.unlockedTrophies),
    [progression.unlockedTrophies],
  );

  useEffect(() => {
    koalaAudio.startMusic('hub');
    return () => {
      koalaAudio.stopMusic();
    };
  }, []);

  const visibleGames = useMemo(
    () =>
      filter === 'all'
        ? ANIMAL_GAMES
        : ANIMAL_GAMES.filter((g) => g.category === filter),
    [filter],
  );

  return (
    <div
      className="fixed inset-0 overflow-y-auto bg-[#131d17] text-[#f6f3ea]"
      data-testid="hub-menu"
      onPointerDown={() => koalaAudio.unlock()}
    >
      <div className="max-w-6xl mx-auto px-4 py-6 md:px-8 md:py-9 space-y-6">
        {/* Header & Gamification Strip */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#2b3d31] pb-5">
          <div className="space-y-1.5 min-w-0">
            <h1 className="font-display text-2xl md:text-4xl font-bold text-[#fefce8] tracking-tight">
              L’Arche des Animaux
            </h1>
            <p className="text-sm text-[#b8cbbd] max-w-md">
              {ANIMAL_GAMES.length} jeux 2D aux mécaniques uniques — gagnez des étoiles, montez de niveau et débloquez les trophées de l’Arche.
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 self-start lg:self-auto shrink-0">
            {/* Explorer Rank & XP */}
            <div
              className="rounded-xl bg-[#1b2920] border border-[#324839] px-3 py-2 text-xs min-w-[162px] whitespace-nowrap"
              data-testid="hub-explorer-rank"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#a3e635]">
                  Niv. {rank.rankLevel} · {rank.title}
                </span>
                <span className="font-mono-num text-[#d8e6da] text-[11px]">
                  {rank.xp} XP
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#101813] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#a3e635] transition-all duration-300"
                  style={{ width: `${Math.round(rank.progressRatio * 100)}%` }}
                />
              </div>
            </div>

            {/* Total Stars */}
            <div
              className="rounded-xl bg-[#1b2920] border border-[#324839] px-3 py-2.5 flex items-center gap-1.5 text-xs whitespace-nowrap"
              data-testid="hub-total-stars"
            >
              <Star className="w-4 h-4 text-[#fde047] fill-[#fde047] shrink-0" />
              <span className="text-[#c8d8cc]">Étoiles</span>
              <strong className="font-mono-num text-sm text-[#fde047]">
                {totalStars}/{maxStars}
              </strong>
            </div>

            {/* Trophies Modal Button */}
            <button
              type="button"
              data-testid="hub-trophies-btn"
              onClick={() => {
                koalaAudio.unlock();
                koalaAudio.playUiClick();
                setTrophiesOpen(true);
              }}
              className="rounded-xl bg-[#272419] hover:bg-[#353020] border border-[#fde047]/45 px-3 py-2.5 flex items-center gap-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-4 h-4 text-[#fde047] shrink-0" />
              <span className="font-semibold text-[#fef9c3]">Trophées</span>
              <strong className="font-mono-num text-sm text-[#fde047]">
                {progression.unlockedTrophies.length}/{TROPHIES.length}
              </strong>
            </button>

            {/* Music & Sound Controls */}
            <button
              type="button"
              data-testid="hub-music-btn"
              aria-label={musicOn ? 'Couper la musique' : 'Activer la musique'}
              title={musicOn ? 'Musique activée' : 'Musique coupée'}
              onClick={() => {
                koalaAudio.unlock();
                setMusicOn(koalaAudio.toggleMusic());
              }}
              className={`w-10 h-10 shrink-0 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                musicOn
                  ? 'border-[#a3e635]/60 bg-[#1f3224] text-[#a3e635]'
                  : 'border-[#324839] bg-[#1b2920] text-[#94a89a]'
              }`}
            >
              <Music className="w-4 h-4" />
            </button>

            <button
              type="button"
              data-testid="hub-mute-btn"
              aria-label={muted ? 'Activer le son' : 'Couper le son'}
              onClick={() => setMuted(koalaAudio.toggleMute())}
              className="w-10 h-10 shrink-0 rounded-xl border border-[#324839] bg-[#1b2920] hover:bg-[#25392c] flex items-center justify-center text-[#f6f3ea] transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Category Tabs */}
        <nav
          aria-label="Filtrer par style de jeu"
          className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  koalaAudio.unlock();
                  koalaAudio.playUiClick();
                  setFilter(tab.id);
                }}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center ${
                  active
                    ? 'bg-[#a3e635] text-[#111c14]'
                    : 'bg-[#1c2b21] hover:bg-[#25392c] text-[#d5e3d8] border border-[#314637]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* 16 Animal Game Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-8">
          {visibleGames.map((game) => {
            const rec = progression.animals[game.id];
            const best = rec?.bestScore ?? 0;
            const stars = rec?.stars ?? 0;
            const bestLevel = rec?.bestLevel ?? 1;
            return (
              <article
                key={game.id}
                className="rounded-2xl border border-white/12 p-4 flex flex-col justify-between gap-4 shadow-lg transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: game.cardBg }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-13 h-13 rounded-2xl bg-black/25 border border-white/10 flex items-center justify-center shrink-0">
                      <AnimalBadgeIcon animal={game.id} className="w-10 h-10" />
                    </div>
                    <div className="text-right">
                      <div
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: game.accentColor }}
                      >
                        {game.animalName}
                      </div>
                      <div className="text-[11px] text-white/70 font-medium">
                        {game.genre}
                      </div>
                      {/* 3-star badge */}
                      <div className="flex items-center justify-end gap-0.5 mt-1">
                        {[1, 2, 3].map((idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${
                              idx <= stars
                                ? 'text-[#fde047] fill-[#fde047]'
                                : 'text-white/20'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display text-lg font-bold text-[#fefce8] leading-snug">
                      {game.title}
                    </h2>
                    <p className="text-xs text-[#cbd5ce] mt-1 leading-relaxed">
                      {game.tagline}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                  <div className="text-xs text-white/75 leading-tight">
                    {best > 0 ? (
                      <div className="space-y-0.5">
                        <div>
                          Record{' '}
                          <strong className="font-mono-num text-[#fde047]">
                            {best}
                          </strong>
                        </div>
                        <div className="text-[11px] text-[#a3e635] font-semibold">
                          Niv. max {bestLevel}
                        </div>
                      </div>
                    ) : (
                      <span>Nouveau</span>
                    )}
                  </div>

                  <button
                    type="button"
                    data-testid={`play-animal-${game.id}`}
                    onClick={() => {
                      koalaAudio.unlock();
                      koalaAudio.playUiClick();
                      onSelectGame(game.id);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-xl font-bold text-xs text-[#111827] transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: game.accentColor }}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Jouer</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </div>

      {/* Trophy Case Modal */}
      {trophiesOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          role="dialog"
          aria-modal="true"
          data-testid="trophies-modal"
        >
          <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-[#445c4b] bg-[#17231b] text-[#f6f3ea] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#2b3d31] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-[#fde047]" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#fefce8]">
                    Salle des Trophées ({progression.unlockedTrophies.length}/{TROPHIES.length})
                  </h2>
                  <p className="text-xs text-[#b8cbbd]">
                    Rang actuel : {rank.title} · {totalStars}/{maxStars} étoiles
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Fermer les trophées"
                onClick={() => {
                  koalaAudio.playUiClick();
                  setTrophiesOpen(false);
                }}
                className="w-9 h-9 rounded-xl border border-[#324839] hover:bg-[#24362a] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TROPHIES.map((trophy) => {
                const isUnlocked = unlockedSet.has(trophy.id);
                return (
                  <div
                    key={trophy.id}
                    className={`rounded-xl border p-3.5 flex items-start gap-3 transition-colors ${
                      isUnlocked
                        ? 'border-[#fde047]/55 bg-[#26261a]'
                        : 'border-[#2b3d31] bg-[#131d17] opacity-65'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                        isUnlocked ? 'bg-[#fde047]/20' : 'bg-black/30 grayscale'
                      }`}
                    >
                      {trophy.badge}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#fefce8] truncate">
                          {trophy.title}
                        </span>
                        {isUnlocked && (
                          <span className="text-[10px] font-bold text-[#a3e635]">
                            +{trophy.xpBonus} XP
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#b8cbbd] mt-0.5 leading-snug">
                        {trophy.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
