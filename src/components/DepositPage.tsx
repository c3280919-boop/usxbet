import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Copy,
  CheckCircle,
  AlertTriangle,
  Info,
  ArrowLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  User,
  Camera,
  Lock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { CryptoOption, UserProfile, TransactionRecord } from '../types';
import { validateWithdrawal } from '../game/bettingRules';
import { sounds } from '../utils/audio';

export type AccountCenterTab = 'deposit' | 'withdraw' | 'transactions' | 'account';

interface DepositPageProps {
  initialTab?: AccountCenterTab;
  user: UserProfile;
  transactions: TransactionRecord[];
  onBackToGame: () => void;
  onDepositSubmitted: (
    depositAmount: number,
    bonusAmount: number,
    cryptoName: string,
    txHash: string
  ) => void;
  onWithdrawSuccess: (amount: number, address: string, currency: string) => void;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
}

const COUNTRIES_LIST = [
  'Pakistan', 'India', 'United States', 'United Kingdom', 'United Arab Emirates',
  'Saudi Arabia', 'Canada', 'Australia', 'Germany', 'France', 'Turkey',
  'Brazil', 'Indonesia', 'Malaysia', 'Bangladesh', 'Nigeria', 'South Africa',
  'Qatar', 'Kuwait', 'Oman', 'Bahrain', 'Italy', 'Spain', 'Japan', 'South Korea',
];

const CRYPTO_LIST: CryptoOption[] = [
  {
    id: 'usdt_trc20',
    name: 'USDT (TRC-20)',
    symbol: 'USDT',
    network: 'TRON (TRC-20)',
    address: 'TLgcmXrRMkcv6D9hMrRYXCjmBaxmHU2nJi',
    recommended: true,
    minDeposit: 10,
    confirmations: 'Instant (~1 min)',
    iconColor: 'bg-emerald-500 text-white',
  },
  {
    id: 'btc',
    name: 'Bitcoin (BTC)',
    symbol: 'BTC',
    network: 'Bitcoin Core',
    address: '1EWFUSUDt91JEwVbNPTbGvYjumHWxjxWwJ',
    minDeposit: 10,
    confirmations: '1 Confirmation',
    iconColor: 'bg-amber-500 text-white',
  },
  {
    id: 'binance_bep20',
    name: 'Binance (BEP-20)',
    symbol: 'BNB',
    network: 'BNB Smart Chain (BEP-20)',
    address: '0x80b4e524f43c7b054865b17d7faec1d0ab445c4d',
    minDeposit: 10,
    confirmations: 'Instant (~1 min)',
    iconColor: 'bg-yellow-500 text-black',
  },
  {
    id: 'ltc',
    name: 'Litecoin (LTC)',
    symbol: 'LTC',
    network: 'Litecoin Network',
    address: 'LiRuZXz2AeAd2PoUkWUkj4716PkddXr8nm',
    minDeposit: 10,
    confirmations: '2 Confirmations',
    iconColor: 'bg-sky-500 text-white',
  },
];

const PRESET_AMOUNTS = [10, 50, 100, 150, 200, 300, 500];

