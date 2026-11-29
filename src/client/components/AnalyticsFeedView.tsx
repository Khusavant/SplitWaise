import React from 'react';
import { Expense, Group, Friend, Summary } from '../types';
import { Spatial3DCard } from './Spatial3DCard';
import { HologramDebtGraph3D } from './HologramDebtGraph3D';
import { formatCurrency } from '../utils/currency';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart,
  Download,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  Users,
  ShieldCheck,
  Coffee,
  Home,
  Plane,
  ShoppingCart,
  Film,
  Zap,
  Tag,
  CheckCircle2,
} from 'lucide-react';

interface AnalyticsFeedViewProps {
  expenses: Expense[];
  groups: Group[];
  friends: Friend[];
  summary: Summary | null;
  isLoading: boolean;
  activeCurrency?: string;
  onOpenSettleUp: (targetUserId?: number, targetAmount?: number) => void;
  onExportCSV: () => void;
}

export const AnalyticsFeedView: React.FC<AnalyticsFeedViewProps> = ({
  expenses,
  groups,
  friends,
  summary,
  isLoading,
  activeCurrency = 'INR',
  onOpenSettleUp,
  onExportCSV,
}) => {
  // Aggregate Category Data
  const categoryStats: { [name: string]: { amount: number; count: number; icon: string; color: string } } = {
    'Food & Dining': { amount: 0, count: 0, icon: 'coffee', color: 'from-amber-500 to-orange-500' },
    'Rent & Utilities': { amount: 0, count: 0, icon: 'home', color: 'from-indigo-500 to-blue-500' },
    'Travel & Flights': { amount: 0, count: 0, icon: 'plane', color: 'from-sky-500 to-teal-500' },
    'Groceries & Supplies': { amount: 0, count: 0, icon: 'shopping-cart', color: 'from-emerald-500 to-green-500' },
    'Entertainment': { amount: 0, count: 0, icon: 'film', color: 'from-purple-500 to-pink-500' },
    'General & Other': { amount: 0, count: 0, icon: 'tag', color: 'from-gray-500 to-slate-600' },
  };

  let totalExpenseVolume = 0;
  let totalSettlementVolume = 0;

  expenses.forEach((e) => {
    if (e.is_payment) {
      totalSettlementVolume += e.cost;
      return;
    }

    totalExpenseVolume += e.cost;
    const desc = e.description.toLowerCase();
    const cat = (e.category_name || '').toLowerCase();

    if (cat.includes('food') || cat.includes('restaurant') || desc.includes('dinner') || desc.includes('lunch') || desc.includes('coffee') || desc.includes('ramen')) {
      categoryStats['Food & Dining'].amount += e.cost;
      categoryStats['Food & Dining'].count += 1;
    } else if (cat.includes('utilities') || cat.includes('rent') || desc.includes('internet') || desc.includes('wifi') || desc.includes('electricity') || desc.includes('rent')) {
      categoryStats['Rent & Utilities'].amount += e.cost;
      categoryStats['Rent & Utilities'].count += 1;
    } else if (cat.includes('travel') || cat.includes('flight') || desc.includes('flight') || desc.includes('hotel') || desc.includes('uber') || desc.includes('taxi')) {
      categoryStats['Travel & Flights'].amount += e.cost;
      categoryStats['Travel & Flights'].count += 1;
    } else if (cat.includes('groceries') || desc.includes('grocery') || desc.includes('supermarket') || desc.includes('snacks')) {
      categoryStats['Groceries & Supplies'].amount += e.cost;
      categoryStats['Groceries & Supplies'].count += 1;
    } else if (cat.includes('entertainment') || desc.includes('movie') || desc.includes('concert') || desc.includes('ticket')) {
      categoryStats['Entertainment'].amount += e.cost;
      categoryStats['Entertainment'].count += 1;
    } else {
      categoryStats['General & Other'].amount += e.cost;
      categoryStats['General & Other'].count += 1;
    }
  });

  const categories = Object.entries(categoryStats)
    .filter(([_, data]) => data.amount > 0)
    .sort((a, b) => b[1].amount - a[1].amount);

  // Total simplified debt reduction savings
  let totalRawDebts = 0;
  let totalSimplifiedDebts = 0;
  groups.forEach((g) => {
    if (g.members) {
      // Rough pairwise count
      const nonZero = g.members.filter((m) => (m.netBalance ?? 0) !== 0).length;
      if (nonZero > 1) {
        totalRawDebts += nonZero * (nonZero - 1) / 2;
      }
    }
    if (g.simplified_debts) {
      totalSimplifiedDebts += g.simplified_debts.length;
    }
  });
  const transactionsEliminated = Math.max(0, Math.round(totalRawDebts - totalSimplifiedDebts));

  const getCategoryIcon = (icon: string) => {
    switch (icon) {
      case 'coffee':
        return <Coffee className="w-4 h-4 text-amber-500" />;
      case 'home':
        return <Home className="w-4 h-4 text-indigo-500" />;
      case 'plane':
        return <Plane className="w-4 h-4 text-sky-500" />;
      case 'shopping-cart':
        return <ShoppingCart className="w-4 h-4 text-emerald-500" />;
      case 'film':
        return <Film className="w-4 h-4 text-purple-500" />;
      default:
        return <Tag className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <main className="flex-1 bg-[#f8fafc] dark:bg-[#0b0f17] border-r border-[#e2e8f0] dark:border-white/10 flex flex-col min-h-[calc(100vh-3.5rem)] text-gray-900 dark:text-gray-100 transition-colors">
      {/* Header with Title and CSV Export CTA */}
      <div className="bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border-b border-[#e2e8f0] dark:border-white/10 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-14 z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1cc29f]/10 text-[#148c73] dark:text-[#1cc29f] flex items-center justify-center font-bold">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-gray-900 dark:text-white">
              Financial Analytics
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Cash flow velocity, category allocation, and debt simplification efficiency
            </p>
          </div>
        </div>

        <button
          onClick={onExportCSV}
          className="flex items-center gap-2 bg-white dark:bg-[#1e293b] hover:bg-gray-50 dark:hover:bg-[#283548] text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-white/10 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-all active:scale-95 cursor-pointer min-h-[40px]"
          title="Download ledger transactions as CSV spreadsheet"
        >
          <Download className="w-4 h-4 text-[#1cc29f]" />
          <span className="hidden sm:inline">Export Ledger CSV</span>
          <span className="sm:hidden">Export</span>
        </button>
      </div>

      <div className="p-4 sm:p-6 space-y-6 flex-1 overflow-y-auto">
        {/* Loading Skeleton */}
        {isLoading && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-28 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
              ))}
            </div>
            <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
          </div>
        )}

        {!isLoading && (
          <>
            {/* Top 3 High-Impact Spatial 3D Fintech Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Total Group Volume */}
              <Spatial3DCard maxTilt={10} glare={true}>
                <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-antigravity relative overflow-hidden h-full">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                    <span>Gross Spend Volume</span>
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-[#148c73] dark:text-[#1cc29f] flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tabular-nums text-gray-900 dark:text-white">
                    {formatCurrency(totalExpenseVolume, activeCurrency)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1.5">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {expenses.filter((e) => !e.is_payment).length} expenses
                    </span>{' '}
                    recorded across all groups
                  </div>
                </div>
              </Spatial3DCard>

              {/* Net Position */}
              <Spatial3DCard maxTilt={10} glare={true}>
                <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-antigravity relative overflow-hidden h-full">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                    <span>Your Net Position</span>
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        (summary?.total_balance ?? 0) >= 0
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-[#148c73] dark:text-[#1cc29f]'
                          : 'bg-orange-50 dark:bg-orange-950/40 text-[#ff652f]'
                      }`}
                    >
                      {(summary?.total_balance ?? 0) >= 0 ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : (
                        <ArrowDownLeft className="w-4 h-4" />
                      )}
                    </div>
                  </div>
                  <div
                    className={`text-2xl sm:text-3xl font-black tabular-nums ${
                      (summary?.total_balance ?? 0) >= 0
                        ? 'text-[#148c73] dark:text-[#34d399]'
                        : 'text-[#ff652f]'
                    }`}
                  >
                    {formatCurrency(summary?.total_balance ?? 0, activeCurrency)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      +{formatCurrency(summary?.you_are_owed ?? 0, activeCurrency)} owed
                    </span>
                    <span>•</span>
                    <span className="text-[#ff652f] font-semibold">
                      -{formatCurrency(summary?.you_owe ?? 0, activeCurrency)} owe
                    </span>
                  </div>
                </div>
              </Spatial3DCard>

              {/* Debt Simplification Efficiency */}
              <Spatial3DCard maxTilt={10} glare={true}>
                <div className="bg-gradient-to-br from-[#e8f9f5] to-emerald-50 dark:from-[#0d2822] dark:to-[#11241f] border border-[#1cc29f]/30 rounded-2xl p-4 sm:p-5 shadow-antigravity relative overflow-hidden h-full">
                  <div className="flex items-center justify-between text-xs font-bold text-[#148c73] dark:text-[#34d399] uppercase tracking-wider mb-2">
                    <span>Simplification Savings</span>
                    <div className="w-7 h-7 rounded-lg bg-white/80 dark:bg-black/40 text-[#1cc29f] flex items-center justify-center shadow-xs">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tabular-nums text-gray-900 dark:text-white">
                    {transactionsEliminated > 0 ? `${transactionsEliminated} transfers` : '100%'}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                    {transactionsEliminated > 0 ? (
                      <span>eliminated via greedy priority queue min-cash flow</span>
                    ) : (
                      <span>optimal network graph with zero circular debt loops</span>
                    )}
                  </div>
                </div>
              </Spatial3DCard>
            </div>

            {/* Interactive 3D Spatial Hologram Debt Topology */}
            <HologramDebtGraph3D groups={groups} group={groups[0] || null} activeCurrency={activeCurrency} />

            {/* Category Allocation Distribution */}
            <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-[#1cc29f]" />
                    <span>Spending Breakdown by Category</span>
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Proportional share of collective household & travel expenses
                  </p>
                </div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  {categories.length} Active Categories
                </span>
              </div>

              {/* Multi-segment Colored Bar */}
              {totalExpenseVolume > 0 && (
                <div className="w-full h-3 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden flex shadow-inner">
                  {categories.map(([name, data]) => {
                    const pct = (data.amount / totalExpenseVolume) * 100;
                    return (
                      <div
                        key={name}
                        style={{ width: `${pct}%` }}
                        className={`h-full bg-gradient-to-r ${data.color} transition-all duration-500`}
                        title={`${name}: ${formatCurrency(data.amount, activeCurrency)} (${pct.toFixed(1)}%)`}
                      />
                    );
                  })}
                </div>
              )}

              {/* Category Grid Items */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                {categories.map(([name, data]) => {
                  const pct = totalExpenseVolume > 0 ? (data.amount / totalExpenseVolume) * 100 : 0;
                  return (
                    <div
                      key={name}
                      className="p-3.5 rounded-xl border border-gray-100 dark:border-white/5 bg-gray-50/70 dark:bg-white/[0.02] flex items-center justify-between hover:border-gray-200 dark:hover:border-white/15 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-white/10 flex items-center justify-center flex-shrink-0 shadow-xs">
                          {getCategoryIcon(data.icon)}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate max-w-[140px]">
                            {name}
                          </div>
                          <div className="text-[11px] text-gray-400">
                            {data.count} {data.count === 1 ? 'bill' : 'bills'} ({pct.toFixed(1)}%)
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-black tabular-nums text-gray-900 dark:text-white">
                          {formatCurrency(data.amount, activeCurrency)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Shared Relationships & Settlement Readiness */}
            <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-indigo-500" />
                    <span>Active Shared Balances</span>
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Peer-to-peer balance status with quick settlement actions
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {friends.map((friend) => (
                  <div
                    key={friend.id}
                    className="p-4 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#111827] hover:shadow-md transition-shadow flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {friend.avatar_url ? (
                          <img
                            src={friend.avatar_url}
                            alt={friend.first_name}
                            className="w-9 h-9 rounded-full object-cover border border-gray-200 dark:border-white/20"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#148c73] dark:text-[#34d399] font-bold text-sm flex items-center justify-center">
                            {(friend.first_name || 'F')[0]}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-bold text-gray-900 dark:text-white">
                            {friend.first_name} {friend.last_name || ''}
                          </div>
                          <div className="text-[11px] text-gray-400">{friend.email || 'Friend'}</div>
                        </div>
                      </div>

                      <div className="text-right">
                        {friend.netBalance === 0 ? (
                          <span className="text-xs font-semibold text-gray-400">Settled up</span>
                        ) : friend.netBalance > 0 ? (
                          <span className="text-xs font-bold text-[#10b981] dark:text-[#34d399] tabular-nums">
                            +{formatCurrency(friend.netBalance, activeCurrency)}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-[#ff652f] tabular-nums">
                            -{formatCurrency(Math.abs(friend.netBalance), activeCurrency)}
                          </span>
                        )}
                      </div>
                    </div>

                    {friend.netBalance !== 0 && (
                      <button
                        onClick={() => onOpenSettleUp(friend.id, Math.abs(friend.netBalance))}
                        className="w-full bg-[#1cc29f]/10 dark:bg-[#1cc29f]/20 hover:bg-[#1cc29f] hover:text-white text-[#148c73] dark:text-[#34d399] py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 min-h-[38px]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Settle with {friend.first_name} ({formatCurrency(Math.abs(friend.netBalance), activeCurrency)})</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
};
