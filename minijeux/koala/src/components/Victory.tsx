import React from 'react';
import { Star } from 'lucide-react';

const COLORS = ['#fde047', '#fb7185', '#38bdf8', '#a3e635', '#f9a8d4', '#fb923c'];

/** Pluie de confettis, une seule fois (rien si l'appareil demande moins d'animations). */
export const Confetti: React.FC = () => (
  <div className="victory-confetti absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
    {Array.from({ length: 36 }, (_, i) => (
      <span
        key={i}
        style={{
          left: `${(i * 37 + 5) % 100}%`,
          backgroundColor: COLORS[i % COLORS.length],
          animationDelay: `${((i * 53) % 100) / 80}s`,
          animationDuration: `${2.4 + ((i * 29) % 10) / 6}s`,
        }}
      />
    ))}
  </div>
);

/** Les étoiles gagnées arrivent une par une. */
export const VictoryStars: React.FC<{ stars: number }> = ({ stars }) => (
  <div className="victory-stars flex items-end justify-center gap-2" role="img" aria-label={`${stars} étoile${stars > 1 ? 's' : ''} sur 3`}>
    {[1, 2, 3].map((n) => (
      <Star
        key={n}
        style={{ animationDelay: `${0.25 + n * 0.25}s` }}
        className={`${n === 2 ? 'w-14 h-14 mb-2' : 'w-11 h-11'} ${
          n <= stars ? 'victory-star text-[#b45309] fill-[#fbbf24]' : 'text-[#d9c6b8] fill-[#f0e6dc]'
        }`}
      />
    ))}
  </div>
);
