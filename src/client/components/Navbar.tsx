import React, { useState, useRef, useEffect } from 'react';
import { User, Summary } from '../types';
import { isDemoUserId, clearActiveSession } from '../apiClient';
import {
  Plus,
  CheckCircle,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  Smartphone,
  Sparkles,
  UserPlus,
  Bell,
  ShieldCheck,
  Globe,
  LogOut,
  Orbit,
} from 'lucide-react';
import { SUPPORTED_CURRENCIES } from '../utils/currency';

interface NavbarProps {
  currentUser: User | null;
  allUsers?: User[];
  summary: Summary | null;
  onOpenAddExpense: () => void;
  onOpenSettleUp: () => void;
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenShortcuts?: () => void;
  onSwitchUser?: (userId: number) => void;
  onOpenStorageOptimizer?: () => void;
  syncStatus?: { isOnline: boolean; queuedCount: number; isSyncing: boolean };
  onOpenAuthModal?: () => void;
  onOpenFriendDiscovery?: () => void;
  onOpenRequestsTray?: () => void;
  pendingRequestsCount?: number;
  activeCurrency?: string;
  onCurrencyChange?: (currency: string) => void;
  onSignOut?: () => void;
  onOpenOrbitalTheme?: () => void;
  onOpenAccountSwitcher?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  allUsers = [],
  onOpenAddExpense,
  onOpenSettleUp,
  onToggleMobileMenu,
  isMobileMenuOpen,
  searchTerm,
  onSearchChange,
  isDarkMode,
  onToggleDarkMode,
  onSwitchUser,
  onOpenStorageOptimizer,
  syncStatus = { isOnline: true, queuedCount: 0, isSyncing: false },
  onOpenAuthModal,
  onOpenFriendDiscovery,
  onOpenRequestsTray,
  pendingRequestsCount = 0,
  activeCurrency = 'INR',
  onCurrencyChange,
  onSignOut,
  onOpenOrbitalTheme,
  onOpenAccountSwitcher,
}) => {
  const [isMobileSearchVisible, setIsMobileSearchVisible] = useState(false);
  const [isUserSwitcherOpen, setIsUserSwitcherOpen] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const currencyRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsUserSwitcherOpen(false);
      }
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setIsCurrencyDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentCurrencyConfig = SUPPORTED_CURRENCIES[activeCurrency] || SUPPORTED_CURRENCIES.INR;

  return (
    <header className="sticky top-0 z-40 bg-[#1cc29f] dark:bg-[#0b0f17]/95 backdrop-blur-md text-white shadow-sm select-none border-b border-transparent dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile hamburger & Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 rounded-lg hover:bg-black/10 active:bg-black/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-white" />
            ) : (
              <Menu className="w-5 h-5 text-white" />
            )}
          </button>

          <div className="flex items-center gap-2 select-none">
            <div className="w-8 h-8 rounded-lg bg-white/20 dark:bg-white/10 flex items-center justify-center font-bold text-lg tracking-wider text-white border border-white/30 dark:border-white/10 shadow-inner">
              <span className="text-white dark:text-[#1cc29f] font-black">W</span>
            </div>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white">
              splitwaise
            </span>
          </div>
        </div>

        {/* Center: Desktop Search */}
        <div className="flex-1 max-w-md relative hidden md:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/70" />
          <input
            type="text"
            placeholder="Search expenses, friends, or groups..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-black/10 dark:bg-white/10 text-white placeholder-white/70 text-sm rounded-full pl-9 pr-8 py-1.5 focus:outline-none focus:ring-2 focus:ring-white/80 transition-all border border-white/20"
          />
        </div>

        {/* Right: Actions, Currency, Discovery, Requests, User */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Currency Selector Dropdown */}
          <div className="relative flex-shrink-0" ref={currencyRef}>
            <button
              onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
              className="flex items-center gap-0.5 sm:gap-1 px-2 sm:px-2.5 py-1.5 bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 rounded-xl text-xs font-bold border border-white/20 transition-all cursor-pointer"
              title="Change Display Currency"
            >
              <span>{currentCurrencyConfig.symbol}</span>
              <span className="hidden sm:inline">{currentCurrencyConfig.code}</span>
              <ChevronDown className="w-3 h-3 text-white/70" />
            </button>

            {isCurrencyDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#111827] text-gray-900 dark:text-white rounded-2xl shadow-2xl border border-gray-200 dark:border-white/10 p-1.5 z-50 animate-fadeIn">
                <div className="px-2.5 py-1.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100 dark:border-white/10 mb-1">
                  Currency (India Default)
                </div>
                {Object.values(SUPPORTED_CURRENCIES).map((c) => (
                  <button
                    key={c.code}
                    onClick={() => {
                      if (onCurrencyChange) onCurrencyChange(c.code);
                      setIsCurrencyDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      activeCurrency === c.code
                        ? 'bg-[#1cc29f]/15 text-[#148c73] dark:text-[#34d399] font-bold'
                        : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono font-bold w-4">{c.symbol}</span>
                      <span>{c.code}</span>
                    </span>
                    <span className="text-[11px] text-gray-400">{c.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Discover People & Friends CTA (hidden on tiny screens < 400px to guarantee profile stays in-frame) */}
          {onOpenFriendDiscovery && (
            <button
              onClick={onOpenFriendDiscovery}
              className="hidden xs:flex p-1.5 sm:p-2 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 text-white transition-all cursor-pointer min-w-[34px] min-h-[34px] sm:min-w-[36px] sm:min-h-[36px] items-center justify-center flex-shrink-0"
              title="Search people in database & send friend requests"
              aria-label="Discover Friends"
            >
              <UserPlus className="w-4 h-4 text-white" />
            </button>
          )}

          {/* Requests & Notifications Tray Button */}
          {onOpenRequestsTray && (
            <button
              onClick={onOpenRequestsTray}
              className="relative p-1.5 sm:p-2 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 text-white transition-all cursor-pointer min-w-[34px] min-h-[34px] sm:min-w-[36px] sm:min-h-[36px] flex items-center justify-center flex-shrink-0"
              title="Incoming Friend Requests & Group Invites"
              aria-label="Incoming Requests"
            >
              <Bell className="w-4 h-4 text-white" />
              {pendingRequestsCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-[#1cc29f] animate-pulse">
                  {pendingRequestsCount}
                </span>
              )}
            </button>
          )}

          {/* Storage Compactor Shortcut (Desktop only) */}
          {onOpenStorageOptimizer && (
            <button
              onClick={onOpenStorageOptimizer}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 rounded-xl text-xs font-bold border border-white/20 transition-all cursor-pointer"
              title="Cloud Optimizer: Zlib Gzip 500 MB Free Tier Compact"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden xl:inline">500MB Optimizer</span>
            </button>
          )}

          {/* 3D Orbital Station Shortcut */}
          {onOpenOrbitalTheme && (
            <button
              onClick={onOpenOrbitalTheme}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 rounded-xl text-xs font-bold border border-cyan-400/40 text-cyan-200 hover:text-white transition-all cursor-pointer"
              title="Experience 3D Orbital Station & Realism"
            >
              <Orbit className="w-3.5 h-3.5 text-cyan-300" />
              <span className="hidden xl:inline">🌌 3D Orbital</span>
            </button>
          )}

          {/* Dark / Light Mode Toggle: hidden on mobile (<sm), shown in dropdown */}
          <button
            onClick={onToggleDarkMode}
            className="hidden sm:flex p-2 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 text-white transition-all cursor-pointer min-w-[36px] min-h-[36px] items-center justify-center flex-shrink-0"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-white" />}
          </button>

          {/* Add Expense CTA: hidden on phone, available in FAB & view header */}
          <button
            onClick={onOpenAddExpense}
            className="hidden sm:flex items-center gap-1.5 bg-[#ff5722] hover:bg-[#e64a19] active:scale-95 text-white font-semibold text-xs sm:text-sm px-3.5 py-1.5 rounded-lg shadow-sm transition-all cursor-pointer min-h-[36px] flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add expense</span>
          </button>

          {/* Settle Up CTA: hidden on phone, available in view header & balance card */}
          <button
            onClick={onOpenSettleUp}
            className="hidden sm:flex items-center gap-1 bg-white/20 dark:bg-white/10 hover:bg-white/30 active:scale-95 text-white font-semibold text-xs sm:text-sm px-2.5 sm:px-3 py-1.5 rounded-lg shadow-sm transition-all border border-white/25 cursor-pointer min-h-[36px] flex-shrink-0"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Settle up</span>
          </button>

          {/* Multi-Device Profile & Sign-In Dropdown: ALWAYS VISIBLE ON SCREEN */}
          <div className="relative flex-shrink-0" ref={dropdownRef}>
            <button
              onClick={() => setIsUserSwitcherOpen(!isUserSwitcherOpen)}
              className="flex items-center gap-1 sm:gap-1.5 pl-1.5 sm:pl-2 border-l border-white/20 hover:bg-black/10 dark:hover:bg-white/5 py-1 px-1 sm:px-1.5 rounded-xl transition-all cursor-pointer flex-shrink-0"
              title="User Account & Multi-Device Login"
            >
              {currentUser?.avatar_url ? (
                <img
                  src={currentUser.avatar_url}
                  alt={currentUser.first_name}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border-2 border-white/60 shadow-sm flex-shrink-0 ring-1 ring-white/20"
                />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#148c73] font-bold text-xs flex items-center justify-center shadow-sm flex-shrink-0">
                  {currentUser?.first_name?.[0] || 'U'}
                </div>
              )}
              <div className="text-left hidden lg:block">
                <div className="text-xs font-bold text-white leading-tight flex items-center gap-1">
                  <span>{currentUser?.first_name}</span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-white/20 text-white">
                    #{currentUser?.id}
                  </span>
                  <ChevronDown className="w-3 h-3 text-white/80" />
                </div>
                <div className="text-[10px] text-white/80 flex items-center gap-1">
                  {isDemoUserId(currentUser?.id) ? (
                    <span className="text-amber-200 font-semibold">🧪 Demo Profile</span>
                  ) : (
                    <span className="text-emerald-100 font-semibold">🟢 Active User</span>
                  )}
                </div>
              </div>
            </button>

            {/* Profile Menu (Optimized for phone & desktop) */}
            {isUserSwitcherOpen && (
              <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#111827] text-gray-900 dark:text-white rounded-3xl shadow-2xl border border-gray-200 dark:border-white/10 p-3 z-50 animate-fadeIn">
                {/* Active User Header */}
                <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-2xl mb-2 flex items-center gap-3">
                  <img
                    src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={currentUser?.first_name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-[#1cc29f] flex-shrink-0"
                  />
                  <div className="truncate min-w-0">
                    <div className="text-xs font-bold text-gray-900 dark:text-white truncate flex items-center gap-1.5">
                      <span>{currentUser?.first_name} {currentUser?.last_name || ''}</span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-teal-500/15 text-[#148c73] dark:text-[#34d399] border border-teal-500/20">
                        ID: #{currentUser?.id}
                      </span>
                      {isDemoUserId(currentUser?.id) && (
                        <span className="text-[9px] bg-amber-500/20 text-amber-700 dark:text-amber-400 font-bold px-1.5 py-0.2 rounded-full flex-shrink-0">
                          Demo
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-400 truncate">
                      {currentUser?.email || 'Logged in profile'}
                    </div>
                  </div>
                </div>

                {/* Mobile Quick Utility Actions */}
                <div className="sm:hidden grid grid-cols-2 gap-1.5 mb-2">
                  <button
                    onClick={() => {
                      onToggleDarkMode();
                    }}
                    className="p-2 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-gray-200/80 dark:border-white/10"
                  >
                    {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-gray-600" />}
                    <span>{isDarkMode ? 'Light' : 'Dark'}</span>
                  </button>

                  {onOpenFriendDiscovery && (
                    <button
                      onClick={() => {
                        onOpenFriendDiscovery();
                        setIsUserSwitcherOpen(false);
                      }}
                      className="p-2 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-gray-200/80 dark:border-white/10"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#1cc29f]" />
                      <span>Find Friends</span>
                    </button>
                  )}
                </div>

                {/* If Demo User, clear guidance notice */}
                {isDemoUserId(currentUser?.id) && (
                  <div className="p-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-xl mb-2 text-[11px] text-amber-800 dark:text-amber-300">
                    <strong>Demo Profile Active:</strong> You are previewing as {currentUser?.first_name}. To use your own Google account on this phone, sign in below.
                  </div>
                )}

                {/* Instagram Multi-Account Switcher */}
                {onOpenAccountSwitcher && (
                  <button
                    onClick={() => {
                      onOpenAccountSwitcher();
                      setIsUserSwitcherOpen(false);
                    }}
                    className="w-full mb-2 p-2.5 bg-gradient-to-r from-purple-500/15 via-pink-500/15 to-amber-500/15 hover:from-purple-500/25 hover:via-pink-500/25 hover:to-amber-500/25 text-pink-700 dark:text-pink-300 rounded-2xl text-xs font-bold border border-pink-500/30 flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-pink-500" />
                    <span>👥 Instagram-Style Accounts</span>
                  </button>
                )}

                {/* Multi-Device Login / Supabase Auth Button */}
                {onOpenAuthModal && (
                  <button
                    onClick={() => {
                      onOpenAuthModal();
                      setIsUserSwitcherOpen(false);
                    }}
                    className="w-full mb-2 p-2.5 bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sign In with Google Account</span>
                  </button>
                )}

                {/* 3D Orbital Station Experience */}
                {onOpenOrbitalTheme && (
                  <button
                    onClick={() => {
                      onOpenOrbitalTheme();
                      setIsUserSwitcherOpen(false);
                    }}
                    className="w-full mb-2 p-2.5 bg-gradient-to-r from-cyan-500/15 to-blue-500/15 hover:from-cyan-500/25 hover:to-blue-500/25 text-cyan-700 dark:text-cyan-300 rounded-2xl text-xs font-bold border border-cyan-500/30 flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                  >
                    <Orbit className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
                    <span>🌌 3D Orbital Experience</span>
                  </button>
                )}

                {/* Sign Out Button */}
                <button
                  onClick={() => {
                    clearActiveSession();
                    setIsUserSwitcherOpen(false);
                    if (onSignOut) {
                      onSignOut();
                    } else {
                      window.location.reload();
                    }
                  }}
                  className="w-full mb-2 p-2 bg-gray-100 hover:bg-rose-50 dark:bg-white/5 dark:hover:bg-rose-950/20 text-gray-600 hover:text-rose-600 dark:text-gray-300 dark:hover:text-rose-400 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out / Switch Mode</span>
                </button>

                {/* Quick Profile Switcher for testing */}
                <div className="pt-2 border-t border-gray-100 dark:border-white/10">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1 mb-1.5 flex items-center justify-between">
                    <span>Simulate Other Devices</span>
                    <Smartphone className="w-3 h-3" />
                  </div>
                  <div className="space-y-1 max-h-44 overflow-y-auto">
                    {allUsers.map((user) => {
                      const isActive = user.id === currentUser?.id;
                      const isDemo = isDemoUserId(user.id);
                      return (
                        <button
                          key={user.id}
                          onClick={() => {
                            if (onSwitchUser) onSwitchUser(user.id);
                            setIsUserSwitcherOpen(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer text-left ${
                            isActive
                              ? 'bg-[#1cc29f]/15 text-[#148c73] dark:text-[#34d399] font-bold'
                              : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-700 dark:text-gray-200'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={user.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                              alt={user.first_name}
                              className="w-6 h-6 rounded-full object-cover border flex-shrink-0"
                            />
                            <div className="truncate">
                              <div className="text-xs font-semibold truncate flex items-center gap-1">
                                <span>{user.first_name} {user.last_name || ''}</span>
                                {isDemo && (
                                  <span className="text-[8px] bg-gray-200 dark:bg-white/10 px-1 rounded text-gray-500">
                                    demo
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          {isActive && (
                            <span className="text-[9px] bg-[#1cc29f] text-white px-1.5 py-0.5 rounded-full font-bold flex-shrink-0">
                              THIS DEVICE
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Expandable Bar */}
      {isMobileSearchVisible && (
        <div className="md:hidden px-3 py-2 bg-[#17a88a] dark:bg-[#111827] border-t border-white/20 animate-fadeIn">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/80" />
            <input
              type="text"
              placeholder="Search expenses, friends, or groups..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              autoFocus
              className="w-full bg-black/15 dark:bg-white/10 text-white placeholder-white/80 text-sm rounded-full pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-white border border-white/30"
            />
          </div>
        </div>
      )}
    </header>
  );
};
