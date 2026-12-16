import React from 'react';

interface MonkeyLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  hideTextOnMobile?: boolean;
  className?: string;
}

/**
 * Funny Pop-Eyed Cartoon Monkey Mascot SVG Icon (reusable across badges, headers, previews)
 */
export const MonkeyHeadGlyph: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => (
  <svg viewBox="0 0 100 100" className={`${className} overflow-visible`}>
    {/* Big Round Ears */}
    <circle cx="17" cy="50" r="14" fill="#8b5224" stroke="#1a120b" strokeWidth="3.2" />
    <circle cx="17" cy="50" r="8" fill="#eab885" />
    <circle cx="83" cy="50" r="14" fill="#8b5224" stroke="#1a120b" strokeWidth="3.2" />
    <circle cx="83" cy="50" r="8" fill="#eab885" />

    {/* Tuft of Hair on Top */}
    <path
      d="M42 18 Q50 5 57 17 Q65 8 63 22 Z"
      fill="#7c471c"
      stroke="#1a120b"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />

    {/* Warm Brown Head */}
    <ellipse cx="50" cy="52" rx="31" ry="31" fill="#8b5224" stroke="#1a120b" strokeWidth="3.4" />

    {/* Tan Heart-Shaped Face Mask */}
    <path
      d="M27 48 C25 32, 42 28, 50 38 C58 28, 75 32, 73 48 C76 66, 65 79, 50 79 C35 79, 24 66, 27 48 Z"
      fill="#f3c697"
      stroke="#5c3312"
      strokeWidth="2"
    />

    {/* Raised Expressive Brows */}
    <path
      d="M31 32 Q39 25 46 31"
      fill="none"
      stroke="#3b1d07"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M54 31 Q61 25 69 32"
      fill="none"
      stroke="#3b1d07"
      strokeWidth="3"
      strokeLinecap="round"
    />

    {/* Funny Bulging / Popping Wide Cartoon Eyes */}
    <ellipse
      cx="39"
      cy="45"
      rx="11.5"
      ry="13"
      fill="#ffffff"
      stroke="#1a120b"
      strokeWidth="3"
    />
    <ellipse
      cx="62"
      cy="45"
      rx="11.5"
      ry="13"
      fill="#ffffff"
      stroke="#1a120b"
      strokeWidth="3"
    />
    {/* Offset funny alert pupils */}
    <circle cx="42" cy="45" r="4.6" fill="#111827" />
    <circle cx="65" cy="44" r="4.6" fill="#111827" />
    <circle cx="43.8" cy="42.8" r="1.7" fill="#ffffff" />
    <circle cx="66.8" cy="41.8" r="1.7" fill="#ffffff" />

    {/* Tiny Sweat Drop for Funny Traffic Tension */}
    <path
      d="M78 24 C81 29, 83 33, 80 36 C77 38, 74 36, 75 32 Z"
      fill="#60a5fa"
      stroke="#1e3a8a"
      strokeWidth="1.5"
    />

    {/* Cute Nostrils */}
    <circle cx="46" cy="59" r="2" fill="#4a270e" />
    <circle cx="54" cy="59" r="2" fill="#4a270e" />

    {/* Cheeky Open Grin + Tiny Pink Tongue Peek */}
    <path
      d="M38 66 Q50 75 62 66"
      fill="none"
      stroke="#2b1404"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M46 69 Q50 77 55 69 Z"
      fill="#fb7185"
      stroke="#2b1404"
      strokeWidth="1.8"
    />
  </svg>
);

export const MonkeyLogo: React.FC<MonkeyLogoProps> = ({
  size = 'md',
  showText = true,
  hideTextOnMobile = false,
  className = '',
}) => {
  const dimensions =
    size === 'sm'
      ? 'w-8 h-8'
      : size === 'lg'
      ? 'w-11 h-11 sm:w-12 sm:h-12'
      : 'w-8 h-8 sm:w-10 sm:h-10';

  const textSize =
    size === 'sm'
      ? 'text-[12px] sm:text-base'
      : size === 'lg'
      ? 'text-base sm:text-2xl'
      : 'text-[11px] min-[390px]:text-[13px] sm:text-lg';

  const badgeHeight =
    size === 'sm'
      ? 'h-[19px] sm:h-[22px]'
      : size === 'lg'
      ? 'h-[24px] sm:h-[28px]'
      : 'h-[19px] min-[390px]:h-[21px] sm:h-[25px]';

  return (
    <div
      className={`inline-flex items-center gap-1.5 sm:gap-2.5 select-none shrink-0 whitespace-nowrap ${className}`}
    >
      {/* Funny Cartoon Pop-Eyed Monkey Mascot Head Icon */}
      <div
        className={`${dimensions} rounded-xl bg-gradient-to-b from-[#fde047] via-[#f59e0b] to-[#b45309] p-[2px] shadow-[0_3px_10px_rgba(245,158,11,0.28)] border border-amber-200/40 flex items-center justify-center shrink-0`}
      >
        <div className="w-full h-full rounded-[10px] bg-gradient-to-b from-[#1e2334] to-[#121520] flex items-center justify-center overflow-hidden p-0.5">
          <MonkeyHeadGlyph className="w-full h-full" />
        </div>
      </div>

      {showText && (
        <div
          className={`${
            hideTextOnMobile ? 'hidden sm:inline-flex' : 'inline-flex'
          } items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0`}
        >
          <span
            className={`inline-flex items-baseline gap-1 font-['Outfit'] font-black italic uppercase tracking-tight leading-none whitespace-nowrap ${textSize}`}
          >
            <span className="text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.9)]">
              MONKEY
            </span>
            <span className="bg-gradient-to-b from-[#fef08a] via-[#fbbf24] to-[#ea580c] bg-clip-text text-transparent drop-shadow-[0_2px_0_rgba(0,0,0,0.85)] pr-0.5">
              ROAD
            </span>
          </span>

          {/* Stylish Slanted Crimson-Gold CROSS Emblem */}
          <svg
            viewBox="0 0 88 34"
            className={`${badgeHeight} w-auto shrink-0 drop-shadow-[0_2px_4px_rgba(239,68,68,0.45)]`}
            aria-label="CROSS"
          >
            <defs>
              <linearGradient id="mrcBadgeGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="55%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>
              <linearGradient id="mrcTextGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            <path
              d="M6 3 L84 3 L80 31 L2 31 Z"
              fill="url(#mrcBadgeGrad)"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <text
              x="43"
              y="23.5"
              textAnchor="middle"
              fontFamily="Outfit, sans-serif"
              fontWeight="900"
              fontStyle="italic"
              fontSize="17"
              letterSpacing="0.6"
              fill="url(#mrcTextGrad)"
              stroke="#450a0a"
              strokeWidth="1.2"
              paintOrder="stroke"
            >
              CROSS
            </text>
          </svg>
        </div>
      )}
    </div>
  );
};

// Backwards-compatible alias so all existing imports continue seamlessly
export const ChickenLogo = MonkeyLogo;
