/**
 * CHICKEN ROAD — Official Chicken Road 2.0 Multiplier Betting Platform
 * Complete Quotex-style Architecture with Demo ($10,000) & Live Crypto Accounts
 */

import React, { useState, useEffect } from 'react';
import { MarketTickerTape } from './components/MarketTickerTape';
import { RealisticBullVideoBackground } from './components/RealisticBullVideoBackground';
import { Navbar, PublicPage } from './components/Navbar';
import { AuthDashboard } from './components/AuthDashboard';
import { ChickenRoadGamePage } from './components/ChickenRoadGamePage';
import {
  ChickenRoadLandingSections,
  ChickenRoadAboutPage,
  ChickenRoadFaqPage,
  ChickenRoadContactsPage,
} from './components/ChickenRoadPublicPages';
import { DepositPage, AccountCenterTab } from './components/DepositPage';
import { InsufficientBalanceModal } from './components/InsufficientBalanceModal';
import { SupportModal } from './components/SupportModal';
import { HistoryModal } from './components/HistoryModal';
import { ProfileSettingsModal } from './components/ProfileSettingsModal';
import { BalanceModal } from './components/BalanceModal';
import { Footer } from './components/Footer';
import {
  UserProfile,
  UserBet,
  TransactionRecord,
  AccountMode,
} from './types';

const INITIAL_USER: UserProfile = {
  email: 'player@monkeyroadcross.io',
  isLoggedIn: false,
  balance: 0,
  bonusBalance: 0,
  demoBalance: 10000, // $10,000 Demo Balance
  accountMode: 'demo',
  totalDeposited: 0,
  totalWithdrawn: 0,
  totalBetsCount: 0,
  totalBetsWon: 0,
  nickname: '#Player786',
  firstName: '',
  lastName: '',
  dob: '',
  country: 'Pakistan',
  avatarUrl: '',
  liveRoundCount: 0,
};

