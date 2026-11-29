import React, { useState } from 'react';
import { User } from '../types';
import { api, rememberAccountInRoster } from '../apiClient';
import { SplitWaiseLogo } from './SplitWaiseLogo';
import { SplitSimulator } from './SplitSimulator';
import {
  Sparkles,
  ShieldCheck,
  Smartphone,
  Mail,
  ArrowRight,
  Sun,
  Moon,
  Users,
  EyeOff,
  Coins,
  CheckCircle2,
  AlertCircle,
  Zap,
  Orbit,
} from 'lucide-react';
import { soundFX } from '../utils/soundFX';

interface SplitWaiseLandingProps {
  onAuthenticated: (user: User) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onToggleLandingMode?: () => void;
}

export const SplitWaiseLanding: React.FC<SplitWaiseLandingProps> = ({
  onAuthenticated,
  isDarkMode,
  onToggleDarkMode,
  onToggleLandingMode,
}) => {
  const [authMode, setAuthMode] = useState<'create' | 'login'>('create');
  const [name, setName] = useState('');
  const [contact, setContact] = useState(''); // Email or Phone number
  const [password, setPassword] = useState(''); // Security Password / PIN
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) {
      setErrorMessage('Please enter your phone number or Gmail address.');
      return;
    }
    if (!password.trim() || password.trim().length < 4) {
      setErrorMessage('Security password or PIN must be at least 4 characters.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    soundFX.playTick();

    try {
      if (authMode === 'create') {
        const res = await api.register({
          name: name.trim(),
          contact: contact.trim(),
          password: password.trim(),
        });
        soundFX.playChime();
        setSuccessMessage(`Account Created! Welcome ${res.user.first_name} (Your SplitWaise ID: #${res.user.id})`);
        setTimeout(() => {
          onAuthenticated(res.user);
        }, 350);
      } else {
        const res = await api.login({
          contact: contact.trim(),
          password: password.trim(),
        });
        soundFX.playChime();
        setSuccessMessage(`Welcome back, ${res.user.first_name}! (ID: #${res.user.id})`);
        setTimeout(() => {
          onAuthenticated(res.user);
        }, 350);
      }
    } catch (err: any) {
      console.error('Account error:', err);
      setErrorMessage(err.message || 'Authentication error. Please verify your credentials and retry.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#070b12] text-gray-900 dark:text-gray-100 transition-colors flex flex-col font-sans select-none overflow-x-hidden">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#0b0f17]/80 backdrop-blur-md border-b border-gray-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <SplitWaiseLogo size={36} showText={true} />

          <div className="flex items-center gap-2 sm:gap-3">
            {onToggleLandingMode && (
              <button
                onClick={onToggleLandingMode}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-bold transition-all cursor-pointer"
                title="Switch to 3D Cinematic Scrolling Experience"
              >
                <Orbit className="w-3.5 h-3.5" />
                <span>🌌 3D Realism</span>
              </button>
            )}

            <button
              onClick={onToggleDarkMode}
              className="p-2 rounded-xl text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                setAuthMode('login');
                const el = document.getElementById('account-box');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3.5 py-1.5 text-xs font-bold text-gray-700 dark:text-gray-200 hover:text-[#148c73] dark:hover:text-[#34d399] transition-colors cursor-pointer"
            >
              Sign In
            </button>

            <button
              onClick={() => {
                setAuthMode('create');
                const el = document.getElementById('account-box');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-4 py-2 bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-xl text-xs font-bold shadow-md shadow-[#1cc29f]/25 transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Create ID</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-20 space-y-16 sm:space-y-24">
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-14 items-center">
          {/* Left: Value Proposition */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-[#148c73] dark:text-[#34d399] text-xs font-bold border border-emerald-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Zero Money Awkwardness · Built for India & Global Groups</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight leading-[1.12]">
              Shared expenses without{' '}
              <span className="bg-gradient-to-r from-[#148c73] via-[#1cc29f] to-teal-400 bg-clip-text text-transparent">
                the awkward chats.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Create your account in seconds without passwords. Split dinners, trips, and apartment rent with instant UPI calculation and complete bilateral privacy.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-semibold text-gray-500 dark:text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#1cc29f]" /> Encrypted PIN / Password Protection
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#1cc29f]" /> ₹ INR & Multi-currency
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#1cc29f]" /> Zero Impersonation Loopholes
              </span>
            </div>
          </div>

          {/* Right: Dedicated Create ID / Sign-In Card */}
          <div className="lg:col-span-5" id="account-box">
            <div className="bg-white dark:bg-[#111827] rounded-3xl border border-gray-200 dark:border-white/10 shadow-2xl p-6 sm:p-8 space-y-5 relative overflow-hidden">
              {/* Card Header & Mode Switcher */}
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-white/5">
                <div>
                  <h2 className="text-lg font-black text-gray-900 dark:text-white">
                    {authMode === 'create' ? 'Create SplitWaise ID' : 'Sign In to Your Account'}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {authMode === 'create'
                      ? 'Protected by salt & session verification. Zero loopholes.'
                      : 'Enter your credentials to access your dashboard.'}
                  </p>
                </div>

                <div className="flex p-0.5 bg-gray-100 dark:bg-white/5 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('create'); setErrorMessage(null); }}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      authMode === 'create'
                        ? 'bg-white dark:bg-[#1f293d] text-[#148c73] dark:text-[#34d399] shadow-xs'
                        : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    New ID
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); setErrorMessage(null); }}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-white dark:bg-[#1f293d] text-[#148c73] dark:text-[#34d399] shadow-xs'
                        : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                </div>
              </div>

              {/* Status Alert */}
              {errorMessage && (
                <div className="p-3 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-2xl flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
                  <span>{errorMessage}</span>
                </div>
              )}
              {successMessage && (
                <div className="p-3 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-500" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === 'create' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Your Full Name or Nickname
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rahul Sharma, Priya, Alex"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-[#0b0f17] text-gray-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-[#1cc29f] focus:outline-none transition-all"
                      required
                    />
                    <span className="text-[11px] text-gray-400 mt-1 block">
                      Common nicknames are welcome.
                    </span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number or Gmail Address
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="e.g. 9876543210 or name@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-[#0b0f17] text-gray-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-[#1cc29f] focus:outline-none transition-all"
                      required
                    />
                  </div>
                  <span className="text-[11px] text-gray-400 mt-1 block">
                    Strictly unique. Used to sync debts and let friends find you.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    {authMode === 'create' ? 'Set Security Password or PIN (Min 4 chars)' : 'Security Password or PIN'}
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={authMode === 'create' ? 'Create a secure password or 4-digit PIN' : 'Enter your password or PIN'}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-[#0b0f17] text-gray-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-[#1cc29f] focus:outline-none transition-all"
                      required
                    />
                  </div>
                  <span className="text-[11px] text-gray-400 mt-1 block">
                    Protects your private account and prevents unauthorized impersonation.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-[#1cc29f] hover:bg-[#17a083] text-white text-xs font-bold rounded-2xl shadow-lg shadow-[#1cc29f]/25 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {isLoading
                      ? 'Setting up Account...'
                      : authMode === 'create'
                      ? 'Generate SplitWaise ID & Enter ✨'
                      : 'Sign In to Dashboard ✨'}
                  </span>
                </button>
              </form>

              <div className="p-3 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5 text-[11px] text-gray-500 dark:text-gray-400 text-center">
                🔒 Protected by cryptographic salt & session verification. Zero impersonation loopholes.
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Simulator Section */}
        <div className="space-y-4 text-center">
          <div className="max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              See How SplitWaise Solves Group Math
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Interactive 3-step demonstration: Pick a bill, see the breakdown, and watch transitive debt collapse into minimum transfers.
            </p>
          </div>

          <SplitSimulator />
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-[#148c73] dark:text-[#34d399] flex items-center justify-center">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Bilateral Debt Privacy
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Person C is completely blind to debts between Person A and B. No awkward money exposure within mutual friend groups.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Indian Rupee (₹ INR) & Global FX
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Native rupee balance tracking with instant 1-click conversion to USD, EUR, GBP, and JPY for international travel squads.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Instagram-Style Multi-Account
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              1-tap switch across saved profiles on your phone. Everyone has their own ID, friend list, and private balance ledger.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-white/10 py-8 text-center text-xs text-gray-500 dark:text-gray-400 bg-white/50 dark:bg-black/20">
        <p>SplitWaise · Zero Money Awkwardness · Built for India & Global Groups</p>
      </footer>
    </div>
  );
};
