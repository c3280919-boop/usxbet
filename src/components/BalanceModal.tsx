import React from 'react';
import {
  X,
  Wallet,
  ArrowUpFromLine,
  ArrowDownToLine,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { UserProfile } from '../types';
import { sounds } from '../utils/audio';

interface BalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
}

export const BalanceModal: React.FC<BalanceModalProps> = ({
  isOpen,
  onClose,
  user,
  onOpenDeposit,
  onOpenWithdraw,
}) => {
  if (!isOpen) return null;

  const totalBalance = user.balance + user.bonusBalance;
  const isEligibleForWithdrawal = totalBalance >= 10;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border-2 border-amber-500/70 shadow-[0_0_60px_rgba(245,158,11,0.25)] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white font-['Outfit']">
                WALLET & WITHDRAWAL STATUS
              </h3>
              <p className="text-xs text-slate-400">
                Detailed balance breakdown and withdrawal rules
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

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5">
          
          {/* Total Balance Card */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Total Account Balance
            </span>
            <div className="text-3xl sm:text-4xl font-black text-amber-400 font-mono tracking-tight flex items-center justify-center gap-1">
              <span>$</span>
              <span>{totalBalance.toFixed(2)}</span>
            </div>

            {/* Sub-balances breakdown */}
            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-xs">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block text-[11px]">Real Balance</span>
                <span className="font-mono font-bold text-white">${user.balance.toFixed(2)}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-amber-500/30">
                <span className="text-amber-400 block text-[11px] font-semibold">+100% Bonus</span>
                <span className="font-mono font-bold text-amber-300">${user.bonusBalance.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* WITHDRAWAL REQUIREMENT NOTICE (As requested: وڈرا کے لیے بیلنس ہونا ضروری ہے) */}
          <div
            className={`p-4 rounded-2xl border-2 space-y-2.5 ${
              isEligibleForWithdrawal
                ? 'bg-emerald-950/60 border-emerald-500/70 text-emerald-100'
                : 'bg-amber-950/60 border-amber-500/80 text-amber-100'
            }`}
          >
            <div className="flex items-center gap-2">
              {isEligibleForWithdrawal ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
              )}
              <h4 className="text-sm font-black uppercase tracking-wide">
                {isEligibleForWithdrawal
                  ? 'Eligible for Instant Withdrawal'
                  : 'Withdrawal Balance Required'}
              </h4>
            </div>

            <p className="text-xs leading-relaxed text-slate-200">
              <strong className="text-white font-extrabold">A minimum balance of $10.00 is required for withdrawal</strong>.
              {isEligibleForWithdrawal
                ? ' Your balance meets the requirement. You can withdraw your funds instantly via USDT TRC20, Bitcoin, Binance BEP20, or Litecoin!'
                : ' You must have a minimum balance of $10.00 in your account before initiating a withdrawal.'}
            </p>

            {!isEligibleForWithdrawal && (
              <div className="pt-2 border-t border-amber-500/40 text-xs text-amber-300 font-semibold flex items-center justify-between">
                <span>Required for Withdrawal:</span>
                <span className="font-mono font-bold text-white">$10.00 Minimum</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            {isEligibleForWithdrawal ? (
              <button
                type="button"
                onClick={() => {
                  sounds.playChip();
                  onClose();
                  onOpenWithdraw();
                }}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-sm tracking-wide shadow-xl shadow-emerald-900/40 transition-transform active:scale-98 flex items-center justify-center gap-2"
              >
                <ArrowUpFromLine className="w-4 h-4" />
                <span>Proceed to Instant Withdrawal</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  sounds.playChip();
                  onClose();
                  onOpenDeposit();
                }}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-sm tracking-wide shadow-xl shadow-amber-500/30 transition-transform active:scale-98 flex items-center justify-center gap-2"
              >
                <ArrowDownToLine className="w-4 h-4" />
                <span>Deposit $10 & Get $10 Bonus (Reach $20)</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold transition-colors"
            >
              Close
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
