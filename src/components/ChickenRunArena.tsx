import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Volume2,
  VolumeX,
  RotateCw,
  Flame,
  Check,
  ChevronDown,
  X,
  Minus,
  Plus,
  Coins,
  Shield,
  Zap,
} from 'lucide-react';
import { UserProfile } from '../types';
import { chickenAudio } from '../utils/chickenAudio';

interface ChickenRunArenaProps {
  user: UserProfile;
  onBetPlaced: (amount: number, targetMultiplier: number) => { success: boolean; error?: string };
  onCashOut: (winAmount: number, multiplier: number) => void;
  onOpenDeposit: () => void;
  onInsufficientBalance: (betAmount: number) => void;
  onToggleAccountMode?: (mode: 'live' | 'demo') => void;
  onResetDemoBalance?: () => void;
}

export type DifficultyMode = 'Easy' | 'Medium' | 'Hard' | 'Hardcore';

// Multipliers per difficulty matching InOut Games Chicken Road
const DIFFICULTY_CONFIG: Record<
  DifficultyMode,
  {
    multipliers: number[];
    winProbability: number;
    description: string;
  }
> = {
  Easy: {
    // 25 steps, high survival rate ~95%
    multipliers: [
      1.03, 1.07, 1.12, 1.17, 1.23, 1.30, 1.37, 1.46, 1.55, 1.66,
      1.78, 1.92, 2.08, 2.26, 2.48, 2.73, 3.03, 3.38, 3.80, 4.32,
      4.96, 5.77, 6.82, 8.23, 10.21,
    ],
    winProbability: 0.95,
    description: 'High win rate, low volatility',
  },
  Medium: {
    // 25 steps, ~86% survival rate
    multipliers: [
      1.12, 1.28, 1.47, 1.69, 1.96, 2.29, 2.70, 3.22, 3.88, 4.73,
      5.85, 7.34, 9.37, 12.18, 16.18, 22.02, 30.85, 44.75, 67.57, 107.21,
      180.52, 327.91, 652.12, 1480.0, 4120.0,
    ],
    winProbability: 0.86,
    description: 'Balanced risk and rewarding payouts',
  },
  Hard: {
    // 25 steps, ~78% survival rate
    multipliers: [
      1.23, 1.55, 1.98, 2.57, 3.39, 4.54, 6.18, 8.55, 12.05, 17.35,
      25.56, 38.64, 60.03, 96.48, 161.05, 280.2, 512.4, 995.0, 2060.0, 4600.0,
      11200.0, 30400.0, 95000.0, 350000.0, 1500000.0,
    ],
    winProbability: 0.78,
    description: 'High risk for huge multipliers',
  },
  Hardcore: {
    // Exact multipliers from user video (frames 00:14, 00:26, 00:30, 00:32)
    multipliers: [
      1.63, 2.80, 4.95, 9.08, 15.21, 30.12, 62.96, 140.24, 332.1, 840.5,
      2280.0, 6750.0, 21500.0, 72000.0, 250000.0, 890000.0, 3200000.0,
      12000000.0, 48000000.0, 190000000.0, 750000000.0, 2900000000.0,
      11000000000.0, 45000000000.0, 180000000000.0,
    ],
    winProbability: 0.60,
    description: 'Extreme volatility & jackpot scale',
  },
};

const LIVE_WINNERS_POOL = [
  { name: 'Copper Yamm...', amount: 124.0 },
  { name: 'Beige Vitreou...', amount: 184.5 },
  { name: 'Jade Calm Py...', amount: 255.0 },
  { name: 'Teal Able Mus...', amount: 26.7 },
  { name: 'Red Warm Bi...', amount: 930.0 },
  { name: 'Yellow Collec...', amount: 420.0 },
  { name: 'Gray Univers...', amount: 244.5 },
  { name: 'Azure Golden...', amount: 123.0 },
  { name: 'Jade Superior...', amount: 175.5 },
  { name: '6gmcndjb', amount: 896.5 },
];

