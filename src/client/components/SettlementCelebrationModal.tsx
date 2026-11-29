import React, { useEffect, useState } from 'react';
import { triggerConfetti } from '../utils/confetti';
import { playSettledChime, playStampSlam, playNudgePop } from '../utils/soundEffects';
import { CheckCircle2, Sparkles, X, HeartHandshake } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface SettlementCelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  partnerName: string;
  settledAmount: number;
  activeCurrency?: string;
}

export const SettlementCelebrationModal: React.FC<SettlementCelebrationModalProps> = ({
  isOpen,
  onClose,
  partnerName,
  settledAmount,
  activeCurrency = 'INR',
}) => {
  const [highFived, setHighFived] = useState(false);
  const [highFiveCount, setHighFiveCount] = useState(1);
  const [scaleBalanced, setScaleBalanced] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Trigger initial celebration
      triggerConfetti(0.5, 0.4);
      playSettledChime();
      const timer = setTimeout(() => {
        playStampSlam();
        setScaleBalanced(true);
      }, 350);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      setHighFived(false);
      setScaleBalanced(false);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSendHighFive = () => {
    setHighFived(true);
    setHighFiveCount((prev) => prev + 1);
    triggerConfetti(0.5, 0.5);
    playNudgePop();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden modal-animate"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Ambient Confetti Sparkle Background */}
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-emerald-400/20 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-orange-400/20 dark:bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close celebration"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Celebration Title */}
        <div className="text-center space-y-1 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[#148c73] dark:text-[#34d399] font-black text-xs uppercase tracking-wider border border-emerald-200 dark:border-emerald-800/60 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Visualizing Closure & Relief</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            YOU & {partnerName.toUpperCase()} ARE SETTLED!
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Payment of <strong className="text-gray-800 dark:text-gray-100">{formatCurrency(settledAmount, activeCurrency)}</strong> successfully reconciled.
          </p>
        </div>

        {/* SECTION A: Illustrated High-Five & Slamming Rubber Stamp */}
        <div className="relative my-6 py-6 bg-gradient-to-b from-gray-50/80 to-white dark:from-white/[0.02] dark:to-transparent rounded-2xl border border-gray-100 dark:border-white/5 flex flex-col items-center justify-center min-h-[170px]">
          {/* Animated High-Five Hands */}
          <div className="flex items-center justify-center gap-2 mb-2 select-none">
            {/* Left Hand */}
            <div className="animate-high-five-left text-4xl sm:text-5xl">
              🫲
            </div>
            {/* Sparkle burst center */}
            <div className="text-2xl animate-ping">
              ✨
            </div>
            {/* Right Hand */}
            <div className="animate-high-five-right text-4xl sm:text-5xl">
              🫱
            </div>
          </div>

          {/* Rubber Stamp: "PAID! SETTLED 0.00" */}
          <div className="absolute animate-stamp-slam pointer-events-none">
            <div className="border-4 border-emerald-600 dark:border-emerald-400 rounded-xl px-4 py-2 bg-emerald-500/10 backdrop-blur-xs text-center shadow-lg transform -rotate-12">
              <div className="text-xl sm:text-2xl font-black tracking-widest text-emerald-700 dark:text-emerald-300 font-mono uppercase">
                PAID!
              </div>
              <div className="text-[11px] sm:text-xs font-black tracking-wider text-emerald-800 dark:text-emerald-200 uppercase">
                SETTLED {formatCurrency(0, activeCurrency)}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION B: Balancing Scales (Equilibrium Reached) */}
        <div className="bg-gray-50 dark:bg-white/[0.03] border border-gray-200/70 dark:border-white/10 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            <span>Balancing Scales</span>
            <span className="text-[#148c73] dark:text-[#34d399] font-extrabold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Equilibrium
            </span>
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 px-2">
            <div>
              <span className="text-gray-400 text-[11px] block">Your Position</span>
              <strong className="text-gray-900 dark:text-white">{formatCurrency(0, activeCurrency)}</strong>
            </div>

            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-xs text-gray-600 dark:text-gray-300">
              VS
            </div>

            <div className="text-right">
              <span className="text-gray-400 text-[11px] block">{partnerName}</span>
              <strong className="text-gray-900 dark:text-white">{formatCurrency(0, activeCurrency)}</strong>
            </div>
          </div>

          {/* Visual Balance Bar */}
          <div className="relative h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r from-emerald-400 to-[#1cc29f] transition-all duration-700 ease-out ${
                scaleBalanced ? 'w-full' : 'w-1/2'
              }`}
            />
          </div>

          <div className="text-center pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/50 shadow-2xs">
              ✨ Balance Reached! ✨
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleSendHighFive}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-3 px-4 rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
          >
            <span className="text-lg">👏</span>
            <span>
              {highFived ? `High-Five Sent! (${highFiveCount})` : 'Send a high-five 👏'}
            </span>
          </button>

          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-white font-bold py-3 px-4 rounded-xl transition-all cursor-pointer min-h-[44px]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
