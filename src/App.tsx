/**
 * USX BET - Red vs Black Bull Betting Arena
 * Main Application Entry Component
 */

import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { MarketTickerTape } from './components/MarketTickerTape';
import { RealisticBullVideoBackground } from './components/RealisticBullVideoBackground';
import { Navbar } from './components/Navbar';
import { HeroLanding } from './components/HeroLanding';
import { GameArena } from './components/GameArena';
import { DepositModal } from './components/DepositModal';
import { WithdrawModal } from './components/WithdrawModal';
import { InsufficientBalanceModal } from './components/InsufficientBalanceModal';
import { SupportModal } from './components/SupportModal';
import { HistoryModal } from './components/HistoryModal';
import { ProfileSettingsModal } from './components/ProfileSettingsModal';
import { BalanceModal } from './components/BalanceModal';
import { Footer } from './components/Footer';
import {
  UserProfile,
  GameRound,
  BullSide,
  UserBet,
  TransactionRecord,
} from './types';
import { sounds } from './utils/audio';
import {
  calculateBonus,
  calculatePayout,
  determineBullWinner,
} from './game/bettingRules';

const INITIAL_USER: UserProfile = {
  email: 'player@usxbet.com',
  isLoggedIn: false,
  balance: 0,
  bonusBalance: 0,
  totalDeposited: 0,
  totalWithdrawn: 0,
  totalBetsCount: 0,
  totalBetsWon: 0,
};

const INITIAL_HISTORY: Array<{ id: string; winner: BullSide; roundNumber: number }> = [
  { id: '94811', winner: 'red', roundNumber: 94811 },
  { id: '94812', winner: 'black', roundNumber: 94812 },
  { id: '94813', winner: 'black', roundNumber: 94813 },
  { id: '94814', winner: 'red', roundNumber: 94814 },
  { id: '94815', winner: 'red', roundNumber: 94815 },
  { id: '94816', winner: 'black', roundNumber: 94816 },
  { id: '94817', winner: 'red', roundNumber: 94817 },
  { id: '94818', winner: 'black', roundNumber: 94818 },
  { id: '94819', winner: 'red', roundNumber: 94819 },
  { id: '94820', winner: 'black', roundNumber: 94820 },
];

