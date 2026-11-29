import React, { useState } from 'react';
import { Sparkles, RefreshCw, ArrowRight, CheckCircle2, Zap, Users, ShieldCheck, HelpCircle } from 'lucide-react';
import { soundFX } from '../utils/soundFX';

interface Scenario {
  id: string;
  title: string;
  tagline: string;
  totalCost: number;
  currency: string;
  payerName: string;
  friends: {
    name: string;
    paid: number;
    avatar: string;
  }[];
  transfers: {
    from: string;
    to: string;
    amount: number;
  }[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'pizza',
    title: '🍕 Friday Pizza & Drinks Party',
    tagline: '3 Friends · ₹1,500 Total Bill',
    totalCost: 1500,
    currency: '₹',
    payerName: 'Rohan',
    friends: [
      { name: 'Rohan', paid: 1500, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
      { name: 'Priya', paid: 0, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
      { name: 'Kabir', paid: 0, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
    ],
    transfers: [
      { from: 'Priya', to: 'Rohan', amount: 500 },
      { from: 'Kabir', to: 'Rohan', amount: 500 },
    ],
  },
  {
    id: 'goa',
    title: '🏖️ Goa Beach Shack Dinner',
    tagline: '4 Friends · ₹4,800 Total Bill',
    totalCost: 4800,
    currency: '₹',
    payerName: 'Kabir & Priya',
    friends: [
      { name: 'Kabir', paid: 3200, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
      { name: 'Priya', paid: 1600, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
      { name: 'Rohan', paid: 0, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
      { name: 'Aisha', paid: 0, avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100' },
    ],
    transfers: [
      { from: 'Rohan', to: 'Kabir', amount: 1200 },
      { from: 'Aisha', to: 'Kabir', amount: 800 },
      { from: 'Aisha', to: 'Priya', amount: 400 },
    ],
  },
  {
    id: 'cinema',
    title: '🍿 Weekend Cinema & IMAX',
    tagline: '3 Friends · ₹2,400 Total Bill',
    totalCost: 2400,
    currency: '₹',
    payerName: 'Vikram',
    friends: [
      { name: 'Vikram', paid: 2400, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100' },
      { name: 'Ananya', paid: 0, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
      { name: 'Sameer', paid: 0, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
    ],
    transfers: [
      { from: 'Ananya', to: 'Vikram', amount: 800 },
      { from: 'Sameer', to: 'Vikram', amount: 800 },
    ],
  },
];

export const SplitSimulator: React.FC = () => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'problem' | 'solution'>('solution');
  const [showGuide, setShowGuide] = useState(false);

  const scenario = SCENARIOS[scenarioIdx];
  const share = Math.round(scenario.totalCost / scenario.friends.length);

  const handleNext = () => {
    soundFX.playTick();
    setScenarioIdx((prev) => (prev + 1) % SCENARIOS.length);
  };

  return (
    <div className="w-full max-w-3xl mx-auto my-6 p-5 sm:p-7 rounded-3xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-2xl border border-gray-200/80 dark:border-white/10 shadow-2xl transition-all">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-gray-100 dark:border-white/10">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1cc29f]/10 text-[#148c73] dark:text-[#34d399] text-[11px] font-bold uppercase tracking-wider mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span>How SplitWaise Works · 3-Step Process</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
            {scenario.title}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {scenario.tagline} · Each person's fair share: <strong className="text-gray-800 dark:text-gray-200">{scenario.currency}{share}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
          <button
            onClick={() => setShowGuide(!showGuide)}
            className="p-2 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            title="What is this puzzle and how to solve it?"
          >
            <HelpCircle className="w-4 h-4 text-[#1cc29f]" />
            <span className="hidden sm:inline">How It Works</span>
          </button>
          <button
            onClick={handleNext}
            className="px-3.5 py-2 rounded-xl bg-[#1cc29f]/10 hover:bg-[#1cc29f]/20 text-[#148c73] dark:text-[#34d399] text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Another Bill</span>
          </button>
        </div>
      </div>

      {/* Explanatory Guide Box (shown when user taps How It Works) */}
      {showGuide && (
        <div className="mt-4 p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/40 text-xs text-teal-950 dark:text-teal-200 space-y-2 animate-in fade-in">
          <div className="font-bold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#1cc29f]" />
            <span>The 3-Step Process of SplitWaise:</span>
          </div>
          <ol className="list-decimal list-inside space-y-1 text-[11px] leading-relaxed text-teal-900/90 dark:text-teal-200/90">
            <li><strong>The Expense:</strong> One or more friends pay the upfront bill at a restaurant, hotel, or flight.</li>
            <li><strong>The Split:</strong> The bill is divided equally (or by custom percentage). You never need to calculate manually.</li>
            <li><strong>Debt Simplification:</strong> Instead of everyone paying each other multiple times, SplitWaise calculates the minimum number of UPI transfers so everyone is settled in 1 tap!</li>
          </ol>
        </div>
      )}

      {/* Group Members Contributing */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {scenario.friends.map((f) => {
          const net = f.paid - share;
          return (
            <div
              key={f.name}
              className="p-3 rounded-2xl bg-gray-50 dark:bg-white/[0.04] border border-gray-200/80 dark:border-white/5 flex flex-col items-center text-center space-y-1.5"
            >
              <img
                src={f.avatar}
                alt={f.name}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-[#1cc29f]/30"
              />
              <div className="font-bold text-xs text-gray-900 dark:text-white">{f.name}</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">
                Paid: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{scenario.currency}{f.paid}</span>
              </div>
              <div
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  net > 0
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40'
                    : net < 0
                    ? 'bg-orange-50 dark:bg-orange-950/50 text-[#ff5722] dark:text-[#ff7a50] border border-orange-200 dark:border-orange-800/40'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-500'
                }`}
              >
                {net > 0 ? `Gets back +${scenario.currency}${net}` : net < 0 ? `Owes ${scenario.currency}${Math.abs(net)}` : 'Even'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Solution Banner */}
      <div className="mt-5 p-4 rounded-2xl bg-gradient-to-br from-[#1cc29f]/10 to-teal-500/5 border border-[#1cc29f]/20 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-[#148c73] dark:text-[#34d399] flex items-center gap-1.5 uppercase tracking-wide">
            <CheckCircle2 className="w-4 h-4 text-[#1cc29f]" />
            <span>Optimal Settlement (Simplified in 0.01s)</span>
          </div>
          <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400">
            {scenario.transfers.length} {scenario.transfers.length === 1 ? 'transfer' : 'transfers'} total
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {scenario.transfers.map((t, i) => (
            <div
              key={i}
              className="p-2.5 rounded-xl bg-white dark:bg-[#1f293d] border border-gray-200/80 dark:border-white/10 flex items-center justify-between shadow-2xs"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-gray-800 dark:text-gray-200">
                <span className="font-bold text-gray-900 dark:text-white">{t.from}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#1cc29f]" />
                <span className="font-bold text-gray-900 dark:text-white">{t.to}</span>
              </div>
              <span className="font-mono font-black text-xs text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40">
                {scenario.currency}{t.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
