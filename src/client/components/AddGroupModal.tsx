import React, { useState } from 'react';
import { User } from '../types';
import { X, FolderPlus, Users } from 'lucide-react';
import { api } from '../apiClient';

interface AddGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  allUsers: User[];
  onGroupCreated: (newGroupId: number) => void;
}

export const AddGroupModal: React.FC<AddGroupModalProps> = ({
  isOpen,
  onClose,
  allUsers,
  onGroupCreated,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [groupType, setGroupType] = useState('home');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([1]); // default creator
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleUser = (userId: number) => {
    if (userId === 1) return; // Keep current user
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden modal-animate border border-gray-200">
        <div className="bg-[#1cc29f] text-white px-6 py-4 flex items-center justify-between">
          <div className="font-extrabold text-lg tracking-tight flex items-center gap-2">
            <FolderPlus className="w-5 h-5" />
            <span>Create a new group</span>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white p-1 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
              Group Name:
            </label>
            <input
              type="text"
              placeholder="e.g. Summer Vacation, Apartment 2B"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
              Type of Group:
            </label>
            <select
              value={groupType}
              onChange={(e) => setGroupType(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 font-medium focus:outline-none"
            >
              <option value="home">Home / Apartment</option>
              <option value="trip">Trip / Travel</option>
              <option value="couple">Couple</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Add Members:
            </label>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {allUsers.map((u) => (
                <label
                  key={u.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-gray-50 hover:bg-gray-100 cursor-pointer text-xs font-medium text-gray-800"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedUserIds.includes(u.id)}
                      disabled={u.id === 1}
                      onChange={() => toggleUser(u.id)}
                      className="rounded text-[#1cc29f] focus:ring-[#1cc29f]"
                    />
                    <span>{u.first_name} {u.last_name || ''} {u.id === 1 && '(You)'}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-[#1cc29f] hover:bg-[#148c73] text-white text-sm font-bold rounded-lg shadow"
            >
              {isSubmitting ? 'Creating...' : 'Save Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
