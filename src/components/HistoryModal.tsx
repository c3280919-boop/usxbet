import React, { useState } from 'react';
import {
  X,
  History,
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle,
  ExternalLink,
} from 'lucide-react';
import { UserBet, TransactionRecord } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  bets: UserBet[];
  transactions: TransactionRecord[];
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  bets,
  transactions,
}) => {
  const [activeTab, setActiveTab] = useState<'bets' | 'transactions'>('bets');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl h-[560px] rounded-3xl bg-slate-900 border-2 border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-400 font-bold">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white font-['Outfit']">
                ACCOUNT RECORDS & AUDIT
              </h3>
              <p className="text-xs text-slate-400">
                Transparent cryptographic history of your bets & financial transfers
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

        {/* Tab switch */}
        <div className="p-3 bg-slate-950 border-b border-slate-800/80 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('bets')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'bets'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            Arena Bets ({bets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'transactions'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            Transactions ({transactions.length})
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 p-4 overflow-y-auto space-y-2.5 bg-[#080b12]">
          {activeTab === 'bets' ? (
            bets.length === 0 ? (
              <div className="text-center py-16 text-slate-500 text-xs">
                No bets placed yet. Join the next Red vs Black round!
              </div>
            ) : (
              bets.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        b.side === 'red' ? 'bg-red-500' : 'bg-purple-500'
                      }`}
                    />
                    <div>
                      <div className="font-extrabold text-white uppercase">
                        {b.side} Bull Bet
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        Round {b.roundId}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-white font-bold">
                      ${b.amount.toFixed(2)}
                    </div>
                    <div>
                      {b.status === 'WON' ? (
                        <span className="text-emerald-400 font-extrabold font-mono">
                          WON +${(b.payoutAmount || b.amount * 2).toFixed(2)}
                        </span>
                      ) : b.status === 'LOST' ? (
                        <span className="text-red-400 font-bold font-mono">LOST</span>
                      ) : (
                        <span className="text-amber-400 font-bold">IN PLAY...</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )
          ) : transactions.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-xs">
              No transactions recorded yet.
            </div>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      tx.type === 'DEPOSIT'
                        ? 'bg-amber-500/20 text-amber-400'
                        : tx.type === 'WITHDRAW'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-indigo-500/20 text-indigo-400'
                    }`}
                  >
                    {tx.type === 'DEPOSIT' ? (
                      <ArrowDownToLine className="w-4 h-4" />
                    ) : (
                      <ArrowUpFromLine className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-white">
                      {tx.type === 'DEPOSIT' ? 'Deposit + 100% Bonus' : 'Instant Withdrawal'} ({tx.currency})
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      TX: {tx.txHash.slice(0, 16)}...
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <div className="font-extrabold text-white text-sm">
                    {tx.type === 'DEPOSIT' ? '+' : '-'}${tx.amount.toFixed(2)}
                  </div>
                  {tx.bonusAmount ? (
                    <div className="text-[10px] text-amber-400">
                      Bonus: +${tx.bonusAmount.toFixed(2)}
                    </div>
                  ) : null}
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      tx.status === 'NOT_APPROVED'
                        ? 'bg-amber-950/80 text-amber-400 border border-amber-500/50'
                        : tx.status === 'COMPLETED'
                        ? 'text-emerald-400'
                        : 'text-slate-300'
                    }`}
                  >
                    {tx.status === 'NOT_APPROVED' ? 'NOT APPROVED (PENDING TELEGRAM)' : tx.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
