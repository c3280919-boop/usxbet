import React from 'react';
import { TrendingUp, Sparkles, Zap, Flame, ShieldAlert } from 'lucide-react';

interface MarketItem {
  pair: string;
  price: string;
  change: string;
  isPositive: boolean;
  highlight?: boolean;
}

const MARKET_DATA: MarketItem[] = [
  { pair: 'BTC/USDT', price: '$94,820.50', change: '+3.42%', isPositive: true },
  { pair: 'USDT (TRC20)', price: '$1.0000', change: 'RECOMMENDED • 100% BONUS', isPositive: true, highlight: true },
  { pair: 'BNB/USDT (BEP20)', price: '$642.80', change: '+2.45%', isPositive: true },
  { pair: 'LTC/USDT', price: '$96.40', change: '+1.80%', isPositive: true },
  { pair: 'USX 24H PAYOUTS', price: '$1,482,900', change: 'INSTANT 24/7', isPositive: true, highlight: true },
  { pair: 'RED BULL ARENA', price: '2.0x MULTIPLIER', change: 'HIGH WIN RATE', isPositive: true },
  { pair: 'BLACK BULL ARENA', price: '2.0x MULTIPLIER', change: 'HIGH WIN RATE', isPositive: true },
  { pair: 'PROMO CODE', price: '$10 = $20 BALANCE', change: 'NO WAGER LOCK', isPositive: true, highlight: true },
];

export const MarketTickerTape: React.FC = () => {
  return (
    <div className="w-full bg-[#050811] border-b border-slate-800/80 py-1.5 px-3 overflow-hidden text-xs relative z-50">
      <div className="animate-marquee items-center gap-6 whitespace-nowrap">
        
        {/* Render repeated market data for infinite scroll loop */}
        {[...MARKET_DATA, ...MARKET_DATA, ...MARKET_DATA].map((item, idx) => (
          <div key={idx} className="inline-flex items-center gap-2 px-2 shrink-0">
            {item.highlight ? (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            )}

            <span className={`font-mono font-bold ${item.highlight ? 'text-amber-400 font-extrabold' : 'text-slate-300'}`}>
              {item.pair}
            </span>

            <span className="font-mono text-white font-extrabold">
              {item.price}
            </span>

            <span
              className={`font-mono text-[10px] font-bold px-1.5 py-0.2 rounded ${
                item.highlight
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : item.isPositive
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/20 text-red-400'
              }`}
            >
              {item.change}
            </span>

            <span className="text-slate-700 ml-2 font-mono">|</span>
          </div>
        ))}

      </div>
    </div>
  );
};
