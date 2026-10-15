import React, { useState } from 'react';
import {
  X,
  Headphones,
  Send,
  User,
  Bot,
  Sparkles,
  HelpCircle,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  time: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    sender: 'agent',
    text: 'Hello! Welcome to USX BET VIP Support. I am Alex, your 24/7 account specialist. How can I assist you with your $10 deposit, 100% bonus, or Bull Arena bets today?',
    time: 'Just now',
  },
];

const QUICK_TOPICS = [
  'How do I claim the 100% bonus?',
  'Why is USDT TRC20 recommended?',
  'What is the minimum withdrawal amount?',
  'Can I withdraw without placing bets?',
];

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    sounds.playChip();
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      time: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    // Auto smart response
    setTimeout(() => {
      let reply = 'Thank you for your inquiry! Our systems operate 24/7. Your transaction and gameplay are protected by provably fair cryptographic protocols.';
      const lower = text.toLowerCase();
      if (lower.includes('bonus') || lower.includes('100%')) {
        reply = 'USX BET provides an instant 100% matching bonus on all deposits starting at $10! For example, depositing $10 gives you $20 total balance immediately, with instant withdrawal supported.';
      } else if (lower.includes('trc20') || lower.includes('usdt')) {
        reply = 'USDT (TRC20) is our RECOMMENDED payment method because TRON network transactions confirm within 30 seconds with ultra-low fees, ensuring instantaneous deposit crediting!';
      } else if (lower.includes('withdraw') || lower.includes('minimum')) {
        reply = 'The minimum withdrawal is $10.00. All withdrawals are processed automatically 24/7 within 1-3 minutes directly to your chosen crypto wallet.';
      } else if (lower.includes('without placing bet') || lower.includes('without bets')) {
        reply = 'Yes! You can deposit $10, receive your 100% bonus ($20 total balance), and initiate a withdrawal anytime whether you bet in the arena or not.';
      }

      const agentMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'agent',
        text: reply,
        time: 'Just now',
      };
      setMessages((prev) => [...prev, agentMsg]);
      setIsTyping(false);
      sounds.playChip();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl h-[560px] rounded-3xl bg-slate-900 border-2 border-amber-500/60 shadow-[0_0_60px_rgba(245,158,11,0.25)] flex flex-col overflow-hidden">
        
        {/* Support Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/90">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold">
                <Headphones className="w-5 h-5" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-white font-['Outfit']">
                  USX BET 24/7 VIP SUPPORT
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Online
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Agent: Alex • Average response time: &lt; 30s
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close support modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#080b12]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'agent' && (
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-md ${
                  m.sender === 'user'
                    ? 'bg-amber-500 text-black font-semibold rounded-tr-none'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                {m.text}
                <div
                  className={`text-[9px] mt-1 text-right ${
                    m.sender === 'user' ? 'text-black/60 font-mono' : 'text-slate-500 font-mono'
                  }`}
                >
                  {m.time}
                </div>
              </div>

              {m.sender === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white shrink-0 mt-0.5 font-bold text-xs">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-400 italic">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span>Alex is typing response...</span>
            </div>
          )}
        </div>

        {/* Quick FAQ Chips */}
        <div className="p-2.5 bg-slate-950 border-t border-slate-800 flex items-center gap-1.5 overflow-x-auto text-[11px]">
          {QUICK_TOPICS.map((topic, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSendMessage(topic)}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400 text-slate-300 hover:text-white transition-colors"
            >
              {topic}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-slate-950 border-t border-slate-800/80 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder="Type your question here..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:border-amber-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleSendMessage()}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-1 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </div>

      </div>
    </div>
  );
};
