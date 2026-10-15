import React from 'react';
import {
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Headphones,
  Volume2,
  VolumeX,
  Sparkles,
  LogOut,
  UserCheck,
} from 'lucide-react';
import { UserProfile } from '../types';
import { sounds } from '../utils/audio';

interface NavbarProps {
  user: UserProfile;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenSupport: () => void;
  onOpenHistory: () => void;
  onOpenProfile: () => void;
  onOpenBalance: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  soundEnabled,
  onToggleSound,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenSupport,
  onOpenHistory,
  onOpenProfile,
  onOpenBalance,
  onOpenAuth,
  onLogout,
}) => {
  const totalBalance = user.balance + user.bonusBalance;

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#090d16]/90 border-b border-slate-800/80 shadow-2xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-red-600 via-amber-600 to-black p-0.5 shadow-lg shadow-red-900/40">
            <div className="w-full h-full bg-[#080b12] rounded-[10px] flex items-center justify-center relative overflow-hidden">
              <span className="text-xl font-black text-amber-400 font-mono tracking-tighter drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]">
                USX
              </span>
              <div className="absolute -top-1 -right-1 text-[10px] font-black text-red-500 font-mono">$</div>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-black tracking-tight text-white font-['Outfit']">
                USX <span className="text-amber-400">BET</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-red-950/80 border border-red-800/60 text-red-400">
                Red vs Black
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-400 hidden sm:block">
              100% Instant Deposit Bonus • TRC20 Ready
            </span>
          </div>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Audio Sound Toggle */}
          <button
            type="button"
            onClick={() => {
              onToggleSound();
              sounds.playChip();
            }}
            className="p-2 sm:p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-colors"
            title={soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
            aria-label={soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* 24/7 Support Button */}
          <button
            type="button"
            onClick={onOpenSupport}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 text-slate-300 hover:text-white text-xs font-semibold transition-all group"
            aria-label="Open 24/7 Live Support"
          >
            <Headphones className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
            <span>24/7 Support</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </button>

          {user.isLoggedIn ? (
            <>
              {/* Wallet Balances Card - Clickable Balance Button */}
              <div className="flex items-center bg-slate-950/90 border border-slate-800/90 rounded-xl px-2.5 sm:px-3.5 py-1.5 shadow-inner">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playChip();
                    onOpenBalance();
                  }}
                  className="flex flex-col text-right mr-2 sm:mr-3 p-1 rounded-lg hover:bg-slate-900/90 transition-colors group cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                  title="Click to view balance breakdown & withdrawal requirements"
                  aria-label="View wallet balance & withdrawal requirements"
                >
                  <div className="flex items-center gap-1 justify-end">
                    <span className="text-[10px] text-slate-400 font-medium group-hover:text-amber-300 transition-colors flex items-center gap-0.5">
                      <span>Balance</span>
                      <span className="text-[9px] text-amber-400">ℹ</span>
                    </span>
                    {user.bonusBalance > 0 && (
                      <span className="text-[9px] font-bold px-1 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40">
                        +100% Bonus
                      </span>
                    )}
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-white font-mono flex items-center gap-1 group-hover:text-amber-300 transition-colors">
                    <span className="text-amber-400">$</span>
                    {totalBalance.toFixed(2)}
                  </div>
                </button>

                {/* Quick Deposit CTA button */}
                <button
                  type="button"
                  onClick={onOpenDeposit}
                  className="relative group overflow-hidden px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-black font-extrabold text-xs tracking-wide shadow-md shadow-amber-500/20 hover:shadow-amber-500/40 hover:scale-[1.02] transition-all flex items-center gap-1"
                  aria-label="Deposit Funds"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">Deposit</span>
                  <Sparkles className="w-3 h-3 text-red-950 animate-spin" style={{ animationDuration: '4s' }} />
                </button>
              </div>

              {/* Withdraw Button */}
              <button
                type="button"
                onClick={onOpenWithdraw}
                className="hidden sm:flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-bold transition-all hover:text-white"
                aria-label="Withdraw Funds"
              >
                <ArrowUpFromLine className="w-3.5 h-3.5 text-emerald-400" />
                <span>Withdraw</span>
              </button>

              {/* History Button */}
              <button
                type="button"
                onClick={onOpenHistory}
                className="hidden lg:flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold transition-all"
                aria-label="View History"
              >
                <Wallet className="w-3.5 h-3.5 text-slate-400" />
                <span>History</span>
              </button>

              {/* Profile & Security Settings Button */}
              <button
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-slate-300 hover:text-white text-xs font-semibold transition-all"
                title="Account Settings & Security"
                aria-label="Account Settings"
              >
                <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Settings</span>
              </button>

              {/* User Logout */}
              <button
                type="button"
                onClick={onLogout}
                className="p-2 sm:px-3 sm:py-2 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-red-900/60 text-slate-400 hover:text-red-400 text-xs font-semibold transition-all flex items-center gap-1.5"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden xl:inline">Exit</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-3 sm:px-4 py-2 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white text-xs font-bold transition-all"
                aria-label="Log In"
              >
                Log In
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="px-3.5 sm:px-4.5 py-2 rounded-lg bg-gradient-to-r from-red-600 via-red-500 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-extrabold text-xs tracking-wide shadow-lg shadow-red-900/40 hover:scale-[1.02] transition-all flex items-center gap-1.5"
                aria-label="Sign Up"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Sign Up</span>
                <span className="text-[10px] bg-black/40 px-1 py-0.2 rounded text-amber-300 font-bold hidden sm:inline">
                  +100%
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
