import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ScrollWorld3DCanvas } from './ScrollWorld3DCanvas';
import { SplitWaiseLogo } from '../SplitWaiseLogo';
import { User } from '../../types';
import { api, setSessionMode, setActiveUserId, rememberAccountInRoster, setSessionToken } from '../../apiClient';
import { getSavedAccounts, SavedAccount } from '../InstagramAccountSwitcherModal';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ChevronDown,
  Sparkles,
  Users,
  Receipt,
  Layers,
  Zap,
  ArrowUpRight,
  UserCheck,
  Smartphone,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  Compass,
} from 'lucide-react';

interface ScrollWorldLandingProps {
  currentUser?: User | null;
  allUsers?: User[];
  onAuthenticated: (user: User) => void;
  onSwitchToClassic: () => void;
  onToggleLandingMode?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

interface JourneySection {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  body: string;
  accent: string;
  tags: string[];
  ctaPrimary?: { label: string; action: () => void };
  ctaSecondary?: { label: string; action: () => void };
}

export const ScrollWorldLanding: React.FC<ScrollWorldLandingProps> = ({
  currentUser = null,
  allUsers = [],
  onAuthenticated,
  onSwitchToClassic,
  onToggleLandingMode,
  isDarkMode = false,
  onToggleDarkMode,
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  // Auth Form State
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  // Saved accounts from Instagram-style roster
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>([]);
  useEffect(() => {
    setSavedAccounts(getSavedAccounts(currentUser, allUsers));
  }, [currentUser, allUsers]);

  // Reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Continuous Scroll Tracker
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const progress = Math.max(0, Math.min(1, scrollY / docHeight));
      setScrollProgress(progress);

      // Map progress to active section (6 sections: 0 to 5)
      const secIdx = Math.min(5, Math.floor(progress * 6));
      setActiveSectionIndex(secIdx);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToScene = (index: number) => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;
    const targetY = (index / 5) * docHeight;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  // Handle Authentication Submission
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    const cleanContact = contact.trim();
    const cleanPassword = password.trim();

    if (!cleanContact) {
      setAuthError('Please enter your email or phone number.');
      return;
    }
    if (cleanPassword.length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (authMode === 'register') {
        const cleanName = name.trim();
        if (!cleanName) {
          setAuthError('Please enter your full name.');
          setIsSubmitting(false);
          return;
        }

        const res = await api.register({
          name: cleanName,
          contact: cleanContact,
          password: cleanPassword,
        });

        if (res.success && res.user) {
          rememberAccountInRoster(res.user);
          setActiveUserId(res.user.id);
          setSessionMode('authenticated');
          if (res.token) setSessionToken(res.token);
          setAuthSuccess(`Welcome, ${res.user.first_name}! Account created securely.`);
          setTimeout(() => {
            onAuthenticated(res.user);
          }, 600);
        } else {
          setAuthError('Failed to register. Please try another email or login.');
        }
      } else {
        // Login Mode
        const res = await api.login({
          contact: cleanContact,
          password: cleanPassword,
        });

        if (res.success && res.user) {
          rememberAccountInRoster(res.user);
          setActiveUserId(res.user.id);
          setSessionMode('authenticated');
          if (res.token) setSessionToken(res.token);
          setAuthSuccess(`Welcome back, ${res.user.first_name}!`);
          setTimeout(() => {
            onAuthenticated(res.user);
          }, 600);
        } else {
          setAuthError('Invalid credentials. Check your contact and password.');
        }
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please verify your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Switch for Saved Accounts
  const handleQuickSwitch = async (account: SavedAccount) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      setActiveUserId(account.id);
      setSessionMode('authenticated');
      // Fetch full profile
      const user = await api.getCurrentUser();
      if (user) {
        onAuthenticated(user);
      } else {
        // Fallback user object
        onAuthenticated({
          id: account.id,
          first_name: account.first_name,
          last_name: account.last_name,
          email: account.email,
          avatar_url: account.avatar_url,
        });
      }
    } catch (err: any) {
      setAuthError('Failed to switch to saved account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Define 6 Continuous Narrative Sections
  const sections: JourneySection[] = useMemo(
    () => [
      {
        id: 'scene-1',
        number: '01',
        eyebrow: 'THE FINANCIAL WORLD OF YOUR FRIEND GROUP',
        title: "Expenses shouldn't be a headache.",
        body: 'Trips, dinners, rent, and everything in between. Keep shared money simple, transparent, and completely stress-free.',
        accent: '#10b981',
        tags: ['₹ INR Native', 'Zero Awkward Texts', 'Instant Receipts'],
        ctaPrimary: {
          label: 'Start splitting',
          action: () => scrollToScene(5),
        },
        ctaSecondary: {
          label: 'See how it works',
          action: () => scrollToScene(1),
        },
      },
      {
        id: 'scene-2',
        number: '02',
        eyebrow: 'ONE UNIFIED LEDGER',
        title: 'Every expense. One shared space.',
        body: 'Dinner receipts, grocery runs, weekend flights, and monthly rent automatically organized into a crystal-clear visual stack.',
        accent: '#10b981',
        tags: ['Smart Receipt Scans', 'Equal & Unequal Splits', 'Real-Time Sync'],
        ctaPrimary: {
          label: 'Explore Circles',
          action: () => scrollToScene(2),
        },
      },
      {
        id: 'scene-3',
        number: '03',
        eyebrow: 'SHARED TRUST & COMMUNITY',
        title: 'Money shared with people you trust.',
        body: 'From Goa getaways to flatmates sharing Wi-Fi and electricity. Everyone stays on the exact same page without awkward follow-ups.',
        accent: '#38bdf8',
        tags: ['Flat 402 Roommates', 'Goa Roadtrips', 'Office Lunches'],
        ctaPrimary: {
          label: 'See Debt Topology',
          action: () => scrollToScene(3),
        },
      },
      {
        id: 'scene-4',
        number: '04',
        eyebrow: 'DEBT NETWORKS DECODED',
        title: 'Forget the complicated calculations.',
        body: 'No more spreadsheets or mental gymnastics. Visual balance connections clarify who owes whom in real-time, eliminating friction.',
        accent: '#f59e0b',
        tags: ['Multi-User Debts', 'No Circular Confusion', 'Net Balance View'],
        ctaPrimary: {
          label: 'View Simplification',
          action: () => scrollToScene(4),
        },
      },
      {
        id: 'scene-5',
        number: '05',
        eyebrow: 'GREEDY MIN-CASH-FLOW SOLVER',
        title: 'Less settling up. More living.',
        body: 'Our algorithmic solver collapses 12 tangled debts into 2 simple direct UPI transfers. Zero circular payments, maximum speed.',
        accent: '#a3e635',
        tags: ['75% Fewer Transfers', 'Direct UPI Integration', 'Instant Settlements'],
        ctaPrimary: {
          label: 'Enter SplitWaise',
          action: () => scrollToScene(5),
        },
      },
      {
        id: 'scene-6',
        number: '06',
        eyebrow: 'EFFORTLESS FINANCIAL HARMONY',
        title: 'Make shared money effortless.',
        body: 'Join thousands of friend groups splitting bills with total transparency and zero social friction.',
        accent: '#10b981',
        tags: ['Bank-Grade Security', 'Multi-Account Roster', '100% Free Forever'],
      },
    ],
    []
  );

  return (
    <div className="relative w-full min-h-screen bg-[#FBF9F4] text-[#142E23] overflow-x-hidden selection:bg-[#10B981]/20 font-sans">
      {/* --------------------------------------------------------------------- */}
      {/* 1. Atmospheric Ambient Gradients & Scrims */}
      {/* --------------------------------------------------------------------- */}
      <div className="fixed inset-0 pointer-events-none z-0" aria-hidden="true">
        <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-[#FAF6EE] via-[#FBF9F4]/80 to-transparent" />
        <div className="absolute -top-32 right-1/4 w-[600px] h-[600px] bg-[#10B981]/8 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-10 w-[500px] h-[500px] bg-[#A3E635]/6 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-full h-[800px] bg-gradient-to-t from-[#142E23]/95 via-[#142E23]/60 to-transparent" />
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 2. Interactive Three.js 3D Continuous World Canvas */}
      {/* --------------------------------------------------------------------- */}
      <div className="fixed inset-0 w-full h-full z-[1]">
        <ScrollWorld3DCanvas scrollProgress={scrollProgress} isReducedMotion={isReducedMotion} />
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 3. Topbar Navbar (Refined, Minimal, Responsive) */}
      {/* --------------------------------------------------------------------- */}
      <header className="fixed top-0 left-0 w-full z-40 px-4 md:px-8 py-4 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between backdrop-blur-md bg-white/75 border border-[#142E23]/10 rounded-2xl px-5 py-3 shadow-[0_4px_24px_rgba(20,46,35,0.06)]">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => scrollToScene(0)}>
            <SplitWaiseLogo size={34} showText={false} />
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-[#142E23]">SplitWaise</span>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[#10B981]">Scroll World</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#142E23]/80">
            <button
              onClick={() => scrollToScene(0)}
              className="hover:text-[#10B981] transition-colors cursor-pointer"
            >
              Story
            </button>
            <button
              onClick={() => scrollToScene(1)}
              className="hover:text-[#10B981] transition-colors cursor-pointer"
            >
              Expenses
            </button>
            <button
              onClick={() => scrollToScene(2)}
              className="hover:text-[#10B981] transition-colors cursor-pointer"
            >
              Circles
            </button>
            <button
              onClick={() => scrollToScene(3)}
              className="hover:text-[#10B981] transition-colors cursor-pointer"
            >
              Debt Graph
            </button>
            <button
              onClick={() => scrollToScene(4)}
              className="hover:text-[#10B981] transition-colors cursor-pointer"
            >
              Settlement
            </button>
          </nav>

          {/* Actions & CTAs */}
          <div className="flex items-center gap-3">
            {onSwitchToClassic && (
              <button
                onClick={onSwitchToClassic}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#142E23]/70 hover:text-[#142E23] bg-[#142E23]/5 hover:bg-[#142E23]/10 rounded-lg transition-colors cursor-pointer"
                title="Switch to Classic Software Mode"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Classic View</span>
              </button>
            )}

            <button
              onClick={() => {
                setAuthMode('login');
                scrollToScene(5);
              }}
              className="px-4 py-2 text-xs font-semibold text-[#142E23] hover:text-[#10B981] transition-colors cursor-pointer"
            >
              Sign In
            </button>

            <button
              onClick={() => {
                setAuthMode('register');
                scrollToScene(5);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#10B981] hover:bg-[#059669] shadow-sm hover:shadow-md rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* --------------------------------------------------------------------- */}
      {/* 4. Interactive Route Rail (Sticky Scene Progress on Desktop) */}
      {/* --------------------------------------------------------------------- */}
      <aside className="hidden lg:flex fixed right-8 top-1/2 -translate-y-1/2 z-30 flex-col gap-4">
        {sections.map((sec, idx) => {
          const isActive = activeSectionIndex === idx;
          return (
            <button
              key={sec.id}
              onClick={() => scrollToScene(idx)}
              className="group flex items-center flex-row-reverse gap-3 text-right cursor-pointer focus:outline-hidden"
              aria-label={`Jump to scene ${idx + 1}: ${sec.title}`}
            >
              <div
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-3 h-3 bg-[#10B981] ring-4 ring-[#10B981]/25 scale-110'
                    : 'bg-[#142E23]/30 group-hover:bg-[#142E23]/60 group-hover:scale-105'
                }`}
              />
              <span
                className={`text-xs tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'font-bold text-[#142E23] opacity-100'
                    : 'font-medium text-[#142E23]/50 opacity-0 group-hover:opacity-100'
                }`}
              >
                {sec.number} · {sec.title.split('.')[0]}
              </span>
            </button>
          );
        })}
      </aside>

      {/* --------------------------------------------------------------------- */}
      {/* 5. Continuous Scroll Sections (6-Scene Journey Content Layer) */}
      {/* --------------------------------------------------------------------- */}
      <main className="relative z-10 w-full flex flex-col">
        {sections.map((sec, idx) => {
          const isFinal = idx === 5;
          return (
            <section
              key={sec.id}
              className={`min-h-screen w-full flex flex-col justify-center px-6 md:px-16 lg:px-24 py-24 ${
                isFinal ? 'items-center text-center pt-28 pb-44 text-[#142E23]' : 'items-start'
              }`}
            >
              <div
                className={`transition-all duration-700 ${
                  isFinal
                    ? 'w-full max-w-xl mx-auto flex flex-col items-center'
                    : 'max-w-xl backdrop-blur-md bg-white/75 border border-[#142E23]/10 p-7 sm:p-9 rounded-3xl shadow-[0_12px_40px_rgba(20,46,35,0.06)]'
                } ${activeSectionIndex === idx ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-1'}`}
              >
                {/* Scene Indicator & Eyebrow */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase mb-4 backdrop-blur-md bg-white/80 border border-[#142E23]/10 text-[#142E23] shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                  <span>Scene {sec.number}</span>
                  <span className="text-[#142E23]/30">|</span>
                  <span className="text-[#10B981] font-bold">{sec.eyebrow}</span>
                </div>

                {/* Main Headline */}
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] mb-3 text-[#142E23]">
                  {sec.title}
                </h1>

                {/* Subtitle / Descriptive Body */}
                <p className="text-sm sm:text-base text-[#142E23]/80 leading-relaxed mb-4 font-normal max-w-lg">
                  {sec.body}
                </p>

                {/* Pills & Tags */}
                <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                  {sec.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 text-xs font-medium rounded-lg bg-white/90 border border-[#142E23]/10 text-[#142E23]/80 backdrop-blur-xs shadow-2xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Primary & Secondary Call to Actions */}
                {!isFinal && (
                  <div className="flex flex-wrap items-center gap-3">
                    {sec.ctaPrimary && (
                      <button
                        onClick={sec.ctaPrimary.action}
                        className="px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-[#142E23] hover:bg-[#1A382B] rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2 group"
                      >
                        <span>{sec.ctaPrimary.label}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    )}

                    {sec.ctaSecondary && (
                      <button
                        onClick={sec.ctaSecondary.action}
                        className="px-5 py-3 text-xs sm:text-sm font-semibold text-[#142E23] bg-white hover:bg-[#F3ECE2] border border-[#142E23]/15 rounded-xl transition-all cursor-pointer shadow-xs"
                      >
                        {sec.ctaSecondary.label}
                      </button>
                    )}
                  </div>
                )}

                {/* Scene 6: Integrated Authentication & Account Switcher Card */}
                {isFinal && (
                  <div className="w-full max-w-md mx-auto mt-6 text-left bg-white/95 backdrop-blur-xl border border-white/20 rounded-3xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.35)] text-[#142E23] relative">
                    {/* Header Tabs: Create Account vs Sign In */}
                    <div className="flex items-center justify-between p-1 bg-[#F5EFEB] rounded-2xl mb-6">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('register');
                          setAuthError(null);
                        }}
                        className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                          authMode === 'register'
                            ? 'bg-white text-[#142E23] shadow-sm'
                            : 'text-[#142E23]/60 hover:text-[#142E23]'
                        }`}
                      >
                        Create Account
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setAuthError(null);
                        }}
                        className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                          authMode === 'login'
                            ? 'bg-white text-[#142E23] shadow-sm'
                            : 'text-[#142E23]/60 hover:text-[#142E23]'
                        }`}
                      >
                        Sign In
                      </button>
                    </div>

                    {/* Quick Account Switcher (Instagram Style) */}
                    {savedAccounts.length > 0 && (
                      <div className="mb-6 pb-6 border-b border-[#142E23]/10">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#142E23]/60 block mb-3">
                          Quick Switch Account
                        </span>
                        <div className="space-y-2">
                          {savedAccounts.slice(0, 3).map((acc) => (
                            <button
                              key={acc.id}
                              type="button"
                              onClick={() => handleQuickSwitch(acc)}
                              disabled={isSubmitting}
                              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#FAF6EE] hover:bg-[#F3ECE2] transition-colors text-left group border border-[#142E23]/5"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-[#10B981] text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                                  {acc.first_name[0]}
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-xs font-bold text-[#142E23]">
                                    {acc.first_name} {acc.last_name || ''}
                                  </span>
                                  <span className="text-[10px] text-[#142E23]/60 truncate max-w-[180px]">
                                    {acc.email}
                                  </span>
                                </div>
                              </div>
                              <span className="text-[11px] font-semibold text-[#10B981] group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                                Enter <ArrowRight className="w-3 h-3" />
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Main Auth Form */}
                    <form onSubmit={handleAuthSubmit} className="space-y-4">
                      {authMode === 'register' && (
                        <div>
                          <label className="block text-xs font-bold text-[#142E23] mb-1.5">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Arjun Mehta"
                            required
                            className="w-full px-3.5 py-2.5 text-xs font-medium rounded-xl border border-[#142E23]/15 bg-white focus:outline-hidden focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 transition-all text-[#142E23]"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-[#142E23] mb-1.5">
                          Email or Phone Number
                        </label>
                        <input
                          type="text"
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="e.g. arjun@gmail.com or +91 9876543210"
                          required
                          className="w-full px-3.5 py-2.5 text-xs font-medium rounded-xl border border-[#142E23]/15 bg-white focus:outline-hidden focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 transition-all text-[#142E23]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#142E23] mb-1.5">
                          Password or PIN
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            className="w-full px-3.5 py-2.5 text-xs font-medium rounded-xl border border-[#142E23]/15 bg-white focus:outline-hidden focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 transition-all text-[#142E23] pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#142E23]/40 hover:text-[#142E23] transition-colors cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {authError && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                          {authError}
                        </div>
                      )}

                      {authSuccess && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          <span>{authSuccess}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 px-4 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Verifying...</span>
                          </>
                        ) : authMode === 'register' ? (
                          <>
                            <span>Create Account & Start Splitting</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            <span>Sign In to SplitWaise</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </form>

                    <p className="mt-4 text-center text-[11px] text-[#142E23]/60 flex items-center justify-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
                      <span>Zero-knowledge hashing & encrypted sessions</span>
                    </p>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </main>

      {/* --------------------------------------------------------------------- */}
      {/* 6. Bottom Sticky Progress & Scroll Indicator */}
      {/* --------------------------------------------------------------------- */}
      <footer className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-full bg-white/80 backdrop-blur-md border border-[#142E23]/10 shadow-[0_4px_20px_rgba(0,0,0,0.06)] text-xs font-semibold text-[#142E23]">
          <span className="text-[11px] text-[#142E23]/60">SCROLL TO FLY</span>
          <div className="w-20 h-1.5 bg-[#142E23]/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#10B981] transition-all duration-150 rounded-full"
              style={{ width: `${Math.round(scrollProgress * 100)}%` }}
            />
          </div>
          <span className="text-[11px] font-mono text-[#10B981]">{Math.round(scrollProgress * 100)}%</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#142E23]/60 animate-bounce" />
        </div>
      </footer>
    </div>
  );
};
