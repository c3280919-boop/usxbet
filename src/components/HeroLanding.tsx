import React from 'react';
import {
  Flame,
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  Headphones,
  DollarSign,
  Gift,
  Coins,
  Lock,
  UserCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { BullDuelBackdrop } from './BullArtwork';
import { GameRound, BullSide } from '../types';
import { sounds } from '../utils/audio';
import { voiceGreeting } from '../utils/speech';

interface HeroLandingProps {
  onNavigateToAuth: (mode: 'signup' | 'login') => void;
  onOpenSupport: () => void;
  currentRound?: GameRound;
  onBetSide?: (side: BullSide) => void;
}

export const HeroLanding: React.FC<HeroLandingProps> = ({
  onNavigateToAuth,
  onOpenSupport,
  currentRound,
  onBetSide,
}) => {
  const handleClaimBonusClick = () => {
    sounds.playChip();
    onNavigateToAuth('signup');
  };

  const handleLandingBetClick = (side: BullSide) => {
    sounds.playChip();
    if (onBetSide) {
      onBetSide(side);
    }
    onNavigateToAuth('signup');
  };

  return (
    <div className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden">
      {/* Background Bull duel with Dollar Signs on bull bodies */}
      <BullDuelBackdrop />

      {/* ========================================================================= */}
      {/* 1. TOP HIGHLIGHTED PROMO BANNER                                            */}
      {/* "70% DEPOSIT BONUS"                                                        */}
      {/* ========================================================================= */}
      <section className="relative z-10 w-full pt-4 sm:pt-6 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-950/90 via-amber-950/90 to-red-950/90 border-2 border-amber-500/80 p-4 sm:p-5 shadow-[0_0_50px_rgba(245,158,11,0.25)] text-center">
            {/* Shimmer sweep animation */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/10 to-transparent animate-pulse pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/40 text-black">
                  <Gift className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black tracking-wider bg-red-600 text-white uppercase shadow-sm">
                      Special Offer
                    </span>
                    <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      70% Deposit Bonus
                    </span>
                  </div>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-black text-white font-['Outfit'] tracking-tight mt-1">
                    GET <span className="text-amber-400 underline decoration-amber-500 decoration-wavy">70% BONUS</span> ON YOUR DEPOSIT
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1 leading-snug">
                    Boost your starting balance with an exclusive 70% deposit match bonus credited instantly to your account.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto shrink-0 justify-end">
                <button
                  type="button"
                  onClick={handleClaimBonusClick}
                  className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs sm:text-sm tracking-wide shadow-lg shadow-amber-500/30 transition-transform active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Claim 70% Bonus</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. HERO DISPLAY & NEXT-PAGE AUTH PORTAL                                    */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Bull Arena Description & Duel Visual */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs text-slate-300 shadow-md">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              <span className="font-bold text-amber-400">USX BET LIVE ARENA</span>
              <span className="text-slate-500">|</span>
              <span>Next Round in 12s</span>
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white font-['Outfit'] tracking-tight leading-none">
                THE ULTIMATE <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-amber-400 to-red-600">
                  RED vs BLACK
                </span> <br />
                BULL CLASH
              </h2>
              <p className="text-sm sm:text-base text-slate-300 max-w-xl font-normal leading-relaxed">
                Choose your champion! Bet on the fiery <strong className="text-red-400">RED BULL</strong> or the obsidian <strong className="text-purple-300">BLACK BULL</strong>. Whichever bull dominates the arena takes 2.0x instant payout!
              </p>
            </div>

            {/* Official Bull Duel Logo & Teaser Banner */}
            <div className="w-full max-w-xl p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border-2 border-amber-900/50 shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-md relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-red-600/10 to-transparent pointer-events-none rounded-full blur-2xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-600/10 to-transparent pointer-events-none rounded-full blur-2xl" />

              {/* Header Status */}
              <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-black tracking-widest uppercase text-amber-400 font-mono">
                    OFFICIAL ARENA DUEL LOGO
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 border border-amber-500/40 text-amber-300">
                  2.0x MULTIPLIER
                </span>
              </div>

              {/* Duel Logo Graphic */}
              <div className="relative py-4 flex items-center justify-between gap-4">
                {/* Red Bull Emblem */}
                <button
                  type="button"
                  onClick={() => handleLandingBetClick('red')}
                  className="flex-1 flex flex-col items-center text-center p-3 rounded-2xl bg-gradient-to-br from-red-950/60 to-slate-950 border border-red-500/50 shadow-lg group hover:border-red-400 hover:scale-105 transition-all cursor-pointer"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-red-600 to-red-900 border border-red-400/60 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(239,68,68,0.5)] transform -rotate-3 group-hover:rotate-0 transition-transform">
                    🐂
                  </div>
                  <span className="mt-2 text-sm sm:text-base font-black text-red-400 font-['Outfit'] tracking-wide">
                    RED SINDHI BULL
                  </span>
                  <span className="text-[11px] text-red-200/70 font-mono">
                    سرخ سندھی بیل • 2.0x
                  </span>
                </button>

                {/* Center Clash VS Crest */}
                <div className="flex flex-col items-center justify-center shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 via-red-500 to-purple-600 p-0.5 shadow-[0_0_20px_rgba(245,158,11,0.6)]">
                    <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center font-black text-base text-amber-300 font-mono">
                      VS
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 font-mono">
                    CLASH
                  </span>
                </div>

                {/* Black Buffalo Emblem */}
                <button
                  type="button"
                  onClick={() => handleLandingBetClick('black')}
                  className="flex-1 flex flex-col items-center text-center p-3 rounded-2xl bg-gradient-to-br from-purple-950/60 to-slate-950 border border-purple-500/50 shadow-lg group hover:border-purple-400 hover:scale-105 transition-all cursor-pointer"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-slate-800 to-purple-950 border border-purple-400/60 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(168,85,247,0.5)] transform rotate-3 group-hover:rotate-0 transition-transform">
                    🐃
                  </div>
                  <span className="mt-2 text-sm sm:text-base font-black text-purple-300 font-['Outfit'] tracking-wide">
                    BLACK NILI BUFFALO
                  </span>
                  <span className="text-[11px] text-purple-200/70 font-mono">
                    کالا نیلی بھینسا • 2.0x
                  </span>
                </button>
              </div>

              {/* Call to Action Bar */}
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-xs text-slate-300">
                  <span className="text-amber-400 font-bold">Live 60FPS Battle Arena:</span> Open next dashboard to unlock live combat, crowd cheering, and 2.0x payouts.
                </div>
                <button
                  type="button"
                  onClick={handleClaimBonusClick}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 hover:from-red-500 hover:to-amber-400 text-black font-black text-xs uppercase tracking-wider transition-all transform hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Open Next Page & Play</span>
                  <ArrowRight className="w-4 h-4 text-black" />
                </button>
              </div>
            </div>

            {/* Game 2 Teaser Card: Chicken Run Multiplier Arena */}
            <div className="w-full max-w-xl p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-amber-950/60 via-slate-900 to-slate-950 border-2 border-amber-500/50 shadow-xl backdrop-blur-md relative overflow-hidden">
              <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                  <span className="text-xs font-black tracking-widest uppercase text-amber-300 font-mono">
                    GAME 2: CHICKEN RUN MULTIPLIER (NEW)
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-emerald-500/20 border border-emerald-500/40 text-emerald-300">
                  2X • 3X • 5X • 10X
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-1 flex items-center justify-center shadow-lg shadow-amber-500/30 text-3xl">
                    🐔
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white font-['Outfit']">
                      CHICKEN RUN CRASH & MULTIPLIER
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Triple-jump obstacles, watch multiplier climb past 2X & 3X, and cash out!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateToAuth('signup')}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs uppercase tracking-wide shrink-0 transition-transform active:scale-95 shadow-md flex items-center gap-1 cursor-pointer"
                >
                  <span>Play</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick stats pills */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Provably Fair RNG</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Instant Automated Payouts</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-cyan-400" />
                <span>USDT TRC20 Ready</span>
              </div>
            </div>
          </div>

          {/* Right Column: Next-Page Member Gateway Dashboard Card */}
          <div className="lg:col-span-5 w-full">
            <div className="relative rounded-3xl bg-slate-900/95 border-2 border-slate-700/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
              {/* Top Badge */}
              <div className="flex items-center justify-between mb-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-bold uppercase font-mono">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  <span>Member Access</span>
                </div>

                {/* Voice Greeting Audio Button */}
                <button
                  type="button"
                  onClick={() => {
                    voiceGreeting.speakWelcome('Welcome to USX BET, the best betting site', true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 text-xs font-bold transition-all cursor-pointer"
                  title="Click to hear female voice greeting"
                >
                  <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Voice Greeting</span>
                </button>
              </div>

              {/* Title & Description */}
              <div className="mb-6">
                <h3 className="text-2xl sm:text-3xl font-black text-white font-['Outfit']">
                  ENTER USX BET ARENA
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                  Click below to open the dedicated account dashboard page. Create an account for a 70% deposit bonus or log in directly to play live rounds.
                </p>
              </div>

              {/* Two Prominent Action Buttons leading to Next Page */}
              <div className="space-y-3.5">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playChip();
                    onNavigateToAuth('signup');
                  }}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-black text-base tracking-wide shadow-xl shadow-red-900/50 hover:shadow-red-800/70 transition-all transform hover:scale-[1.02] active:scale-98 flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-black/25 flex items-center justify-center">
                      <UserCheck className="w-5 h-5 text-amber-300" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-extrabold uppercase tracking-wider">Create Account (Sign Up)</div>
                      <div className="text-[11px] text-amber-200 font-normal">Opens Next Sign Up Dashboard Page</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playChip();
                    onNavigateToAuth('login');
                  }}
                  className="w-full py-3.5 px-6 rounded-2xl bg-slate-950 border-2 border-slate-700/80 hover:border-amber-500/60 hover:bg-slate-900 text-white font-bold text-sm tracking-wide transition-all transform hover:scale-[1.01] active:scale-98 flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300">
                      <Lock className="w-4 h-4 text-slate-300" />
                    </div>
                    <div className="text-left">
                      <div className="text-xs sm:text-sm font-bold text-slate-200">Log In to Account</div>
                      <div className="text-[11px] text-slate-400">Access existing wallet & active bets</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Security and Email Registration Requirement Note */}
              <div className="mt-6 pt-4 border-t border-slate-800/80 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Next page opens in a dedicated screen with SSL 256-bit encryption.</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. SCROLL DOWN SECTION: FIRST DEPOSIT & FIRST WITHDRAWAL HIGHLIGHT         */}
      {/* ========================================================================= */}
      <section className="relative z-10 w-full py-12 sm:py-16 bg-[#070a12]/95 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Zap className="w-3.5 h-3.5" /> Transparent Financial Rules
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white font-['Outfit']">
              FIRST DEPOSIT & FIRST WITHDRAWAL
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Get started with as little as $10. Low minimums, 70% welcome bonus, and instant withdrawal turnaround.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Card 1: First Deposit */}
            <div className="relative rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-6 shadow-xl hover:border-amber-500/50 transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <DollarSign className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-extrabold border border-amber-500/30">
                  Min $10
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2 font-['Outfit']">
                First Deposit: Minimum $10
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Deposit as low as $10 using USDT TRC20, Bitcoin, Binance BEP20, or Litecoin. Automated on-chain crediting directly into your gaming balance.
              </p>
            </div>

            {/* Card 2: First Withdrawal */}
            <div className="relative rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-6 shadow-xl hover:border-emerald-500/50 transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                  <Zap className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold border border-emerald-500/30">
                  Instant Withdraw
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2 font-['Outfit']">
                First Withdrawal: Minimum $10
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Withdraw your funds easily and securely. Minimum payout is just $10, processed instantly and sent directly to your TRC20 or crypto wallet address.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>Withdrawal Speed</span>
                <span className="text-emerald-400 font-extrabold">Instant</span>
              </div>
            </div>

            {/* Card 3: No Hidden Lock / Instant Withdraw */}
            <div className="relative rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-6 shadow-xl hover:border-red-500/50 transition-all group md:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-extrabold border border-red-500/30">
                  No Hidden Terms
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2 font-['Outfit']">
                Play or Withdraw Directly
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Whether you bet on the Red Bull or Black Bull or choose to withdraw right away, your deposit and bonus are credited instantly to your account with zero delays.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>Security</span>
                <span className="text-slate-200 font-extrabold">Encrypted Vault</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. 24/7 LIVE SUPPORT SECTION                                               */}
      {/* ========================================================================= */}
      <section className="relative z-10 w-full py-12 sm:py-16 bg-[#090d16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-slate-800 p-8 sm:p-12 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>24/7 Support Desk Available Now</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-white font-['Outfit']">
                  DEDICATED 24/7 LIVE SUPPORT
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                  Need assistance with your $10 deposit, 70% bonus activation, or USDT TRC20 address? Our professional support specialists are online around the clock.
                </p>

                {/* Support channels with logos */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                      💬
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Live Chat Specialist</div>
                      <div className="text-[11px] text-slate-400">Response time: ~30 seconds</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                      ⚡
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">TRC20 Verification</div>
                      <div className="text-[11px] text-slate-400">Instant on-chain confirmation</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right CTA Box */}
              <div className="lg:col-span-5 flex flex-col items-center sm:items-end justify-center">
                <div className="w-full max-w-sm rounded-2xl bg-slate-950 p-6 border border-slate-800 text-center space-y-4 shadow-xl">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/40">
                    <Headphones className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white font-['Outfit']">Have a Question?</h4>
                    <p className="text-xs text-slate-400 mt-1">Chat directly with an online representative.</p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenSupport}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs tracking-wider uppercase transition-transform active:scale-95 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Headphones className="w-4 h-4" />
                    <span>Open Live Support</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
