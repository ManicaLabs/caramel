import React from 'react';
import type { AnimalGameId } from '../games/registry';
import { moreGame } from '../games/more';

export const AnimalBadgeIcon: React.FC<{
  animal: AnimalGameId;
  className?: string;
}> = ({ animal, className = 'w-11 h-11' }) => {
  const more = moreGame(animal);
  if (more) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        {more.icon}
      </svg>
    );
  }
  switch (animal) {
    case 'koala':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <circle cx="11" cy="20" r="7" fill="#9ca7af" stroke="#18261d" strokeWidth="2.2" />
          <circle cx="37" cy="20" r="7" fill="#9ca7af" stroke="#18261d" strokeWidth="2.2" />
          <circle cx="11" cy="20" r="3.4" fill="#efe6d8" />
          <circle cx="37" cy="20" r="3.4" fill="#efe6d8" />
          <circle cx="24" cy="25" r="13.5" fill="#9ca7af" stroke="#18261d" strokeWidth="2.2" />
          <ellipse cx="24" cy="26.5" rx="3.5" ry="5" fill="#23282c" />
          <circle cx="18.5" cy="22.5" r="1.8" fill="#18261d" />
          <circle cx="29.5" cy="22.5" r="1.8" fill="#18261d" />
          <circle cx="15" cy="13" r="3" fill="#f9a8d4" stroke="#18261d" strokeWidth="1.4" />
        </svg>
      );

    case 'chat':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M12 22 Q10 8 21 16 Z" fill="#3b3f58" stroke="#141624" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M36 22 Q38 8 27 16 Z" fill="#3b3f58" stroke="#141624" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M14 19 Q13 11 19 16 Z" fill="#fda4af" />
          <path d="M34 19 Q35 11 29 16 Z" fill="#fda4af" />
          <path d="M11 26 C11 17 17 14 24 14 C31 14 37 17 37 26 C37 35 31 39 24 39 C17 39 11 35 11 26 Z" fill="#474c6b" stroke="#141624" strokeWidth="2.2" />
          <ellipse cx="18.5" cy="24" rx="2.6" ry="3" fill="#fde047" />
          <ellipse cx="29.5" cy="24" rx="2.6" ry="3" fill="#fde047" />
          <ellipse cx="18.5" cy="24" rx="1" ry="2.2" fill="#141624" />
          <ellipse cx="29.5" cy="24" rx="1" ry="2.2" fill="#141624" />
          <ellipse cx="24" cy="29.5" rx="2.2" ry="1.5" fill="#f9a8d4" />
          <path d="M14 28 Q10 27 7 27 M14 31 Q11 32 8 32 M34 28 Q38 27 41 27 M34 31 Q37 32 40 32" stroke="#cbd5e1" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'chien':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M14 17 C6 18 6 33 12 34 C16 34 16 24 14 17 Z" fill="#925e33" stroke="#1f1710" strokeWidth="2.2" />
          <path d="M34 17 C42 18 42 33 36 34 C32 34 32 24 34 17 Z" fill="#925e33" stroke="#1f1710" strokeWidth="2.2" />
          <circle cx="24" cy="25" r="13" fill="#d99b52" stroke="#1f1710" strokeWidth="2.2" />
          <ellipse cx="24" cy="30" rx="6.5" ry="5" fill="#f5e6cc" />
          <ellipse cx="24" cy="27.5" rx="3.4" ry="2.4" fill="#1f1710" />
          <circle cx="19" cy="22" r="2" fill="#1f1710" />
          <circle cx="29" cy="22" r="2" fill="#1f1710" />
          <path d="M22 33 Q24 37 26 33" fill="#f472b6" stroke="#1f1710" strokeWidth="1.4" />
        </svg>
      );

    case 'poney':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M15 17 Q12 7 20 13 Z" fill="#f3d2b3" stroke="#241914" strokeWidth="2" strokeLinejoin="round" />
          <path d="M33 17 Q36 7 28 13 Z" fill="#f3d2b3" stroke="#241914" strokeWidth="2" strokeLinejoin="round" />
          <path d="M13 24 C13 16 17 13 24 13 C31 13 35 16 35 24 C35 30 33 37 24 38 C15 37 13 30 13 24 Z" fill="#f5d9ba" stroke="#241914" strokeWidth="2.2" />
          <path d="M14 17 Q20 9 28 12 Q34 13 33 19 Q27 15 21 19 Q17 21 14 17 Z" fill="#ec4899" stroke="#241914" strokeWidth="1.7" />
          <ellipse cx="24" cy="33" rx="7" ry="5" fill="#fce7f3" />
          <circle cx="19" cy="24" r="2.1" fill="#241914" />
          <circle cx="29" cy="24" r="2.1" fill="#241914" />
          <circle cx="18.3" cy="23.2" r="0.7" fill="#ffffff" />
          <circle cx="28.3" cy="23.2" r="0.7" fill="#ffffff" />
          <circle cx="21.5" cy="33" r="1.2" fill="#be185d" />
          <circle cx="26.5" cy="33" r="1.2" fill="#be185d" />
        </svg>
      );

    case 'cheval':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          {/* Flowing chestnut neck & curved profile horse head */}
          <path
            d="M11 40 C12 28 14 18 20 13 C23 10 29 10 33 15 C36 19 39 23 40 27 C40 30 37 32 34 31 C30 30 28 28 26 26 C24 31 23 36 22 40 Z"
            fill="#d27c38"
            stroke="#1f140d"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Flowing dark mane */}
          <path
            d="M21 12 C14 14 11 22 9 32 C12 31 15 26 17 20 C19 16 20 14 21 12 Z"
            fill="#3b1c0a"
            stroke="#1f140d"
            strokeWidth="1.6"
          />
          {/* Curved horse ear */}
          <path d="M21 12 Q21 5 25 5 Q27 9 25 13 Z" fill="#d27c38" stroke="#1f140d" strokeWidth="1.8" />
          {/* Cream blaze & soft muzzle */}
          <path d="M30 14 Q35 19 37 25 Q35 26 29 17 Z" fill="#fef3c7" />
          <ellipse cx="37" cy="28" rx="3.4" ry="2.8" fill="#f5cbb0" />
          <circle cx="27" cy="18.5" r="2.2" fill="#1f140d" />
          <circle cx="26.3" cy="17.8" r="0.8" fill="#ffffff" />
          <circle cx="37.5" cy="27" r="1.1" fill="#3b1c0a" />
        </svg>
      );

    case 'dauphin':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M19 15 Q23 6 27 8 Q26 14 27 16 Z" fill="#38bdf8" stroke="#0c2638" strokeWidth="2" />
          <path d="M10 30 C12 16 26 14 37 22 C40 24 43 24 43 26 C43 28 38 28 35 29 C28 33 20 33 14 32 Q10 37 8 36 Q11 31 10 30 Z" fill="#38bdf8" stroke="#0c2638" strokeWidth="2.2" />
          <path d="M17 28 Q26 31 34 26 Q28 24 19 25 Z" fill="#e0f2fe" />
          <circle cx="32" cy="21" r="1.8" fill="#0c2638" />
        </svg>
      );

    case 'lion':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path
            d="M24 7 Q30 7 32 11 Q38 11 38 17 Q42 22 39 27 Q40 34 34 36 Q30 41 24 39 Q18 41 14 36 Q8 34 9 27 Q6 22 10 17 Q10 11 16 11 Q18 7 24 7 Z"
            fill="#b45309"
            stroke="#241407"
            strokeWidth="2.2"
          />
          <circle cx="14" cy="14" r="4.2" fill="#f59e0b" stroke="#241407" strokeWidth="1.8" />
          <circle cx="34" cy="14" r="4.2" fill="#f59e0b" stroke="#241407" strokeWidth="1.8" />
          <circle cx="24" cy="26" r="11" fill="#fbbf24" stroke="#241407" strokeWidth="2" />
          <ellipse cx="24" cy="30" rx="5" ry="4" fill="#fef3c7" />
          <ellipse cx="24" cy="29" rx="2.4" ry="1.8" fill="#451a03" />
          <circle cx="19.5" cy="23.5" r="1.8" fill="#241407" />
          <circle cx="28.5" cy="23.5" r="1.8" fill="#241407" />
        </svg>
      );

    case 'capybara':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <circle cx="24" cy="11" r="4.5" fill="#f97316" stroke="#26190d" strokeWidth="1.8" />
          <path d="M24 6.5 Q26 4 27 5" stroke="#4d7c0f" strokeWidth="2" strokeLinecap="round" />
          <circle cx="14" cy="19" r="3.5" fill="#8c6239" stroke="#26190d" strokeWidth="1.8" />
          <circle cx="34" cy="19" r="3.5" fill="#8c6239" stroke="#26190d" strokeWidth="1.8" />
          <path d="M10 31 C9 20 14 15 24 15 C34 15 39 20 38 31 C37 36 32 37 24 37 C16 37 11 36 10 31 Z" fill="#a47549" stroke="#26190d" strokeWidth="2.2" />
          <path d="M15 23 Q18 25 20 23 M28 23 Q30 25 33 23" stroke="#26190d" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="24" cy="30" rx="6" ry="4" fill="#7c522c" />
          <circle cx="22" cy="29.5" r="1.1" fill="#26190d" />
          <circle cx="26" cy="29.5" r="1.1" fill="#26190d" />
        </svg>
      );

    case 'dragon':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M15 16 Q10 10 11 7 Q16 9 19 13 Z" fill="#fbbf24" stroke="#240b0b" strokeWidth="1.8" />
          <path d="M33 16 Q38 10 37 7 Q32 9 29 13 Z" fill="#fbbf24" stroke="#240b0b" strokeWidth="1.8" />
          <path d="M12 24 C12 14 18 13 24 13 C30 13 36 14 36 24 C36 32 32 38 24 38 C16 38 12 32 12 24 Z" fill="#dc2626" stroke="#240b0b" strokeWidth="2.2" />
          <path d="M18 28 Q24 33 30 28 C30 34 27 37 24 37 C21 37 18 34 18 28 Z" fill="#fde047" />
          <ellipse cx="18.5" cy="22" rx="2.5" ry="2.2" fill="#fef08a" />
          <ellipse cx="29.5" cy="22" rx="2.5" ry="2.2" fill="#fef08a" />
          <circle cx="21.5" cy="31" r="1.3" fill="#240b0b" />
          <circle cx="26.5" cy="31" r="1.3" fill="#240b0b" />
        </svg>
      );

    case 'licorne':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          {/* Graceful side-profile unicorn head & arched neck */}
          <path
            d="M11 40 C12 28 14 19 20 14 C24 11 30 12 34 17 C37 21 39 24 40 27 C40 30 37 31 33 30 C30 29 28 28 26 26 C24 31 23 36 22 40 Z"
            fill="#ffffff"
            stroke="#4c1d95"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Rainbow mane curls */}
          <path d="M21 13 C15 15 11 21 10 28" stroke="#f472b6" strokeWidth="4" strokeLinecap="round" />
          <path d="M19 18 C14 21 11 26 10 32" stroke="#fde047" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M17 24 C13 27 11 32 10 36" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" />
          {/* Curved ear */}
          <path d="M20 13 Q19 6 23 6 Q25 9 23 13 Z" fill="#ffffff" stroke="#4c1d95" strokeWidth="1.7" />
          {/* Golden spiral horn */}
          <path d="M26 12 Q32 4 36 3 Q34 10 29 14 Z" fill="#fde047" stroke="#a16207" strokeWidth="1.6" />
          {/* Pastel muzzle blush & eye */}
          <ellipse cx="36.5" cy="27" rx="3.2" ry="2.4" fill="#fce7f3" />
          <circle cx="27.5" cy="19" r="2.2" fill="#4c1d95" />
          <circle cx="26.8" cy="18.3" r="0.8" fill="#ffffff" />
        </svg>
      );

    case 'ours':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <circle cx="13" cy="14" r="5.5" fill="#7c4a26" stroke="#1c1108" strokeWidth="2.2" />
          <circle cx="35" cy="14" r="5.5" fill="#7c4a26" stroke="#1c1108" strokeWidth="2.2" />
          <circle cx="13" cy="14" r="2.5" fill="#c79263" />
          <circle cx="35" cy="14" r="2.5" fill="#c79263" />
          <circle cx="24" cy="26" r="13.5" fill="#8b542c" stroke="#1c1108" strokeWidth="2.2" />
          <ellipse cx="24" cy="30" rx="6.5" ry="5" fill="#e6c39c" />
          <ellipse cx="24" cy="28" rx="3.2" ry="2.2" fill="#1c1108" />
          <circle cx="18.5" cy="22.5" r="1.9" fill="#1c1108" />
          <circle cx="29.5" cy="22.5" r="1.9" fill="#1c1108" />
        </svg>
      );

    case 'baleine':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M23 13 Q20 7 16 9 M25 13 Q28 7 32 9" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
          <path d="M10 27 C10 15 24 14 35 19 C40 22 40 31 33 34 C25 36 16 34 11 31 Q8 38 6 36 Q9 31 10 27 Z" fill="#2563eb" stroke="#0c1c36" strokeWidth="2.2" />
          <path d="M17 30 Q26 35 37 29 L36 33 Q26 35 17 33 Z" fill="#dbeafe" />
          <circle cx="31" cy="23" r="1.9" fill="#ffffff" />
          <circle cx="31" cy="23" r="0.9" fill="#0c1c36" />
        </svg>
      );

    case 'chouette':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M12 16 Q9 8 11 7 Q16 10 19 14 Z" fill="#7c5d41" stroke="#1c1712" strokeWidth="2" />
          <path d="M36 16 Q39 8 37 7 Q32 10 29 14 Z" fill="#7c5d41" stroke="#1c1712" strokeWidth="2" />
          <ellipse cx="24" cy="26" rx="13" ry="13.5" fill="#8f6c4d" stroke="#1c1712" strokeWidth="2.2" />
          <circle cx="18.5" cy="23" r="5" fill="#fef3c7" stroke="#1c1712" strokeWidth="1.6" />
          <circle cx="29.5" cy="23" r="5" fill="#fef3c7" stroke="#1c1712" strokeWidth="1.6" />
          <circle cx="18.5" cy="23" r="2.2" fill="#1c1712" />
          <circle cx="29.5" cy="23" r="2.2" fill="#1c1712" />
          <path d="M22 27 Q24 25 26 27 Q24 32 24 32 Z" fill="#f59e0b" stroke="#1c1712" strokeWidth="1.4" />
        </svg>
      );

    case 'perroquet':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M18 11 Q24 5 30 11" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="24" cy="25" r="13" fill="#ef4444" stroke="#1c1917" strokeWidth="2.2" />
          <circle cx="18" cy="23" r="4.5" fill="#ffffff" />
          <circle cx="30" cy="23" r="4.5" fill="#ffffff" />
          <circle cx="18.5" cy="23" r="1.8" fill="#1c1917" />
          <circle cx="29.5" cy="23" r="1.8" fill="#1c1917" />
          <path d="M20 26 Q24 25 28 26 Q27 33 24 34 Q21 33 20 26 Z" fill="#f59e0b" stroke="#1c1917" strokeWidth="1.8" />
        </svg>
      );

    case 'pingouin':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <ellipse cx="24" cy="26" rx="13" ry="14.5" fill="#1e293b" stroke="#09111a" strokeWidth="2.2" />
          <path d="M15 24 Q15 16 20 18 Q24 20 28 18 Q33 16 33 24 Q33 37 24 37 Q15 37 15 24 Z" fill="#f8fafc" />
          <circle cx="19" cy="22" r="1.8" fill="#09111a" />
          <circle cx="29" cy="22" r="1.8" fill="#09111a" />
          <path d="M21 26 Q24 25 27 26 Q24 31 21 26 Z" fill="#f97316" stroke="#09111a" strokeWidth="1.4" />
        </svg>
      );

    case 'poussin':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M23 11 Q24 6 27 8 M24 11 Q21 6 19 9" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="26" r="13" fill="#fde047" stroke="#292108" strokeWidth="2.2" />
          <circle cx="19" cy="24" r="1.9" fill="#292108" />
          <circle cx="29" cy="24" r="1.9" fill="#292108" />
          <path d="M21.5 28 Q24 26 26.5 28 Q24 32 21.5 28 Z" fill="#f97316" stroke="#292108" strokeWidth="1.5" />
          <circle cx="15.5" cy="28" r="2.2" fill="#fca5a5" opacity="0.7" />
          <circle cx="32.5" cy="28" r="2.2" fill="#fca5a5" opacity="0.7" />
        </svg>
      );
  }
};
