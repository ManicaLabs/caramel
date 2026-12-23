import React, { useEffect, useRef, useState } from 'react';

export interface JoystickVector {
  x: number;
  y: number;
  active: boolean;
}

/** Les touches à l'écran : toujours sur un petit écran ou un écran tactile, au choix sinon (page Pause). */
export function useTouchPad() {
  const [show, setShow] = useState(
    () =>
      typeof window !== 'undefined' &&
      (window.innerWidth < 1280 ||
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        Boolean(window.matchMedia?.('(pointer: coarse)').matches)),
  );
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 1280) setShow(true);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return [show, setShow] as const;
}

interface VirtualJoystickProps {
  onVectorChange: (vec: JoystickVector) => void;
  size?: number;
  accentColor?: string;
  label?: string;
  testId?: string;
  /** Gauche et droite seulement. */
  horizontal?: boolean;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  onVectorChange,
  size = 122,
  accentColor = '#a3e635',
  label = 'Déplacer',
  testId = 'virtual-joystick',
  horizontal = false,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0, active: false });

  const maxRadius = size * 0.34;

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = horizontal ? 0 : clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(maxRadius, dist);
    const angle = Math.atan2(dy, dx);
    const ox = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const oy = dist > 0 ? Math.sin(angle) * clampedDist : 0;

    setKnobOffset({ x: ox, y: oy, active: true });
    onVectorChange({
      x: maxRadius > 0 ? ox / maxRadius : 0,
      y: maxRadius > 0 ? oy / maxRadius : 0,
      active: true,
    });
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setKnobOffset({ x: 0, y: 0, active: false });
    onVectorChange({ x: 0, y: 0, active: false });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    resetStick();
  };

  const knobSize = Math.round(size * 0.42);

  return (
    <div className="flex flex-col items-center gap-1 select-none touch-none">
      <div
        ref={padRef}
        role="application"
        aria-label={label}
        data-testid={testId}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className="relative rounded-full border-2 flex items-center justify-center shadow-xl touch-none select-none cursor-grab active:cursor-grabbing"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderColor: knobOffset.active ? accentColor : 'rgba(255, 255, 255, 0.45)',
          backgroundColor: 'rgba(18, 28, 22, 0.32)',
        }}
      >
        {/* Crosshair direction ticks */}
        {!horizontal && (
          <>
            <span className="absolute top-2 text-[10px] text-white/70 pointer-events-none">▲</span>
            <span className="absolute bottom-2 text-[10px] text-white/70 pointer-events-none">▼</span>
          </>
        )}
        <span className="absolute left-2.5 text-[10px] text-white/70 pointer-events-none">◄</span>
        <span className="absolute right-2.5 text-[10px] text-white/70 pointer-events-none">►</span>

        {/* Inner guide ring */}
        <div
          className="rounded-full border border-white/12 pointer-events-none"
          style={{ width: `${size * 0.62}px`, height: `${size * 0.62}px` }}
        />

        {/* Draggable Thumb Knob */}
        <div
          className="absolute rounded-full border-2 shadow-lg pointer-events-none transition-transform duration-75"
          style={{
            width: `${knobSize}px`,
            height: `${knobSize}px`,
            borderColor: '#ffffff',
            backgroundColor: knobOffset.active ? accentColor : 'rgba(244, 239, 228, 0.62)',
            transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
          }}
        />
      </div>
    </div>
  );
};