export const DepositPage: React.FC<DepositPageProps> = ({
  initialTab = 'deposit',
  user,
  transactions,
  onBackToGame,
  onDepositSubmitted,
  onWithdrawSuccess,
  onUpdateProfile,
}) => {
  const [activeTab, setActiveTab] = useState<AccountCenterTab>(initialTab);

  // Sync if prop changes
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // ================= DEPOSIT STATE =================
  const [country, setCountry] = useState(user.country || 'Pakistan');
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoOption>(CRYPTO_LIST[0]);
  const [step, setStep] = useState<'methods' | 'amount' | 'pay'>('amount');
  const [amountInput, setAmountInput] = useState<string>('100');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(86382);

  // ================= WITHDRAW STATE =================
  const [withdrawCurrency, setWithdrawCurrency] = useState<string>('USDT (TRC-20)');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('20');
  const [withdrawError, setWithdrawError] = useState<string>('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawSuccessMsg, setWithdrawSuccessMsg] = useState<string | null>(null);

  // ================= MY ACCOUNT (PERSONAL DATA & SECURITY) STATE =================
  const [nickname, setNickname] = useState(user.nickname || '#Player786');
  const [firstName, setFirstName] = useState(user.firstName || '');
  const [lastName, setLastName] = useState(user.lastName || '');
  const [dob, setDob] = useState(user.dob || '');
  const [emailInput, setEmailInput] = useState(user.email || '');
  const [profileCountry, setProfileCountry] = useState(user.country || 'Pakistan');
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityMsg, setSecurityMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = setInterval(() => {
      setSecondsLeft((p) => (p > 0 ? p - 1 : 86382));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const formatTimer = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const numericAmount = Math.max(10, parseFloat(amountInput) || 10);
  const totalBalance = user.balance + user.bonusBalance;

  const handleCopyAddress = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(selectedCrypto.address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  const handleCopyAmount = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(numericAmount.toFixed(2));
      setCopiedAmount(true);
      setTimeout(() => setCopiedAmount(false), 2000);
    }
  };

  const handleConfirmSent = (e: React.FormEvent) => {
    e.preventDefault();
    onDepositSubmitted(
      numericAmount,
      0,
      selectedCrypto.name,
      txHash.trim() || `tx_${Date.now()}`
    );
    setSubmitted(true);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError('');
    setWithdrawSuccessMsg(null);

    const numWithdraw = parseFloat(withdrawAmount) || 0;
    if (!withdrawAddress || withdrawAddress.trim().length < 8) {
      setWithdrawError('Please enter a valid destination crypto wallet address.');
      return;
    }

    const check = validateWithdrawal(totalBalance, numWithdraw, 10);
    if (!check.valid) {
      setWithdrawError(check.error || 'Minimum withdrawal amount is $10.00.');
      return;
    }

    setIsWithdrawing(true);
    sounds.playChip();

    setTimeout(() => {
      setIsWithdrawing(false);
      sounds.playWin();
      onWithdrawSuccess(numWithdraw, withdrawAddress.trim(), withdrawCurrency);
      setWithdrawSuccessMsg(
        `Withdrawal request for $${numWithdraw.toFixed(2)} (${withdrawCurrency}) submitted!`
      );
      setWithdrawAddress('');
    }, 900);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        onUpdateProfile({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePersonalData = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playChip();
    onUpdateProfile({
      nickname: nickname.trim() || '#Player786',
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      dob,
      email: emailInput.trim() || user.email,
      country: profileCountry,
      avatarUrl,
    });
    setProfileSavedMsg('Personal data saved successfully!');
    setTimeout(() => setProfileSavedMsg(null), 3000);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword) {
      setSecurityMsg({ text: 'Please enter your current password.', isError: true });
      return;
    }
    if (newPassword.length < 4) {
      setSecurityMsg({ text: 'New password must be at least 4 characters.', isError: true });
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecurityMsg({ text: 'New password and confirmation do not match.', isError: true });
      return;
    }
    sounds.playChip();
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSecurityMsg({ text: 'Password updated successfully!' });
    setTimeout(() => setSecurityMsg(null), 3000);
  };

  const withdrawalRequests = transactions.filter((t) => t.type === 'WITHDRAW');

  return (
    <div className="min-h-[88vh] w-full py-5 px-3 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* =================================================================== */}
        {/* QUOTEX-STYLE TOP SUB-NAVIGATION BAR                                 */}
        {/* Deposit | Withdrawal | Transactions | Account + 🐔 Chicken Road Game */}
        {/* =================================================================== */}
        <div className="rounded-xl bg-[#1c202e] border border-[#2d344b] p-2 sm:px-4 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-lg">
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('deposit')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'deposit'
                  ? 'bg-[#2a3147] text-white border-b-2 border-[#2d7ef7]'
                  : 'text-slate-400 hover:text-white hover:bg-[#23283b]'
              }`}
            >
              <ArrowDownToLine className="w-3.5 h-3.5 text-[#00b853]" />
              <span>Deposit</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('withdraw')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'withdraw'
                  ? 'bg-[#2a3147] text-white border-b-2 border-[#2d7ef7]'
                  : 'text-slate-400 hover:text-white hover:bg-[#23283b]'
              }`}
            >
              <ArrowUpFromLine className="w-3.5 h-3.5 text-cyan-400" />
              <span>Withdrawal</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('transactions')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'transactions'
                  ? 'bg-[#2a3147] text-white border-b-2 border-[#2d7ef7]'
                  : 'text-slate-400 hover:text-white hover:bg-[#23283b]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Transactions</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'account'
                  ? 'bg-[#2a3147] text-white border-b-2 border-[#2d7ef7]'
                  : 'text-slate-400 hover:text-white hover:bg-[#23283b]'
              }`}
            >
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>Account</span>
            </button>
          </div>

          {/* Right: Monkey Road Cross Game Button + Close X */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onBackToGame}
              className="px-3.5 py-2 rounded-lg bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer transition-colors"
              title="Return to Monkey Road Cross Game"
            >
              <span className="text-base leading-none">🐵</span>
              <span>Play Monkey Road Cross</span>
            </button>

            <button
              type="button"
              onClick={onBackToGame}
              className="p-2 rounded-lg bg-[#2d344b] hover:bg-[#39415c] text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Close and return to Monkey Road Cross"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* TAB 1: DEPOSIT                                                      */}
        {/* =================================================================== */}
        {activeTab === 'deposit' && (
          <div className="w-full max-w-lg mx-auto rounded-2xl bg-[#1c202e] border border-[#2d344b] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#222738] border-b border-[#2d344b] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {step !== 'methods' && (
                  <button
                    type="button"
                    onClick={() => setStep(step === 'pay' ? 'amount' : 'methods')}
                    className="p-1 rounded-lg hover:bg-[#2d344b] text-slate-300 hover:text-white cursor-pointer"
                    title="Back"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  {step === 'pay'
                    ? `Deposit $${numericAmount.toFixed(2)} via ${selectedCrypto.name}`
                    : 'Deposit'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onBackToGame}
                className="p-1.5 rounded-lg bg-[#2d344b] hover:bg-[#39415c] text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {step === 'methods' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5">
                      Country
                    </label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm font-semibold focus:outline-none"
                    >
                      {COUNTRIES_LIST.map((c) => (
                        <option key={c} value={c} className="bg-[#151824]">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Cryptocurrencies
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {CRYPTO_LIST.map((crypto) => (
                        <button
                          key={crypto.id}
                          type="button"
                          onClick={() => {
                            setSelectedCrypto(crypto);
                            setStep('amount');
                          }}
                          className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                            selectedCrypto.id === crypto.id
                              ? 'bg-[#252b3d] border-[#2d7ef7]'
                              : 'bg-[#161925] border-[#2a3045] hover:bg-[#222738]'
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${crypto.iconColor}`}
                          >
                            {crypto.symbol}
                          </div>
                          <div>
                            <div className="text-sm font-extrabold text-white">{crypto.name}</div>
                            <div className="text-[11px] text-slate-400">Min: $10.00</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 'amount' && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-white text-slate-900 p-4 flex items-center justify-between gap-3 shadow-md">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${selectedCrypto.iconColor}`}
                        >
                          {selectedCrypto.symbol[0]}
                        </span>
                        <span className="font-extrabold text-sm text-slate-900">
                          {selectedCrypto.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep('methods')}
                        className="text-[11px] font-bold text-[#2d7ef7] hover:underline uppercase cursor-pointer"
                      >
                        Change
                      </button>
                    </div>

                    <div className="text-right text-xs space-y-0.5 border-l border-slate-200 pl-4">
                      <div className="text-slate-500">
                        Min amount: <strong className="text-slate-900">$10.00</strong>
                      </div>
                      <div className="text-slate-500">
                        Max amount: <strong className="text-slate-900">$10,000.00</strong>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5 text-xs text-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Minimum amount — <strong>10 $</strong>. Smaller payments won&apos;t be credited.
                    </span>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300">
                      Amount (USD)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="10"
                        max="10000"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-[#151824] border border-[#2f364d] text-white font-mono font-bold text-base focus:outline-none focus:border-[#2d7ef7]"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                        $
                      </span>
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 pt-1">
                      {PRESET_AMOUNTS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setAmountInput(String(amt))}
                          className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                            Number(amountInput) === amt
                              ? 'bg-[#2d7ef7] border-[#2d7ef7] text-white'
                              : 'bg-[#252a3a] border-[#32394f] text-slate-200 hover:bg-[#2f354a]'
                          }`}
                        >
                          {amt} $
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#161925] border border-[#2a3045] flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300">Bonus Code</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-black uppercase">
                      Coming Soon
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400 font-semibold">You will receive:</span>
                    <span className="text-base font-black text-white font-mono">
                      ${numericAmount.toFixed(2)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (numericAmount < 10) {
                        setAmountInput('10');
                      }
                      setStep('pay');
                    }}
                    className="w-full py-3.5 rounded-xl bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-extrabold text-sm shadow-lg shadow-[#2d7ef7]/25 transition-all cursor-pointer"
                  >
                    Proceed to Pay
                  </button>
                </div>
              )}

              {step === 'pay' && (
                <div className="space-y-4">
                  <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-600/40 flex items-start gap-2.5 text-xs text-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      Only send <strong>{selectedCrypto.name}</strong> on the{' '}
                      <strong>{selectedCrypto.network}</strong> network. Do not send other coins — they will be lost.
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-blue-950/50 border border-blue-500/30 flex items-center gap-2.5 text-xs text-blue-200">
                    <Info className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>Make sure your payment covers network fees.</span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#151824] border border-[#2d344b] space-y-2 text-center">
                    <p className="text-xs text-slate-300">
                      To complete the payment transfer{' '}
                      <strong className="text-white">{numericAmount.toFixed(2)} USD</strong> to address:
                    </p>
                    <div className="p-3 rounded-lg bg-[#0f111a] border border-[#252a3a] font-mono text-xs sm:text-sm font-bold text-amber-300 break-all select-all">
                      {selectedCrypto.address}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleCopyAmount}
                      className="py-3 px-4 rounded-xl bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                    >
                      {copiedAmount ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy amount</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="py-3 px-4 rounded-xl bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                    >
                      {copiedAddress ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Address</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="text-center text-xs text-slate-400 font-mono pt-1">
                    Time remaining: <span className="text-white font-bold">{formatTimer(secondsLeft)}</span>
                  </div>

                  {!submitted ? (
                    <form onSubmit={handleConfirmSent} className="pt-3 border-t border-[#2a3045] space-y-2.5">
                      <input
                        type="text"
                        value={txHash}
                        onChange={(e) => setTxHash(e.target.value)}
                        placeholder="Paste Transaction Hash / TXID after sending (optional)"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-xs font-mono focus:outline-none focus:border-[#00b853]"
                      />
                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-extrabold text-xs cursor-pointer"
                      >
                        I Have Sent Payment
                      </button>
                    </form>
                  ) : (
                    <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-center space-y-2">
                      <div className="text-xs font-bold text-emerald-300">
                        Payment notification received! Your transaction is now listed under Transactions.
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab('transactions')}
                          className="px-4 py-1.5 rounded-lg bg-[#2d7ef7] text-white font-bold text-xs cursor-pointer"
                        >
                          View Transactions
                        </button>
                        <button
                          type="button"
                          onClick={onBackToGame}
                          className="px-4 py-1.5 rounded-lg bg-[#00b853] text-white font-bold text-xs cursor-pointer"
                        >
                          Return to Game
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: WITHDRAWAL (Quotex-Style Account Summary + Latest Requests)  */}
        {/* =================================================================== */}
        {activeTab === 'withdraw' && (
          <div className="rounded-2xl bg-[#1c202e] border border-[#2d344b] shadow-2xl p-5 sm:p-6 space-y-6">
            {/* Top Summary Metrics Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-5 border-b border-[#2d344b]">
              <div className="p-4 rounded-xl bg-[#151824] border border-[#292f42]">
                <span className="text-xs text-slate-400 block">In the account:</span>
                <span className="text-xl font-black text-white font-mono mt-0.5 block">
                  {totalBalance.toFixed(2)} $
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#151824] border border-[#292f42]">
                <span className="text-xs text-slate-400 block">Available for withdrawal:</span>
                <span className="text-xl font-black text-[#00b853] font-mono mt-0.5 block">
                  {totalBalance.toFixed(2)} $
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#151824] border border-[#292f42]">
                <span className="text-xs text-slate-400 block">Minimum withdrawal amount:</span>
                <span className="text-xl font-black text-amber-400 font-mono mt-0.5 block">
                  10.00 $
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left 7 cols: Withdrawal Form */}
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-base font-extrabold text-white">Withdrawal</h3>

                {withdrawError && (
                  <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-700/70 text-red-200 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{withdrawError}</span>
                  </div>
                )}

                {withdrawSuccessMsg && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-600/70 text-emerald-200 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{withdrawSuccessMsg}</span>
                  </div>
                )}

                <form onSubmit={handleWithdrawSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5">
                      Payment method
                    </label>
                    <select
                      value={withdrawCurrency}
                      onChange={(e) => setWithdrawCurrency(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm font-bold focus:outline-none focus:border-[#2d7ef7]"
                    >
                      {CRYPTO_LIST.map((c) => (
                        <option key={c.id} value={c.name} className="bg-[#151824]">
                          {c.name} — {c.network}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-400">
                        Amount (USD)
                      </label>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setWithdrawAmount('10')}
                          className="px-2 py-0.5 rounded bg-[#252a3a] text-[11px] font-bold text-slate-300 hover:text-white cursor-pointer"
                        >
                          Min $10
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setWithdrawAmount(Math.max(10, totalBalance).toFixed(2))
                          }
                          className="px-2 py-0.5 rounded bg-[#252a3a] text-[11px] font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                        >
                          Max
                        </button>
                      </div>
                    </div>
                    <input
                      type="number"
                      min="10"
                      step="0.01"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-[#151824] border border-[#2d344b] text-white font-mono text-sm font-bold focus:outline-none focus:border-[#2d7ef7]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5">
                      Purse / Destination Wallet Address ({withdrawCurrency})
                    </label>
                    <input
                      type="text"
                      value={withdrawAddress}
                      onChange={(e) => setWithdrawAddress(e.target.value)}
                      placeholder="Enter your crypto wallet address..."
                      className="w-full px-3.5 py-3 rounded-xl bg-[#151824] border border-[#2d344b] text-white font-mono text-xs sm:text-sm focus:outline-none focus:border-[#2d7ef7]"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isWithdrawing}
                    className="px-6 py-3 rounded-xl bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-extrabold text-sm shadow-lg shadow-[#2d7ef7]/25 cursor-pointer disabled:opacity-50"
                  >
                    {isWithdrawing ? 'Processing...' : 'Confirm'}
                  </button>
                </form>
              </div>

              {/* Right 5 cols: Latest Requests (Withdrawal History) */}
              <div className="lg:col-span-5 space-y-4 border-t lg:border-t-0 lg:border-l border-[#2d344b] pt-4 lg:pt-0 lg:pl-6">
                <h3 className="text-base font-extrabold text-white">Latest requests</h3>

                {withdrawalRequests.length === 0 ? (
                  <div className="p-6 rounded-xl bg-[#151824] border border-[#292f42] text-center space-y-2">
                    <Clock className="w-7 h-7 text-slate-500 mx-auto" />
                    <p className="text-xs text-slate-400">
                      You haven&apos;t made any withdrawal requests yet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {withdrawalRequests.map((req) => (
                      <div
                        key={req.id}
                        className="p-3.5 rounded-xl bg-[#151824] border border-[#292f42] flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-extrabold text-white">{req.currency}</div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {new Date(req.timestamp).toLocaleString()}
                          </div>
                          {req.address && (
                            <div className="text-[10px] text-slate-500 font-mono truncate max-w-[160px]">
                              To: {req.address}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-extrabold text-white text-sm">
                            -{req.amount.toFixed(2)} $
                          </div>
                          <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-bold">
                            Succeeded
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: TRANSACTIONS (Deposits & Withdrawals History)                */}
        {/* =================================================================== */}
        {activeTab === 'transactions' && (
          <div className="rounded-2xl bg-[#1c202e] border border-[#2d344b] shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#2d344b] pb-4">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-white">
                  Transactions History
                </h3>
                <p className="text-xs text-slate-400">
                  Complete record of your account deposits and withdrawals
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('deposit')}
                className="px-3.5 py-2 rounded-lg bg-[#00b853] hover:bg-[#00c95a] text-white font-bold text-xs cursor-pointer"
              >
                + New Deposit
              </button>
            </div>

            {transactions.length === 0 ? (
              <div className="py-14 text-center space-y-2">
                <Clock className="w-8 h-8 text-slate-500 mx-auto" />
                <div className="text-sm font-bold text-slate-300">No transactions yet</div>
                <p className="text-xs text-slate-500">
                  Your deposits and withdrawals will appear here with real-time status updates.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#2d344b] text-slate-400 uppercase text-[11px]">
                      <th className="py-3 px-3">Order ID</th>
                      <th className="py-3 px-3">Date &amp; Time</th>
                      <th className="py-3 px-3">Type</th>
                      <th className="py-3 px-3">Payment System</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#252a3a]">
                    {transactions.map((tx) => {
                      const isDeposit = tx.type === 'DEPOSIT';
                      const statusLabel =
                        tx.status === 'NOT_APPROVED' || tx.status === 'PENDING'
                          ? 'Waiting confirmation'
                          : tx.status === 'COMPLETED'
                          ? 'Succeeded'
                          : tx.status;

                      return (
                        <tr key={tx.id} className="hover:bg-[#222738]/60">
                          <td className="py-3.5 px-3 font-mono text-slate-300">
                            #{tx.id.slice(-8)}
                          </td>
                          <td className="py-3.5 px-3 font-mono text-slate-400">
                            {new Date(tx.timestamp).toLocaleString()}
                          </td>
                          <td className="py-3.5 px-3 font-bold text-white">
                            {isDeposit ? 'Deposit' : 'Payout'}
                          </td>
                          <td className="py-3.5 px-3 text-slate-200 font-semibold">
                            {tx.currency}
                          </td>
                          <td className="py-3.5 px-3">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                statusLabel === 'Succeeded'
                                  ? 'bg-emerald-500/15 text-emerald-400'
                                  : statusLabel === 'FAILED'
                                  ? 'bg-red-500/15 text-red-400'
                                  : 'bg-amber-500/15 text-amber-400'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  statusLabel === 'Succeeded'
                                    ? 'bg-emerald-400'
                                    : statusLabel === 'FAILED'
                                    ? 'bg-red-400'
                                    : 'bg-amber-400 animate-pulse'
                                }`}
                              />
                              {statusLabel}
                            </span>
                          </td>
                          <td
                            className={`py-3.5 px-3 text-right font-mono font-extrabold text-sm ${
                              isDeposit ? 'text-[#00b853]' : 'text-slate-200'
                            }`}
                          >
                            {isDeposit ? '+' : '-'}
                            {tx.amount.toFixed(2)} $
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: ACCOUNT / MY ACCOUNT (Matches 04:40 - 06:05 in Video!)       */}
        {/* - Photo upload + Email + Verified badge (NO numeric ID!)            */}
        {/* - Nickname, First name, Last name, DOB, Email, Country (NO Address) */}
        {/* - Security: Password Change ONLY (NO 2FA, NO Delete Account)        */}
        {/* =================================================================== */}
        {activeTab === 'account' && (
          <div className="rounded-2xl bg-[#1c202e] border border-[#2d344b] shadow-2xl p-5 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left 7 Cols: Personal Data */}
              <div className="lg:col-span-7 space-y-5">
                <h3 className="text-base sm:text-lg font-extrabold text-white border-b border-[#2d344b] pb-3">
                  Personal data
                </h3>

                {/* Profile Photo + Email + Verified Badge (Strictly NO numeric ID!) */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-[#151824] border border-[#292f42]">
                  <div className="relative group shrink-0">
                    <div className="w-16 h-16 rounded-full bg-[#252a3a] border-2 border-[#39415c] overflow-hidden flex items-center justify-center">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-8 h-8 text-slate-400" />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#2d7ef7] hover:bg-[#3b88ff] text-white flex items-center justify-center shadow-md cursor-pointer"
                      title="Upload profile photo"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-sm sm:text-base font-extrabold text-white truncate">
                      {user.email}
                    </div>
                    <div className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[#00b853] text-xs font-extrabold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </div>
                    <div className="mt-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[11px] font-bold text-[#2d7ef7] hover:underline cursor-pointer"
                      >
                        Upload / Change Photo
                      </button>
                    </div>
                  </div>
                </div>

                {profileSavedMsg && (
                  <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-600/60 text-emerald-200 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{profileSavedMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSavePersonalData} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5">
                        Nickname
                      </label>
                      <input
                        type="text"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm font-semibold focus:outline-none focus:border-[#2d7ef7]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5">
                        First name
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm font-semibold focus:outline-none focus:border-[#2d7ef7]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5">
                        Last name
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Last name"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm font-semibold focus:outline-none focus:border-[#2d7ef7]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5">
                        Date of birth
                      </label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm font-semibold focus:outline-none focus:border-[#2d7ef7]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-400">Email</label>
                        <span className="text-[11px] font-bold text-[#00b853]">Verified</span>
                      </div>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm font-semibold focus:outline-none focus:border-[#2d7ef7]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5">
                        Country
                      </label>
                      <select
                        value={profileCountry}
                        onChange={(e) => setProfileCountry(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm font-semibold focus:outline-none focus:border-[#2d7ef7]"
                      >
                        {COUNTRIES_LIST.map((c) => (
                          <option key={c} value={c} className="bg-[#151824]">
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-extrabold text-sm shadow-lg shadow-[#2d7ef7]/25 cursor-pointer"
                  >
                    Save
                  </button>
                </form>
              </div>

              {/* Right 5 Cols: Security (Password Change ONLY — NO 2FA, NO Delete Account!) */}
              <div className="lg:col-span-5 space-y-5 border-t lg:border-t-0 lg:border-l border-[#2d344b] pt-5 lg:pt-0 lg:pl-8">
                <h3 className="text-base sm:text-lg font-extrabold text-white border-b border-[#2d344b] pb-3 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#2d7ef7]" />
                  <span>Security</span>
                </h3>

                {securityMsg && (
                  <div
                    className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                      securityMsg.isError
                        ? 'bg-red-950/80 border border-red-700 text-red-200'
                        : 'bg-emerald-950/80 border border-emerald-600 text-emerald-200'
                    }`}
                  >
                    {securityMsg.isError ? (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    )}
                    <span>{securityMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleSavePassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5">
                      Old password
                    </label>
                    <input
                      type="password"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm focus:outline-none focus:border-[#2d7ef7]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5">
                      New password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm focus:outline-none focus:border-[#2d7ef7]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5">
                      Confirm new password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#151824] border border-[#2d344b] text-white text-sm focus:outline-none focus:border-[#2d7ef7]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#2d7ef7] hover:bg-[#3b88ff] text-white font-extrabold text-sm shadow-lg shadow-[#2d7ef7]/25 cursor-pointer"
                  >
                    Save
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
