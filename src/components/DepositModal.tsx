import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle,
  Copy,
  Clock,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Send,
  Upload,
  AlertTriangle,
  Gift,
  ExternalLink,
  Hourglass,
  FileText,
} from 'lucide-react';
import { CryptoOption } from '../types';
import { calculateTotalDepositCredit } from '../game/bettingRules';
import { sounds } from '../utils/audio';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDepositSubmitted: (depositAmount: number, bonusAmount: number, cryptoName: string, txHash: string) => void;
}

const CRYPTO_LIST: CryptoOption[] = [
  {
    id: 'usdt_trc20',
    name: 'USDT (TRC20)',
    symbol: 'USDT',
    network: 'TRON TRC20',
    address: 'TLgcmXrRMkcv6D9hMrRYXCjmBaxmHU2nJi',
    recommended: true, // Recommended deposit method
    minDeposit: 10,
    confirmations: '1 Confirmation (Instant ~30s)',
    iconColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
  },
  {
    id: 'btc',
    name: 'Bitcoin',
    symbol: 'BTC',
    network: 'Bitcoin Core',
    address: '1EWFUSUDt91JEwVbNPTbGvYjumHWxjxWwJ',
    minDeposit: 10,
    confirmations: '1 Confirmation (~10m)',
    iconColor: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
  },
  {
    id: 'binance_bep20',
    name: 'Binance (BEP20)',
    symbol: 'BNB',
    network: 'BNB Smart Chain (BEP20)',
    address: '0x80b4e524f43c7b054865b17d7faec1d0ab445c4d',
    minDeposit: 10,
    confirmations: '15 Confirmations (~1m)',
    iconColor: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
  },
  {
    id: 'ltc',
    name: 'Litecoin',
    symbol: 'LTC',
    network: 'Litecoin Network',
    address: 'LiRuZXz2AeAd2PoUkWUkj4716PkddXr8nm',
    minDeposit: 10,
    confirmations: '2 Confirmations (~3m)',
    iconColor: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40',
  },
];

