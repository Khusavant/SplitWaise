import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string | number;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
  avatarUrl?: string;
  badge?: string;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: string | number | undefined;
  onChange: (value: any) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option...',
  className = '',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 hover:border-[#1cc29f]/60 dark:hover:border-[#1cc29f]/60 rounded-xl px-3.5 py-2.5 text-sm flex items-center justify-between gap-2 shadow-xs transition-all cursor-pointer min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#1cc29f]/50 ${
          isOpen ? 'ring-2 ring-[#1cc29f] border-transparent' : ''
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2.5 truncate flex-1 text-left">
          {selectedOption ? (
            <>
              {selectedOption.avatarUrl && (
                <img
                  src={selectedOption.avatarUrl}
                  alt={selectedOption.label}
                  className="w-5 h-5 rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-white/20"
                />
              )}
              {selectedOption.icon && (
                <span className="flex-shrink-0 text-base">{selectedOption.icon}</span>
              )}
              <span className="font-bold text-gray-900 dark:text-gray-100 truncate">
                {selectedOption.label}
              </span>
              {selectedOption.sublabel && (
                <span className="text-xs text-gray-400 dark:text-gray-500 truncate">
                  ({selectedOption.sublabel})
                </span>
              )}
            </>
          ) : (
            <span className="text-gray-400 dark:text-gray-500 font-medium">{placeholder}</span>
          )}
        </div>

        <ChevronDown
          className={`w-4 h-4 text-gray-400 dark:text-gray-400 transition-transform duration-200 flex-shrink-0 ${
            isOpen ? 'rotate-180 text-[#1cc29f]' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu ("The List Down") */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl p-1.5 space-y-0.5 max-h-60 overflow-y-auto animate-fadeIn modal-animate"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <div
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[#1cc29f]/15 dark:bg-[#1cc29f]/25 text-[#148c73] dark:text-[#34d399] font-bold'
                    : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate flex-1">
                  {opt.avatarUrl && (
                    <img
                      src={opt.avatarUrl}
                      alt={opt.label}
                      className="w-5 h-5 rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-white/20"
                    />
                  )}
                  {opt.icon && <span className="flex-shrink-0">{opt.icon}</span>}
                  <span className="truncate">{opt.label}</span>
                  {opt.sublabel && (
                    <span className="text-[11px] text-gray-400 font-normal truncate">
                      {opt.sublabel}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {opt.badge && (
                    <span className="text-[10px] bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded-full text-gray-600 dark:text-gray-300 font-mono">
                      {opt.badge}
                    </span>
                  )}
                  {isSelected && <Check className="w-4 h-4 text-[#1cc29f]" />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
