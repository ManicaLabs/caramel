import { EXIT_LABEL, EXIT_SHORT } from '../games/caramel';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Gamepad2,
  Home,
  Music,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { koalaAudio } from '../game/audio';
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
import { VirtualJoystick, type JoystickVector } from './VirtualJoystick';


// écran tactile : on ne parle pas des touches du clavier
const COARSE_POINTER =
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches);

interface KoalaHudProps {
  family: FamilyState;
  climate: ClimateState;
  nearestZone: 'nest' | 'school' | null;
  announcement: string | null;
  muted: boolean;
  musicOn: boolean;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  onSwitchParent: (role: ParentRole) => void;
  onOpenSchool: () => void;
  onOpenChapters: () => void;
  onBackToHub?: () => void;
  onToggleMusic: () => void;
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
  musicOn,
  touchInputRef,
  onSwitchParent,
  onOpenSchool,
  onOpenChapters,
  onBackToHub,
  onToggleMusic,
  onToggleMute,
  onPause,
}) => {
  const seasonCfg = SEASON_CONFIGS[climate.season];
  const weatherCfg = WEATHER_CONFIGS[climate.weather];
  const baby = family.children.find((c) => c.stage === 'baby');
  const studentCount = family.children.filter((c) => c.stage !== 'baby').length;
  const clanProgress = getClanChapterProgress(family, climate);

  const [showTouchPad, setShowTouchPad] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.innerWidth < 1280 ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      Boolean(window.matchMedia?.('(pointer: coarse)').matches)
    );
  });

  const [jumpPressed, setJumpPressed] = useState(false);
  const jumpPointerIdRef = useRef<number | null>(null);

  const [shortScreen, setShortScreen] = useState(
    () => typeof window !== 'undefined' && window.innerHeight <= 500,
  );

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 1280) setShowTouchPad(true);
      setShortScreen(window.innerHeight <= 500);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleJoystickChange = useCallback(
    (vec: JoystickVector) => {
      const t = touchInputRef.current;
      t.left = vec.active && vec.x < -0.25;
      t.right = vec.active && vec.x > 0.25;
      t.up = vec.active && vec.y < -0.35;
      t.down = vec.active && vec.y > 0.4;
    },
    [touchInputRef],
  );

  const handleJumpDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    koalaAudio.unlock();
    jumpPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
    touchInputRef.current.jumpHeld = true;
    touchInputRef.current.jumpJustPressed = true;
    setJumpPressed(true);
  };

  const handleJumpRelease = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (jumpPointerIdRef.current === e.pointerId) {
      jumpPointerIdRef.current = null;
      touchInputRef.current.jumpHeld = false;
      setJumpPressed(false);
    }
  };

  return (
    <div
      className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-2.5 md:p-4"
      onPointerDown={(e) => {
        if (e.pointerType === 'touch' && !showTouchPad) {
          setShowTouchPad(true);
        }
      }}
    >
      {/* Top Perimeter Clusters */}
      <div className="flex flex-wrap items-start justify-between gap-2 md:gap-4">
        {/* Top-Left: Family Satiety & Direct Parent Switcher */}
        <div
          className="pointer-events-auto rounded-xl px-3 py-2 md:px-3.5 md:py-2.5 border border-[#4a6150]/70 shadow-lg max-w-full"
          style={{ backgroundColor: 'rgba(22, 34, 27, 0.88)' }}
        >
          <div className="flex items-center gap-2 md:gap-3 flex-wrap">
            <button
              type="button"
              tabIndex={-1}
              data-testid="select-parent-papa"
              onPointerDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                koalaAudio.playUiClick();
                onSwitchParent('papa');
              }}
              className={`rounded-lg px-2 py-1 border transition-colors cursor-pointer text-left ${
                family.activeParent === 'papa'
                  ? 'border-[#a3e635] bg-[#2a4232]'
                  : 'border-transparent hover:bg-white/5 opacity-80'
              }`}
              title="Jouer Papa Koala"
            >
              <SatietyBar label="Papa" value={family.papaSatiety} role="papa" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-testid="select-parent-maman"
              onPointerDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                koalaAudio.playUiClick();
                onSwitchParent('maman');
              }}
              className={`rounded-lg px-2 py-1 border transition-colors cursor-pointer text-left ${
                family.activeParent === 'maman'
                  ? 'border-[#f472b6] bg-[#362635]'
                  : 'border-transparent hover:bg-white/5 opacity-80'
              }`}
              title="Jouer Maman Koala"
            >
              <SatietyBar label="Maman" value={family.mamanSatiety} role="maman" />
            </button>

            <div className="px-1">
              <SatietyBar
                label={baby ? `Bébé ${baby.name}` : 'Enfants'}
                value={family.babySatiety}
                role="baby"
              />
            </div>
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
              onPointerDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                koalaAudio.playUiClick();
                onSwitchParent(family.activeParent === 'maman' ? 'papa' : 'maman');
              }}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#2e4436] hover:bg-[#3a5644] text-[#f4efe4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Changer de parent koala actif (Tab)"
            >
              Actif : {family.activeParent === 'maman' ? 'Maman' : 'Papa'}<span className="[@media(pointer:coarse)]:hidden"> [Tab]</span>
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
              <div className="hidden [@media(min-width:640px)_and_(min-height:501px)]:block text-[11px] text-[#bfd1c2] leading-tight whitespace-nowrap">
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
              <div className="hidden [@media(min-width:640px)_and_(min-height:501px)]:block text-[11px] text-[#bfd1c2] leading-tight whitespace-nowrap">
                {weatherCfg.impactLabel}
              </div>
            </div>
          </div>
        </div>

        {/* Top-Right: School, Chapters, Genie 4, Mute, Pause */}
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
            <span>École ({studentCount})<span className="[@media(pointer:coarse)]:hidden"> [K]</span></span>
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
            <span>Défis<span className="[@media(pointer:coarse)]:hidden"> [O]</span></span>
          </button>

          {onBackToHub && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="back-to-hub-btn"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                onBackToHub();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#5d7a66]/70 text-xs font-semibold text-[#e2f2e5] hover:brightness-110 transition-all shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: 'rgba(26, 44, 34, 0.92)' }}
              title={EXIT_LABEL}
            >
              <Home className="w-4 h-4 text-[#a3e635]" />
              <span className="hidden sm:inline">{EXIT_SHORT}</span>
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            data-testid="koala-toggle-touch-btn"
            aria-label={
              showTouchPad
                ? 'Masquer le joystick tactile'
                : 'Afficher le joystick tactile'
            }
            onPointerDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              koalaAudio.playUiClick();
              setShowTouchPad((v) => !v);
            }}
            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors shadow-lg cursor-pointer ${
              showTouchPad
                ? 'border-[#a3e635]/70 text-[#a3e635]'
                : 'border-[#4a6150]/70 text-[#f4efe4] hover:bg-[#2b4032]'
            }`}
            style={{ backgroundColor: 'rgba(22, 34, 27, 0.88)' }}
          >
            <Gamepad2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="koala-music-btn"
            aria-label={musicOn ? 'Couper la musique' : 'Activer la musique'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMusic();
            }}
            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors shadow-lg cursor-pointer ${
              musicOn
                ? 'border-[#a3e635]/60 text-[#a3e635]'
                : 'border-[#4a6150]/70 text-[#9db0a2]'
            }`}
            style={{ backgroundColor: 'rgba(22, 34, 27, 0.88)' }}
          >
            <Music className="w-4 h-4" />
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
              koalaAudio.playUiClick();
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
                  : COARSE_POINTER
                    ? 'À l’École des Koalas — Touchez École pour gérer les savoirs'
                    : 'À l’École des Koalas — Appuyez sur E ou École pour gérer les savoirs'}
            </div>
          </div>
        )}

        {/* Mobile / Android WebView Virtual Joystick + Jump & Action */}
        {showTouchPad && (
          <div
            className="flex items-end justify-between gap-3 pointer-events-none"
            data-testid="mobile-touch-controls"
          >
            <div className="pointer-events-auto">
              <VirtualJoystick
                testId="koala-joystick"
                label="Joystick Koala"
                size={shortScreen ? 96 : 118}
                accentColor={family.activeParent === 'maman' ? '#f472b6' : '#a3e635'}
                onVectorChange={handleJoystickChange}
              />
            </div>

            <div className="pointer-events-auto flex items-center gap-2 touch-none select-none pb-2">
              <button
                type="button"
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => {
                  koalaAudio.playUiClick();
                  onOpenSchool();
                }}
                className="px-3.5 h-12 rounded-2xl border border-[#d9a05b]/70 bg-[#33291b]/55 active:scale-95 text-[#fef3c7] text-xs font-bold shadow-lg whitespace-nowrap cursor-pointer"
              >
                École
              </button>
              <button
                type="button"
                data-testid="koala-jump-btn"
                aria-label="Sauter"
                onPointerDown={handleJumpDown}
                onPointerUp={handleJumpRelease}
                onPointerCancel={handleJumpRelease}
                className={`w-24 h-24 rounded-full border-[3px] text-[#fefce8] text-sm font-bold [text-shadow:0_1px_3px_rgb(0_0_0/0.9)] shadow-lg whitespace-nowrap transition-transform touch-none cursor-pointer ${
                  jumpPressed
                    ? 'scale-95 border-white bg-[#42754e]'
                    : 'border-[#a3e635]/70 bg-[#2b4d33]/45'
                }`}
              >
                Sauter
              </button>
            </div>
          </div>
        )}

        {/* Desktop & Tablet Bottom Strip (masqué sur un téléphone en paysage : place pour le jeu) */}
        <div className="flex items-end justify-between gap-4 [@media(max-height:500px)]:hidden">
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
