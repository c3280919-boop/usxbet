import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpFromLine,
  CheckCircle2,
  ShieldCheck,
  Zap,
  AlertCircle,
  Wallet,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { validateWithdrawal } from '../game/bettingRules';
import { sounds } from '../utils/audio';

interface WithdrawPageProps {
  onBackToDashboard: () => void;
  currentBalance: number;
  bonusBalance: number;
  onWithdrawSuccess: (amount: number, address: string, currency: string) => void;
}

const WITHDRAW_CURRENCIES = [
  { id: 'usdt_trc20', name: 'USDT (TRC20)', symbol: 'USDT', network: 'TRON TRC20', fee: '$0.00 Fee' },
  { id: 'btc', name: 'Bitcoin (BTC)', symbol: 'BTC', network: 'Bitcoin Core', fee: '$0.00 Fee' },
  { id: 'binance_bep20', name: 'Binance (BEP20)', symbol: 'BNB', network: 'BNB Smart Chain', fee: '$0.00 Fee' },
  { id: 'ltc', name: 'Litecoin (LTC)', symbol: 'LTC', network: 'Litecoin Network', fee: '$0.00 Fee' },
];

export const WithdrawPage: React.FC<WithdrawPageProps> = ({
  onBackToDashboard,
  currentBalance,
  bonusBalance,
  onWithdrawSuccess,
}) => {
  const [currency, setCurrency] = useState<string>('USDT (TRC20)');
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState<string>('20');
  const [error, setError] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastWithdrawnAmount, setLastWithdrawnAmount] = useState(0);

  const totalBalance = currentBalance + bonusBalance;
  const numAmount = parseFloat(amount) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!address || address.trim().length < 10) {
      setError('Please provide a valid recipient crypto wallet address.');
      return;
    }

    const check = validateWithdrawal(totalBalance, numAmount, 10);
    if (!check.valid) {
      setError(check.error || 'Invalid withdrawal amount.');
      return;
    }

    setIsProcessing(true);
    sounds.playChip();

    setTimeout(() => {
      setIsProcessing(false);
      sounds.playWin();
      setLastWithdrawnAmount(numAmount);
      setIsSuccess(true);
      onWithdrawSuccess(numAmount, address.trim(), currency);
    }, 1200);
  };

  return (
    <div className="relative min-h-[90vh] w-full py-6 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Navigation Bar / Breadcrumb */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400 text-sm font-bold text-slate-200 hover:text-white transition-all shadow-md group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400 group-hover:-translate-x-1 transition-transform" />
            <span>← Back to Dashboard / Games</span>
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-800/80 shadow-md">
            <Zap className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-emerald-300 font-bold">24/7 Automated Payouts</span>
          </div>
        </div>

        {/* Page Title & Highlights */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-950 border border-emerald-500/50 p-5 sm:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-black uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Instant Payout Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] tracking-tight">
              WITHDRAW YOUR EARNINGS
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Automated 24/7 crypto withdrawals. Funds sent directly to your destination wallet address.
            </p>
          </div>

          {/* Balance Preview Card */}
          <div className="flex items-center gap-4 bg-slate-950/90 border border-slate-800 rounded-2xl p-4 shrink-0 shadow-lg">
            <Wallet className="w-9 h-9 text-emerald-400" />
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Available Balance</span>
              <div className="text-2xl font-black text-white font-mono">${totalBalance.toFixed(2)}</div>
              <span className="text-[10px] text-emerald-400">Min. Withdrawal: $10.00</span>
            </div>
          </div>
        </div>

        {!isSuccess ? (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border-2 border-emerald-500/60 shadow-2xl space-y-6">
            {error && (
              <div className="p-4 rounded-xl bg-red-950/90 border border-red-700/80 text-red-200 text-xs sm:text-sm font-semibold flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Currency Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Select Payout Cryptocurrency:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {WITHDRAW_CURRENCIES.map((cur) => (
                  <button
                    key={cur.id}
                    type="button"
                    onClick={() => {
                      setCurrency(cur.name);
                      sounds.playChip();
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      currency === cur.name
                        ? 'bg-emerald-950/60 border-emerald-400 shadow-lg shadow-emerald-950/40'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-sm text-white">{cur.symbol}</div>
                    <div className="text-[11px] text-slate-400">{cur.network}</div>
                    <div className="text-[10px] text-emerald-400 font-mono mt-1">{cur.fee}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Wallet Address Input */}
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                Recipient Wallet Address ({currency}):
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter destination wallet address (e.g. TLgcmXr...)"
                required
                className="w-full px-4 py-3.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-emerald-400"
              />
            </div>

            {/* Withdrawal Amount */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Withdrawal Amount ($USD):
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAmount('10')}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white"
                  >
                    Min $10
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmount((totalBalance / 2).toFixed(2))}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white"
                  >
                    50%
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmount(totalBalance.toFixed(2))}
                    className="text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                  >
                    Max
                  </button>
                </div>
              </div>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg">$</span>
                <input
                  type="number"
                  min="10"
                  step="0.01"
                  max={totalBalance}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Min 10.00"
                  required
                  className="w-full pl-9 pr-4 py-3.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-lg focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            {/* Breakdown */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Requested Payout:</span>
                <span className="font-mono text-white">${numAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Network Processing Fee:</span>
                <span className="font-mono text-emerald-400">$0.00 (Free)</span>
              </div>
              <div className="flex justify-between text-white font-bold pt-1 border-t border-slate-800">
                <span>You Will Receive:</span>
                <span className="font-mono text-emerald-400 text-sm">${numAmount.toFixed(2)} {currency}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing || numAmount < 10 || numAmount > totalBalance}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-base shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <span>Broadcasting Payout Request...</span>
              ) : (
                <>
                  <ArrowUpFromLine className="w-5 h-5" />
                  <span>Withdraw ${numAmount.toFixed(2)} Now</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="p-8 rounded-3xl bg-slate-900 border-2 border-emerald-500/70 shadow-2xl text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <h2 className="text-3xl font-black text-white font-['Outfit']">
              Withdrawal Completed!
            </h2>
            <p className="text-sm text-slate-300 max-w-md mx-auto">
              Your automated payout of <strong className="text-emerald-400">${lastWithdrawnAmount.toFixed(2)}</strong> has been processed to your {currency} address:
            </p>
            <div className="p-3 bg-slate-950 rounded-xl font-mono text-xs text-amber-300 break-all max-w-lg mx-auto border border-slate-800">
              {address}
            </div>
            <div className="pt-4">
              <button
                type="button"
                onClick={onBackToDashboard}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-black text-sm shadow-xl hover:scale-105 transition-transform cursor-pointer"
              >
                ← Return to Arena Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
