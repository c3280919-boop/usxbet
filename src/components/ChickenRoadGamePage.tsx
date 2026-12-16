import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  RotateCw,
  ArrowLeft,
  Check,
  ChevronDown,
  MoreVertical,
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  User,
  LogOut,
  UserPlus,
} from 'lucide-react';
import { UserProfile, AccountMode } from '../types';
import { chickenAudio } from '../utils/chickenAudio';
import { ChickenLogo, MonkeyHeadGlyph } from './ChickenLogo';
import { evaluateChickenStepSafe } from '../game/liveOutcomeEngine';
import {
  AnimatedCartoonMonkey,
  CrashedDizzyMonkey,
  MonkeyPose,
} from './AnimatedCartoonMonkey';
import {
  getRealisticOnlineCount,
  stepRealisticOnlineCount,
} from '../utils/onlinePlayersEngine';

interface ChickenRoadGamePageProps {
  user: UserProfile;
  initialMode?: 'demo' | 'live';
  showDemoWelcomeModal?: boolean;
  onCloseDemoWelcomeModal?: () => void;
  onBackToDashboard: () => void;
  onBetPlaced: (amount: number, targetMultiplier: number) => { success: boolean; error?: string };
  onCashOut: (winAmount: number, multiplier: number) => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenTransactions?: () => void;
  onOpenAccount?: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
  onInsufficientBalance: (betAmount: number) => void;
  onToggleAccountMode: (mode: AccountMode) => void;
  onResetDemoBalance: (customAmount?: number) => void;
}

export type DifficultyMode = 'Easy' | 'Medium' | 'Hard' | 'Hardcore';

const DIFFICULTY_CONFIG: Record<
  DifficultyMode,
  {
    multipliers: number[];
    winRate: number;
    description: string;
  }
> = {
  Easy: {
    multipliers: [
      1.04, 1.09, 1.14, 1.20, 1.27, 1.35, 1.44, 1.54, 1.66, 1.80,
      1.96, 2.15, 2.38, 2.65, 2.98, 3.38, 3.88, 4.50, 5.30, 6.35,
      7.75, 9.65, 12.30, 16.20, 22.50,
    ],
    winRate: 0.88,
    description: 'Slow traffic, high survival',
  },
  Medium: {
    multipliers: [
      1.10, 1.24, 1.41, 1.62, 1.88, 2.20, 2.60, 3.12, 3.80, 4.70,
      5.90, 7.55, 9.85, 13.10, 17.80, 24.80, 35.60, 52.80, 81.00, 129.0,
      215.0, 375.0, 710.0, 1450.0, 3500.0,
    ],
    winRate: 0.80,
    description: 'Balanced traffic & payouts',
  },
  Hard: {
    multipliers: [
      1.18, 1.46, 1.83, 2.31, 2.95, 3.82, 5.02, 6.66, 9.04, 12.52,
      17.74, 25.50, 38.71, 60.21, 97.34, 166.87, 305.94, 595.86, 1283.03,
      3267.64, 10898.54, 62162.09,
    ],
    winRate: 0.72,
    description: 'Fast cars, big multipliers',
  },
  Hardcore: {
    multipliers: [
      1.44, 2.21, 3.45, 5.53, 9.09, 15.30, 26.78, 48.20, 90.38, 176.24,
      361.30, 776.80, 1747.80, 4194.72, 10906.27, 31082.87, 99465.18,
      368021.17, 1656095.26, 3608855.25,
    ],
    winRate: 0.58,
    description: 'Heavy traffic, extreme payouts',
  },
};

type VehicleType = 'taxi' | 'police' | 'icecream' | 'fire' | 'truck';

interface RoadCar {
  id: number;
  lane: number;
  y: number;
  speed: number;
  type: VehicleType;
}

const LIVE_WIN_FEED = [
  { name: 'Ali_Raza_PK', amount: 150.0, cur: '$', flag: '🇵🇰' },
  { name: 'Veerama_IN', amount: 500.0, cur: '$', flag: '🇮🇳' },
  { name: 'Jason_Miller', amount: 1000.0, cur: '$', flag: '🇺🇸' },
  { name: 'Usman_786', amount: 200.0, cur: '$', flag: '🇵🇰' },
  { name: 'Aarav_Sharma', amount: 300.0, cur: '$', flag: '🇮🇳' },
  { name: 'Brandon_TX', amount: 50.0, cur: '$', flag: '🇺🇸' },
  { name: 'Hamza_Khan', amount: 100.0, cur: '$', flag: '🇵🇰' },
  { name: 'Rohit_Verma', amount: 250.0, cur: '$', flag: '🇮🇳' },
  { name: 'Tyler_Durden', amount: 2000.0, cur: '$', flag: '🇺🇸' },
  { name: 'Bilal_Malik', amount: 500.0, cur: '$', flag: '🇵🇰' },
  { name: 'Vikram_Singh', amount: 100.0, cur: '$', flag: '🇮🇳' },
  { name: 'Kevin_Hart_LA', amount: 750.0, cur: '$', flag: '🇺🇸' },
  { name: 'Zain_Abbas', amount: 300.0, cur: '$', flag: '🇵🇰' },
  { name: 'Arjun_Patel', amount: 1000.0, cur: '$', flag: '🇮🇳' },
  { name: 'Chris_Evans', amount: 200.0, cur: '$', flag: '🇺🇸' },
  { name: 'Fahad_Ch', amount: 50.0, cur: '$', flag: '🇵🇰' },
  { name: 'Karan_Malhotra', amount: 500.0, cur: '$', flag: '🇮🇳' },
  { name: 'Ryan_CA', amount: 1500.0, cur: '$', flag: '🇨🇦' },
  { name: 'Saad_Qureshi', amount: 100.0, cur: '$', flag: '🇵🇰' },
  { name: 'Rahul_Nair', amount: 200.0, cur: '$', flag: '🇮🇳' },
  { name: 'Justin_Vegas', amount: 1000.0, cur: '$', flag: '🇺🇸' },
  { name: 'Kamran_Butt', amount: 500.0, cur: '$', flag: '🇵🇰' },
  { name: 'Siddharth_J', amount: 300.0, cur: '$', flag: '🇮🇳' },
  { name: 'Austin_UK', amount: 2000.0, cur: '$', flag: '🇬🇧' },
  { name: 'Tariq_Mehmood', amount: 150.0, cur: '$', flag: '🇵🇰' },
  { name: 'Aditya_Rao', amount: 50.0, cur: '$', flag: '🇮🇳' },
  { name: 'Zachary_CHI', amount: 500.0, cur: '$', flag: '🇺🇸' },
  { name: 'Danish_Sheikh', amount: 200.0, cur: '$', flag: '🇵🇰' },
  { name: 'Rishabh_Gupta', amount: 1000.0, cur: '$', flag: '🇮🇳' },
  { name: 'Tariq_Dubai', amount: 2000.0, cur: '$', flag: '🇦🇪' },
];

const SIDEWALK_WIDTH = 165;
const LANE_WIDTH = 156;