const PRESET_AMOUNTS = [10, 20, 30, 40, 50, 100, 250];

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  onDepositSubmitted,
}) => {
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoOption>(CRYPTO_LIST[0]);
  const [depositAmount, setDepositAmount] = useState<number>(100);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [step, setStep] = useState<'amount' | 'payment' | 'telegram'>('amount');
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Telegram verification fields
  const [telegramUsername, setTelegramUsername] = useState('');
  const [txidInput, setTxidInput] = useState('');
  const [screenshotFileName, setScreenshotFileName] = useState('');
  const [isScreenshotUploaded, setIsScreenshotUploaded] = useState(false);
  const [submittedToTelegram, setSubmittedToTelegram] = useState(false);

  // 24-Hour Countdown Timer as requested: "اوپر 24 گھنٹے کا ٹائم چل رہا ہوگا"
  const [secondsRemaining, setSecondsRemaining] = useState<number>(86400); // 24 hours = 86400 seconds

  useEffect(() => {
    if (!isOpen) {
      setStep('amount');
      setCopied(false);
      setIsProcessing(false);
      setSubmittedToTelegram(false);
      setScreenshotFileName('');
      setIsScreenshotUploaded(false);
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 86400));
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const activeAmount = customAmount ? parseFloat(customAmount) || 0 : depositAmount;
  const { deposit, bonus, total } = calculateTotalDepositCredit(activeAmount);

  const format24hTimer = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedCrypto.address);
    setCopied(true);
    sounds.playChip();
    setTimeout(() => setCopied(false), 2500);
  };

  // User clicked "I Have Transferred / Confirm Deposit"
  // As requested: Do NOT add balance automatically! Show Telegram verification request instead!
  const handleProceedToTelegramVerification = () => {
    setIsProcessing(true);
    sounds.playChip();

    setTimeout(() => {
      setIsProcessing(false);
      setStep('telegram');
    }, 600);
  };

  const handleScreenshotFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setScreenshotFileName(e.target.files[0].name);
      setIsScreenshotUploaded(true);
      sounds.playChip();
    }
  };

  const handleSubmitTelegramProof = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playChip();
    setSubmittedToTelegram(true);

    const generatedTx = txidInput.trim() || `tx_${Math.random().toString(36).substring(2, 12)}`;

    // Log the transaction with NOT_APPROVED status
    onDepositSubmitted(deposit, bonus, selectedCrypto.name, generatedTx);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl rounded-3xl bg-slate-900 border-2 border-amber-500/60 shadow-[0_0_60px_rgba(245,158,11,0.25)] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black text-white font-['Outfit']">
                  DEPOSIT FUNDS
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-600 text-white uppercase">
                  100% Bonus
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Official Crypto Deposit • USDT TRC20 Recommended
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close deposit modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          
          {/* STEP 1: Select Crypto and Amount */}
          {step === 'amount' && (
            <>
              {/* Select Crypto Assets (Only 4 user-specified currencies) */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  1. Select Payment Currency:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CRYPTO_LIST.map((crypto) => {
                    const isSelected = selectedCrypto.id === crypto.id;
                    return (
                      <button
                        key={crypto.id}
                        type="button"
                        onClick={() => {
                          sounds.playChip();
                          setSelectedCrypto(crypto);
                        }}
                        className={`relative p-3 rounded-2xl border text-left transition-all ${
                          isSelected
                            ? 'bg-slate-800 border-amber-400 shadow-md shadow-amber-500/10'
                            : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {crypto.recommended && (
                          <span className="absolute -top-2 right-3 px-2 py-0.5 rounded-full bg-emerald-500 text-black text-[9px] font-black tracking-wider uppercase shadow-sm">
                            ⭐ RECOMMENDED
                          </span>
                        )}
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border ${crypto.iconColor}`}>
                            {crypto.symbol.slice(0, 3)}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white flex items-center gap-1">
                              {crypto.name}
                            </div>
                            <div className="text-[10px] text-slate-400">{crypto.network}</div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Amount Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    2. Select Deposit Amount (USD):
                  </label>
                  <span className="text-[11px] text-amber-400 font-bold">Min Deposit: $10</span>
                </div>

                {/* Preset Chips */}
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-3">
                  {PRESET_AMOUNTS.map((amt) => {
                    const isChosen = activeAmount === amt && !customAmount;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          sounds.playChip();
                          setDepositAmount(amt);
                          setCustomAmount('');
                        }}
                        className={`py-2 px-1 rounded-xl font-mono text-xs font-extrabold border transition-all ${
                          isChosen
                            ? 'bg-amber-400 text-black border-amber-300 shadow-md shadow-amber-500/40'
                            : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        ${amt}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Amount Field */}
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 font-mono">
                    $
                  </span>
                  <input
                    type="number"
                    min="10"
                    placeholder="Or type custom amount (e.g. 50, 100, 200)"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Bonus Calculation Card */}
              <div className="rounded-2xl bg-gradient-to-r from-red-950/70 via-amber-950/60 to-red-950/70 border-2 border-amber-500/60 p-4 shadow-xl">
                <div className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>100% Instant Bonus Calculation</span>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>You Deposit:</span>
                    <strong className="text-white font-mono">${deposit.toFixed(2)}</strong>
                  </div>
                  <div className="flex justify-between text-amber-400">
                    <span>+100% Promo Match Bonus:</span>
                    <strong className="font-mono">+${bonus.toFixed(2)}</strong>
                  </div>
                  <div className="pt-2 border-t border-amber-500/30 flex justify-between text-sm sm:text-base font-black text-white">
                    <span>Total Credited to Your Account:</span>
                    <span className="text-amber-400 font-mono text-base sm:text-lg">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-amber-200/90 mt-2 font-medium">
                  Instant withdrawal supported. Play bets or withdraw anytime!
                </p>
              </div>

              {/* Proceed to Payment Button */}
              <button
                type="button"
                onClick={() => {
                  if (activeAmount < 10) return;
                  sounds.playChip();
                  setStep('payment');
                }}
                disabled={activeAmount < 10}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-sm tracking-wide shadow-xl shadow-amber-500/30 transition-transform active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <span>Proceed to Transfer (${activeAmount})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* STEP 2: Payment Address + 24-Hour Timer (Scan/QR removed as requested) */}
          {step === 'payment' && (
            <div className="space-y-5">
              
              {/* 24-HOUR COUNTDOWN TIMER BADGE (اوپر 24 گھنٹے کا ٹائم چل رہا ہوگا) */}
              <div className="rounded-2xl bg-amber-500/10 border-2 border-amber-400/80 p-4 text-center shadow-lg">
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-widest mb-1">
                  <Clock className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
                  <span>Deposit Window Remaining (24-Hour Active Window)</span>
                </div>
                <div className="text-3xl sm:text-4xl font-black text-white font-mono tracking-wider drop-shadow-[0_0_15px_rgba(245,158,11,0.6)]">
                  {format24hTimer(secondsRemaining)}
                </div>
                <p className="text-[11px] text-slate-300 mt-1">
                  Send your transfer to the address below before timer expires.
                </p>
              </div>

              {/* Selected Crypto Details */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-bold uppercase">Payment Network</span>
                  <span className="text-xs font-extrabold text-amber-400">{selectedCrypto.network}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-bold uppercase">Expected Transfer</span>
                  <span className="text-xs font-mono font-extrabold text-white">
                    ${deposit.toFixed(2)} USD ({selectedCrypto.symbol})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-bold uppercase">Total Balance When Approved</span>
                  <span className="text-xs font-mono font-extrabold text-emerald-400">
                    ${total.toFixed(2)} (Includes 100% Bonus)
                  </span>
                </div>
              </div>

              {/* Official Crypto Address Box */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Official {selectedCrypto.name} Deposit Address:
                </label>

                <div className="relative flex items-center bg-slate-950 border-2 border-slate-700 rounded-2xl p-3">
                  <div className="font-mono text-xs sm:text-sm text-amber-300 break-all select-all flex-1 pr-2">
                    {selectedCrypto.address}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="shrink-0 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs transition-colors flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    {copied ? <CheckCircle className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4 text-black" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Notice that Telegram screenshot will be required */}
              <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-start gap-2.5 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-snug">
                  After sending funds from your wallet, click below to proceed to the Telegram screenshot verification step. Your transfer receipt will be verified before crediting.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleProceedToTelegramVerification}
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-sm tracking-wide shadow-xl shadow-emerald-900/40 transition-transform active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Opening Verification Request...</span>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>I Have Transferred / Confirm Deposit</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setStep('amount')}
                  className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Back to Amount Selection
                </button>
              </div>

            </div>
          )}

          {/* STEP 3: TELEGRAM SCREENSHOT VERIFICATION & NOT APPROVED STATUS */}
          {/* As explicitly requested: بیلنس خود بخود ایڈ نہ ہو، ٹیلی گرام کی ریکویسٹ آئے گی */}
          {/* سکرین شاٹ مانگا جائے گا، اوپر سٹیٹس شو ہوگا ابھی ناٹ اپرووڈ */}
          {step === 'telegram' && (
            <div className="space-y-5">
              
              {/* STATUS: NOT APPROVED BANNER */}
              <div className="rounded-2xl bg-amber-950/80 border-2 border-amber-500/90 p-4 text-center shadow-lg">
                <div className="flex items-center justify-center gap-2 text-xs font-black text-amber-400 uppercase tracking-widest mb-1">
                  <Hourglass className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '5s' }} />
                  <span>CURRENT DEPOSIT STATUS:</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-amber-300 font-mono tracking-wider drop-shadow-[0_0_12px_rgba(245,158,11,0.6)]">
                  NOT APPROVED (PENDING TELEGRAM PROOF)
                </div>
                <p className="text-xs text-slate-300 mt-1.5 leading-snug">
                  Your balance has <strong className="text-white underline">NOT</strong> been credited yet. Please submit your transfer receipt screenshot to our official Telegram support agent for review.
                </p>
              </div>

              {/* Deposit Summary */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Transfer Amount:</span>
                  <span className="font-mono font-bold text-white">${deposit.toFixed(2)} USD ({selectedCrypto.name})</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Expected 100% Bonus:</span>
                  <span className="font-mono font-bold text-amber-400">+${bonus.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Total Due Upon Approval:</span>
                  <span className="font-mono font-bold text-emerald-400">${total.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Destination Address:</span>
                  <span className="font-mono text-slate-300 break-all text-[11px]">{selectedCrypto.address}</span>
                </div>
              </div>

              {/* Telegram Official Support Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/70 via-slate-900 to-blue-950/70 border border-blue-500/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                      <Send className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Official Telegram Verification</div>
                      <div className="text-[11px] text-blue-300 font-mono">@USXBET_OFFICIAL</div>
                    </div>
                  </div>

                  <a
                    href="https://t.me/USXBET_OFFICIAL"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 shadow-md transition-colors"
                  >
                    <span>Open Telegram</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Send your payment screenshot to our Telegram support team (<span className="text-blue-300 font-mono font-bold">@USXBET_OFFICIAL</span>). Once verified on-chain, your balance will be approved and automatically credited.
                </p>
              </div>

              {/* Screenshot Upload & Form */}
              {!submittedToTelegram ? (
                <form onSubmit={handleSubmitTelegramProof} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Your Telegram Username or Transaction ID (TXID):
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. @my_telegram_user or 8f2a4b..."
                      value={telegramUsername}
                      onChange={(e) => setTelegramUsername(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Attach Payment Receipt Screenshot:
                    </label>
                    <div className="relative border-2 border-dashed border-slate-700 rounded-2xl p-4 text-center hover:border-amber-400 transition-colors bg-slate-950/60">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshotFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="flex flex-col items-center justify-center space-y-1">
                        <Upload className="w-6 h-6 text-amber-400" />
                        <span className="text-xs font-bold text-white">
                          {screenshotFileName ? screenshotFileName : 'Click or drag screenshot here'}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Supports PNG, JPG, or PDF transaction receipt
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-sm tracking-wide shadow-xl shadow-amber-500/30 transition-transform active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Screenshot for Verification</span>
                  </button>
                </form>
              ) : (
                /* Success submission state showing NOT APPROVED (Under Review) */
                <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Screenshot Received by Telegram Support</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-snug">
                      Your transfer receipt is now under review with our Telegram verification agent.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-500/50 text-xs font-mono font-bold text-amber-300">
                    STATUS: NOT APPROVED (PENDING TELEGRAM CONFIRMATION)
                  </div>
                  <p className="text-[11px] text-slate-400">
                    No funds added yet. Once approved on Telegram, your $${deposit.toFixed(2)} deposit and +$${bonus.toFixed(2)} bonus will be added to your account.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
                  >
                    Done / Return to Arena
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setStep('payment')}
                className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Back to Payment Address
              </button>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
