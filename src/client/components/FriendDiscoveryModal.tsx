import React, { useState, useEffect } from 'react';
import { api } from '../apiClient';
import { UserSearchResult, Group } from '../types';
import { X, Search, UserPlus, Check, Clock, UserCheck, Users, Send } from 'lucide-react';

interface FriendDiscoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: Group[];
  onFriendAdded?: () => void;
}

export const FriendDiscoveryModal: React.FC<FriendDiscoveryModalProps> = ({
  isOpen,
  onClose,
  groups,
  onFriendAdded,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGroupToInvite, setSelectedGroupToInvite] = useState<Record<number, number>>({});
  const [inviteStatus, setInviteStatus] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const users = await api.searchUsers(query.trim());
        setResults(users);
      } catch (err) {
        console.error('User search failed:', err);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSendFriendRequest = async (userId: number) => {
    try {
      await api.sendFriendRequest(userId);
      setResults((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, relation_status: 'requested' } : u))
      );
      if (onFriendAdded) onFriendAdded();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRespondRequest = async (requestId: number, action: 'accept' | 'decline') => {
    try {
      await api.respondFriendRequest(requestId, action);
      setResults((prev) =>
        prev.map((u) =>
          u.request_id === requestId
            ? { ...u, relation_status: action === 'accept' ? 'friends' : 'none' }
            : u
        )
      );
      if (onFriendAdded) onFriendAdded();
    } catch (err) {
      console.error(err);
    }
  };

  const handleInviteToGroup = async (targetUserId: number) => {
    const groupId = selectedGroupToInvite[targetUserId] || groups[0]?.id;
    if (!groupId) return;

    try {
      setInviteStatus((prev) => ({ ...prev, [targetUserId]: 'inviting' }));
      await api.inviteToGroup(groupId, targetUserId);
      setInviteStatus((prev) => ({ ...prev, [targetUserId]: 'sent' }));
      setTimeout(() => {
        setInviteStatus((prev) => {
          const next = { ...prev };
          delete next[targetUserId];
          return next;
        });
      }, 3000);
    } catch (err) {
      console.error(err);
      setInviteStatus((prev) => ({ ...prev, [targetUserId]: 'error' }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#111927] border border-gray-200 dark:border-white/10 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[#1cc29f]" />
              Discover People & Friends
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Search the database by name or email to connect on SplitWaise
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-6 pb-3">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by User ID (e.g. #5), name, or email..."
              autoFocus
              className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1cc29f] transition-all"
            />
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto px-6 py-2 space-y-3">
          {isLoading && (
            <div className="py-8 text-center text-sm text-gray-400 flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-[#1cc29f] border-t-transparent rounded-full animate-spin" />
              Searching accounts in Supabase database...
            </div>
          )}

          {!isLoading && query && results.length === 0 && (
            <div className="py-10 text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-400">
                <Search className="w-6 h-6" />
              </div>
              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">No registered accounts found</div>
              <div className="text-xs text-gray-500">
                Try searching for "Sarah", "Alex", "David", or an exact Gmail address.
              </div>
            </div>
          )}

          {!query && (
            <div className="py-8 text-center text-xs text-gray-400">
              Type a friend's name or Gmail to send an Instagram-style friend request or group invite.
            </div>
          )}

          {results.map((user) => (
            <div
              key={user.id}
              className="p-3.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-gray-200 dark:hover:border-white/10 transition-all"
            >
              <div className="flex items-center gap-3">
                <img
                  src={user.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={user.first_name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-200 dark:ring-white/10"
                />
                <div>
                  <div className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                    <span>{user.first_name} {user.last_name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-teal-500/10 text-[#148c73] dark:text-[#34d399] font-bold">
                      ID: #{user.id}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{user.email}</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                {/* Relation Status */}
                {user.relation_status === 'friends' && (
                  <span className="px-3 py-1.5 text-xs font-semibold text-[#1cc29f] bg-[#1cc29f]/10 rounded-xl flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    Friends
                  </span>
                )}

                {user.relation_status === 'requested' && (
                  <span className="px-3 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 rounded-xl flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                    Requested
                  </span>
                )}

                {user.relation_status === 'incoming_request' && user.request_id && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleRespondRequest(user.request_id!, 'accept')}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#1cc29f] hover:bg-[#17a083] rounded-xl transition-colors"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleRespondRequest(user.request_id!, 'decline')}
                      className="px-2.5 py-1.5 text-xs font-semibold text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                    >
                      Decline
                    </button>
                  </div>
                )}

                {user.relation_status === 'none' && (
                  <button
                    onClick={() => handleSendFriendRequest(user.id)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1cc29f] hover:bg-[#17a083] rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Add Friend
                  </button>
                )}

                {/* Group Invitation Dropdown */}
                {groups.length > 0 && (
                  <div className="flex items-center gap-1">
                    <select
                      value={selectedGroupToInvite[user.id] || groups[0]?.id}
                      onChange={(e) =>
                        setSelectedGroupToInvite((prev) => ({
                          ...prev,
                          [user.id]: Number(e.target.value),
                        }))
                      }
                      className="text-xs bg-white dark:bg-[#1a2333] border border-gray-200 dark:border-white/10 rounded-xl px-2 py-1.5 text-gray-700 dark:text-gray-300 focus:outline-none"
                    >
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleInviteToGroup(user.id)}
                      disabled={inviteStatus[user.id] === 'sent' || inviteStatus[user.id] === 'inviting'}
                      className={`p-1.5 rounded-xl border transition-colors ${
                        inviteStatus[user.id] === 'sent'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border-emerald-300'
                          : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:text-[#1cc29f]'
                      }`}
                      title="Invite to selected group"
                    >
                      {inviteStatus[user.id] === 'sent' ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 dark:bg-white/5 border-t border-gray-100 dark:border-white/5 flex items-center justify-between text-xs text-gray-500">
          <span>Connected to Supabase Social Graph</span>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
