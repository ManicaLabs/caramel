import React, { useEffect, useRef } from 'react';
import { drawKoalaFace, type KoalaWho } from '../game/canopyArt';

/** La tête d'un koala de la famille : le même dessin que dans la forêt. */
export const KoalaFace: React.FC<{ who: KoalaWho; size: number }> = ({ who, size }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.width = canvas.height = size * 2;
    drawKoalaFace(ctx, size * 2, who);
  }, [who, size]);
  return <canvas ref={ref} className="pet-face" style={{ width: size, height: size }} aria-hidden="true" />;
};
