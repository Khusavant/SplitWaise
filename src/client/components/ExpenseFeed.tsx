import React, { useState } from 'react';
import { Expense, Group, Friend } from '../types';
import { NavView } from './LeftSidebar';
import { GroupBalancesWidget } from './RightSidebar';
import {
  Plus,
  CheckCircle2,
  Settings,
  Trash2,
  MessageSquare,
  ShoppingCart,
  Coffee,
  Zap,
  Plane,
  Film,
  FileText,
  Home,
  ChevronDown,
  ChevronUp,
  Receipt,
  RotateCcw,
  Sparkles,
  ListOrdered,
} from 'lucide-react';
import { api } from '../apiClient';

interface ExpenseFeedProps {
  currentView: NavView;
  selectedGroup: Group | null;
  selectedFriend: Friend | null;
  expenses: Expense[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenAddExpense: () => void;
  onOpenSettleUp: (targetUserId?: number, targetAmount?: number) => void;
  onOpenGroupSettings?: () => void;
  onExpenseDeleted: () => void;
  onToggleSimplifyDebts?: () => void;
}

export const ExpenseFeed: React.FC<ExpenseFeedProps> = ({
  currentView,
  selectedGroup,
  selectedFriend,
  expenses,
  isLoading,
  error,
  onRetry,
  onOpenAddExpense,
  onOpenSettleUp,
  onOpenGroupSettings,
  onExpenseDeleted,
  onToggleSimplifyDebts,
}) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState<{ [id: number]: string }>({});
  const [commentsMap, setCommentsMap] = useState<{ [id: number]: any[] }>({});
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  // Mobile group subtab: 'expenses' or 'balances'
  const [mobileGroupTab, setMobileGroupTab] = useState<'expenses' | 'balances'>('expenses');