export default function App() {
  // Check if ?autostart=1 or saved user session
  const [user, setUser] = useState<UserProfile>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return {
          ...INITIAL_USER,
          isLoggedIn: true,
          balance: 20,
          bonusBalance: 20,
        };
      }
      const saved = localStorage.getItem('usx_user_profile');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // ignore corrupted JSON
        }
      }
    }
    return INITIAL_USER;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Round State
  const [currentRound, setCurrentRound] = useState<GameRound>({
    id: '94821',
    roundNumber: 94821,
    status: 'BETTING',
    timeRemaining: 12,
    redMultiplier: 2.0,
    blackMultiplier: 2.0,
    redTotalBets: 1240,
    blackTotalBets: 1180,
  });

  const [roundHistory, setRoundHistory] = useState(INITIAL_HISTORY);
  const [userBets, setUserBets] = useState<UserBet[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  // Modals
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isBalanceOpen, setIsBalanceOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isInsufficientOpen, setIsInsufficientOpen] = useState(false);
  const [insufficientRequiredAmount, setInsufficientRequiredAmount] = useState(10);

  // Sync user state to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('usx_user_profile', JSON.stringify(user));
    }
  }, [user]);

  // Round Game Loop Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentRound((prev) => {
        if (prev.timeRemaining > 1) {
          return { ...prev, timeRemaining: prev.timeRemaining - 1 };
        }

        // Transition between phases
        if (prev.status === 'BETTING') {
          // Betting phase ended -> Clashing phase starts (6 seconds)
          sounds.playCharge();
          setTimeout(() => sounds.playClash(), 2500);

          const winner = determineBullWinner(Math.random());
          return {
            ...prev,
            status: 'CLASHING',
            timeRemaining: 6,
            winner,
          };
        }

        if (prev.status === 'CLASHING') {
          // Clash ended -> Payout celebration (4 seconds)
          const winningBull = prev.winner || 'red';

          // Resolve bets for this round
          setUserBets((bets) => {
            let totalWonAmount = 0;
            const updated = bets.map((bet) => {
              if (bet.roundId === prev.id && bet.status === 'PENDING') {
                if (bet.side === winningBull) {
                  const payout = calculatePayout(bet.amount, bet.side, winningBull, 2.0);
                  totalWonAmount += payout;
                  return {
                    ...bet,
                    status: 'WON' as const,
                    payoutAmount: payout,
                  };
                } else {
                  return {
                    ...bet,
                    status: 'LOST' as const,
                    payoutAmount: 0,
                  };
                }
              }
              return bet;
            });

            if (totalWonAmount > 0) {
              // User won! Trigger confetti and celebratory sound
              confetti({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#ef4444', '#eab308', '#a855f7'],
              });
              sounds.playWin();

              // Credit winnings to user balance
              setUser((u) => ({
                ...u,
                balance: u.balance + totalWonAmount,
                totalBetsWon: u.totalBetsWon + 1,
              }));

              // Log transaction
              setTransactions((txs) => [
                {
                  id: Date.now().toString(),
                  type: 'BET_PAYOUT',
                  amount: totalWonAmount,
                  currency: 'USD',
                  status: 'COMPLETED',
                  timestamp: Date.now(),
                  txHash: `payout_tx_${Math.random().toString(36).substring(2, 10)}`,
                },
                ...txs,
              ]);
            }

            return updated;
          });

          // Append to history
          setRoundHistory((hist) => [
            ...hist,
            { id: prev.id, winner: winningBull, roundNumber: prev.roundNumber },
          ]);

          return {
            ...prev,
            status: 'PAYOUT',
            timeRemaining: 4,
          };
        }

        // Payout ended -> Start next betting round
        const nextRoundNum = prev.roundNumber + 1;
        return {
          id: nextRoundNum.toString(),
          roundNumber: nextRoundNum,
          status: 'BETTING',
          timeRemaining: 12,
          winner: undefined,
          redMultiplier: 2.0,
          blackMultiplier: 2.0,
          redTotalBets: Math.floor(Math.random() * 800) + 600,
          blackTotalBets: Math.floor(Math.random() * 800) + 600,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Handlers
  const handleAuthSuccess = (email: string) => {
    setUser((prev) => ({
      ...prev,
      email,
      isLoggedIn: true,
      // If newly registered, starts at 0 balance to encourage deposit with 100% bonus
    }));
  };

  const handleLogout = () => {
    sounds.playChip();
    setUser((prev) => ({
      ...prev,
      isLoggedIn: false,
    }));
  };

  const handlePlaceBet = (side: BullSide, amount: number) => {
    const totalBalance = user.balance + user.bonusBalance;
    if (amount > totalBalance) {
      return { success: false, error: 'Insufficient balance to place bet.' };
    }

    // Deduct bet amount from user's balance
    setUser((u) => {
      let remainingToDeduct = amount;
      let newBonus = u.bonusBalance;
      let newReal = u.balance;

      if (newBonus >= remainingToDeduct) {
        newBonus -= remainingToDeduct;
      } else {
        remainingToDeduct -= newBonus;
        newBonus = 0;
        newReal = Math.max(0, newReal - remainingToDeduct);
      }

      return {
        ...u,
        balance: newReal,
        bonusBalance: newBonus,
        totalBetsCount: u.totalBetsCount + 1,
      };
    });

    const newBet: UserBet = {
      id: Date.now().toString(),
      roundId: currentRound.id,
      side,
      amount,
      potentialPayout: amount * 2.0,
      timestamp: Date.now(),
      status: 'PENDING',
    };

    setUserBets((prev) => [newBet, ...prev]);

    return { success: true };
  };

  const [activeAuthMode, setActiveAuthMode] = useState<'signup' | 'login' | null>(null);

  const handleDepositSubmitted = (
    depositAmount: number,
    bonusAmount: number,
    cryptoName: string,
    txHash: string
  ) => {
    // Crucial: DO NOT add balance to user profile yet!
    // As explicitly requested: Balance is only added after Telegram admin verifies transfer screenshot.
    // Status is recorded as NOT_APPROVED.
    const newTx: TransactionRecord = {
      id: Date.now().toString(),
      type: 'DEPOSIT',
      amount: depositAmount,
      bonusAmount,
      currency: cryptoName,
      status: 'NOT_APPROVED',
      timestamp: Date.now(),
      txHash: txHash || `tx_${Math.random().toString(36).substring(2, 12)}`,
    };

    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleWithdrawSuccess = (
    amount: number,
    address: string,
    currency: string
  ) => {
    setUser((u) => {
      let rem = amount;
      let newBonus = u.bonusBalance;
      let newReal = u.balance;

      if (newReal >= rem) {
        newReal -= rem;
      } else {
        rem -= newReal;
        newReal = 0;
        newBonus = Math.max(0, newBonus - rem);
      }

      return {
        ...u,
        balance: newReal,
        bonusBalance: newBonus,
        totalWithdrawn: u.totalWithdrawn + amount,
      };
    });

    const newTx: TransactionRecord = {
      id: Date.now().toString(),
      type: 'WITHDRAW',
      amount,
      currency,
      address,
      status: 'COMPLETED',
      timestamp: Date.now(),
      txHash: `withdraw_tx_${Math.random().toString(36).substring(2, 12)}`,
    };

    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleInsufficientBalanceTrigger = (betAmount: number) => {
    setInsufficientRequiredAmount(betAmount);
    setIsInsufficientOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#06080e] text-slate-100 font-sans selection:bg-amber-500 selection:text-black relative">
      {/* 1. Realistic Video-like Motion Canvas Background with Gold-trunk Bulls & Dollars */}
      <RealisticBullVideoBackground />

      {/* 2. Top Live Market Ticker Tape */}
      <MarketTickerTape />

      {/* 3. Navigation Header */}
      <Navbar
        user={user}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(sounds.toggle())}
        onOpenDeposit={() => setIsDepositOpen(true)}
        onOpenWithdraw={() => setIsWithdrawOpen(true)}
        onOpenSupport={() => setIsSupportOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenBalance={() => setIsBalanceOpen(true)}
        onOpenAuth={(mode) => {
          setActiveAuthMode(mode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
      />

      {/* 4. Main Body: Landing Dashboard vs Game Arena */}
      <main className="flex-1 relative z-10 flex flex-col">
        {!user.isLoggedIn ? (
          <HeroLanding
            onAuthSuccess={handleAuthSuccess}
            onOpenSupport={() => setIsSupportOpen(true)}
            activeAuthMode={activeAuthMode}
          />
        ) : (
          <div className="py-4 space-y-6">
            <GameArena
              user={user}
              currentRound={currentRound}
              roundHistory={roundHistory}
              userBets={userBets}
              onPlaceBet={handlePlaceBet}
              onOpenDeposit={() => setIsDepositOpen(true)}
              onInsufficientBalance={handleInsufficientBalanceTrigger}
            />
          </div>
        )}
      </main>

      {/* 5. Footer */}
      <Footer
        onOpenSupport={() => setIsSupportOpen(true)}
        onOpenDeposit={() => setIsDepositOpen(true)}
      />

      {/* ========================================================================= */}
      {/* MODALS                                                                    */}
      {/* ========================================================================= */}

      {/* Deposit Modal (100% Bonus, USDT TRC20 Recommended, 24h Timer, Telegram Verification) */}
      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
        onDepositSubmitted={handleDepositSubmitted}
      />

      {/* Withdraw Modal ($10 Minimum, Instant 24/7) */}
      <WithdrawModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
        currentBalance={user.balance + user.bonusBalance}
        onWithdrawSuccess={handleWithdrawSuccess}
      />

      {/* Balance Details & Withdrawal Requirement Modal */}
      <BalanceModal
        isOpen={isBalanceOpen}
        onClose={() => setIsBalanceOpen(false)}
        user={user}
        onOpenDeposit={() => setIsDepositOpen(true)}
        onOpenWithdraw={() => setIsWithdrawOpen(true)}
      />

      {/* Insufficient Balance Prompt */}
      <InsufficientBalanceModal
        isOpen={isInsufficientOpen}
        onClose={() => setIsInsufficientOpen(false)}
        onOpenDeposit={() => setIsDepositOpen(true)}
        requiredAmount={insufficientRequiredAmount}
        currentBalance={user.balance + user.bonusBalance}
      />

      {/* 24/7 Live Support Chat Modal */}
      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />

      {/* Bet & Transaction History Modal */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        bets={userBets}
        transactions={transactions}
      />

      {/* Profile & Settings Modal */}
      <ProfileSettingsModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        onUpdateEmail={(email) => setUser((u) => ({ ...u, email }))}
        onOpenWithdraw={() => setIsWithdrawOpen(true)}
      />
    </div>
  );
}
