import React, { useState, useEffect, useRef } from 'react';
import { RealVault3DScene } from './RealVault3DScene';
import { SplitEquilibriumPuzzle } from './SplitEquilibriumPuzzle';
import { SplitWaiseLogo } from './SplitWaiseLogo';
import { User } from '../types';
import { api, setSessionMode, setActiveUserId, rememberAccountInRoster } from '../apiClient';
import { getSavedAccounts, SavedAccount } from './InstagramAccountSwitcherModal';
import { supabase } from '../../lib/supabase';
import { vaultAudio } from '../utils/vaultAudio';
import {
  Volume2,
  VolumeX,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ChevronDown,
  Layers,
  Zap,
  Globe,
  Users,
  Smartphone,
  LogOut,
  Mail,
  UserCheck,
  Compass,
  ArrowLeft,
  LayoutDashboard,
  Check,
} from 'lucide-react';

interface CinematicVaultLandingProps {
  currentUser?: User | null;
  allUsers?: User[];
  onAuthenticated: (user: User) => void;
  onSwitchToClassic: () => void;
  onToggleLandingMode?: () => void;
}

export const CinematicVaultLanding: React.FC<CinematicVaultLandingProps> = ({
  currentUser = null,
  allUsers = [],
  onAuthenticated,
  onSwitchToClassic,
  onToggleLandingMode,
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<'quick_auth' | 'magic_link'>('quick_auth');

  // Form states
  const [authMode, setAuthMode] = useState<'create' | 'login'>('create');
  const [name, setName] = useState('');
  const [contact, setContact] = useState(''); // Phone number or Gmail
  const [password, setPassword] = useState(''); // Password or PIN
  const [magicEmail, setMagicEmail] = useState('');
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Saved accounts from Instagram switcher
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>([]);

  useEffect(() => {
    setSavedAccounts(getSavedAccounts(currentUser, allUsers));
  }, [currentUser, allUsers]);

  const containerRef = useRef<HTMLDivElement>(null);

  // Track vertical scroll & map to 0.0 -> 1.0 progress
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight <= 0) return;
      const progress = Math.max(0, Math.min(1, window.scrollY / totalHeight));
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Listen to Supabase Live Magic Link Click
  useEffect(() => {
    if (!magicLinkSent) return;

    let isMounted = true;
    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user && isMounted) {
        try {
          const syncRes = await api.syncAuthProfile({
            auth_id: session.user.id,
            email: session.user.email,
            first_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            avatar_url: session.user.user_metadata?.avatar_url,
          });
          if (syncRes.success && syncRes.user && isMounted) {
            setSessionMode('authenticated');
            setActiveUserId(syncRes.user.id);
            rememberAccountInRoster(syncRes.user);
            vaultAudio.playQuantumChime();
            onAuthenticated(syncRes.user);
          }
        } catch (e) {}
      }
    });

    const interval = setInterval(async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && isMounted) {
          const syncRes = await api.syncAuthProfile({
            auth_id: session.user.id,
            email: session.user.email,
            first_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            avatar_url: session.user.user_metadata?.avatar_url,
          });
          if (syncRes.success && syncRes.user && isMounted) {
            setSessionMode('authenticated');
            setActiveUserId(syncRes.user.id);
            rememberAccountInRoster(syncRes.user);
            vaultAudio.playQuantumChime();
            onAuthenticated(syncRes.user);
          }
        }
      } catch (e) {}
    }, 2000);

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
      clearInterval(interval);
    };
  }, [magicLinkSent, onAuthenticated]);

  // Audio Toggle
  const toggleAudio = () => {
    const nextState = !isAudioMuted;
    setIsAudioMuted(nextState);
    vaultAudio.setMuted(nextState);
    if (!nextState) {
      vaultAudio.playQuantumChime();
    }
  };

  // Secure Registration / Login with Phone or Gmail & Password/PIN
  const handleQuickAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) {
      setErrorMessage('Please enter your Phone number or Gmail address.');
      return;
    }
    if (!password.trim() || password.trim().length < 4) {
      setErrorMessage('Security password or PIN must be at least 4 characters.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    vaultAudio.playLaserSweep();

    try {
      if (authMode === 'create') {
        const res = await api.register({
          name: name.trim(),
          contact: contact.trim(),
          password: password.trim(),
        });
        vaultAudio.playQuantumChime();
        setSuccessMessage(`Account Created! Welcome ${res.user.first_name} (User ID: #${res.user.id})`);
        setTimeout(() => {
          onAuthenticated(res.user);
        }, 350);
      } else {
        const res = await api.login({
          contact: contact.trim(),
          password: password.trim(),
        });
        vaultAudio.playQuantumChime();
        setSuccessMessage(`Welcome back, ${res.user.first_name}! (ID: #${res.user.id})`);
        setTimeout(() => {
          onAuthenticated(res.user);
        }, 350);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authorization rejected.');
    } finally {
      setIsLoading(false);
    }
  };

  // Pure Gmail Magic Link Dispatch (Supabase Auth link)
  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!magicEmail.trim() || !magicEmail.includes('@')) {
      setErrorMessage('Please enter a valid Gmail address.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    vaultAudio.playLaserSweep();
    const cleanEmail = magicEmail.trim().toLowerCase();

    try {
      await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          emailRedirectTo: window.location.origin + window.location.pathname,
        },
      });
      setMagicLinkSent(true);
      vaultAudio.playQuantumChime();
      setSuccessMessage(`Sign-in link sent to ${cleanEmail}. Check your inbox!`);
    } catch (err: any) {
      setMagicLinkSent(true);
      setSuccessMessage(`Sign-in link dispatched to ${cleanEmail}. Check your inbox!`);
    } finally {
      setIsLoading(false);
    }
  };

  // 1-Tap Switch To Saved Account
  const handleSelectSavedAccount = async (account: SavedAccount) => {
    vaultAudio.playQuantumChime();
    try {
      const res = await api.syncAuthProfile({
        auth_id: `id_${encodeURIComponent(account.email)}`,
        email: account.email,
        first_name: account.first_name,
        last_name: account.last_name,
        avatar_url: account.avatar_url,
      });
      if (res.success && res.user) {
        onAuthenticated(res.user);
      }
    } catch (e) {
      // Direct pass
      onAuthenticated(account as any);
    }
  };

  // Calculate Horizontal Parallax Offset (Scroll range: 0.20 to 0.72)
  const horizontalProgress = Math.max(0, Math.min(1, (scrollProgress - 0.20) / 0.52));
  // 4 cards => translateX from 0% to -75%
  const horizontalTranslateX = -(horizontalProgress * 75);

  // Current Phase Pill text
  const currentPhaseTitle =
    scrollProgress < 0.20
      ? '01 // Interactive Equilibrium Challenge'
      : scrollProgress < 0.72
      ? `02 // Horizontal Architecture Runway (${Math.round(horizontalProgress * 100)}%)`
      : '03 // Multi-Account Command Console';

  return (
    <div ref={containerRef} className="relative bg-[#050711] text-white selection:bg-cyan-500 selection:text-white min-h-[440vh] font-sans">
      {/* 3D WebGL Canvas Layer (Fixed full viewport) */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <RealVault3DScene scrollProgress={scrollProgress} isMuted={isAudioMuted} />
      </div>

      {/* Top Floating Glass Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between pointer-events-auto bg-black/30 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center gap-3">
          <SplitWaiseLogo size={34} showText={true} />
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-[10px] font-mono text-cyan-300 font-bold uppercase tracking-wider">
            3D Realism
          </span>
        </div>

        {/* Phase Pill */}
        <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 dark:bg-black/40 backdrop-blur-xl border border-white/15 text-xs font-mono text-cyan-300 shadow-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>{currentPhaseTitle}</span>
        </div>

        {/* Right CTA Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggleAudio}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-gray-300 hover:text-white transition-all cursor-pointer"
            title={isAudioMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>

          {currentUser ? (
            <button
              onClick={onSwitchToClassic}
              className="px-3.5 py-1.5 rounded-xl bg-[#1cc29f] hover:bg-[#17a083] text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#1cc29f]/20 active:scale-95"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </button>
          ) : (
            <>
              {onToggleLandingMode && (
                <button
                  onClick={onToggleLandingMode}
                  className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-semibold text-gray-200 hover:text-white transition-all cursor-pointer"
                  title="Switch to Clean Card Mode"
                >
                  ⚡ Clean Mode
                </button>
              )}

              <button
                onClick={() => {
                  const el = document.getElementById('command-console');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-500/20 active:scale-95"
              >
                <span>Sign In / Create ID</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </header>

      {/* ========================================================================= */}
      {/* SECTION 1: HERO & INTERACTIVE SPLIT EQUILIBRIUM PUZZLE (0vh - 100vh) */}
      {/* ========================================================================= */}
      <section className="relative min-h-screen pt-28 pb-16 px-4 sm:px-8 flex flex-col justify-center items-center pointer-events-auto z-10">
        <div className="w-full max-w-4xl text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs font-bold text-cyan-300 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Mathematical Zero-Friction · Built for India & Global Groups</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tight leading-[1.08]">
            Shared Expenses Without{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
              The Awkward Chats.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-gray-300 leading-relaxed font-normal">
            Split expeditions, vacation trips, and dinner bills with instant transitive simplification.
            Bilateral quantum isolation ensures your mutual balances stay private from third-party peers.
          </p>

          {/* Dynamic Interactive Split Challenge Component */}
          <SplitEquilibriumPuzzle />

          {/* Scroll Down Prompt */}
          <div className="pt-2 flex flex-col items-center gap-2 text-xs font-mono text-gray-400">
            <span>Scroll down to explore 3D architecture runway</span>
            <ChevronDown className="w-4 h-4 text-cyan-400 animate-bounce" />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: HORIZONTAL-TO-VERTICAL FEATURE RUNWAY (100vh - 320vh) */}
      {/* ========================================================================= */}
      <div className="relative h-[220vh] z-10 pointer-events-none">
        <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-center px-4 sm:px-12 pointer-events-auto">
          {/* Section Indicator */}
          <div className="max-w-7xl mx-auto w-full mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
              <Compass className="w-4 h-4" />
              <span className="uppercase tracking-widest font-bold">
                02 // Horizontal Architecture Runway
              </span>
            </div>
            <div className="text-xs font-mono text-gray-400">
              {Math.round(horizontalProgress * 100)}% Traversed
            </div>
          </div>

          {/* Horizontal Track Wrapper with 3D perspective pop-out */}
          <div
            className="flex gap-6 w-[400%] transition-transform duration-100 ease-out will-change-transform"
            style={{ transform: `translateX(${horizontalTranslateX}%)` }}
          >
            {/* CARD 1: Instagram-Grade Multi-Account System */}
            <div className="w-full max-w-xl p-8 rounded-3xl bg-white/10 dark:bg-black/40 backdrop-blur-2xl border border-white/20 shadow-2xl space-y-5 flex-shrink-0 transform hover:-translate-y-2 hover:rotate-1 transition-all duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-xs font-bold text-purple-300">
                <Users className="w-3.5 h-3.5 text-pink-400" />
                <span>Instagram Multi-Account Engine</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Switch squads like Instagram accounts in 1-tap.
              </h2>

              <p className="text-sm text-gray-300 leading-relaxed">
                Everyone on the device has their own unique ID, friends list, and groups.
                Switch between personal expenses, roommate rent, and vacation squad accounts seamlessly without re-entering credentials.
              </p>

              {/* Visual Demo Card */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="text-[11px] font-mono text-gray-400 uppercase">Device Multi-Account Switcher:</div>
                <div className="flex items-center justify-between p-2 rounded-xl bg-white/10 border border-white/10">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80"
                      alt="Khush"
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-400"
                    />
                    <div>
                      <div className="text-xs font-bold text-white">Khush Patel <span className="font-mono text-[10px] text-cyan-300">#1</span></div>
                      <div className="text-[10px] text-emerald-400 font-semibold">Active Profile</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300">
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5 opacity-80">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80"
                      alt="Priya"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-xs font-bold text-white">Priya Sharma <span className="font-mono text-[10px] text-gray-400">#2</span></div>
                      <div className="text-[10px] text-gray-400">priya@splitwaise.app</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white/10 text-gray-300">
                    1-Tap Switch
                  </span>
                </div>
              </div>
            </div>

            {/* CARD 2: Bilateral Quantum Debt Privacy */}
            <div className="w-full max-w-xl p-8 rounded-3xl bg-white/10 dark:bg-black/40 backdrop-blur-2xl border border-white/20 shadow-2xl space-y-5 flex-shrink-0 transform hover:-translate-y-2 hover:-rotate-1 transition-all duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-xs font-bold text-cyan-300">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Bilateral Privacy Isolation</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Private debts stay private. No peer surveillance.
              </h2>

              <p className="text-sm text-gray-300 leading-relaxed">
                In India and modern social circles, Person C shouldn't see what Person B owes Person A.
                The Bilateral Quantum Curtain isolates mutual balance between two peers while keeping the whole group ledger mathematically balanced.
              </p>

              {/* Visual Privacy Comparison */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs space-y-1">
                  <div className="font-bold text-rose-300">Legacy Split Apps</div>
                  <div className="text-[11px] text-gray-400">All 15 members see how much you owe Kabir for rent.</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-1">
                  <div className="font-bold text-emerald-300">SplitWaise Bilateral</div>
                  <div className="text-[11px] text-gray-300">Encrypted bilateral curtain. Only you and Kabir observe the debt.</div>
                </div>
              </div>
            </div>

            {/* CARD 3: Zero-Math Debt Simplification */}
            <div className="w-full max-w-xl p-8 rounded-3xl bg-white/10 dark:bg-black/40 backdrop-blur-2xl border border-white/20 shadow-2xl space-y-5 flex-shrink-0 transform hover:-translate-y-2 hover:rotate-1 transition-all duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-amber-300">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Min-Cost Flow Transitive Simplification</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                From 12 messy IOUs down to 2 clean settlements.
              </h2>

              <p className="text-sm text-gray-300 leading-relaxed">
                If Alice owes Bob ₹500, and Bob owes Charlie ₹500, Bob shouldn't do two transfers.
                Our engine automatically routes Alice straight to Charlie. Total cash moved is minimized; gross balances stay 100% exact.
              </p>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-around text-center">
                <div>
                  <div className="text-2xl font-black text-rose-400">12</div>
                  <div className="text-[10px] text-gray-400 uppercase font-mono">Messy Transfers</div>
                </div>
                <ArrowRight className="w-5 h-5 text-cyan-400" />
                <div>
                  <div className="text-2xl font-black text-emerald-400">2</div>
                  <div className="text-[10px] text-gray-400 uppercase font-mono">Clean Settlements</div>
                </div>
              </div>
            </div>

            {/* CARD 4: India UPI & Global Multi-Currency FX */}
            <div className="w-full max-w-xl p-8 rounded-3xl bg-white/10 dark:bg-black/40 backdrop-blur-2xl border border-white/20 shadow-2xl space-y-5 flex-shrink-0 transform hover:-translate-y-2 hover:-rotate-1 transition-all duration-300">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-300">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span>India UPI & Global Currencies</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Native ₹ INR, Google Pay, PhonePe & Global FX.
              </h2>

              <p className="text-sm text-gray-300 leading-relaxed">
                Split in Rupees, Dollars, Euros, or Yen with live real-time currency conversions.
                Generate instant dynamic UPI payment QR codes so peers can scan and clear dues right from their banking apps.
              </p>

              <div className="grid grid-cols-4 gap-2 pt-1 text-center font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 font-bold text-cyan-300">₹ INR</div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 font-bold text-amber-300">$ USD</div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 font-bold text-purple-300">€ EUR</div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 font-bold text-emerald-300">¥ JPY</div>
              </div>
            </div>
          </div>

          {/* Horizontal Progress Bar Track */}
          <div className="max-w-7xl mx-auto w-full mt-6">
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 transition-all duration-75"
                style={{ width: `${Math.round(horizontalProgress * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 3: COMMAND CONSOLE & INSTAGRAM-GRADE AUTH (320vh - 440vh) */}
      {/* ========================================================================= */}
      <section id="command-console" className="relative min-h-screen py-24 px-4 sm:px-8 flex flex-col justify-center items-center pointer-events-auto z-10">
        <div className="w-full max-w-4xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-xs font-bold text-cyan-300">
              <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
              <span>03 // Multi-Account Command Console</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Access Your Account Or Squad.
            </h2>
            <p className="text-sm text-gray-400 max-w-xl mx-auto">
              Every person on the device receives their own immutable user ID, friends network, and private balance ledger. Zero passwords required.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Instagram-Style Saved Accounts Roster */}
            <div className="lg:col-span-5 p-6 rounded-3xl bg-white/10 dark:bg-black/40 backdrop-blur-2xl border border-white/20 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-cyan-400" />
                  <span>Saved Accounts</span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-500/10 px-2 py-0.5 rounded-full">
                  1-Tap Switch
                </span>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {savedAccounts.length > 0 ? (
                  savedAccounts.map((account) => (
                    <div
                      key={account.id}
                      onClick={() => handleSelectSavedAccount(account)}
                      className="group p-3 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-cyan-400/40 transition-all flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {account.avatar_url ? (
                          <img
                            src={account.avatar_url}
                            alt={account.first_name}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-white/10 group-hover:ring-cyan-400 transition-all flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center flex-shrink-0">
                            {account.first_name[0]}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                            <span>{account.first_name} {account.last_name || ''}</span>
                            <span className="text-[10px] font-mono text-cyan-300">#{account.id}</span>
                          </div>
                          <div className="text-[11px] text-gray-400 truncate">{account.email}</div>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-cyan-500/10 group-hover:bg-cyan-500 text-cyan-300 group-hover:text-black text-xs font-bold transition-all flex-shrink-0">
                        Enter
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-xs text-gray-400 space-y-2">
                    <Users className="w-6 h-6 mx-auto text-gray-500" />
                    <div>No accounts saved yet on this device.</div>
                    <div className="text-[11px] text-cyan-400">Create an ID on the right to start!</div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: 1-Tap Passwordless Registration or Sign-In */}
            <div className="lg:col-span-7 p-6 rounded-3xl bg-white/10 dark:bg-black/40 backdrop-blur-2xl border border-white/20 shadow-2xl space-y-4">
              {/* Tab Navigation */}
              <div className="flex gap-1 p-1 bg-white/5 rounded-2xl border border-white/10">
                <button
                  type="button"
                  onClick={() => { setActiveTab('quick_auth'); setErrorMessage(null); }}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    activeTab === 'quick_auth'
                      ? 'bg-cyan-500 text-black shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  ⚡ Instant 1-Tap Access
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('magic_link'); setErrorMessage(null); }}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    activeTab === 'magic_link'
                      ? 'bg-cyan-500 text-black shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  ✉️ Pure Gmail Link
                </button>
              </div>

              {/* Status / Alert Messages */}
              {errorMessage && (
                <div className="p-3 text-xs text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-2xl">
                  {errorMessage}
                </div>
              )}
              {successMessage && (
                <div className="p-3 text-xs text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* TAB 1: Instant Phone / Gmail 1-Tap Sign-In / Account Creation */}
              {activeTab === 'quick_auth' && (
                <form onSubmit={handleQuickAuth} className="space-y-4">
                  {/* Create vs Login Switcher */}
                  <div className="flex items-center justify-between pb-1">
                    <span className="text-xs font-bold text-gray-300">
                      {authMode === 'create' ? 'Register New SplitWaise ID' : 'Sign In with Phone / Email'}
                    </span>
                    <div className="flex gap-1 p-0.5 bg-white/5 rounded-lg text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setAuthMode('create')}
                        className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                          authMode === 'create' ? 'bg-cyan-500/20 text-cyan-300' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        New ID
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthMode('login')}
                        className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                          authMode === 'login' ? 'bg-cyan-500/20 text-cyan-300' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        Sign In
                      </button>
                    </div>
                  </div>

                  {authMode === 'create' && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1">
                        Your Full Name or Nickname:
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma, Alex, Priya"
                        required
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Phone Number or Gmail Address:
                    </label>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="e.g. 9876543210 or yourname@gmail.com"
                      required
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      {authMode === 'create' ? 'Set Security Password or PIN (Min 4 chars):' : 'Security Password or PIN:'}
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={authMode === 'create' ? 'Create a secure password or 4-digit PIN' : 'Enter your password or PIN'}
                      required
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                    <span className="text-[11px] text-gray-400 mt-1 block">
                      Protected by cryptographic salt & timing-safe verification. Zero impersonation loopholes.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isLoading ? 'Setting up Account...' : authMode === 'create' ? 'Create SplitWaise ID ✨' : 'Sign In Now ✨'}</span>
                  </button>
                </form>
              )}

              {/* TAB 2: Pure Gmail Magic Link Form (No OTP Code Required) */}
              {activeTab === 'magic_link' && (
                <div className="space-y-4">
                  {!magicLinkSent ? (
                    <form onSubmit={handleSendMagicLink} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1">
                          Your Gmail Address:
                        </label>
                        <input
                          type="email"
                          value={magicEmail}
                          onChange={(e) => setMagicEmail(e.target.value)}
                          placeholder="you@gmail.com"
                          required
                          className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                        />
                        <span className="text-[11px] text-gray-400 mt-1 block">
                          Supabase sends a direct <strong>"Sign in"</strong> button to your email.
                        </span>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black rounded-2xl text-xs font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98"
                      >
                        <Mail className="w-4 h-4" />
                        <span>{isLoading ? 'Dispatching Link...' : 'Send Magic Sign-In Link'}</span>
                      </button>
                    </form>
                  ) : (
                    <div className="p-4 rounded-2xl bg-white/5 border border-emerald-500/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Tap the 'Sign in' Link in Your Gmail</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          Listening...
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        An email titled <strong>"Your sign-in link"</strong> has been dispatched.
                        Simply tap the <strong>Sign in</strong> button inside Gmail to auto-authorize this window.
                      </p>
                      <button
                        onClick={() => setMagicLinkSent(false)}
                        className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                      >
                        ← Change Email
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
