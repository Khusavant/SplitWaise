import React from 'react';

interface SplitWaiseLogoProps {
  size?: number;
  showText?: boolean;
  className?: string;
}

export const SplitWaiseLogo: React.FC<SplitWaiseLogoProps> = ({
  size = 36,
  showText = false,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Bespoke Geometric Split-Wave Equilibrium Monogram */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0 drop-shadow-[0_2px_10px_rgba(28,194,159,0.35)]"
      >
        <defs>
          <linearGradient id="splitWaiseGrad1" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#10b981" />
            <stop offset="0.5" stopColor="#1cc29f" />
            <stop offset="1" stopColor="#06b6d4" />
          </linearGradient>
          <linearGradient id="splitWaiseGrad2" x1="40" y1="4" x2="4" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#34d399" />
            <stop offset="0.5" stopColor="#0d9488" />
            <stop offset="1" stopColor="#0f766e" />
          </linearGradient>
          <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Rounded Squircle Frame with Glass Sheen */}
        <rect
          x="1.5"
          y="1.5"
          width="41"
          height="41"
          rx="12"
          fill="#0c121e"
          stroke="url(#splitWaiseGrad1)"
          strokeWidth="1.5"
        />

        {/* Dynamic Split Ribbon A: Flowing down-left to center */}
        <path
          d="M10 14C10 14 17 12 21 17C24.5 21.5 20 27 22 30C23.5 32 27 31 31 29"
          stroke="url(#splitWaiseGrad1)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Dynamic Split Ribbon B: Intersecting up-right to create S-W geometry */}
        <path
          d="M34 14C30 15 25 18 23 22C21 26 25 28 22 31C19.5 33.5 15 32 13 30"
          stroke="url(#splitWaiseGrad2)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />

        {/* Central Equilibrium Currency Coin Dot with Core Glow */}
        <circle cx="22" cy="22" r="3.2" fill="#34d399" filter="url(#glowEffect)" />
        <circle cx="22" cy="22" r="1.6" fill="#ffffff" />
      </svg>

      {showText && (
        <div className="flex items-center tracking-tight font-extrabold text-lg sm:text-xl leading-none">
          <span className="text-gray-900 dark:text-white">split</span>
          <span className="text-[#1cc29f]">waise</span>
        </div>
      )}
    </div>
  );
};
