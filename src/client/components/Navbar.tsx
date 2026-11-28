import React, { useState } from 'react';
import { User, Summary } from '../types';
import { Plus, CheckCircle, Search, Menu, X, Sun, Moon, Command } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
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
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onOpenAddExpense,
  onOpenSettleUp,
  onToggleMobileMenu,
  isMobileMenuOpen,
  searchTerm,
  onSearchChange,
  isDarkMode,
  onToggleDarkMode,
  onOpenShortcuts,
}) => {
  const [isMobileSearchVisible, setIsMobileSearchVisible] = useState(false);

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

          {/* Keyboard Shortcuts Button */}
          {onOpenShortcuts && (
            <button
              onClick={onOpenShortcuts}
              className="hidden lg:flex p-2 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 text-white transition-all cursor-pointer min-w-[38px] min-h-[38px] items-center justify-center"
              title="Keyboard Shortcuts (?)"
              aria-label="Keyboard Shortcuts"
            >
              <Command className="w-4 h-4 text-white/80" />
            </button>
          )}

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

          {/* User Profile Avatar */}
          <div className="flex items-center gap-1.5 pl-1.5 sm:pl-2 border-l border-white/20">
            {currentUser?.avatar_url ? (
              <img
                src={currentUser.avatar_url}
                alt={currentUser.first_name}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-white/40 shadow-sm"
              />
            ) : (
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#148c73] font-bold text-xs flex items-center justify-center shadow-sm">
                {currentUser?.first_name?.[0] || 'U'}
              </div>
            )}
            <span className="text-xs font-semibold text-white/95 hidden xl:inline">
              {currentUser?.first_name}
            </span>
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
