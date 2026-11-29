import React from 'react';
import { Group, Friend } from '../types';
import { LayoutDashboard, Bell, Receipt, Users, UserPlus, FolderPlus, X, BarChart3 } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

export type NavView = 'dashboard' | 'activity' | 'analytics' | 'all' | 'group' | 'friend';

interface LeftSidebarProps {
  currentView: NavView;
  selectedId: number | null;
  onSelectView: (view: NavView, id?: number) => void;
  groups: Group[];
  friends: Friend[];
  onOpenAddGroup: () => void;
  onOpenAddFriend: () => void;
  onCloseMobileDrawer?: () => void;
  activeCurrency?: string;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  currentView,
  selectedId,
  onSelectView,
  groups,
  friends,
  onOpenAddGroup,
  onOpenAddFriend,
  onCloseMobileDrawer,
  activeCurrency = 'INR',
}) => {
  return (
    <aside className="w-full md:w-64 bg-white dark:bg-[#111827] border-r border-[#e2e8f0] dark:border-white/10 p-4 flex flex-col gap-5 text-[#333333] dark:text-gray-100 h-full overflow-y-auto transition-colors">
      {/* Mobile Drawer Header with Close Button */}
      {onCloseMobileDrawer && (
        <div className="flex md:hidden items-center justify-between pb-3 border-b border-gray-100 dark:border-white/10">
          <span className="font-extrabold text-base text-gray-800 dark:text-white">Menu</span>
          <button
            onClick={onCloseMobileDrawer}
            className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Top Global Navigation Links */}
      <div className="space-y-1">
        <button
          onClick={() => onSelectView('dashboard')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors text-left min-h-[44px] cursor-pointer ${
            currentView === 'dashboard'
              ? 'bg-[#1cc29f]/10 dark:bg-[#1cc29f]/20 text-[#148c73] dark:text-[#34d399] border-l-4 border-[#1cc29f]'
              : 'hover:bg-gray-100 dark:hover:bg-white/5 active:bg-gray-200 text-[#4b5563] dark:text-gray-300'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 text-[#1cc29f]" />
          <span>Dashboard</span>
        </button>

        <button
          onClick={() => onSelectView('analytics')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors text-left min-h-[44px] cursor-pointer ${
            currentView === 'analytics'
              ? 'bg-[#1cc29f]/10 dark:bg-[#1cc29f]/20 text-[#148c73] dark:text-[#34d399] border-l-4 border-[#1cc29f]'
              : 'hover:bg-gray-100 dark:hover:bg-white/5 active:bg-gray-200 text-[#4b5563] dark:text-gray-300'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          <span>Analytics & Insights</span>
        </button>

        <button
          onClick={() => onSelectView('activity')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors text-left min-h-[44px] cursor-pointer ${
            currentView === 'activity'
              ? 'bg-[#1cc29f]/10 dark:bg-[#1cc29f]/20 text-[#148c73] dark:text-[#34d399] border-l-4 border-[#1cc29f]'
              : 'hover:bg-gray-100 dark:hover:bg-white/5 active:bg-gray-200 text-[#4b5563] dark:text-gray-300'
          }`}
        >
          <Bell className="w-4 h-4 text-orange-400" />
          <span>Recent activity</span>
        </button>

        <button
          onClick={() => onSelectView('all')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors text-left min-h-[44px] cursor-pointer ${
            currentView === 'all'
              ? 'bg-[#1cc29f]/10 dark:bg-[#1cc29f]/20 text-[#148c73] dark:text-[#34d399] border-l-4 border-[#1cc29f]'
              : 'hover:bg-gray-100 dark:hover:bg-white/5 active:bg-gray-200 text-[#4b5563] dark:text-gray-300'
          }`}
        >
          <Receipt className="w-4 h-4 text-emerald-500" />
          <span>All expenses</span>
        </button>
      </div>

      {/* GROUPS Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-[#9ca3af] uppercase tracking-wider px-2">
          <span>Groups</span>
          <button
            onClick={onOpenAddGroup}
            className="flex items-center gap-1 text-[#1cc29f] hover:text-[#148c73] p-1 font-bold lowercase transition-colors cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>+ add</span>
          </button>
        </div>

        <div className="space-y-1">
          {groups.map((group) => {
            const isSelected = currentView === 'group' && selectedId === group.id;
            const bal = group.currentUserBalance ?? 0;
            return (
              <button
                key={group.id}
                onClick={() => onSelectView('group', group.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors text-left min-h-[44px] cursor-pointer ${
                  isSelected
                    ? 'bg-[#1cc29f]/10 dark:bg-[#1cc29f]/20 text-[#148c73] dark:text-[#34d399] font-bold border-l-3 border-[#1cc29f]'
                    : 'hover:bg-gray-100 dark:hover:bg-white/5 active:bg-gray-200 text-gray-700 dark:text-gray-300'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span className="text-base">{group.avatar_url || '👥'}</span>
                  <span className="truncate">{group.name}</span>
                </div>
                {bal !== 0 && (
                  <span
                    className={`text-xs font-semibold tabular-nums ml-2 flex-shrink-0 ${
                      bal > 0 ? 'text-[#10b981] dark:text-[#34d399]' : 'text-[#ff5722]'
                    }`}
                  >
                    {bal > 0 ? `+$${bal.toFixed(2)}` : `-$${Math.abs(bal).toFixed(2)}`}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* FRIENDS Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-[#9ca3af] uppercase tracking-wider px-2">
          <span>Friends</span>
          <button
            type="button"
            onClick={onOpenAddFriend}
            className="flex items-center gap-1 text-[#148c73] dark:text-[#34d399] bg-[#1cc29f]/10 hover:bg-[#1cc29f]/20 px-2 py-0.5 rounded-lg font-bold lowercase transition-all cursor-pointer active:scale-95"
            title="Search database & add friend"
            aria-label="Add a friend"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ add</span>
          </button>
        </div>

        <div className="space-y-1 max-h-56 overflow-y-auto">
          {friends.map((friend) => {
            const isSelected = currentView === 'friend' && selectedId === friend.id;
            const bal = friend.netBalance ?? 0;
            return (
              <button
                key={friend.id}
                onClick={() => onSelectView('friend', friend.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors text-left min-h-[44px] cursor-pointer ${
                  isSelected
                    ? 'bg-[#1cc29f]/10 dark:bg-[#1cc29f]/20 text-[#148c73] dark:text-[#34d399] font-bold border-l-3 border-[#1cc29f]'
                    : 'hover:bg-gray-100 dark:hover:bg-white/5 active:bg-gray-200 text-gray-700 dark:text-gray-300'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white text-xs flex items-center justify-center font-bold flex-shrink-0 shadow-2xs">
                    {(friend.first_name || 'F')[0]}
                  </div>
                  <span className="truncate">{friend.first_name} {friend.last_name}</span>
                </div>
                {bal !== 0 && (
                  <span
                    className={`text-xs font-semibold tabular-nums ml-2 flex-shrink-0 ${
                      bal > 0 ? 'text-[#10b981] dark:text-[#34d399]' : 'text-[#ff5722]'
                    }`}
                  >
                    {bal > 0 ? `+${formatCurrency(bal, activeCurrency)}` : `-${formatCurrency(Math.abs(bal), activeCurrency)}`}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Invite box */}
      <div className="mt-auto bg-[#e8f9f5] dark:bg-[#0d2822] border border-[#1cc29f]/30 rounded-xl p-3.5 text-xs text-[#148c73] dark:text-[#34d399]">
        <div className="font-bold flex items-center gap-1.5 mb-1 text-sm">
          <Users className="w-4 h-4 text-[#1cc29f]" />
          <span>Invite Friends</span>
        </div>
        <p className="text-gray-600 dark:text-gray-300 mb-2 leading-relaxed">
          SplitWaise works best with roommates, travel companions, and friends.
        </p>
        <button
          onClick={onOpenAddFriend}
          className="w-full bg-[#1cc29f] hover:bg-[#148c73] active:bg-[#0f6b57] text-white py-2 rounded-lg font-bold text-center transition-colors cursor-pointer min-h-[38px]"
        >
          Send an invite
        </button>
      </div>
    </aside>
  );
};
