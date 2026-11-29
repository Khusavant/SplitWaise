import React, { useState, useEffect } from 'react';
import { Group, Friend, User } from '../types';
import { SplitMode, ParticipantInput } from '../../engine/splitCalculator';
import { CustomSelect, SelectOption } from './CustomSelect';
import { X, Check, DollarSign, Percent, Divide, Sliders, AlertCircle } from 'lucide-react';
import { api } from '../apiClient';
import { getCurrencySymbol, formatCurrency } from '../utils/currency';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: User | null;
  groups: Group[];
  friends: Friend[];
  allUsers: User[];
  activeCurrency?: string;
  defaultGroupId?: number;
  onExpenseAdded: () => void;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  groups,
  friends,
  allUsers,
  activeCurrency = 'INR',
  defaultGroupId,
  onExpenseAdded,
}) => {
  if (!isOpen) return null;

  const currentUserId = currentUser?.id || 1;
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<number | undefined>(defaultGroupId);
  const [singlePayerId, setSinglePayerId] = useState<number>(currentUserId);
  const [splitMode, setSplitMode] = useState<SplitMode>('EQUAL');

  // Participants & Split config
  const [participantIds, setParticipantIds] = useState<number[]>([]);
  const [exactAmounts, setExactAmounts] = useState<{ [id: number]: string }>({});
  const [percentages, setPercentages] = useState<{ [id: number]: string }>({});
  const [shares, setShares] = useState<{ [id: number]: string }>({});
  const [adjustments, setAdjustments] = useState<{ [id: number]: string }>({});
  const [details, setDetails] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Keyboard accessibility: Escape to dismiss & Body scroll locking
  useEffect(() => {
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

  // Live split tally computations for error prevention
  const totalCost = parseFloat(cost) || 0;
  const totalAllocatedExact = participantIds.reduce(
    (acc, id) => acc + (parseFloat(exactAmounts[id] || '0') || 0),
    0
  );
  const totalPercent = participantIds.reduce(
    (acc, id) => acc + (parseFloat(percentages[id] || '0') || 0),
    0
  );

  // Sync participants whenever selected group changes or modal opens
  useEffect(() => {
    if (selectedGroupId) {
      const g = groups.find((grp) => grp.id === selectedGroupId);
      if (g && g.members && g.members.length > 0) {
        const ids = g.members.map((m) => m.id).filter((id) => allUsers.some((u) => u.id === id));
        setParticipantIds(ids);
        return;
      }
    }
    const myId = currentUser?.id || 1;
    const availableFriendIds = friends.map((f) => f.id).filter((id) => allUsers.some((u) => u.id === id));
    const initialParticipants = Array.from(new Set([myId, ...availableFriendIds])).filter((id) =>
      allUsers.some((u) => u.id === id)
    );
    setParticipantIds(initialParticipants.length > 0 ? initialParticipants : [myId]);
  }, [selectedGroupId, groups, currentUser, friends, allUsers, isOpen]);

  const toggleParticipant = (userId: number) => {
    if (participantIds.includes(userId)) {
      if (participantIds.length > 1) {
        setParticipantIds(participantIds.filter((id) => id !== userId));
      }
    } else {
      setParticipantIds([...participantIds, userId]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const numCost = parseFloat(cost);
    if (!description.trim()) {
      setErrorMessage('Please enter a description.');
      return;
    }
    if (isNaN(numCost) || numCost <= 0) {
      setErrorMessage('Please enter a valid total amount.');
      return;
    }
    const validIds = participantIds.filter((id) => allUsers.some((u) => u.id === id));
    if (validIds.length === 0) {
      setErrorMessage('Please select at least one participant.');
      return;
    }

    // Assemble participant inputs
    const participantsInput: ParticipantInput[] = validIds.map((uId) => {
      const u = allUsers.find((usr) => usr.id === uId);
      return {
        userId: uId,
        userName: u ? `${u.first_name} ${u.last_name || ''}`.trim() : `User ${uId}`,
        exactAmount: parseFloat(exactAmounts[uId] || '0'),
        percentage: parseFloat(percentages[uId] || '0'),
        shares: parseFloat(shares[uId] || '1'),
        adjustment: parseFloat(adjustments[uId] || '0'),
      };
    });

    setIsSubmitting(true);
    try {
      const result = await api.createExpense({
        description: description.trim(),
        cost: numCost,
        currency_code: activeCurrency || 'INR',
        expense_date: new Date().toISOString().split('T')[0],
        group_id: selectedGroupId || null,
        split_mode: splitMode,
        single_payer_id: singlePayerId,
        participants: participantsInput,
        details: details.trim() || undefined,
      });

      if (!result.success) {
        setErrorMessage(result.error || 'Failed to record expense.');
      } else {
        onExpenseAdded();
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-[#111827] text-gray-900 dark:text-gray-100 rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden modal-animate border border-gray-200 dark:border-white/10 max-h-[92vh] sm:max-h-[85vh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-[#1cc29f] text-white px-5 sm:px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="font-extrabold text-base sm:text-lg tracking-tight">Add an expense</div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-2 rounded-full hover:bg-black/10 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
          {errorMessage && (
            <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Group / Context Custom Select Dropdown */}
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
              With you and:
            </label>
            <CustomSelect
              value={selectedGroupId || ''}
              onChange={(val) => setSelectedGroupId(val ? Number(val) : undefined)}
              placeholder="Select group or personal split..."
              options={[
                { value: '', label: 'Non-group expense (Personal split)', icon: '👤' },
                ...groups.map((g) => ({
                  value: g.id,
                  label: g.name,
                  icon: g.avatar_url || '👥',
                  badge: `${g.members?.length || 0} members`,
                })),
              ]}
            />
          </div>

          {/* Description & Amount */}
          <div className="space-y-3">
            <div>
              <input
                type="text"
                placeholder="Enter a description (e.g. Dinner, Groceries)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full text-base sm:text-lg font-bold border-b-2 border-gray-200 dark:border-gray-700 focus:border-[#1cc29f] py-2 px-1 focus:outline-none placeholder-gray-400 bg-transparent min-h-[44px]"
              />
            </div>

            <div className="relative">
              <span className="absolute left-1 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-400">
                {getCurrencySymbol()}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                required
                className="w-full text-3xl font-black tabular-nums border-b-2 border-gray-200 dark:border-gray-700 focus:border-[#1cc29f] py-2 pl-7 pr-2 focus:outline-none placeholder-gray-300 dark:placeholder-gray-600 bg-transparent min-h-[50px]"
              />
            </div>

            {/* Quick Tip / Tax Preset Helper */}
            <div className="flex items-center gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mr-1">
                Tip:
              </span>
              {[10, 15, 18, 20].map((tipPct) => (
                <button
                  key={tipPct}
                  type="button"
                  onClick={() => {
                    const base = parseFloat(cost) || 0;
                    if (base > 0) {
                      const withTip = (base * (1 + tipPct / 100)).toFixed(2);
                      setCost(withTip);
                    }
                  }}
                  className="px-2 py-1 text-[11px] font-bold rounded-md bg-gray-100 dark:bg-white/5 hover:bg-emerald-50 dark:hover:bg-[#1cc29f]/20 text-gray-600 dark:text-gray-300 hover:text-[#148c73] dark:hover:text-[#34d399] border border-gray-200 dark:border-white/10 transition-colors cursor-pointer"
                  title={`Add ${tipPct}% tip to total`}
                >
                  +{tipPct}%
                </button>
              ))}
            </div>
          </div>

          {/* Payer Custom Select */}
          <div className="bg-gray-50 dark:bg-gray-800/50 p-3 sm:p-3.5 rounded-xl border border-gray-200 dark:border-white/10 flex items-center justify-between text-xs sm:text-sm min-h-[48px] gap-2">
            <span className="text-gray-600 dark:text-gray-300 font-medium whitespace-nowrap">Paid by:</span>
            <div className="w-52 sm:w-60">
              <CustomSelect
                value={singlePayerId}
                onChange={(val) => setSinglePayerId(Number(val))}
                options={allUsers.map((u) => ({
                  value: u.id,
                  label: u.id === 1 ? 'You' : `${u.first_name} ${u.last_name || ''}`,
                  avatarUrl: u.avatar_url,
                  icon: !u.avatar_url ? (
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-[#148c73] flex items-center justify-center text-[10px] font-bold">
                      {u.first_name[0]}
                    </div>
                  ) : undefined,
                }))}
              />
            </div>
          </div>

          {/* 5-Mode Split Selector Tabs (Mobile Scrollable) */}
          <div className="space-y-2.5">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Split Method:
            </span>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-gray-100 dark:bg-white/5 p-1.5 rounded-xl text-xs font-bold scrollbar-none">
              {[
                { mode: 'EQUAL', label: '= Equal' },
                { mode: 'EXACT', label: '1.23 Exact' },
                { mode: 'PERCENT', label: '% Percent' },
                { mode: 'SHARES', label: 'Shares' },
                { mode: 'ADJUSTMENT', label: '+/- Adjust' },
              ].map(({ mode, label }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSplitMode(mode as SplitMode)}
                  className={`flex-shrink-0 px-3.5 py-2 rounded-lg transition-all min-h-[36px] cursor-pointer ${
                    splitMode === mode
                      ? 'bg-white dark:bg-gray-800 text-[#148c73] dark:text-[#34d399] shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Live Allocation Status Bar (Error Prevention) */}
            {splitMode === 'EXACT' && totalCost > 0 && (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 rounded-xl p-2.5 text-xs flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-300">
                  Allocated: <strong className="tabular-nums">${totalAllocatedExact.toFixed(2)}</strong> of{' '}
                  <strong className="tabular-nums">${totalCost.toFixed(2)}</strong>
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    Math.abs(totalAllocatedExact - totalCost) < 0.01
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[#ff5722]'
                  }`}
                >
                  {Math.abs(totalAllocatedExact - totalCost) < 0.01
                    ? '✓ Balanced'
                    : totalCost > totalAllocatedExact
                    ? `$${(totalCost - totalAllocatedExact).toFixed(2)} left`
                    : `$${(totalAllocatedExact - totalCost).toFixed(2)} over`}
                </span>
              </div>
            )}

            {splitMode === 'PERCENT' && (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 rounded-xl p-2.5 text-xs flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-300">
                  Total Percentage:{' '}
                  <strong className="tabular-nums">{totalPercent.toFixed(1)}%</strong> / 100%
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    Math.abs(totalPercent - 100) < 0.01 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#ff5722]'
                  }`}
                >
                  {Math.abs(totalPercent - 100) < 0.01
                    ? '✓ Complete'
                    : `${(100 - totalPercent).toFixed(1)}% left`}
                </span>
              </div>
            )}

            {/* Split Mode Form Fields */}
            <div className="space-y-2 border border-gray-200 dark:border-white/10 rounded-xl p-3 bg-gray-50/50 dark:bg-white/[0.02] max-h-48 overflow-y-auto">
              {allUsers
                .filter((u) => participantIds.includes(u.id))
                .map((u) => (
                  <div key={u.id} className="flex items-center justify-between text-xs gap-2 min-h-[36px]">
                    <div className="flex items-center gap-2.5 flex-1 truncate">
                      <input
                        type="checkbox"
                        checked={participantIds.includes(u.id)}
                        onChange={() => toggleParticipant(u.id)}
                        className="w-4 h-4 rounded text-[#1cc29f] focus:ring-[#1cc29f] cursor-pointer"
                      />
                      <span className="font-semibold text-gray-800 dark:text-gray-200 truncate">
                        {u.id === currentUserId ? 'You' : `${u.first_name} ${u.last_name || ''}`}
                      </span>
                    </div>

                    {splitMode === 'EXACT' && (
                      <div className="relative w-24 sm:w-28 flex-shrink-0">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 font-bold">{getCurrencySymbol(activeCurrency)}</span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={exactAmounts[u.id] || ''}
                          onChange={(e) => setExactAmounts({ ...exactAmounts, [u.id]: e.target.value })}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-white/10 rounded px-2 pl-5 py-1.5 text-right font-bold tabular-nums text-gray-900 dark:text-white min-h-[34px]"
                        />
                      </div>
                    )}

                    {splitMode === 'PERCENT' && (
                      <div className="relative w-20 sm:w-24 flex-shrink-0">
                        <input
                          type="number"
                          step="0.1"
                          placeholder="0"
                          value={percentages[u.id] || ''}
                          onChange={(e) => setPercentages({ ...percentages, [u.id]: e.target.value })}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-white/10 rounded px-2 pr-5 py-1.5 text-right font-bold tabular-nums text-gray-900 dark:text-white min-h-[34px]"
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 font-bold">%</span>
                      </div>
                    )}

                    {splitMode === 'SHARES' && (
                      <div className="w-18 sm:w-20 flex-shrink-0">
                        <input
                          type="number"
                          step="1"
                          min="1"
                          placeholder="1"
                          value={shares[u.id] || '1'}
                          onChange={(e) => setShares({ ...shares, [u.id]: e.target.value })}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-white/10 rounded px-2 py-1.5 text-center font-bold tabular-nums text-gray-900 dark:text-white min-h-[34px]"
                        />
                      </div>
                    )}

                    {splitMode === 'ADJUSTMENT' && (
                      <div className="relative w-22 sm:w-24 flex-shrink-0">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 font-bold">+/-</span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={adjustments[u.id] || ''}
                          onChange={(e) => setAdjustments({ ...adjustments, [u.id]: e.target.value })}
                          className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-white/10 rounded px-2 pl-6 py-1.5 text-right font-bold tabular-nums text-gray-900 dark:text-white min-h-[34px]"
                        />
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>

          {/* Notes / Details */}
          <div>
            <textarea
              placeholder="Add optional notes, itemization, or receipt details..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={2}
              className="w-full text-xs bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-white/10 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#1cc29f] text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          {/* Footer Actions (Touch-Friendly & Sticky) */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 dark:border-white/10 pb-2 sm:pb-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 active:bg-gray-200 rounded-xl transition-colors cursor-pointer min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-[#1cc29f] hover:bg-[#148c73] active:bg-[#0f6b57] text-white text-sm font-bold rounded-xl shadow transition-all active:scale-95 cursor-pointer disabled:opacity-50 min-h-[44px]"
            >
              {isSubmitting ? 'Saving...' : 'Save Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
