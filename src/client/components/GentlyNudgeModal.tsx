import React, { useState } from 'react';
import { playNudgePop } from '../utils/soundEffects';
import { triggerConfetti } from '../utils/confetti';
import { Sparkles, X, MessageSquare, Copy, Check, Send } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface GentlyNudgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUserName: string;
  amountOwed: number;
  activeCurrency?: string;
  onNudgeSent?: (message: string) => void;
}

export type NudgeTone = 'gentle' | 'playful' | 'fast';

export const GentlyNudgeModal: React.FC<GentlyNudgeModalProps> = ({
  isOpen,
  onClose,
  targetUserName,
  amountOwed,
  activeCurrency = 'INR',
  onNudgeSent,
}) => {
  const [selectedTone, setSelectedTone] = useState<NudgeTone>('playful');
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const formattedAmount = formatCurrency(amountOwed, activeCurrency);

  const toneMessages: Record<NudgeTone, { title: string; emoji: string; text: string; tag: string }> = {
    gentle: {
      title: 'Gentle',
      emoji: '😊',
      text: `Hey ${targetUserName}! Whenever you get a chance, no rush at all on the ${formattedAmount} from our shared bill 😊`,
      tag: 'Whenever you can!',
    },
    playful: {
      title: 'Playful',
      emoji: '🍕',
      text: `Hey ${targetUserName}! Friendly heads-up for the ${formattedAmount} split. I also accept pizza slices or coffee 🍕☕`,
      tag: 'Accepting pizza or cash',
    },
    fast: {
      title: 'Fast',
      emoji: '⚡',
      text: `Quick ping ${targetUserName} for ${formattedAmount} on SplitWaise when you have a sec ⚡`,
      tag: 'Quick ping',
    },
  };

  const handleSendNudge = (tone: NudgeTone) => {
    setSelectedTone(tone);
    const msg = toneMessages[tone].text;

    // Try to copy to clipboard for quick SMS / WhatsApp sharing
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(msg).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }

    playNudgePop();
    triggerConfetti(0.5, 0.5);
    setSent(true);

    if (onNudgeSent) {
      onNudgeSent(msg);
    }

    setTimeout(() => {
      setSent(false);
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 rounded-3xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden modal-animate"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close nudge dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1 mb-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gentle, Low-Pressure Awareness</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
            Gently Nudge {targetUserName} 👋
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Remind without the awkwardness. Choose a friendly, human tone:
          </p>
        </div>

        {/* 3 Tone Option Cards */}
        <div className="space-y-3">
          {(['gentle', 'playful', 'fast'] as NudgeTone[]).map((toneKey) => {
            const tone = toneMessages[toneKey];
            const isSelected = selectedTone === toneKey;

            return (
              <button
                key={toneKey}
                onClick={() => handleSendNudge(toneKey)}
                className={`w-full p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col gap-2 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 shadow-md ring-2 ring-indigo-500/20'
                    : 'border-gray-200 dark:border-white/10 hover:border-indigo-300 dark:hover:border-indigo-800/60 bg-white dark:bg-[#111827] hover:shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{tone.emoji}</span>
                    <span className="font-extrabold text-sm text-gray-900 dark:text-white">
                      {tone.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300">
                    {tone.tag}
                  </span>
                </div>

                <p className="text-xs text-gray-600 dark:text-gray-300 italic leading-relaxed pl-7">
                  "{tone.text}"
                </p>

                <div className="flex items-center justify-end gap-1.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 pl-7 pt-1">
                  <Send className="w-3.5 h-3.5" />
                  <span>Tap to send nudge & copy text</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Confirmation feedback */}
        {sent && (
          <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-center text-xs font-bold text-emerald-800 dark:text-emerald-300 animate-bounce-wiggle">
            🎉 Friendly nudge sent & copied to clipboard!
          </div>
        )}

        {/* Footer info */}
        <div className="mt-5 pt-3 border-t border-gray-100 dark:border-white/5 flex items-center justify-between text-[11px] text-gray-400">
          <span>Zero pressure • Keeps friendship intact</span>
          <button
            onClick={onClose}
            className="hover:underline font-semibold cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
