import { EXIT_LABEL } from '../games/caramel';
import React from 'react';
import { Home, Play } from 'lucide-react';
import { koalaAudio } from '../game/audio';
import titleBgImg from '../assets/images/title_bg.webp';

interface TitleScreenProps {
  onStart: () => void;
  onBackToHub?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  onBackToHub,
}) => {
  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between overflow-hidden bg-[#f2ead3]"
      data-testid="title-screen"
    >
      {/* Illustrated Key-Art Backdrop */}
      <img
        src={titleBgImg}
        alt="Famille koala dans la canopée dorée d'eucalyptus"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Gentle left-side scrim for crisp typography contrast over the sunlit mist */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(247,242,226,0.92) 0%, rgba(247,242,226,0.72) 38%, rgba(247,242,226,0.08) 68%, rgba(20,30,22,0.12) 100%)',
        }}
      />

      {/* Main Content anchored in the calm left third */}
      <div className="relative z-10 flex-1 flex items-center px-5 md:px-16 max-w-2xl">
        <div className="space-y-6">
          {/* Bespoke Inline SVG Title Lockup */}
          <svg
            viewBox="0 0 460 175"
            className="w-full max-w-[420px] [@media(max-height:500px)]:max-w-[240px] h-auto"
            role="img"
            aria-label="La Canopée des Koalas"
          >
            <g transform="translate(8, 12)">
              {/* Eucalyptus botanical crest */}
              <path
                d="M18 32C28 16 48 12 62 18C52 34 32 38 18 32Z"
                fill="#5f8d63"
                stroke="#1d2f23"
                strokeWidth="2.2"
              />
              <path
                d="M52 24C64 8 86 8 98 18C84 32 64 34 52 24Z"
                fill="#7eb37a"
                stroke="#1d2f23"
                strokeWidth="2.2"
              />
              <path
                d="M14 35C36 27 68 23 116 23"
                stroke="#496a4d"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
            <text
              x="12"
              y="92"
              fill="#1c2f23"
              fontFamily="Fredoka, system-ui, sans-serif"
              fontSize="44"
              fontWeight="700"
            >
              La Canopée
            </text>
            <text
              x="12"
              y="142"
              fill="#35573d"
              fontFamily="Fredoka, system-ui, sans-serif"
              fontSize="40"
              fontWeight="600"
            >
              des Koalas
            </text>
          </svg>

          <p className="[@media(max-height:500px)]:hidden text-base md:text-lg text-[#2c4031] leading-relaxed max-w-md font-medium">
            Grimpez dans la forêt d’eucalyptus, récoltez des feuilles tendres pour nourrir Papa, Maman et Bébé Koala, et formez vos enfants à l’école koala au fil des saisons.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-start="true"
              onClick={() => {
                koalaAudio.unlock();
                koalaAudio.playUiClick();
                onStart();
              }}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#274c33] hover:bg-[#1e3d28] text-[#fefce8] font-bold text-base shadow-lg transition-colors cursor-pointer whitespace-nowrap active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Jouer à la simulation</span>
            </button>

            {onBackToHub && (
              <button
                type="button"
                onClick={() => {
                  koalaAudio.unlock();
                  koalaAudio.playUiClick();
                  onBackToHub();
                }}
                className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#ebe3cd] hover:bg-[#e1d6ba] text-[#223628] border border-[#b5a988] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap active:scale-95"
              >
                <Home className="w-4 h-4 text-[#3e6b48]" />
                <span>{EXIT_LABEL}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Single flat control-hint line in the bottom safe margin */}
      <div className="hidden md:block relative z-10 px-8 md:px-16 pb-5 [@media(max-height:500px)]:hidden">
        <p className="text-xs font-medium text-[#2c4031]/90">
          WASD / Flèches Déplacer · Espace Sauter · E Récolter / École · K École Koala · Échap Pause · Entrée Commencer
        </p>
      </div>
    </div>
  );
};
