import React from 'react';
import { User, Summary } from '../types';
import { Spatial3DCard } from './Spatial3DCard';
import { Sparkles, TrendingUp, HeartHandshake } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface EmotionalBalanceCardProps {
  currentUser: User | null;
  summary: Summary | null;
  onOpenAddExpense: () => void;
  onOpenSettleUp: () => void;
  onOpenBills?: () => void;
  expensesCount?: number;
}

export const EmotionalBalanceCard: React.FC<EmotionalBalanceCardProps> = ({
  currentUser,
  summary,
  onOpenAddExpense,
  onOpenSettleUp,
  onOpenBills,
  expensesCount,
}) => {
  const youAreOwed = summary?.you_are_owed ?? 0;
  const youOwe = summary?.you_owe ?? 0;
  const totalBalance = summary?.total_balance ?? 0;

  const firstName = currentUser?.first_name || 'Friend';

  // Emotional subtitle based on state
  const getEmotionalSubtitle = () => {
    if (totalBalance === 0 && youOwe === 0 && youAreOwed === 0) {
      return "You're completely settled up! Zero money awkwardness ✨";
    }
    if (youOwe === 0 && youAreOwed > 0) {
      return "You're all caught up! Friends owe you some cash 💰";
    }
    if (youOwe > 0 && youAreOwed > 0) {
      return "A few shared balances active among friends 🤝";
    }
    if (youOwe > 0 && youAreOwed === 0) {
      return "Quick ping away from clear accounts with friends 🌱";
    }
    return "You're all caught up with most people.";
  };

  return (
    <Spatial3DCard maxTilt={5} glare={true}>
      <div className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-[#e2e8f0] dark:border-white/10 rounded-3xl p-4 sm:p-6 shadow-antigravity transition-all">
        {/* Friendly Top Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>Hey {firstName}! 👋</span>
                {currentUser?.id && (
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-white/10">
                    ID: #{currentUser.id}
                  </span>
                )}
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 dark:bg-teal-950/40 text-[#148c73] dark:text-[#34d399] border border-teal-200/60 dark:border-teal-800/40">
                <Sparkles className="w-3 h-3 mr-1" />
                Peace of mind
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-0.5">
              {getEmotionalSubtitle()}
            </p>
          </div>

          {/* Animated Coin Mascot */}
          <div className="relative flex-shrink-0 animate-coin-mascot select-none" title="SplitWaise Peace of Mind Coin">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-md">
              {/* Outer gold rim */}
              <circle cx="24" cy="24" r="22" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
              {/* Inner shiny disc */}
              <circle cx="24" cy="24" r="18" fill="#FEF08A" stroke="#EAB308" strokeWidth="1.5" />
              {/* Cute smiling face */}
              <circle cx="18" cy="20" r="2" fill="#713F12" />
              <circle cx="30" cy="20" r="2" fill="#713F12" />
              {/* Cheerful blush */}
              <circle cx="15" cy="24" r="2" fill="#FCA5A5" opacity="0.8" />
              <circle cx="33" cy="24" r="2" fill="#FCA5A5" opacity="0.8" />
              {/* Smile curve */}
              <path d="M19 26C21 29 27 29 29 26" stroke="#713F12" strokeWidth="2" strokeLinecap="round" />
              {/* Waving little hand */}
              <path d="M38 16C41 13 43 15 42 18" stroke="#CA8A04" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-[#111827] animate-ping" />
          </div>
        </div>

        {/* Dual-Zone Organic Wave Balance Surface */}
        <div className="relative rounded-2xl overflow-hidden border border-gray-200/80 dark:border-white/10 shadow-inner flex flex-col sm:flex-row">
          {/* Left Zone: You're Owed (Mint Green / Emerald) */}
          <div className="flex-1 bg-gradient-to-br from-[#d1fae5] to-[#a7f3d0] dark:from-[#064e3b]/80 dark:to-[#047857]/60 p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden transition-all">
            <div className="relative z-10">
              <span className="text-[11px] uppercase font-black text-emerald-800 dark:text-emerald-300 tracking-wider">
                You're owed
              </span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-950 dark:text-white tabular-nums tracking-tight mt-1">
                {formatCurrency(youAreOwed)}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800/80 dark:text-emerald-200/90 relative z-10">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Incoming from friends</span>
            </div>
          </div>

          {/* Organic Wave Divider (SVG Curve in Desktop, Horizontal wave in Mobile) */}
          <div className="hidden sm:block absolute left-1/2 top-0 bottom-0 w-8 -translate-x-1/2 z-10 pointer-events-none">
            <svg
              className="h-full w-full fill-[#d1fae5] dark:fill-[#064e3b]/80"
              viewBox="0 0 32 120"
              preserveAspectRatio="none"
            >
              <path d="M0,0 C16,40 16,80 0,120 L32,120 L32,0 Z" />
            </svg>
          </div>

          {/* Right Zone: You Owe (Soft Peach / Coral with Breathing Heartbeat) */}
          <div className="flex-1 bg-gradient-to-br from-[#ffedd5] to-[#fed7aa] dark:from-[#7c2d12]/80 dark:to-[#9a3412]/60 p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden transition-all">
            <div className="relative z-10">
              <span className="text-[11px] uppercase font-black text-orange-900 dark:text-orange-200 tracking-wider">
                You owe
              </span>
              <div
                className={`text-2xl sm:text-3xl font-black text-orange-950 dark:text-white tabular-nums tracking-tight mt-1 transition-transform ${
                  youOwe > 0 ? 'animate-gentle-breathe' : ''
                }`}
                title={youOwe > 0 ? 'Gentle breathing pulse: no dread, easy settlement!' : ''}
              >
                {formatCurrency(youOwe)}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between relative z-10">
              <span className="text-[11px] font-semibold text-orange-900/80 dark:text-orange-200/90 flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>To be settled</span>
              </span>

              {youOwe > 0 && (
                <button
                  onClick={onOpenSettleUp}
                  className="px-2.5 py-1 bg-[#ff5722] hover:bg-[#e64a19] text-white text-[11px] font-bold rounded-lg shadow-xs cursor-pointer active:scale-95 transition-all"
                >
                  Clear balance
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Quick Footer Action Bar */}
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-gray-500 dark:text-gray-400 font-medium">Net position:</span>
            <span
              className={`font-black tabular-nums text-sm ${
                totalBalance >= 0
                  ? 'text-[#10b981] dark:text-[#34d399]'
                  : 'text-[#ff5722] dark:text-[#ff7a50]'
              }`}
            >
              {totalBalance >= 0 ? '+' : ''}{formatCurrency(totalBalance)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onOpenBills && (
              <button
                onClick={onOpenBills}
                className="text-gray-600 dark:text-gray-300 hover:text-[#148c73] dark:hover:text-[#34d399] font-bold cursor-pointer flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                title="View all bills and expenses"
              >
                <span>🧾 Bills</span>
                {expensesCount !== undefined && expensesCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-[#148c73] dark:text-[#34d399] font-bold">
                    {expensesCount}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={onOpenAddExpense}
              className="text-[#148c73] dark:text-[#34d399] hover:underline font-bold cursor-pointer min-h-[32px] flex items-center"
            >
              + Split an expense
            </button>
          </div>
        </div>
      </div>
    </Spatial3DCard>
  );
};
