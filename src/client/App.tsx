import React, { useState, useEffect, useCallback } from 'react';
import { User, Group, Friend, Expense, Summary, ActivityNotification, FriendRequest, GroupInvitation } from './types';
import { api, SessionMode, getSessionMode, setSessionMode, clearActiveSession } from './apiClient';
import { Navbar } from './components/Navbar';
import { SplitWaiseLanding } from './components/SplitWaiseLanding';
import { CinematicVaultLanding } from './components/CinematicVaultLanding';
import { ScrollWorldLanding } from './components/scroll-world/ScrollWorldLanding';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LeftSidebar, NavView } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { ExpenseFeed } from './components/ExpenseFeed';
import { ActivityFeedView } from './components/ActivityFeedView';
import { AnalyticsFeedView } from './components/AnalyticsFeedView';
import { AddExpenseModal } from './components/AddExpenseModal';
import { SettleUpModal } from './components/SettleUpModal';
import { SettlementCelebrationModal } from './components/SettlementCelebrationModal';
import { GentlyNudgeModal } from './components/GentlyNudgeModal';
import { GroupSettingsModal } from './components/GroupSettingsModal';
import { AddGroupModal } from './components/AddGroupModal';
import { AddFriendModal } from './components/AddFriendModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { StorageOptimizerModal } from './components/StorageOptimizerModal';
import { AuthModal } from './components/AuthModal';
import { FriendDiscoveryModal } from './components/FriendDiscoveryModal';
import { RequestsTrayModal } from './components/RequestsTrayModal';
import { InstagramAccountSwitcherModal } from './components/InstagramAccountSwitcherModal';
import { ToastProvider } from './components/Toast';
import { exportLedgerToCSV } from './utils/csvExporter';
import { getSyncStatus, subscribeSyncStatus, SyncStatus } from './utils/offlineSync';
import { getActiveCurrency, setActiveCurrency } from './utils/currency';
import { supabase } from '../lib/supabase';
import { LayoutDashboard, Bell, Receipt, Plus, Users, BarChart3 } from 'lucide-react';

