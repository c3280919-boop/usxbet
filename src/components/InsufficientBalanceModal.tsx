import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Gift,
  X,
  Sparkles,
  Zap,
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface InsufficientBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDeposit: () => void;
  requiredAmount?: number;
  currentBalance: number;
}

export const InsufficientBalanceModal: React.FC<InsufficientBalanceModalProps> = ({
  isOpen,
  onClose,
  onOpenDeposit,
  requiredAmount = 10,
  currentBalance,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border-2 border-red-500/80 shadow-[0_0_60px_rgba(239,68,68,0.3)] p-6 overflow-hidden text-center">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Warning Icon with pulsating ring */}
        <div className="w-16 h-16 rounded-2xl bg-red-600/20 border-2 border-red-500 flex items-center justify-center mx-auto mb-4 text-red-500 shadow-lg shadow-red-900/40">
          <AlertTriangle className="w-8 h-8 animate-pulse" />
        </div>

        <h3 className="text-xl sm:text-2xl font-black text-white font-['Outfit'] tracking-tight">
          INSUFFICIENT BALANCE!
        </h3>

        <p className="text-sm text-slate-300 mt-2 leading-relaxed">
          Your current Live Account balance is <strong className="text-red-400 font-mono">${currentBalance.toFixed(2)}</strong>. You need at least <strong className="text-white font-mono">${requiredAmount.toFixed(2)}</strong> to place this bet in <strong className="text-amber-400">Monkey Road Cross</strong>.
        </p>

        {/* Minimum Deposit Box */}
        <div className="my-5 p-4 rounded-2xl bg-[#161925] border border-[#2f364d] text-left">
          <div className="flex items-center gap-2 text-xs font-black text-amber-400 uppercase tracking-wider mb-1">
            <Gift className="w-4 h-4 text-amber-400" />
            <span>Instant Crypto Deposit (Min $10)</span>
          </div>
          <p className="text-xs text-slate-300 leading-snug">
            Top up your Live Account using <strong className="text-white">USDT (TRC-20)</strong>, <strong className="text-white">BTC</strong>, <strong className="text-white">BNB</strong>, or <strong className="text-white">LTC</strong> to start playing for real payouts!
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              sounds.playChip();
              onClose();
              onOpenDeposit();
            }}
            className="w-full py-3.5 rounded-xl bg-[#00b853] hover:bg-[#00c95a] text-white font-black text-sm tracking-wide shadow-xl shadow-[#00b853]/25 transition-transform active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>Deposit Funds Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
};
