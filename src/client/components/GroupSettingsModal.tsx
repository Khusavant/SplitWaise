import React, { useState } from 'react';
import { Group } from '../types';
import { X, Settings, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../apiClient';

interface GroupSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: Group | null;
  onUpdated: () => void;
}

export const GroupSettingsModal: React.FC<GroupSettingsModalProps> = ({
  isOpen,
  onClose,
  group,
  onUpdated,
}) => {
  if (!isOpen || !group) return null;

  const [name, setName] = useState(group.name);
  const [groupType, setGroupType] = useState(group.group_type || 'home');
  const [simplifyDebts, setSimplifyDebts] = useState<boolean>(Boolean(group.simplify_debts));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Keyboard accessibility: Escape to dismiss & Body scroll locking
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [onClose]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Group name cannot be blank.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.updateGroup(group.id, {
        name: name.trim(),
        group_type: groupType,
        simplify_debts: simplifyDebts,
      });

      if (!res.success) {
        setErrorMessage('Failed to update group settings.');
      } else {
        onUpdated();
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error updating group.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden modal-animate border border-gray-200">
        {/* Header */}
        <div className="bg-[#1cc29f] text-white px-6 py-4 flex items-center justify-between">
          <div className="font-extrabold text-lg tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5" />
            <span>Group Settings</span>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-full hover:bg-black/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="p-6 space-y-5">
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Group Name */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
              Group Name:
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
            />
          </div>

          {/* Group Type */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
              Group Category:
            </label>
            <select
              value={groupType}
              onChange={(e) => setGroupType(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800 font-medium focus:outline-none"
            >
              <option value="home">Home / Apartment (Roommates)</option>
              <option value="trip">Trip / Vacation</option>
              <option value="couple">Couple</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Simplify Debts Toggle */}
          <div className="bg-[#e8f9f5] border border-[#1cc29f]/40 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#148c73] font-bold text-sm">
                <Sparkles className="w-4 h-4 text-[#1cc29f]" />
                <span>Simplify Group Debts</span>
              </div>
              <button
                type="button"
                onClick={() => setSimplifyDebts(!simplifyDebts)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  simplifyDebts ? 'bg-[#1cc29f]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    simplifyDebts ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              When enabled, SplitWaise restructures debts to minimize the total number of physical transactions needed to settle up.
            </p>
          </div>

          {/* Members list */}
          <div>
            <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Group Members ({group.members?.length || 0}):
            </span>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {group.members?.map((m) => (
                <div key={m.id} className="flex items-center justify-between text-xs py-1 px-2 rounded bg-gray-50">
                  <span className="font-semibold text-gray-800">
                    {m.first_name} {m.last_name || ''}
                  </span>
                  <span className="text-gray-400 font-medium capitalize">{m.role || 'member'}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-[#1cc29f] hover:bg-[#148c73] text-white text-sm font-bold rounded-lg shadow transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
