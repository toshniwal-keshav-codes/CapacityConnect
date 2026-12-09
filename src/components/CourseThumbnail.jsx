import React from 'react';
import {
  CloudSun,
  Satellite,
  Globe2,
  Code2,
  Wind,
  ShieldAlert,
  BookOpen,
} from 'lucide-react';

const THEME_MAP = {
  weather: {
    bg: 'bg-navy',
    accent: 'text-golden',
    chip: 'bg-burnt text-white',
    Icon: CloudSun,
    patternColor: '#0a4668',
  },
  satellite: {
    bg: 'bg-navy-dark',
    accent: 'text-burnt',
    chip: 'bg-golden text-navy',
    Icon: Satellite,
    patternColor: '#003049',
  },
  climate: {
    bg: 'bg-[#0b3c49]',
    accent: 'text-golden',
    chip: 'bg-beige text-navy',
    Icon: Globe2,
    patternColor: '#134e5e',
  },
  python: {
    bg: 'bg-navy',
    accent: 'text-golden',
    chip: 'bg-burnt text-white',
    Icon: Code2,
    patternColor: '#0f4c6e',
  },
  atmosphere: {
    bg: 'bg-[#103b54]',
    accent: 'text-beige',
    chip: 'bg-golden text-navy',
    Icon: Wind,
    patternColor: '#184e6e',
  },
  disaster: {
    bg: 'bg-[#3b1c1c]',
    accent: 'text-golden',
    chip: 'bg-crimson text-white',
    Icon: ShieldAlert,
    patternColor: '#522525',
  },
};

export default function CourseThumbnail({ thumbnail, category, className = 'h-40' }) {
  const isUrl =
    typeof thumbnail === 'string' &&
    (thumbnail.startsWith('http://') ||
      thumbnail.startsWith('https://') ||
      thumbnail.startsWith('data:'));

  if (isUrl) {
    return (
      <div className={`relative w-full overflow-hidden bg-navy ${className}`}>
        <img
          src={thumbnail}
          alt={category || 'Course thumbnail'}
          className="w-full h-full object-cover"
        />
        {category && (
          <span className="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-navy/90 text-golden">
            {category}
          </span>
        )}
      </div>
    );
  }

  const theme = THEME_MAP[thumbnail] || {
    bg: 'bg-navy',
    accent: 'text-golden',
    chip: 'bg-burnt text-white',
    Icon: BookOpen,
    patternColor: '#0a4668',
  };
  const Icon = theme.Icon;

  return (
    <div
      className={`relative w-full overflow-hidden flex items-center justify-center ${theme.bg} ${className}`}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-35"
        viewBox="0 0 400 180"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <circle cx="340" cy="30" r="75" fill={theme.patternColor} />
        <circle cx="55" cy="155" r="60" fill={theme.patternColor} />
        <path
          d="M0 140 Q 100 105 200 135 T 400 120 L 400 180 L 0 180 Z"
          fill={theme.patternColor}
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center gap-2">
        <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shadow-sm">
          <Icon className={`w-7 h-7 ${theme.accent}`} />
        </div>
      </div>

      {category && (
        <span
          className={`absolute bottom-2.5 left-3 z-10 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide ${theme.chip}`}
        >
          {category}
        </span>
      )}
    </div>
  );
}
