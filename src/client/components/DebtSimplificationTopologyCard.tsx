import React from 'react';
import { Group, User } from '../types';
import { Spatial3DCard } from './Spatial3DCard';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface DebtSimplificationTopologyCardProps {
  selectedGroup: Group;
  currentUser: User | null;
  onToggleSimplifyDebts?: () => void;
  onOpenNudge?: (targetName: string, amount: number) => void;
}

export const DebtSimplificationTopologyCard: React.FC<DebtSimplificationTopologyCardProps> = ({
  selectedGroup,
  currentUser,
  onToggleSimplifyDebts,
  onOpenNudge,
}) => {
  const members = selectedGroup.members || [];
  const debts = selectedGroup.simplified_debts || [];
  const rawDebtsCount = (members.length * (members.length - 1)) / 2;
  const isSimplified = !!selectedGroup.simplify_debts;

  return (
    <Spatial3DCard maxTilt={5} glare={true}>
      <div className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-[#e2e8f0] dark:border-white/10 rounded-3xl p-4 sm:p-6 shadow-antigravity space-y-4">
        {/* Header with Switch */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-gray-900 dark:text-white font-black text-base sm:text-lg">
              <Sparkles className="w-4 h-4 text-[#1cc29f]" />
              <span>Debt Simplification Graph</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {isSimplified
                ? `${rawDebtsCount} debts simplified into ${debts.length} easy paths! ✨`
                : 'Raw pairwise debts active (toggle on to optimize)'}
            </p>
          </div>

          {/* Toggle Switch */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-gray-500 hidden sm:inline">
              Simplify ({isSimplified ? 'On' : 'Off'})
            </span>
            <button
              onClick={onToggleSimplifyDebts}
              className="p-1 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer focus:outline-none"
              aria-label="Toggle Simplify Debts"
            >
              <div
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  isSimplified ? 'bg-[#1cc29f]' : 'bg-gray-300 dark:bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                    isSimplified ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* Visual Member Node Network (Inspired by Image 1) */}
        <div className="relative bg-gradient-to-b from-[#f8fafc] to-[#eef2f6] dark:from-white/[0.02] dark:to-white/[0.04] rounded-2xl p-4 sm:p-5 border border-gray-200/70 dark:border-white/5 overflow-hidden">
          {/* Member Avatars Row */}
          <div className="flex items-center justify-around gap-2 mb-4">
            {members.slice(0, 4).map((m) => {
              const isMe = m.id === currentUser?.id;
              const netBal = m.netBalance ?? 0;

              return (
                <div key={m.id} className="flex flex-col items-center gap-1.5 text-center">
                  <div className="relative">
                    <div
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-black text-sm shadow-sm border-2 ${
                        isMe
                          ? 'bg-gradient-to-tr from-teal-500 to-emerald-400 text-white border-white dark:border-[#111827] ring-2 ring-emerald-400/50'
                          : netBal >= 0
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                          : 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-700'
                      }`}
                    >
                      {m.first_name[0]}
                    </div>
                    {netBal !== 0 && (
                      <span
                        className={`absolute -bottom-1 -right-1 text-[9px] font-black px-1.5 py-0.2 rounded-full border shadow-2xs ${
                          netBal > 0
                            ? 'bg-emerald-500 text-white border-white'
                            : 'bg-[#ff5722] text-white border-white'
                        }`}
                      >
                        {netBal > 0 ? '+' : ''}{formatCurrency(Math.abs(netBal))}
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate max-w-[65px]">
                    {isMe ? 'You' : m.first_name}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Simplified Repayment Paths List */}
          <div className="space-y-2 pt-2 border-t border-gray-200/60 dark:border-white/10">
            {debts.length > 0 ? (
              debts.map((debt, idx) => {
                const isTargetingMe = debt.toUserId === currentUser?.id;
                const isFromMe = debt.fromUserId === currentUser?.id;

                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between bg-white dark:bg-[#111827] rounded-xl px-3.5 py-2.5 text-xs border border-gray-200/80 dark:border-white/10 shadow-2xs hover:border-[#1cc29f]/40 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-gray-900 dark:text-white">
                        {debt.fromUserName}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#1cc29f]" />
                      <span className="font-extrabold text-gray-900 dark:text-white">
                        {debt.toUserName}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-black text-[#148c73] dark:text-[#34d399] tabular-nums text-sm bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-lg border border-teal-200/60 dark:border-teal-800/40">
                        {formatCurrency(debt.amount)}
                      </span>

                      {/* Nudge button if this person owes me */}
                      {isTargetingMe && onOpenNudge && (
                        <button
                          onClick={() => onOpenNudge(debt.fromUserName, debt.amount)}
                          className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 font-bold text-[10px] cursor-pointer flex items-center gap-1 active:scale-95 transition-all"
                          title="Send a friendly, gentle nudge"
                        >
                          <span>👋 Nudge</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-2 text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>All group members are settled up! Zero debts remaining 🎉</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Spatial3DCard>
  );
};