export const AppContent: React.FC = () => {
  // Navigation & Selection
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sessionMode, setSessionModeState] = useState<SessionMode>(() => getSessionMode());

  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('splitwaise_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('splitwaise_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('splitwaise_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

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

  // Modals & Celebrations
  const [showOrbitalTheme, setShowOrbitalTheme] = useState(false);
  const [landingMode, setLandingMode] = useState<'3d' | 'clean'>(() => {
    return (localStorage.getItem('splitwaise_landing_mode') as '3d' | 'clean') || '3d';
  });

  const toggleLandingMode = () => {
    setLandingMode((prev) => {
      const next = prev === '3d' ? 'clean' : '3d';
      localStorage.setItem('splitwaise_landing_mode', next);
      return next;
    });
  };
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isSettleUpOpen, setIsSettleUpOpen] = useState(false);
  const [settleUpTargetUser, setSettleUpTargetUser] = useState<{ id?: number; amount?: number }>({});
  const [celebrationState, setCelebrationState] = useState<{ isOpen: boolean; partnerName: string; amount: number }>({
    isOpen: false,
    partnerName: '',
    amount: 0,
  });
  const [nudgeState, setNudgeState] = useState<{ isOpen: boolean; targetName: string; amount: number }>({
    isOpen: false,
    targetName: '',
    amount: 0,
  });
  const [isGroupSettingsOpen, setIsGroupSettingsOpen] = useState(false);
  const [isAddGroupOpen, setIsAddGroupOpen] = useState(false);
  const [isAddFriendOpen, setIsAddFriendOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isStorageOptimizerOpen, setIsStorageOptimizerOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isFriendDiscoveryOpen, setIsFriendDiscoveryOpen] = useState(false);
  const [isRequestsTrayOpen, setIsRequestsTrayOpen] = useState(false);
  const [isAccountSwitcherOpen, setIsAccountSwitcherOpen] = useState(false);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [groupInvitations, setGroupInvitations] = useState<GroupInvitation[]>([]);
  const [activeCurrency, setActiveCurrencyState] = useState<string>(getActiveCurrency());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(getSyncStatus());

  useEffect(() => {
    const unsubscribe = subscribeSyncStatus((status) => {
      setSyncStatus(status);
    });
    return unsubscribe;
  }, []);

  const handleCurrencyChange = async (newCurrency: string) => {
    setActiveCurrency(newCurrency);
    setActiveCurrencyState(newCurrency);
    await api.updateCurrency(newCurrency);
  };

  // Load Base App Data
  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [u, allU, sum, grps, frnds, fReqs, gInvs] = await Promise.all([
        api.getCurrentUser(),
        api.getAllUsers(),
        api.getSummary(),
        api.getGroups(),
        api.getFriends(),
        api.getFriendRequests(),
        api.getGroupInvitations(),
      ]);
      setCurrentUser(u);
      setAllUsers(allU);
      setSummary(sum);
      setGroups(grps);
      setFriends(frnds);
      setFriendRequests(fReqs.incoming || []);
      setGroupInvitations(gInvs.invitations || []);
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
        // Dashboard, Analytics, or All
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
  const handleFullRefresh = useCallback(async () => {
    await Promise.all([loadInitialData(), loadViewData()]);
  }, [loadInitialData, loadViewData]);

  // Listen to Supabase Live Multi-Device Auth State & Email Confirmations
  useEffect(() => {
    // Purge any legacy demo mock keys
    try {
      ['splitwaise_saved_accounts', 'splitwaise_demo_store', 'splitwaise_guest_mode'].forEach((k) =>
        localStorage.removeItem(k)
      );
    } catch (e) {}

    // Handle redirect hash from Supabase email verification link
    if (window.location.hash && (window.location.hash.includes('access_token') || window.location.hash.includes('type='))) {
      setTimeout(() => {
        window.history.replaceState(null, '', window.location.pathname);
      }, 500);
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        api.syncAuthProfile({
          auth_id: session.user.id,
          email: session.user.email,
          first_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
          avatar_url: session.user.user_metadata?.avatar_url,
        }).then((res) => {
          if (res.success && res.user) {
            setSessionMode('authenticated');
            setSessionModeState('authenticated');
            setCurrentUser(res.user);
            handleFullRefresh();
          }
        });
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const res = await api.syncAuthProfile({
          auth_id: session.user.id,
          email: session.user.email,
          first_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
          avatar_url: session.user.user_metadata?.avatar_url,
        });
        if (res.success && res.user) {
          setSessionMode('authenticated');
          setSessionModeState('authenticated');
          setCurrentUser(res.user);
          handleFullRefresh();
        }
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [handleFullRefresh]);

  const handleSwitchUser = async (userId: number) => {
    try {
      setSessionMode('authenticated');
      setSessionModeState('authenticated');
      await api.switchUser(userId);
      await Promise.all([loadInitialData(), loadViewData()]);
    } catch (err) {
      console.error('Failed to switch user', err);
    }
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

  const handleSettledSuccess = (partnerName?: string, amount?: number) => {
    handleFullRefresh();
    setCelebrationState({
      isOpen: true,
      partnerName: partnerName || 'Friend',
      amount: amount || 0,
    });
  };

  const handleOpenNudge = (targetName: string, amount: number) => {
    setNudgeState({
      isOpen: true,
      targetName,
      amount,
    });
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

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const isInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select';

      if (e.key === '?' && !isInput) {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
        return;
      }

      if (isInput) return;

      if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) searchInput.focus();
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        setIsAddExpenseOpen(true);
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleOpenSettleUp();
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleSelectView('dashboard');
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleSelectView('analytics');
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleSelectView('activity');
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        handleSelectView('all');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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

  if (showOrbitalTheme) {
    return (
      <ScrollWorldLanding
        currentUser={currentUser}
        allUsers={allUsers}
        onAuthenticated={(user) => {
          setSessionMode('authenticated');
          setSessionModeState('authenticated');
          setCurrentUser(user);
          setShowOrbitalTheme(false);
          handleFullRefresh();
        }}
        onSwitchToClassic={() => setShowOrbitalTheme(false)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (sessionMode === 'guest' || !currentUser) {
    if (landingMode === '3d') {
      return (
        <ScrollWorldLanding
          currentUser={null}
          allUsers={allUsers}
          onAuthenticated={(user) => {
            setSessionMode('authenticated');
            setSessionModeState('authenticated');
            setCurrentUser(user);
            setShowOrbitalTheme(false);
            handleFullRefresh();
          }}
          onSwitchToClassic={() => setLandingMode('clean')}
          onToggleLandingMode={toggleLandingMode}
          isDarkMode={isDarkMode}
          onToggleDarkMode={toggleDarkMode}
        />
      );
    }
    return (
      <SplitWaiseLanding
        onAuthenticated={(user) => {
          setSessionMode('authenticated');
          setSessionModeState('authenticated');
          setCurrentUser(user);
          setShowOrbitalTheme(false);
          handleFullRefresh();
        }}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        onToggleLandingMode={toggleLandingMode}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#f8fafc] dark:bg-[#0b0f17] flex flex-col antialiased text-[#333333] dark:text-gray-100 transition-colors">
      {/* Top Navigation */}
      <Navbar
        currentUser={currentUser}
        allUsers={allUsers}
        summary={summary}
        onOpenAddExpense={() => setIsAddExpenseOpen(true)}
        onOpenSettleUp={() => handleOpenSettleUp()}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        isMobileMenuOpen={isMobileMenuOpen}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onSwitchUser={handleSwitchUser}
        onOpenStorageOptimizer={() => setIsStorageOptimizerOpen(true)}
        syncStatus={syncStatus}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenFriendDiscovery={() => setIsFriendDiscoveryOpen(true)}
        onOpenRequestsTray={() => setIsRequestsTrayOpen(true)}
        pendingRequestsCount={friendRequests.length + groupInvitations.length}
        activeCurrency={activeCurrency}
        onCurrencyChange={handleCurrencyChange}
        onOpenOrbitalTheme={() => setShowOrbitalTheme(true)}
        onOpenAccountSwitcher={() => setIsAccountSwitcherOpen(true)}
        onSignOut={() => {
          clearActiveSession();
          setSessionMode('guest');
          setSessionModeState('guest');
          setCurrentUser(null);
        }}
      />

      {/* Main Container: 3-Column SplitWaise Software Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row relative pb-24 md:pb-6">
        {/* Left Sidebar (Desktop Fixed & Mobile Slide-Over Drawer) */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden animate-fadeIn"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div
              className="w-72 max-w-[80vw] h-full bg-white dark:bg-[#111827] shadow-2xl animate-slideInLeft"
              onClick={(e) => e.stopPropagation()}
            >
              <LeftSidebar
                currentView={currentView}
                selectedId={selectedId}
                onSelectView={handleSelectView}
                groups={groups}
                friends={friends}
                activeCurrency={activeCurrency}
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
            activeCurrency={activeCurrency}
            onOpenAddGroup={() => setIsAddGroupOpen(true)}
            onOpenAddFriend={() => setIsAddFriendOpen(true)}
          />
        </div>

        {/* Center Main Workspace */}
        {currentView === 'analytics' ? (
          <AnalyticsFeedView
            expenses={expenses}
            groups={groups}
            friends={friends}
            summary={summary}
            isLoading={isLoading}
            activeCurrency={activeCurrency}
            onOpenSettleUp={handleOpenSettleUp}
            onExportCSV={() => exportLedgerToCSV(expenses, currentUser)}
          />
        ) : currentView === 'activity' ? (
          <ActivityFeedView
            notifications={notifications}
            isLoading={isLoading}
            activeCurrency={activeCurrency}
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
            currentUser={currentUser}
            summary={summary}
            onRetry={handleFullRefresh}
            onOpenAddExpense={() => setIsAddExpenseOpen(true)}
            onOpenSettleUp={handleOpenSettleUp}
            onOpenGroupSettings={() => setIsGroupSettingsOpen(true)}
            onExpenseDeleted={handleFullRefresh}
            onToggleSimplifyDebts={handleToggleSimplifyDebts}
            onOpenNudge={handleOpenNudge}
            onOpenBills={() => handleSelectView('all')}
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
            onOpenNudge={handleOpenNudge}
          />
        </div>
      </div>

      {/* Mobile Floating Action Button (FAB) for "+ Add an expense" */}
      <button
        onClick={() => setIsAddExpenseOpen(true)}
        className="md:hidden fixed bottom-20 right-4 z-40 bg-[#ff5722] hover:bg-[#e05423] active:bg-[#c94517] text-white p-3.5 rounded-full shadow-2xl active:scale-90 transition-transform cursor-pointer flex items-center justify-center min-w-[54px] min-h-[54px]"
        aria-label="Add an expense"
      >
        <Plus className="w-6 h-6 stroke-[3]" />
      </button>

      {/* Mobile Bottom Navigation Bar (5 Core Financial Views) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border-t border-gray-200 dark:border-white/10 py-1.5 px-2 flex justify-around items-center shadow-lg safe-bottom">
        <button
          onClick={() => handleSelectView('dashboard')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg min-h-[44px] justify-center cursor-pointer transition-colors ${
            currentView === 'dashboard' ? 'text-[#148c73] dark:text-[#34d399] font-bold' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px]">Dashboard</span>
        </button>

        <button
          onClick={() => handleSelectView('all')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg min-h-[44px] justify-center cursor-pointer transition-colors relative ${
            currentView === 'all' ? 'text-[#148c73] dark:text-[#34d399] font-bold' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span className="text-[10px]">Bills</span>
          {expenses.length > 0 && (
            <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#111827]" />
          )}
        </button>

        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg min-h-[44px] justify-center cursor-pointer transition-colors ${
            currentView === 'group' || currentView === 'friend' ? 'text-[#148c73] dark:text-[#34d399] font-bold' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px]">Groups</span>
        </button>

        <button
          onClick={() => handleSelectView('activity')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg min-h-[44px] justify-center cursor-pointer transition-colors ${
            currentView === 'activity' ? 'text-[#148c73] dark:text-[#34d399] font-bold' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          <Bell className="w-5 h-5" />
          <span className="text-[10px]">Activity</span>
        </button>

        <button
          onClick={() => handleSelectView('analytics')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg min-h-[44px] justify-center cursor-pointer transition-colors ${
            currentView === 'analytics' ? 'text-[#148c73] dark:text-[#34d399] font-bold' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px]">Analytics</span>
        </button>
      </nav>

      {/* Modals */}
      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        currentUser={currentUser}
        groups={groups}
        friends={friends}
        allUsers={allUsers}
        activeCurrency={activeCurrency}
        defaultGroupId={currentView === 'group' && selectedId ? selectedId : undefined}
        onExpenseAdded={handleFullRefresh}
      />

      <SettleUpModal
        isOpen={isSettleUpOpen}
        onClose={() => setIsSettleUpOpen(false)}
        currentUser={currentUser}
        groups={groups}
        friends={friends}
        allUsers={allUsers}
        activeCurrency={activeCurrency}
        defaultUserId={settleUpTargetUser.id}
        defaultAmount={settleUpTargetUser.amount}
        defaultGroupId={currentView === 'group' && selectedId ? selectedId : undefined}
        onSettled={handleSettledSuccess}
      />

      <SettlementCelebrationModal
        isOpen={celebrationState.isOpen}
        onClose={() => setCelebrationState((prev) => ({ ...prev, isOpen: false }))}
        partnerName={celebrationState.partnerName}
        settledAmount={celebrationState.amount}
        activeCurrency={activeCurrency}
      />

      <GentlyNudgeModal
        isOpen={nudgeState.isOpen}
        onClose={() => setNudgeState((prev) => ({ ...prev, isOpen: false }))}
        targetUserName={nudgeState.targetName}
        amountOwed={nudgeState.amount}
        activeCurrency={activeCurrency}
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
        currentUser={currentUser}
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

      <StorageOptimizerModal
        isOpen={isStorageOptimizerOpen}
        onClose={() => setIsStorageOptimizerOpen(false)}
        onDataMutated={handleFullRefresh}
      />

      {/* Stage 8: Real Multi-User Auth, Discovery & Requests Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onAuthSuccess={(user) => {
          setSessionMode('authenticated');
          setSessionModeState('authenticated');
          setCurrentUser(user);
          handleFullRefresh();
        }}
      />

      <FriendDiscoveryModal
        isOpen={isFriendDiscoveryOpen}
        onClose={() => setIsFriendDiscoveryOpen(false)}
        groups={groups}
        onFriendAdded={handleFullRefresh}
      />

      <RequestsTrayModal
        isOpen={isRequestsTrayOpen}
        onClose={() => setIsRequestsTrayOpen(false)}
        friendRequests={friendRequests}
        groupInvitations={groupInvitations}
        onRefresh={handleFullRefresh}
      />

      <InstagramAccountSwitcherModal
        isOpen={isAccountSwitcherOpen}
        onClose={() => setIsAccountSwitcherOpen(false)}
        currentUser={currentUser}
        allUsers={allUsers}
        onSwitchUser={handleSwitchUser}
        onOpenCreateOrLogin={() => setIsAuthModalOpen(true)}
        onSignOut={() => {
          clearActiveSession();
          setSessionMode('guest');
          setSessionModeState('guest');
          setCurrentUser(null);
        }}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary fallbackTitle="SplitWaise Session Recovery">
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </ErrorBoundary>
  );
};
