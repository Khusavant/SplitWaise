import React, { useState } from 'react';
import { User } from '../types';
import { isDemoUserId, clearActiveSession } from '../apiClient';
import {
  X,
  Check,
  Plus,
  Trash2,
  Sparkles,
  ShieldCheck,
  LogOut,
  Mail,
  UserCheck,
  ChevronRight,
  UserPlus,
} from 'lucide-react';

export interface SavedAccount {
  id: number;
  first_name: string;
  last_name?: string;
  email: string;
  avatar_url?: string;
  is_demo?: boolean;
  last_active_at: string;
}

interface InstagramAccountSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  allUsers: User[];
  onSwitchUser: (userId: number) => void;
  onOpenCreateOrLogin: () => void;
  onSignOut: () => void;
}

const SAVED_ACCOUNTS_KEY = 'splitwaise_saved_accounts_v1';

export function getSavedAccounts(currentUser: User | null, allUsers: User[]): SavedAccount[] {
  try {
    const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
    if (raw) {
      const parsed: SavedAccount[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}

  // Fallback defaults with currentUser and demo profiles
  const initial: SavedAccount[] = [];
  if (currentUser) {
    initial.push({
      id: currentUser.id,
      first_name: currentUser.first_name,
      last_name: currentUser.last_name || '',
      email: currentUser.email || 'user@splitwaise.app',
      avatar_url: currentUser.avatar_url,
      is_demo: isDemoUserId(currentUser.id),
      last_active_at: new Date().toISOString(),
    });
  }

  // Pre-seed demo profiles if empty
  allUsers.slice(0, 4).forEach((u) => {
    if (!initial.some((a) => a.id === u.id)) {
      initial.push({
        id: u.id,
        first_name: u.first_name,
        last_name: u.last_name || '',
        email: u.email || `${u.first_name.toLowerCase()}@splitwaise.app`,
        avatar_url: u.avatar_url,
        is_demo: isDemoUserId(u.id),
        last_active_at: new Date().toISOString(),
      });
    }
  });

  try {
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(initial));
  } catch (e) {}
  return initial;
}

export function saveAccountToRoster(user: User) {
  try {
    const existing = getSavedAccounts(user, []);
    const idx = existing.findIndex((a) => a.id === user.id || (user.email && a.email.toLowerCase() === user.email.toLowerCase()));
    const item: SavedAccount = {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name || '',
      email: user.email || 'user@splitwaise.app',
      avatar_url: user.avatar_url,
      is_demo: isDemoUserId(user.id),
      last_active_at: new Date().toISOString(),
    };
    if (idx >= 0) {
      existing[idx] = item;
    } else {
      existing.unshift(item);
    }
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(existing));
  } catch (e) {}
}