  const toggleExpand = async (id: number) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      try {
        const comments = await api.getComments(id);
        setCommentsMap((prev) => ({ ...prev, [id]: comments }));
      } catch (err) {
        console.error('Failed to load comments', err);
      }
    }
  };

  const handleAddComment = async (expenseId: number) => {
    const text = commentText[expenseId]?.trim();
    if (!text) return;
    try {
      await api.createComment(expenseId, text);
      const comments = await api.getComments(expenseId);
      setCommentsMap((prev) => ({ ...prev, [expenseId]: comments }));
      setCommentText((prev) => ({ ...prev, [expenseId]: '' }));
    } catch (err) {
      console.error('Failed to post comment', err);
    }
  };

  const handleDelete = async (expenseId: number) => {
    setDeletingId(expenseId);
    try {
      await api.deleteExpense(expenseId);
      setConfirmDeleteId(null);
      onExpenseDeleted();
    } catch (err) {
      console.error('Failed to delete expense', err);
    } finally {
      setDeletingId(null);
    }
  };

  const getCategoryIcon = (iconName?: string) => {
    switch (iconName) {
      case 'shopping-cart':
        return <ShoppingCart className="w-4 h-4 text-emerald-600" />;
      case 'coffee':
      case 'utensils':
        return <Coffee className="w-4 h-4 text-amber-600" />;
      case 'zap':
        return <Zap className="w-4 h-4 text-yellow-600" />;
      case 'plane':
        return <Plane className="w-4 h-4 text-blue-600" />;
      case 'film':
        return <Film className="w-4 h-4 text-purple-600" />;
      case 'home':
        return <Home className="w-4 h-4 text-indigo-600" />;
      case 'check-circle':
        return <CheckCircle2 className="w-4 h-4 text-[#1cc29f]" />;
      default:
        return <Receipt className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTitle = () => {
    if (currentView === 'group' && selectedGroup) return selectedGroup.name;
    if (currentView === 'friend' && selectedFriend) return `${selectedFriend.first_name} ${selectedFriend.last_name || ''}`;
    if (currentView === 'activity') return 'Recent Activity';
    if (currentView === 'all') return 'All Expenses';
    return 'Dashboard';
  };

  return (
    <main className="flex-1 bg-white dark:bg-[#0b0f17] border-r border-[#e2e8f0] dark:border-white/10 flex flex-col min-h-[calc(100vh-3.5rem)] pb-20 md:pb-6 text-gray-900 dark:text-gray-100 transition-colors">
      {/* View Header */}
      <div className="bg-[#f8fafc] dark:bg-[#111827]/90 backdrop-blur-md border-b border-[#e2e8f0] dark:border-white/10 px-3 sm:px-6 py-3 sm:py-4 sticky top-14 z-20 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">
              {getTitle()}
            </h1>
            {currentView === 'group' && onOpenGroupSettings && (
              <button
                onClick={onOpenGroupSettings}
                className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 active:bg-gray-200 dark:active:bg-white/10 rounded-lg transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center flex-shrink-0"
                title="Group Settings & Simplify Debts"
                aria-label="Group settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <button
              onClick={onOpenAddExpense}
              className="flex items-center gap-1 bg-[#ff5722] hover:bg-[#e05423] active:scale-95 text-white text-xs sm:text-sm font-bold px-3 py-2 rounded-lg shadow-sm transition-all cursor-pointer min-h-[38px]"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden xs:inline">Add expense</span>
            </button>
            <button
              onClick={() => onOpenSettleUp()}
              className="flex items-center gap-1 bg-[#1cc29f] hover:bg-[#15a385] active:scale-95 text-white text-xs sm:text-sm font-bold px-3 py-2 rounded-lg shadow-sm transition-all cursor-pointer min-h-[38px]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span className="hidden xs:inline">Settle up</span>
            </button>
          </div>
        </div>

        {/* Mobile Group Segmented Control: Expenses vs Balances */}
        {currentView === 'group' && selectedGroup && (
          <div className="lg:hidden flex bg-gray-200/70 dark:bg-white/10 p-1 rounded-xl text-xs font-bold text-center">
            <button
              onClick={() => setMobileGroupTab('expenses')}
              className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 min-h-[36px] cursor-pointer ${
                mobileGroupTab === 'expenses'
                  ? 'bg-white dark:bg-[#1e293b] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Expenses</span>
            </button>
            <button
              onClick={() => setMobileGroupTab('balances')}
              className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 min-h-[36px] cursor-pointer ${
                mobileGroupTab === 'balances'
                  ? 'bg-white dark:bg-[#1e293b] text-[#148c73] dark:text-[#34d399] shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#1cc29f]" />
              <span>Balances & Simplify</span>
            </button>
          </div>
        )}
      </div>

      {/* Mobile Balances Tab Content */}
      {currentView === 'group' && selectedGroup && mobileGroupTab === 'balances' ? (
        <div className="lg:hidden p-3 sm:p-4">
          <GroupBalancesWidget
            selectedGroup={selectedGroup}
            onToggleSimplifyDebts={onToggleSimplifyDebts}
          />
        </div>
      ) : (
        /* Expenses Content Feed with 5-State Matrix */
        <div className="p-3 sm:p-6 flex-1">
          {/* 1. Loading State */}
          {isLoading && (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="animate-pulse flex items-center gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50/70">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                    <div className="h-3 bg-gray-200 rounded w-1/4" />
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-20 flex-shrink-0" />
                </div>
              ))}
            </div>
          )}

          {/* 2. Error State */}
          {!isLoading && error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center justify-between">
              <span className="text-sm font-medium">{error}</span>
              <button
                onClick={onRetry}
                className="flex items-center gap-1 text-xs font-bold text-red-800 hover:underline uppercase tracking-wide cursor-pointer min-h-[36px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          )}

          {/* 3. Empty State */}
          {!isLoading && !error && expenses.length === 0 && (
            <div className="text-center py-12 sm:py-16 px-4 space-y-4 max-w-sm mx-auto">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 text-[#1cc29f] flex items-center justify-center shadow-inner">
                <Receipt className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-gray-800 text-lg">No expenses recorded yet</h3>
                <p className="text-sm text-gray-500">
                  Start sharing bills and SplitWaise will automatically track who owes what.
                </p>
              </div>
              <button
                onClick={onOpenAddExpense}
                className="inline-flex items-center gap-2 bg-[#ff652f] hover:bg-[#e05423] text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                Add the first expense
              </button>
            </div>
          )}

          {/* 4. Ideal State: Feed List */}
          {!isLoading && !error && expenses.length > 0 && (
            <div className="space-y-2.5">
              {expenses.map((expense) => {
                const isExpanded = expandedId === expense.id;
                const dateObj = new Date(expense.expense_date);
                const monthStr = dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase();
                const dayStr = dateObj.getDate();
                const comments = commentsMap[expense.id] || [];

                return (
                  <div
                    key={expense.id}
                    className={`border transition-all rounded-xl overflow-hidden ${
                      isExpanded
                        ? 'border-[#1cc29f] shadow-md bg-white dark:bg-[#111827]'
                        : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 bg-white dark:bg-[#111827]'
                    }`}
                  >
                    {/* Expense Main Row */}
                    <div
                      onClick={() => toggleExpand(expense.id)}
                      className="p-3 sm:p-4 flex items-center gap-2.5 sm:gap-4 cursor-pointer select-none active:bg-gray-50/80 dark:active:bg-white/5 min-h-[64px]"
                    >
                      {/* Date Block */}
                      <div className="text-center w-8 sm:w-10 flex-shrink-0">
                        <div className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-wider">
                          {monthStr}
                        </div>
                        <div className="text-base sm:text-lg font-black text-gray-700 dark:text-gray-200 leading-tight">
                          {dayStr}
                        </div>
                      </div>

                      {/* Category Icon */}
                      <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-white/5 flex items-center justify-center flex-shrink-0 border border-gray-200/60 dark:border-white/10 shadow-xs">
                        {getCategoryIcon(expense.category_icon)}
                      </div>

                      {/* Description & Payer */}
                      <div className="flex-1 min-w-0 pr-1">
                        <div className="font-bold text-gray-900 dark:text-white text-sm sm:text-base truncate">
                          {expense.description}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {expense.is_payment ? (
                            <span className="text-[#10b981] dark:text-[#34d399] font-semibold">Payment / Settlement</span>
                          ) : (
                            <span>
                              {expense.creator_first_name} paid{' '}
                              <strong className="text-gray-700 dark:text-gray-300 font-bold tabular-nums">
                                ${expense.cost.toFixed(2)}
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Net Impact Indicator */}
                      <div className="text-right flex-shrink-0">
                        {expense.is_payment ? (
                          <div className="text-[11px] sm:text-xs font-bold text-[#10b981] dark:text-[#34d399] uppercase tracking-wide">
                            Settled
                          </div>
                        ) : expense.myNetBalance > 0 ? (
                          <div>
                            <div className="text-[9px] sm:text-[10px] uppercase font-bold text-[#10b981] dark:text-[#34d399] tracking-wider">
                              you lent
                            </div>
                            <div className="font-extrabold text-[#10b981] dark:text-[#34d399] text-xs sm:text-base tabular-nums">
                              +${expense.myNetBalance.toFixed(2)}
                            </div>
                          </div>
                        ) : expense.myNetBalance < 0 ? (
                          <div>
                            <div className="text-[9px] sm:text-[10px] uppercase font-bold text-[#ff652f] tracking-wider">
                              you borrowed
                            </div>
                            <div className="font-extrabold text-[#ff652f] text-xs sm:text-base tabular-nums">
                              -${Math.abs(expense.myNetBalance).toFixed(2)}
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-gray-400 font-semibold">
                            not involved
                          </div>
                        )}
                      </div>

                      {/* Expand/Collapse Chevron */}
                      <div className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 pl-0.5">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>

                    {/* Expanded Accordion Details */}
                    {isExpanded && (
                      <div className="bg-[#f8fafc] dark:bg-[#0c1322] border-t border-gray-100 dark:border-white/10 p-3 sm:p-4 space-y-3.5 text-sm animate-fadeIn">
                        {expense.details && (
                          <div className="bg-white dark:bg-[#111827] p-3 rounded-lg border border-gray-200 dark:border-white/10 text-xs text-gray-600 dark:text-gray-300 italic">
                            "{expense.details}"
                          </div>
                        )}

                        {/* Participant Shares Breakdown */}
                        <div className="space-y-1.5">
                          <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Shares & Distribution:
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {expense.users?.map((u) => (
                              <div
                                key={u.user_id}
                                className="flex items-center justify-between bg-white dark:bg-[#111827] px-3 py-2.5 rounded-lg border border-gray-200/80 dark:border-white/10 text-xs min-h-[40px]"
                              >
                                <div className="flex items-center gap-2">
                                  <div className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold flex items-center justify-center text-[10px]">
                                    {u.first_name[0]}
                                  </div>
                                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                                    {u.first_name} {u.last_name || ''}
                                  </span>
                                </div>
                                <div className="text-right tabular-nums text-gray-600 dark:text-gray-300">
                                  {u.paid_share > 0 && (
                                    <span className="text-gray-400 mr-2">paid ${u.paid_share.toFixed(2)}</span>
                                  )}
                                  <span className="font-bold text-gray-800 dark:text-white">owes ${u.owed_share.toFixed(2)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Comments Thread */}
                        <div className="space-y-2 pt-2 border-t border-gray-200/60 dark:border-white/10">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Comments ({comments.length})</span>
                          </div>

                          {comments.length > 0 && (
                            <div className="space-y-1.5">
                              {comments.map((c) => (
                                <div key={c.id} className="bg-white dark:bg-[#111827] p-2.5 rounded-lg border border-gray-200 dark:border-white/10 text-xs">
                                  <span className="font-bold text-gray-900 dark:text-white mr-2">{c.first_name}:</span>
                                  <span className="text-gray-700 dark:text-gray-300">{c.content}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Write a comment or note..."
                              value={commentText[expense.id] || ''}
                              onChange={(e) =>
                                setCommentText((prev) => ({ ...prev, [expense.id]: e.target.value }))
                              }
                              onKeyDown={(e) => e.key === 'Enter' && handleAddComment(expense.id)}
                              className="flex-1 bg-white dark:bg-[#111827] border border-gray-300 dark:border-white/15 text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1cc29f]/40 min-h-[38px] text-gray-900 dark:text-white placeholder-gray-400"
                            />
                            <button
                              onClick={() => handleAddComment(expense.id)}
                              className="bg-[#1cc29f] hover:bg-[#148c73] active:bg-[#0f6b57] text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-colors cursor-pointer min-h-[38px]"
                            >
                              Post
                            </button>
                          </div>
                        </div>

                        {/* Footer Actions with Non-blocking inline confirmation */}
                        <div className="flex items-center justify-between pt-2 border-t border-gray-200/60 dark:border-white/10">
                          <span className="text-[11px] text-gray-400">ID #{expense.id}</span>
                          {confirmDeleteId === expense.id ? (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-red-500 font-bold">Delete permanently?</span>
                              <button
                                onClick={() => handleDelete(expense.id)}
                                disabled={deletingId === expense.id}
                                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-bold transition-colors cursor-pointer"
                              >
                                {deletingId === expense.id ? 'Deleting...' : 'Yes, Delete'}
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 text-gray-500 hover:text-gray-700 text-xs font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(expense.id)}
                              className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-semibold transition-colors cursor-pointer min-h-[36px] px-2 py-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Expense</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </main>
  );
};
