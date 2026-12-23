import React, { useCallback, useRef, useState } from 'react';
import { Pause, Trophy } from 'lucide-react';
import { koalaAudio } from '../game/audio';
import type { KoalaWho } from '../game/canopyArt';
import type { TouchInputState } from '../game/CanopyCanvas';
import {
  LEVEL_DAYS,
  SEASON_CONFIGS,
  WEATHER_CONFIGS,
  type ClimateState,
  type FamilyState,
  type ParentRole,
} from '../game/simulation';
import { getAnimalMeta } from '../games/registry';
import { KoalaFace } from './KoalaFace';
import { VirtualJoystick, type JoystickVector } from './VirtualJoystick';
import { nb } from '../games/caramel';

interface KoalaHudProps {
  family: FamilyState;
  climate: ClimateState;
  level: number;
  nearestZone: 'nest' | 'school' | null;
  announcement: string | null;
  showTouchPad: boolean;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  onSwitchParent: (role: ParentRole) => void;
  onOpenSchool: () => void;
  onOpenChapters: () => void;
  onPause: () => void;
}

const meta = getAnimalMeta('koala');
/** Les boutons du jeu ne gardent pas le focus : Espace doit faire sauter, pas rappuyer dessus. */
const noFocus = (e: React.SyntheticEvent) => e.preventDefault();

/** Un membre de la famille et sa jauge de faim ; toucher Papa ou Maman = jouer avec lui ou elle. */
const Kin: React.FC<{ who: KoalaWho; name: string; fed: number; active?: boolean; onPick?: () => void }> = ({
  who,
  name,
  fed,
  active,
  onPick,
}) => {
  const value = Math.round(Math.max(0, Math.min(100, fed)));
  const tone = value < 30 ? 'is-low' : value < 55 ? '' : 'is-good';
  const body = (
    <>
      <KoalaFace who={who} size={34} />
      <span>
        {name}
        <span className={`mg-goal-bar ${tone}`} role="img" aria-label={`${name} : ventre plein à ${value} %`}>
          <i style={{ width: `${value}%` }} />
        </span>
      </span>
    </>
  );
  const className = `mg-kin ${active ? 'is-active' : ''} ${tone}`;
  return onPick ? (
    <button type="button" tabIndex={-1} aria-pressed={active} data-testid={`select-parent-${who}`} onPointerDown={noFocus} onMouseDown={noFocus} onClick={onPick} className={className}>
      {body}
    </button>
  ) : (
    <div className={className}>{body}</div>
  );
};

export const KoalaHud: React.FC<KoalaHudProps> = ({
  family,
  climate,
  level,
  nearestZone,
  announcement,
  showTouchPad,
  touchInputRef,
  onSwitchParent,
  onOpenSchool,
  onOpenChapters,
  onPause,
}) => {
  const [jumpPressed, setJumpPressed] = useState(false);
  const jumpPointerIdRef = useRef<number | null>(null);
  const season = SEASON_CONFIGS[climate.season];
  const weather = WEATHER_CONFIGS[climate.weather];

  // le but : arriver au jour du niveau ; après le dernier niveau, la barre suit la journée
  const target = LEVEL_DAYS[level - 1];
  const from = LEVEL_DAYS[level - 2] ?? 1;
  const progress = target ? (climate.day + climate.dayTime - from) / (target - from) : climate.dayTime;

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

  const tap = (run: () => void) => () => {
    koalaAudio.playUiClick();
    run();
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between">
      <div>
        {/* Bandeau : la famille, le but, la pause ; le reste est dans la page Pause */}
        <header className="mg-hud is-family">
          <div className="mg-chip mg-family">
            <Kin who="papa" name="Papa" fed={family.papaSatiety} active={family.activeParent === 'papa'} onPick={tap(() => onSwitchParent('papa'))} />
            <Kin who="maman" name="Maman" fed={family.mamanSatiety} active={family.activeParent === 'maman'} onPick={tap(() => onSwitchParent('maman'))} />
            <Kin who="baby" name="Bébé" fed={family.babySatiety} />
          </div>

          <button
            type="button"
            tabIndex={-1}
            data-testid="open-chapters-btn"
            aria-label={`${season.label}, jour ${climate.day}${target ? ` sur ${target}` : ''}. Voir les défis`}
            onPointerDown={noFocus}
            onMouseDown={noFocus}
            onClick={tap(onOpenChapters)}
            className="mg-chip mg-goal"
          >
            <span aria-hidden="true">{season.icon}</span>
            <span className="mg-goal-bar">
              <i style={{ width: `${Math.max(0, Math.min(100, 100 * progress))}%` }} />
            </span>
            <b>Jour {climate.day}{target ? `/${target}` : ''}</b>
            <Trophy />
          </button>

          <button type="button" tabIndex={-1} aria-label="Pause" onPointerDown={noFocus} onMouseDown={noFocus} onClick={tap(onPause)} className="mg-chip mg-pause">
            <Pause className="w-5 h-5 fill-current" />
          </button>

          <div className="mg-metrics">
            <span className={family.basket >= family.maxBasket ? 'is-good' : ''}>
              Panier <b data-testid="hud-basket">{family.basket}/{family.maxBasket}</b>
            </span>
            <span>Nid <b data-testid="hud-nest-stock">{family.nestStock}</b></span>
            <span data-testid="hud-climate">{weather.icon} {weather.label}</span>
            <span><b data-testid="hud-score">{Math.round(family.score)}</b> point{Math.round(family.score) > 1 ? 's' : ''}</span>
          </div>
        </header>

        {announcement && (
          <div className="flex justify-center px-4 pt-1">
            <div key={announcement} className="mg-banner" role="status">{nb(announcement)}</div>
          </div>
        )}
      </div>

      <footer className="px-3 pb-3 flex flex-col gap-2">
        <div className="flex items-end justify-between gap-2" data-testid="mobile-touch-controls">
          {showTouchPad ? (
            <div className="pointer-events-auto">
              <VirtualJoystick
                testId="koala-joystick"
                size={window.innerHeight <= 500 ? 104 : 118}
                accentColor={meta.accentColor}
                onVectorChange={handleJoystickChange}
              />
            </div>
          ) : <span />}

          <div className="flex items-end gap-2" style={{ '--acc': meta.accentColor } as React.CSSProperties}>
            <button
              type="button"
              tabIndex={-1}
              data-testid="open-school-btn"
              onPointerDown={noFocus}
              onMouseDown={noFocus}
              onClick={tap(onOpenSchool)}
              className={`mg-act is-small ${nearestZone === 'school' ? 'is-near' : ''}`}
            >
              <span aria-hidden="true">🎓</span>
              École
            </button>
            {showTouchPad && (
              <button
                type="button"
                data-testid="koala-jump-btn"
                onPointerDown={handleJumpDown}
                onPointerUp={handleJumpRelease}
                onPointerCancel={handleJumpRelease}
                onLostPointerCapture={handleJumpRelease}
                className={`mg-act ${jumpPressed ? 'is-down' : ''}`}
              >
                Sauter
              </button>
            )}
          </div>
        </div>

        <div className="hidden lg:flex justify-center">
          <span className="mg-stick-label">{meta.controlsHint} · Tab Papa ou Maman · P Pause · M Son</span>
        </div>
      </footer>
    </div>
  );
};