export const InstagramAccountSwitcherModal: React.FC<InstagramAccountSwitcherModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  allUsers,
  onSwitchUser,
  onOpenCreateOrLogin,
  onSignOut,
}) => {
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>(() =>
    getSavedAccounts(currentUser, allUsers)
  );
  const [confirmRemoveId, setConfirmRemoveId] = useState<number | null>(null);

  // Sync on open
  React.useEffect(() => {
    if (isOpen) {
      setSavedAccounts(getSavedAccounts(currentUser, allUsers));
    }
  }, [isOpen, currentUser, allUsers]);

  if (!isOpen) return null;

  const handleSelectAccount = (acc: SavedAccount) => {
    if (acc.id === currentUser?.id) {
      onClose();
      return;
    }
    // Update last_active_at
    const updated = savedAccounts.map((a) =>
      a.id === acc.id ? { ...a, last_active_at: new Date().toISOString() } : a
    );
    setSavedAccounts(updated);
    try {
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
    } catch (e) {}

    onSwitchUser(acc.id);
    onClose();
  };

  const handleRemoveAccount = (e: React.MouseEvent, accId: number) => {
    e.stopPropagation();
    const updated = savedAccounts.filter((a) => a.id !== accId);
    setSavedAccounts(updated);
    try {
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
    } catch (e) {}
    setConfirmRemoveId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center sm:items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-2xl border border-gray-200 dark:border-white/10 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col transition-all max-h-[85vh] animate-in slide-in-from-bottom-4 duration-300">
        {/* Instagram Sheet Header */}
        <div className="p-5 pb-4 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-500 via-pink-500 to-amber-400 p-[2px]">
              <div className="w-full h-full bg-white dark:bg-[#111827] rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-pink-500" />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <span>Saved Accounts</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-pink-500/10 text-pink-500 dark:text-pink-400">
                  Instagram-Style
                </span>
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                1-tap switch across profiles on this device
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current User Pill */}
        {currentUser && (
          <div className="px-5 pt-3 pb-1">
            <div className="p-3 bg-gradient-to-r from-[#1cc29f]/10 to-transparent border border-[#1cc29f]/20 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex-shrink-0">
                  <img
                    src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={currentUser.first_name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-[#1cc29f]"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-[#111827]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5 truncate">
                    <span className="truncate">{currentUser.first_name} {currentUser.last_name || ''}</span>
                    <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-teal-500/20 text-[#148c73] dark:text-[#34d399]">
                      #{currentUser.id}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-400 truncate">
                    {currentUser.email || 'Active on this device'}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#1cc29f] bg-[#1cc29f]/10 px-2.5 py-1 rounded-xl flex items-center gap-1">
                <Check className="w-3 h-3" />
                Active
              </span>
            </div>
          </div>
        )}

        {/* Saved Accounts List */}
        <div className="p-5 py-3 flex-1 overflow-y-auto space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-1">
            Switch Account
          </div>

          {savedAccounts.map((acc) => {
            const isActive = acc.id === currentUser?.id;
            return (
              <div
                key={acc.id}
                onClick={() => handleSelectAccount(acc)}
                className={`group p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  isActive
                    ? 'bg-gray-50/80 dark:bg-white/[0.04] border-[#1cc29f]/40 ring-1 ring-[#1cc29f]/20'
                    : 'bg-white dark:bg-white/[0.02] border-gray-100 dark:border-white/5 hover:border-gray-200 dark:hover:border-white/15 hover:bg-gray-50 dark:hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative flex-shrink-0">
                    <img
                      src={acc.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                      alt={acc.first_name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    {isActive && (
                      <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-[#1cc29f] text-white rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#111827]">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5 truncate">
                      <span className="truncate">{acc.first_name} {acc.last_name || ''}</span>
                      <span className="text-[10px] text-gray-400 font-mono">#{acc.id}</span>
                      {acc.is_demo && (
                        <span className="text-[9px] bg-amber-500/15 text-amber-600 dark:text-amber-400 px-1 py-0.2 rounded font-semibold">
                          Demo
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-400 truncate">{acc.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {isActive ? (
                    <span className="text-[11px] font-bold text-gray-400 px-2 py-1">Current</span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectAccount(acc);
                      }}
                      className="px-3 py-1.5 bg-[#1cc29f]/10 hover:bg-[#1cc29f] text-[#148c73] dark:text-[#34d399] hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      Log In
                    </button>
                  )}

                  {!isActive && (
                    <button
                      type="button"
                      onClick={(e) => handleRemoveAccount(e, acc.id)}
                      className="p-1.5 text-gray-300 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                      title="Remove account from device"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="p-4 pt-2 border-t border-gray-100 dark:border-white/5 space-y-2">
          {/* Add Account CTA */}
          <button
            onClick={() => {
              onClose();
              onOpenCreateOrLogin();
            }}
            className="w-full py-3 px-4 bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-2xl text-xs font-bold shadow-md shadow-[#1cc29f]/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Another Account</span>
          </button>

          {/* Sign Out of All Accounts */}
          <button
            onClick={() => {
              clearActiveSession();
              onClose();
              onSignOut();
            }}
            className="w-full py-2.5 px-4 bg-gray-100 hover:bg-rose-50 dark:bg-white/5 dark:hover:bg-rose-950/20 text-gray-600 hover:text-rose-600 dark:text-gray-300 dark:hover:text-rose-400 rounded-2xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out of Current Session</span>
          </button>
        </div>
      </div>
    </div>
  );
};
