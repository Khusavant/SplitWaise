import React, { useState, useEffect } from 'react';
import { X, UserPlus, Search, Check, Clock, UserCheck, Sparkles, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../apiClient';
import { UserSearchResult } from '../types';

interface AddFriendModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFriendAdded: () => void;
}

export const AddFriendModal: React.FC<AddFriendModalProps> = ({
  isOpen,
  onClose,
  onFriendAdded,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'search' | 'manual'>('search');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [addedIds, setAddedIds] = useState<Record<number, boolean>>({});

  // Manual friend form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [contact, setContact] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Debounced live database search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setErrorMessage(null);
      try {
        const users = await api.searchUsers(searchQuery.trim());
        setSearchResults(users);
      } catch (err: any) {
        console.error('User search failed:', err);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Connect with existing user in database
  const handleAddExistingUser = async (user: UserSearchResult) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await api.createFriend({ target_user_id: user.id });
      if (res.success) {
        setAddedIds((prev) => ({ ...prev, [user.id]: true }));
        setSuccessMessage(`Connected with ${user.first_name} (ID: #${user.id})!`);
        setTimeout(() => {
          onFriendAdded();
          onClose();
        }, 600);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to add friend');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Create friend manually if not in database
  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      setErrorMessage('First name is required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const isEmail = contact.includes('@');
      const email = contact.trim()
        ? isEmail
          ? contact.trim().toLowerCase()
          : `${contact.trim().replace(/[^0-9]/g, '')}@phone.splitwaise.app`
        : undefined;

      const res = await api.createFriend({
        first_name: firstName.trim(),
        last_name: lastName.trim() || undefined,
        email: email,
      });

      if (!res.success) {
        setErrorMessage('Failed to add friend.');
      } else {
        setSuccessMessage(`Added ${firstName.trim()} to your friends!`);
        setTimeout(() => {
          onFriendAdded();
          onClose();
        }, 500);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error adding friend');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#111827] text-gray-900 dark:text-gray-100 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200 dark:border-white/10 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1cc29f] to-[#148c73] text-white px-6 py-4 flex items-center justify-between">
          <div className="font-extrabold text-lg tracking-tight flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            <span>Add a Friend</span>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-xl hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="p-4 pb-2 border-b border-gray-100 dark:border-white/5">
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl">
            <button
              type="button"
              onClick={() => { setActiveTab('search'); setErrorMessage(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'search'
                  ? 'bg-white dark:bg-[#1f293d] text-[#148c73] dark:text-[#34d399] shadow-xs'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search Database</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('manual'); setErrorMessage(null); }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'manual'
                  ? 'bg-white dark:bg-[#1f293d] text-[#148c73] dark:text-[#34d399] shadow-xs'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Manually</span>
            </button>
          </div>
        </div>

        {/* Alert Messages */}
        {errorMessage && (
          <div className="mx-4 mt-3 p-3 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs rounded-2xl border border-red-200 dark:border-red-900/50 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mx-4 mt-3 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs rounded-2xl border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-2">
            <Check className="w-4 h-4 flex-shrink-0 text-emerald-500" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* TAB 1: Search Database */}
        {activeTab === 'search' && (
          <div className="p-4 flex-1 overflow-y-auto space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Name, User ID (#1, #2), Phone, or Gmail..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl text-xs sm:text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1cc29f] transition-all"
                autoFocus
              />
              {isSearching && (
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                  <span className="w-3.5 h-3.5 border-2 border-[#1cc29f] border-t-transparent rounded-full animate-spin block" />
                </div>
              )}
            </div>

            {/* Results List */}
            <div className="space-y-2">
              {searchQuery.trim() === '' ? (
                <div className="py-8 text-center space-y-2 text-gray-400">
                  <Search className="w-8 h-8 mx-auto text-gray-300 dark:text-gray-600" />
                  <div className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Search registered users in the database
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Type their name, unique user ID (e.g. #1), or email to find them instantly.
                  </div>
                </div>
              ) : searchResults.length === 0 && !isSearching ? (
                <div className="py-8 text-center space-y-3">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    No registered users found matching "{searchQuery}".
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('manual');
                      setFirstName(searchQuery);
                    }}
                    className="px-4 py-2 bg-[#1cc29f]/10 text-[#148c73] dark:text-[#34d399] rounded-xl text-xs font-bold border border-[#1cc29f]/20 hover:bg-[#1cc29f]/20 transition-all cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add "{searchQuery}" manually instead</span>
                  </button>
                </div>
              ) : (
                searchResults.map((user) => {
                  const isAdded = addedIds[user.id] || user.relation_status === 'friends';
                  const isRequested = user.relation_status === 'requested';

                  return (
                    <div
                      key={user.id}
                      className="p-3 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl flex items-center justify-between gap-3 hover:border-[#1cc29f]/30 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {user.avatar_url ? (
                          <img
                            src={user.avatar_url}
                            alt={user.first_name}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-[#1cc29f]/30 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#1cc29f]/20 text-[#148c73] font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {user.first_name[0]}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-gray-900 dark:text-white truncate flex items-center gap-1.5">
                            <span>{user.first_name} {user.last_name || ''}</span>
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-teal-500/15 text-[#148c73] dark:text-[#34d399] border border-teal-500/20">
                              #{user.id}
                            </span>
                          </div>
                          <div className="text-[11px] text-gray-400 truncate">
                            {user.email || 'Registered SplitWaise Member'}
                          </div>
                        </div>
                      </div>

                      {/* Status / Connect Button */}
                      <div className="flex-shrink-0">
                        {isAdded ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                            <Check className="w-3.5 h-3.5" />
                            <span>Friends ✓</span>
                          </span>
                        ) : isRequested ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-semibold">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Requested</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAddExistingUser(user)}
                            disabled={isSubmitting}
                            className="px-3.5 py-1.5 bg-[#1cc29f] hover:bg-[#148c73] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>+ Add Friend</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Manual Friend Addition */}
        {activeTab === 'manual' && (
          <form onSubmit={handleAddManual} className="p-6 space-y-4 flex-1 overflow-y-auto">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                First Name (Required):
              </label>
              <input
                type="text"
                placeholder="e.g. Jessica, Rahul, Kabir"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="w-full bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                Last Name (Optional):
              </label>
              <input
                type="text"
                placeholder="e.g. Taylor, Sharma"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                Phone Number or Gmail Address (Optional):
              </label>
              <input
                type="text"
                placeholder="e.g. 9876543210 or jessica@gmail.com"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
              />
              <span className="text-[11px] text-gray-400 mt-1 block">
                Allows splitting expenses right away. When they join, their account syncs automatically.
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 dark:border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-[#1cc29f] hover:bg-[#148c73] text-white text-xs font-bold rounded-xl shadow cursor-pointer active:scale-98 disabled:opacity-50 flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Adding...' : 'Add Friend & Start Splitting'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
