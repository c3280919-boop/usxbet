import React from 'react';
import {
  ShieldCheck,
  Zap,
  Lock,
  Headphones,
  Award,
  DollarSign,
} from 'lucide-react';

interface FooterProps {
  onOpenSupport: () => void;
  onOpenDeposit: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenSupport, onOpenDeposit }) => {
  return (
    <footer className="relative z-20 w-full bg-[#05070d] border-t border-slate-800/80 pt-12 pb-8 text-xs text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Badges Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-10 border-b border-slate-800/80 text-center">
          <div className="flex flex-col items-center p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
            <Zap className="w-5 h-5 text-amber-400 mb-1" />
            <span className="font-bold text-white">Instant 24/7 Payouts</span>
            <span className="text-[11px] text-slate-500">TRC20 automated 1-3m</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
            <DollarSign className="w-5 h-5 text-emerald-400 mb-1" />
            <span className="font-bold text-white">$10 Min Deposit & Withdrawal</span>
            <span className="text-[11px] text-slate-500">Accessible to all players</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
            <Award className="w-5 h-5 text-red-400 mb-1" />
            <span className="font-bold text-white">100% Matching Bonus</span>
            <span className="text-[11px] text-slate-500">Instant withdrawable funds</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
            <ShieldCheck className="w-5 h-5 text-cyan-400 mb-1" />
            <span className="font-bold text-white">Provably Fair Arena</span>
            <span className="text-[11px] text-slate-500">Cryptographic SHA-256</span>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 py-8 items-start">
          
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white font-['Outfit']">
                USX <span className="text-amber-400">BET</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 font-bold uppercase tracking-wider">
                Official Red vs Black Arena
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              The premier Red vs Black Bull clash gaming platform. Experience the thrill of heavy cybernetic bulls dueling in the arena with 2.0x payouts, 100% deposit bonuses, and instantaneous crypto withdrawals.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>256-bit SSL End-to-End Encryption</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Supported Payment Networks
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li className="flex items-center gap-1.5 text-amber-400 font-bold">
                <span>• USDT (TRC20) — Recommended</span>
              </li>
              <li>• Bitcoin (BTC) Core</li>
              <li>• Binance (BEP20) BSC</li>
              <li>• Litecoin (LTC) Network</li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Customer Support & Security
            </h4>
            <p className="text-xs text-slate-400">
              Our professional support agents are online 24 hours a day, 7 days a week.
            </p>
            <button
              type="button"
              onClick={onOpenSupport}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs flex items-center gap-2 transition-colors"
            >
              <Headphones className="w-4 h-4 text-amber-400" />
              <span>Contact Live Agent Desk</span>
            </button>
          </div>

        </div>

        {/* Bottom Copyright line: USX BET © 2026 */}
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <div>
            USX BET © 2026. All rights reserved. Registered Entertainment Platform.
          </div>
          <div className="flex items-center gap-4">
            <span>Terms of Service</span>
            <span>•</span>
            <span>Provably Fair</span>
            <span>•</span>
            <span>Responsible Gaming (18+)</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
