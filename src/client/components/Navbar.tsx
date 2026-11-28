import React, { useState, useRef, useEffect } from 'react';
import { User, Summary } from '../types';
import {
  Plus,
  CheckCircle,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  Command,
  Database,
  Wifi,
  WifiOff,
  ChevronDown,
  UserCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';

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
  onOpenShortcuts,
  onSwitchUser,
  onOpenStorageOptimizer,
  syncStatus = { isOnline: true, queuedCount: 0, isSyncing: false },
}) => {
  const [isMobileSearchVisible, setIsMobileSearchVisible] = useState(false);
  const [isUserSwitcherOpen, setIsUserSwitcherOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsUserSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

        {/* Center: Desktop Search with '/' pill */}
        <div className="flex-1 max-w-md relative hidden md:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/70" />
          <input
            id="global-search-input"
            type="text"
            placeholder="Search expenses, friends, or groups..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-black/15 dark:bg-white/5 text-white placeholder-white/70 text-sm rounded-full pl-9 pr-8 py-1.5 focus:outline-none focus:ring-2 focus:ring-white/40 border border-white/20 dark:border-white/10 transition-all"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold bg-white/20 dark:bg-white/10 px-1.5 py-0.5 rounded text-white/80 pointer-events-none">
            /
          </kbd>
        </div>

        {/* Right: Quick Action CTAs, Dark Mode Toggle & Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Cloud Sync & 500 MB Storage Optimizer Pill */}
          {onOpenStorageOptimizer && (
            <button
              onClick={onOpenStorageOptimizer}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all border cursor-pointer active:scale-95 ${
                syncStatus.isOnline
                  ? 'bg-black/15 dark:bg-white/5 hover:bg-black/25 dark:hover:bg-white/10 border-white/20 text-white'
                  : 'bg-amber-500/30 border-amber-400 text-amber-200 animate-pulse'
              }`}
              title="Cloud Sync & 500 MB Free Tier Storage Optimizer"
            >
              {syncStatus.isOnline ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="hidden md:inline text-[11px]">Synced</span>
                  <Database className="w-3.5 h-3.5 text-white/80" />
                  {syncStatus.queuedCount > 0 && (
                    <span className="bg-amber-400 text-black px-1.5 py-0.2 rounded-full text-[10px] font-black">
                      {syncStatus.queuedCount}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden md:inline text-[11px]">Offline</span>
                  <span className="bg-amber-400 text-black px-1.5 py-0.2 rounded-full text-[10px] font-black">
                    {syncStatus.queuedCount} queued
                  </span>
                </>
              )}
            </button>
          )}

          {/* Mobile search toggle icon */}
          <button
            onClick={() => setIsMobileSearchVisible(!isMobileSearchVisible)}
            className="md:hidden p-2 rounded-lg hover:bg-black/10 active:bg-black/20 text-white min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
            aria-label="Toggle search"
          >
            <Search className="w-4 h-4 text-white" />
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 text-white transition-all cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-white" />}
          </button>

          {/* Desktop & Tablet Add Expense CTA */}
          <button
            onClick={onOpenAddExpense}
            className="hidden sm:flex items-center gap-1.5 bg-[#ff5722] hover:bg-[#e64a19] active:scale-95 text-white font-semibold text-xs sm:text-sm px-3.5 py-1.5 rounded-lg shadow-sm transition-all cursor-pointer min-h-[36px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add expense</span>
          </button>

          {/* Settle Up CTA */}
          <button
            onClick={onOpenSettleUp}
            className="flex items-center gap-1 bg-white/20 dark:bg-white/10 hover:bg-white/30 active:scale-95 text-white font-semibold text-xs sm:text-sm px-2.5 sm:px-3 py-1.5 rounded-lg shadow-sm transition-all border border-white/25 cursor-pointer min-h-[36px]"
          >
            <CheckCircle className="w-4 h-4" />
            <span className="hidden xs:inline sm:inline">Settle up</span>
          </button>

          {/* Multi-Device Profile Switcher Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsUserSwitcherOpen(!isUserSwitcherOpen)}
              className="flex items-center gap-1.5 pl-1.5 sm:pl-2 border-l border-white/20 hover:bg-black/10 dark:hover:bg-white/5 py-1 px-2 rounded-xl transition-all cursor-pointer"
              title="Switch user account on this device"
            >
              {currentUser?.avatar_url ? (
                <img
                  src={currentUser.avatar_url}
                  alt={currentUser.first_name}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border-2 border-white/60 shadow-sm"
                />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#148c73] font-bold text-xs flex items-center justify-center shadow-sm">
                  {currentUser?.first_name?.[0] || 'U'}
                </div>
              )}
              <div className="text-left hidden lg:block">
                <div className="text-xs font-bold text-white leading-tight flex items-center gap-1">
                  <span>{currentUser?.first_name}</span>
                  <ChevronDown className="w-3 h-3 text-white/80" />
                </div>
                <div className="text-[10px] text-white/70 flex items-center gap-1">
                  <Smartphone className="w-2.5 h-2.5" />
                  <span>This Device</span>
                </div>
              </div>
            </button>

            {/* Profile Switcher Menu */}
            {isUserSwitcherOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#111827] text-gray-900 dark:text-white rounded-2xl shadow-2xl border border-gray-200 dark:border-white/10 p-2 z-50 animate-fadeInScale">
                <div className="p-2 border-b border-gray-100 dark:border-white/10 mb-1">
                  <div className="text-xs font-black text-gray-900 dark:text-white flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-[#1cc29f]" />
                    <span>Per-Device Session</span>
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-tight">
                    Each friend operates their own payments from their device
                  </p>
                </div>

                <div className="space-y-1">
                  {allUsers.map((user) => {
                    const isActive = user.id === currentUser?.id;
                    return (
                      <button
                        key={user.id}
                        onClick={() => {
                          if (onSwitchUser) onSwitchUser(user.id);
                          setIsUserSwitcherOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer text-left ${
                          isActive
                            ? 'bg-[#1cc29f]/15 text-[#148c73] dark:text-[#34d399] font-black'
                            : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-700 dark:text-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={user.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                            alt={user.first_name}
                            className="w-7 h-7 rounded-full object-cover border"
                          />
                          <div className="truncate">
                            <div className="text-xs font-bold truncate">
                              {user.first_name} {user.last_name || ''}
                            </div>
                            <div className="text-[10px] text-gray-400 truncate">
                              {user.email || 'Group Member'}
                            </div>
                          </div>
                        </div>

                        {isActive && (
                          <span className="text-[10px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-full font-bold">
                            ACTIVE
                          </span>
                        )}
                      </button>
                    );
                  })}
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