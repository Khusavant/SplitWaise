import React from 'react';
import { Group, Friend, Summary } from '../types';
import { NavView } from './LeftSidebar';
import { Spatial3DCard } from './Spatial3DCard';
import { ArrowUpRight, ArrowDownLeft, Sparkles, Shield } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface RightSidebarProps {
  currentView: NavView;
  selectedGroup: Group | null;
  selectedFriend: Friend | null;
  summary: Summary | null;
  onToggleSimplifyDebts?: () => void;
  onOpenSettleUp: (targetUserId?: number, targetAmount?: number) => void;
  onOpenNudge?: (targetName: string, amount: number) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  currentView,
  selectedGroup,
  selectedFriend,
  summary,
  onToggleSimplifyDebts,
  onOpenSettleUp,
  onOpenNudge,
}) => {
  return (
    <aside className="w-full lg:w-72 p-3 sm:p-4 flex flex-col gap-5 text-[#333333] dark:text-gray-100 transition-colors">
      {/* 1. Global Balance Summary Widget with 3D Spatial Tilt */}
      {currentView !== 'group' && (
        <Spatial3DCard maxTilt={6} glare={true}>
          <div className="bg-white dark:bg-[#111827] border border-[#e2e8f0] dark:border-white/10 rounded-2xl p-4 shadow-antigravity space-y-4">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Your Total Balance
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                  <ArrowDownLeft className="w-4 h-4 text-[#ff5722]" />
                  <span>You owe</span>
                </div>
                <span className="font-bold text-[#ff5722] tabular-nums text-base">
                  {formatCurrency(summary?.you_owe ?? 0)}
                </span>
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                  <ArrowUpRight className="w-4 h-4 text-[#10b981] dark:text-[#34d399]" />
                  <span>You are owed</span>
                </div>
                <span className="font-bold text-[#10b981] dark:text-[#34d399] tabular-nums text-base">
                  {formatCurrency(summary?.you_are_owed ?? 0)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Total balance</span>
                <span
                  className={`font-black tabular-nums text-lg ${
                    (summary?.total_balance ?? 0) >= 0 ? 'text-[#10b981] dark:text-[#34d399]' : 'text-[#ff5722]'
                  }`}
                >
                  {formatCurrency(summary?.total_balance ?? 0)}
                </span>
              </div>
            </div>
          </div>
        </Spatial3DCard>
      )}

      {/* 2. Group Context: Group Balances & Simplify Debts Engine */}
      {currentView === 'group' && selectedGroup && (
        <GroupBalancesWidget
          selectedGroup={selectedGroup}
          onToggleSimplifyDebts={onToggleSimplifyDebts}
          onOpenNudge={onOpenNudge}
        />
      )}

      {/* 3. Friend Context: Settle Up CTA & Friendly Nudge */}
      {currentView === 'friend' && selectedFriend && (
        <div className="bg-white dark:bg-[#111827] border border-[#e2e8f0] dark:border-white/10 rounded-2xl p-4 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            Friendship Balance
          </h3>

          <div className="text-center py-2">
            <div className="text-2xl font-black tabular-nums">
              {selectedFriend.netBalance === 0 ? (
                <span className="text-gray-400">Settled up ✨</span>
              ) : selectedFriend.netBalance > 0 ? (
                <span className="text-[#10b981] dark:text-[#34d399]">Owes you {formatCurrency(selectedFriend.netBalance)}</span>
              ) : (
                <span className="text-[#ff5722] animate-gentle-breathe inline-block">You owe {formatCurrency(Math.abs(selectedFriend.netBalance))}</span>
              )}
            </div>
          </div>

          <button
            onClick={() => onOpenSettleUp(selectedFriend.id, Math.abs(selectedFriend.netBalance))}
            className="w-full bg-[#1cc29f] hover:bg-[#148c73] active:bg-[#0f6b57] text-white py-3 rounded-xl font-bold text-sm shadow transition-colors cursor-pointer min-h-[44px]"
          >
            Settle up with {selectedFriend.first_name}
          </button>

          {selectedFriend.netBalance > 0 && onOpenNudge && (
            <button
              onClick={() => onOpenNudge(selectedFriend.first_name, selectedFriend.netBalance)}
              className="w-full bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 py-2.5 rounded-xl font-bold text-xs border border-indigo-200 dark:border-indigo-800/50 transition-all cursor-pointer flex items-center justify-center gap-1.5 animate-nudge-ring active:scale-95"
            >
              <span>👋 Gently Nudge {selectedFriend.first_name}</span>
            </button>
          )}
        </div>
      )}
    </aside>
  );
};

export const GroupBalancesWidget: React.FC<{
  selectedGroup: Group;
  onToggleSimplifyDebts?: () => void;
  onOpenNudge?: (targetName: string, amount: number) => void;
}> = ({ selectedGroup, onToggleSimplifyDebts, onOpenNudge }) => {
  return (
    <div className="space-y-4">
      {/* Group Balances Card with 3D Spatial Depth */}
      <Spatial3DCard maxTilt={5} glare={true}>
        <div className="bg-white/95 dark:bg-[#111827]/90 backdrop-blur-md border border-[#e2e8f0] dark:border-white/10 rounded-2xl p-4 shadow-antigravity space-y-3.5">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-white/5">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Group Balances
            </h3>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-semibold bg-gray-100 dark:bg-white/5 px-2 py-0.5 rounded-full">
              {selectedGroup.members?.length || 0} members
            </span>
          </div>

          <div className="space-y-2.5">
            {selectedGroup.members?.map((member) => {
              const bal = member.netBalance ?? 0;
              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between text-sm py-2 px-2.5 rounded-xl bg-gray-50/70 dark:bg-white/[0.03] border border-gray-100 dark:border-white/5 hover:border-gray-200 dark:hover:border-white/10 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 shadow-2xs">
                      {member.first_name[0]}
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {member.first_name}
                    </span>
                  </div>

                  <div className="text-right flex-shrink-0">
                    {bal === 0 ? (
                      <span className="text-xs text-gray-400 font-semibold">settled</span>
                    ) : bal > 0 ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-black bg-emerald-50 dark:bg-emerald-950/40 text-[#10b981] dark:text-[#34d399] border border-emerald-200/80 dark:border-emerald-800/40 tabular-nums shadow-2xs">
                        gets back {formatCurrency(bal)}
                      </span>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-black bg-orange-50 dark:bg-orange-950/40 text-[#ff5722] border border-orange-200/80 dark:border-orange-800/40 tabular-nums shadow-2xs">
                          owes {formatCurrency(Math.abs(bal))}
                        </span>
                        {onOpenNudge && (
                          <button
                            onClick={() => onOpenNudge(member.first_name, Math.abs(bal))}
                            className="px-1.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-[10px] font-bold border border-indigo-200 dark:border-indigo-800/40 cursor-pointer active:scale-95 transition-all"
                            title={`Gently nudge ${member.first_name}`}
                          >
                            👋 Nudge
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Spatial3DCard>

      {/* SIMPLIFY DEBTS Live Optimizer Box with Spatial 3D Tilt */}
      <Spatial3DCard maxTilt={6} glare={true}>
        <div className="bg-[#e8f9f5]/90 dark:bg-[#0d2822]/90 backdrop-blur-md border border-[#1cc29f]/40 dark:border-[#1cc29f]/30 rounded-2xl p-4 shadow-antigravity space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#148c73] dark:text-[#34d399] font-black text-sm">
              <Sparkles className="w-4 h-4 text-[#1cc29f]" />
              <span>Simplify Debts</span>
            </div>

            {/* Toggle Switch with 44px touch area */}
            <button
              onClick={onToggleSimplifyDebts}
              className="p-1 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer focus:outline-none"
              aria-label="Toggle Simplify Debts"
            >
              <div
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  selectedGroup.simplify_debts ? 'bg-[#1cc29f]' : 'bg-gray-300 dark:bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                    selectedGroup.simplify_debts ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </div>
            </button>
          </div>

          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            SplitWaise connects cross-debts across the group using Greedy Priority Queue matching to eliminate circular transfers.
          </p>

          {/* Simplified Repayments stream */}
          {selectedGroup.simplified_debts && selectedGroup.simplified_debts.length > 0 ? (
            <div className="space-y-2 pt-2 border-t border-[#1cc29f]/20">
              <span className="text-[10px] uppercase font-bold text-[#148c73] dark:text-[#34d399] tracking-wider">
                Optimal Repayment Plan:
              </span>
              {selectedGroup.simplified_debts.map((debt, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-white dark:bg-[#111827] rounded-xl p-3 text-xs border border-[#1cc29f]/30 dark:border-white/10 shadow-2xs hover:border-[#1cc29f]/60 transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-200">
                    <span className="font-bold text-gray-900 dark:text-white">{debt.fromUserName}</span>
                    <span className="text-[#1cc29f] font-bold">→</span>
                    <span className="font-bold text-gray-900 dark:text-white">{debt.toUserName}</span>
                  </div>
                  <span className="font-black text-[#148c73] dark:text-[#34d399] tabular-nums text-sm bg-teal-50 dark:bg-teal-950/50 px-2 py-0.5 rounded-lg border border-teal-200/60 dark:border-teal-800/40 shadow-2xs">
                    {formatCurrency(debt.amount, debt.currencyCode)}
                  </span>
                </div>
              ))}
              {selectedGroup.privacy_mode === 'private_bilateral' && (
                <div className="p-2 bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/30 rounded-xl text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-1.5 font-medium">
                  <Shield className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span>Indian Privacy Mode Active: Only your direct debts are displayed.</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-emerald-700 dark:text-emerald-400 italic pt-1 font-medium">
              All debts in this group are fully settled up! 🎉
            </div>
          )}
        </div>
      </Spatial3DCard>
    </div>
  );
};
