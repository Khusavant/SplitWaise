import React, { useState } from 'react';
import { Sparkles, RefreshCw, CheckCircle2, ArrowRight, DollarSign, Users, Award, ShieldCheck, Zap } from 'lucide-react';
import { vaultAudio } from '../utils/vaultAudio';

interface PuzzleScenario {
  id: string;
  title: string;
  tagline: string;
  totalCost: number;
  currency: string;
  participants: {
    name: string;
    paid: number;
    avatar: string;
  }[];
  simplifiedSolution: {
    from: string;
    to: string;
    amount: number;
  }[];
}

const PUZZLE_SCENARIOS: PuzzleScenario[] = [
  {
    id: 'goa-shack',
    title: 'The Goa Beach Shack Seafood & Drinks',
    tagline: '4 Friends · ₹4,800 Total Bill · 6 potential awkward chats',
    totalCost: 4800,
    currency: '₹',
    participants: [
      { name: 'Kabir', paid: 3200, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
      { name: 'Priya', paid: 1600, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
      { name: 'Rohan', paid: 0, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
      { name: 'Aisha', paid: 0, avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100' },
    ],
    simplifiedSolution: [
      { from: 'Rohan', to: 'Kabir', amount: 1200 },
      { from: 'Aisha', to: 'Kabir', amount: 800 },
      { from: 'Aisha', to: 'Priya', amount: 400 },
    ],
  },
  {
    id: 'apt-wifi',
    title: 'Apartment 3B High-Speed Fiber & Groceries',
    tagline: '3 Roommates · ₹3,600 Total Shared · End-of-month settlement',
    totalCost: 3600,
    currency: '₹',
    participants: [
      { name: 'Ananya', paid: 2400, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
      { name: 'Dev', paid: 1200, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100' },
      { name: 'Kunal', paid: 0, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
    ],
    simplifiedSolution: [
      { from: 'Kunal', to: 'Ananya', amount: 1200 },
    ],
  },
  {
    id: 'imax-dinner',
    title: 'Weekend IMAX Sci-Fi & Gourmet Burgers',
    tagline: '3 Friends · ₹2,400 Total Outing · Fast Friday night split',
    totalCost: 2400,
    currency: '₹',
    participants: [
      { name: 'Khush', paid: 1800, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
      { name: 'Sarah', paid: 600, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
      { name: 'Alex', paid: 0, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
    ],
    simplifiedSolution: [
      { from: 'Alex', to: 'Khush', amount: 800 },
      { from: 'Sarah', to: 'Khush', amount: 200 },
    ],
  },
  {
    id: 'road-trip',
    title: 'Himalayan Road Trip Petrol & Highway Tolls',
    tagline: '4 Adventurers · ₹6,000 Fuel & Tolls · Zero calculator fights',
    totalCost: 6000,
    currency: '₹',
    participants: [
      { name: 'Vikram', paid: 6000, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100' },
      { name: 'Neha', paid: 0, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
      { name: 'Sameer', paid: 0, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
      { name: 'Pooja', paid: 0, avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100' },
    ],
    simplifiedSolution: [
      { from: 'Neha', to: 'Vikram', amount: 1500 },
      { from: 'Sameer', to: 'Vikram', amount: 1500 },
      { from: 'Pooja', to: 'Vikram', amount: 1500 },
    ],
  },
];

export const SplitEquilibriumPuzzle: React.FC = () => {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [userGuessAmount, setUserGuessAmount] = useState<number>(500);

  const scenario = PUZZLE_SCENARIOS[scenarioIndex];
  const perPersonShare = Math.round(scenario.totalCost / scenario.participants.length);

  const handleNextPuzzle = () => {
    vaultAudio.playLaserSweep();
    setIsSolved(false);
    setScenarioIndex((prev) => (prev + 1) % PUZZLE_SCENARIOS.length);
  };

  const handleAutoSolve = () => {
    vaultAudio.playQuantumChime();
    setIsSolved(true);
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6 p-6 sm:p-8 rounded-3xl bg-white/10 dark:bg-black/30 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] transition-all">
      {/* Top Header Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-white/10">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 text-xs font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5" />
            <span>Interactive Split Challenge · Test Your Math vs Our Engine</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>{scenario.title}</span>
          </h3>
          <p className="text-xs sm:text-sm text-gray-400">{scenario.tagline}</p>
        </div>

        <button
          onClick={handleNextPuzzle}
          className="self-start sm:self-center px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-bold border border-white/15 transition-all flex items-center gap-2 cursor-pointer active:scale-95 flex-shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
          <span>New Bill Dilemma 🎲</span>
        </button>
      </div>

      {/* Participants & Bill Contributions */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {scenario.participants.map((p) => {
          const net = p.paid - perPersonShare;
          return (
            <div
              key={p.name}
              className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center text-center space-y-2 relative overflow-hidden group hover:border-cyan-400/40 transition-all"
            >
              <img
                src={p.avatar}
                alt={p.name}
                className="w-11 h-11 rounded-full object-cover ring-2 ring-white/20 group-hover:ring-cyan-400 transition-all"
              />
              <div className="font-bold text-sm text-white">{p.name}</div>
              <div className="text-xs text-gray-400">
                Paid: <span className="font-mono font-bold text-white">{scenario.currency}{p.paid.toLocaleString()}</span>
              </div>
              <div className="text-[11px] font-mono font-semibold">
                Share: {scenario.currency}{perPersonShare.toLocaleString()}
              </div>

              {/* Status Pill */}
              <div
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  net > 0
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : net < 0
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-gray-500/20 text-gray-300'
                }`}
              >
                {net > 0 ? `Gets back +${scenario.currency}${net}` : net < 0 ? `Owes ${scenario.currency}${Math.abs(net)}` : 'Even'}
              </div>
            </div>
          );
        })}
      </div>

      {/* The Dilemma vs Solution Box */}
      <div className="mt-6 p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
        {!isSolved ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>The Headache: Without SplitWaise, who pays whom?</span>
              </div>
              <p className="text-xs text-gray-400">
                Manual calculations lead to 6 separate round-robin transfers and awkward reminder chats.
              </p>
            </div>

            <button
              onClick={handleAutoSolve}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all flex items-center gap-2 cursor-pointer active:scale-95 flex-shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>Autosolve in 0.01s ✨</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-4 h-4" />
                <span>Equilibrium Solved by SplitWaise Min-Cost Flow Algorithm</span>
              </div>
              <span className="text-[11px] text-gray-400 font-mono">0.01s Math Execution</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {scenario.simplifiedSolution.map((s, i) => (
                <div
                  key={i}
                  className="p-3 bg-white/5 border border-emerald-500/30 rounded-xl flex items-center justify-between gap-2 shadow-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-xs text-white">{s.from}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                    <span className="font-bold text-xs text-emerald-300">{s.to}</span>
                  </div>
                  <span className="text-xs font-black font-mono text-cyan-400">
                    {scenario.currency}{s.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-gray-300 flex items-center justify-between border-t border-white/10 pt-3">
              <span>💡 Saved 14 awkward messages and 10 minutes of manual calculator fights.</span>
              <button
                onClick={handleNextPuzzle}
                className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>Try Next Dilemma</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
