import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Flame,
  Zap,
  Trophy,
  Swords,
  Timer,
  Users,
  Shield,
  Volume2,
  VolumeX,
  Sparkles,
  Crown,
} from 'lucide-react';
import { BullSide, GameRound } from '../types';
import { sounds } from '../utils/audio';

interface LiveBullFightArenaProps {
  currentRound: GameRound;
  onBetSide?: (side: BullSide) => void;
  redUserBet?: number;
  blackUserBet?: number;
  isCompact?: boolean;
  showInlineBetButtons?: boolean;
}

type CrowdMood = 'cheering' | 'disheartened' | 'anticipating';

/**
 * LiveBullFightArena
 * 
 * Authentic South Asian Bull & Buffalo Arena (دیسی بیل اور بھینس کا اکھاڑہ)
 * Features:
 * 1. Realistic 4-legged quad gait running & pacing with hoof ground-smoke bursts (دھواں).
 * 2. Stable, majestic winner celebration with radiant golden celestial spotlight ("چاندنا")
 *    without annoying endless screen shaking.
 * 3. Animated crowd indicators on both sides:
 *    - Left: Red Bull supporters (Cheering when Red is winning, Disheartened when losing).
 *    - Right: Black Buffalo supporters (Cheering when Black is winning, Disheartened when losing).
 * 4. High-clarity village arena ground with straw fodder, timber fence, and cheering spectators.
 * 5. 3-2-1 countdown overlay with sound effects.
 */
