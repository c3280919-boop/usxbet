import React from 'react';

interface BullProps {
  side: 'red' | 'black';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  state?: 'idle' | 'charging' | 'clashing' | 'winner' | 'loser';
  className?: string;
}

/**
 * Bull Graphic with Embossed Golden Dollar Signs on body and horns
 */
export const BullGraphic: React.FC<BullProps> = ({
  side,
  size = 'md',
  state = 'idle',
  className = '',
}) => {
  const isRed = side === 'red';

  const sizeClasses = {
    sm: 'w-24 h-24',
    md: 'w-48 h-48',
    lg: 'w-72 h-72',
    xl: 'w-96 h-96',
  }[size];

  // Colors & Gradients
  const primaryGlow = isRed ? 'rgba(239, 68, 68, 0.6)' : 'rgba(168, 85, 247, 0.5)';
  const bodyGradientId = isRed ? 'redBullGrad' : 'blackBullGrad';
  const hornGradientId = isRed ? 'redHornGrad' : 'blackHornGrad';

  return (
    <div
      className={`relative inline-flex items-center justify-center transition-transform duration-500 ${sizeClasses} ${className} ${
        state === 'charging' ? (isRed ? 'translate-x-6 scale-105' : '-translate-x-6 scale-105') : ''
      } ${state === 'clashing' ? 'animate-bounce scale-110' : ''} ${
        state === 'winner' ? 'scale-115 drop-shadow-[0_0_35px_rgba(234,179,8,0.8)]' : ''
      } ${state === 'loser' ? 'opacity-40 grayscale-[70%] scale-95' : ''}`}
    >
      <svg
        viewBox="0 0 400 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-2xl"
      >
        <defs>
          {/* Red Bull Shading */}
          <linearGradient id="redBullGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="45%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>

          {/* Black Bull Shading */}
          <linearGradient id="blackBullGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="40%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>

          {/* Red Horns */}
          <linearGradient id="redHornGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="40%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>

          {/* Black Bull Gold Horns */}
          <linearGradient id="blackHornGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#713f12" />
          </linearGradient>

          {/* Dollar Tattoo Gold Shimmer */}
          <linearGradient id="goldDollarGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#fde047" />
            <stop offset="70%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>

          {/* Filter for glowing eyes and horns */}
          <filter id={`bullGlow-${side}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Aura */}
        <circle
          cx="200"
          cy="180"
          r="140"
          fill={primaryGlow}
          filter={`url(#bullGlow-${side})`}
          opacity="0.25"
        />

        {/* Back Horn */}
        <path
          d={
            isRed
              ? 'M150 110 C120 40 80 20 50 45 C45 60 70 85 110 120 Z'
              : 'M250 110 C280 40 320 20 350 45 C355 60 330 85 290 120 Z'
          }
          fill={`url(#${hornGradientId})`}
          stroke="#eab308"
          strokeWidth="2"
        />

        {/* Massive Muscular Bull Back & Body */}
        <path
          d={
            isRed
              ? 'M110 120 C140 100 230 90 280 130 C330 170 340 250 300 290 C260 320 180 320 130 290 C80 260 70 190 110 120 Z'
              : 'M290 120 C260 100 170 90 120 130 C70 170 60 250 100 290 C140 320 220 320 270 290 C320 260 330 190 290 120 Z'
          }
          fill={`url(#${bodyGradientId})`}
          stroke={isRed ? '#f87171' : '#475569'}
          strokeWidth="3"
        />

        {/* Powerful Muscular Bull Head */}
        <path
          d={
            isRed
              ? 'M70 140 L160 100 L210 150 L190 220 L110 240 L60 180 Z'
              : 'M330 140 L240 100 L190 150 L210 220 L290 240 L340 180 Z'
          }
          fill={`url(#${bodyGradientId})`}
          stroke={isRed ? '#ef4444' : '#64748b'}
          strokeWidth="2.5"
        />

        {/* Front Sharp Horn */}
        <path
          d={
            isRed
              ? 'M170 95 C140 20 90 0 50 15 C45 35 75 60 130 95 Z'
              : 'M230 95 C260 20 310 0 350 15 C355 35 325 60 270 95 Z'
          }
          fill={`url(#${hornGradientId})`}
          stroke="#fef08a"
          strokeWidth="2.5"
        />

        {/* Horn Engraved Dollar Symbol */}
        <text
          x={isRed ? '85' : '305'}
          y="45"
          fill="url(#goldDollarGrad)"
          fontSize="22"
          fontWeight="900"
          fontFamily="system-ui"
          textAnchor="middle"
          transform={isRed ? 'rotate(-25 85 45)' : 'rotate(25 305 45)'}
        >
          $
        </text>

        {/* Glowing Aggressive Bull Eye */}
        <circle
          cx={isRed ? '120' : '280'}
          cy="150"
          r="9"
          fill={isRed ? '#fef08a' : '#f59e0b'}
          filter={`url(#bullGlow-${side})`}
        />
        <circle
          cx={isRed ? '120' : '280'}
          cy="150"
          r="4"
          fill="#ffffff"
        />

        {/* Snout and Steam Nostril */}
        <ellipse
          cx={isRed ? '85' : '315'}
          cy="205"
          rx="18"
          ry="12"
          fill={isRed ? '#7f1d1d' : '#0f172a'}
          stroke="#ca8a04"
          strokeWidth="1.5"
        />
        <circle
          cx={isRed ? '80' : '320'}
          cy="205"
          r="4"
          fill="#000000"
        />

        {/* ========================================================== */}
        {/* GOLDEN DOLLAR ($) EMBOSSED TATTOOS ACROSS BULL'S BODY      */}
        {/* As explicitly requested: بیل کی باڈی پر ڈالر کے نشان بنے ہوں */}
        {/* ========================================================== */}

        {/* Main Shoulder Giant Dollar Badge */}
        <g transform={isRed ? 'translate(195, 160)' : 'translate(170, 160)'}>
          <circle cx="20" cy="20" r="28" fill="rgba(0,0,0,0.4)" stroke="url(#goldDollarGrad)" strokeWidth="2.5" strokeDasharray="4 2" />
          <text
            x="20"
            y="28"
            fill="url(#goldDollarGrad)"
            fontSize="28"
            fontWeight="900"
            fontFamily="Arial, sans-serif"
            textAnchor="middle"
          >
            $
          </text>
        </g>

        {/* Flank Dollar Sign 1 */}
        <g transform={isRed ? 'translate(250, 195)' : 'translate(115, 195)'}>
          <text
            x="15"
            y="20"
            fill="url(#goldDollarGrad)"
            fontSize="22"
            fontWeight="900"
            fontFamily="Arial, sans-serif"
            textAnchor="middle"
            opacity="0.9"
          >
            $
          </text>
        </g>

        {/* Flank Dollar Sign 2 */}
        <g transform={isRed ? 'translate(220, 240)' : 'translate(150, 240)'}>
          <text
            x="12"
            y="18"
            fill="url(#goldDollarGrad)"
            fontSize="18"
            fontWeight="900"
            fontFamily="Arial, sans-serif"
            textAnchor="middle"
            opacity="0.85"
          >
            $
          </text>
        </g>

        {/* Neck Muscle Dollar Sign */}
        <g transform={isRed ? 'translate(150, 175)' : 'translate(230, 175)'}>
          <text
            x="10"
            y="16"
            fill="url(#goldDollarGrad)"
            fontSize="16"
            fontWeight="900"
            fontFamily="Arial, sans-serif"
            textAnchor="middle"
            opacity="0.8"
          >
            $
          </text>
        </g>

        {/* Bull Forehead Crown Dollar Sign */}
        <g transform={isRed ? 'translate(140, 115)' : 'translate(240, 115)'}>
          <text
            x="10"
            y="14"
            fill="url(#goldDollarGrad)"
            fontSize="14"
            fontWeight="900"
            fontFamily="Arial, sans-serif"
            textAnchor="middle"
            opacity="0.95"
          >
            $
          </text>
        </g>

        {/* Metallic Muscle Rib Lines */}
        <path
          d={
            isRed
              ? 'M170 145 Q210 170 200 210 M220 150 Q260 175 250 215'
              : 'M230 145 Q190 170 200 210 M180 150 Q140 175 150 215'
          }
          stroke="url(#goldDollarGrad)"
          strokeWidth="2"
          opacity="0.45"
          strokeLinecap="round"
        />

        {/* Snorting Steam (visible on idle/charge) */}
        {(state === 'charging' || state === 'clashing') && (
          <path
            d={
              isRed
                ? 'M65 210 Q40 200 25 215 Q15 220 5 210'
                : 'M335 210 Q360 200 375 215 Q385 220 395 210'
            }
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.75"
          />
        )}
      </svg>
    </div>
  );
};

/**
 * Majestic Full Page / Arena Backdrop featuring Red Bull and Black Bull
 * with Embossed Dollar Signs everywhere as specified by user!
 */
export const BullDuelBackdrop: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {/* Dark Ambient Grid & Vignette */}
      <div className="absolute inset-0 bg-radial from-transparent via-[#06080d]/85 to-[#040609]" />

      {/* Arena Cyber Grid */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, #eab308 1px, transparent 1px), linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)`,
          backgroundSize: '40px 40px, 80px 80px, 80px 80px',
        }}
      />

      {/* Colossal Red Bull Silhouette on Left with glowing Dollar Signs */}
      <div className="absolute -left-16 lg:left-0 top-1/2 -translate-y-1/2 w-[340px] sm:w-[460px] lg:w-[620px] opacity-25 lg:opacity-35 transition-all duration-700">
        <BullGraphic side="red" size="xl" className="w-full h-auto drop-shadow-[0_0_80px_rgba(239,68,68,0.5)]" />
      </div>

      {/* Colossal Black Bull Silhouette on Right with glowing Dollar Signs */}
      <div className="absolute -right-16 lg:right-0 top-1/2 -translate-y-1/2 w-[340px] sm:w-[460px] lg:w-[620px] opacity-25 lg:opacity-35 transition-all duration-700">
        <BullGraphic side="black" size="xl" className="w-full h-auto drop-shadow-[0_0_80px_rgba(168,85,247,0.4)]" />
      </div>

      {/* Ambient Red & Black Glow Orbs */}
      <div className="absolute -top-32 left-1/4 w-96 h-96 bg-red-600/15 rounded-full blur-[140px]" />
      <div className="absolute -bottom-32 right-1/4 w-96 h-96 bg-purple-900/20 rounded-full blur-[150px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-amber-500/10 rounded-full blur-[160px]" />

      {/* Floating golden dollar symbols floating softly in arena background */}
      <div className="absolute top-20 left-[18%] text-amber-400/20 text-3xl font-black font-mono animate-pulse">$$</div>
      <div className="absolute top-44 right-[22%] text-amber-400/25 text-4xl font-black font-mono animate-pulse delay-700">$$$</div>
      <div className="absolute bottom-28 left-[28%] text-amber-400/15 text-2xl font-black font-mono animate-pulse delay-500">$</div>
      <div className="absolute bottom-36 right-[30%] text-amber-400/20 text-3xl font-black font-mono animate-pulse delay-1000">$$</div>
    </div>
  );
};
