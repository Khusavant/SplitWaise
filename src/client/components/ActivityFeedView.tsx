import React from 'react';
import { ActivityNotification } from '../types';
import { Receipt, CheckCircle, Bell, ArrowRight } from 'lucide-react';

interface ActivityFeedViewProps {
  notifications: ActivityNotification[];
  isLoading: boolean;
  onSelectGroup?: (groupId: number) => void;
}

export const ActivityFeedView: React.FC<ActivityFeedViewProps> = ({
  notifications,
  isLoading,
  onSelectGroup,
}) => {
  return (
    <main className="flex-1 bg-white border-r border-[#e2e8f0] flex flex-col min-h-[calc(100vh-3.5rem)]">
      <div className="bg-[#f8fafc] border-b border-[#e2e8f0] px-6 py-4 flex items-center justify-between sticky top-14 z-20">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-orange-500" />
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Recent Activity</h1>
        </div>
      </div>

      <div className="p-6 flex-1">
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="animate-pulse h-16 bg-gray-100 rounded-xl" />
            ))}
          </div>
        )}

        {!isLoading && notifications.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            No recent activity recorded yet.
          </div>
        )}

        {!isLoading && notifications.length > 0 && (
          <div className="space-y-3">
            {notifications.map((n) => {
              let meta: any = {};
              try {
                if (n.metadata_json) meta = JSON.parse(n.metadata_json);
              } catch (e) {}

              const isPayment = n.action_type === 'SETTLE_UP';

              return (
                <div
                  key={n.id}
                  className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors bg-white shadow-xs"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isPayment ? 'bg-emerald-100 text-[#148c73]' : 'bg-orange-100 text-[#ff652f]'
                    }`}
                  >
                    {isPayment ? <CheckCircle className="w-5 h-5" /> : <Receipt className="w-5 h-5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-800">
                      <span className="font-bold text-gray-900">{n.first_name} {n.last_name || ''}</span>{' '}
                      {isPayment ? (
                        <span>recorded a settlement with <strong>{meta.receiver_name || 'user'}</strong> (${meta.amount?.toFixed(2)})</span>
                      ) : (
                        <span>added "<strong>{meta.description || 'an expense'}</strong>" (${meta.cost?.toFixed(2)})</span>
                      )}
                      {n.group_name && (
                        <span className="text-gray-500 font-medium"> in <em>{n.group_name}</em></span>
                      )}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {new Date(n.created_at).toLocaleString()}
                    </div>
                  </div>

                  {n.group_id && onSelectGroup && (
                    <button
                      onClick={() => onSelectGroup(n.group_id!)}
                      className="text-xs text-[#1cc29f] hover:text-[#148c73] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};
