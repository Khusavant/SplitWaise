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

  if (!isOpen) return null;

  const handleFriendResponse = async (requestId: number, action: 'accept' | 'decline') => {
    setActionLoading(requestId);
    try {
      await api.respondFriendRequest(requestId, action);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleGroupResponse = async (invitationId: number, action: 'accept' | 'decline') => {
    setActionLoading(invitationId);
    try {
      await api.respondGroupInvitation(invitationId, action);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const totalCount = friendRequests.length + groupInvitations.length;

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
                  <span className="text-xs bg-[#1cc29f] text-white px-2 py-0.5 rounded-full font-bold">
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
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="p-4 pb-2">
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl">
            <button
              onClick={() => setActiveTab('friends')}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'friends'
                  ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Friend Requests ({friendRequests.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('groups')}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'groups'
                  ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Group Invites ({groupInvitations.length})</span>
            </button>
          </div>
        </div>

        {/* List Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === 'friends' && (
            <>
              {friendRequests.length === 0 ? (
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
                friendRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={req.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                        alt={req.first_name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-bold text-gray-900 dark:text-white">
                          {req.first_name} {req.last_name}
                        </div>
                        <div className="text-[11px] text-gray-400">{req.email || 'SplitWaise Member'}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleFriendResponse(req.id, 'accept')}
                        disabled={actionLoading === req.id}
                        className="p-2 text-xs font-semibold bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-xl shadow-sm transition-colors"
                        title="Accept Request"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleFriendResponse(req.id, 'decline')}
                        disabled={actionLoading === req.id}
                        className="p-2 text-xs font-semibold bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-white/20 rounded-xl transition-colors"
                        title="Decline"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </>
          )}

          {activeTab === 'groups' && (
            <>
              {groupInvitations.length === 0 ? (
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
                groupInvitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-3.5 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[#1cc29f]/20 flex items-center justify-center text-lg">
                        {inv.group_avatar || '🏠'}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-gray-900 dark:text-white">
                          {inv.group_name}
                        </div>
                        <div className="text-[11px] text-gray-400">
                          Invited by {inv.inviter_first_name} {inv.inviter_last_name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleGroupResponse(inv.id, 'accept')}
                        disabled={actionLoading === inv.id}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-xl shadow-sm transition-colors"
                      >
                        Join
                      </button>
                      <button
                        onClick={() => handleGroupResponse(inv.id, 'decline')}
                        disabled={actionLoading === inv.id}
                        className="px-2.5 py-1.5 text-xs font-semibold bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-white/20 rounded-xl transition-colors"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
