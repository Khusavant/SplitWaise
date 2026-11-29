import React, { useState } from 'react';
import { api } from '../apiClient';
import { FriendRequest, GroupInvitation } from '../types';
import { X, Bell, UserPlus, Users, Check, Ban, CheckCircle2 } from 'lucide-react';

interface RequestsTrayModalProps {
  isOpen: boolean;
  onClose: () => void;
  friendRequests: FriendRequest[];
  groupInvitations: GroupInvitation[];
  onRefresh: () => void;
}

export const RequestsTrayModal: React.FC<RequestsTrayModalProps> = ({
  isOpen,
  onClose,
  friendRequests,
  groupInvitations,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'groups'>('friends');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [respondedFriends, setRespondedFriends] = useState<Record<number, 'accepted' | 'declined'>>({});
  const [respondedGroups, setRespondedGroups] = useState<Record<number, 'accepted' | 'declined'>>({});
  const [localFriends, setLocalFriends] = useState<FriendRequest[]>(friendRequests);
  const [localGroups, setLocalGroups] = useState<GroupInvitation[]>(groupInvitations);

  React.useEffect(() => {
    if (isOpen) {
      onRefresh();
    }
  }, [isOpen]);

  React.useEffect(() => {
    setLocalFriends(friendRequests);
  }, [friendRequests]);

  React.useEffect(() => {
    setLocalGroups(groupInvitations);
  }, [groupInvitations]);

  if (!isOpen) return null;

  const handleFriendResponse = async (requestId: number, action: 'accept' | 'decline') => {
    setRespondedFriends((prev) => ({ ...prev, [requestId]: action }));
    setActionLoading(requestId);

    try {
      await api.respondFriendRequest(requestId, action);
      setTimeout(() => {
        setLocalFriends((prev) => prev.filter((r) => r.id !== requestId));
        onRefresh();
      }, 300);
    } catch (err) {
      console.error('Failed to respond to friend request:', err);
      setRespondedFriends((prev) => {
        const copy = { ...prev };
        delete copy[requestId];
        return copy;
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleGroupResponse = async (invitationId: number, action: 'accept' | 'decline') => {
    setRespondedGroups((prev) => ({ ...prev, [invitationId]: action }));
    setActionLoading(invitationId);

    try {
      await api.respondGroupInvitation(invitationId, action);
      setTimeout(() => {
        setLocalGroups((prev) => prev.filter((g) => g.id !== invitationId));
        onRefresh();
      }, 300);
    } catch (err) {
      console.error('Failed to respond to group invitation:', err);
      setRespondedGroups((prev) => {
        const copy = { ...prev };
        delete copy[invitationId];
        return copy;
      });
    } finally {
      setActionLoading(null);
    }
  };

  const pendingFriendsCount = localFriends.filter((r) => !respondedFriends[r.id]).length;
  const pendingGroupsCount = localGroups.filter((g) => !respondedGroups[g.id]).length;
  const totalCount = pendingFriendsCount + pendingGroupsCount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#111927] border border-gray-200 dark:border-white/10 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#1cc29f]/20 flex items-center justify-center text-[#1cc29f]">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                Incoming Requests
                {totalCount > 0 && (
                  <span className="text-xs bg-[#1cc29f] text-white px-2 py-0.5 rounded-full font-bold animate-pulse">
                    {totalCount}
                  </span>
                )}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Instagram-style friend requests & group invites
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

        {/* Tab Buttons */}
        <div className="p-4 pb-2">
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl">
            <button
              onClick={() => setActiveTab('friends')}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'friends'
                  ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Friend Requests ({pendingFriendsCount})</span>
            </button>
            <button
              onClick={() => setActiveTab('groups')}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'groups'
                  ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Group Invites ({pendingGroupsCount})</span>
            </button>
          </div>
        </div>

        {/* List Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === 'friends' && (
            <>
              {localFriends.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-400">
                    <CheckCircle2 className="w-6 h-6 text-[#1cc29f]" />
                  </div>
                  <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    All caught up!
                  </div>
                  <div className="text-xs text-gray-400">
                    No pending friend requests at the moment.
                  </div>
                </div>
              ) : (
                localFriends.map((req) => {
                  const status = respondedFriends[req.id];
                  return (
                    <div
                      key={req.id}
                      className="p-3.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl flex items-center justify-between gap-3 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={req.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                          alt={req.first_name}
                          className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-gray-900 dark:text-white truncate">
                            {req.first_name} {req.last_name || ''}
                          </div>
                          <div className="text-[11px] text-gray-400 truncate">{req.email || 'SplitWaise Member'}</div>
                        </div>
                      </div>

                      {/* Action / Responded State Toggle */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {status === 'accepted' ? (
                          <div className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold animate-in fade-in">
                            <Check className="w-3.5 h-3.5" />
                            <span>Accepted</span>
                          </div>
                        ) : status === 'declined' ? (
                          <div className="px-3 py-1.5 bg-gray-200 dark:bg-white/10 text-gray-500 rounded-xl text-xs font-medium animate-in fade-in">
                            <span>Declined</span>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => handleFriendResponse(req.id, 'accept')}
                              disabled={actionLoading === req.id}
                              className="px-3 py-1.5 text-xs font-bold bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-xl shadow-sm transition-all flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                              title="Accept Request"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Accept</span>
                            </button>
                            <button
                              onClick={() => handleFriendResponse(req.id, 'decline')}
                              disabled={actionLoading === req.id}
                              className="p-1.5 text-xs font-semibold bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                              title="Decline"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {activeTab === 'groups' && (
            <>
              {localGroups.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-400">
                    <CheckCircle2 className="w-6 h-6 text-[#1cc29f]" />
                  </div>
                  <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    No pending invitations
                  </div>
                  <div className="text-xs text-gray-400">
                    When someone invites you to an expense group, it will appear here.
                  </div>
                </div>
              ) : (
                localGroups.map((inv) => {
                  const status = respondedGroups[inv.id];
                  return (
                    <div
                      key={inv.id}
                      className="p-3.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl flex items-center justify-between gap-3 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-[#1cc29f]/20 flex items-center justify-center text-lg flex-shrink-0">
                          {inv.group_avatar || '✈️'}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-gray-900 dark:text-white truncate">
                            {inv.group_name}
                          </div>
                          <div className="text-[11px] text-gray-400 truncate">
                            Invited by {inv.inviter_first_name} {inv.inviter_last_name || ''}
                          </div>
                        </div>
                      </div>

                      {/* Action / Responded State Toggle */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {status === 'accepted' ? (
                          <div className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold animate-in fade-in">
                            <Check className="w-3.5 h-3.5" />
                            <span>Joined</span>
                          </div>
                        ) : status === 'declined' ? (
                          <div className="px-3 py-1.5 bg-gray-200 dark:bg-white/10 text-gray-500 rounded-xl text-xs font-medium animate-in fade-in">
                            <span>Declined</span>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => handleGroupResponse(inv.id, 'accept')}
                              disabled={actionLoading === inv.id}
                              className="px-3 py-1.5 text-xs font-bold bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-xl shadow-sm transition-all flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Join</span>
                            </button>
                            <button
                              onClick={() => handleGroupResponse(inv.id, 'decline')}
                              disabled={actionLoading === inv.id}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                            >
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