export default function App() {
  const [user, setUser] = useState<UserProfile>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('chicken_road_user_v2');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return {
            ...INITIAL_USER,
            ...parsed,
            demoBalance: parsed.demoBalance !== undefined ? parsed.demoBalance : 10000,
            accountMode: parsed.accountMode || 'demo',
          };
        } catch {
          // ignore corrupted storage
        }
      }
    }
    return INITIAL_USER;
  });

  // If user is already logged in, keep them inside the Chicken Road game page (never public dashboard)
  const [activePage, setActivePage] = useState<PublicPage>(() =>
    user.isLoggedIn ? 'chicken-road' : 'dashboard'
  );
  const [accountCenterTab, setAccountCenterTab] = useState<AccountCenterTab>('deposit');
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [showDemoWelcomeModal, setShowDemoWelcomeModal] = useState<boolean>(false);

  const [userBets, setUserBets] = useState<UserBet[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => {
    if (typeof window !== 'undefined') {
      const savedTx = localStorage.getItem('chicken_road_tx_v2');
      if (savedTx) {
        try {
          return JSON.parse(savedTx);
        } catch {
          // ignore
        }
      }
    }
    return [];
  });

  // Modals
  const [isBalanceOpen, setIsBalanceOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isInsufficientOpen, setIsInsufficientOpen] = useState(false);
  const [insufficientRequiredAmount, setInsufficientRequiredAmount] = useState(10);

  // Sync user state to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('chicken_road_user_v2', JSON.stringify(user));
    }
  }, [user]);

  // Sync transactions to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('chicken_road_tx_v2', JSON.stringify(transactions));
    }
  }, [transactions]);

  // Safe page navigation helper: if logged in, never allow returning to public 'dashboard'
  const handleSafeNavigate = (targetPage: PublicPage) => {
    if (user.isLoggedIn && targetPage === 'dashboard') {
      setActivePage('chicken-road');
    } else if (targetPage === 'withdraw') {
      setAccountCenterTab('withdraw');
      setActivePage('deposit');
    } else {
      setActivePage(targetPage);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAccountCenter = (tab: AccountCenterTab) => {
    setAccountCenterTab(tab);
    setActivePage('deposit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleAccountMode = (mode: AccountMode) => {
    setUser((u) => ({ ...u, accountMode: mode }));
  };

  const handleResetDemoBalance = (customAmount?: number) => {
    const nextAmount = customAmount !== undefined ? customAmount : 10000;
    setUser((u) => ({ ...u, demoBalance: nextAmount }));
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    setUser((u) => ({ ...u, ...updates }));
  };

  const handleOpenDemoAccount = () => {
    handleToggleAccountMode('demo');
    setShowDemoWelcomeModal(true);
    setActivePage('chicken-road');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayRealGame = () => {
    if (!user.isLoggedIn) {
      setAuthMode('signup');
      setActivePage('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    handleToggleAccountMode('live');
    setShowDemoWelcomeModal(false);
    setActivePage('chicken-road');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // CHICKEN ROAD BET PLACED HANDLER
  const handleChickenBetPlaced = (amount: number, targetMultiplier: number) => {
    const isDemo = user.accountMode === 'demo';
    const totalAvail = isDemo ? user.demoBalance : user.balance + user.bonusBalance;
    if (totalAvail < amount) {
      if (isDemo) {
        setUser((u) => ({ ...u, demoBalance: 10000 }));
      } else {
        handleInsufficientBalanceTrigger(amount);
      }
      return { success: false, error: 'Insufficient balance' };
    }

    if (isDemo) {
      setUser((u) => ({
        ...u,
        demoBalance: Math.max(0, u.demoBalance - amount),
        totalBetsCount: u.totalBetsCount + 1,
      }));
    } else {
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
          totalBetsCount: u.totalBetsCount + 1,
          liveRoundCount: (u.liveRoundCount || 0) + 1,
        };
      });
    }

    const newBet: UserBet = {
      id: `chicken_${Date.now()}`,
      roundId: `chicken_${Date.now()}`,
      side: 'red',
      amount,
      potentialPayout: amount * targetMultiplier,
      timestamp: Date.now(),
      status: 'PENDING',
      isDemo,
    };

    setUserBets((prev) => [newBet, ...prev]);
    return { success: true };
  };

  // CHICKEN ROAD CASH OUT HANDLER
  const handleChickenCashOut = (winAmount: number, _multiplier: number) => {
    const isDemo = user.accountMode === 'demo';
    if (isDemo) {
      setUser((u) => ({
        ...u,
        demoBalance: u.demoBalance + winAmount,
        totalBetsWon: u.totalBetsWon + 1,
      }));
    } else {
      setUser((u) => ({
        ...u,
        balance: u.balance + winAmount,
        totalBetsWon: u.totalBetsWon + 1,
      }));
    }

    setUserBets((currentBets) => {
      if (currentBets.length === 0) return currentBets;
      const [latest, ...rest] = currentBets;
      return [
        {
          ...latest,
          status: 'WON',
          payoutAmount: winAmount,
        },
        ...rest,
      ];
    });
  };

  // AUTH SUCCESS HANDLER -> Opens logged-in Chicken Road game terminal directly
  const handleAuthSuccess = (email: string) => {
    setUser((u) => ({
      ...u,
      email,
      isLoggedIn: true,
      accountMode: 'live',
    }));
    setShowDemoWelcomeModal(false);
    setActivePage('chicken-road');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // LOGOUT HANDLER -> Only way a logged-in user returns to the public dashboard
  const handleLogout = () => {
    setUser(INITIAL_USER);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('chicken_road_user_v2');
    }
    setActivePage('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // DEPOSIT SUBMITTED HANDLER
  const handleDepositSubmitted = (
    depositAmount: number,
    bonusAmount: number,
    cryptoName: string,
    txHash: string
  ) => {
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

  // WITHDRAW SUCCESS HANDLER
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

  // Full-Screen Chicken Road 2.0 Game Terminal
  if (activePage === 'chicken-road') {
    return (
      <ChickenRoadGamePage
        user={user}
        showDemoWelcomeModal={showDemoWelcomeModal}
        onCloseDemoWelcomeModal={() => setShowDemoWelcomeModal(false)}
        onBackToDashboard={() => {
          if (!user.isLoggedIn) {
            setActivePage('dashboard');
          }
        }}
        onBetPlaced={(amount, mult) => {
          if (user.accountMode === 'live' && !user.isLoggedIn) {
            setAuthMode('signup');
            setActivePage('auth');
            return { success: false, error: 'Please register an account to place live bets' };
          }
          return handleChickenBetPlaced(amount, mult);
        }}
        onCashOut={handleChickenCashOut}
        onOpenDeposit={() => openAccountCenter('deposit')}
        onOpenWithdraw={() => openAccountCenter('withdraw')}
        onOpenTransactions={() => openAccountCenter('transactions')}
        onOpenAccount={() => openAccountCenter('account')}
        onOpenAuth={(mode) => {
          setAuthMode(mode);
          setActivePage('auth');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
        onInsufficientBalance={handleInsufficientBalanceTrigger}
        onToggleAccountMode={handleToggleAccountMode}
        onResetDemoBalance={handleResetDemoBalance}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#141722] text-slate-100 font-sans selection:bg-amber-500 selection:text-black relative">
      {/* 1. Golden Chicken & Floating Coins Background */}
      <RealisticBullVideoBackground />

      {/* 2. Top Live Wins & Online Players Ticker (150+ Pakistani, Indian, and US Winners) */}
      <MarketTickerTape />

      {/* 3. Quotex-Style Chicken Road Header */}
      <Navbar
        user={user}
        activePage={activePage}
        onToggleAccountMode={handleToggleAccountMode}
        onResetDemoBalance={handleResetDemoBalance}
        onNavigatePage={handleSafeNavigate}
        onOpenDemoAccount={handleOpenDemoAccount}
        onOpenDeposit={() => openAccountCenter('deposit')}
        onOpenWithdraw={() => openAccountCenter('withdraw')}
        onOpenSupport={() => setIsSupportOpen(true)}
        onOpenHistory={() => openAccountCenter('transactions')}
        onOpenProfile={() => openAccountCenter('account')}
        onOpenAuth={(mode) => {
          setAuthMode(mode);
          setActivePage('auth');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
      />

      {/* 4. Main Content Area */}
      <main className="flex-1 relative z-10 flex flex-col">
        {(activePage === 'deposit' || activePage === 'withdraw') && (
          <DepositPage
            initialTab={activePage === 'withdraw' ? 'withdraw' : accountCenterTab}
            user={user}
            transactions={transactions}
            onBackToGame={() =>
              setActivePage(user.isLoggedIn ? 'chicken-road' : 'dashboard')
            }
            onDepositSubmitted={handleDepositSubmitted}
            onWithdrawSuccess={handleWithdrawSuccess}
            onUpdateProfile={handleUpdateProfile}
          />
        )}

        {activePage === 'auth' && (
          <AuthDashboard
            initialMode={authMode}
            onModeChange={setAuthMode}
            onAuthSuccess={handleAuthSuccess}
            onBackToLanding={() =>
              setActivePage(user.isLoggedIn ? 'chicken-road' : 'dashboard')
            }
          />
        )}

        {activePage === 'about' && (
          <ChickenRoadAboutPage
            user={user}
            onOpenAuth={(mode) => {
              setAuthMode(mode);
              setActivePage('auth');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenDemoAccount={handleOpenDemoAccount}
            onPlayRealGame={handlePlayRealGame}
            onNavigatePage={handleSafeNavigate}
            onOpenSupport={() => setIsSupportOpen(true)}
          />
        )}

        {activePage === 'faq' && <ChickenRoadFaqPage />}

        {activePage === 'contacts' && (
          <ChickenRoadContactsPage onOpenSupport={() => setIsSupportOpen(true)} />
        )}

        {(activePage === 'dashboard' || activePage === 'reviews') && (
          <ChickenRoadLandingSections
            user={user}
            onOpenAuth={(mode) => {
              setAuthMode(mode);
              setActivePage('auth');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenDemoAccount={handleOpenDemoAccount}
            onPlayRealGame={handlePlayRealGame}
            onNavigatePage={handleSafeNavigate}
            onOpenSupport={() => setIsSupportOpen(true)}
          />
        )}
      </main>

      {/* 5. Quotex-Style Chicken Road Footer (Only shown when logged out) */}
      {!user.isLoggedIn && (
        <Footer
          onNavigatePage={handleSafeNavigate}
          onOpenDemoAccount={handleOpenDemoAccount}
        />
      )}

      {/* Modals */}
      <BalanceModal
        isOpen={isBalanceOpen}
        onClose={() => setIsBalanceOpen(false)}
        user={user}
        onOpenDeposit={() => {
          setIsBalanceOpen(false);
          openAccountCenter('deposit');
        }}
        onOpenWithdraw={() => {
          setIsBalanceOpen(false);
          openAccountCenter('withdraw');
        }}
      />

      <InsufficientBalanceModal
        isOpen={isInsufficientOpen}
        onClose={() => setIsInsufficientOpen(false)}
        onOpenDeposit={() => {
          setIsInsufficientOpen(false);
          openAccountCenter('deposit');
        }}
        requiredAmount={insufficientRequiredAmount}
        currentBalance={
          user.accountMode === 'demo'
            ? user.demoBalance
            : user.balance + user.bonusBalance
        }
      />

      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        bets={userBets}
        transactions={transactions}
      />

      <ProfileSettingsModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        onUpdateEmail={(email) => setUser((u) => ({ ...u, email }))}
        onOpenWithdraw={() => {
          setIsProfileOpen(false);
          openAccountCenter('withdraw');
        }}
      />
    </div>
  );
}