export const ChickenRoadGamePage: React.FC<ChickenRoadGamePageProps> = ({
  user,
  showDemoWelcomeModal = false,
  onCloseDemoWelcomeModal,
  onBackToDashboard,
  onBetPlaced,
  onCashOut,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenTransactions,
  onOpenAccount,
  onOpenAuth,
  onLogout,
  onInsufficientBalance,
  onToggleAccountMode,
  onResetDemoBalance,
}) => {
  // Betting state ($1 min to $200 max)
  const [betInput, setBetInput] = useState<string>('3');
  const [difficulty, setDifficulty] = useState<DifficultyMode>('Hard');
  const [isDiffMenuOpen, setIsDiffMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [musicOn, setMusicOn] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isBalanceMenuOpen, setIsBalanceMenuOpen] = useState(false);
  const [isEditingDemo, setIsEditingDemo] = useState(false);
  const [customDemoVal, setCustomDemoVal] = useState('10000');
  const [showLiveAuthPrompt, setShowLiveAuthPrompt] = useState(false);

  // Game states
  const [gameState, setGameState] = useState<'IDLE' | 'ACTIVE' | 'HOPPING' | 'WON' | 'CRASHED'>('IDLE');
  const [currentStep, setCurrentStep] = useState<number>(0); // 0 = sidewalk, 1..N = lane
  const [activeBetAmount, setActiveBetAmount] = useState<number>(0);
  const [isCrushed, setIsCrushed] = useState<boolean>(false);
  const [justLanded, setJustLanded] = useState<boolean>(false);

  // Speeding killer vehicle that runs over the chicken on loss
  const [killerCar, setKillerCar] = useState<{
    lane: number;
    y: number;
    type: VehicleType;
  } | null>(null);

  // Floating Win Toast
  const [winToast, setWinToast] = useState<{ amount: number; mult: number } | null>(null);

  // Live win ticker
  const [liveWinIdx, setLiveWinIdx] = useState(0);
  const [onlineCount, setOnlineCount] = useState<number>(() => getRealisticOnlineCount());

  // Ambient traffic cars on unvisited lanes
  const [cars, setCars] = useState<RoadCar[]>([]);

  const roadScrollRef = useRef<HTMLDivElement | null>(null);
  const animRef = useRef<number | null>(null);
  const crashTimeoutRef = useRef<number | null>(null);
  const landingTimeoutRef = useRef<number | null>(null);
  const liveRoundCounterRef = useRef<number>(user.liveRoundCount || 0);
  const soundOnRef = useRef<boolean>(soundOn);
  const currentStepRef = useRef<number>(currentStep);

  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    currentStepRef.current = currentStep;
  }, [currentStep]);

  const isDemo = user.accountMode === 'demo';
  const availableBalance = isDemo ? user.demoBalance : user.balance + user.bonusBalance;

  const rawBet = parseFloat(betInput) || 0;
  const numericBet = Math.min(200, Math.max(1, rawBet));

  const currentDiffData = DIFFICULTY_CONFIG[difficulty];
  const totalLanes = currentDiffData.multipliers.length;

  const currentMultiplier =
    currentStep > 0 ? currentDiffData.multipliers[currentStep - 1] : 1.0;
  const currentPayout =
    isCrushed || gameState === 'CRASHED'
      ? 0
      : activeBetAmount > 0
      ? activeBetAmount * currentMultiplier
      : numericBet * currentDiffData.multipliers[0];

  // Rotate live wins feed every 2.6s
  useEffect(() => {
    const t = setInterval(() => {
      setLiveWinIdx((p) => (p + 1) % LIVE_WIN_FEED.length);
      setOnlineCount((p) => stepRealisticOnlineCount(p, 2600));
    }, 2600);
    return () => clearInterval(t);
  }, []);

  // Continuous Ambient Asphalt & Distant Traffic Road Loop
  useEffect(() => {
    if (soundOn) {
      chickenAudio.startAmbientRoad();
    } else {
      chickenAudio.stopAmbientRoad();
    }
    return () => {
      chickenAudio.stopAmbientRoad();
    };
  }, [soundOn]);

  // Idle Tension Monkey Breath / Heartbeat / Soft "hoon... hoon..." Loop
  useEffect(() => {
    if (!soundOn || isCrushed || (gameState !== 'IDLE' && gameState !== 'ACTIVE')) {
      return;
    }
    const tensionTimer = window.setInterval(() => {
      chickenAudio.playMonkeyIdleTension();
    }, 3600);
    return () => clearInterval(tensionTimer);
  }, [soundOn, isCrushed, gameState]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (crashTimeoutRef.current) window.clearTimeout(crashTimeoutRef.current);
      if (landingTimeoutRef.current) window.clearTimeout(landingTimeoutRef.current);
    };
  }, []);

  // Spawn ambient traffic across lanes
  useEffect(() => {
    const vehicleTypes: VehicleType[] = ['taxi', 'icecream', 'police', 'fire', 'truck'];
    const initialCars: RoadCar[] = [];

    for (let l = 1; l <= totalLanes; l++) {
      initialCars.push({
        id: l * 10 + 1,
        lane: l,
        y: -180 - (l % 4) * 130,
        speed: 3.6 + (l % 3) * 0.65,
        type: vehicleTypes[l % vehicleTypes.length],
      });
    }

    setCars(initialCars);
  }, [totalLanes]);

  // 60 FPS loop for ambient traffic & killer car
  useEffect(() => {
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      setCars((prevCars) =>
        prevCars.map((c) => {
          let nextY = c.y + c.speed * (dt * 75);

          // Trigger dynamic vehicle pass-by audio right as a visible-lane car enters the screen
          const laneDelta = c.lane - currentStepRef.current;
          if (
            soundOnRef.current &&
            laneDelta >= 1 &&
            laneDelta <= 3 &&
            c.y < -35 &&
            nextY >= -35
          ) {
            const proximity = laneDelta === 1 ? 0.96 : laneDelta === 2 ? 0.68 : 0.42;
            const pan = laneDelta === 1 ? -0.15 : laneDelta === 2 ? 0.15 : 0.42;
            chickenAudio.playDynamicCarPass({
              proximity,
              pan,
              heavy: c.type === 'truck' || c.type === 'fire',
              speedScale: c.speed / 3.8,
            });
          }

          if (nextY > 640) {
            nextY = -220 - Math.random() * 150;
          }
          return { ...c, y: nextY };
        })
      );

      setKillerCar((prev) => {
        if (!prev) return null;
        const nextY = prev.y + 18 * (dt * 75);
        if (nextY > 680) return null;
        return { ...prev, y: nextY };
      });

      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  // Smooth horizontal camera tracking to keep the chicken in view (matching 01:15 in video)
  useEffect(() => {
    if (!roadScrollRef.current) return;
    const container = roadScrollRef.current;
    const chickenCenterX =
      currentStep === 0
        ? SIDEWALK_WIDTH - 68
        : SIDEWALK_WIDTH + (currentStep - 1) * LANE_WIDTH + LANE_WIDTH / 2;

    const viewWidth = container.clientWidth;
    const targetScroll =
      currentStep === 0
        ? 0
        : Math.max(0, chickenCenterX - viewWidth * 0.24);

    container.scrollTo({
      left: targetScroll,
      behavior: 'smooth',
    });
  }, [currentStep]);

  const handleToggleSound = () => {
    const next = chickenAudio.toggle();
    setSoundOn(next);
    if (next) {
      chickenAudio.startAmbientRoad();
    }
  };

  // Clamp bet input between $1 and $200
  const handleBetBlur = () => {
    const parsed = parseFloat(betInput);
    if (isNaN(parsed) || parsed < 1) {
      setBetInput('1');
    } else if (parsed > 200) {
      setBetInput('200');
    }
  };

  // Start Game (Play Button)
  const handleStartPlay = () => {
    chickenAudio.initCtx();
    if (gameState === 'ACTIVE' || gameState === 'HOPPING' || gameState === 'CRASHED') return;

    const betToPlace = Math.min(200, Math.max(1, parseFloat(betInput) || 1));
    setBetInput(betToPlace.toString());

    if (availableBalance < betToPlace) {
      if (isDemo) {
        onResetDemoBalance();
      } else {
        onInsufficientBalance(betToPlace);
      }
      return;
    }

    const res = onBetPlaced(betToPlace, currentDiffData.multipliers[0]);
    if (!res.success) {
      onInsufficientBalance(betToPlace);
      return;
    }

    if (crashTimeoutRef.current) window.clearTimeout(crashTimeoutRef.current);

    let currentLiveRound = liveRoundCounterRef.current;
    if (!isDemo) {
      currentLiveRound += 1;
      liveRoundCounterRef.current = currentLiveRound;
    }

    const isStep1Safe = evaluateChickenStepSafe({
      accountMode: user.accountMode,
      betAmount: betToPlace,
      difficulty,
      liveRoundNumber: currentLiveRound,
      targetStep: 1,
    });

    if (landingTimeoutRef.current) window.clearTimeout(landingTimeoutRef.current);
    chickenAudio.playStart();
    setActiveBetAmount(betToPlace);
    setCurrentStep(1); // Jump onto Lane 1
    setIsCrushed(false);
    setJustLanded(false);
    setKillerCar(null);
    setWinToast(null);
    setGameState('HOPPING');

    if (isStep1Safe) {
      setTimeout(() => {
        chickenAudio.playScore(currentDiffData.multipliers[0]);
        setGameState('ACTIVE');
        setJustLanded(true);
        landingTimeoutRef.current = window.setTimeout(() => setJustLanded(false), 560);
      }, 380);
    } else {
      // Immediate Loss on Lane 1 in Live Mode (as requested: 90%-95% Live loss rate)
      const killerTypes: VehicleType[] = ['truck', 'police', 'fire', 'taxi', 'icecream'];
      const chosenType = killerTypes[currentLiveRound % killerTypes.length];

      setKillerCar({
        lane: 1,
        y: -140,
        type: chosenType,
      });

      setTimeout(() => {
        setIsCrushed(true);
        setGameState('CRASHED');
        chickenAudio.playCrash();
      }, 170);

      crashTimeoutRef.current = window.setTimeout(() => {
        setGameState('IDLE');
        setCurrentStep(0);
        setIsCrushed(false);
        setKillerCar(null);
        setActiveBetAmount(0);
      }, 1400);
    }
  };

  // GO Button (Jump to Next Lane)
  const handleGoStep = useCallback(() => {
    chickenAudio.initCtx();
    if (gameState !== 'ACTIVE') return;

    const nextStep = currentStep + 1;
    if (nextStep > totalLanes) return;

    if (landingTimeoutRef.current) window.clearTimeout(landingTimeoutRef.current);
    setGameState('HOPPING');
    setJustLanded(false);
    chickenAudio.playJump();
    setCurrentStep(nextStep);

    const isSafe = evaluateChickenStepSafe({
      accountMode: user.accountMode,
      betAmount: activeBetAmount,
      difficulty,
      liveRoundNumber: liveRoundCounterRef.current,
      targetStep: nextStep,
    });

    if (isSafe) {
      // SAFE JUMP!
      setTimeout(() => {
        chickenAudio.playScore(currentDiffData.multipliers[nextStep - 1]);

        if (nextStep >= totalLanes) {
          const winAmount = activeBetAmount * currentDiffData.multipliers[totalLanes - 1];
          setGameState('WON');
          setWinToast({
            amount: winAmount,
            mult: currentDiffData.multipliers[totalLanes - 1],
          });
          chickenAudio.playCashOut();
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
          onCashOut(winAmount, currentDiffData.multipliers[totalLanes - 1]);

          crashTimeoutRef.current = window.setTimeout(() => {
            setGameState('IDLE');
            setCurrentStep(0);
            setWinToast(null);
          }, 1800);
        } else {
          setGameState('ACTIVE');
          setJustLanded(true);
          landingTimeoutRef.current = window.setTimeout(() => setJustLanded(false), 560);
        }
      }, 380);
    } else {
      // LOSS: Speeding car zooms down this exact lane and runs OVER the monkey!
      const killerTypes: VehicleType[] = ['truck', 'police', 'fire', 'taxi', 'icecream'];
      const chosenType = killerTypes[nextStep % killerTypes.length];

      setKillerCar({
        lane: nextStep,
        y: -140,
        type: chosenType,
      });

      setTimeout(() => {
        setIsCrushed(true);
        setGameState('CRASHED');
        chickenAudio.playCrash();
      }, 170);

      // Automatically reset back to start sidewalk after ~1.4s
      crashTimeoutRef.current = window.setTimeout(() => {
        setGameState('IDLE');
        setCurrentStep(0);
        setIsCrushed(false);
        setKillerCar(null);
        setActiveBetAmount(0);
      }, 1400);
    }
  }, [
    gameState,
    currentStep,
    totalLanes,
    currentDiffData,
    activeBetAmount,
    user.accountMode,
    difficulty,
    onCashOut,
  ]);

  // CASH OUT Click
  const handleCashOutClick = () => {
    chickenAudio.initCtx();
    if (
      currentStep === 0 ||
      gameState === 'CRASHED' ||
      gameState === 'WON' ||
      isCrushed
    ) {
      return;
    }

    const mult = currentDiffData.multipliers[currentStep - 1];
    const winAmount = activeBetAmount * mult;

    setGameState('WON');
    setWinToast({ amount: winAmount, mult });
    chickenAudio.playCashOut();
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });

    onCashOut(winAmount, mult);

    crashTimeoutRef.current = window.setTimeout(() => {
      setGameState('IDLE');
      setCurrentStep(0);
      setWinToast(null);
      setActiveBetAmount(0);
    }, 1400);
  };

  // Continuous X position of the chicken for smooth jumping
  const chickenCenterX =
    currentStep === 0
      ? SIDEWALK_WIDTH - 64
      : SIDEWALK_WIDTH + (currentStep - 1) * LANE_WIDTH + LANE_WIDTH / 2;

  const activeLiveWin = LIVE_WIN_FEED[liveWinIdx];

  return (
    <div
      onPointerDown={() => {
        chickenAudio.initCtx();
        if (soundOn) {
          chickenAudio.startAmbientRoad();
        }
      }}
      className="fixed inset-0 z-50 bg-[#2b2c30] text-slate-100 flex flex-col h-[100dvh] w-screen overflow-hidden select-none font-sans"
    >
      {/* Inline keyframe for car braking smoothly down behind the barrier */}
      <style>{`
        @keyframes brakeToBarrier {
          0% { transform: translateY(-130px); }
          80% { transform: translateY(4px); }
          100% { transform: translateY(0px); }
        }
        .animate-car-brake {
          animation: brakeToBarrier 0.28s cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
        }
      `}</style>

      {/* ========================================================================= */}
      {/* 1. TOP HEADER BAR (Quotex + Chicken Road Style: Logo | Balance ▾ | Deposit | ⋮) */}
      {/* ========================================================================= */}
      <header className="w-full bg-[#3a3c42] border-b border-[#2b2d33] px-2.5 sm:px-5 py-2 flex items-center justify-between shrink-0 z-40 shadow-sm">
        {/* Left: Back Arrow (only when logged out) + Chicken Mascot Logo */}
        <div className="flex items-center gap-2">
          {!user.isLoggedIn && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="p-1.5 rounded-lg bg-[#4a4d55] hover:bg-[#585b64] text-white transition-colors cursor-pointer"
              title="Main Page"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (!user.isLoggedIn) {
                onBackToDashboard();
              }
            }}
            className="flex items-center gap-2 cursor-pointer focus:outline-none"
            title="Monkey Road Cross"
          >
            <ChickenLogo size="sm" showText={true} hideTextOnMobile={true} />
          </button>
        </div>

        {/* Right: Clickable Balance Dropdown + Deposit Button + Three-Dots (⋮) Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Clickable Balance Box -> Opens Live Account & Demo Account Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsBalanceMenuOpen((p) => !p);
                setShowLiveAuthPrompt(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2b2d33] hover:bg-[#32353d] border border-[#525663] cursor-pointer transition-colors"
            >
              <div className="text-left leading-tight">
                <span
                  className={`block text-[9px] font-black uppercase tracking-wider ${
                    isDemo ? 'text-amber-400' : 'text-[#00b853]'
                  }`}
                >
                  {isDemo ? 'DEMO ACCOUNT' : 'LIVE ACCOUNT'}
                </span>
                <span className="font-sans font-extrabold text-xs sm:text-sm text-white tracking-tight block">
                  ${availableBalance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-300 transition-transform ${
                  isBalanceMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Balance Switcher Dropdown (Strictly Live Account + Demo Account) */}
            {isBalanceMenuOpen && (
              <div className="absolute right-0 mt-2 w-68 rounded-xl bg-[#1c202e] border border-[#343b52] shadow-2xl p-3 z-50 space-y-2.5 text-left">
                {/* Option 1: Live Account */}
                <div
                  onClick={() => {
                    if (!user.isLoggedIn) {
                      setShowLiveAuthPrompt(true);
                    } else {
                      onToggleAccountMode('live');
                      setIsBalanceMenuOpen(false);
                    }
                  }}
                  className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                    !isDemo
                      ? 'bg-[#252a3a] border-[#00b853]'
                      : 'bg-[#151824] border-[#292f42] hover:bg-[#202536]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                          !isDemo ? 'border-[#00b853]' : 'border-slate-500'
                        }`}
                      >
                        {!isDemo && <span className="w-1.5 h-1.5 rounded-full bg-[#00b853]" />}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white">Live Account</div>
                        <div className="text-sm font-extrabold text-slate-200 font-mono">
                          ${(user.balance + user.bonusBalance).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* If guest clicks Live Account -> Show Sign up / Log in prompt as requested at 25:55 */}
                  {showLiveAuthPrompt && !user.isLoggedIn && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2.5 pt-2.5 border-t border-[#2f364d] space-y-2"
                    >
                      <p className="text-[11px] text-slate-300">
                        Register or sign in to activate your Live Account.
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsBalanceMenuOpen(false);
                            onOpenAuth('signup');
                          }}
                          className="py-1.5 px-3 rounded-lg bg-[#00b853] hover:bg-[#00c95a] text-white font-bold text-xs cursor-pointer"
                        >
                          Sign up
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsBalanceMenuOpen(false);
                            onOpenAuth('login');
                          }}
                          className="py-1.5 px-3 rounded-lg bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-bold text-xs cursor-pointer"
                        >
                          Log in
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Option 2: Demo Account ($10,000 + Refill & Edit) */}
                <div
                  onClick={() => {
                    onToggleAccountMode('demo');
                    setShowLiveAuthPrompt(false);
                  }}
                  className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                    isDemo
                      ? 'bg-[#252a3a] border-amber-400'
                      : 'bg-[#151824] border-[#292f42] hover:bg-[#202536]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                          isDemo ? 'border-amber-400' : 'border-slate-500'
                        }`}
                      >
                        {isDemo && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white">Demo Account</div>
                        <div className="text-sm font-extrabold text-amber-400 font-mono">
                          ${user.demoBalance.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onResetDemoBalance(10000)}
                        title="Refill Demo Balance to $10,000"
                        className="p-1.5 rounded-lg bg-[#2e354b] hover:bg-[#3a425e] text-slate-200 hover:text-amber-300 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomDemoVal(String(Math.floor(user.demoBalance)));
                          setIsEditingDemo((p) => !p);
                        }}
                        className="px-2 py-1 rounded-lg bg-[#2e354b] hover:bg-[#3a425e] text-[10px] font-bold text-slate-200 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </div>

                  {isEditingDemo && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2 pt-2 border-t border-[#343b52] flex items-center gap-1.5"
                    >
                      <input
                        type="number"
                        min="10"
                        max="1000000"
                        value={customDemoVal}
                        onChange={(e) => setCustomDemoVal(e.target.value)}
                        className="w-full px-2.5 py-1 rounded bg-[#141722] border border-[#3a425e] text-white font-mono text-xs focus:outline-none"
                        placeholder="10000"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = Math.max(10, parseFloat(customDemoVal) || 10000);
                          onResetDemoBalance(val);
                          setIsEditingDemo(false);
                        }}
                        className="px-2.5 py-1 rounded bg-[#00b853] text-white font-bold text-xs cursor-pointer"
                      >
                        Set
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Green Deposit Button */}
          <button
            type="button"
            onClick={() => {
              if (!user.isLoggedIn) {
                onOpenAuth('signup');
              } else {
                onOpenDeposit();
              }
            }}
            className="px-3 sm:px-4 py-2 rounded-lg bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-xs sm:text-sm shadow-sm cursor-pointer transition-colors"
          >
            Deposit
          </button>

          {/* Three-Dots (⋮) Button right next to Deposit (Matches 32:35 in video) */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="p-2 rounded-lg bg-[#4a4d55] hover:bg-[#585b64] text-slate-100 hover:text-white cursor-pointer"
            title="Menu & Settings"
          >
            <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. MIDDLE ROAD ARENA WITH FLOATING LIVE WINS OVERLAY                      */}
      {/* Manholes & Chicken positioned lower (top-[63%]) so Stopped Car & Barrier  */}
      {/* above the chicken are clearly visible, matching 01:15 in user's video!    */}
      {/* ========================================================================= */}
      <div className="flex-1 w-full relative overflow-hidden flex flex-col">
        {/* FLOATING LIVE WINS OVERLAY ON TOP OF ROAD */}
        <div className="absolute top-2 left-2.5 z-30 pointer-events-none flex flex-col gap-1">
          <div className="flex items-center gap-2 text-[11px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
            <span className="text-slate-200">Live wins:</span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#32d74b] shadow-[0_0_6px_#32d74b]" />
              <span className="text-slate-100">Online: {onlineCount}</span>
            </span>
          </div>

          <div
            key={liveWinIdx}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/35 backdrop-blur-[2px] text-[11px] font-bold animate-fade-in"
          >
            <span className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[9px] relative">
              👤
              <span className="absolute -bottom-0.5 -right-0.5 text-[7px]">
                {activeLiveWin.flag}
              </span>
            </span>
            <span className="text-white truncate max-w-[105px] drop-shadow-xs">
              {activeLiveWin.name}
            </span>
            <span className="text-[#32d74b] font-extrabold drop-shadow-xs">
              +{activeLiveWin.cur}
              {activeLiveWin.amount.toFixed(2)}
            </span>
          </div>
        </div>

        {/* HORIZONTAL SCROLLABLE ROAD VIEWPORT */}
        <div
          ref={roadScrollRef}
          className="flex-1 w-full bg-[#6d6d6b] relative overflow-x-auto overflow-y-hidden scrollbar-none"
        >
          <div
            className="h-full flex items-stretch relative"
            style={{ width: `${SIDEWALK_WIDTH + totalLanes * LANE_WIDTH + 180}px` }}
          >
            {/* ================= LEFT SIDEWALK ================= */}
            <div
              className="shrink-0 h-full relative flex select-none"
              style={{ width: `${SIDEWALK_WIDTH}px` }}
            >
              {/* Far-left green grass strip */}
              <div className="w-[34px] h-full bg-[#76c442] border-r-[2.5px] border-[#4e8529] relative overflow-visible">
                {/* Top Lush Green Canopy Tree */}
                <div className="absolute -top-4 -left-6 w-28 h-36 z-20 pointer-events-none">
                  <svg viewBox="0 0 110 140" className="w-full h-full drop-shadow-md">
                    <path
                      d="M15 95 L15 128 L0 128 L0 95 Z"
                      fill="#9c6334"
                      stroke="#3d2612"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx="42"
                      cy="52"
                      r="46"
                      fill="#62ab30"
                      stroke="#2b4715"
                      strokeWidth="3"
                    />
                    <circle cx="46" cy="48" r="38" fill="#76c442" />
                    <path
                      d="M32 35 Q40 42 48 35"
                      stroke="#559628"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                    />
                    <path
                      d="M52 55 Q60 62 68 55"
                      stroke="#559628"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Bottom Green Shrub / Bush */}
                <div className="absolute bottom-4 -left-4 w-20 h-24 z-20 pointer-events-none">
                  <svg viewBox="0 0 80 95" className="w-full h-full drop-shadow-md">
                    <rect
                      x="4"
                      y="10"
                      width="58"
                      height="68"
                      rx="16"
                      fill="#559e25"
                      stroke="#2b4715"
                      strokeWidth="3"
                    />
                    <rect x="8" y="14" width="48" height="54" rx="14" fill="#70bf3b" />
                    <circle cx="24" cy="34" r="6" fill="#8ad656" />
                  </svg>
                </div>
              </div>

              {/* Middle stone brick pavement */}
              <div className="flex-1 h-full bg-[#b1b4be] relative overflow-hidden">
                <div
                  className="absolute inset-0 opacity-55 pointer-events-none"
                  style={{
                    backgroundImage: `
                      linear-gradient(to bottom, #8e919c 2px, transparent 2px),
                      linear-gradient(to right, #8e919c 2px, transparent 2px)
                    `,
                    backgroundSize: '42px 26px',
                  }}
                />

                {/* Curved Street Lamp Post positioned above the chicken on sidewalk */}
                <div className="absolute top-3 left-3 w-32 h-56 z-25 pointer-events-none">
                  <svg viewBox="0 0 130 220" className="w-full h-full overflow-visible">
                    <circle cx="96" cy="24" r="28" fill="rgba(255, 230, 128, 0.32)" />
                    <ellipse
                      cx="32"
                      cy="168"
                      rx="22"
                      ry="12"
                      fill="#7b808a"
                      stroke="#2b2d33"
                      strokeWidth="2.5"
                    />
                    <ellipse
                      cx="32"
                      cy="165"
                      rx="17"
                      ry="9"
                      fill="#959aa6"
                      stroke="#2b2d33"
                      strokeWidth="2"
                    />
                    <path
                      d="M25 164 L25 32 Q25 12 46 12 L82 12 L82 24 L46 24 Q38 24 38 32 L38 164 Z"
                      fill="#868b96"
                      stroke="#2b2d33"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M76 8 L112 8 Q120 8 120 18 L120 26 L74 26 Z"
                      fill="#959aa6"
                      stroke="#2b2d33"
                      strokeWidth="2.5"
                    />
                    <ellipse
                      cx="97"
                      cy="26"
                      rx="12"
                      ry="3.5"
                      fill="#fffbeb"
                      stroke="#2b2d33"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
              </div>

              {/* Right concrete curb stones */}
              <div className="w-[22px] h-full bg-[#a6a9b4] border-l-[2.5px] border-r-[3px] border-[#686b73] flex flex-col justify-between">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="w-full h-[10%] border-b-[2px] border-[#777a84]" />
                ))}
              </div>
            </div>

            {/* ================= ROAD LANES (1 TO 22) ================= */}
            {currentDiffData.multipliers.map((mult, idx) => {
              const laneNum = idx + 1;
              const isChickenHere = currentStep === laneNum;
              const isSafePast = currentStep > laneNum;
              const isSafeCurrent = isChickenHere && !isCrushed && gameState !== 'CRASHED';
              const hasBarrier = isSafePast || isSafeCurrent;

              const laneCars =
                laneNum > currentStep && killerCar?.lane !== laneNum
                  ? cars.filter((c) => c.lane === laneNum)
                  : [];

              const stoppedVehicleType: VehicleType =
                (['taxi', 'police', 'fire', 'icecream', 'truck'] as VehicleType[])[
                  (laneNum - 1) % 5
                ];

              return (
                <div
                  key={laneNum}
                  className="shrink-0 h-full relative bg-[#6d6d6b] select-none"
                  style={{ width: `${LANE_WIDTH}px` }}
                >
                  {/* Continuous vertical white dashed lane divider line */}
                  <div className="absolute right-0 top-0 bottom-0 w-[4px] pointer-events-none">
                    <svg className="w-full h-full" preserveAspectRatio="none">
                      <line
                        x1="2"
                        y1="0"
                        x2="2"
                        y2="100%"
                        stroke="#e5e7eb"
                        strokeWidth="4"
                        strokeDasharray="24 22"
                      />
                    </svg>
                  </div>

                  {/* Ambient moving vehicles on upcoming lanes */}
                  {laneCars.map((car) => (
                    <div
                      key={car.id}
                      className="absolute left-1/2 -translate-x-1/2 z-15 pointer-events-none"
                      style={{ top: `${car.y}px` }}
                    >
                      <TopDownCartoonVehicle type={car.type} />
                    </div>
                  ))}

                  {/* ================================================================= */}
                  {/* LOWERED MANHOLE + BARRIER + BRAKING CAR (top-[63%] like video!)   */}
                  {/* Leaves plenty of room above so the stopped car & barrier show!    */}
                  {/* ================================================================= */}
                  <div
                    className="absolute left-1/2 top-[63%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-10"
                  >
                    {hasBarrier && (
                      <>
                        {/* Stopped Vehicle braking right behind the barrier (clearly visible!) */}
                        <div className="absolute -top-[205px] z-15 pointer-events-none animate-car-brake">
                          <TopDownCartoonVehicle type={stoppedVehicleType} />
                        </div>

                        {/* 3D Yellow & Grey Striped Roadblock Barrier (🚧) */}
                        <div className="absolute -top-[78px] z-20 pointer-events-none animate-fade-in">
                          <RoadblockBarrier />
                        </div>
                      </>
                    )}

                    {/* Sewer Manhole Grate or Passed Golden Coin */}
                    {isSafePast ? (
                      <GoldenMultiplierCoin mult={mult} />
                    ) : (
                      <button
                        type="button"
                        aria-label={`Jump to ${mult.toFixed(2)}x pad`}
                        disabled={
                          !(
                            (gameState === 'IDLE' && laneNum === 1) ||
                            (gameState === 'ACTIVE' && laneNum === currentStep + 1)
                          )
                        }
                        onClick={() => {
                          if (gameState === 'IDLE' && laneNum === 1) {
                            handleStartPlay();
                          } else if (gameState === 'ACTIVE' && laneNum === currentStep + 1) {
                            handleGoStep();
                          }
                        }}
                        className={`rounded-full focus:outline-none ${
                          (gameState === 'IDLE' && laneNum === 1) ||
                          (gameState === 'ACTIVE' && laneNum === currentStep + 1)
                            ? 'cursor-pointer'
                            : 'cursor-default'
                        }`}
                      >
                        <SewerManholeGrate mult={mult} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {/* ================= END FINISH SIDEWALK ================= */}
            <div className="w-[180px] shrink-0 h-full relative bg-[#b1b4be] border-l-[3px] border-[#686b73] flex flex-col justify-between p-3 select-none">
              <div
                className="absolute inset-0 opacity-55 pointer-events-none"
                style={{
                  backgroundImage: `
                    linear-gradient(to bottom, #8e919c 2px, transparent 2px),
                    linear-gradient(to right, #8e919c 2px, transparent 2px)
                  `,
                  backgroundSize: '42px 26px',
                }}
              />
              <div className="relative z-10 my-auto flex flex-col items-center">
                <div className="px-3 py-1 rounded-lg bg-amber-400 border-2 border-black text-black font-black text-xs uppercase shadow-md">
                  ★ FINISH ★
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* CONTINUOUS SMOOTH-JUMPING MONKEY LAYER (Aligned at top-[63%] with manholes) */}
            {/* ========================================================================= */}
            <div
              className="absolute top-[63%] z-25 pointer-events-none transition-[left] duration-[380ms] ease-out"
              style={{
                left: `${chickenCenterX}px`,
                transform: 'translate(-50%, -52%)',
              }}
            >
              <div
                className={`flex flex-col items-center transition-transform duration-[380ms] ${
                  gameState === 'HOPPING' ? '-translate-y-16 scale-105' : 'translate-y-0'
                }`}
              >
                {isCrushed ? (
                  <CrashedDizzyMonkey />
                ) : (
                  <AnimatedCartoonMonkey
                    pose={
                      gameState === 'HOPPING'
                        ? 'hopping'
                        : gameState === 'WON'
                        ? 'won'
                        : justLanded
                        ? 'landed'
                        : 'idle'
                    }
                  />
                )}

                {/* Slate-Blue Multiplier Sign Beneath Chicken (Exact match to 01:15 in video!) */}
                {currentStep > 0 && !isCrushed && (
                  <div className="relative -mt-1 flex flex-col items-center animate-fade-in">
                    <div
                      className="w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[7px] border-b-[#5c739c]"
                    />
                    <div className="px-3.5 py-1 rounded-lg bg-[#425578] border-2 border-[#5c739c] shadow-[0_4px_0_#2a364d] text-white font-sans font-black text-sm sm:text-base tracking-tight">
                      {currentMultiplier.toFixed(2)}x
                    </div>
                  </div>
                )}

                {/* Floating Win Popup on Cash Out */}
                {gameState === 'WON' && winToast && (
                  <div className="absolute -top-24 bg-[#22c55e] border-2 border-white rounded-2xl px-4 py-1.5 shadow-2xl text-center z-40 animate-bounce min-w-[125px]">
                    <span className="text-[10px] uppercase font-black tracking-widest text-black block">
                      WIN! x{winToast.mult.toFixed(2)}
                    </span>
                    <span className="text-sm font-black text-white drop-shadow-xs block">
                      +${winToast.amount.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* ========================================================================= */}
            {/* SPEEDING KILLER VEHICLE LAYER (Z-INDEX 35 — DRIVES DIRECTLY OVER CHICKEN!) */}
            {/* ========================================================================= */}
            {killerCar && (
              <div
                className="absolute z-35 pointer-events-none"
                style={{
                  left: `${SIDEWALK_WIDTH + (killerCar.lane - 1) * LANE_WIDTH + LANE_WIDTH / 2}px`,
                  top: `${killerCar.y}px`,
                  transform: 'translateX(-50%)',
                }}
              >
                <TopDownCartoonVehicle type={killerCar.type} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. BOTTOM BETTING CONSOLE                                                 */}
      {/* ========================================================================= */}
      <footer className="w-full bg-[#242529] p-2.5 sm:p-3 shrink-0 z-30">
        <div className="max-w-xl mx-auto bg-[#35373d] border border-[#474a52] rounded-2xl p-2.5 sm:p-3 space-y-2 shadow-xl">
          {/* Row 1: MIN | Bet Input ($1 - $200) | MAX */}
          <div className="flex items-center bg-[#45474f] rounded-xl border border-[#565963] p-1.5">
            <button
              type="button"
              onClick={() => {
                setBetInput('1');
                chickenAudio.playClick();
              }}
              disabled={gameState === 'ACTIVE' || gameState === 'HOPPING' || gameState === 'CRASHED'}
              className="px-3 py-1.5 rounded-lg bg-[#555861] hover:bg-[#636670] text-white font-extrabold text-xs tracking-wide transition-colors disabled:opacity-45 cursor-pointer shadow-xs"
            >
              MIN
            </button>

            <input
              type="number"
              step="1"
              min="1"
              max="200"
              disabled={gameState === 'ACTIVE' || gameState === 'HOPPING' || gameState === 'CRASHED'}
              value={betInput}
              onChange={(e) => setBetInput(e.target.value)}
              onBlur={handleBetBlur}
              className="w-full text-center font-sans font-extrabold text-base sm:text-lg text-white bg-transparent focus:outline-none"
              placeholder="3"
            />

            <button
              type="button"
              onClick={() => {
                const maxAllowed = Math.min(200, Math.max(1, Math.floor(availableBalance)));
                setBetInput(maxAllowed.toString());
                chickenAudio.playClick();
              }}
              disabled={gameState === 'ACTIVE' || gameState === 'HOPPING' || gameState === 'CRASHED'}
              className="px-3 py-1.5 rounded-lg bg-[#555861] hover:bg-[#636670] text-white font-extrabold text-xs tracking-wide transition-colors disabled:opacity-45 cursor-pointer shadow-xs"
            >
              MAX
            </button>
          </div>

          {/* Row 2: Quick Chips (2 $, 3 $, 8 $, 20 $) */}
          <div className="grid grid-cols-4 gap-2">
            {[2, 3, 8, 20].map((chip) => {
              const isSelected = numericBet === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  disabled={
                    gameState === 'ACTIVE' ||
                    gameState === 'HOPPING' ||
                    gameState === 'CRASHED'
                  }
                  onClick={() => {
                    setBetInput(chip.toString());
                    chickenAudio.playClick();
                  }}
                  className={`py-2 rounded-xl font-sans text-xs sm:text-sm font-extrabold border flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-45 shadow-xs ${
                    isSelected
                      ? 'bg-[#565963] border-amber-400 text-white'
                      : 'bg-[#45474f] border-[#555861] text-white hover:bg-[#4f525b]'
                  }`}
                >
                  <span>{chip}</span>
                  <span className="w-4 h-4 rounded-full bg-white text-[#35373d] text-[10px] font-black flex items-center justify-center">
                    $
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 3: Difficulty Dropdown */}
          <div className="relative">
            <button
              type="button"
              disabled={
                gameState === 'ACTIVE' ||
                gameState === 'HOPPING' ||
                gameState === 'CRASHED'
              }
              onClick={() => setIsDiffMenuOpen((prev) => !prev)}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#45474f] border border-[#555861] text-white hover:bg-[#4f525b] transition-colors cursor-pointer disabled:opacity-50 text-xs sm:text-sm font-extrabold"
            >
              <span>{difficulty}</span>
              <ChevronDown
                className={`w-4 h-4 text-slate-200 transition-transform ${
                  isDiffMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isDiffMenuOpen && (
              <div className="absolute bottom-full mb-1 left-0 right-0 bg-[#35373d] border border-[#555861] rounded-xl p-1 shadow-2xl z-40 space-y-1">
                {(['Easy', 'Medium', 'Hard', 'Hardcore'] as DifficultyMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setDifficulty(mode);
                      setIsDiffMenuOpen(false);
                      chickenAudio.playClick();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                      difficulty === mode
                        ? 'bg-[#45474f] text-amber-400'
                        : 'text-slate-200 hover:bg-[#45474f]'
                    }`}
                  >
                    <span>{mode}</span>
                    {difficulty === mode && <Check className="w-3.5 h-3.5 text-amber-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Row 4: Action Buttons (Play OR Cash Out + GO) */}
          <div>
            {gameState === 'ACTIVE' ||
            gameState === 'HOPPING' ||
            gameState === 'CRASHED' ? (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCashOutClick}
                  disabled={
                    currentStep === 0 ||
                    gameState === 'HOPPING' ||
                    gameState === 'CRASHED' ||
                    isCrushed
                  }
                  className={`py-3 px-3 rounded-xl font-black shadow-md flex flex-col items-center justify-center transition-all ${
                    isCrushed || gameState === 'CRASHED'
                      ? 'bg-[#b39237] text-[#1c1d21] cursor-default'
                      : 'bg-[#f5cb42] hover:bg-[#fad452] text-[#1c1d21] cursor-pointer active:scale-95'
                  }`}
                >
                  <span className="text-xs sm:text-sm uppercase tracking-wide font-black leading-tight">
                    CASH OUT
                  </span>
                  <span className="text-sm sm:text-base font-black mt-0.5 leading-tight">
                    {isCrushed || gameState === 'CRASHED'
                      ? '0 $'
                      : `${currentPayout.toFixed(2)} $`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleGoStep}
                  disabled={gameState === 'HOPPING' || gameState === 'CRASHED' || isCrushed}
                  className={`py-3 px-3 rounded-xl font-black text-xl sm:text-2xl shadow-md flex items-center justify-center transition-all ${
                    isCrushed || gameState === 'CRASHED'
                      ? 'bg-[#46965a] text-white/75 cursor-default'
                      : 'bg-[#36b853] hover:bg-[#3ec95d] text-white cursor-pointer active:scale-95'
                  }`}
                >
                  <span>GO</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleStartPlay}
                className="w-full py-3.5 sm:py-4 px-6 rounded-xl bg-[#32b850] hover:bg-[#3ac759] text-white font-black text-xl sm:text-2xl tracking-wide shadow-md flex items-center justify-center cursor-pointer transition-all active:scale-98"
              >
                <span>Play</span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* 4. THREE-DOTS MENU DRAWER (Deposit, Withdrawal, Settings, Log Out)        */}
      {/* Matches 32:35 - 33:00 in user's video                                     */}
      {/* ========================================================================= */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-xs h-full bg-[#1c202e] border-l border-[#2f364d] p-4 flex flex-col justify-between shadow-2xl text-slate-100">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#2c3347]">
                <h4 className="text-sm font-black text-white">Menu & Settings</h4>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-1 rounded-lg hover:bg-[#252a3a] text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Primary Actions: Deposit, Withdrawal, Transactions, Account */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    if (!user.isLoggedIn) {
                      onOpenAuth('signup');
                    } else {
                      onOpenDeposit();
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#252a3a] hover:bg-[#2f364b] text-xs font-extrabold text-white cursor-pointer"
                >
                  <ArrowDownToLine className="w-4 h-4 text-[#00b853]" />
                  <span>Deposit</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    if (!user.isLoggedIn) {
                      onOpenAuth('signup');
                    } else {
                      onOpenWithdraw();
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#252a3a] hover:bg-[#2f364b] text-xs font-extrabold text-white cursor-pointer"
                >
                  <ArrowUpFromLine className="w-4 h-4 text-cyan-400" />
                  <span>Withdrawal</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    if (!user.isLoggedIn) {
                      onOpenAuth('signup');
                    } else if (onOpenTransactions) {
                      onOpenTransactions();
                    } else {
                      onOpenDeposit();
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#252a3a] hover:bg-[#2f364b] text-xs font-extrabold text-white cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Transactions</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    if (!user.isLoggedIn) {
                      onOpenAuth('signup');
                    } else if (onOpenAccount) {
                      onOpenAccount();
                    } else {
                      onOpenDeposit();
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#252a3a] hover:bg-[#2f364b] text-xs font-extrabold text-white cursor-pointer"
                >
                  <User className="w-4 h-4 text-indigo-400" />
                  <span>Account</span>
                </button>
              </div>

              {/* Game Sound Settings (Kept in game as requested at 05:05) */}
              <div className="pt-2 border-t border-[#2c3347] space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Settings
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#252a3a] border border-[#343b52]">
                  <span className="text-xs font-bold text-slate-200">Sound Effects &amp; Road Audio</span>
                  <button
                    type="button"
                    onClick={handleToggleSound}
                    className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                      soundOn ? 'bg-[#00b853]' : 'bg-slate-600'
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                        soundOn ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#252a3a] border border-[#343b52]">
                  <span className="text-xs font-bold text-slate-200">Music</span>
                  <button
                    type="button"
                    onClick={() => setMusicOn((p) => !p)}
                    className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                      musicOn ? 'bg-[#00b853]' : 'bg-slate-600'
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                        musicOn ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Auth / Log Out Action */}
            <div className="pt-3 border-t border-[#2c3347] space-y-2">
              {user.isLoggedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    onLogout();
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDrawerOpen(false);
                      onOpenAuth('signup');
                    }}
                    className="py-2.5 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Sign up</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsDrawerOpen(false);
                      onOpenAuth('login');
                    }}
                    className="py-2.5 rounded-xl bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-extrabold text-xs cursor-pointer"
                  >
                    Log in
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. WELCOME TO CHICKEN ROAD DEMO MODAL (Matches 24:50 - 25:20 in video)    */}
      {/* Single "OK" button — NO "Start Tutorial" and NO "Later"                   */}
      {/* ========================================================================= */}
      {showDemoWelcomeModal && (
        <div className="fixed inset-0 z-70 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#1c202e] border border-[#343b52] p-6 text-center space-y-4 shadow-2xl animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-[#252a3a] border border-amber-400/40 flex items-center justify-center mx-auto text-3xl shadow-inner">
              🎓
            </div>
            <h3 className="text-xl font-black text-white font-['Outfit']">
              Welcome to Monkey Road Cross!
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Your demo with <strong className="text-white">$10,000</strong> in virtual funds. Practice betting risk-free and get comfortable before using real money.
            </p>
            <button
              type="button"
              onClick={() => {
                if (onCloseDemoWelcomeModal) onCloseDemoWelcomeModal();
              }}
              className="w-full py-3 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-sm shadow-lg shadow-[#00b853]/25 cursor-pointer transition-all"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Character components moved to ./AnimatedCartoonMonkey.tsx

// =========================================================================
// 3. SEWER MANHOLE GRATE
// =========================================================================
const SewerManholeGrate: React.FC<{ mult: number }> = ({ mult }) => {
  const label =
    mult >= 1000 ? `${(mult / 1000).toFixed(1)}k` : `${mult.toFixed(2)}x`;

  return (
    <div className="w-[114px] h-[114px] rounded-full bg-[#525356] border-[3.5px] border-[#3d3e40] shadow-inner flex items-center justify-center relative">
      <div className="w-[96px] h-[96px] rounded-full bg-[#646568] border-[3px] border-[#454649] flex items-center justify-center relative">
        <div className="w-[78px] h-[78px] rounded-full bg-[#555659] border-[2.5px] border-[#3e3f42] flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-x-2 top-1.5 h-5 flex justify-between px-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-[4px] h-full rounded-full bg-[#3d3e40]" />
            ))}
          </div>
          <div className="absolute inset-x-2 bottom-1.5 h-5 flex justify-between px-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-[4px] h-full rounded-full bg-[#3d3e40]" />
            ))}
          </div>

          <div className="w-full py-1 bg-[#555659] flex items-center justify-center z-10">
            <span
              className="font-sans font-black text-lg sm:text-xl text-[#e5e7eb] tracking-tight drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]"
              style={{ WebkitTextStroke: '1px #2b2c30' }}
            >
              {label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 4. GOLDEN COMPLETED LANE COIN
// =========================================================================
const GoldenMultiplierCoin: React.FC<{ mult: number }> = ({ mult }) => {
  return (
    <div className="w-[110px] h-[110px] rounded-full bg-gradient-to-b from-[#fbbf24] to-[#d97706] border-[3.5px] border-[#78350f] shadow-lg flex items-center justify-center relative">
      <div className="w-[90px] h-[90px] rounded-full border-2 border-dashed border-[#92400e] flex flex-col items-center justify-center bg-[#f59e0b]/40">
        <MonkeyHeadGlyph className="w-7 h-7 drop-shadow-sm" />
        <span className="font-sans font-black text-sm text-[#451a03] mt-0.5">
          {mult.toFixed(2)}x
        </span>
      </div>
    </div>
  );
};

// =========================================================================
// 5. 3D YELLOW & GREY STRIPED ROADBLOCK BARRIER
// =========================================================================
const RoadblockBarrier: React.FC = () => {
  return (
    <div className="w-[126px] h-[64px] relative flex items-center justify-center drop-shadow-md">
      <svg viewBox="0 0 130 68" className="w-full h-full">
        <rect
          x="14"
          y="42"
          width="18"
          height="22"
          rx="2"
          fill="#c7cbd4"
          stroke="#2b2d33"
          strokeWidth="2.5"
        />
        <rect
          x="98"
          y="42"
          width="18"
          height="22"
          rx="2"
          fill="#c7cbd4"
          stroke="#2b2d33"
          strokeWidth="2.5"
        />

        <rect
          x="4"
          y="8"
          width="122"
          height="16"
          rx="4"
          fill="#facc15"
          stroke="#2b2d33"
          strokeWidth="2.5"
        />
        <rect
          x="14"
          y="4"
          width="18"
          height="8"
          rx="2"
          fill="#dce0e8"
          stroke="#2b2d33"
          strokeWidth="2"
        />
        <rect
          x="98"
          y="4"
          width="18"
          height="8"
          rx="2"
          fill="#dce0e8"
          stroke="#2b2d33"
          strokeWidth="2"
        />

        <rect
          x="4"
          y="20"
          width="122"
          height="26"
          rx="4"
          fill="#f59e0b"
          stroke="#2b2d33"
          strokeWidth="2.5"
        />
        <polygon points="16,20 34,20 18,46 4,46 4,36" fill="#5c6470" />
        <polygon points="48,20 66,20 50,46 32,46" fill="#5c6470" />
        <polygon points="80,20 98,20 82,46 64,46" fill="#5c6470" />
        <polygon points="112,20 126,20 126,28 114,46 96,46" fill="#5c6470" />
        <rect
          x="4"
          y="20"
          width="122"
          height="26"
          rx="4"
          fill="none"
          stroke="#2b2d33"
          strokeWidth="2.5"
        />
      </svg>
    </div>
  );
};

// =========================================================================
// 6. 3/4 TOP-DOWN CARTOON VEHICLES (No INOUT logo; includes Ice Cream Truck!)
// =========================================================================
const TopDownCartoonVehicle: React.FC<{ type: VehicleType }> = ({ type }) => {
  if (type === 'icecream') {
    // Light-Blue Ice Cream Van with Swirled Pink Ice Cream Cone on Roof (Exact match to 01:17 in video!)
    return (
      <div className="w-[100px] h-[160px] relative drop-shadow-xl">
        <svg viewBox="0 0 100 160" className="w-full h-full">
          {/* Side Mirrors */}
          <rect x="2" y="92" width="8" height="14" rx="3" fill="#60a5fa" stroke="#1e293b" strokeWidth="2" />
          <rect x="90" y="92" width="8" height="14" rx="3" fill="#60a5fa" stroke="#1e293b" strokeWidth="2" />

          {/* Main Light-Blue Van Body */}
          <rect
            x="10"
            y="8"
            width="80"
            height="142"
            rx="12"
            fill="#60a5fa"
            stroke="#1e293b"
            strokeWidth="3"
          />
          {/* White Roof Panel */}
          <rect
            x="16"
            y="14"
            width="68"
            height="72"
            rx="8"
            fill="#e0f2fe"
            stroke="#1e293b"
            strokeWidth="2"
          />

          {/* Giant Pink & Cream Swirled Ice Cream Cone on Roof */}
          <polygon
            points="50,22 36,56 64,56"
            fill="#d97706"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <circle cx="50" cy="60" r="15" fill="#f472b6" stroke="#1e293b" strokeWidth="2" />
          <circle cx="50" cy="68" r="10" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.8" />

          {/* Cyan Windshield */}
          <rect
            x="16"
            y="92"
            width="68"
            height="24"
            rx="4"
            fill="#93c5fd"
            stroke="#1e293b"
            strokeWidth="2.2"
          />

          {/* Front Grille & Round Headlights */}
          <rect x="36" y="128" width="28" height="12" rx="3" fill="#334155" stroke="#1e293b" strokeWidth="2" />
          <circle cx="23" cy="134" r="6" fill="#fef08a" stroke="#1e293b" strokeWidth="2" />
          <circle cx="77" cy="134" r="6" fill="#fef08a" stroke="#1e293b" strokeWidth="2" />

          {/* Front Bumper */}
          <rect
            x="8"
            y="144"
            width="84"
            height="8"
            rx="4"
            fill="#94a3b8"
            stroke="#1e293b"
            strokeWidth="2.4"
          />
        </svg>
      </div>
    );
  }

  if (type === 'truck') {
    // Yellow & Black Cargo Delivery Truck (Clean roof, zero logo)
    return (
      <div className="w-[104px] h-[175px] relative drop-shadow-xl">
        <svg viewBox="0 0 104 175" className="w-full h-full">
          <rect
            x="10"
            y="6"
            width="84"
            height="105"
            rx="10"
            fill="#141c24"
            stroke="#090d11"
            strokeWidth="3"
          />
          <rect x="15" y="12" width="74" height="86" rx="6" fill="#1c2632" />
          <line x1="18" y1="36" x2="86" y2="36" stroke="#253241" strokeWidth="2.5" />
          <line x1="18" y1="64" x2="86" y2="64" stroke="#253241" strokeWidth="2.5" />

          <rect
            x="2"
            y="112"
            width="9"
            height="16"
            rx="3"
            fill="#4b5563"
            stroke="#1f2937"
            strokeWidth="2"
          />
          <rect
            x="93"
            y="112"
            width="9"
            height="16"
            rx="3"
            fill="#4b5563"
            stroke="#1f2937"
            strokeWidth="2"
          />

          <rect
            x="12"
            y="92"
            width="80"
            height="72"
            rx="10"
            fill="#fbbf24"
            stroke="#232328"
            strokeWidth="3"
          />
          <rect x="16" y="95" width="72" height="16" rx="4" fill="#f59e0b" />

          <rect
            x="17"
            y="113"
            width="70"
            height="24"
            rx="4"
            fill="#67b7d1"
            stroke="#232328"
            strokeWidth="2.2"
          />
          <line x1="52" y1="113" x2="52" y2="137" stroke="#232328" strokeWidth="2.2" />

          <rect x="38" y="146" width="12" height="14" rx="2" fill="#374151" stroke="#232328" strokeWidth="1.8" />
          <rect x="54" y="146" width="12" height="14" rx="2" fill="#374151" stroke="#232328" strokeWidth="1.8" />

          <rect x="18" y="148" width="13" height="9" rx="2" fill="#ffffff" stroke="#232328" strokeWidth="1.8" />
          <rect x="73" y="148" width="13" height="9" rx="2" fill="#ffffff" stroke="#232328" strokeWidth="1.8" />

          <rect
            x="10"
            y="160"
            width="84"
            height="9"
            rx="4"
            fill="#6b7280"
            stroke="#232328"
            strokeWidth="2.5"
          />
        </svg>
      </div>
    );
  }

  if (type === 'police') {
    return (
      <div className="w-[98px] h-[155px] relative drop-shadow-xl">
        <svg viewBox="0 0 98 155" className="w-full h-full">
          <rect x="2" y="88" width="8" height="12" rx="3" fill="#4b5563" stroke="#1f2937" strokeWidth="2" />
          <rect x="88" y="88" width="8" height="12" rx="3" fill="#4b5563" stroke="#1f2937" strokeWidth="2" />

          <rect
            x="10"
            y="10"
            width="78"
            height="136"
            rx="14"
            fill="#3f4248"
            stroke="#1f2024"
            strokeWidth="3"
          />

          <rect
            x="16"
            y="36"
            width="66"
            height="58"
            rx="8"
            fill="#f8fafc"
            stroke="#1f2024"
            strokeWidth="2.5"
          />

          <rect x="18" y="54" width="24" height="11" rx="3" fill="#ef4444" stroke="#1f2024" strokeWidth="2" />
          <rect x="42" y="54" width="14" height="11" fill="#374151" stroke="#1f2024" strokeWidth="2" />
          <rect x="56" y="54" width="24" height="11" rx="3" fill="#2563eb" stroke="#1f2024" strokeWidth="2" />

          <polygon
            points="18,74 80,74 74,98 24,98"
            fill="#6cb2c7"
            stroke="#1f2024"
            strokeWidth="2.2"
          />

          <rect
            x="18"
            y="98"
            width="62"
            height="36"
            rx="6"
            fill="#484b52"
            stroke="#1f2024"
            strokeWidth="2.2"
          />

          <polygon points="16,132 30,132 28,140 16,140" fill="#fef08a" stroke="#1f2024" strokeWidth="1.8" />
          <polygon points="68,132 82,132 82,140 70,140" fill="#fef08a" stroke="#1f2024" strokeWidth="1.8" />

          <rect
            x="12"
            y="140"
            width="74"
            height="8"
            rx="4"
            fill="#6b7280"
            stroke="#1f2024"
            strokeWidth="2.4"
          />
        </svg>
      </div>
    );
  }

  if (type === 'fire') {
    return (
      <div className="w-[102px] h-[168px] relative drop-shadow-xl">
        <svg viewBox="0 0 102 168" className="w-full h-full">
          <rect x="2" y="102" width="8" height="14" rx="3" fill="#6b7280" stroke="#1f2024" strokeWidth="2" />
          <rect x="92" y="102" width="8" height="14" rx="3" fill="#6b7280" stroke="#1f2024" strokeWidth="2" />

          <rect
            x="10"
            y="8"
            width="82"
            height="150"
            rx="10"
            fill="#b91c1c"
            stroke="#1f2024"
            strokeWidth="3"
          />
          <rect x="16" y="14" width="70" height="86" rx="6" fill="#dc2626" />

          <rect x="40" y="16" width="22" height="78" rx="2" fill="#9ca3af" stroke="#374151" strokeWidth="2" />
          {Array.from({ length: 6 }).map((_, i) => (
            <line
              key={i}
              x1="40"
              y1={26 + i * 12}
              x2="62"
              y2={26 + i * 12}
              stroke="#374151"
              strokeWidth="2.5"
            />
          ))}

          <rect
            x="18"
            y="108"
            width="66"
            height="24"
            rx="4"
            fill="#60a5fa"
            stroke="#1f2024"
            strokeWidth="2.2"
          />

          <rect x="34" y="138" width="34" height="12" rx="2" fill="#4b5563" stroke="#1f2024" strokeWidth="2" />
          <rect x="16" y="140" width="12" height="8" rx="2" fill="#fef08a" stroke="#1f2024" strokeWidth="1.8" />
          <rect x="74" y="140" width="12" height="8" rx="2" fill="#fef08a" stroke="#1f2024" strokeWidth="1.8" />

          <rect
            x="8"
            y="152"
            width="86"
            height="9"
            rx="4"
            fill="#9ca3af"
            stroke="#1f2024"
            strokeWidth="2.5"
          />
        </svg>
      </div>
    );
  }

  // Yellow Cab / Sports Car (Exact match to 01:15 in video)
  return (
    <div className="w-[96px] h-[150px] relative drop-shadow-xl">
      <svg viewBox="0 0 96 150" className="w-full h-full">
        <rect x="2" y="84" width="8" height="12" rx="3" fill="#d97706" stroke="#1f2024" strokeWidth="2" />
        <rect x="86" y="84" width="8" height="12" rx="3" fill="#d97706" stroke="#1f2024" strokeWidth="2" />

        <rect
          x="10"
          y="10"
          width="76"
          height="132"
          rx="16"
          fill="#f59e0b"
          stroke="#1f2024"
          strokeWidth="3"
        />
        <rect x="38" y="12" width="7" height="128" fill="#fef3c7" opacity="0.85" />
        <rect x="51" y="12" width="7" height="128" fill="#fef3c7" opacity="0.85" />

        <polygon
          points="18,70 78,70 72,96 24,96"
          fill="#67b7d1"
          stroke="#1f2024"
          strokeWidth="2.2"
        />

        <rect x="16" y="128" width="14" height="8" rx="2" fill="#ffffff" stroke="#1f2024" strokeWidth="1.8" />
        <rect x="66" y="128" width="14" height="8" rx="2" fill="#ffffff" stroke="#1f2024" strokeWidth="1.8" />

        <rect
          x="12"
          y="136"
          width="72"
          height="8"
          rx="4"
          fill="#4b5563"
          stroke="#1f2024"
          strokeWidth="2.4"
        />
      </svg>
    </div>
  );
};
