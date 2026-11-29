import React, { useState, useEffect } from 'react';
import { Group, Friend, User } from '../types';
import { CustomSelect } from './CustomSelect';
import { X, CheckCircle } from 'lucide-react';
import { api } from '../apiClient';
import { getCurrencySymbol } from '../utils/currency';

interface SettleUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: User | null;
  groups: Group[];
  friends: Friend[];
  allUsers: User[];
  activeCurrency?: string;
  defaultUserId?: number;
  defaultAmount?: number;
  defaultGroupId?: number;
  onSettled: (partnerName?: string, amount?: number) => void;
}

export const SettleUpModal: React.FC<SettleUpModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  groups,
  friends,
  allUsers,
  activeCurrency = 'INR',
  defaultUserId,
  defaultAmount,
  defaultGroupId,
  onSettled,
}) => {
  if (!isOpen) return null;

  const myId = currentUser?.id || api.getActiveUserId() || 1;
  const availableUsers = (
    selectedGroupId
      ? (groups.find((g) => g.id === selectedGroupId)?.members || allUsers)
      : allUsers
  ).filter((u) => u.id !== myId);

  const [direction, setDirection] = useState<'YOU_PAID' | 'THEY_PAID'>('YOU_PAID');
  const [partnerId, setPartnerId] = useState<number>(defaultUserId || (availableUsers[0]?.id ?? 0));
  const [amount, setAmount] = useState<string>(defaultAmount ? defaultAmount.toFixed(2) : '10.00');
  const [selectedGroupId, setSelectedGroupId] = useState<number | undefined>(defaultGroupId);
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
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

  useEffect(() => {
    if (defaultUserId) setPartnerId(defaultUserId);
    if (defaultAmount) setAmount(defaultAmount.toFixed(2));
    if (defaultGroupId) setSelectedGroupId(defaultGroupId);
  }, [defaultUserId, defaultAmount, defaultGroupId]);

  const handleSettle = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const numAmt = parseFloat(amount);
    if (isNaN(numAmt) || numAmt <= 0) {
      setErrorMessage('Please enter a valid payment amount.');
      return;
    }

    const payerId = direction === 'YOU_PAID' ? myId : partnerId;
    const receiverId = direction === 'YOU_PAID' ? partnerId : myId;

    setIsSubmitting(true);
    try {
      const res = await api.settleUp({
        payer_id: payerId,
        receiver_id: receiverId,
        amount: numAmt,
        group_id: selectedGroupId || undefined,
        payment_method: paymentMethod,
      });

      if (!res.success) {
        setErrorMessage(res.error || 'Failed to record settlement.');
      } else {
        const partner = allUsers.find((u) => u.id === partnerId) || friends.find((f) => f.id === partnerId);
        const pName = partner ? partner.first_name : 'Friend';
        onSettled(pName, numAmt);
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
      <div className="bg-white dark:bg-[#111827] text-gray-900 dark:text-gray-100 rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-w-md overflow-hidden modal-animate border border-gray-200 dark:border-white/10 max-h-[92vh] sm:max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#1cc29f] text-white px-5 sm:px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="font-extrabold text-base sm:text-lg tracking-tight flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-white" />
            <span>Settle Up</span>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-2 rounded-full hover:bg-black/10 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSettle} className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
          {errorMessage && (
            <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-2.5 rounded-xl text-xs">
              {errorMessage}
            </div>
          )}

          {/* Direction Toggle */}
          <div className="grid grid-cols-2 gap-2 bg-gray-100 dark:bg-white/5 p-1.5 rounded-xl text-xs font-bold text-center">
            <button
              type="button"
              onClick={() => setDirection('YOU_PAID')}
              className={`py-2.5 rounded-lg transition-all min-h-[40px] cursor-pointer ${
                direction === 'YOU_PAID'
                  ? 'bg-white dark:bg-gray-800 text-[#148c73] dark:text-[#34d399] shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              You paid them
            </button>
            <button
              type="button"
              onClick={() => setDirection('THEY_PAID')}
              className={`py-2.5 rounded-lg transition-all min-h-[40px] cursor-pointer ${
                direction === 'THEY_PAID'
                  ? 'bg-white dark:bg-gray-800 text-[#148c73] dark:text-[#34d399] shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              They paid you
            </button>
          </div>

          {/* Partner Custom Select */}
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
              {direction === 'YOU_PAID' ? 'Recipient:' : 'Payer:'}
            </label>
            <CustomSelect
              value={partnerId}
              onChange={(val) => setPartnerId(Number(val))}
              options={availableUsers.map((u) => ({
                value: u.id,
                label: `${u.first_name} ${u.last_name || ''}`,
                avatarUrl: u.avatar_url,
                icon: !u.avatar_url ? (
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-[#148c73] flex items-center justify-center text-[10px] font-bold">
                    {(u.first_name || 'U')[0]}
                  </div>
                ) : undefined,
              }))}
            />
          </div>

          {/* Amount Input */}
          <div className="text-center py-2">
            <label className="block text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
              Payment Amount
            </label>
            <div className="inline-flex items-center text-3xl font-black text-gray-900 dark:text-white border-b-2 border-gray-200 dark:border-gray-700 focus-within:border-[#1cc29f] px-3 pb-1 min-h-[50px]">
              <span className="text-gray-400 mr-1">{getCurrencySymbol(activeCurrency)}</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-36 text-center focus:outline-none tabular-nums bg-transparent text-gray-900 dark:text-white"
              />
            </div>
          </div>

          {/* Group context (optional) */}
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
              Record inside group:
            </label>
            <CustomSelect
              value={selectedGroupId || ''}
              onChange={(val) => setSelectedGroupId(val ? Number(val) : undefined)}
              placeholder="Direct 1-on-1 settlement"
              options={[
                { value: '', label: 'Direct 1-on-1 settlement', icon: '🤝' },
                ...groups.map((g) => ({
                  value: g.id,
                  label: g.name,
                  icon: g.avatar_url || '👥',
                })),
              ]}
            />
          </div>

          {/* Payment Method Badges */}
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Payment Method:
            </label>
            <div className="grid grid-cols-4 gap-2">
              {['Cash', 'Venmo', 'PayPal', 'UPI'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-2 px-2 text-xs font-bold rounded-xl border text-center transition-all min-h-[40px] cursor-pointer ${
                    paymentMethod === method
                      ? 'bg-[#1cc29f]/10 dark:bg-[#1cc29f]/20 border-[#1cc29f] text-[#148c73] dark:text-[#34d399]'
                      : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 dark:border-white/10 pb-2 sm:pb-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 active:bg-gray-200 rounded-xl transition-colors cursor-pointer min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-[#1cc29f] hover:bg-[#148c73] active:bg-[#0f6b57] text-white text-sm font-bold rounded-xl shadow transition-all active:scale-95 cursor-pointer disabled:opacity-50 min-h-[44px]"
            >
              {isSubmitting ? 'Recording...' : 'Record Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
