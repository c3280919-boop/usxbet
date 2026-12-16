import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  X,
  Globe,
  RotateCcw,
  MoreVertical,
  ArrowDownToLine,
  ArrowUpFromLine,
  Settings,
  LogOut,
  Clock,
  Headphones,
  Check,
} from 'lucide-react';
import { UserProfile, AccountMode } from '../types';
import { ChickenLogo } from './ChickenLogo';

export type PublicPage = 'dashboard' | 'about' | 'faq' | 'reviews' | 'contacts' | 'auth' | 'deposit' | 'withdraw' | 'chicken-road';

interface NavbarProps {
  user: UserProfile;
  activePage: PublicPage;
  onToggleAccountMode: (mode: AccountMode) => void;
  onResetDemoBalance: (customAmount?: number) => void;
  onNavigatePage: (page: PublicPage) => void;
  onOpenDemoAccount: () => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenSupport: () => void;
  onOpenHistory: () => void;
  onOpenProfile: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
}

const WORLD_LANGUAGES = [
  'English',
  'العربية (Arabic)',
  'اردو (Urdu)',
  'हिन्दी (Hindi)',
  'Español (Spanish)',
  'Português (Portuguese)',
  'Français (French)',
  'Deutsch (German)',
  'Русский (Russian)',
  'Türkçe (Turkish)',
  'Bahasa Indonesia',
  'Tiếng Việt',
  'ไทย (Thai)',
  '中文 (Chinese)',
  '日本語 (Japanese)',
  '한국어 (Korean)',
];

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activePage,
  onToggleAccountMode,
  onResetDemoBalance,
  onNavigatePage,
  onOpenDemoAccount,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenSupport,
  onOpenHistory,
  onOpenProfile,
  onOpenAuth,
  onLogout,
}) => {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isBalanceDropdownOpen, setIsBalanceDropdownOpen] = useState(false);
  const [isThreeDotsOpen, setIsThreeDotsOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState('English');
  const [isEditingDemo, setIsEditingDemo] = useState(false);
  const [customDemoInput, setCustomDemoInput] = useState('10000');

  const balanceRef = useRef<HTMLDivElement | null>(null);
  const dotsRef = useRef<HTMLDivElement | null>(null);

  const isDemo = user.accountMode === 'demo';
  const displayedBalance = isDemo
    ? user.demoBalance
    : user.balance + user.bonusBalance;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (balanceRef.current && !balanceRef.current.contains(e.target as Node)) {
        setIsBalanceDropdownOpen(false);
        setIsEditingDemo(false);
      }
      if (dotsRef.current && !dotsRef.current.contains(e.target as Node)) {
        setIsThreeDotsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#181c29]/95 backdrop-blur-md border-b border-[#252a3a]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Left: Chicken Mascot Logo + CHICKEN ROAD */}
        <button
          type="button"
          onClick={() => {
            setIsMobileNavOpen(false);
            if (user.isLoggedIn) {
              onNavigatePage('chicken-road');
            } else {
              onNavigatePage('dashboard');
            }
          }}
          className="flex items-center gap-2 text-left cursor-pointer focus:outline-none group shrink-0"
          title={user.isLoggedIn ? 'Return to Monkey Road Cross Game' : 'Monkey Road Cross — Home'}
        >
          <ChickenLogo
            size="md"
            showText={true}
            hideTextOnMobile={user.isLoggedIn}
          />
        </button>

        {/* Center Desktop Navigation Links (Only shown when NOT logged in) */}
        {!user.isLoggedIn && (
          <nav className="hidden md:flex items-center gap-7">
            <button
              type="button"
              onClick={onOpenDemoAccount}
              className="text-sm font-bold text-slate-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Demo account
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('about')}
              className={`text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'about' ? 'text-[#00b853]' : 'text-slate-200 hover:text-white'
              }`}
            >
              About us
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('faq')}
              className={`text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'faq' ? 'text-[#00b853]' : 'text-slate-200 hover:text-white'
              }`}
            >
              FAQ
            </button>
          </nav>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!user.isLoggedIn ? (
            /* ================================================================= */
            /* UNAUTHENTICATED HEADER: Log in | Sign up | Two-Line Menu (=)      */
            /* ================================================================= */
            <>
              <button
                type="button"
                onClick={() => {
                  setIsMobileNavOpen(false);
                  onOpenAuth('login');
                }}
                className="px-2.5 sm:px-4 py-2 rounded-lg bg-[#252a3a] hover:bg-[#30374c] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Log in
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileNavOpen(false);
                  onOpenAuth('signup');
                }}
                className="px-2.5 sm:px-4 py-2 rounded-lg bg-[#00b853] hover:bg-[#00c95a] text-white font-bold text-xs sm:text-sm transition-colors shadow-md shadow-[#00b853]/20 cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign up
              </button>

              {/* Two-Line (=) Menu Icon (Exact match to reference site at 06:00 & 10:15) */}
              <button
                type="button"
                onClick={() => setIsMobileNavOpen((prev) => !prev)}
                className="p-1.5 sm:p-2 rounded-lg text-slate-200 hover:text-white hover:bg-[#252a3a] transition-colors cursor-pointer shrink-0"
                aria-label="Open menu"
              >
                {isMobileNavOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <div className="w-6 h-5 flex flex-col justify-center gap-1.5 items-center">
                    <span className="w-5 h-[2.5px] bg-white rounded-full block" />
                    <span className="w-5 h-[2.5px] bg-white rounded-full block" />
                  </div>
                )}
              </button>
            </>
          ) : (
            /* ================================================================= */
            /* LOGGED-IN HEADER: Balance Switcher Dropdown | Deposit | 3-Dots    */
            /* ================================================================= */
            <>
              {/* Account Balance Dropdown (Clicking reveals Live Account & Demo Account) */}
              <div className="relative" ref={balanceRef}>
                <button
                  type="button"
                  onClick={() => setIsBalanceDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#252a3a] hover:bg-[#2e3448] border border-[#343b52] transition-colors cursor-pointer"
                >
                  <span className="text-amber-400 text-xs">✈</span>
                  <div className="text-left leading-tight">
                    <span
                      className={`block text-[9px] font-black uppercase tracking-wider ${
                        isDemo ? 'text-amber-400' : 'text-[#00b853]'
                      }`}
                    >
                      {isDemo ? 'DEMO' : 'LIVE'}
                    </span>
                    <span className="block text-xs sm:text-sm font-extrabold text-white font-mono">
                      ${displayedBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-300 transition-transform ${
                      isBalanceDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Live / Demo Dropdown Box (Strictly Live Account + Demo Account) */}
                {isBalanceDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-68 rounded-xl bg-[#1c202e] border border-[#2f364d] shadow-2xl p-3 z-50 space-y-2">
                    {/* Option 1: Live Account */}
                    <div
                      onClick={() => {
                        onToggleAccountMode('live');
                        setIsBalanceDropdownOpen(false);
                      }}
                      className={`p-3 rounded-lg border transition-colors cursor-pointer flex items-center justify-between ${
                        !isDemo
                          ? 'bg-[#252a3a] border-[#00b853]'
                          : 'bg-[#171a26] border-[#292f42] hover:bg-[#212636]'
                      }`}
                    >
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

                    {/* Option 2: Demo Account with Refill & Custom Adjust */}
                    <div
                      onClick={() => {
                        onToggleAccountMode('demo');
                      }}
                      className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                        isDemo
                          ? 'bg-[#252a3a] border-amber-400'
                          : 'bg-[#171a26] border-[#292f42] hover:bg-[#212636]'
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
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCustomDemoInput(String(Math.floor(user.demoBalance)));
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
                            value={customDemoInput}
                            onChange={(e) => setCustomDemoInput(e.target.value)}
                            className="w-full px-2.5 py-1 rounded bg-[#141722] border border-[#3a425e] text-white font-mono text-xs focus:outline-none"
                            placeholder="10000"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const val = Math.max(10, parseFloat(customDemoInput) || 10000);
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
                onClick={onOpenDeposit}
                className="px-3.5 sm:px-4 py-2 rounded-lg bg-[#00b853] hover:bg-[#00c95a] text-white font-bold text-xs sm:text-sm transition-colors shadow-md shadow-[#00b853]/20 cursor-pointer"
              >
                Deposit
              </button>

              {/* Three-Dots (⋮) Menu Button */}
              <div className="relative" ref={dotsRef}>
                <button
                  type="button"
                  onClick={() => setIsThreeDotsOpen((prev) => !prev)}
                  className="p-2 rounded-lg bg-[#252a3a] hover:bg-[#30374c] text-slate-200 hover:text-white transition-colors cursor-pointer"
                  aria-label="Account Menu"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>

                {isThreeDotsOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#1c202e] border border-[#2f364d] shadow-2xl p-2 z-50 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsThreeDotsOpen(false);
                        onOpenDeposit();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-slate-200 hover:text-white hover:bg-[#252a3a] cursor-pointer text-left"
                    >
                      <ArrowDownToLine className="w-4 h-4 text-[#00b853]" />
                      <span>Deposit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsThreeDotsOpen(false);
                        onOpenWithdraw();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-slate-200 hover:text-white hover:bg-[#252a3a] cursor-pointer text-left"
                    >
                      <ArrowUpFromLine className="w-4 h-4 text-cyan-400" />
                      <span>Withdrawal</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsThreeDotsOpen(false);
                        onOpenHistory();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-slate-200 hover:text-white hover:bg-[#252a3a] cursor-pointer text-left"
                    >
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span>Transactions</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsThreeDotsOpen(false);
                        onOpenProfile();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-slate-200 hover:text-white hover:bg-[#252a3a] cursor-pointer text-left"
                    >
                      <Settings className="w-4 h-4 text-indigo-400" />
                      <span>Account</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsThreeDotsOpen(false);
                        onOpenSupport();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-slate-200 hover:text-white hover:bg-[#252a3a] cursor-pointer text-left"
                    >
                      <Headphones className="w-4 h-4 text-pink-400" />
                      <span>Support 24/7</span>
                    </button>

                    <div className="pt-1 mt-1 border-t border-[#292f42]">
                      <button
                        type="button"
                        onClick={() => {
                          setIsThreeDotsOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-red-400 hover:bg-red-950/40 cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* QUOTEX-STYLE MOBILE OVERLAY MENU (Demo account | About us | FAQ | Lang)   */}
      {/* Matches 10:15 & 27:45 in user's video                                     */}
      {/* ========================================================================= */}
      {isMobileNavOpen && (
        <div className="w-full bg-[#1c202e] border-b border-[#2c3347] px-5 py-6 shadow-2xl animate-fade-in">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* 3 Primary Navigation Items (No Blog!) */}
            <div className="flex flex-col space-y-4">
              <button
                type="button"
                onClick={() => {
                  setIsMobileNavOpen(false);
                  onOpenDemoAccount();
                }}
                className="text-left text-base font-bold text-white hover:text-[#00b853] transition-colors cursor-pointer"
              >
                Demo account
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileNavOpen(false);
                  onNavigatePage('about');
                }}
                className="text-left text-base font-bold text-white hover:text-[#00b853] transition-colors cursor-pointer"
              >
                About us
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileNavOpen(false);
                  onNavigatePage('faq');
                }}
                className="text-left text-base font-bold text-white hover:text-[#00b853] transition-colors cursor-pointer"
              >
                FAQ
              </button>
            </div>

            <div className="border-t border-[#2c3347] pt-5 flex flex-wrap items-center justify-between gap-4">
              {/* Language Selector Dropdown (All languages listed, English active) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsLangOpen((p) => !p)}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#252a3a] text-slate-200 hover:text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-slate-300" />
                  <span>{selectedLang}</span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {isLangOpen && (
                  <div className="absolute left-0 mt-2 w-52 max-h-60 overflow-y-auto rounded-xl bg-[#141722] border border-[#2f364d] shadow-2xl p-1.5 z-50">
                    {WORLD_LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => {
                          setSelectedLang('English');
                          setIsLangOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold text-slate-200 hover:bg-[#252a3a] cursor-pointer text-left"
                      >
                        <span>{lang}</span>
                        {lang === 'English' && <Check className="w-3.5 h-3.5 text-[#00b853]" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Log in & Sign up Buttons at bottom of menu */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileNavOpen(false);
                    onOpenAuth('signup');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#00b853] hover:bg-[#00c95a] text-white font-bold text-xs sm:text-sm cursor-pointer"
                >
                  Sign up
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileNavOpen(false);
                    onOpenAuth('login');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#252a3a] hover:bg-[#32394f] text-white font-bold text-xs sm:text-sm cursor-pointer"
                >
                  Log in
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
