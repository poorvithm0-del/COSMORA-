import React, { useState } from 'react';
import type { MissionRecord } from '../types/cosmora';

interface MissionMediaProps {
  src?: string;
  alt: string;
  schematicType?: MissionRecord['schematicType'];
  accentColor?: string;
  className?: string;
}

export const MissionMedia: React.FC<MissionMediaProps> = ({
  src,
  alt,
  schematicType = 'voyager',
  accentColor = '#22d3ee',
  className = 'w-full h-44 object-cover',
}) => {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center relative overflow-hidden bg-[#070d1d] ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 30% 30%, ${accentColor}26, transparent 60%), linear-gradient(135deg, #060b18 0%, #0e1930 100%)`,
      }}
      role="img"
      aria-label={alt}
    >
      <svg viewBox="0 0 220 120" className="w-3/4 h-3/4 opacity-85">
        <defs>
          <radialGradient id="sg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.45" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="110" cy="60" rx="88" ry="26" fill="none" stroke={accentColor} strokeOpacity="0.28" strokeDasharray="4 4" />
        <circle cx="110" cy="60" r="36" fill="url(#sg)" />
        {schematicType === 'jwst' ? (
          <g transform="translate(110 60)">
            <polygon points="0,-24 22,0 0,24 -22,0" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
            <polygon points="0,-16 14,-8 14,8 0,16 -14,8 -14,-8" fill="#fbbf24" fillOpacity="0.28" stroke="#fbbf24" strokeWidth="1.5" />
          </g>
        ) : schematicType === 'station' ? (
          <g transform="translate(110 60)" stroke={accentColor} strokeWidth="2" fill="none">
            <line x1="-58" y1="0" x2="58" y2="0" />
            <rect x="-46" y="-22" width="12" height="44" fill={accentColor} fillOpacity="0.16" />
            <rect x="34" y="-22" width="12" height="44" fill={accentColor} fillOpacity="0.16" />
            <rect x="-10" y="-8" width="20" height="16" fill="#cbd5e1" fillOpacity="0.25" stroke="#e2e8f0" />
          </g>
        ) : (
          <g transform="translate(110 60)" stroke={accentColor} strokeWidth="1.8" fill="none">
            <path d="M-26,-16 Q-8,0 -26,16" stroke="#e2e8f0" strokeWidth="2.5" />
            <circle cx="-6" cy="0" r="7" fill={accentColor} fillOpacity="0.3" />
            <line x1="1" y1="-2" x2="48" y2="-18" />
            <line x1="1" y1="4" x2="36" y2="18" />
          </g>
        )}
        <circle cx="42" cy="24" r="1.4" fill="#e2e8f0" opacity="0.7" />
        <circle cx="178" cy="30" r="1.8" fill="#e2e8f0" opacity="0.6" />
        <circle cx="164" cy="94" r="1.2" fill="#e2e8f0" opacity="0.5" />
      </svg>
    </div>
  );
};
