import React from 'react';

interface CivicLogoProps {
  compact?: boolean;
  className?: string;
}

export const CivicLogo: React.FC<CivicLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none shrink-0 ${className}`}>
      {/* Eye-shaped mark with Vizag skyline & ocean waves */}
      <svg
        width={compact ? 40 : 48}
        height={compact ? 26 : 32}
        viewBox="0 0 64 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ce-eye-grad" x1="0" y1="0" x2="64" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0b2244" />
            <stop offset="55%" stopColor="#1663e6" />
            <stop offset="100%" stopColor="#0ea5a4" />
          </linearGradient>
          <linearGradient id="ce-iris-grad" x1="18" y1="6" x2="46" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0b2244" />
            <stop offset="65%" stopColor="#1663e6" />
            <stop offset="100%" stopColor="#2dd4bf" />
          </linearGradient>
          <clipPath id="ce-iris-clip">
            <circle cx="32" cy="20" r="12.5" />
          </clipPath>
        </defs>
        {/* Outer eye curve */}
        <path
          d="M3 20C10.5 7.5 21 3 32 3C43 3 53.5 7.5 61 20C53.5 32.5 43 37 32 37C21 37 10.5 32.5 3 20Z"
          fill="#ffffff"
          stroke="url(#ce-eye-grad)"
          strokeWidth="3.5"
        />
        {/* Iris */}
        <circle cx="32" cy="20" r="12.5" fill="url(#ce-iris-grad)" />
        {/* Stylized skyline + waves inside iris */}
        <g clipPath="url(#ce-iris-clip)">
          <rect x="21" y="16" width="3.5" height="9" fill="#081a36" />
          <rect x="25.5" y="12" width="4" height="13" fill="#081a36" />
          <rect x="30.5" y="14" width="3.5" height="11" fill="#081a36" />
          <rect x="35" y="10.5" width="4" height="14.5" fill="#081a36" />
          <rect x="40" y="15" width="3.5" height="10" fill="#081a36" />
          {/* Golden beacon star */}
          <path
            d="M32 14.5L33 17.5L36 18.5L33 19.5L32 22.5L31 19.5L28 18.5L31 17.5L32 14.5Z"
            fill="#facc15"
          />
          {/* Ocean wave */}
          <path
            d="M17 26C22 23 27 28 32 25.5C37 23 42 27.5 47 25V36H17V26Z"
            fill="#22d3ee"
          />
          <path
            d="M17 29C22 26.5 27 30.5 32 28.5C37 26.5 42 30 47 28V36H17V29Z"
            fill="#0284c7"
          />
        </g>
      </svg>

      <div className="leading-none">
        <div className={`font-extrabold tracking-tight flex items-baseline gap-1 ${compact ? 'text-[17px]' : 'text-[21px]'}`}>
          <span className="text-[#0b2244]">CIVIC</span>
          <span className="text-[#1663e6]">EYE</span>
        </div>
        {!compact && (
          <div className="text-[8.5px] font-semibold tracking-[0.1em] text-[#4b607a] mt-0.5 uppercase whitespace-nowrap">
            Detect Problems · Build a Better Vizag
          </div>
        )}
      </div>
    </div>
  );
};