export const ChickenRunArena: React.FC<ChickenRunArenaProps> = ({
  user,
  onBetPlaced,
  onCashOut,
  onOpenDeposit,
  onInsufficientBalance,
  onToggleAccountMode,
  onResetDemoBalance,
}) => {
  // Betting states
  const [betInput, setBetInput] = useState<string>('3.00');
  const [difficulty, setDifficulty] = useState<DifficultyMode>('Medium');
  const [isDiffDropdownOpen, setIsDiffDropdownOpen] = useState<boolean>(false);
  const [soundOn, setSoundOn] = useState<boolean>(true);

  // Active game states
  const [gameState, setGameState] = useState<'IDLE' | 'ACTIVE' | 'HOPPING' | 'WON' | 'ROASTED'>('IDLE');
  const [currentStep, setCurrentStep] = useState<number>(0); // 0 = start tunnel, 1..25 = reached lane
  const [activeBet, setActiveBet] = useState<number>(0);
  const [trapStep, setTrapStep] = useState<number | null>(null);

  // Floating notifications
  const [winPopup, setWinPopup] = useState<{ amount: number; mult: number } | null>(null);
  const [lossPopup, setLossPopup] = useState<{ amount: number } | null>(null);

  // Autoplay states
  const [isAutoplayModalOpen, setIsAutoplayModalOpen] = useState<boolean>(false);
  const [autoSpinsTotal, setAutoSpinsTotal] = useState<number>(25);
  const [autoCashoutStep, setAutoCashoutStep] = useState<number>(7);
  const [isAutoplayRunning, setIsAutoplayRunning] = useState<boolean>(false);
  const [autoSpinsRemaining, setAutoSpinsRemaining] = useState<number>(0);

  // Live winners ticker
  const [currentWinnerIndex, setCurrentWinnerIndex] = useState<number>(0);
  const [onlineCount, setOnlineCount] = useState<number>(2105);

  // Scroll viewport ref for camera tracking
  const roadScrollRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const isDemo = user.accountMode === 'demo';
  const totalUserBalance = isDemo ? user.demoBalance : user.balance + user.bonusBalance;
  const numericBet = parseFloat(betInput) || 0;

  const currentConfig = DIFFICULTY_CONFIG[difficulty];
  const totalLanes = currentConfig.multipliers.length; // 25

  // Multiplier calculations
  const currentMultiplier = currentStep > 0 ? currentConfig.multipliers[currentStep - 1] : 1.0;
  const currentPayout = activeBet > 0 ? activeBet * currentMultiplier : numericBet * currentConfig.multipliers[0];
  const nextMultiplier = currentStep < totalLanes ? currentConfig.multipliers[currentStep] : currentConfig.multipliers[totalLanes - 1];

  // Rotate live wins ticker every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentWinnerIndex((prev) => (prev + 1) % LIVE_WINNERS_POOL.length);
      setOnlineCount((prev) => Math.max(1800, prev + Math.floor(Math.random() * 7 - 3)));
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDiffDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Camera smooth scrolling to keep chicken centered
  useEffect(() => {
    if (!roadScrollRef.current) return;
    const scrollContainer = roadScrollRef.current;
    // Each lane width is 120px, start tunnel is 140px
    const chickenPos = currentStep === 0 ? 70 : 140 + (currentStep - 1) * 120 + 60;
    const containerWidth = scrollContainer.clientWidth;
    const targetScroll = Math.max(0, chickenPos - containerWidth / 2);

    scrollContainer.scrollTo({
      left: targetScroll,
      behavior: 'smooth',
    });
  }, [currentStep]);

  // Audio mute/unmute
  const toggleSound = () => {
    const next = chickenAudio.toggle();
    setSoundOn(next);
  };

  // Quick chip select
  const handleSelectChip = (val: number) => {
    if (gameState === 'ACTIVE' || gameState === 'HOPPING') return;
    setBetInput(val.toFixed(2));
    chickenAudio.playClick();
  };

  // Min & Max bet
  const handleMinBet = () => {
    if (gameState === 'ACTIVE' || gameState === 'HOPPING') return;
    setBetInput('0.01');
    chickenAudio.playClick();
  };

  const handleMaxBet = () => {
    if (gameState === 'ACTIVE' || gameState === 'HOPPING') return;
    const maxVal = Math.max(0.01, totalUserBalance);
    setBetInput(maxVal.toFixed(2));
    chickenAudio.playClick();
  };

  // START GAME (PLAY)
  const handlePlayClick = () => {
    if (gameState === 'ACTIVE' || gameState === 'HOPPING') return;

    if (numericBet <= 0) return;

    if (totalUserBalance < numericBet) {
      onInsufficientBalance(numericBet);
      return;
    }

    const res = onBetPlaced(numericBet, currentConfig.multipliers[0]);
    if (!res.success) {
      onInsufficientBalance(numericBet);
      return;
    }

    chickenAudio.playStart();
    setActiveBet(numericBet);
    setCurrentStep(0);
    setTrapStep(null);
    setWinPopup(null);
    setLossPopup(null);
    setGameState('ACTIVE');
  };

  // STEP FORWARD (GO)
  const handleStepForward = useCallback(() => {
    if (gameState !== 'ACTIVE') return;

    const targetStep = currentStep + 1;
    if (targetStep > totalLanes) return;

    setGameState('HOPPING');
    chickenAudio.playJump();

    // Determine safe vs fire trap based on difficulty win probability
    const isSafe = Math.random() < currentConfig.winProbability;

    // Small delay to simulate chicken hopping into the lane
    setTimeout(() => {
      if (isSafe) {
        // SAFE HOP!
        setCurrentStep(targetStep);
        chickenAudio.playScore(currentConfig.multipliers[targetStep - 1]);

        if (targetStep >= totalLanes) {
          // Reached final end lane!
          const winAmount = activeBet * currentConfig.multipliers[totalLanes - 1];
          setGameState('WON');
          setWinPopup({
            amount: winAmount,
            mult: currentConfig.multipliers[totalLanes - 1],
          });
          chickenAudio.playCashOut();
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
          onCashOut(winAmount, currentConfig.multipliers[totalLanes - 1]);
        } else {
          setGameState('ACTIVE');

          // Check autoplay auto-cashout target
          if (isAutoplayRunning && targetStep >= autoCashoutStep) {
            handleCashOutClick(targetStep);
          }
        }
      } else {
        // TRAP! TALL FLAMES BLAST + ROASTED CHICKEN!
        setCurrentStep(targetStep);
        setTrapStep(targetStep);
        setGameState('ROASTED');
        chickenAudio.playCrash();

        setLossPopup({ amount: activeBet });

        if (isAutoplayRunning) {
          setIsAutoplayRunning(false);
          setAutoSpinsRemaining(0);
        }
      }
    }, 320);
  }, [
    gameState,
    currentStep,
    totalLanes,
    currentConfig,
    activeBet,
    isAutoplayRunning,
    autoCashoutStep,
    onCashOut,
  ]);

  // CASH OUT
  const handleCashOutClick = (overrideStep?: number) => {
    const stepToCashOut = overrideStep !== undefined ? overrideStep : currentStep;
    if (stepToCashOut === 0 || gameState === 'ROASTED' || gameState === 'WON') return;

    const mult = currentConfig.multipliers[stepToCashOut - 1];
    const winAmount = activeBet * mult;

    setGameState('WON');
    setWinPopup({ amount: winAmount, mult });
    chickenAudio.playCashOut();
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });

    onCashOut(winAmount, mult);

    // If Autoplay is running, advance to next spin after a short delay
    if (isAutoplayRunning && autoSpinsRemaining > 1) {
      setTimeout(() => {
        setAutoSpinsRemaining((prev) => prev - 1);
        handlePlayClick();
      }, 1200);
    } else if (isAutoplayRunning) {
      setIsAutoplayRunning(false);
      setAutoSpinsRemaining(0);
    }
  };

  // Start Autoplay Loop
  const handleStartAutoplay = () => {
    setIsAutoplayModalOpen(false);
    setIsAutoplayRunning(true);
    setAutoSpinsRemaining(autoSpinsTotal);
    handlePlayClick();
  };

  // In Autoplay mode, auto step
  useEffect(() => {
    if (isAutoplayRunning && gameState === 'ACTIVE') {
      const timer = setTimeout(() => {
        handleStepForward();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isAutoplayRunning, gameState, handleStepForward]);

  return (
    <div className="w-full max-w-xl mx-auto rounded-3xl bg-[#141824] border border-[#232a3d] shadow-2xl relative overflow-hidden text-slate-100 font-sans select-none">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER: CHICKEN ROAD BRANDING + BALANCE + LIVE WINS                */}
      {/* ========================================================================= */}
      <div className="p-3.5 sm:p-4 bg-[#111520] border-b border-[#212738] flex flex-col gap-2">
        {/* Row 1: Logo & Balance */}
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-b from-amber-400 to-amber-500 flex items-center justify-center shadow-md shadow-amber-500/30">
              {/* Cute chicken silhouette icon in egg badge */}
              <svg viewBox="0 0 32 32" className="w-5 h-5 fill-[#111520]">
                <path d="M16 4C11 4 7 8.5 7 14c0 3.2 1.4 6.1 3.6 8.1-.4 1.5-1.6 3.1-1.6 3.1s3.2.3 5.4-1.4c.5.1 1.1.2 1.6.2 5 0 9-4.5 9-10S21 4 16 4zm-2 7a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm7 3l-3 1.5 1-3.5 2 2z" />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="font-black text-sm sm:text-base tracking-wider text-white font-['Outfit'] block">
                CHICKEN
              </span>
              <span className="font-extrabold text-[11px] tracking-widest text-amber-400 block -mt-1">
                ROAD 2
              </span>
            </div>
          </div>

          {/* Right: Mode Toggle + Balance Pill & Sound */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Quick Demo / Live Switch inside Game */}
            {onToggleAccountMode && (
              <div className="flex items-center bg-[#182030] border border-[#2a354c] rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => onToggleAccountMode('live')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                    !isDemo
                      ? 'bg-emerald-500 text-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Live
                </button>
                <button
                  type="button"
                  onClick={() => onToggleAccountMode('demo')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                    isDemo
                      ? 'bg-amber-500 text-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Demo
                </button>
              </div>
            )}

            {/* Balance Box with Demo/Live tag */}
            <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1a2030] border border-[#2a344d] text-white">
              <span className={`text-[9px] font-black uppercase tracking-wider ${isDemo ? 'text-amber-400' : 'text-emerald-400'}`}>
                {isDemo ? 'DEMO' : 'LIVE'}
              </span>
              <span className="font-mono font-black text-xs sm:text-sm tracking-tight text-white">
                {totalUserBalance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                $
              </span>
              {isDemo && onResetDemoBalance && (
                <button
                  type="button"
                  onClick={onResetDemoBalance}
                  title="Reset Demo to $100,000 (ایک لاکھ ڈالر)"
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={toggleSound}
              className="p-2 rounded-xl bg-[#1a2030] border border-[#2a344d] text-slate-400 hover:text-white transition-colors cursor-pointer"
              title={soundOn ? 'Mute' : 'Unmute'}
            >
              {soundOn ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Row 2: Live Wins & Online Ticker */}
        <div className="flex items-center justify-between text-xs pt-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Live wins:</span>
            <span className="flex items-center gap-1.5 text-[11px] text-slate-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Online: {onlineCount}
            </span>
          </div>

          {/* Winner Pill Toast */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#182030] border border-[#222c42] text-[11px] font-mono animate-fade-in">
            <span className="text-slate-300 font-semibold truncate max-w-[100px]">
              {LIVE_WINNERS_POOL[currentWinnerIndex].name}
            </span>
            <span className="text-emerald-400 font-bold">
              +${LIVE_WINNERS_POOL[currentWinnerIndex].amount.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. GAME CANVAS / HORIZONTAL ROAD TRACK                                    */}
      {/* Exact style from user video: dark street asphalt, sewer manholes with     */}
      {/* multipliers, vertical grates, green safe state, tall comic fire trap      */}
      {/* ========================================================================= */}
      <div
        ref={roadScrollRef}
        className="w-full h-72 sm:h-80 bg-[#1e2434] relative overflow-x-auto overflow-y-hidden scrollbar-none border-b border-[#242b3d]"
      >
        {/* Track container with left start tunnel + 25 lanes */}
        <div
          className="h-full flex items-stretch relative"
          style={{ width: `${140 + totalLanes * 120 + 80}px` }}
        >
          {/* ================= START TUNNEL (FAR LEFT) ================= */}
          <div className="w-[140px] flex-shrink-0 h-full relative bg-[#171b28] border-r border-[#262f45] flex items-center justify-center">
            {/* Arched tunnel entrance with interior depth shadow */}
            <div className="w-20 h-44 rounded-t-full bg-[#0a0d14] border-4 border-[#242b3d] shadow-inner relative flex items-end justify-center pb-2">
              <div className="absolute inset-0 rounded-t-full bg-gradient-to-b from-black via-[#0d111a] to-[#121622] opacity-90" />

              {/* Starting chicken inside tunnel when currentStep === 0 */}
              {currentStep === 0 && (
                <div className="relative z-10 animate-pulse-subtle">
                  <VectorChicken isHopping={gameState === 'HOPPING'} isRoasted={false} />
                </div>
              )}
            </div>

            {/* Tunnel curb markings */}
            <div className="absolute bottom-2 left-0 right-0 flex justify-center">
              <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono font-bold">
                START
              </span>
            </div>
          </div>

          {/* ================= 25 ROAD LANES ================= */}
          {currentConfig.multipliers.map((mult, index) => {
            const laneNumber = index + 1;
            const isChickenHere = currentStep === laneNumber;
            const isSafePast = currentStep >= laneNumber && trapStep !== laneNumber;
            const isRoastedTrap = trapStep === laneNumber;

            return (
              <div
                key={laneNumber}
                className={`w-[120px] flex-shrink-0 h-full relative border-r border-dashed border-[#343e57]/60 flex flex-col items-center justify-between py-6 ${
                  isSafePast
                    ? 'bg-[#1a2336]/60'
                    : isRoastedTrap
                    ? 'bg-red-950/40'
                    : 'bg-[#1e2434]'
                }`}
              >
                {/* Lane Divider Dashes on Top */}
                <div className="w-1.5 h-6 bg-slate-500/40 rounded-full" />

                {/* ================= CIRCULAR MANHOLE WITH MULTIPLIER ================= */}
                <div className="relative my-auto flex flex-col items-center justify-center">
                  {/* Manhole Base Circle */}
                  <div
                    className={`w-20 h-20 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-lg relative ${
                      isSafePast
                        ? 'bg-gradient-to-b from-emerald-500 to-emerald-600 border-4 border-emerald-300 shadow-emerald-500/40 scale-105'
                        : isRoastedTrap
                        ? 'bg-gradient-to-b from-red-600 to-rose-700 border-4 border-amber-400 shadow-red-600/60 scale-105 animate-pulse'
                        : 'bg-[#252c3e] border-4 border-[#333d54] text-slate-200 shadow-black/40'
                    }`}
                  >
                    {/* Metallic Outer Bolt Accents */}
                    <span className="absolute top-1 w-1.5 h-1.5 rounded-full bg-slate-600/50" />
                    <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-slate-600/50" />
                    <span className="absolute left-1 w-1.5 h-1.5 rounded-full bg-slate-600/50" />
                    <span className="absolute right-1 w-1.5 h-1.5 rounded-full bg-slate-600/50" />

                    {isRoastedTrap ? (
                      /* Fire Flame Glyph on Trap */
                      <Flame className="w-8 h-8 text-amber-300 fill-amber-300 animate-bounce" />
                    ) : (
                      /* Multiplier Text */
                      <div className="text-center">
                        <span className="block font-mono font-black text-sm tracking-tight text-white drop-shadow-md">
                          {mult >= 1000 ? `${(mult / 1000).toFixed(0)}k` : mult.toFixed(2)}x
                        </span>
                      </div>
                    )}
                  </div>

                  {/* ================= CHICKEN OR ROASTED CHICKEN ON THIS LANE ================= */}
                  {isChickenHere && (
                    <div className="absolute -bottom-8 z-20 flex flex-col items-center">
                      {isRoastedTrap ? (
                        /* ROASTED CHICKEN ON A PLATE ("اور وہ چکن بن جائے گا") */
                        <RoastedChickenPlate />
                      ) : (
                        /* LIVE WHITE CARTOON CHICKEN */
                        <VectorChicken
                          isHopping={gameState === 'HOPPING'}
                          isRoasted={false}
                        />
                      )}

                      {/* Floating Win Tag directly above chicken on cashout */}
                      {gameState === 'WON' && winPopup && (
                        <div className="absolute -top-24 bg-[#1b2233] border-2 border-emerald-400 rounded-2xl px-4 py-2 shadow-2xl text-center z-30 animate-bounce min-w-[110px]">
                          <span className="text-[10px] uppercase font-black tracking-widest text-emerald-400 block">
                            WIN!
                          </span>
                          <span className="text-sm font-mono font-black text-white block">
                            x {winPopup.mult.toFixed(2)}
                          </span>
                          <span className="text-xs font-mono font-bold text-emerald-400 block">
                            +${winPopup.amount.toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ================= TALL ROARING FIRE FLAME BLAST ON LOSS ================= */}
                  {isRoastedTrap && (
                    <div className="absolute -top-20 z-10 pointer-events-none flex justify-center">
                      <TallFireBlast />
                    </div>
                  )}
                </div>

                {/* ================= BOTTOM SEWER DRAIN GRATE ================= */}
                <div className="w-16 h-8 rounded bg-[#151924] border border-[#2b3347] flex items-center justify-around px-1.5 shadow-inner">
                  <span className="w-1 h-5 bg-[#0b0e14] rounded-sm" />
                  <span className="w-1 h-5 bg-[#0b0e14] rounded-sm" />
                  <span className="w-1 h-5 bg-[#0b0e14] rounded-sm" />
                  <span className="w-1 h-5 bg-[#0b0e14] rounded-sm" />
                  <span className="w-1 h-5 bg-[#0b0e14] rounded-sm" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. CONTROLS PANEL (EXACT MATCH TO INOUT GAMES CHICKEN ROAD)               */}
      {/* Bet input with MIN/MAX, chip row, Difficulty dropdown, Play / Cashout & Go */}
      {/* ========================================================================= */}
      <div className="p-3.5 sm:p-5 bg-[#141824] space-y-3.5">
        
        {/* Row A: Bet Amount Input Box with MIN & MAX */}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center bg-[#1d2334] rounded-2xl border border-[#2d3750] px-3 py-2 shadow-inner">
            <button
              type="button"
              onClick={handleMinBet}
              disabled={gameState === 'ACTIVE' || gameState === 'HOPPING'}
              className="text-xs font-black tracking-wider text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-slate-700/40 transition-colors disabled:opacity-40 cursor-pointer"
            >
              MIN
            </button>

            <input
              type="number"
              step="any"
              min="0.01"
              disabled={gameState === 'ACTIVE' || gameState === 'HOPPING'}
              value={betInput}
              onChange={(e) => setBetInput(e.target.value)}
              className="w-full text-center font-mono font-black text-base sm:text-lg text-white bg-transparent focus:outline-none"
              placeholder="3.00"
            />

            <button
              type="button"
              onClick={handleMaxBet}
              disabled={gameState === 'ACTIVE' || gameState === 'HOPPING'}
              className="text-xs font-black tracking-wider text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-slate-700/40 transition-colors disabled:opacity-40 cursor-pointer"
            >
              MAX
            </button>
          </div>
        </div>

        {/* Row B: Quick Bet Chips */}
        <div className="grid grid-cols-4 gap-2">
          {[2, 3, 8, 20].map((chip) => {
            const isSelected = numericBet === chip;
            return (
              <button
                key={chip}
                type="button"
                disabled={gameState === 'ACTIVE' || gameState === 'HOPPING'}
                onClick={() => handleSelectChip(chip)}
                className={`py-2 px-1 rounded-xl font-mono text-sm font-bold border transition-all cursor-pointer disabled:opacity-40 ${
                  isSelected
                    ? 'bg-amber-500 text-black border-amber-300 shadow-md shadow-amber-500/30'
                    : 'bg-[#1c2233] border-[#293247] text-slate-300 hover:border-slate-500'
                }`}
              >
                {chip} $
              </button>
            );
          })}
        </div>

        {/* Row C: Difficulty Dropdown Selector */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            disabled={gameState === 'ACTIVE' || gameState === 'HOPPING'}
            onClick={() => setIsDiffDropdownOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#1d2334] border border-[#2d3750] text-white hover:border-slate-500 transition-colors cursor-pointer disabled:opacity-50"
          >
            <span className="font-extrabold text-sm text-slate-100">{difficulty}</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform ${
                isDiffDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isDiffDropdownOpen && (
            <div className="absolute bottom-full mb-2 left-0 right-0 bg-[#191f2e] border border-[#2d3750] rounded-2xl p-1.5 shadow-2xl z-30 space-y-1">
              {(['Easy', 'Medium', 'Hard', 'Hardcore'] as DifficultyMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setDifficulty(mode);
                    setIsDiffDropdownOpen(false);
                    chickenAudio.playClick();
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                    difficulty === mode
                      ? 'bg-amber-500/15 text-amber-400'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="text-left">
                    <span className="block font-black">{mode}</span>
                    <span className="text-[10px] text-slate-400 block font-normal">
                      {DIFFICULTY_CONFIG[mode].description}
                    </span>
                  </div>
                  {difficulty === mode && <Check className="w-4 h-4 text-amber-400" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Row D: Primary Action Buttons */}
        <div className="pt-1">
          {gameState === 'ACTIVE' || gameState === 'HOPPING' ? (
            /* IN-GAME: CASH OUT & GO BUTTONS SIDE-BY-SIDE */
            <div className="grid grid-cols-2 gap-2.5">
              {/* CASH OUT BUTTON (GOLDEN AMBER) */}
              <button
                type="button"
                onClick={() => handleCashOutClick()}
                disabled={currentStep === 0 || gameState === 'HOPPING'}
                className="py-3.5 px-3 rounded-2xl bg-gradient-to-b from-[#f59e0b] to-[#d97706] hover:from-[#fbbf24] hover:to-[#f59e0b] text-black font-black shadow-lg shadow-amber-950/40 flex flex-col items-center justify-center cursor-pointer transition-all active:scale-95 disabled:opacity-40"
              >
                <span className="text-sm uppercase tracking-wider font-extrabold leading-none">
                  CASH OUT
                </span>
                <span className="text-base sm:text-lg font-mono font-black mt-1 leading-none">
                  {currentPayout.toFixed(2)} $
                </span>
              </button>

              {/* GO BUTTON (EMERALD GREEN) */}
              <button
                type="button"
                onClick={handleStepForward}
                disabled={gameState === 'HOPPING'}
                className="py-3.5 px-3 rounded-2xl bg-gradient-to-b from-[#22c55e] to-[#16a34a] hover:from-[#4ade80] hover:to-[#22c55e] text-white font-black text-xl sm:text-2xl shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-40"
              >
                <span>GO</span>
              </button>
            </div>
          ) : (
            /* IDLE: AUTOPLAY + BIG PLAY BUTTON */
            <div className="flex items-center gap-2.5">
              {/* Autoplay Modal Trigger */}
              <button
                type="button"
                onClick={() => setIsAutoplayModalOpen(true)}
                className="p-4 rounded-2xl bg-[#1d2334] border border-[#2d3750] text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Autoplay Options"
              >
                <RotateCw className="w-5 h-5 text-slate-300" />
              </button>

              {/* Big Green PLAY Button */}
              <button
                type="button"
                onClick={handlePlayClick}
                className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-b from-[#22c55e] to-[#16a34a] hover:from-[#4ade80] hover:to-[#22c55e] text-white font-black text-xl sm:text-2xl tracking-wide shadow-xl shadow-emerald-950/40 flex items-center justify-center cursor-pointer transition-all active:scale-98"
              >
                <span>Play</span>
              </button>
            </div>
          )}
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 4. AUTOPLAY MODAL (EXACT FROM VIDEO FRAME 00:52)                          */}
      {/* ========================================================================= */}
      {isAutoplayModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#161c2b] border border-[#2a344d] p-5 shadow-2xl relative text-slate-100">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#242d42]">
              <h4 className="text-base font-extrabold text-white">Autoplay</h4>
              <button
                type="button"
                onClick={() => setIsAutoplayModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Numbers of autospins */}
            <div className="mt-4 space-y-2">
              <span className="text-xs text-slate-400 font-semibold block">
                Numbers of autospins:
              </span>
              <div className="flex items-center justify-between bg-[#1f2638] rounded-xl px-3 py-2 border border-[#2e3952]">
                <button
                  type="button"
                  onClick={() => setAutoSpinsTotal((p) => Math.max(5, p - 5))}
                  className="p-1 rounded-lg bg-slate-800 text-white cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono font-black text-base text-white">
                  {autoSpinsTotal}
                </span>
                <button
                  type="button"
                  onClick={() => setAutoSpinsTotal((p) => Math.min(100, p + 5))}
                  className="p-1 rounded-lg bg-slate-800 text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Preset Pills */}
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[25, 50, 75, 100].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setAutoSpinsTotal(cnt)}
                    className={`py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                      autoSpinsTotal === cnt
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
                        : 'bg-[#1a2130] text-slate-300 border-[#2a354c]'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            {/* Step to cashout */}
            <div className="mt-4 space-y-2">
              <span className="text-xs text-slate-400 font-semibold block">
                Step to cashout?
              </span>
              <div className="flex items-center justify-between bg-[#1f2638] rounded-xl px-3 py-2 border border-[#2e3952]">
                <button
                  type="button"
                  onClick={() => setAutoCashoutStep((p) => Math.max(1, p - 1))}
                  className="p-1 rounded-lg bg-slate-800 text-white cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono font-black text-base text-white">
                  {autoCashoutStep}
                </span>
                <button
                  type="button"
                  onClick={() => setAutoCashoutStep((p) => Math.min(25, p + 1))}
                  className="p-1 rounded-lg bg-slate-800 text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Lane Preview Card */}
              <div className="mt-3 p-3 rounded-2xl bg-[#121622] border border-[#232b3d] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase text-slate-400 block font-bold">
                    Coef
                  </span>
                  <span className="text-sm font-mono font-black text-amber-400">
                    x{currentConfig.multipliers[autoCashoutStep - 1].toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-400 block font-bold">
                    Est. Win
                  </span>
                  <span className="text-sm font-mono font-black text-emerald-400">
                    $
                    {(
                      numericBet * currentConfig.multipliers[autoCashoutStep - 1]
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Start Button */}
            <button
              type="button"
              onClick={handleStartAutoplay}
              className="mt-5 w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-base shadow-xl hover:opacity-95 transition-all cursor-pointer"
            >
              START ({autoSpinsTotal})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// VECTOR GRAPHIC: LIVE CARTOON CHICKEN (MATCHES USER REFERENCE VIDEO)
// White plump body, yellow beak, red comb, red wattle, yellow legs, flapping wing
// =========================================================================
const VectorChicken: React.FC<{ isHopping: boolean; isRoasted: boolean }> = ({
  isHopping,
}) => {
  return (
    <div
      className={`relative w-14 h-14 flex items-center justify-center transition-transform duration-200 ${
        isHopping ? '-translate-y-4 scale-105' : 'translate-y-0'
      }`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
        {/* Soft Ground Shadow */}
        <ellipse cx="50" cy="88" rx="22" ry="5" fill="rgba(0, 0, 0, 0.45)" />

        {/* Yellow Legs & Toes */}
        <path
          d="M42 75 L40 86 M40 86 L34 88 M40 86 L43 89"
          stroke="#eab308"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M58 75 L60 86 M60 86 L56 89 M60 86 L65 88"
          stroke="#eab308"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* White Plump Body */}
        <ellipse cx="50" cy="54" rx="26" ry="24" fill="#ffffff" />
        <ellipse cx="50" cy="54" rx="25" ry="22" fill="#f8fafc" />

        {/* Cute White Tail Feather Tufts */}
        <path
          d="M26 52 C20 46, 18 38, 24 35 C28 42, 30 46, 32 48 Z"
          fill="#e2e8f0"
        />

        {/* Flapping Wing */}
        <path
          d={
            isHopping
              ? 'M36 50 C36 40, 52 42, 54 52 C52 60, 40 60, 36 50 Z'
              : 'M38 52 C40 46, 54 48, 56 56 C54 62, 42 62, 38 52 Z'
          }
          fill="#f1f5f9"
          stroke="#cbd5e1"
          strokeWidth="1.5"
        />

        {/* Head */}
        <circle cx="62" cy="40" r="16" fill="#ffffff" />

        {/* Red Comb (3 bumps on head) */}
        <circle cx="56" cy="24" r="5" fill="#ef4444" />
        <circle cx="63" cy="22" r="6" fill="#ef4444" />
        <circle cx="70" cy="25" r="5" fill="#ef4444" />

        {/* Red Wattle below beak */}
        <ellipse cx="72" cy="50" rx="4" ry="6" fill="#ef4444" />

        {/* Yellow Beak */}
        <polygon points="74,38 88,43 74,47" fill="#f59e0b" />

        {/* Big Cute Eye */}
        <circle cx="68" cy="37" r="4.5" fill="#000000" />
        {/* White eye catchlight reflection */}
        <circle cx="70" cy="35.5" r="1.5" fill="#ffffff" />
      </svg>
    </div>
  );
};

// =========================================================================
// VECTOR GRAPHIC: ROASTED CHICKEN ON A PLATE ("اور وہ چکن بن جائے گا")
// Roasted brown whole chicken on an oval white dinner plate with dead 'x' eyes
// =========================================================================
const RoastedChickenPlate: React.FC = () => {
  return (
    <div className="relative w-16 h-14 flex items-center justify-center animate-shake">
      <svg viewBox="0 0 100 80" className="w-full h-full drop-shadow-2xl">
        {/* White Oval Porcelain Plate */}
        <ellipse cx="50" cy="62" rx="42" ry="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
        <ellipse cx="50" cy="60" rx="36" ry="10" fill="#f1f5f9" />

        {/* Golden Brown Crispy Roasted Chicken Meat */}
        <path
          d="M26 50 C26 34, 46 26, 68 36 C74 42, 74 54, 66 56 C54 58, 30 58, 26 50 Z"
          fill="#b45309"
        />
        <path
          d="M32 48 C34 38, 48 32, 64 38 C68 42, 68 50, 62 52 C52 54, 34 54, 32 48 Z"
          fill="#d97706"
        />

        {/* Dead 'X' eye */}
        <path d="M64 42 L68 46 M68 42 L64 46" stroke="#451a03" strokeWidth="2" strokeLinecap="round" />

        {/* Chicken Drumstick Bone sticking out */}
        <rect x="18" y="44" width="12" height="4" rx="1.5" fill="#f8fafc" />
        <circle cx="16" cy="44" r="3" fill="#f8fafc" />
        <circle cx="16" cy="48" r="3" fill="#f8fafc" />

        {/* Hot Rising Smoke Wisps */}
        <path
          d="M40 28 C38 22, 44 18, 42 12"
          stroke="rgba(241, 245, 249, 0.7)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M52 26 C50 20, 56 16, 54 10"
          stroke="rgba(241, 245, 249, 0.7)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

// =========================================================================
// VECTOR GRAPHIC: TALL ANIMATED ROARING FIRE FLAME BLAST (MATCHES VIDEO)
// Comic cartoon fire flame shooting straight out of the sewer manhole!
// =========================================================================
const TallFireBlast: React.FC = () => {
  return (
    <div className="relative w-24 h-48 flex items-end justify-center animate-flame-burst">
      <svg viewBox="0 0 100 200" className="w-full h-full drop-shadow-2xl">
        {/* Outer Red/Orange Flame Tongues */}
        <path
          d="M50 0 C65 40, 85 70, 82 120 C80 155, 68 185, 50 195 C32 185, 20 155, 18 120 C15 70, 35 40, 50 0 Z"
          fill="url(#fireGradientOuter)"
        />

        {/* Inner Bright Yellow Fire Core */}
        <path
          d="M50 40 C60 70, 70 95, 68 135 C66 160, 58 180, 50 188 C42 180, 34 160, 32 135 C30 95, 40 70, 50 40 Z"
          fill="url(#fireGradientInner)"
        />

        {/* White Hot Flame Center */}
        <path
          d="M50 90 C56 110, 60 130, 58 155 C56 170, 54 180, 50 184 C46 180, 44 170, 42 155 C40 130, 44 110, 50 90 Z"
          fill="#ffffff"
        />

        {/* Floating Ember Sparks */}
        <circle cx="28" cy="65" r="3" fill="#fde047" />
        <circle cx="74" cy="50" r="2.5" fill="#f97316" />
        <circle cx="68" cy="25" r="2" fill="#ef4444" />
        <circle cx="35" cy="20" r="2.5" fill="#fde047" />

        <defs>
          <linearGradient id="fireGradientOuter" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="fireGradientInner" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="60%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
