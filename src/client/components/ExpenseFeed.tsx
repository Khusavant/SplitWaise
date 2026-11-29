import React, { useState } from 'react';
import { Expense, Group, Friend, User, Summary } from '../types';
import { NavView } from './LeftSidebar';
import { GroupBalancesWidget } from './RightSidebar';
import { EmotionalBalanceCard } from './EmotionalBalanceCard';
import { DebtSimplificationTopologyCard } from './DebtSimplificationTopologyCard';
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
import { formatCurrency } from '../utils/currency';

interface ExpenseFeedProps {
  currentView: NavView;
  selectedGroup: Group | null;
  selectedFriend: Friend | null;
  expenses: Expense[];
  isLoading: boolean;
  error: string | null;
  currentUser?: User | null;
  summary?: Summary | null;
  onRetry: () => void;
  onOpenAddExpense: () => void;
  onOpenSettleUp: (targetUserId?: number, targetAmount?: number) => void;
  onOpenGroupSettings?: () => void;
  onExpenseDeleted: () => void;
  onToggleSimplifyDebts?: () => void;
  onOpenNudge?: (targetName: string, amount: number) => void;
  onOpenBills?: () => void;
}

export const ExpenseFeed: React.FC<ExpenseFeedProps> = ({
  currentView,
  selectedGroup,
  selectedFriend,
  expenses,
  isLoading,
  error,
  currentUser,
  summary,
  onRetry,
  onOpenAddExpense,
  onOpenSettleUp,
  onOpenGroupSettings,
  onExpenseDeleted,
  onToggleSimplifyDebts,
  onOpenNudge,
  onOpenBills,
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
        return (
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40 flex items-center justify-center flex-shrink-0 shadow-xs">
            <ShoppingCart className="w-4 h-4" />
          </div>
        );
      case 'coffee':
      case 'utensils':
        return (
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 flex items-center justify-center flex-shrink-0 shadow-xs">
            <Coffee className="w-4 h-4" />
          </div>
        );
      case 'zap':
        return (
          <div className="w-10 h-10 rounded-xl bg-yellow-50 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800/40 flex items-center justify-center flex-shrink-0 shadow-xs">
            <Zap className="w-4 h-4" />
          </div>
        );
      case 'plane':
        return (
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800/40 flex items-center justify-center flex-shrink-0 shadow-xs">
            <Plane className="w-4 h-4" />
          </div>
        );
      case 'film':
        return (
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/40 flex items-center justify-center flex-shrink-0 shadow-xs">
            <Film className="w-4 h-4" />
          </div>
        );
      case 'home':
        return (
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/40 flex items-center justify-center flex-shrink-0 shadow-xs">
            <Home className="w-4 h-4" />
          </div>
        );
      case 'check-circle':
        return (
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-[#148c73] dark:text-[#34d399] border border-teal-200 dark:border-teal-800/40 flex items-center justify-center flex-shrink-0 shadow-xs">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/10 flex items-center justify-center flex-shrink-0 shadow-xs">
            <Receipt className="w-4 h-4" />
          </div>
        );
    }
  };

  const getTitle = () => {
    if (currentView === 'group' && selectedGroup) return selectedGroup.name;
    if (currentView === 'friend' && selectedFriend) return `${selectedFriend.first_name} ${selectedFriend.last_name || ''}`;
    if (currentView === 'activity') return 'Recent Activity';
    if (currentView === 'all') return 'Bills & Expenses';
    return 'Dashboard';
  };

  return (
    <main className="flex-1 bg-white dark:bg-[#0b0f17] border-r border-[#e2e8f0] dark:border-white/10 flex flex-col min-h-[calc(100vh-3.5rem)] pb-28 md:pb-6 text-gray-900 dark:text-gray-100 transition-colors">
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
        <div className="p-3 sm:p-6 flex-1 space-y-4">
          {/* Emotional Balance Card (Dashboard View - Visual & Emotional Design) */}
          {currentView === 'dashboard' && (
            <div className="mb-2">
              <EmotionalBalanceCard
                currentUser={currentUser || null}
                summary={summary || null}
                onOpenAddExpense={onOpenAddExpense}
                onOpenSettleUp={() => onOpenSettleUp()}
                onOpenBills={onOpenBills}
                expensesCount={expenses.length}
              />
            </div>
          )}

          {/* Debt Simplification Topology Card (Group View - Visual & Emotional Design) */}
          {currentView === 'group' && selectedGroup && (
            <div className="mb-2">
              <DebtSimplificationTopologyCard
                selectedGroup={selectedGroup}
                currentUser={currentUser || null}
                onToggleSimplifyDebts={onToggleSimplifyDebts}
                onOpenNudge={onOpenNudge}
              />
            </div>
          )}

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
            <div className="space-y-3">
              {expenses.map((expense) => {
                const isExpanded = expandedId === expense.id;
                let monthStr = 'RECENT';
                let dayStr = String(new Date().getDate());

                try {
                  const rawDate = expense.expense_date || (expense as any).date || (expense as any).created_at;
                  let dateObj: Date;
                  if (!rawDate) {
                    dateObj = new Date();
                  } else if (typeof rawDate === 'string' && /^\d+$/.test(rawDate.trim())) {
                    dateObj = new Date(Number(rawDate.trim()));
                  } else if (typeof rawDate === 'string') {
                    const normalized = rawDate.trim().replace(' ', 'T');
                    dateObj = new Date(normalized);
                  } else {
                    dateObj = new Date(rawDate);
                  }
                  if (isNaN(dateObj.getTime())) {
                    dateObj = new Date();
                  }
                  const m = dateObj.toLocaleString('en-US', { month: 'short' });
                  if (m && !m.toUpperCase().includes('INVALID') && m.trim().length > 0) {
                    monthStr = m.toUpperCase();
                  } else {
                    monthStr = 'RECENT';
                  }
                  const d = dateObj.getDate();
                  dayStr = !isNaN(d) && d > 0 ? String(d) : String(new Date().getDate());
                } catch {
                  monthStr = 'RECENT';
                  dayStr = String(new Date().getDate());
                }

                // Ultimate safety sanitize against any NaN or INVALID leaks
                if (monthStr.toUpperCase().includes('INVALID') || monthStr.toUpperCase().includes('NAN')) {
                  monthStr = 'RECENT';
                }
                if (dayStr.includes('NaN') || isNaN(Number(dayStr))) {
                  dayStr = String(new Date().getDate());
                }

                const comments = commentsMap[expense.id] || [];

                return (
                  <div
                    key={expense.id}
                    className={`group relative bg-white/95 dark:bg-[#111827]/90 backdrop-blur-md rounded-2xl border transition-all duration-200 overflow-hidden ${
                      isExpanded
                        ? 'border-[#1cc29f] ring-2 ring-[#1cc29f]/20 shadow-antigravity'
                        : 'border-gray-200/80 dark:border-white/10 hover:border-[#1cc29f]/40 dark:hover:border-[#1cc29f]/30 hover:shadow-antigravity hover:-translate-y-0.5'
                    }`}
                  >
                    {/* Expense Main Row */}
                    <div
                      onClick={() => toggleExpand(expense.id)}
                      className="p-3.5 sm:p-4 flex items-center gap-3 sm:gap-4 cursor-pointer select-none active:bg-gray-50/80 dark:active:bg-white/5 min-h-[68px]"
                    >
                      {/* Calendar Date Tile */}
                      <div className="w-11 h-12 rounded-xl bg-gray-50 dark:bg-white/[0.04] border border-gray-200/80 dark:border-white/10 flex flex-col items-center justify-center flex-shrink-0 shadow-2xs group-hover:border-[#1cc29f]/40 transition-colors">
                        <span className="text-[9px] uppercase font-black text-[#148c73] dark:text-[#34d399] tracking-wider leading-none">
                          {monthStr}
                        </span>
                        <span className="text-base sm:text-lg font-black text-gray-800 dark:text-gray-100 tabular-nums leading-tight mt-0.5">
                          {dayStr}
                        </span>
                      </div>

                      {/* Category Icon */}
                      <div className="flex-shrink-0">
                        {getCategoryIcon(expense.category_icon)}
                      </div>

                      {/* Description & Payer */}
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="font-bold text-gray-900 dark:text-white text-sm sm:text-base tracking-tight truncate group-hover:text-[#148c73] dark:group-hover:text-[#34d399] transition-colors">
                          {expense.description}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate flex items-center gap-1.5 mt-0.5">
                          {expense.is_payment ? (
                            <span className="inline-flex items-center gap-1 text-[#10b981] dark:text-[#34d399] font-bold text-[11px]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Payment / Settlement
                            </span>
                          ) : (
                            <span>
                              <strong className="font-semibold text-gray-700 dark:text-gray-300">
                                {expense.creator_first_name}
                              </strong>{' '}
                              paid{' '}
                              <strong className="text-gray-900 dark:text-gray-100 font-extrabold tabular-nums">
                                {formatCurrency(expense.cost, expense.currency_code)}
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Net Impact Indicator Badge */}
                      <div className="text-right flex-shrink-0">
                        {expense.is_payment ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 dark:bg-teal-950/40 text-[#148c73] dark:text-[#34d399] border border-teal-200/80 dark:border-teal-800/40 shadow-2xs">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Settled
                          </span>
                        ) : expense.myNetBalance > 0 ? (
                          <div className="flex flex-col items-end">
                            <span className="text-[9px] sm:text-[10px] uppercase font-black text-emerald-600 dark:text-emerald-400 tracking-wider">
                              you lent
                            </span>
                            <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/50 tabular-nums shadow-2xs">
                              +{formatCurrency(expense.myNetBalance, expense.currency_code)}
                            </span>
                          </div>
                        ) : expense.myNetBalance < 0 ? (
                          <div className="flex flex-col items-end">
                            <span className="text-[9px] sm:text-[10px] uppercase font-black text-[#ff5722] dark:text-[#ff7a50] tracking-wider">
                              you borrowed
                            </span>
                            <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-black bg-orange-50 dark:bg-orange-950/50 text-[#ff5722] dark:text-[#ff7a50] border border-orange-200/80 dark:border-orange-800/50 tabular-nums shadow-2xs">
                              -{formatCurrency(Math.abs(expense.myNetBalance), expense.currency_code)}
                            </span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-end">
                            <span className="text-[9px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-wider">
                              not involved
                            </span>
                            <span className="text-xs font-medium text-gray-400 dark:text-gray-500 tabular-nums">
                              {formatCurrency(0, expense.currency_code)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Expand/Collapse Chevron */}
                      <div className={`p-1 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-[#1cc29f]' : ''}`}>
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Expanded Accordion Details */}
                    {isExpanded && (
                      <div className="bg-slate-50/70 dark:bg-white/[0.03] backdrop-blur-xs border-t border-gray-100 dark:border-white/10 p-3.5 sm:p-5 space-y-4 text-sm animate-fadeIn">
                        {expense.details && expense.details.trim().length > 0 && (
                          <div className="flex items-start gap-2.5 bg-white dark:bg-[#111827] p-3 rounded-xl border border-gray-200/70 dark:border-white/10 text-xs text-gray-600 dark:text-gray-300 shadow-2xs">
                            <FileText className="w-4 h-4 text-[#1cc29f] flex-shrink-0 mt-0.5" />
                            <span className="italic leading-relaxed">{expense.details.trim()}</span>
                          </div>
                        )}

                        {/* Participant Shares Breakdown */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            <span className="flex items-center gap-1.5">
                              <Receipt className="w-3.5 h-3.5 text-[#1cc29f]" />
                              <span>Split Breakdown</span>
                            </span>
                            <span className="text-[11px] font-semibold text-gray-400">
                              {expense.users?.length || 0} participants
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {expense.users?.map((u) => (
                              <div
                                key={u.user_id}
                                className="flex items-center justify-between bg-white dark:bg-[#111827] px-3 py-2.5 rounded-xl border border-gray-200/80 dark:border-white/10 text-xs shadow-2xs hover:border-[#1cc29f]/30 transition-colors"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white font-bold flex items-center justify-center text-[10px] shadow-2xs flex-shrink-0">
                                    {u.first_name[0]}
                                  </div>
                                  <span className="font-semibold text-gray-800 dark:text-gray-200 truncate">
                                    {u.first_name} {u.last_name || ''}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 tabular-nums flex-shrink-0">
                                  {u.paid_share > 0 && (
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
                                      paid {formatCurrency(u.paid_share, expense.currency_code)}
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-white/10">
                                    owes {formatCurrency(u.owed_share, expense.currency_code)}
                                  </span>
                                  {u.owed_share > 0 && u.user_id !== currentUser?.id && onOpenNudge && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenNudge(u.first_name, u.owed_share);
                                      }}
                                      className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-[10px] font-bold border border-indigo-200 dark:border-indigo-800/50 cursor-pointer active:scale-95 transition-all flex items-center gap-1"
                                      title={`Gently nudge ${u.first_name}`}
                                    >
                                      <span>👋 Nudge</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Comments Thread */}
                        <div className="space-y-2.5 pt-2 border-t border-gray-200/60 dark:border-white/10">
                          <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            <div className="flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-[#1cc29f]" />
                              <span>Comments & Notes ({comments.length})</span>
                            </div>
                          </div>

                          {comments.length > 0 && (
                            <div className="space-y-2">
                              {comments.map((c) => (
                                <div
                                  key={c.id}
                                  className="flex items-start gap-2.5 bg-white dark:bg-[#111827] p-3 rounded-xl border border-gray-200/80 dark:border-white/10 text-xs shadow-2xs"
                                >
                                  <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold flex items-center justify-center text-[10px] flex-shrink-0">
                                    {c.first_name?.[0] || 'U'}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <span className="font-bold text-gray-900 dark:text-white mr-1.5">
                                      {c.first_name}:
                                    </span>
                                    <span className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                      {c.content}
                                    </span>
                                  </div>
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
                              className="flex-1 bg-white dark:bg-[#111827] border border-gray-300 dark:border-white/15 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1cc29f]/40 min-h-[40px] text-gray-900 dark:text-white placeholder-gray-400 shadow-2xs"
                            />
                            <button
                              onClick={() => handleAddComment(expense.id)}
                              className="bg-[#1cc29f] hover:bg-[#148c73] active:bg-[#0f6b57] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer min-h-[40px]"
                            >
                              Post
                            </button>
                          </div>
                        </div>

                        {/* Footer Actions with Non-blocking inline confirmation */}
                        <div className="flex items-center justify-between pt-2 border-t border-gray-200/60 dark:border-white/10">
                          <span className="text-[11px] font-mono text-gray-400">Transaction ID #{expense.id}</span>
                          {confirmDeleteId === expense.id ? (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-red-500 font-bold">Delete permanently?</span>
                              <button
                                onClick={() => handleDelete(expense.id)}
                                disabled={deletingId === expense.id}
                                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
                              >
                                {deletingId === expense.id ? 'Deleting...' : 'Yes, Delete'}
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-3 py-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-xs font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(expense.id)}
                              className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-bold transition-colors cursor-pointer min-h-[36px] px-2.5 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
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
