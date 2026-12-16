import React, { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { ChickenLogo } from './ChickenLogo';
import { PublicPage } from './Navbar';

interface FooterProps {
  onNavigatePage: (page: PublicPage) => void;
  onOpenDemoAccount: () => void;
}

const LEGAL_DOCUMENTS: Record<string, { title: string; content: string }> = {
  privacy: {
    title: 'Privacy Policy — Monkey Road Cross',
    content:
      'Monkey Road Cross is committed to protecting the privacy and security of all players. Personal account details (email, country, and preferred currency) are encrypted using 256-bit SSL security and are strictly used for account authentication and processing crypto deposits and withdrawals.',
  },
  service: {
    title: 'Service Agreement — Monkey Road Cross',
    content:
      'By registering an account on Monkey Road Cross, you confirm that you are at least 18 years old and agree to abide by our platform rules. Every Monkey Road Cross round uses a provably fair multiplier generator, and payouts are settled immediately upon pressing Cash Out.',
  },
  risk: {
    title: 'Risk Warning — Monkey Road Cross Betting',
    content:
      'Betting on multiplier games such as Monkey Road Cross involves financial risk and may result in the loss of your staked amount if a vehicle collides with the monkey before you press Cash Out. Never bet with funds you cannot afford to lose, and always use the free $10,000 Demo Account to practice responsibly.',
  },
  rules: {
    title: 'Rules of Betting — Monkey Road Cross',
    content:
      'Minimum bet is $1.00 and maximum bet is $200.00 per round. Players may choose between Easy, Medium, Hard, and Hardcore difficulty modes. Each safe jump onto a sewer manhole increases your payout multiplier. Pressing Cash Out credits Stake × Current Multiplier directly to your balance.',
  },
  payment: {
    title: 'Payment Policy — Deposits & Withdrawals',
    content:
      'Minimum deposit is $10.00 USD and minimum withdrawal is $10.00 USD. Supported cryptocurrencies include USDT (TRC-20), Bitcoin (BTC), Binance Coin (BEP-20), and Litecoin (LTC). Monkey Road Cross charges $0.00 platform fees on deposits and withdrawals.',
  },
};

export const Footer: React.FC<FooterProps> = ({
  onNavigatePage,
  onOpenDemoAccount,
}) => {
  const [activeLegalDoc, setActiveLegalDoc] = useState<string | null>(null);

  return (
    <footer className="relative z-20 bg-[#141722] border-t border-[#252a3a] text-slate-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        {/* Top Row: Monkey Road Cross Logo + 3 Columns (FAQ, About us, More) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Monkey Road Cross Brand Logo (Clicking goes to Dashboard) */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigatePage('dashboard')}
              className="inline-flex items-center gap-2 cursor-pointer focus:outline-none"
            >
              <ChickenLogo size="md" showText={true} />
            </button>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Official Monkey Road Cross multiplier betting platform. Practice with a $10,000 demo account or play live with instant crypto payouts.
            </p>
          </div>

          {/* Column 2: FAQ > */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigatePage('faq')}
              className="inline-flex items-center gap-1 text-sm font-extrabold text-white hover:text-[#00b853] transition-colors cursor-pointer"
            >
              <span>FAQ</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('faq')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  General questions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('faq')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Financial questions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('faq')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Verification
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: About us > */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigatePage('about')}
              className="inline-flex items-center gap-1 text-sm font-extrabold text-white hover:text-[#00b853] transition-colors cursor-pointer"
            >
              <span>About us</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('dashboard')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Reviews
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('contacts')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Contacts
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: More (Strictly Demo account — NO Affiliate Program, NO App Download, NO Social Media) */}
          <div className="space-y-3">
            <div className="text-sm font-extrabold text-white">More</div>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={onOpenDemoAccount}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Demo account
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Regulations & Betting Policies Row */}
        <div className="pt-8 border-t border-[#222738] space-y-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <span className="font-extrabold text-white">Regulations:</span>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('privacy')}
              className="text-slate-400 hover:text-white underline cursor-pointer"
            >
              Privacy policy
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('service')}
              className="text-slate-400 hover:text-white underline cursor-pointer"
            >
              Service agreement
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('risk')}
              className="text-slate-400 hover:text-white underline cursor-pointer"
            >
              Risk warning
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('rules')}
              className="text-slate-400 hover:text-white underline cursor-pointer"
            >
              Rules of betting
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('payment')}
              className="text-slate-400 hover:text-white underline cursor-pointer"
            >
              Payment policy
            </button>
          </div>

          {/* Betting Risk Warning Paragraph */}
          <div className="text-[11px] text-slate-400 leading-relaxed space-y-2">
            <p>
              <strong className="text-slate-300">Risk Warning:</strong> Betting on Monkey Road Cross multiplier games carries a high level of risk and may not be suitable for all players. Before deciding to place real-money bets on Monkey Road Cross, you should carefully consider your betting objectives, bankroll limits, and risk tolerance. There is a possibility that you could sustain a loss of some or all of your initial stake if you do not cash out before a lane collision. You should only bet with money that you can afford to lose, and we encourage all new players to practice first using the free $10,000 Demo Account. Strictly 18+ only.
            </p>
          </div>

          {/* Copyright */}
          <div className="pt-3 border-t border-[#222738] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => onNavigatePage('dashboard')}
              className="font-bold text-slate-300 hover:text-white cursor-pointer"
            >
              Monkey Road Cross © 2024–2026. All rights reserved.
            </button>
            <span>18+ Responsible Multiplier Betting Platform</span>
          </div>
        </div>
      </div>

      {/* Legal Policy Modal */}
      {activeLegalDoc && LEGAL_DOCUMENTS[activeLegalDoc] && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1c202e] border border-[#2f364d] p-6 space-y-4 shadow-2xl text-slate-200">
            <div className="flex items-center justify-between border-b border-[#2a3045] pb-3">
              <h3 className="text-base font-extrabold text-white">
                {LEGAL_DOCUMENTS[activeLegalDoc].title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="p-1 rounded-lg hover:bg-[#252a3a] text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {LEGAL_DOCUMENTS[activeLegalDoc].content}
            </p>
            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="px-5 py-2 rounded-lg bg-[#00b853] text-white font-bold text-xs cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
