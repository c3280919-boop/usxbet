import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Flame,
  Zap,
  DollarSign,
  TrendingUp,
  Clock,
  Sparkles,
  Trophy,
  History,
  AlertCircle,
  PlusCircle,
  RotateCcw,
} from 'lucide-react';
import { BullGraphic, BullDuelBackdrop } from './BullArtwork';
import { GameRound, BullSide, UserBet, UserProfile } from '../types';
import { sounds } from '../utils/audio';
import { validateBet, calculatePayout, determineBullWinner } from '../game/bettingRules';

interface GameArenaProps {
  user: UserProfile;
  currentRound: GameRound;
  roundHistory: Array<{ id: string; winner: BullSide; roundNumber: number }>;
  userBets: UserBet[];
  onPlaceBet: (side: BullSide, amount: number) => { success: boolean; error?: string };
  onOpenDeposit: () => void;
  onInsufficientBalance: (betAmount: number) => void;
}

const CHIP_VALUES = [1, 5, 10, 25, 50, 100];

export const GameArena: React.FC<GameArenaProps> = ({
  user,
  currentRound,
  roundHistory,
  userBets,
  onPlaceBet,
  onOpenDeposit,
  onInsufficientBalance,
}) => {
  const [selectedChip, setSelectedChip] = useState<number>(10);
  const [customBetInput, setCustomBetInput] = useState<string>('');
  const [activeSideBet, setActiveSideBet] = useState<BullSide | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const totalUserBalance = user.balance + user.bonusBalance;

  // Active user bets in the current round
  const currentRoundBets = userBets.filter(b => b.roundId === currentRound.id);
  const redBet = currentRoundBets.find(b => b.side === 'red');
  const blackBet = currentRoundBets.find(b => b.side === 'black');

  const activeBetAmount = customBetInput ? parseFloat(customBetInput) || 0 : selectedChip;

  const handleChipSelect = (value: number) => {
    sounds.playChip();
    setSelectedChip(value);
    setCustomBetInput('');
  };

  const handleBetClick = (side: BullSide) => {
    if (currentRound.status !== 'BETTING') {
      setNotification({ message: 'Betting is closed for this clash round!', type: 'info' });
      return;
    }

    const betAmount = activeBetAmount;
    if (betAmount <= 0) {
      setNotification({ message: 'Please select a valid bet amount.', type: 'error' });
      return;
    }

    // Check balance
    const validation = validateBet(totalUserBalance, betAmount);
    if (!validation.valid) {
      sounds.playChip();
      // As requested: "جب بھی کوئی کلک کرے گا تو اوپر ان کو شو ہوگا ان سے ویک اینڈ بیلنس یعنی بیلنس نہیں ہے ڈپازٹ کریں"
      onInsufficientBalance(betAmount);
      return;
    }

    const result = onPlaceBet(side, betAmount);
    if (result.success) {
      sounds.playChip();
      setActiveSideBet(side);
      setNotification({
        message: `Bet of $${betAmount.toFixed(2)} placed on ${side.toUpperCase()} BULL! Payout 2.0x`,
        type: 'success',
      });
      setTimeout(() => setNotification(null), 3000);
    } else {
      setNotification({ message: result.error || 'Failed to place bet.', type: 'error' });
    }
  };

  return (
    <div className="relative w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Background with Dollar Embossed Bull Duel */}
      <BullDuelBackdrop />

      {/* Round Status HUD Bar */}
      <div className="relative z-10 rounded-2xl bg-slate-900/90 border border-slate-800 p-4 shadow-xl backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 font-mono font-black text-sm">
              #{currentRound.roundNumber}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Live Clash Arena
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <h2 className="text-base sm:text-lg font-black text-white font-['Outfit']">
                {currentRound.status === 'BETTING' && 'Betting Open — Choose Red or Black Bull'}
                {currentRound.status === 'CLASHING' && '🔥 HORN CLASH IN PROGRESS!'}
                {currentRound.status === 'PAYOUT' && `🏆 ${currentRound.winner?.toUpperCase()} BULL WINS!`}
              </h2>
            </div>
          </div>

          {/* Phase Countdown Timer Badge */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800">
              <Clock className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
              <div className="text-xs font-bold text-slate-300">
                Phase: <span className="text-white font-mono">{currentRound.status}</span>
              </div>
            </div>

            <div
              className={`px-4 py-1.5 rounded-xl text-sm font-black font-mono tracking-wider flex items-center gap-1.5 shadow-lg ${
                currentRound.status === 'BETTING'
                  ? 'bg-amber-500 text-black shadow-amber-500/20'
                  : currentRound.status === 'CLASHING'
                  ? 'bg-red-600 text-white animate-pulse shadow-red-600/40'
                  : 'bg-emerald-600 text-white shadow-emerald-600/30'
              }`}
            >
              <span>{currentRound.timeRemaining}s</span>
            </div>
          </div>
        </div>

        {/* Previous Rounds Roadmap (Red vs Black Streak history) */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 overflow-x-auto text-xs">
          <div className="flex items-center gap-2 shrink-0 text-slate-400 font-medium">
            <History className="w-3.5 h-3.5" />
            <span>Roadmap (Last 10):</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {roundHistory.slice(-10).map((r, i) => (
              <div
                key={r.id || i}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-md ${
                  r.winner === 'red'
                    ? 'bg-red-600 border border-red-400 drop-shadow-[0_0_6px_rgba(239,68,68,0.6)]'
                    : 'bg-slate-950 border border-purple-500 drop-shadow-[0_0_6px_rgba(168,85,247,0.6)]'
                }`}
                title={`Round #${r.roundNumber} won by ${r.winner?.toUpperCase()} BULL`}
              >
                {r.winner === 'red' ? 'R' : 'B'}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* In-Game Toast Notification */}
      {notification && (
        <div
          className={`relative z-20 px-4 py-3 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-between shadow-xl animate-fade-in ${
            notification.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-200'
              : notification.type === 'error'
              ? 'bg-red-950/90 border-red-500/60 text-red-200'
              : 'bg-amber-950/90 border-amber-500/60 text-amber-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-xs text-slate-400 hover:text-white underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* BULL CLASH ARENA MAIN STAGE                                               */}
      {/* ========================================================================= */}
      <div className="relative z-10 rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0a0f1c]/95 to-slate-950 border-2 border-slate-800 p-4 sm:p-8 shadow-2xl overflow-hidden min-h-[420px] flex flex-col justify-between">
        
        {/* Arena Center Clash Line & Lightning Effects */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-red-600/30 via-amber-400/50 to-purple-600/30 pointer-events-none" />

        {/* Top Arena Stats Header */}
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold z-10">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
            <span className="text-red-400 font-extrabold uppercase tracking-wide">
              RED BULL MULTIPLIER: 2.0x
            </span>
          </div>
          <div className="text-center">
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-black">
              $$$ EMBOSSED POWER $$$
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-purple-300 font-extrabold uppercase tracking-wide">
              BLACK BULL MULTIPLIER: 2.0x
            </span>
            <span className="w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_8px_#a855f7]" />
          </div>
        </div>

        {/* The Duel Confrontation: Red Bull vs Black Bull */}
        <div className="relative py-6 sm:py-10 flex items-center justify-between">
          
          {/* Red Bull Corner */}
          <div className="flex flex-col items-center flex-1 transition-all duration-500">
            <BullGraphic
              side="red"
              size="lg"
              state={
                currentRound.status === 'CLASHING'
                  ? 'clashing'
                  : currentRound.status === 'PAYOUT'
                  ? currentRound.winner === 'red'
                    ? 'winner'
                    : 'loser'
                  : 'idle'
              }
              className="drop-shadow-[0_0_35px_rgba(239,68,68,0.4)]"
            />
            <div className="mt-3 text-center">
              <span className="text-sm sm:text-base font-black text-red-400 tracking-wider font-['Outfit'] block">
                CRIMSON RED BULL
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Total Bets: ${(currentRound.redTotalBets + (redBet ? redBet.amount : 0)).toFixed(0)}
              </span>
            </div>
          </div>

          {/* Center Clash Power Collision FX */}
          <div className="flex flex-col items-center justify-center shrink-0 px-2 sm:px-6 z-20">
            {currentRound.status === 'CLASHING' ? (
              <div className="flex flex-col items-center animate-bounce">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-r from-red-600 via-amber-400 to-purple-600 flex items-center justify-center shadow-[0_0_50px_#eab308] border-2 border-white animate-spin">
                  <Flame className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                </div>
                <span className="text-sm font-black text-amber-400 font-mono mt-2 tracking-widest animate-pulse">
                  HORNS LOCKED!
                </span>
              </div>
            ) : currentRound.status === 'PAYOUT' ? (
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-amber-500/30 border-2 border-amber-400 flex items-center justify-center text-amber-400 mb-1 shadow-[0_0_30px_rgba(245,158,11,0.6)]">
                  <Trophy className="w-8 h-8 animate-bounce" />
                </div>
                <span className="text-xs font-black uppercase tracking-widest text-amber-400 font-mono">
                  {currentRound.winner?.toUpperCase()} TAKES ALL!
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center text-amber-400 font-black text-base shadow-xl">
                  VS
                </div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                  Place Bet Below
                </span>
              </div>
            )}
          </div>

          {/* Black Bull Corner */}
          <div className="flex flex-col items-center flex-1 transition-all duration-500">
            <BullGraphic
              side="black"
              size="lg"
              state={
                currentRound.status === 'CLASHING'
                  ? 'clashing'
                  : currentRound.status === 'PAYOUT'
                  ? currentRound.winner === 'black'
                    ? 'winner'
                    : 'loser'
                  : 'idle'
              }
              className="drop-shadow-[0_0_35px_rgba(168,85,247,0.4)]"
            />
            <div className="mt-3 text-center">
              <span className="text-sm sm:text-base font-black text-purple-300 tracking-wider font-['Outfit'] block">
                OBSIDIAN BLACK BULL
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Total Bets: ${(currentRound.blackTotalBets + (blackBet ? blackBet.amount : 0)).toFixed(0)}
              </span>
            </div>
          </div>

        </div>

        {/* Bottom Arena Banner */}
        <div className="bg-slate-950/80 rounded-2xl p-3 border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Your Active Bets:</span>
            {redBet ? (
              <span className="px-2 py-0.5 rounded bg-red-900/60 border border-red-700 text-red-300 font-mono font-bold">
                Red: ${redBet.amount.toFixed(2)} (To Win: ${(redBet.amount * 2).toFixed(2)})
              </span>
            ) : null}
            {blackBet ? (
              <span className="px-2 py-0.5 rounded bg-purple-900/60 border border-purple-700 text-purple-300 font-mono font-bold">
                Black: ${blackBet.amount.toFixed(2)} (To Win: ${(blackBet.amount * 2).toFixed(2)})
              </span>
            ) : null}
            {!redBet && !blackBet && (
              <span className="text-slate-500 italic">No bet placed in this round yet.</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Deposit $10 get $10 bonus (Instant Withdraw)</span>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* BETTING INTERACTIVE CONTROLS                                               */}
      {/* ========================================================================= */}
      <div className="relative z-10 rounded-3xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-xl backdrop-blur-md space-y-6">
        
        {/* Chip Amount Selection Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Select Bet Amount:
            </span>
          </div>

          {/* Chip Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {CHIP_VALUES.map((chip) => {
              const isSelected = selectedChip === chip && !customBetInput;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleChipSelect(chip)}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full font-mono font-black text-xs sm:text-sm border-2 transition-all transform active:scale-90 flex items-center justify-center shadow-lg ${
                    isSelected
                      ? 'bg-amber-400 text-black border-amber-300 shadow-amber-500/50 scale-110'
                      : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400 hover:text-white'
                  }`}
                  aria-label={`Bet $${chip}`}
                >
                  ${chip}
                </button>
              );
            })}

            {/* Custom Input */}
            <div className="relative flex items-center">
              <span className="absolute left-2.5 text-xs text-slate-400 font-mono">$</span>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Custom"
                value={customBetInput}
                onChange={(e) => {
                  setCustomBetInput(e.target.value);
                  setSelectedChip(0);
                }}
                className="w-24 pl-6 pr-2 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            {/* Double / Max Buttons */}
            <button
              type="button"
              onClick={() => {
                sounds.playChip();
                const doubled = Math.min(totalUserBalance, activeBetAmount * 2);
                if (doubled > 0) setCustomBetInput(String(Math.floor(doubled)));
              }}
              className="px-2.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold font-mono transition-all"
            >
              2X
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playChip();
                if (totalUserBalance > 0) {
                  setCustomBetInput(String(Math.floor(totalUserBalance)));
                } else {
                  onInsufficientBalance(10);
                }
              }}
              className="px-2.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-amber-400 text-xs font-bold font-mono transition-all"
            >
              MAX
            </button>
          </div>
        </div>

        {/* Big Dual Bet Buttons (Red Bull vs Black Bull) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          
          {/* BET ON RED BULL BUTTON */}
          <button
            type="button"
            onClick={() => handleBetClick('red')}
            disabled={currentRound.status !== 'BETTING'}
            className="group relative overflow-hidden rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-red-600 via-red-700 to-red-950 border-2 border-red-500/80 shadow-2xl hover:border-red-400 hover:shadow-red-600/40 transition-all transform active:scale-98 text-left disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Bet on Red Bull"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xl sm:text-2xl font-black text-white font-['Outfit'] tracking-wide">
                BET RED BULL
              </span>
              <span className="px-3 py-1 rounded-full bg-black/40 text-amber-300 font-mono font-black text-xs border border-amber-400/40">
                2.0x MULTIPLIER
              </span>
            </div>

            <p className="text-xs text-red-100/80 mb-4">
              Fiery Crimson charge with golden dollar horns. Double your stake on win!
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-red-500/40">
              <span className="text-xs font-bold text-red-200">
                Stake: <strong className="text-white font-mono">${activeBetAmount.toFixed(2)}</strong>
              </span>
              <span className="text-xs font-extrabold text-amber-300 font-mono">
                Returns: ${(activeBetAmount * 2).toFixed(2)}
              </span>
            </div>
          </button>

          {/* BET ON BLACK BULL BUTTON */}
          <button
            type="button"
            onClick={() => handleBetClick('black')}
            disabled={currentRound.status !== 'BETTING'}
            className="group relative overflow-hidden rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-purple-900 via-slate-900 to-black border-2 border-purple-500/80 shadow-2xl hover:border-purple-400 hover:shadow-purple-600/40 transition-all transform active:scale-98 text-left disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Bet on Black Bull"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xl sm:text-2xl font-black text-white font-['Outfit'] tracking-wide">
                BET BLACK BULL
              </span>
              <span className="px-3 py-1 rounded-full bg-black/40 text-amber-300 font-mono font-black text-xs border border-amber-400/40">
                2.0x MULTIPLIER
              </span>
            </div>

            <p className="text-xs text-purple-200/80 mb-4">
              Obsidian Shadow charge with gold dollar crest. Double your stake on win!
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-purple-500/40">
              <span className="text-xs font-bold text-purple-200">
                Stake: <strong className="text-white font-mono">${activeBetAmount.toFixed(2)}</strong>
              </span>
              <span className="text-xs font-extrabold text-amber-300 font-mono">
                Returns: ${(activeBetAmount * 2).toFixed(2)}
              </span>
            </div>
          </button>

        </div>

      </div>
    </div>
  );
};
