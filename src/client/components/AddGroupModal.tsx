import React, { useState } from 'react';
import { User } from '../types';
import { X, FolderPlus, Users } from 'lucide-react';
import { api } from '../apiClient';

interface AddGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: User | null;
  allUsers: User[];
  onGroupCreated: (newGroupId: number) => void;
}

export const AddGroupModal: React.FC<AddGroupModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  allUsers,
  onGroupCreated,
}) => {
  if (!isOpen) return null;

  const creatorId = currentUser?.id || api.getActiveUserId() || 1;
  const [name, setName] = useState('');
  const [groupType, setGroupType] = useState('home');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([creatorId]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleUser = (userId: number) => {
    if (userId === creatorId) return; // Keep current user
    if (selectedUserIds.includes(userId)) {
      setSelectedUserIds(selectedUserIds.filter((id) => id !== userId));
    } else {
      setSelectedUserIds([...selectedUserIds, userId]);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a group name.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await api.createGroup({
        name: name.trim(),
        group_type: groupType,
        member_ids: selectedUserIds,
      });

      if (!res.success) {
        setError('Failed to create group.');
      } else {
        onGroupCreated(res.group_id);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Error creating group');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111827] text-gray-900 dark:text-gray-100 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden modal-animate border border-gray-200 dark:border-white/10">
        <div className="bg-[#1cc29f] text-white px-6 py-4 flex items-center justify-between">
          <div className="font-extrabold text-lg tracking-tight flex items-center gap-2">
            <FolderPlus className="w-5 h-5" />
            <span>Create a new group</span>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white p-1 rounded-full hover:bg-black/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs p-3 rounded-xl border border-red-200 dark:border-red-900/50">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
              Group Name:
            </label>
            <input
              type="text"
              placeholder="e.g. Summer Vacation, Apartment 2B"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl px-3 py-2 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
              Type of Group:
            </label>
            <select
              value={groupType}
              onChange={(e) => setGroupType(e.target.value)}
              className="w-full bg-gray-50 dark:bg-[#1f2937] border border-gray-300 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-gray-800 dark:text-gray-100 font-medium focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
            >
              <option value="home">Home / Apartment</option>
              <option value="trip">Trip / Travel</option>
              <option value="couple">Couple</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Add Members:
            </label>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {allUsers.map((u) => (
                <label
                  key={u.id}
                  className="flex items-center justify-between p-2 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 cursor-pointer text-xs font-medium text-gray-800 dark:text-gray-200"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedUserIds.includes(u.id)}
                      disabled={u.id === creatorId}
                      onChange={() => toggleUser(u.id)}
                      className="rounded text-[#1cc29f] focus:ring-[#1cc29f]"
                    />
                    <span>{u.first_name} {u.last_name || ''} {u.id === creatorId && '(You)'}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-[#1cc29f] hover:bg-[#148c73] text-white text-sm font-bold rounded-xl shadow cursor-pointer active:scale-98 disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Save Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
