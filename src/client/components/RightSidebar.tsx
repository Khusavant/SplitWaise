import React from 'react';
import { Group, Friend, Summary } from '../types';
import { NavView } from './LeftSidebar';
import { Spatial3DCard } from './Spatial3DCard';
import { ArrowUpRight, ArrowDownLeft, Sparkles } from 'lucide-react';

interface RightSidebarProps {
  currentView: NavView;
  selectedGroup: Group | null;
  selectedFriend: Friend | null;
  summary: Summary | null;
  onToggleSimplifyDebts?: () => void;
  onOpenSettleUp: (targetUserId?: number, targetAmount?: number) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  currentView,
  selectedGroup,
  selectedFriend,
  summary,
  onToggleSimplifyDebts,
  onOpenSettleUp,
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
                  ${summary?.you_owe?.toFixed(2) || '0.00'}
                </span>
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                  <ArrowUpRight className="w-4 h-4 text-[#10b981] dark:text-[#34d399]" />
                  <span>You are owed</span>
                </div>
                <span className="font-bold text-[#10b981] dark:text-[#34d399] tabular-nums text-base">
                  ${summary?.you_are_owed?.toFixed(2) || '0.00'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Total balance</span>
                <span
                  className={`font-black tabular-nums text-lg ${
                    (summary?.total_balance ?? 0) >= 0 ? 'text-[#10b981] dark:text-[#34d399]' : 'text-[#ff5722]'
                  }`}
                >
                  {(summary?.total_balance ?? 0) >= 0 ? '+' : ''}$
                  {summary?.total_balance?.toFixed(2) || '0.00'}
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
        />
      )}

      {/* 3. Friend Context: Settle Up CTA */}
      {currentView === 'friend' && selectedFriend && (
        <div className="bg-white dark:bg-[#111827] border border-[#e2e8f0] dark:border-white/10 rounded-2xl p-4 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            Friendship Balance
          </h3>

          <div className="text-center py-2">
            <div className="text-2xl font-black tabular-nums">
              {selectedFriend.netBalance === 0 ? (
                <span className="text-gray-400">Settled up</span>
              ) : selectedFriend.netBalance > 0 ? (
                <span className="text-[#10b981] dark:text-[#34d399]">Owes you ${selectedFriend.netBalance.toFixed(2)}</span>
              ) : (
                <span className="text-[#ff5722]">You owe ${Math.abs(selectedFriend.netBalance).toFixed(2)}</span>
              )}
            </div>
          </div>

          <button
            onClick={() => onOpenSettleUp(selectedFriend.id, Math.abs(selectedFriend.netBalance))}
            className="w-full bg-[#1cc29f] hover:bg-[#148c73] active:bg-[#0f6b57] text-white py-3 rounded-xl font-bold text-sm shadow transition-colors cursor-pointer min-h-[44px]"
          >
            Settle up with {selectedFriend.first_name}
          </button>
        </div>
      )}
    </aside>
  );
};

export const GroupBalancesWidget: React.FC<{
  selectedGroup: Group;
  onToggleSimplifyDebts?: () => void;
}> = ({ selectedGroup, onToggleSimplifyDebts }) => {
  return (
    <div className="space-y-4">
      {/* Group Balances */}
      <div className="bg-white dark:bg-[#111827] border border-[#e2e8f0] dark:border-white/10 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            Group Balances
          </h3>
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            {selectedGroup.members?.length || 0} members
          </span>
        </div>

        <div className="space-y-2.5">
          {selectedGroup.members?.map((member) => {
            const bal = member.netBalance ?? 0;
            return (
              <div
                key={member.id}
                className="flex items-center justify-between text-sm py-1.5 border-b border-gray-50 dark:border-white/5 last:border-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#148c73] dark:text-[#34d399] text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {member.first_name[0]}
                  </div>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {member.first_name}
                  </span>
                </div>

                <div className="text-right">
                  {bal === 0 ? (
                    <span className="text-xs text-gray-400 font-medium">settled</span>
                  ) : bal > 0 ? (
                    <span className="text-xs font-bold text-[#10b981] dark:text-[#34d399] tabular-nums">
                      gets back ${bal.toFixed(2)}
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-[#ff5722] tabular-nums">
                      owes ${Math.abs(bal).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SIMPLIFY DEBTS Live Optimizer Box with Spatial 3D Tilt */}
      <Spatial3DCard maxTilt={6} glare={true}>
        <div className="bg-[#e8f9f5] dark:bg-[#0d2822] border border-[#1cc29f]/40 dark:border-[#1cc29f]/30 rounded-2xl p-4 shadow-antigravity space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[#148c73] dark:text-[#34d399] font-bold text-sm">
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
            SplitWaise connects cross-debts across the group so fewer direct payments are needed.
          </p>

          {/* Simplified Repayments stream */}
          {selectedGroup.simplified_debts && selectedGroup.simplified_debts.length > 0 ? (
            <div className="space-y-2 pt-1 border-t border-[#1cc29f]/20">
              <span className="text-[10px] uppercase font-bold text-[#148c73] dark:text-[#34d399] tracking-wider">
                Optimal Repayment Plan:
              </span>
              {selectedGroup.simplified_debts.map((debt, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-white/90 dark:bg-white/10 rounded-xl p-2.5 text-xs border border-[#1cc29f]/25 dark:border-white/10 shadow-2xs"
                >
                  <div className="text-gray-700 dark:text-gray-200">
                    <span className="font-bold text-gray-900 dark:text-white">{debt.fromUserName}</span> pays{' '}
                    <span className="font-bold text-gray-900 dark:text-white">{debt.toUserName}</span>
                  </div>
                  <span className="font-bold text-[#148c73] dark:text-[#34d399] tabular-nums text-sm">
                    ${debt.amount.toFixed(2)}
                  </span>
                </div>
              ))}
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
