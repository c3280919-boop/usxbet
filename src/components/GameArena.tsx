import React, { useState } from 'react';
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
import { LiveBullFightArena } from './LiveBullFightArena';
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
  onToggleAccountMode?: (mode: 'live' | 'demo') => void;
  onResetDemoBalance?: () => void;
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
  onToggleAccountMode,
  onResetDemoBalance,
}) => {
  const [selectedChip, setSelectedChip] = useState<number>(10);
  const [customBetInput, setCustomBetInput] = useState<string>('');
  const [activeSideBet, setActiveSideBet] = useState<BullSide | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const isDemo = user.accountMode === 'demo';
  const totalUserBalance = isDemo ? user.demoBalance : user.balance + user.bonusBalance;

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
    <div className="relative w-full max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-2 sm:py-4 space-y-3">
      {/* Background with Dollar Embossed Bull Duel */}
      <BullDuelBackdrop />



      {/* In-Game Toast Notification */}
      {notification && (
        <div
          className={`relative z-20 px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between shadow-xl animate-fade-in ${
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
            className="text-xs text-slate-400 hover:text-white underline ml-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* REAL-TIME FIGHTING BULL BATTLE ARENA (60FPS Authentic Bull & Buffalo)     */}
      {/* ========================================================================= */}
      <div className="relative z-10">
        <LiveBullFightArena
          currentRound={currentRound}
          onBetSide={handleBetClick}
          redUserBet={redBet ? redBet.amount : 0}
          blackUserBet={blackBet ? blackBet.amount : 0}
          showInlineBetButtons={false}
        />
      </div>

      {/* ========================================================================= */}
      {/* UNIFIED SINGLE-SCREEN BETTING CONSOLE (No scrolling down needed!)          */}
      {/* User: "بیٹنگ کا جو بھی ہے نا وہ نیچے نہ ہو جو نیچے اپشن ہے ان کو سکرول ڈاؤن  */}
      {/* کرنا پڑتا ہے وہ نہ ہو"                                                     */}
      {/* ========================================================================= */}
      <div className="relative z-10 rounded-2xl sm:rounded-3xl bg-slate-900/95 border border-slate-800 p-3 sm:p-4 shadow-2xl backdrop-blur-md space-y-3">
        
        {/* ROW 1: QUICK CHIP SELECTOR & MULTIPLIER BUTTONS */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
              <DollarSign className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline uppercase tracking-wider text-[11px]">Select Chip:</span>
            </div>

            {onToggleAccountMode && (
              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => onToggleAccountMode('live')}
                  className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                    !isDemo ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Live
                </button>
                <button
                  type="button"
                  onClick={() => onToggleAccountMode('demo')}
                  className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                    isDemo ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Demo ($100k)
                </button>
              </div>
            )}

            <span className="text-[11px] font-mono text-slate-400 hidden md:inline">
              Balance: <strong className={isDemo ? 'text-amber-400' : 'text-emerald-400'}>${totalUserBalance.toFixed(2)}</strong>
            </span>
          </div>

          {/* Quick Chip Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {CHIP_VALUES.map((chip) => {
              const isSelected = selectedChip === chip && !customBetInput;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleChipSelect(chip)}
                  className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full font-mono font-black text-xs sm:text-sm border transition-all transform active:scale-90 flex items-center justify-center shadow-md ${
                    isSelected
                      ? 'bg-amber-400 text-black border-amber-300 shadow-amber-500/50 scale-105'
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
              <span className="absolute left-2 text-[11px] text-slate-400 font-mono">$</span>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Amt"
                value={customBetInput}
                onChange={(e) => {
                  setCustomBetInput(e.target.value);
                  setSelectedChip(0);
                }}
                className="w-16 sm:w-20 pl-4 pr-1 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            {/* 2X and MAX */}
            <button
              type="button"
              onClick={() => {
                sounds.playChip();
                const doubled = Math.min(totalUserBalance, activeBetAmount * 2);
                if (doubled > 0) setCustomBetInput(String(Math.floor(doubled)));
              }}
              className="px-2 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold font-mono transition-all"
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
              className="px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-amber-400 text-xs font-bold font-mono transition-all"
            >
              MAX
            </button>
          </div>
        </div>

        {/* ROW 2: DUAL PROMINENT INSTANT BET BUTTONS (SIDE-BY-SIDE) */}
        <div className="grid grid-cols-2 gap-2 sm:gap-4">
          
          {/* BET ON RED BULL (سرخ سندھی بیل) */}
          <button
            type="button"
            onClick={() => handleBetClick('red')}
            disabled={currentRound.status !== 'BETTING'}
            className="group relative overflow-hidden rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-gradient-to-br from-red-600 via-red-700 to-red-950 border-2 border-red-500/80 shadow-xl hover:border-red-400 transition-all transform active:scale-98 text-left disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Bet on Red Bull"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-xs sm:text-base font-black text-white font-['Outfit'] tracking-tight whitespace-nowrap">
                BET RED BULL
              </span>
              <span className="px-1.5 sm:px-2 py-0.5 rounded bg-black/50 text-amber-300 font-mono font-black text-[10px] sm:text-xs border border-amber-400/40 shrink-0">
                2.0x
              </span>
            </div>

            <div className="text-[10px] sm:text-xs text-red-200/90 font-medium truncate mb-2">
              Sindhi Bull • Pure Red Sindhi
            </div>

            {/* Stake and Payout line */}
            <div className="flex items-center justify-between pt-1.5 border-t border-red-500/30 text-[10px] sm:text-xs">
              <span className="text-red-200">
                Stake: <strong className="text-white font-mono">${activeBetAmount.toFixed(0)}</strong>
              </span>
              <span className="font-extrabold text-amber-300 font-mono">
                Win: ${(activeBetAmount * 2).toFixed(0)}
              </span>
            </div>

            {/* Active Bet Badge if placed */}
            {redBet && (
              <div className="mt-1.5 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/70 text-emerald-300 font-mono font-bold text-[9px] sm:text-[10px] flex items-center justify-between">
                <span>Active Bet:</span>
                <span>${redBet.amount.toFixed(0)} (Return: ${(redBet.amount * 2).toFixed(0)})</span>
              </div>
            )}
          </button>

          {/* BET ON BLACK BUFFALO (کالا بھینسا) */}
          <button
            type="button"
            onClick={() => handleBetClick('black')}
            disabled={currentRound.status !== 'BETTING'}
            className="group relative overflow-hidden rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-gradient-to-br from-purple-950 via-slate-900 to-black border-2 border-purple-500/80 shadow-xl hover:border-purple-400 transition-all transform active:scale-98 text-left disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Bet on Black Buffalo"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-xs sm:text-base font-black text-white font-['Outfit'] tracking-tight whitespace-nowrap">
                BET BLACK BULL
              </span>
              <span className="px-1.5 sm:px-2 py-0.5 rounded bg-black/50 text-amber-300 font-mono font-black text-[10px] sm:text-xs border border-amber-400/40 shrink-0">
                2.0x
              </span>
            </div>

            <div className="text-[10px] sm:text-xs text-purple-200/90 font-medium truncate mb-2">
              Nili Buffalo • Heavy Black Bull
            </div>

            {/* Stake and Payout line */}
            <div className="flex items-center justify-between pt-1.5 border-t border-purple-500/30 text-[10px] sm:text-xs">
              <span className="text-purple-200">
                Stake: <strong className="text-white font-mono">${activeBetAmount.toFixed(0)}</strong>
              </span>
              <span className="font-extrabold text-amber-300 font-mono">
                Win: ${(activeBetAmount * 2).toFixed(0)}
              </span>
            </div>

            {/* Active Bet Badge if placed */}
            {blackBet && (
              <div className="mt-1.5 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/70 text-emerald-300 font-mono font-bold text-[9px] sm:text-[10px] flex items-center justify-between">
                <span>Active Bet:</span>
                <span>${blackBet.amount.toFixed(0)} (Return: ${(blackBet.amount * 2).toFixed(0)})</span>
              </div>
            )}
          </button>

        </div>
      </div>
    </div>
  );
};
