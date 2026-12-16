import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Plus,
  Minus,
  Star,
  HelpCircle,
  ShieldCheck,
  Zap,
  Award,
  Headphones,
  Gift,
  Wallet,
  Play,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { ChickenLogo, MonkeyHeadGlyph } from './ChickenLogo';
import { ALL_CHICKEN_ROAD_REVIEWS } from './ChickenRoadReviewsData';
import { ChickenRoadDashboardCard } from './ChickenRoadDashboardCard';
import { UserProfile } from '../types';
import monkeyBannerImg from '../assets/images/monkey_road_cross_banner_1797409745066.jpg';

interface PublicPagesProps {
  user: UserProfile;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOpenDemoAccount: () => void;
  onPlayRealGame: () => void;
  onNavigatePage: (page: 'dashboard' | 'about' | 'faq' | 'reviews' | 'contacts') => void;
  onOpenSupport: () => void;
}

// ============================================================================
// SILENT AUTO-PLAYING CHICKEN ROAD 2.0 LIVE PREVIEW (Non-interactive video loop)
// Matches 20:45 - 21:55 in user's video
// ============================================================================
const AutoPlayingChickenPreview: React.FC = () => {
  const [step, setStep] = useState(0); // 0 = sidewalk, 1..4 = lanes
  const [balance, setBalance] = useState(10000);
  const [showWinPopup, setShowWinPopup] = useState(false);

  const lanes = [
    { mult: '1.18x', carColor: '#f59e0b' },
    { mult: '1.46x', carColor: '#3b82f6' },
    { mult: '1.83x', carColor: '#ef4444' },
    { mult: '2.31x', carColor: '#60a5fa' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev < 4) {
          const next = prev + 1;
          if (next === 4) {
            setShowWinPopup(true);
            setBalance((b) => (b >= 14000 ? 10000 : b + 231));
          }
          return next;
        }
        setShowWinPopup(false);
        return 0;
      });
    }, 1150);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto rounded-2xl bg-[#22252d] border-2 border-[#343a4f] shadow-[0_20px_60px_rgba(0,0,0,0.65)] overflow-hidden pointer-events-none select-none">
      {/* Top Simulated Game Header */}
      <div className="bg-[#32353e] border-b border-[#25272e] px-3 sm:px-5 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ChickenLogo size="sm" showText={true} />
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-black uppercase">
            Live Preview
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-lg bg-[#252a3a] border border-[#3a425c] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00b853]" />
            <div className="text-left leading-tight">
              <span className="block text-[8px] font-black text-[#00b853] uppercase">
                LIVE ACCOUNT
              </span>
              <span className="block text-xs font-extrabold text-white font-mono">
                ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-[#00b853] text-white text-xs font-bold">
            Deposit
          </div>
        </div>
      </div>

      {/* Middle Road Arena Simulation */}
      <div className="relative h-64 sm:h-72 w-full bg-[#6d6d6b] flex items-stretch overflow-hidden">
        {/* Left Sidewalk */}
        <div className="w-24 sm:w-32 h-full bg-[#b1b4be] border-r-4 border-[#686b73] relative shrink-0 flex items-center justify-center">
          <div className="w-4 h-full bg-[#76c442] absolute left-0 top-0 border-r-2 border-[#4e8529]" />
        </div>

        {/* 4 Road Lanes */}
        <div className="flex-1 grid grid-cols-4 h-full relative">
          {lanes.map((lane, idx) => {
            const laneNum = idx + 1;
            const isPassed = step > laneNum;
            const isHere = step === laneNum;
            const hasBarrier = isPassed || isHere;

            return (
              <div
                key={lane.mult}
                className="h-full border-r-2 border-dashed border-slate-200/80 relative flex flex-col items-center justify-end pb-7"
              >
                {hasBarrier && (
                  <>
                    {/* Stopped Car Behind Barrier */}
                    <div
                      className="w-12 sm:w-14 h-20 sm:h-22 rounded-xl border-2 border-slate-900 mb-1.5 flex flex-col items-center justify-between p-1.5 shadow-lg transition-all duration-300"
                      style={{ backgroundColor: lane.carColor }}
                    >
                      <div className="w-full h-5 rounded bg-sky-200 border border-slate-900" />
                      <div className="w-full flex justify-between px-0.5">
                        <span className="w-2.5 h-1.5 bg-yellow-200 rounded-xs" />
                        <span className="w-2.5 h-1.5 bg-yellow-200 rounded-xs" />
                      </div>
                    </div>

                    {/* Striped Roadblock Barrier */}
                    <div className="w-16 sm:w-20 h-4 rounded bg-amber-400 border-2 border-slate-900 mb-2 flex overflow-hidden shadow-md">
                      <div className="w-1/4 h-full bg-slate-700 -skew-x-12" />
                      <div className="w-1/4 h-full bg-amber-400 -skew-x-12" />
                      <div className="w-1/4 h-full bg-slate-700 -skew-x-12" />
                      <div className="w-1/4 h-full bg-amber-400 -skew-x-12" />
                    </div>
                  </>
                )}

                {/* Sewer Manhole or Golden Coin */}
                <div
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full border-3 flex items-center justify-center font-black text-xs sm:text-sm shadow-inner ${
                    isPassed
                      ? 'bg-gradient-to-b from-amber-400 to-amber-600 border-amber-900 text-amber-950'
                      : 'bg-[#555659] border-[#3d3e40] text-white'
                  }`}
                >
                  {lane.mult}
                </div>
              </div>
            );
          })}
        </div>

        {/* Continuous Jumping Cartoon Chicken */}
        <div
          className="absolute bottom-6 transition-all duration-500 ease-out z-20 flex flex-col items-center"
          style={{
            left:
              step === 0
                ? '48px'
                : `calc(7rem + ${(step - 0.5) * 21}%)`,
            transform: 'translateX(-50%)',
          }}
        >
          {showWinPopup && (
            <div className="mb-1 px-3 py-1 rounded-xl bg-[#00b853] border-2 border-white text-white font-black text-xs shadow-xl animate-bounce whitespace-nowrap">
              WIN! +$231.00 (2.31x)
            </div>
          )}
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#1e2334] border-3 border-amber-400 shadow-lg flex items-center justify-center p-1">
            <MonkeyHeadGlyph className="w-full h-full" />
          </div>
          {step > 0 && (
            <div className="mt-1 px-2.5 py-0.5 rounded bg-[#425578] border border-[#5c739c] text-white font-black text-[11px]">
              {lanes[step - 1].mult}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Simulated Console */}
      <div className="bg-[#242529] px-4 py-3 flex items-center justify-between gap-3 border-t border-[#35373d]">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-[#45474f] text-white font-extrabold text-xs">
            Bet: $100
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-[#45474f] text-amber-400 font-extrabold text-xs">
            Mode: Hard
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-4 py-2 rounded-lg bg-[#f5cb42] text-black font-black text-xs">
            CASH OUT {step > 0 ? `$${(100 * parseFloat(lanes[step - 1].mult)).toFixed(0)}` : '$100'}
          </span>
          <span className="px-5 py-2 rounded-lg bg-[#36b853] text-white font-black text-xs">
            GO
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 1. MAIN LANDING PAGE SECTIONS (Matches 19:30 - 30:15 in video)
// ============================================================================
export const ChickenRoadLandingSections: React.FC<PublicPagesProps> = ({
  user,
  onOpenAuth,
  onOpenDemoAccount,
  onPlayRealGame,
  onNavigatePage,
}) => {
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const visibleReviews = showAllReviews
    ? ALL_CHICKEN_ROAD_REVIEWS
    : ALL_CHICKEN_ROAD_REVIEWS.slice(0, 6);

  const homeFaqs = [
    {
      q: 'How do I learn how to bet on Monkey Road Cross?',
      a: 'Sign up or click "Demo account" to receive $10,000 in virtual practice funds immediately. You can test all four difficulty modes (Easy, Medium, Hard, Hardcore) and practice cashing out before placing real bets.',
    },
    {
      q: 'How long does it take to withdraw funds?',
      a: 'Withdrawals on Monkey Road Cross are processed automatically 24/7 via USDT (TRC-20), Bitcoin (BTC), Binance (BEP-20), and Litecoin (LTC). Most payouts arrive in your crypto wallet within 2 to 15 minutes.',
    },
    {
      q: 'What is the Monkey Road Cross betting platform and how does it work?',
      a: 'Monkey Road Cross is a provably fair multiplier betting platform. You select your stake ($1 to $200) and difficulty level, then guide the monkey across road lanes. Each safe lane increases your payout multiplier, and you can press Cash Out after any lane to lock in your winnings.',
    },
    {
      q: 'Can I play and bet using a phone / mobile device?',
      a: 'Yes! Monkey Road Cross is fully optimized for all mobile phones, tablets, and desktop browsers with full-screen responsive controls and instant one-tap Cash Out.',
    },
    {
      q: 'What is the minimum deposit and withdrawal amount?',
      a: 'The minimum deposit amount to start real betting is 10 USD ($10.00), and the minimum withdrawal amount is also 10 USD ($10.00).',
    },
    {
      q: 'Are there any deposit or withdrawal fees?',
      a: 'No. Monkey Road Cross charges $0.00 platform fees on deposits, bets, and withdrawals.',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* ===================================================================== */}
      {/* HERO SECTION + CHICKEN ROAD 2.0 CARD + AUTO-PLAYING SILENT PREVIEW    */}
      {/* ===================================================================== */}
      <section className="pt-6 sm:pt-12 px-4 max-w-6xl mx-auto text-center space-y-8">
        {/* Featured Chicken Road 2.0 Card right at the top as requested at 00:35 */}
        <div className="max-w-md mx-auto">
          <ChickenRoadDashboardCard
            user={user}
            onPlayDemo={onOpenDemoAccount}
            onPlayLive={onPlayRealGame}
          />
        </div>

        {/* Main Hero Headline & CTA matching 19:45 - 20:45 */}
        <div className="max-w-2xl mx-auto space-y-5 pt-4">
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight font-['Outfit']">
            Innovative platform for smart betting
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Sign up and get 10,000 USD to your demo account to learn how to bet.
          </p>

          <div className="pt-2 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="px-8 py-4 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-base shadow-xl shadow-[#00b853]/25 transition-all cursor-pointer active:scale-98"
            >
              Create a free account
            </button>
            <p className="text-xs text-slate-400">
              * The minimum deposit amount to start real betting is 10 USD
            </p>
          </div>
        </div>

        {/* Auto-Playing Silent Chicken Road 2.0 Video Preview */}
        <div className="pt-4">
          <AutoPlayingChickenPreview />
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 2: FEATURES OF THE PLATFORM (Matches 21:55 - 24:40)           */}
      {/* ===================================================================== */}
      <section className="px-4 max-w-6xl mx-auto space-y-10">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl font-black text-white font-['Outfit']">
            Features of the platform
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            We regularly improve our platform to make your betting comfortable and safe.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Card 1: User-friendly interface */}
          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-white">User-friendly interface</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                We provide access to all the Monkey Road Cross betting multipliers and difficulty modes you need. The speed is impressive!
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#00b853] hover:underline cursor-pointer"
              >
                <span>Sign up</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 2: Integrated multipliers */}
          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-white">Integrated multipliers</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Approach the strategy thoughtfully — provably fair lane multipliers with 99% accuracy help you plan an effective Monkey Road Cross betting strategy.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onOpenDemoAccount}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#00b853] hover:underline cursor-pointer"
              >
                <span>Try it</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 3: Betting indicators */}
          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-white">Betting modes & indicators</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                We have gathered 4 tailored difficulty modes (Easy, Medium, Hard, Hardcore) and real-time live win indicators. Test them on a demo account to see which suits you best.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onOpenDemoAccount}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#00b853] hover:underline cursor-pointer"
              >
                <span>Explore</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 4: Support 24/7 */}
          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                <Headphones className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-white">Support 24/7</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Our highly trained support staff is ready to assist you at any time.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#00b853] hover:underline cursor-pointer"
              >
                <span>Submit a request</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 5: Bonus programs (Coming Soon as requested at 24:05) */}
          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                  <Gift className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-black uppercase">
                  Coming Soon
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-white">Bonus programs</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Participate in Monkey Road Cross tournaments, multiplier challenges, and special promotional giveaways — Coming Soon!
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#00b853] hover:underline cursor-pointer"
              >
                <span>Get a bonus</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 6: Deposits and withdrawals */}
          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-white">Deposits and withdrawals</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Use convenient crypto payment methods (USDT TRC-20, BTC, BNB, LTC) to deposit and withdraw funds without fees. Minimum deposit is $10.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#00b853] hover:underline cursor-pointer"
              >
                <span>Start betting</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Dark Demo Banner Strip below Features (Matches 24:25 in video) */}
        <div className="rounded-2xl bg-[#222738] border border-[#323952] p-5 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-5 shadow-xl">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-12 h-12 rounded-2xl bg-[#2d7ef7]/20 border border-[#2d7ef7]/40 flex items-center justify-center text-2xl shrink-0 hidden sm:flex">
              🎓
            </div>
            <p className="text-sm sm:text-base font-bold text-white leading-snug">
              Bet on demo — no registration is required! Or register a personal account to access additional features.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={onOpenDemoAccount}
              className="flex-1 md:flex-initial px-5 py-3 rounded-xl bg-[#32394f] hover:bg-[#3d455e] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              Try demo
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="flex-1 md:flex-initial px-5 py-3 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-bold text-xs sm:text-sm transition-colors shadow-lg shadow-[#00b853]/20 cursor-pointer"
            >
              Register an account
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 3: WHITE CARD — GROW YOUR CAPITAL BY MAKING RIGHT BETS        */}
      {/* Matches 26:05 - 27:25 in user's video                                 */}
      {/* ===================================================================== */}
      <section className="px-4 max-w-6xl mx-auto">
        <div className="rounded-3xl bg-white text-slate-900 p-6 sm:p-10 lg:p-12 shadow-2xl space-y-10 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight font-['Outfit']">
                Grow your capital by making the right betting moves
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Will the monkey cross the next lane safely? Guide the monkey across multiplier grates and cash out for an instant profit!
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenDemoAccount}
                  className="px-7 py-3.5 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-sm shadow-lg shadow-[#00b853]/25 transition-all cursor-pointer"
                >
                  Try it for free
                </button>
                <span className="text-xs text-slate-500 max-w-[200px]">
                  * Practice on a demo account without registration.
                </span>
              </div>
            </div>

            {/* Monkey Road Cross Multiplier Graph Card */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#1e2334] p-0.5 inline-flex items-center justify-center shrink-0">
                    <MonkeyHeadGlyph className="w-full h-full" />
                  </span>
                  <span className="font-extrabold text-xs sm:text-sm text-slate-800">
                    MONKEY ROAD CROSS • HARD MODE
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-black text-xs shrink-0">
                  Up to 62,162x
                </span>
              </div>

              {/* Rising Multiplier Line SVG */}
              <div className="h-36 w-full relative">
                <svg viewBox="0 0 400 130" className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="chickenChartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00b853" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#00b853" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 10 110 Q 90 95, 150 75 T 290 40 T 385 15 L 385 120 L 10 120 Z"
                    fill="url(#chickenChartGrad)"
                  />
                  <path
                    d="M 10 110 Q 90 95, 150 75 T 290 40 T 385 15"
                    fill="none"
                    stroke="#00b853"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {[
                    { x: 30, y: 105, m: '1.18x' },
                    { x: 115, y: 86, m: '1.46x' },
                    { x: 205, y: 62, m: '1.83x' },
                    { x: 295, y: 39, m: '2.31x' },
                    { x: 375, y: 18, m: '2.95x' },
                  ].map((pt) => (
                    <g key={pt.m}>
                      <circle cx={pt.x} cy={pt.y} r="5" fill="#00b853" stroke="#fff" strokeWidth="2" />
                      <rect x={pt.x - 20} y={pt.y - 24} width="40" height="16" rx="4" fill="#181c29" />
                      <text
                        x={pt.x}
                        y={pt.y - 13}
                        textAnchor="middle"
                        fill="#fbbf24"
                        fontSize="9"
                        fontWeight="bold"
                      >
                        {pt.m}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          </div>

          {/* 4 Numbered White Step Cards at Bottom + Green Dollar Illustration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {[
              {
                num: '1. Select difficulty',
                desc: 'Choose Easy, Medium, Hard, or Hardcore mode for your Monkey Road Cross round.',
                badge: '🐵 Mode: Hard',
              },
              {
                num: '2. Set bet amount',
                desc: 'Select your stake from $1 MIN up to $200 MAX and tap Play.',
                badge: '💵 Bet: $10 – $200',
              },
              {
                num: '3. Jump across lanes',
                desc: 'Tap GO to hop onto each sewer grate as the roadblock drops behind cars.',
                badge: '🚧 1.46x → 2.31x',
              },
              {
                num: '4. Get a result',
                desc: 'Tap CASH OUT anytime to lock in your multiplier winnings immediately!',
                badge: '💰 Instant Cash Out',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="inline-block px-2.5 py-1 rounded-md bg-emerald-500/10 text-[#00b853] font-extrabold text-xs">
                    {item.badge}
                  </div>
                  <h4 className="font-extrabold text-sm sm:text-base text-slate-900">
                    {item.num}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 4: WHAT PEOPLE SAY ABOUT US (200+ Reviews, $100-$1,000)       */}
      {/* Matches 27:30 - 29:10 in user's video                                 */}
      {/* ===================================================================== */}
      <section className="px-4 max-w-6xl mx-auto space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl font-black text-white font-['Outfit']">
            What people say about us
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            We asked our customers to rate Monkey Road Cross on a five-point scale.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleReviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-5 flex flex-col justify-between space-y-4 shadow-lg"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-extrabold text-white text-sm">{rev.name}</h4>
                    <span className="block text-[11px] font-bold text-[#00b853]">
                      Earned ${rev.earned.toLocaleString()}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">{rev.date}</span>
                </div>

                {/* 5 Full Green Stars */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 fill-[#00b853] text-[#00b853]"
                    />
                  ))}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{rev.comment}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setShowAllReviews((prev) => !prev)}
            className="px-7 py-3.5 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-[#00b853]/20 transition-all cursor-pointer"
          >
            {showAllReviews
              ? 'Show fewer reviews'
              : `View all reviews (${ALL_CHICKEN_ROAD_REVIEWS.length})`}
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 5: FREQUENTLY ASKED QUESTIONS + GREEN ARMCHAIR ILLUSTRATION   */}
      {/* Matches 29:20 - 30:10 in user's video                                 */}
      {/* ===================================================================== */}
      <section className="px-4 max-w-6xl mx-auto space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-black text-white font-['Outfit']">
            Frequently asked questions
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {homeFaqs.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-5 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-start justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="font-extrabold text-sm text-white leading-snug">
                      {item.q}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-[#252a3a] text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                      {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-3 pt-3 border-t border-[#2a3045] text-xs text-slate-300 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Green Armchair + Floating ? Question Mark Card (Exact match to 29:50) */}
          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 flex flex-col items-center text-center space-y-4">
            <div className="w-32 h-32 relative flex items-center justify-center">
              <svg viewBox="0 0 120 120" className="w-full h-full">
                {/* Floating Question Bubble */}
                <circle cx="60" cy="24" r="14" fill="#fbbf24" />
                <text
                  x="60"
                  y="30"
                  textAnchor="middle"
                  fill="#181c29"
                  fontSize="18"
                  fontWeight="900"
                >
                  ?
                </text>
                {/* Green Armchair */}
                <rect x="30" y="48" width="60" height="44" rx="14" fill="#00b853" />
                <rect x="20" y="64" width="16" height="32" rx="8" fill="#059669" />
                <rect x="84" y="64" width="16" height="32" rx="8" fill="#059669" />
                <rect x="28" y="80" width="64" height="18" rx="6" fill="#10b981" />
                <line x1="36" y1="98" x2="32" y2="112" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
                <line x1="84" y1="98" x2="88" y2="112" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </div>

            <h4 className="text-base font-extrabold text-white">
              Do you have other questions?
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Go to all questions in the{' '}
              <button
                type="button"
                onClick={() => onNavigatePage('faq')}
                className="text-[#00b853] underline font-bold cursor-pointer"
              >
                FAQ section
              </button>{' '}
              or{' '}
              <button
                type="button"
                onClick={() => onNavigatePage('contacts')}
                className="text-[#00b853] underline font-bold cursor-pointer"
              >
                contact us
              </button>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

// ============================================================================
// 2. DEDICATED ABOUT US PAGE (Matches 10:40 - 16:50 in user's video)
// ============================================================================
export const ChickenRoadAboutPage: React.FC<PublicPagesProps> = ({
  onOpenAuth,
  onOpenDemoAccount,
  onNavigatePage,
}) => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10 sm:py-14 space-y-16 sm:space-y-24">
      {/* 1. Flag on Hill with 2024 + Chicken Road Logo + About Us Intro */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* Flag Illustration with 2024 & Chicken Logo */}
        <div className="rounded-3xl bg-[#1c202e] border border-[#2a3045] p-8 flex flex-col items-center justify-center relative overflow-hidden min-h-[280px]">
          <div className="relative z-10 flex flex-col items-center">
            {/* Flag Pole & Flag with Chicken Mascot */}
            <div className="flex items-start">
              <div className="w-1.5 h-32 bg-slate-300 rounded-full" />
              <div className="px-4 py-2.5 rounded-r-xl bg-[#00b853] shadow-lg flex items-center gap-2 -mt-1">
                <ChickenLogo size="sm" showText={false} />
              </div>
            </div>
            {/* Green Mound */}
            <div className="w-56 h-12 rounded-t-full bg-gradient-to-b from-[#00b853]/40 to-transparent -mt-3" />
            <div className="mt-3 text-center">
              <span className="text-3xl sm:text-4xl font-black text-white tracking-tight block font-mono">
                2024
              </span>
              <button
                type="button"
                onClick={() => onNavigatePage('dashboard')}
                className="mt-1 inline-flex items-center gap-2 cursor-pointer"
              >
                <ChickenLogo size="sm" showText={true} />
              </button>
            </div>
          </div>
        </div>

        {/* About Us Copy */}
        <div className="space-y-4">
          <h1 className="text-3xl sm:text-4xl font-black text-white font-['Outfit']">
            About us
          </h1>
          <p className="text-sm sm:text-base font-extrabold text-amber-400">
            MONKEY ROAD CROSS — it is a new level betting platform.
          </p>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Our team launched the project in 2024, and has already managed to declare itself as a leader in interactive multiplier betting. Each of our developers is a specialist of the highest level with many years of experience. Some of them gave more than 10 years of their life to upgrade their development skills, and the team&apos;s total experience is 200 years. This experience helped us to find the best mechanisms to create a modern Monkey Road Cross betting platform.
          </p>
        </div>
      </section>

      {/* 2. We want everyone to be able to fulfill their desires and opportunities */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Outfit']">
            We want everyone to be able to fulfill their desires and opportunities.
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Our team has created not just another project for players. First of all, we developed a platform for the widest possible audience — for people who want to learn how to use multiplier betting modes and develop their bankroll management skills.
          </p>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Speaking of gameplay, MONKEY ROAD CROSS provides 4 distinct difficulty modes (Easy, Medium, Hard, Hardcore) and up to 25 multiplier lanes so that you can bet and win the way you like. Choose your stake from $1 to $200, cross safe sewer grates, and cash out instant crypto winnings in USDT, BTC, BNB, or LTC.
          </p>
        </div>

        {/* Monkey Mascot & Multipliers Badge */}
        <div className="rounded-3xl bg-[#1c202e] border border-[#2a3045] p-8 flex flex-col items-center justify-center space-y-4 relative overflow-hidden">
          <div className="px-4 py-1.5 rounded-full bg-[#2d7ef7] text-white font-black text-sm shadow-md">
            62,000x+ Max Multiplier
          </div>
          <img
            src={monkeyBannerImg}
            alt="Monkey Road Cross"
            referrerPolicy="no-referrer"
            className="w-full max-w-xs rounded-2xl border-2 border-amber-400/50 shadow-xl object-cover"
          />
        </div>
      </section>

      {/* 3. A modern platform for modern people (4 Feature Cards) */}
      <section className="space-y-8">
        <h2 className="text-2xl sm:text-3xl font-black text-white text-center font-['Outfit']">
          A modern platform for modern people
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-3">
            <span className="text-amber-400 font-black text-sm">01 • Premium Quality</span>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              The main advantage of MONKEY ROAD CROSS is its premium quality in everything and there is no exception. Transparency of the platform, advanced provably fair technologies, and attractive conditions for participants — all this makes us unique.
            </p>
          </div>

          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-3">
            <span className="text-[#00b853] font-black text-sm">02 • Instant Multipliers</span>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Thanks to direct crypto payment rails, we have achieved complete control over betting payouts by the client. You can always check all the multipliers and live wins in person!
            </p>
          </div>

          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-3">
            <span className="text-sky-400 font-black text-sm">03 • Lightning-Fast Speed</span>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Working to create a comfortable environment for all users of the platform, we have implemented the best functionality in terms of bankroll management. The lightning-fast speed of jumping lanes and cashing out is what creates comfort of working with the platform.
            </p>
          </div>

          <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-3">
            <span className="text-pink-400 font-black text-sm">04 • 24/7 Support Staff</span>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Our support service deserves special attention. Each of the support staff members is a fan of their job. 24/7 lightning-fast feedback and a sincere desire to help — that is why we are ahead of alternative platforms. We are doing everything for your comfortable pastime.
            </p>
          </div>
        </div>
      </section>

      {/* 4. How does the platform work? (4 simple steps) */}
      <section className="space-y-8">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Outfit']">
            How does the platform work?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">4 simple steps</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'We choose',
              sub: 'Monkey Road Cross difficulty mode (Easy, Medium, Hard, Hardcore)',
              badge: '🐵 Hard Mode',
            },
            {
              title: 'Set Stake',
              sub: 'the size of the bet ($1 to $200) and start the round',
              badge: '💵 Bet $10',
            },
            {
              title: 'We jump',
              sub: 'across the road lanes as multipliers climb higher',
              badge: '🚧 1.18x → 2.95x',
            },
            {
              title: 'We get',
              sub: 'instant Cash Out winnings credited to your balance',
              badge: '💰 Cash Out Win',
            },
          ].map((s) => (
            <div
              key={s.title}
              className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-3 text-center"
            >
              <div className="inline-block px-3 py-1 rounded-lg bg-[#252a3a] text-amber-400 font-extrabold text-xs">
                {s.badge}
              </div>
              <h3 className="text-lg font-extrabold text-white">{s.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{s.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Quote Card + CHICKEN ROAD: while others doubt, you act! */}
      <section className="rounded-3xl bg-[#1c202e] border border-[#2a3045] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <div className="text-4xl font-black text-slate-600 leading-none">“</div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            The problem is that traditional online games are often opaque or complicated for an ordinary player. Complex rules and slow payouts make it hard to enjoy. Therefore, we are making a transparent, fast-paced public Monkey Road Cross multiplier betting platform for everyone.
          </p>
        </div>

        <div className="space-y-4 flex flex-col items-center lg:items-end">
          <div className="px-6 py-4 rounded-2xl bg-[#00b853] text-white font-black text-base sm:text-lg shadow-xl text-center">
            MONKEY ROAD CROSS: while others doubt, you act!
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            <span className="px-3 py-1 rounded-lg bg-[#252a3a] border border-amber-400/40 text-amber-400 font-mono text-xs font-bold">
              🐵 Lane 1: 1.18x
            </span>
            <span className="px-3 py-1 rounded-lg bg-[#252a3a] border border-amber-400/40 text-amber-400 font-mono text-xs font-bold">
              🚧 Lane 2: 1.46x
            </span>
            <span className="px-3 py-1 rounded-lg bg-[#00b853]/20 border border-[#00b853]/40 text-[#00b853] font-mono text-xs font-bold">
              ✓ Cash Out: +$295.00
            </span>
          </div>
        </div>
      </section>

      {/* 6. Any doubts? Practice without risk with a demo account */}
      <section className="rounded-3xl bg-[#1c202e] border border-[#2a3045] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Laptop & Phone Frame showing Monkey Road Cross */}
        <div className="relative flex items-center justify-center py-4">
          {/* Desktop / Laptop Screen */}
          <div className="w-full max-w-md rounded-2xl bg-[#11141f] border-4 border-slate-700 p-2 shadow-2xl">
            <img
              src={monkeyBannerImg}
              alt="Monkey Road Cross on Desktop and Phone"
              referrerPolicy="no-referrer"
              className="w-full h-48 object-cover rounded-xl"
            />
          </div>
          {/* Overlapping Mobile Screen */}
          <div className="w-28 sm:w-32 rounded-2xl bg-[#2b2c30] border-4 border-slate-600 p-1.5 shadow-2xl -ml-10 mt-12 z-10">
            <img
              src={monkeyBannerImg}
              alt="Monkey Road Cross Mobile"
              referrerPolicy="no-referrer"
              className="w-full h-36 object-cover rounded-lg"
            />
            <div className="mt-1 py-1 rounded bg-[#32b850] text-white font-black text-[9px] text-center">
              PLAY NOW
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-2xl sm:text-3xl font-black text-white font-['Outfit']">
            Any doubts?
            <span className="block text-amber-400">
              Practice without risk with a demo account.
            </span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            We are open to our visitors. Therefore, if you have distrust and want to test our Monkey Road Cross betting platform first, we hasten to reassure you. On our site you can use a demo account. It has nothing to do with real money. So you can safely and without risk test the mechanism of the platform. MONKEY ROAD CROSS: while others doubt, you act!
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenDemoAccount}
              className="px-7 py-3.5 rounded-xl bg-[#252a3a] hover:bg-[#32394f] border border-[#3d4663] text-white font-extrabold text-sm transition-colors cursor-pointer"
            >
              Demo account
            </button>
          </div>
        </div>
      </section>

      {/* 7. Bottom CTA Card */}
      <section className="rounded-3xl bg-gradient-to-r from-[#1c202e] via-[#222738] to-[#1c202e] border border-[#2f364d] p-8 sm:p-12 text-center space-y-6 shadow-2xl">
        <h3 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] max-w-lg mx-auto">
          Monkey Road Cross: Innovation Platform for Multiplier Betting
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="px-7 py-3.5 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-sm shadow-lg shadow-[#00b853]/25 cursor-pointer"
          >
            Open real account
          </button>
          <button
            type="button"
            onClick={onOpenDemoAccount}
            className="px-7 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-sm shadow-lg cursor-pointer"
          >
            Demo account
          </button>
        </div>
      </section>
    </div>
  );
};

// ============================================================================
// 3. DEDICATED FAQ PAGE (Matches 17:15 - 19:20 in user's video)
// 5 General Questions, 5 Financial Questions ($10 min deposit/withdraw), 4 Verification
// ============================================================================
export const ChickenRoadFaqPage: React.FC = () => {
  const [openKey, setOpenKey] = useState<string | null>('gen-0');

  const generalQuestions = [
    {
      q: 'What is the Monkey Road Cross betting platform?',
      a: 'Monkey Road Cross is an interactive multiplier betting game where you guide the monkey across up to 25 road lanes. Every safe lane multiplies your stake, and you can press Cash Out after any lane to collect your payout immediately.',
    },
    {
      q: 'What are the difficulty modes in Monkey Road Cross?',
      a: 'There are 4 difficulty modes: Easy (slow traffic, high survival), Medium (balanced multipliers up to 3,500x), Hard (fast traffic with multipliers starting at 1.18x up to 62,162x), and Hardcore (extreme multipliers up to 3,608,855x).',
    },
    {
      q: 'What is the gist of Monkey Road Cross multiplier betting?',
      a: 'You place a bet between $1 and $200 and tap Play. On each safe jump onto a sewer manhole, a roadblock barrier drops to stop oncoming cars and your payout increases. If you Cash Out before a car hits the monkey, you win Stake × Active Multiplier.',
    },
    {
      q: 'How to quickly learn how to win on Monkey Road Cross?',
      a: 'Use the free $10,000 Demo Account to practice different difficulty levels and cash-out targets risk-free before switching to your Live Account.',
    },
    {
      q: 'At what expense does the company pay winnings in case of successful Cash Out?',
      a: 'All payouts are backed by our automated liquidity pool and provably fair multiplier engine, ensuring instant settlement to your Live Account balance.',
    },
  ];

  const financialQuestions = [
    {
      q: 'What determines profit size on Monkey Road Cross?',
      a: 'Your profit size is determined by your bet amount ($1 to $200) multiplied by the lane multiplier where you press Cash Out (for example, a $10 bet cashed out at 2.31x pays $23.10).',
    },
    {
      q: 'How can I calculate the profit for a bet?',
      a: 'Your exact payout is always shown live on the yellow CASH OUT button during every step of the round (Bet Amount × Current Lane Multiplier).',
    },
    {
      q: 'What is the minimum deposit amount?',
      a: 'The minimum deposit amount on Monkey Road Cross is 10 USD ($10.00). You can deposit using USDT (TRC-20), Bitcoin (BTC), Binance (BEP-20), or Litecoin (LTC).',
    },
    {
      q: 'How to withdraw money from the account and what is the minimum withdrawal?',
      a: 'Open the three-dots menu in the top right, select Withdrawal, choose your cryptocurrency, enter your wallet address, and submit. The minimum withdrawal amount is 10 USD ($10.00).',
    },
    {
      q: 'Are there any fees for depositing or withdrawing funds from the account?',
      a: 'No. Monkey Road Cross does not charge any commission or fee ($0.00 fee) on deposits or withdrawals.',
    },
  ];

  const verificationQuestions = [
    {
      q: 'What data is required to register on the Monkey Road Cross website?',
      a: 'To register, simply select your country of residence, preferred currency, enter your email address, and create a password.',
    },
    {
      q: 'Is it possible to indicate other people’s data when registering on the website?',
      a: 'No. You must register using your own accurate email address and confirm that you are 18 years of age or older.',
    },
    {
      q: 'How to understand that I need to go through account verification?',
      a: 'Standard crypto deposits and withdrawals do not require complex document uploads. If email verification is required for security, you will receive a notification in your account settings.',
    },
    {
      q: 'What if I made a mistake in my email when registering an account?',
      a: 'You can update your email address anytime inside Account Settings from the top-right menu or contact our 24/7 Support team.',
    },
  ];

  const toggle = (key: string) => setOpenKey((prev) => (prev === key ? null : key));

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14 space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-black text-white font-['Outfit']">
          FAQ
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Here you will find answers to frequently asked questions about Monkey Road Cross betting.
        </p>
      </div>

      {/* Category 1: General questions (5 items) */}
      <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-[#2a3045]">
          <HelpCircle className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-extrabold text-white">General questions</h2>
        </div>
        <div className="divide-y divide-[#2a3045]">
          {generalQuestions.map((item, idx) => {
            const key = `gen-${idx}`;
            const isOpen = openKey === key;
            return (
              <div key={key} className="py-3.5">
                <button
                  type="button"
                  onClick={() => toggle(key)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-100">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#00b853]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Category 2: Financial questions (5 items) */}
      <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-[#2a3045]">
          <Wallet className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-extrabold text-white">Financial questions</h2>
        </div>
        <div className="divide-y divide-[#2a3045]">
          {financialQuestions.map((item, idx) => {
            const key = `fin-${idx}`;
            const isOpen = openKey === key;
            return (
              <div key={key} className="py-3.5">
                <button
                  type="button"
                  onClick={() => toggle(key)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-100">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#00b853]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Category 3: Registration and Verification (4 items) */}
      <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-[#2a3045]">
          <ShieldCheck className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-extrabold text-white">Registration and Verification</h2>
        </div>
        <div className="divide-y divide-[#2a3045]">
          {verificationQuestions.map((item, idx) => {
            const key = `ver-${idx}`;
            const isOpen = openKey === key;
            return (
              <div key={key} className="py-3.5">
                <button
                  type="button"
                  onClick={() => toggle(key)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-100">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#00b853]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. DEDICATED CONTACTS PAGE (Accessible from Footer & FAQ)
// ============================================================================
export const ChickenRoadContactsPage: React.FC<{ onOpenSupport: () => void }> = ({
  onOpenSupport,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-black text-white font-['Outfit']">
          Contacts
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Our 24/7 Monkey Road Cross support specialists are always ready to help you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-[#00b853] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-extrabold text-white">24/7 Live Support Desk</h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Need help with a USDT (TRC-20) deposit, withdrawal, or Monkey Road Cross round? Chat directly with our support desk.
          </p>
          <button
            type="button"
            onClick={onOpenSupport}
            className="px-5 py-2.5 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-xs cursor-pointer"
          >
            Submit a request
          </button>
        </div>

        <div className="rounded-2xl bg-[#1c202e] border border-[#2a3045] p-6 space-y-4">
          <div className="w-11 h-11 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-extrabold text-white">Official Email Support</h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            For account verification, payment inquiries, and general questions:
          </p>
          <div className="font-mono text-sm font-bold text-amber-400">
            support@monkeyroadcross.io
          </div>
        </div>
      </div>
    </div>
  );
};
