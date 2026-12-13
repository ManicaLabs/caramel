import React from 'react';
import type { SeasonId, SurvivalSkillId, WeatherId } from '../game/simulation';

export function EucalyptusLeafIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M19.5 4.5C13.5 4.5 7.5 8 5.5 14.5C4.8 16.8 5 18.8 5.5 19.5C6.2 20 8.2 20.2 10.5 19.5C17 17.5 19.5 11.5 19.5 4.5Z"
        fill="#7eb77f"
        stroke="#1b2d22"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 19.5C9.5 15.5 13.5 11 18.5 5.5"
        stroke="#e8f5e9"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function KoalaBadgeIcon({
  role = 'maman',
  className = 'w-6 h-6',
}: {
  role?: 'papa' | 'maman' | 'baby' | 'student';
  className?: string;
}) {
  const fur =
    role === 'papa'
      ? '#7c878e'
      : role === 'maman'
        ? '#97a1a8'
        : role === 'baby'
          ? '#b8c0c5'
          : '#8d99a0';

  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="5.5" cy="10" r="4" fill={fur} stroke="#1b2d22" strokeWidth="1.6" />
      <circle cx="5.5" cy="10" r="2" fill="#e9dfd1" />
      <circle cx="18.5" cy="10" r="4" fill={fur} stroke="#1b2d22" strokeWidth="1.6" />
      <circle cx="18.5" cy="10" r="2" fill="#e9dfd1" />
      <circle cx="12" cy="12.5" r="6.5" fill={fur} stroke="#1b2d22" strokeWidth="1.7" />
      <ellipse cx="12" cy="14" rx="2.1" ry="2.8" fill="#2c3135" />
      <circle cx="9.2" cy="11.4" r="0.9" fill="#1b2d22" />
      <circle cx="14.8" cy="11.4" r="0.9" fill="#1b2d22" />
      <circle cx="9" cy="11.1" r="0.3" fill="#ffffff" />
      <circle cx="14.6" cy="11.1" r="0.3" fill="#ffffff" />
    </svg>
  );
}

export function SeasonIcon({
  season,
  className = 'w-5 h-5',
}: {
  season: SeasonId;
  className?: string;
}) {
  if (season === 'spring') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M12 20V9M12 13C8.5 13 6 10.5 6 7C9.5 7 12 9.5 12 13ZM12 11C15.5 11 18 8.5 18 5C14.5 5 12 7.5 12 11Z"
          fill="#8bc34a"
          stroke="#1b2d22"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (season === 'summer') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" fill="#f4b942" stroke="#1b2d22" strokeWidth="1.6" />
        <path
          d="M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7.1 7.1M16.9 16.9L18.4 18.4M18.4 5.6L16.9 7.1M7.1 16.9L5.6 18.4"
          stroke="#f4b942"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (season === 'autumn') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M18 5C11 5 6 10 6 17C13 17 18 12 18 5Z"
          fill="#d98236"
          stroke="#1b2d22"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M5 19L15 9" stroke="#f7ead9" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 3V21M4.2 7.5L19.8 16.5M19.8 7.5L4.2 16.5"
        stroke="#b8d8eb"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.2" fill="#e2f1f8" stroke="#1b2d22" strokeWidth="1.4" />
    </svg>
  );
}

export function WeatherIcon({
  weather,
  className = 'w-5 h-5',
}: {
  weather: WeatherId;
  className?: string;
}) {
  if (weather === 'sunny') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="#f7c95c" stroke="#1b2d22" strokeWidth="1.6" />
        <path d="M12 2V4.5M12 19.5V22M2 12H4.5M19.5 12H22" stroke="#f7c95c" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (weather === 'heatwave') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="9" r="4.5" fill="#e8733a" stroke="#1b2d22" strokeWidth="1.6" />
        <path
          d="M5 17C7 15.5 9 18.5 11 17C13 15.5 15 18.5 17 17C18 16.2 19 16.5 20 17"
          stroke="#f4a261"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (weather === 'rain') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M7 14H17.5C19.4 14 21 12.4 21 10.5C21 8.7 19.6 7.2 17.8 7C17 4.7 14.8 3 12.2 3C9 3 6.4 5.4 6.2 8.5C4.4 8.9 3 10.5 3 12.4C3 13.3 4.8 14 7 14Z"
          fill="#9ab6c9"
          stroke="#1b2d22"
          strokeWidth="1.6"
        />
        <path d="M8 17L7 20M12.5 17L11.5 20M17 17L16 20" stroke="#7ec8e3" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (weather === 'storm') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M4 9H16C17.7 9 19 7.7 19 6C19 4.3 17.7 3 16 3M3 13H19C20.7 13 22 14.3 22 16C22 17.7 20.7 19 19 19M5 17H13"
          stroke="#d1e3ee"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M4 10H15.5C17 10 18 9 18 7.5C18 6 17 5 15.5 5M3 14.5H18.5C20 14.5 21 15.5 21 17C21 18.5 20 19.5 18.5 19.5"
        stroke="#cde5d0"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SkillIcon({
  skill,
  className = 'w-5 h-5',
}: {
  skill: SurvivalSkillId;
  className?: string;
}) {
  switch (skill) {
    case 'grimpette':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M8 20V4M16 20V4" stroke="#966c49" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M8 15L12 12L16 15M8 9L12 6L16 9" stroke="#a3d977" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'tri':
      return <EucalyptusLeafIcon className={className} />;
    case 'sieste':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M19 14.5A7.5 7.5 0 0 1 9.5 5A7.5 7.5 0 1 0 19 14.5Z"
            fill="#f5d078"
            stroke="#1b2d22"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'danger':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3L20 7V12.5C20 17 16.5 20 12 21.5C7.5 20 4 17 4 12.5V7L12 3Z"
            fill="#e9a44b"
            stroke="#1b2d22"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 8V13M12 16.2V16.5" stroke="#1b2d22" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'saut':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M5 17C7 10 11 7 19 7M19 7L15 4M19 7L15 10"
            stroke="#8ad1a4"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function SchoolIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M3 9L12 4L21 9L12 14L3 9Z"
        fill="#d9a05b"
        stroke="#1b2d22"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M7 11.5V16.5C7 18 9.2 19.5 12 19.5C14.8 19.5 17 18 17 16.5V11.5"
        stroke="#f3e9d2"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
