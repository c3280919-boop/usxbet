import React, { useState } from 'react';
import {
  X,
  ArrowUpFromLine,
  CheckCircle2,
  ShieldCheck,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { validateWithdrawal } from '../game/bettingRules';
import { sounds } from '../utils/audio';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
  onWithdrawSuccess: (amount: number, address: string, currency: string) => void;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  currentBalance,
  onWithdrawSuccess,
}) => {
  const [currency, setCurrency] = useState<'USDT (TRC20)' | 'BTC' | 'Binance (BEP20)' | 'LTC'>('USDT (TRC20)');
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState<string>('20');
  const [error, setError] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const numAmount = parseFloat(amount) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!address || address.length < 10) {
      setError('Please provide a valid recipient wallet address.');
      return;
    }

    const check = validateWithdrawal(currentBalance, numAmount, 10);
    if (!check.valid) {
      setError(check.error || 'Invalid withdrawal amount.');
      return;
    }

    setIsProcessing(true);
    sounds.playChip();

    setTimeout(() => {
      setIsProcessing(false);
      sounds.playWin();
      onWithdrawSuccess(numAmount, address, currency);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border-2 border-emerald-500/70 shadow-[0_0_60px_rgba(16,185,129,0.25)] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold">
              <ArrowUpFromLine className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white font-['Outfit']">
                INSTANT WITHDRAWAL
              </h3>
              <p className="text-xs text-slate-400">
                Automated 24/7 Payouts • Min Withdrawal: $10.00
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          
          {/* Current Available Balance */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Available Balance:</span>
            <span className="text-lg font-black text-amber-400 font-mono">
              ${currentBalance.toFixed(2)}
            </span>
          </div>

          {currentBalance < 10 && (
            <div className="p-3.5 rounded-2xl bg-amber-950/70 border-2 border-amber-500/80 text-amber-200 text-xs space-y-1">
              <div className="flex items-center gap-2 font-black text-amber-300 uppercase">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                <span>Withdrawal Requires Balance</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                A minimum balance of $10.00 is required to withdraw. Your current balance is <strong className="text-white">${currentBalance.toFixed(2)}</strong>. Please deposit first to activate your 100% bonus and enable instant withdrawals!
              </p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Crypto Currency Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Withdrawal Currency
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['USDT (TRC20)', 'BTC', 'Binance (BEP20)', 'LTC'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => {
                    sounds.playChip();
                    setCurrency(curr);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-left ${
                    currency === curr
                      ? 'bg-slate-800 border-emerald-400 text-white shadow-md'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          {/* Destination Address */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Recipient {currency} Address
            </label>
            <input
              type="text"
              required
              placeholder="e.g. TXz9K2v8W4pqM7NBLb9X1eZ4g8K6mY3u2R"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:border-emerald-400 focus:outline-none"
            />
          </div>

          {/* Amount */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Withdraw Amount (USD)
              </label>
              <button
                type="button"
                onClick={() => setAmount(String(Math.floor(currentBalance)))}
                className="text-xs text-amber-400 hover:underline font-bold"
              >
                Max (${currentBalance.toFixed(2)})
              </button>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 font-mono">
                $
              </span>
              <input
                type="number"
                min="10"
                step="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Payout Details */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Network Transfer Fee:</span>
              <span className="text-emerald-400 font-bold">$0.00 (Zero Fee Promotion)</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Delivery:</span>
              <span className="text-white font-medium">1 - 3 Minutes (Automated)</span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isProcessing || currentBalance < 10}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-sm tracking-wide shadow-xl shadow-emerald-900/40 transition-transform active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? (
              <span>Broadcasting Withdrawal Request...</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Instant Withdrawal</span>
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
};
