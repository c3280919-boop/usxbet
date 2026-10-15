import React, { useState, useRef, useEffect } from 'react';
import {
  Flame,
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  Headphones,
  CheckCircle2,
  DollarSign,
  Gift,
  Coins,
  Lock,
  Mail,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { BullGraphic, BullDuelBackdrop } from './BullArtwork';
import { sounds } from '../utils/audio';

interface HeroLandingProps {
  onAuthSuccess: (email: string) => void;
  onOpenSupport: () => void;
  activeAuthMode?: 'signup' | 'login' | null;
}

export const HeroLanding: React.FC<HeroLandingProps> = ({
  onAuthSuccess,
  onOpenSupport,
  activeAuthMode,
}) => {
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (activeAuthMode) {
      setAuthMode(activeAuthMode);
      setAuthError('');
      if (formCardRef.current) {
        formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (emailInputRef.current) {
        emailInputRef.current.focus();
      }
    }
  }, [activeAuthMode]);

  const handleClaimBonusClick = () => {
    sounds.playChip();
    setAuthMode('signup');
    setAuthError('');
    setAuthNotice('Create your account below to activate the $10 deposit 100% bonus!');
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(() => {
      if (emailInputRef.current) {
        emailInputRef.current.focus();
      }
    }, 400);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthNotice('');
    if (!email || !email.includes('@') || !email.includes('.')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }
    if (authMode === 'signup' && !agreeTerms) {
      setAuthError('Please accept the terms to create your account.');
      return;
    }
    sounds.playDepositBonus();
    onAuthSuccess(email.trim().toLowerCase());
  };

  return (
    <div className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden">
      {/* Background Bull duel with Dollar Signs on bull bodies */}
      <BullDuelBackdrop />

      {/* ========================================================================= */}
      {/* 1. TOP HIGHLIGHTED PROMO BANNER (Above Sign Up / Log In as required)       */}
      {/* "$10 DEPOSIT = 100% BONUS (INSTANT WITHDRAWAL)"                            */}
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
                      Double Your Money Instantly
                    </span>
                  </div>
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-black text-white font-['Outfit'] tracking-tight mt-1">
                    $10 DEPOSIT = <span className="text-amber-400 underline decoration-amber-500 decoration-wavy">100% BONUS</span> (INSTANT WITHDRAWAL)
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1 leading-snug">
                    Deposit $10, receive 100% bonus ($10 bonus = <strong className="text-amber-300 font-extrabold">$20 Total Balance</strong>).
                    Instant withdrawal supported whether you place bets or not!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto shrink-0 justify-end">
                <button
                  type="button"
                  onClick={handleClaimBonusClick}
                  className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs sm:text-sm tracking-wide shadow-lg shadow-amber-500/30 transition-transform active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <span>Claim $10 Bonus</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. HERO DISPLAY & SIGN UP / LOGIN FORM                                     */}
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

            {/* Bull Duel Showcase Preview */}
            <div className="w-full max-w-lg p-4 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 pb-2 border-b border-slate-800">
                <span className="flex items-center gap-1 text-red-400">
                  <span className="w-2 h-2 rounded-full bg-red-500" /> RED BULL (2.0x)
                </span>
                <span className="text-amber-400 font-mono tracking-wider">VS</span>
                <span className="flex items-center gap-1 text-purple-300">
                  BLACK BULL (2.0x) <span className="w-2 h-2 rounded-full bg-purple-500" />
                </span>
              </div>

              <div className="flex items-center justify-around py-3">
                <div className="flex flex-col items-center">
                  <BullGraphic side="red" size="sm" state="charging" />
                  <span className="text-xs font-extrabold text-red-400 mt-1">RED FORCE</span>
                  <span className="text-[10px] text-amber-400 font-mono">Embossed $$$</span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-black text-sm animate-pulse">
                    ⚡
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">
                    Clash Round
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <BullGraphic side="black" size="sm" state="charging" />
                  <span className="text-xs font-extrabold text-purple-300 mt-1">BLACK SHADOW</span>
                  <span className="text-[10px] text-amber-400 font-mono">Embossed $$$</span>
                </div>
              </div>

              <div className="bg-slate-900/90 rounded-xl p-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Ready to clash?</span>
                <span className="text-amber-400 font-bold">100% Bonus on every $10+ deposit</span>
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
                <span>Instant 24/7 Automated Payouts</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-cyan-400" />
                <span>USDT TRC20 Recommended</span>
              </div>
            </div>
          </div>

          {/* Right Column: Prominent Sign Up & Login Box */}
          <div className="lg:col-span-5 w-full">
            <div
              ref={formCardRef}
              className="relative rounded-3xl bg-slate-900/95 border-2 border-slate-700/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl"
            >
              {/* Highlight Badge */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/30 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Double Balance Ready</span>
              </div>

              {/* Mode Tabs */}
              <div className="grid grid-cols-2 p-1 bg-slate-950/90 rounded-xl border border-slate-800 mb-6 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError('');
                    setAuthNotice('');
                  }}
                  className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                    authMode === 'signup'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthNotice('');
                  }}
                  className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                    authMode === 'login'
                      ? 'bg-slate-800 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Log In
                </button>
              </div>

              <div className="mb-4">
                <h3 className="text-xl font-bold text-white font-['Outfit']">
                  {authMode === 'signup' ? 'Sign Up on USX BET' : 'Welcome Back to USX BET'}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {authMode === 'signup'
                    ? 'Enter your email and password to create your account and unlock the 100% deposit bonus.'
                    : 'Access your wallet, active bets and instant withdrawal arena.'}
                </p>
              </div>

              {authNotice && (
                <div className="mb-4 p-3 rounded-xl bg-amber-950/80 border border-amber-500/80 text-amber-200 text-xs font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{authNotice}</span>
                </div>
              )}

              {authError && (
                <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-xs font-semibold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                  {authError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      ref={emailInputRef}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="player@example.com"
                      required
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all font-medium"
                    />
                  </div>
                </div>

                {authMode === 'signup' && (
                  <label className="flex items-start gap-2.5 text-xs text-slate-400 cursor-pointer select-none pt-1">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="mt-0.5 rounded border-slate-700 text-amber-500 focus:ring-0 bg-slate-950 w-4 h-4"
                    />
                    <span>
                      I am 18+ and accept the USX BET Terms & 100% Instant Bonus promotion.
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-black text-sm tracking-wide shadow-xl shadow-red-900/40 hover:shadow-red-800/60 transition-all transform active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{authMode === 'signup' ? 'Create Account & Open Dashboard' : 'Log In & Open Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Security and Email Registration Requirement Note */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Valid email registration required to access the Bull Arena & 100% Bonus.</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. SCROLL DOWN SECTION: FIRST DEPOSIT & FIRST WITHDRAWAL HIGHLIGHT         */}
      {/* As requested: "نیچے فرسٹ وڈرا فرسٹ ڈپازٹ والا بھی اپ نے سیکشن ایڈ کرنا     */}
      {/* ہے، اس کا ساتھ لوگو اٹیچ کرنا ہے فرسٹ ڈپازٹ 10 ڈالر وڈرا بھی 10 ڈالر"    */}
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
              Get started with as little as $10. Low minimums, 100% instant matching bonus, and instant withdrawal turnaround.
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
                Deposit as low as $10 using USDT TRC20, Bitcoin, Binance BEP20, or Litecoin. Every single deposit qualifies for a guaranteed <strong className="text-amber-400 font-bold">100% bonus</strong>.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>Bonus rate</span>
                <span className="text-amber-400 font-extrabold">+100% Match</span>
              </div>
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
                Withdraw your winnings and your bonus immediately. Minimum payout is just $10. Automated processing within 1 to 3 minutes directly to your TRC20 or crypto wallet.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>Withdrawal Speed</span>
                <span className="text-emerald-400 font-extrabold">Instant 24/7</span>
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
      {/* 4. 24/7 LIVE SUPPORT SECTION (With Logos & Instant Support Chat)           */}
      {/* As requested: "اس کے نیچے سپورٹ کا اپشن ایڈ کرنا ہے جو بھی سرور باہر ساتھ   */}
      {/* یعنی سپورٹ ویلیبل ہے بات چیت کر سکتے ہیں یہ بھی سیکشن سارے لوگو اٹیچ کرنا"  */}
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
                  Need assistance with your $10 deposit, 100% bonus activation, or USDT TRC20 address? Our professional support specialists are online around the clock.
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
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs tracking-wider uppercase transition-transform active:scale-95 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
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
