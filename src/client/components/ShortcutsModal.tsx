import React, { useEffect } from 'react';
import { X, Command, Search, Plus, CheckCircle2, BarChart3, Bell, Receipt, LayoutDashboard } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const orig = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = orig;
    };
  }, [onClose]);

  const shortcuts = [
    { key: '/', desc: 'Focus global search', icon: <Search className="w-4 h-4 text-emerald-500" /> },
    { key: 'e', desc: 'Add new expense', icon: <Plus className="w-4 h-4 text-[#ff5722]" /> },
    { key: 's', desc: 'Settle up balance', icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" /> },
    { key: 'd', desc: 'Go to Dashboard', icon: <LayoutDashboard className="w-4 h-4 text-[#1cc29f]" /> },
    { key: 'a', desc: 'Go to Analytics & Insights', icon: <BarChart3 className="w-4 h-4 text-indigo-500" /> },
    { key: 'r', desc: 'Go to Recent Activity', icon: <Bell className="w-4 h-4 text-amber-500" /> },
    { key: 'b', desc: 'View All Bills', icon: <Receipt className="w-4 h-4 text-teal-500" /> },
    { key: '?', desc: 'Toggle this shortcuts menu', icon: <Command className="w-4 h-4 text-purple-500" /> },
    { key: 'Esc', desc: 'Close open dialogs', icon: <X className="w-4 h-4 text-gray-400" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white dark:bg-[#111827] text-gray-900 dark:text-gray-100 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden modal-animate border border-gray-200 dark:border-white/10">
        <div className="bg-[#1cc29f] text-white px-5 py-4 flex items-center justify-between">
          <div className="font-extrabold text-base flex items-center gap-2">
            <Command className="w-4 h-4" />
            <span>SplitWaise Keyboard Shortcuts</span>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-2.5 max-h-[70vh] overflow-y-auto">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            Navigate SplitWaise instantly with single keystrokes like a power user:
          </p>

          <div className="space-y-2">
            {shortcuts.map((sc, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5"
              >
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
                  {sc.icon}
                  <span>{sc.desc}</span>
                </div>
                <kbd className="px-2.5 py-1 text-xs font-mono font-bold bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-2xs text-gray-700 dark:text-gray-300">
                  {sc.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="px-5 py-3 bg-gray-50 dark:bg-white/5 border-t border-gray-200 dark:border-white/10 text-center text-xs text-gray-400">
          Press <kbd className="font-mono font-bold text-gray-600 dark:text-gray-300">Esc</kbd> anytime to dismiss
        </div>
      </div>
    </div>
  );
};