export const LiveBullFightArena: React.FC<LiveBullFightArenaProps> = ({
  currentRound,
  onBetSide,
  redUserBet = 0,
  blackUserBet = 0,
  isCompact = false,
  showInlineBetButtons = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [combatCommentary, setCombatCommentary] = useState<string>('Arena Ready — Red Bull vs Black Buffalo');
  const [redHp, setRedHp] = useState<number>(100);
  const [blackHp, setBlackHp] = useState<number>(100);
  const [tugPosition, setTugPosition] = useState<number>(50);
  const [countdownNum, setCountdownNum] = useState<number | null>(null);

  // Dynamic crowd moods on either side
  const [redCrowdMood, setRedCrowdMood] = useState<CrowdMood>('anticipating');
  const [blackCrowdMood, setBlackCrowdMood] = useState<CrowdMood>('anticipating');

  // Track phase changes
  const prevStatusRef = useRef<string>(currentRound.status);
  const clashTriggeredRef = useRef<boolean>(false);
  const knockoutTriggeredRef = useRef<boolean>(false);

  // Countdown sound trigger for 3, 2, 1
  useEffect(() => {
    if (currentRound.status === 'BETTING') {
      if (currentRound.timeRemaining <= 3 && currentRound.timeRemaining >= 1) {
        setCountdownNum(currentRound.timeRemaining);
        sounds.playCountdownBeep(currentRound.timeRemaining === 1);
      } else {
        setCountdownNum(null);
      }
    } else if (currentRound.status === 'CLASHING' && currentRound.timeRemaining === 6) {
      setCountdownNum(0); // 0 = "FIGHT!"
      const timer = setTimeout(() => setCountdownNum(null), 1200);
      return () => clearTimeout(timer);
    } else {
      setCountdownNum(null);
    }
  }, [currentRound.status, currentRound.timeRemaining]);

  // Main 60FPS Simulation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let frame = 0;

    let redX = 0;
    let blackX = 0;
    let isInitialized = false;

    // Particles system (dirt, hoof smoke, straw bits, sparks, steam, shockwaves)
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      alpha: number;
      life: number;
      maxLife: number;
      type: 'dirt' | 'smoke' | 'straw' | 'spark' | 'steam' | 'shockwave' | 'tear';
      rot?: number;
      vRot?: number;
    }
    const particles: Particle[] = [];

    const addSparks = (x: number, y: number, count = 25) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 7 + 2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: Math.random() * 3 + 1,
          color: Math.random() > 0.4 ? '#fef08a' : '#f97316',
          alpha: 1,
          life: 0,
          maxLife: Math.random() * 20 + 15,
          type: 'spark',
        });
      }
    };

    // Realistic Foot Smoke & Dust Bursts when hooves hit the dirt (جب پیر ماریں دھواں آئے)
    const addHoofSmokeAndDust = (x: number, y: number, dir: number) => {
      // Billowing dust smoke
      for (let i = 0; i < 3; i++) {
        particles.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 5,
          vx: -dir * (Math.random() * 3.5 + 1.2),
          vy: -(Math.random() * 2.2 + 0.8),
          size: Math.random() * 10 + 6,
          color: Math.random() > 0.5 ? '#785437' : '#947250',
          alpha: 0.6,
          life: 0,
          maxLife: 32,
          type: 'smoke',
        });
      }
      // Scattered golden straw stalks
      if (Math.random() > 0.35) {
        particles.push({
          x: x + (Math.random() - 0.5) * 10,
          y,
          vx: -dir * (Math.random() * 4 + 1),
          vy: -(Math.random() * 2.8 + 1),
          size: Math.random() * 10 + 6,
          color: '#d4b150',
          alpha: 0.9,
          life: 0,
          maxLife: 35,
          type: 'straw',
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.3,
        });
      }
    };

    const addSteam = (x: number, y: number, dir: number) => {
      particles.push({
        x,
        y,
        vx: dir * (Math.random() * 2 + 1),
        vy: -(Math.random() * 1.5 + 0.5),
        size: Math.random() * 6 + 3,
        color: '#f8fafc',
        alpha: 0.6,
        life: 0,
        maxLife: 26,
        type: 'steam',
      });
    };

    const addShockwave = (x: number, y: number) => {
      particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        size: 8,
        color: 'rgba(251, 191, 36, 0.8)',
        alpha: 1,
        life: 0,
        maxLife: 22,
        type: 'shockwave',
      });
    };

    const render = () => {
      frame++;
      const parentWidth = canvas.parentElement?.clientWidth || 800;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const targetHeight = isCompact ? 320 : window.innerWidth < 640 ? 280 : 420;

      if (canvas.width !== parentWidth * dpr || canvas.height !== targetHeight * dpr) {
        canvas.width = parentWidth * dpr;
        canvas.height = targetHeight * dpr;
        canvas.style.width = `${parentWidth}px`;
        canvas.style.height = `${targetHeight}px`;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const width = parentWidth;
      const height = targetHeight;
      const groundY = height * 0.76;
      const centerX = width / 2;

      if (!isInitialized) {
        redX = width * 0.18;
        blackX = width * 0.82;
        isInitialized = true;
      }

      // =========================================================================
      // DYNAMIC CROWD MOODS (Cheering vs Disheartened)
      // =========================================================================
      const status = currentRound.status;
      const winner = currentRound.winner || 'red';
      const timeRemaining = currentRound.timeRemaining;

      let currentRedMood: CrowdMood = 'anticipating';
      let currentBlackMood: CrowdMood = 'anticipating';

      if (status === 'BETTING') {
        currentRedMood = 'anticipating';
        currentBlackMood = 'anticipating';
      } else if (status === 'CLASHING') {
        const elapsed = 6 - timeRemaining;
        if (elapsed < 1.8) {
          currentRedMood = 'anticipating';
          currentBlackMood = 'anticipating';
        } else {
          // Fight struggle in progress or knockout
          if (winner === 'red') {
            currentRedMood = 'cheering';
            currentBlackMood = 'disheartened';
          } else {
            currentBlackMood = 'cheering';
            currentRedMood = 'disheartened';
          }
        }
      } else if (status === 'PAYOUT') {
        if (winner === 'red') {
          currentRedMood = 'cheering';
          currentBlackMood = 'disheartened';
        } else {
          currentBlackMood = 'cheering';
          currentRedMood = 'disheartened';
        }
      }

      // Sync React state if changed
      setRedCrowdMood((prev) => (prev !== currentRedMood ? currentRedMood : prev));
      setBlackCrowdMood((prev) => (prev !== currentBlackMood ? currentBlackMood : prev));

      // =========================================================================
      // 1. DRAW HIGH-CLARITY REALISTIC RURAL ARENA (With dynamic crowd moods)
      // =========================================================================
      drawRealisticArenaBackground(ctx, width, height, groundY, frame, currentRedMood, currentBlackMood);

      // =========================================================================
      // 2. STATE MACHINE & COMBAT PHYSICS
      // =========================================================================
      if (status !== prevStatusRef.current) {
        prevStatusRef.current = status;
        clashTriggeredRef.current = false;
        knockoutTriggeredRef.current = false;
        if (status === 'BETTING') {
          setRedHp(100);
          setBlackHp(100);
          setTugPosition(50);
          setCombatCommentary('Round Open — Red Bull vs Black Buffalo');
        }
      }

      let redTargetX = width * 0.18;
      let blackTargetX = width * 0.82;
      let redState: 'idle' | 'charging' | 'clashing' | 'winner' | 'loser' = 'idle';
      let blackState: 'idle' | 'charging' | 'clashing' | 'winner' | 'loser' = 'idle';

      if (status === 'BETTING') {
        // Steady, powerful stance — NO back-and-forth wobble or vibration!
        redTargetX = width * 0.18;
        blackTargetX = width * 0.82;
        redState = 'idle';
        blackState = 'idle';

        if (frame % 80 === 0) {
          addHoofSmokeAndDust(redX + 15, groundY + 10, 1);
          addSteam(redX + 45, groundY - 25, 1);
        }
        if (frame % 90 === 0) {
          addHoofSmokeAndDust(blackX - 15, groundY + 10, -1);
          addSteam(blackX - 45, groundY - 25, -1);
        }

        if (timeRemaining <= 3) {
          setCombatCommentary(`⚠️ Round Starts in ${timeRemaining}s! Ready!`);
        }
      } else if (status === 'CLASHING') {
        const elapsed = 6 - timeRemaining;

        if (elapsed < 1.8) {
          // PHASE 1: FULL 4-LEGGED CHARGE SPRINT
          const chargeRatio = Math.min(1, elapsed / 1.7);
          redTargetX = width * 0.18 + (centerX - 55 - width * 0.18) * chargeRatio;
          blackTargetX = width * 0.82 - (width * 0.82 - (centerX + 55)) * chargeRatio;
          redState = 'charging';
          blackState = 'charging';
          setCombatCommentary('⚡ Full Speed Charge! Bulls galloping to collision!');

          // Heavy hoof smoke when sprinting
          if (frame % 3 === 0) {
            addHoofSmokeAndDust(redX - 25, groundY + 12, 1);
            addHoofSmokeAndDust(blackX + 25, groundY + 12, -1);
          }
        } else if (elapsed < 4.8) {
          // PHASE 2: CENTER IMPACT & HORN LOCKING
          if (!clashTriggeredRef.current) {
            clashTriggeredRef.current = true;
            addShockwave(centerX, groundY - 20);
            addSparks(centerX, groundY - 25, 45);
            sounds.playHornClash();
            sounds.playClash();
          }

          // Bulls struggle with locked horns
          const struggle = Math.sin(frame * 0.32) * 20;
          redTargetX = centerX - 42 + struggle;
          blackTargetX = centerX + 42 + struggle;
          redState = 'clashing';
          blackState = 'clashing';

          const shift = winner === 'red' ? 50 - (elapsed - 1.8) * 10 : 50 + (elapsed - 1.8) * 10;
          setTugPosition(Math.max(15, Math.min(85, shift)));
          setRedHp(Math.max(15, Math.floor(100 - (winner === 'black' ? (elapsed - 1.8) * 25 : (elapsed - 1.8) * 6))));
          setBlackHp(Math.max(15, Math.floor(100 - (winner === 'red' ? (elapsed - 1.8) * 25 : (elapsed - 1.8) * 6))));

          setCombatCommentary('🔥 Horns Locked! Intense combat struggle!');

          if (frame % 6 === 0) {
            addSparks(centerX + struggle, groundY - 25, 8);
            if (frame % 20 === 0) {
              sounds.playHornClash();
            }
          }
          if (frame % 4 === 0) {
            addHoofSmokeAndDust(centerX + struggle, groundY + 10, frame % 2 === 0 ? 1 : -1);
          }
        } else {
          // PHASE 3: KNOCKOUT FINISHER (Smooth, no shaking!)
          if (!knockoutTriggeredRef.current) {
            knockoutTriggeredRef.current = true;
            sounds.playKnockout();
            sounds.playRoar();
            sounds.playCrowdCheer();
            addSparks(centerX, groundY - 25, 45);
          }

          if (winner === 'red') {
            redTargetX = centerX - 10;
            blackTargetX = width * 0.80;
            redState = 'winner';
            blackState = 'loser';
            setCombatCommentary('💥 KNOCKOUT! Red Sindhi Bull overpowers Black Buffalo!');
            setBlackHp(0);
          } else {
            blackTargetX = centerX + 10;
            redTargetX = width * 0.20;
            blackState = 'winner';
            redState = 'loser';
            setCombatCommentary('💥 KNOCKOUT! Black Buffalo delivers crushing horn strike!');
            setRedHp(0);
          }
        }
      } else if (status === 'PAYOUT') {
        // WINNER CELEBRATION (Basking in divine celestial light "چاندنا")
        if (winner === 'red') {
          redTargetX = centerX;
          blackTargetX = width * 0.86;
          redState = 'winner';
          blackState = 'loser';
          setCombatCommentary('🏆 Red Sindhi Bull Declared Winner! (2.0x Payout)');
          setRedHp(100);
          setBlackHp(0);
        } else {
          blackTargetX = centerX;
          redTargetX = width * 0.14;
          blackState = 'winner';
          redState = 'loser';
          setCombatCommentary('🏆 Black Nili Buffalo Declared Winner! (2.0x Payout)');
          setBlackHp(100);
          setRedHp(0);
        }
      }

      // Smooth interpolation for bull movement
      redX += (redTargetX - redX) * 0.2;
      blackX += (blackTargetX - blackX) * 0.2;

      // =========================================================================
      // 3. DRAW PARTICLES (Smoke, Sparks, Straw bits, Steam)
      // =========================================================================
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;

        if (p.type === 'spark') {
          p.vy += 0.22;
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'smoke' || p.type === 'dirt') {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.alpha * (1 - p.life / p.maxLife));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 + p.life / p.maxLife), 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'straw') {
          p.rot = (p.rot || 0) + (p.vRot || 0.1);
          p.vy += 0.12;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.alpha * (1 - p.life / p.maxLife));
          ctx.fillRect(-p.size / 2, -1.5, p.size, 3);
          ctx.restore();
        } else if (p.type === 'steam') {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.alpha * (1 - p.life / p.maxLife));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 + p.life / 20), 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'shockwave') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 4 * (1 - p.life / p.maxLife);
          ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size * (p.life * 4), p.size * (p.life * 1.8), 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1;

      // =========================================================================
      // 4. DRAW CELESTIAL WINNER SPOTLIGHT ("چاندنا")
      // =========================================================================
      if (redState === 'winner') {
        drawWinnerChandna(ctx, redX, groundY, frame, 'red');
      } else if (blackState === 'winner') {
        drawWinnerChandna(ctx, blackX, groundY, frame, 'black');
      }

      // =========================================================================
      // 5. DRAW REALISTIC FIGHTING BULLS (With 4-Legged Gait & Stepping Forward)
      // =========================================================================
      const baseScale = width < 600 ? 0.78 : 0.95;
      if (redState === 'winner') {
        // Loser buffalo pushed back into shadow
        drawRealisticBovine(ctx, blackX, groundY - 4, 'black', blackState, frame, baseScale * 0.82);
        // Winner bull steps proudly forward into the celestial light
        drawRealisticBovine(ctx, redX, groundY + 6, 'red', redState, frame, baseScale * 1.14);
      } else if (blackState === 'winner') {
        // Loser bull pushed back into shadow
        drawRealisticBovine(ctx, redX, groundY - 4, 'red', redState, frame, baseScale * 0.82);
        // Winner buffalo steps proudly forward into the celestial light
        drawRealisticBovine(ctx, blackX, groundY + 6, 'black', blackState, frame, baseScale * 1.14);
      } else {
        drawRealisticBovine(ctx, redX, groundY, 'red', redState, frame, baseScale);
        drawRealisticBovine(ctx, blackX, groundY, 'black', blackState, frame, baseScale);
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [currentRound.status, currentRound.winner, currentRound.timeRemaining, isCompact]);

  return (
    <div
      ref={containerRef}
      className={`relative rounded-3xl bg-slate-950 border-2 border-amber-900/40 shadow-[0_0_50px_rgba(0,0,0,0.85)] overflow-hidden ${
        isCompact ? 'max-w-4xl mx-auto' : 'w-full'
      }`}
    >
      {/* ========================================================================= */}
      {/* TOP COMPACT HUD (Status, HP, Countdown)                                   */}
      {/* ========================================================================= */}
      <div className="relative z-20 bg-gradient-to-b from-slate-950 via-slate-950/95 to-slate-950/90 px-3 py-2 sm:px-4 sm:py-3 border-b border-amber-900/40">
        <div className="flex items-center justify-between gap-2">
          
          {/* Left: Red Bull Stats */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-red-700/30 border border-red-500/70 flex items-center justify-center text-red-400 font-black shadow-[0_0_12px_rgba(239,68,68,0.4)] shrink-0">
              <Flame className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 text-red-500 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-[11px] sm:text-xs md:text-sm font-black text-red-400 uppercase tracking-wide whitespace-nowrap">
                  <span className="inline sm:hidden">RED</span>
                  <span className="hidden sm:inline">RED BULL</span>
                </span>
                <span className="px-1 py-0.2 rounded text-[9px] sm:text-[10px] font-mono font-bold bg-red-950 text-red-300 border border-red-700">
                  2.0x
                </span>
              </div>
              {/* HP Bar */}
              <div className="w-16 sm:w-28 md:w-36 h-1.5 sm:h-2 bg-slate-900 rounded-full border border-red-900/60 overflow-hidden mt-0.5">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-300"
                  style={{ width: `${redHp}%` }}
                />
              </div>
            </div>
          </div>

          {/* Center: Live Round Status & Clock */}
          <div className="flex flex-col items-center justify-center text-center px-1 shrink-0">
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900 border border-amber-500/50 shadow-md">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
              <span className="text-[9px] sm:text-[11px] font-black tracking-wider uppercase text-amber-300 font-mono">
                LIVE #{currentRound.roundNumber}
              </span>
            </div>

            <div className="mt-0.5 flex items-center gap-1 text-[10px] sm:text-xs font-mono font-black text-slate-200">
              <Timer className="w-3 h-3 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span>
                {currentRound.status === 'BETTING' && `Bet: ${currentRound.timeRemaining}s`}
                {currentRound.status === 'CLASHING' && `Fight: ${currentRound.timeRemaining}s`}
                {currentRound.status === 'PAYOUT' && `Next: ${currentRound.timeRemaining}s`}
              </span>
            </div>
          </div>

          {/* Right: Black Buffalo Stats */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-row-reverse text-right">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-slate-800 border border-purple-500/60 flex items-center justify-center text-purple-300 font-black shadow-[0_0_12px_rgba(168,85,247,0.4)] shrink-0">
              <Zap className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 text-purple-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1 justify-end">
                <span className="px-1 py-0.2 rounded text-[9px] sm:text-[10px] font-mono font-bold bg-purple-950 text-purple-300 border border-purple-700">
                  2.0x
                </span>
                <span className="text-[11px] sm:text-xs md:text-sm font-black text-purple-300 uppercase tracking-wide whitespace-nowrap">
                  <span className="inline sm:hidden">BLACK</span>
                  <span className="hidden sm:inline">BLACK BULL</span>
                </span>
              </div>
              {/* HP Bar */}
              <div className="w-16 sm:w-28 md:w-36 h-1.5 sm:h-2 bg-slate-900 rounded-full border border-purple-900/60 overflow-hidden mt-0.5 flex justify-end">
                <div
                  className="h-full bg-gradient-to-l from-purple-600 to-amber-500 transition-all duration-300"
                  style={{ width: `${blackHp}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 60FPS MAIN BATTLE CANVAS ARENA WITH CROWD INDICATORS ON EITHER SIDE       */}
      {/* ========================================================================= */}
      <div className="relative w-full overflow-hidden bg-slate-950">
        <canvas
          ref={canvasRef}
          className="w-full block cursor-crosshair"
        />

        {/* LEFT CROWD INDICATOR (Red Bull Supporters) */}
        <div className="absolute top-3 left-2 sm:left-4 z-20 pointer-events-none transition-all duration-300">
          <CrowdSideBadge
            side="red"
            mood={redCrowdMood}
            teamName="RED TEAM"
            bullTitle="Sindhi Bull"
          />
        </div>

        {/* RIGHT CROWD INDICATOR (Black Buffalo Supporters) */}
        <div className="absolute top-3 right-2 sm:right-4 z-20 pointer-events-none transition-all duration-300">
          <CrowdSideBadge
            side="black"
            mood={blackCrowdMood}
            teamName="BLACK TEAM"
            bullTitle="Nili Buffalo"
          />
        </div>

        {/* 3-2-1 ROUND START COUNTDOWN OVERLAY */}
        {countdownNum !== null && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center pointer-events-none bg-black/40 backdrop-blur-[2px]">
            <div className="animate-bounce mb-1">
              <span className="px-3 py-1 rounded-full bg-amber-500/90 text-black font-black text-xs uppercase tracking-widest font-mono shadow-xl">
                Round #{currentRound.roundNumber} Starting
              </span>
            </div>
            {countdownNum > 0 ? (
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-amber-400 via-red-500 to-amber-600 p-1.5 shadow-[0_0_60px_rgba(245,158,11,0.9)] animate-pulse flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center border-4 border-amber-300">
                  <span className="text-5xl sm:text-7xl font-black text-amber-300 font-mono tracking-tight">
                    {countdownNum}
                  </span>
                </div>
              </div>
            ) : (
              <div className="px-8 py-3 rounded-2xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 text-white font-black text-2xl sm:text-4xl uppercase tracking-widest shadow-[0_0_60px_rgba(239,68,68,0.9)] animate-ping border-2 border-amber-200">
                FIGHT! CLASH!
              </div>
            )}
          </div>
        )}

      </div>

      {/* Optional Inline Bet Buttons */}
      {showInlineBetButtons && (
        <div className="relative z-20 p-3 sm:p-4 bg-slate-950 border-t border-amber-900/30 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onBetSide && onBetSide('red')}
            disabled={currentRound.status !== 'BETTING'}
            className="flex-1 py-3 px-4 rounded-2xl font-black text-sm bg-gradient-to-r from-red-600 to-red-700 text-white disabled:opacity-40"
          >
            BET RED BULL (2.0x)
          </button>
          <button
            type="button"
            onClick={() => onBetSide && onBetSide('black')}
            disabled={currentRound.status !== 'BETTING'}
            className="flex-1 py-3 px-4 rounded-2xl font-black text-sm bg-slate-900 border border-purple-500/50 text-purple-200 disabled:opacity-40"
          >
            BET BLACK BULL (2.0x)
          </button>
        </div>
      )}
    </div>
  );
};

/**
 * =========================================================================
 * ANIMATED CROWD SUPPORTER BADGE COMPONENT (Left & Right of Arena)
 * =========================================================================
 */
interface CrowdSideBadgeProps {
  side: 'red' | 'black';
  mood: CrowdMood;
  teamName: string;
  bullTitle: string;
}

const CrowdSideBadge: React.FC<CrowdSideBadgeProps> = ({
  side,
  mood,
  teamName,
  bullTitle,
}) => {
  const isRed = side === 'red';
  const isCheering = mood === 'cheering';
  const isDisheartened = mood === 'disheartened';

  return (
    <div
      className={`p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl backdrop-blur-md border transition-all duration-300 max-w-[130px] sm:max-w-[180px] shadow-xl ${
        isCheering
          ? isRed
            ? 'bg-red-950/90 border-red-500 shadow-red-500/40 animate-pulse'
            : 'bg-purple-950/90 border-purple-500 shadow-purple-500/40 animate-pulse'
          : isDisheartened
          ? 'bg-slate-950/80 border-slate-700/60 opacity-80'
          : isRed
          ? 'bg-slate-950/80 border-red-900/40'
          : 'bg-slate-950/80 border-purple-900/40'
      }`}
    >
      {/* Top Header */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        <span className="text-base sm:text-lg">
          {isCheering ? (isRed ? '🔥' : '⚡') : isDisheartened ? '💧' : '🥁'}
        </span>
        <div className="min-w-0">
          <span
            className={`block text-[9px] sm:text-[11px] font-black uppercase tracking-wider font-mono truncate ${
              isCheering
                ? isRed
                  ? 'text-amber-300'
                  : 'text-purple-300'
                : isDisheartened
                ? 'text-slate-400'
                : isRed
                ? 'text-red-400'
                : 'text-purple-300'
            }`}
          >
            {isCheering
              ? 'CHEERING!'
              : isDisheartened
              ? 'DISHEARTENED'
              : teamName}
          </span>
          <span className="block text-[8px] sm:text-[9px] text-slate-400 font-medium truncate">
            {isCheering
              ? 'Dominating Clash!'
              : isDisheartened
              ? 'Losing Ground...'
              : bullTitle}
          </span>
        </div>
      </div>

      {/* Animated Supporter Avatars Row */}
      <div className="mt-1 flex items-center gap-1 sm:gap-1.5 justify-center sm:justify-start">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs border transition-all ${
              isCheering
                ? isRed
                  ? 'bg-red-600 border-red-300 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-bounce'
                  : 'bg-purple-600 border-purple-300 shadow-[0_0_8px_rgba(168,85,247,0.8)] animate-bounce'
                : isDisheartened
                ? 'bg-slate-800 border-slate-600 opacity-60 translate-y-1'
                : isRed
                ? 'bg-red-950 border-red-800'
                : 'bg-purple-950 border-purple-800'
            }`}
            style={{
              animationDelay: `${idx * 150}ms`,
            }}
          >
            {isCheering ? (
              <span className="text-[10px]">🚩</span>
            ) : isDisheartened ? (
              <span className="text-[10px]">😞</span>
            ) : (
              <span className="text-[9px]">{isRed ? '🔴' : '🟣'}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * =========================================================================
 * DRAW CELESTIAL WINNER SPOTLIGHT ("چاندنا" - Radiant Winner Halo & God Rays)
 * =========================================================================
 */
function drawWinnerChandna(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  frame: number,
  side: BullSide
) {
  ctx.save();
  ctx.translate(x, groundY);

  const isRed = side === 'red';
  const pulseY = Math.sin(frame * 0.08) * 8; // Gentle vertical wave "اوپر نیچے چاندنا"
  const auraRadius = 65 + Math.sin(frame * 0.1) * 10;

  // 1. Broad Celestial Spotlight Beam descending from the sky
  const beamGrad = ctx.createLinearGradient(0, -groundY, 0, 20);
  beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
  beamGrad.addColorStop(0.35, isRed ? 'rgba(254, 202, 202, 0.2)' : 'rgba(233, 213, 255, 0.2)');
  beamGrad.addColorStop(0.8, 'rgba(251, 191, 36, 0.35)');
  beamGrad.addColorStop(1, 'rgba(245, 158, 11, 0.05)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(-60, -groundY);
  ctx.lineTo(60, -groundY);
  ctx.lineTo(85, 20);
  ctx.lineTo(-85, 20);
  ctx.closePath();
  ctx.fill();

  // 2. Radiant Golden Halo Ring (چاندنے کا ہالہ)
  const haloGrad = ctx.createRadialGradient(0, -15 + pulseY, 15, 0, -15 + pulseY, auraRadius);
  haloGrad.addColorStop(0, 'rgba(254, 249, 195, 0.55)');
  haloGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.3)');
  haloGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(0, -15 + pulseY, auraRadius, 0, Math.PI * 2);
  ctx.fill();

  // 3. Rotating Luminous Aura Rays (روشنی کی کرنیں)
  ctx.save();
  ctx.translate(0, -15 + pulseY);
  ctx.rotate(frame * 0.015);
  for (let r = 0; r < 10; r++) {
    ctx.rotate((Math.PI * 2) / 10);
    ctx.fillStyle = r % 2 === 0 ? 'rgba(254, 240, 138, 0.2)' : 'rgba(245, 158, 11, 0.12)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-5, -auraRadius * 1.25);
    ctx.lineTo(5, -auraRadius * 1.25);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 4. Floating Crown / Champion Laurel
  ctx.save();
  ctx.translate(0, -68 + pulseY);
  ctx.fillStyle = '#fbbf24';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 12;
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('👑', 0, 0);
  ctx.restore();

  // 5. RADIANT "WIN / فاتح" BANNER DIRECTLY BELOW THE BULL
  // User: "اور وہ اگے ا جائے اس کے اوپر روشنی ا جائے نیچے ون ا جائے بس اس کے بعد نیکسٹ"
  ctx.save();
  ctx.translate(0, 34);

  const badgeW = 160;
  const badgeH = 34;

  // Shimmering golden frame
  const badgeGrad = ctx.createLinearGradient(-badgeW / 2, 0, badgeW / 2, 0);
  badgeGrad.addColorStop(0, '#78350f');
  badgeGrad.addColorStop(0.2, '#f59e0b');
  badgeGrad.addColorStop(0.5, '#fef08a');
  badgeGrad.addColorStop(0.8, '#f59e0b');
  badgeGrad.addColorStop(1, '#78350f');

  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 18;
  ctx.fillStyle = badgeGrad;
  ctx.beginPath();
  ctx.roundRect(-badgeW / 2, -badgeH / 2, badgeW, badgeH, 10);
  ctx.fill();

  // Dark inner plate
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.roundRect(-badgeW / 2 + 2, -badgeH / 2 + 2, badgeW - 4, badgeH - 4, 8);
  ctx.fill();

  // Golden WINNER Title
  ctx.fillStyle = '#fef08a';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 10;
  ctx.font = '900 14px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isRed ? 'RED BULL WIN' : 'BLACK BULL WIN', 0, -4);

  // Multiplier Tag
  ctx.fillStyle = '#38bdf8';
  ctx.shadowBlur = 0;
  ctx.font = 'bold 9px monospace';
  ctx.fillText('2.0x MULTIPLIER PAID', 0, 9);

  ctx.restore();

  ctx.restore();
}

/**
 * =========================================================================
 * DRAW HIGH-CLARITY REALISTIC RURAL ARENA (With dynamic crowd moods)
 * =========================================================================
 */
function drawRealisticArenaBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  frame: number,
  redMood: CrowdMood,
  blackMood: CrowdMood
) {
  // 1. SKY GRADIENT
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#1e293b');
  skyGrad.addColorStop(0.4, '#334155');
  skyGrad.addColorStop(1, '#475569');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, groundY);

  // 2. VILLAGE TREES & FODDER STACKS
  ctx.fillStyle = '#1e3a1e';
  for (let x = 0; x < width; x += 55) {
    const treeH = 35 + Math.sin(x * 0.08) * 12;
    ctx.beginPath();
    ctx.ellipse(x + 25, groundY - 65, 32, treeH, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Straw fodder stacks (چارے کے ڈھیر)
  ctx.fillStyle = '#a16207';
  ctx.beginPath();
  ctx.ellipse(width * 0.12, groundY - 50, 45, 25, 0, 0, Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(width * 0.88, groundY - 50, 50, 28, 0, 0, Math.PI);
  ctx.fill();

  // 3. FESTIVAL BUNTING FLAGS
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 25);
  ctx.quadraticCurveTo(width / 2, 45, width, 25);
  ctx.stroke();

  const flagColors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6'];
  for (let x = 15; x < width - 15; x += 22) {
    const flagY = 25 + Math.sin((x / width) * Math.PI) * 18;
    const color = flagColors[(Math.floor(x / 22)) % flagColors.length];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, flagY);
    ctx.lineTo(x + 10, flagY);
    ctx.lineTo(x + 5, flagY + 14 + Math.sin(frame * 0.1 + x) * 3);
    ctx.closePath();
    ctx.fill();
  }

  // 4. ANIMATED SPECTATOR CROWDS (With Cheering vs Disheartened animations)
  // Left Side Crowd: RED BULL SUPPORTERS
  const leftCrowdCount = Math.floor(width * 0.42 / 20);
  for (let i = 0; i < leftCrowdCount; i++) {
    const px = 15 + i * 20 + (i % 2 === 0 ? 3 : -3);
    drawSpectator(ctx, px, groundY - 45, 'red', i, frame, redMood);
  }

  // Right Side Crowd: BLACK BULL SUPPORTERS
  const rightCrowdCount = Math.floor(width * 0.42 / 20);
  for (let i = 0; i < rightCrowdCount; i++) {
    const px = width - 20 - i * 20 - (i % 2 === 0 ? 3 : -3);
    drawSpectator(ctx, px, groundY - 45, 'black', i, frame, blackMood);
  }

  // Center Neutral Spectators
  for (let i = -2; i <= 2; i++) {
    const px = width / 2 + i * 24;
    drawSpectator(ctx, px, groundY - 46, 'neutral', i, frame, 'anticipating');
  }

  // 5. TIMBER FENCE
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(0, groundY - 42, width, 5);
  ctx.fillRect(0, groundY - 26, width, 6);
  ctx.fillStyle = '#784e2d';
  ctx.fillRect(0, groundY - 41, width, 2);
  ctx.fillRect(0, groundY - 25, width, 2);

  for (let x = 15; x < width; x += 45) {
    ctx.fillStyle = '#452a16';
    ctx.fillRect(x - 4, groundY - 50, 8, 48);
    ctx.fillStyle = '#6b4223';
    ctx.fillRect(x - 2, groundY - 50, 4, 48);
    ctx.beginPath();
    ctx.moveTo(x - 5, groundY - 50);
    ctx.lineTo(x, groundY - 56);
    ctx.lineTo(x + 5, groundY - 50);
    ctx.closePath();
    ctx.fill();
  }

  // 6. PACKED EARTHEN / SAND GROUND WITH FODDER
  const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
  groundGrad.addColorStop(0, '#593922');
  groundGrad.addColorStop(0.3, '#452b19');
  groundGrad.addColorStop(1, '#24160d');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, groundY, width, height - groundY);

  // White Chalk Circle
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.ellipse(width / 2, groundY + 28, width * 0.44, (height - groundY) * 0.62, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Scattered Straw & Green Fodder Leaves
  ctx.save();
  ctx.strokeStyle = '#d4b150';
  ctx.lineWidth = 2;
  for (let i = 0; i < 35; i++) {
    const sx = (i * 37) % width;
    const sy = groundY + 6 + ((i * 19) % (height - groundY - 14));
    const angle = ((i * 43) % 180) * (Math.PI / 180);
    const len = 10 + (i % 8);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(angle) * len, sy + Math.sin(angle) * len);
    ctx.stroke();
  }

  ctx.strokeStyle = '#65a30d';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 20; i++) {
    const sx = (i * 59 + 20) % width;
    const sy = groundY + 10 + ((i * 23) % (height - groundY - 18));
    ctx.beginPath();
    ctx.ellipse(sx, sy, 5, 2, i * 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw animated spectator in crowd with CHEERING vs DISHEARTENED behaviors
 */
function drawSpectator(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  team: 'red' | 'black' | 'neutral',
  idx: number,
  frame: number,
  mood: CrowdMood
) {
  ctx.save();

  const isCheering = mood === 'cheering';
  const isDisheartened = mood === 'disheartened';

  let jumpY = 0;
  let headDroop = 0;

  if (isCheering) {
    // Energetic jumping when bull is winning!
    jumpY = Math.abs(Math.sin(frame * 0.28 + idx)) * -8;
  } else if (isDisheartened) {
    // Slumped down, head hanging in disappointment
    jumpY = 4;
    headDroop = 0.22;
  } else {
    // Gentle rhythmic sway
    jumpY = Math.sin(frame * 0.1 + idx) * 2;
  }

  ctx.translate(x, y + jumpY);

  let turbanColor = '#ef4444';
  let clothesColor = '#b91c1c';
  if (team === 'black') {
    turbanColor = '#1e293b';
    clothesColor = '#0f172a';
  } else if (team === 'neutral') {
    turbanColor = '#f59e0b';
    clothesColor = '#d97706';
  }

  // Body / Kurta
  ctx.fillStyle = clothesColor;
  ctx.beginPath();
  ctx.moveTo(-7, 18);
  ctx.lineTo(7, 18);
  ctx.lineTo(5, 4);
  ctx.lineTo(-5, 4);
  ctx.closePath();
  ctx.fill();

  // Head & Turban
  ctx.save();
  ctx.translate(0, -2);
  ctx.rotate(headDroop);

  ctx.fillStyle = '#d49b6a';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  // Turban
  ctx.fillStyle = turbanColor;
  ctx.beginPath();
  ctx.ellipse(0, -3, 6.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(idx % 2 === 0 ? 3 : -5, -2, 2.5, 7);

  // Teardrop falling when disheartened
  if (isDisheartened && (idx + frame) % 20 < 10) {
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath();
    ctx.arc(2, 4 + ((frame % 15) * 0.4), 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Arm positions based on mood:
  ctx.strokeStyle = clothesColor;
  ctx.lineWidth = 2.5;

  if (isCheering) {
    // Both arms raised high waving team flags
    ctx.beginPath();
    ctx.moveTo(-5, 8);
    ctx.lineTo(-11, -7);
    ctx.moveTo(5, 8);
    ctx.lineTo(11, -7);
    ctx.stroke();

    // Waving team flag overhead
    if (team !== 'neutral') {
      ctx.fillStyle = team === 'red' ? '#ef4444' : '#a855f7';
      ctx.beginPath();
      ctx.moveTo(11, -7);
      ctx.lineTo(24, -13 + Math.sin(frame * 0.35 + idx) * 3);
      ctx.lineTo(11, -17);
      ctx.closePath();
      ctx.fill();
    }
  } else if (isDisheartened) {
    // Arms drooping limply at sides
    ctx.beginPath();
    ctx.moveTo(-5, 8);
    ctx.lineTo(-5, 20);
    ctx.moveTo(5, 8);
    ctx.lineTo(5, 20);
    ctx.stroke();
  } else {
    // Normal cheering wave on cycle
    if ((idx + Math.floor(frame / 10)) % 3 === 0) {
      ctx.beginPath();
      ctx.moveTo(-5, 8);
      ctx.lineTo(-9, -2);
      ctx.moveTo(5, 8);
      ctx.lineTo(9, -2);
      ctx.stroke();

      if (team !== 'neutral' && idx % 3 === 0) {
        ctx.fillStyle = team === 'red' ? '#ef4444' : '#6b21a8';
        ctx.beginPath();
        ctx.moveTo(9, -2);
        ctx.lineTo(19, -6);
        ctx.lineTo(9, -10);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

/**
 * =========================================================================
 * REALISTIC BOVINE RENDERER WITH 4-LEGGED GAIT & HOOF SMOKE
 * =========================================================================
 */
function drawRealisticBovine(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: BullSide,
  state: 'idle' | 'charging' | 'clashing' | 'winner' | 'loser',
  frame: number,
  scale = 1
) {
  const isRed = side === 'red';
  const dir = isRed ? 1 : -1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);

  // 4-Legged equine/bovine stride phases
  let legCycle = 0;
  let bobY = 0;
  let headTilt = 0;

  if (state === 'charging') {
    legCycle = Math.sin(frame * 0.42);
    bobY = Math.abs(Math.sin(frame * 0.42)) * -14;
    headTilt = 0.28;
  } else if (state === 'clashing') {
    legCycle = Math.sin(frame * 0.65) * 0.45;
    bobY = Math.sin(frame * 0.3) * 3;
    headTilt = 0.38;
  } else if (state === 'winner') {
    // Steady, proud winner posture — NO SHAKING!
    bobY = -12 + Math.sin(frame * 0.08) * 3;
    headTilt = -0.25;
  } else if (state === 'loser') {
    // Low, defeated posture
    bobY = 12;
    headTilt = 0.45;
  } else {
    // Steady, majestic idle posture — calm breathing, zero twitching or wobbling!
    bobY = Math.sin(frame * 0.04) * 0.8;
    legCycle = 0;
    headTilt = Math.sin(frame * 0.03) * 0.03;
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(20, 10, 5, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 52, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bobY);

  // Authentic organic cattle coat colors
  const redPrimary = '#701919';
  const redHighlight = '#8f2424';
  const redDark = '#3d0d0d';

  const blackPrimary = '#171b21';
  const blackHighlight = '#2a323d';
  const blackDark = '#090b0e';

  const bodyPrimary = isRed ? redPrimary : blackPrimary;
  const bodyHighlight = isRed ? redHighlight : blackHighlight;
  const bodyDark = isRed ? redDark : blackDark;

  // 1. REAR FAR LEG & FRONT FAR LEG (Shadowed)
  drawRealisticLeg(ctx, -32, 2, -legCycle, bodyDark, '#141414');
  drawRealisticLeg(ctx, 24, 4, legCycle * 0.8, bodyDark, '#141414');

  // 2. MUSCULAR BOVINE TORSO & HUMP
  const bodyGrad = ctx.createLinearGradient(-50, -45, 45, 20);
  bodyGrad.addColorStop(0, bodyHighlight);
  bodyGrad.addColorStop(0.5, bodyPrimary);
  bodyGrad.addColorStop(1, bodyDark);
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = isRed ? '#4a1212' : '#10141a';
  ctx.lineWidth = 2.5;

  ctx.beginPath();
  if (isRed) {
    // Sindhi Bull with prominent hump
    ctx.moveTo(-45, -12);
    ctx.bezierCurveTo(-46, -42, -18, -48, 2, -36);
    ctx.bezierCurveTo(22, -26, 44, -14, 46, 6);
    ctx.bezierCurveTo(46, 24, 20, 24, -10, 21);
    ctx.bezierCurveTo(-36, 19, -48, 12, -45, -12);
  } else {
    // Water Buffalo with heavy broad frame
    ctx.moveTo(-46, -10);
    ctx.bezierCurveTo(-46, -34, -15, -36, 8, -32);
    ctx.bezierCurveTo(26, -24, 46, -14, 48, 7);
    ctx.bezierCurveTo(48, 25, 22, 26, -10, 23);
    ctx.bezierCurveTo(-36, 20, -48, 14, -46, -10);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Muscle ribcage contours
  ctx.strokeStyle = bodyHighlight;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(20, -4, 16, Math.PI * 0.9, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-22, 2, 14, Math.PI * 0.1, Math.PI * 0.7);
  ctx.stroke();

  // 3. REAR NEAR LEG & FRONT NEAR LEG (Near side)
  drawRealisticLeg(ctx, -18, 6, legCycle, bodyPrimary, bodyDark);
  drawRealisticLeg(ctx, 36, 7, -legCycle, bodyPrimary, bodyDark);

  // 4. TAIL WITH HAIR TUFT
  ctx.save();
  ctx.strokeStyle = bodyDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-44, -7);
  const tailSway = Math.sin(frame * 0.2) * 14;
  ctx.quadraticCurveTo(-62, -10 + tailSway, -58, 18);
  ctx.stroke();
  ctx.fillStyle = isRed ? '#260a0a' : '#05070a';
  ctx.beginPath();
  ctx.ellipse(-58, 18, 5, 8, tailSway * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5. HEAD, DEWLAP & HORNS
  ctx.save();
  ctx.translate(38, -14);
  ctx.rotate(headTilt);

  // Dewlap (گل)
  if (isRed) {
    ctx.fillStyle = redDark;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(15, 28, 28, 12);
    ctx.quadraticCurveTo(12, 16, 0, 10);
    ctx.closePath();
    ctx.fill();
  }

  // Head
  const headGrad = ctx.createLinearGradient(0, -22, 34, 14);
  headGrad.addColorStop(0, bodyHighlight);
  headGrad.addColorStop(0.6, bodyPrimary);
  headGrad.addColorStop(1, bodyDark);
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = isRed ? '#3d0d0d' : '#090b0e';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(-8, -16);
  ctx.lineTo(24, -13);
  ctx.lineTo(36, 1);
  ctx.lineTo(24, 15);
  ctx.lineTo(-4, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ear
  ctx.fillStyle = bodyPrimary;
  ctx.beginPath();
  ctx.ellipse(-4, -8, 6, 3, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Muzzle & Nostrils
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.ellipse(32, 2, 5, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#030712';
  ctx.beginPath();
  ctx.arc(33, 3, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Realistic Bovine Eye (Dark almond shaped with dark brown iris, horizontal pupil, and wet gleam)
  ctx.save();
  ctx.translate(14, -7);
  // Upper eyelid brow ridge
  ctx.strokeStyle = bodyDark;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -1, 4.5, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  // Eyeball with dark sclera
  ctx.fillStyle = isRed ? '#451a03' : '#171717';
  ctx.beginPath();
  ctx.ellipse(0, 0, 3.8, 2.4, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal deep dark bovine pupil
  ctx.fillStyle = '#050505';
  ctx.beginPath();
  ctx.ellipse(0, 0, 2.2, 1.1, 0.05, 0, Math.PI * 2);
  ctx.fill();

  // Realistic wet pinpoint specular highlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-1, -0.8, 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Authentic Horns
  if (isRed) {
    const hornGrad = ctx.createLinearGradient(8, -14, 42, -36);
    hornGrad.addColorStop(0, '#fef9c3');
    hornGrad.addColorStop(0.6, '#e2e8f0');
    hornGrad.addColorStop(1, '#1e293b');

    ctx.fillStyle = hornGrad;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;

    ctx.beginPath();
    ctx.moveTo(8, -13);
    ctx.quadraticCurveTo(22, -36, 44, -32);
    ctx.quadraticCurveTo(25, -20, 16, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.quadraticCurveTo(12, -40, 32, -38);
    ctx.quadraticCurveTo(16, -22, 6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    const buffaloHornGrad = ctx.createLinearGradient(0, -15, 30, -35);
    buffaloHornGrad.addColorStop(0, '#1c1917');
    buffaloHornGrad.addColorStop(0.7, '#44403c');
    buffaloHornGrad.addColorStop(1, '#0c0a09');

    ctx.fillStyle = buffaloHornGrad;
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(10, -12);
    ctx.quadraticCurveTo(32, -26, 26, -42);
    ctx.quadraticCurveTo(10, -32, 16, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(2, -14);
    ctx.quadraticCurveTo(22, -28, 16, -45);
    ctx.quadraticCurveTo(2, -34, 8, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Realistic Bovine Leg
 */
function drawRealisticLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  swing: number,
  color: string,
  shadeColor: string
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(swing * 0.38);

  ctx.fillStyle = color;
  ctx.strokeStyle = shadeColor;
  ctx.lineWidth = 1.8;

  // Upper thigh -> Hock joint -> Hoof
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(6, 0);
  ctx.lineTo(4, 14);
  ctx.lineTo(3, 24);
  ctx.lineTo(-4, 24);
  ctx.lineTo(-5, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark Solid Hoof
  ctx.fillStyle = '#090d16';
  ctx.fillRect(-5, 23, 10, 5);

  ctx.restore();
}
