import React, { useState, useEffect, useCallback } from 'react';
import { User, Group, Friend, Expense, Summary, ActivityNotification } from './types';
import { api } from './apiClient';
import { Navbar } from './components/Navbar';
import { LeftSidebar, NavView } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { ExpenseFeed } from './components/ExpenseFeed';
import { ActivityFeedView } from './components/ActivityFeedView';
import { AddExpenseModal } from './components/AddExpenseModal';
import { SettleUpModal } from './components/SettleUpModal';
import { GroupSettingsModal } from './components/GroupSettingsModal';
import { AddGroupModal } from './components/AddGroupModal';
import { AddFriendModal } from './components/AddFriendModal';
import { LayoutDashboard, Bell, Receipt, Plus, Users } from 'lucide-react';

export const App: React.FC = () => {
  // Navigation & Selection
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Domain Data State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [notifications, setNotifications] = useState<ActivityNotification[]>([]);

  // Async Lifecycle State
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isSettleUpOpen, setIsSettleUpOpen] = useState(false);
  const [settleUpTargetUser, setSettleUpTargetUser] = useState<{ id?: number; amount?: number }>({});
  const [isGroupSettingsOpen, setIsGroupSettingsOpen] = useState(false);
  const [isAddGroupOpen, setIsAddGroupOpen] = useState(false);
  const [isAddFriendOpen, setIsAddFriendOpen] = useState(false);

  // Load Base App Data
  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [u, allU, sum, grps, frnds] = await Promise.all([
        api.getCurrentUser(),
        api.getAllUsers(),
        api.getSummary(),
        api.getGroups(),
        api.getFriends(),
      ]);
      setCurrentUser(u);
      setAllUsers(allU);
      setSummary(sum);
      setGroups(grps);
      setFriends(frnds);
    } catch (err: any) {
      console.error('Failed to load initial Splitwise data', err);
      setError('Could not connect to Splitwise server. Please ensure the backend is running.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Load View-Specific Data
  const loadViewData = useCallback(async () => {
    try {
      if (currentView === 'activity') {
        const notifs = await api.getNotifications();
        setNotifications(notifs);
      } else if (currentView === 'group' && selectedId) {
        const [exps, grp] = await Promise.all([
          api.getExpenses({ group_id: selectedId }),
          api.getGroup(selectedId),
        ]);
        setExpenses(exps);
        setGroups((prev) => prev.map((g) => (g.id === selectedId ? grp : g)));
      } else if (currentView === 'friend' && selectedId) {
        const exps = await api.getExpenses({ friend_id: selectedId });
        setExpenses(exps);
      } else {
        // Dashboard or All
        const exps = await api.getExpenses();
        setExpenses(exps);
      }
    } catch (err: any) {
      console.error('Failed to load view data', err);
    }
  }, [currentView, selectedId]);

  useEffect(() => {
    loadViewData();
  }, [loadViewData]);

  // Full Refresh
  const handleFullRefresh = async () => {
    await Promise.all([loadInitialData(), loadViewData()]);
  };

  const handleSelectView = (view: NavView, id?: number) => {
    setCurrentView(view);
    setSelectedId(id || null);
    setIsMobileMenuOpen(false);
  };

  const handleOpenSettleUp = (targetUserId?: number, targetAmount?: number) => {
    setSettleUpTargetUser({ id: targetUserId, amount: targetAmount });
    setIsSettleUpOpen(true);
  };

  const handleToggleSimplifyDebts = async () => {
    if (!selectedGroup) return;
    const newStatus = !selectedGroup.simplify_debts;
    try {
      await api.updateGroup(selectedGroup.id, { simplify_debts: newStatus });
      const updatedGrp = await api.getGroup(selectedGroup.id);
      setGroups((prev) => prev.map((g) => (g.id === selectedGroup.id ? updatedGrp : g)));
    } catch (err) {
      console.error('Failed to toggle simplify debts', err);
    }
  };

  // Find active group / friend
  const selectedGroup = currentView === 'group' && selectedId ? groups.find((g) => g.id === selectedId) || null : null;
  const selectedFriend = currentView === 'friend' && selectedId ? friends.find((f) => f.id === selectedId) || null : null;

  // Filter expenses by search term
  const filteredExpenses = expenses.filter((e) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      e.description.toLowerCase().includes(term) ||
      e.creator_first_name.toLowerCase().includes(term) ||
      (e.details && e.details.toLowerCase().includes(term))
    );
  });

  return (
    <div className="min-h-screen bg-[#f6f6f6] flex flex-col antialiased">
      {/* Top Navigation */}
      <Navbar
        currentUser={currentUser}
        summary={summary}
        onOpenAddExpense={() => setIsAddExpenseOpen(true)}
        onOpenSettleUp={() => handleOpenSettleUp()}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        isMobileMenuOpen={isMobileMenuOpen}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* Main Container: 3-Column Splitwise Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row relative">
        {/* Left Sidebar (Desktop Fixed & Mobile Slide-Over Drawer) */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden animate-fadeIn"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div
              className="w-72 max-w-[80vw] h-full bg-white shadow-2xl animate-slideInLeft"
              onClick={(e) => e.stopPropagation()}
            >
              <LeftSidebar
                currentView={currentView}
                selectedId={selectedId}
                onSelectView={handleSelectView}
                groups={groups}
                friends={friends}
                onOpenAddGroup={() => {
                  setIsMobileMenuOpen(false);
                  setIsAddGroupOpen(true);
                }}
                onOpenAddFriend={() => {
                  setIsMobileMenuOpen(false);
                  setIsAddFriendOpen(true);
                }}
                onCloseMobileDrawer={() => setIsMobileMenuOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Desktop Sidebar (Permanent) */}
        <div className="hidden md:block w-64 flex-shrink-0">
          <LeftSidebar
            currentView={currentView}
            selectedId={selectedId}
            onSelectView={handleSelectView}
            groups={groups}
            friends={friends}
            onOpenAddGroup={() => setIsAddGroupOpen(true)}
            onOpenAddFriend={() => setIsAddFriendOpen(true)}
          />
        </div>

        {/* Center Main Workspace */}
        {currentView === 'activity' ? (
          <ActivityFeedView
            notifications={notifications}
            isLoading={isLoading}
            onSelectGroup={(gId) => handleSelectView('group', gId)}
          />
        ) : (
          <ExpenseFeed
            currentView={currentView}
            selectedGroup={selectedGroup}
            selectedFriend={selectedFriend}
            expenses={filteredExpenses}
            isLoading={isLoading}
            error={error}
            onRetry={handleFullRefresh}
            onOpenAddExpense={() => setIsAddExpenseOpen(true)}
            onOpenSettleUp={handleOpenSettleUp}
            onOpenGroupSettings={() => setIsGroupSettingsOpen(true)}
            onExpenseDeleted={handleFullRefresh}
            onToggleSimplifyDebts={handleToggleSimplifyDebts}
          />
        )}

        {/* Right Sidebar (Desktop only; on mobile, group balances are in the segmented tab!) */}
        <div className="hidden lg:block w-72 flex-shrink-0">
          <RightSidebar
            currentView={currentView}
            selectedGroup={selectedGroup}
            selectedFriend={selectedFriend}
            summary={summary}
            onToggleSimplifyDebts={handleToggleSimplifyDebts}
            onOpenSettleUp={handleOpenSettleUp}
          />
        </div>
      </div>

      {/* Mobile Floating Action Button (FAB) for "+ Add an expense" */}
      <button
        onClick={() => setIsAddExpenseOpen(true)}
        className="md:hidden fixed bottom-18 right-4 z-30 bg-[#ff652f] hover:bg-[#e05423] active:bg-[#c94517] text-white p-3.5 rounded-full shadow-2xl active:scale-90 transition-transform cursor-pointer flex items-center justify-center min-w-[54px] min-h-[54px]"
        aria-label="Add an expense"
      >
        <Plus className="w-6 h-6 stroke-[3]" />
      </button>

      {/* Mobile Bottom Navigation Bar (Splitwise Mobile Standard) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 py-1.5 px-3 flex justify-around items-center shadow-lg safe-bottom">
        <button
          onClick={() => handleSelectView('dashboard')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg min-h-[44px] justify-center cursor-pointer ${
            currentView === 'dashboard' ? 'text-[#148c73] font-bold' : 'text-gray-500'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px]">Dashboard</span>
        </button>

        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg min-h-[44px] justify-center cursor-pointer ${
            currentView === 'group' || currentView === 'friend' ? 'text-[#148c73] font-bold' : 'text-gray-500'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px]">Groups & Friends</span>
        </button>

        <button
          onClick={() => handleSelectView('activity')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg min-h-[44px] justify-center cursor-pointer ${
            currentView === 'activity' ? 'text-[#148c73] font-bold' : 'text-gray-500'
          }`}
        >
          <Bell className="w-5 h-5" />
          <span className="text-[10px]">Activity</span>
        </button>

        <button
          onClick={() => handleSelectView('all')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg min-h-[44px] justify-center cursor-pointer ${
            currentView === 'all' ? 'text-[#148c73] font-bold' : 'text-gray-500'
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span className="text-[10px]">All Bills</span>
        </button>
      </nav>

      {/* Modals */}
      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        groups={groups}
        friends={friends}
        allUsers={allUsers}
        defaultGroupId={currentView === 'group' && selectedId ? selectedId : undefined}
        onExpenseAdded={handleFullRefresh}
      />

      <SettleUpModal
        isOpen={isSettleUpOpen}
        onClose={() => setIsSettleUpOpen(false)}
        groups={groups}
        friends={friends}
        allUsers={allUsers}
        defaultUserId={settleUpTargetUser.id}
        defaultAmount={settleUpTargetUser.amount}
        defaultGroupId={currentView === 'group' && selectedId ? selectedId : undefined}
        onSettled={handleFullRefresh}
      />

      <GroupSettingsModal
        isOpen={isGroupSettingsOpen}
        onClose={() => setIsGroupSettingsOpen(false)}
        group={selectedGroup}
        onUpdated={handleFullRefresh}
      />

      <AddGroupModal
        isOpen={isAddGroupOpen}
        onClose={() => setIsAddGroupOpen(false)}
        allUsers={allUsers}
        onGroupCreated={(newId) => {
          handleFullRefresh();
          handleSelectView('group', newId);
        }}
      />

      <AddFriendModal
        isOpen={isAddFriendOpen}
        onClose={() => setIsAddFriendOpen(false)}
        onFriendAdded={handleFullRefresh}
      />
    </div>
  );
};
