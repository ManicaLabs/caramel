import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { TouchInputState } from '../game/CanopyCanvas';
import {
  getClanChapterProgress,
  SEASON_CONFIGS,
  WEATHER_CONFIGS,
  type ClimateState,
  type FamilyState,
  type ParentRole,
} from '../game/simulation';
import {
  EucalyptusLeafIcon,
  KoalaBadgeIcon,
  SchoolIcon,
  SeasonIcon,
  WeatherIcon,
} from './KoalaIcons';

interface KoalaHudProps {
  family: FamilyState;
  climate: ClimateState;
  nearestZone: 'nest' | 'school' | null;
  announcement: string | null;
  muted: boolean;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  onSwitchParent: (role: ParentRole) => void;
  onOpenSchool: () => void;
  onOpenChapters: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}

function SatietyBar({
  label,
  value,
  role,
}: {
  label: string;
  value: number;
  role: 'papa' | 'maman' | 'baby';
}) {
  const rounded = Math.round(value);
  const low = rounded < 30;
  const barColor = low ? '#ef4444' : rounded < 55 ? '#f59e0b' : '#74b876';

  return (
    <div className="flex items-center gap-2">
      <KoalaBadgeIcon role={role} className="w-5 h-5 shrink-0" />
      <div className="min-w-[88px]">
        <div className="flex items-center justify-between text-[11px] leading-none mb-1">
          <span className="font-semibold text-[#f4efe4]">{label}</span>
          <span
            className={`font-mono-num font-semibold ${
              low ? 'text-[#fca5a5]' : 'text-[#d9e5d6]'
            }`}
          >
            {rounded}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#18241d] overflow-hidden">
          <div
            className="h-full rounded-full transition-transform duration-150 origin-left"
            style={{
              backgroundColor: barColor,
              transform: `scaleX(${Math.max(0, Math.min(1, value / 100))})`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export const KoalaHud: React.FC<KoalaHudProps> = ({
  family,
  climate,
  nearestZone,
  announcement,
  muted,
  touchInputRef,
  onSwitchParent,
  onOpenSchool,
  onOpenChapters,
  onToggleMute,
  onPause,
}) => {
  const seasonCfg = SEASON_CONFIGS[climate.season];
  const weatherCfg = WEATHER_CONFIGS[climate.weather];
  const baby = family.children.find((c) => c.stage === 'baby');
  const studentCount = family.children.filter((c) => c.stage !== 'baby').length;
  const clanProgress = getClanChapterProgress(family, climate);

  const setTouchFlag = (
    key: 'left' | 'right' | 'up' | 'down' | 'jumpHeld',
    pressed: boolean,
  ) => {
    const t = touchInputRef.current;
    t[key] = pressed;
    if (key === 'jumpHeld' && pressed) {
      t.jumpJustPressed = true;
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-2.5 md:p-4">
      {/* Top Perimeter Clusters */}
      <div className="flex flex-wrap items-start justify-between gap-2 md:gap-4">
        {/* Top-Left: Family Satiety & Basket */}
        <div
          className="pointer-events-auto rounded-xl px-3 py-2 md:px-3.5 md:py-2.5 border border-[#4a6150]/70 shadow-lg max-w-full"
          style={{ backgroundColor: 'rgba(22, 34, 27, 0.88)' }}
        >
          <div className="flex items-center gap-3 md:gap-4 flex-wrap">
            <SatietyBar label="Papa" value={family.papaSatiety} role="papa" />
            <SatietyBar label="Maman" value={family.mamanSatiety} role="maman" />
            <SatietyBar
              label={baby ? `Bébé ${baby.name}` : 'Enfants'}
              value={family.babySatiety}
              role="baby"
            />
          </div>

          <div className="mt-1.5 pt-1.5 border-t border-[#3b4f41]/70 flex flex-wrap items-center justify-between gap-2 md:gap-4 text-xs">
            <div className="flex items-center gap-2 md:gap-3 flex-wrap">
              <div className="flex items-center gap-1.5" title="Feuilles dans votre panier">
                <EucalyptusLeafIcon className="w-4 h-4" />
                <span className="text-[#c7d3c8]">Panier</span>
                <span
                  data-testid="hud-basket"
                  className="font-mono-num font-bold text-sm text-[#d9f99d]"
                >
                  {family.basket}/{family.maxBasket}
                </span>
              </div>
              <span className="text-[#59705f]" aria-hidden="true">·</span>
              <div className="flex items-center gap-1.5" title="Feuilles stockées au nid">
                <span className="text-[#c7d3c8]">Nid</span>
                <span
                  data-testid="hud-nest-stock"
                  className="font-mono-num font-semibold text-[#f3e9d2]"
                >
                  {family.nestStock}
                </span>
              </div>
              {baby && (
                <>
                  <span className="hidden sm:inline text-[#59705f]" aria-hidden="true">·</span>
                  <span className="hidden sm:inline text-[#cbd5c0]">
                    Croissance {baby.name} :{' '}
                    <strong className="font-mono-num text-[#fde68a]">
                      {Math.round(baby.growthProgress)}%
                    </strong>
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              tabIndex={-1}
              data-testid="switch-parent-btn"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                onSwitchParent(family.activeParent === 'maman' ? 'papa' : 'maman');
              }}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#2e4436] hover:bg-[#3a5644] text-[#f4efe4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Changer de parent koala actif (Tab)"
            >
              Actif : {family.activeParent === 'maman' ? 'Maman' : 'Papa'} [Tab]
            </button>
          </div>
        </div>

        {/* Top-Center: Season & Weather Climate Readout */}
        <div
          className="pointer-events-auto rounded-xl px-3 py-1.5 md:px-4 md:py-2 border border-[#4a6150]/70 shadow-lg flex items-center gap-2.5 md:gap-3"
          style={{ backgroundColor: 'rgba(22, 34, 27, 0.88)' }}
          data-testid="hud-climate"
        >
          <div className="flex items-center gap-2">
            <SeasonIcon season={climate.season} className="w-5 h-5" />
            <div>
              <div className="text-xs font-bold text-[#f6f3ea] leading-tight whitespace-nowrap">
                Jour <span className="font-mono-num">{climate.day}</span> · {seasonCfg.label}
              </div>
              <div className="hidden sm:block text-[11px] text-[#bfd1c2] leading-tight whitespace-nowrap">
                {seasonCfg.subtitle}
              </div>
            </div>
          </div>

          <span className="h-5 w-px bg-[#3b4f41]" aria-hidden="true" />

          <div className="flex items-center gap-2">
            <WeatherIcon weather={climate.weather} className="w-5 h-5" />
            <div>
              <div className="text-xs font-bold text-[#fde68a] leading-tight whitespace-nowrap">
                {weatherCfg.label}
              </div>
              <div className="hidden sm:block text-[11px] text-[#bfd1c2] leading-tight whitespace-nowrap">
                {weatherCfg.impactLabel}
              </div>
            </div>
          </div>
        </div>

        {/* Top-Right: School, Chapters, Mute, Pause */}
        <div className="pointer-events-auto flex items-center gap-1.5 md:gap-2 flex-wrap">
          <button
            type="button"
            tabIndex={-1}
            data-testid="open-school-btn"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenSchool();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#d9a05b]/60 text-xs font-semibold text-[#fef3c7] hover:brightness-110 transition-all shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: 'rgba(54, 43, 27, 0.92)' }}
          >
            <SchoolIcon className="w-4 h-4" />
            <span>École ({studentCount}) [K]</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="open-chapters-btn"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenChapters();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#8aa876]/60 text-xs font-semibold text-[#ecfccb] hover:brightness-110 transition-all shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: 'rgba(30, 48, 34, 0.92)' }}
            title={`Objectif en cours : ${clanProgress.activeChapter.title}`}
          >
            <Award className="w-4 h-4 text-[#fde047]" />
            <span>Défis [O]</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="w-9 h-9 rounded-xl border border-[#4a6150]/70 flex items-center justify-center text-[#f4efe4] hover:bg-[#2b4032] transition-colors shadow-lg cursor-pointer"
            style={{ backgroundColor: 'rgba(22, 34, 27, 0.88)' }}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Mettre le jeu en pause"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="w-9 h-9 rounded-xl border border-[#4a6150]/70 flex items-center justify-center text-[#f4efe4] hover:bg-[#2b4032] transition-colors shadow-lg cursor-pointer"
            style={{ backgroundColor: 'rgba(22, 34, 27, 0.88)' }}
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Area: Mobile Touch Controls + Desktop Status Strip */}
      <div className="space-y-2">
        {(announcement || nearestZone) && (
          <div className="flex justify-center">
            <div
              className="rounded-xl px-4 py-1.5 text-xs font-semibold text-[#fefce8] border border-[#7ea37d]/60 shadow-lg text-center"
              style={{ backgroundColor: 'rgba(24, 38, 29, 0.9)' }}
            >
              {announcement
                ? announcement
                : nearestZone === 'nest'
                  ? 'Au Nid Familial — Déposez vos feuilles pour nourrir la famille'
                  : 'À l’École des Koalas — Appuyez sur E ou École pour gérer les savoirs'}
            </div>
          </div>
        )}

        {/* Mobile / Android WebView On-Screen Touch Pad */}
        <div
          className="flex md:hidden [@media(pointer:coarse)]:flex items-end justify-between gap-3 pointer-events-none"
          data-testid="mobile-touch-controls"
        >
          <div className="pointer-events-auto flex items-center gap-1.5 touch-none select-none">
            <button
              type="button"
              aria-label="Aller à gauche"
              onPointerDown={() => setTouchFlag('left', true)}
              onPointerUp={() => setTouchFlag('left', false)}
              onPointerCancel={() => setTouchFlag('left', false)}
              onPointerLeave={() => setTouchFlag('left', false)}
              className="w-11 h-11 rounded-xl border border-[#5a7560] bg-[#1a2920]/85 active:bg-[#314f3b] text-[#f4efe4] flex items-center justify-center shadow-lg"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                aria-label="Grimper"
                onPointerDown={() => setTouchFlag('up', true)}
                onPointerUp={() => setTouchFlag('up', false)}
                onPointerCancel={() => setTouchFlag('up', false)}
                onPointerLeave={() => setTouchFlag('up', false)}
                className="w-11 h-10 rounded-xl border border-[#5a7560] bg-[#1a2920]/85 active:bg-[#314f3b] text-[#f4efe4] flex items-center justify-center shadow-lg"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Descendre"
                onPointerDown={() => setTouchFlag('down', true)}
                onPointerUp={() => setTouchFlag('down', false)}
                onPointerCancel={() => setTouchFlag('down', false)}
                onPointerLeave={() => setTouchFlag('down', false)}
                className="w-11 h-10 rounded-xl border border-[#5a7560] bg-[#1a2920]/85 active:bg-[#314f3b] text-[#f4efe4] flex items-center justify-center shadow-lg"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              aria-label="Aller à droite"
              onPointerDown={() => setTouchFlag('right', true)}
              onPointerUp={() => setTouchFlag('right', false)}
              onPointerCancel={() => setTouchFlag('right', false)}
              onPointerLeave={() => setTouchFlag('right', false)}
              className="w-11 h-11 rounded-xl border border-[#5a7560] bg-[#1a2920]/85 active:bg-[#314f3b] text-[#f4efe4] flex items-center justify-center shadow-lg"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-2 touch-none select-none">
            <button
              type="button"
              onClick={onOpenSchool}
              className="px-3 h-11 rounded-xl border border-[#d9a05b]/70 bg-[#33291b]/90 active:bg-[#4d3d28] text-[#fef3c7] text-xs font-bold shadow-lg whitespace-nowrap"
            >
              École
            </button>
            <button
              type="button"
              aria-label="Sauter"
              onPointerDown={() => setTouchFlag('jumpHeld', true)}
              onPointerUp={() => setTouchFlag('jumpHeld', false)}
              onPointerCancel={() => setTouchFlag('jumpHeld', false)}
              onPointerLeave={() => setTouchFlag('jumpHeld', false)}
              className="px-4 h-12 rounded-xl border border-[#a3e635]/70 bg-[#2b4d33]/90 active:bg-[#42754e] text-[#fefce8] text-xs font-bold shadow-lg whitespace-nowrap"
            >
              Sauter
            </button>
          </div>
        </div>

        {/* Desktop & Tablet Bottom Strip */}
        <div className="flex items-end justify-between gap-4">
          <div
            className="rounded-lg px-3 py-1.5 text-xs text-[#d6e0d7] border border-[#4a6150]/50 flex items-center gap-2 flex-wrap"
            style={{ backgroundColor: 'rgba(20, 31, 24, 0.82)' }}
          >
            <span>
              Score :{' '}
              <strong className="font-mono-num text-[#fde68a]" data-testid="hud-score">
                {Math.round(family.score)}
              </strong>
            </span>
            <span className="text-[#59705f]" aria-hidden="true">·</span>
            <span>
              Sanctuaire :{' '}
              <strong className="font-mono-num text-[#a3e635]" data-testid="hud-sanctuary">
                {family.sanctuaryCount}
              </strong>
            </span>
            <span className="hidden sm:inline text-[#59705f]" aria-hidden="true">·</span>
            <span className="hidden sm:inline text-[#bfd1c2]">
              {clanProgress.activeChapter.title} ({clanProgress.activeChapter.progressLabel})
            </span>
          </div>

          <div
            className="hidden md:block rounded-lg px-3 py-1.5 text-[11px] text-[#bfd1c2]"
            style={{ backgroundColor: 'rgba(20, 31, 24, 0.72)' }}
          >
            WASD / Flèches Déplacer · Espace Sauter · Tab Parent · K École · O Défis · P Pause
          </div>
        </div>
      </div>
    </div>
  );
};
