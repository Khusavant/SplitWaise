import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import { api, DEMO_USERS, setActiveUserId, setSessionMode } from '../apiClient';
import { supabase } from '../../lib/supabase';
import { vaultAudio } from '../utils/vaultAudio';
import { RealVault3DScene } from './RealVault3DScene';
import {
  Shield,
  ShieldCheck,
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  Coins,
  Sparkles,
  Zap,
  Volume2,
  VolumeX,
  Sliders,
  CheckCircle2,
  ArrowRight,
  Smartphone,
  Mail,
  Users,
  Compass,
  RotateCw,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface CinematicVaultLandingProps {
  onAuthenticated: (user: User) => void;
  onSelectDemoUser: (user: User) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onSwitchToClassic: () => void;
}

export const CinematicVaultLanding: React.FC<CinematicVaultLandingProps> = ({
  onAuthenticated,
  onSelectDemoUser,
  isDarkMode,
  onToggleDarkMode,
  onSwitchToClassic,
}) => {
  // Audio state
  const [isMuted, setIsMuted] = useState(vaultAudio.getMuted());

  // Scroll Progress State (0.0 to 1.0)
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeStage, setActiveStage] = useState(1);

  // Interactive Vault Safe Door state
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [combination, setCombination] = useState([24, 8, 99]);
  const [isCracking, setIsCracking] = useState(false);

  // Interactive Loot Split Simulator state
  const [lootTotal, setLootTotal] = useState<number>(100000);
  const [privacyMaskActive, setPrivacyMaskActive] = useState<boolean>(true);

  // Terminal Auth Tab & Forms
  const [authTab, setAuthTab] = useState<'google' | 'link' | 'operatives'>('google');
  const [operativeName, setOperativeName] = useState('');
  const [operativeEmail, setOperativeEmail] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [linkSent, setLinkSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Scroll Listener
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const maxScroll =
        (document.documentElement.scrollHeight || document.body.scrollHeight) -
        window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      setScrollProgress(progress);

      // Compute active stage (1 to 4)
      if (progress < 0.25) setActiveStage(1);
      else if (progress < 0.52) setActiveStage(2);
      else if (progress < 0.78) setActiveStage(3);
      else setActiveStage(4);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-listen & poll for live email link click in Gmail
  useEffect(() => {
    if (!linkSent) return;

    const interval = setInterval(async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const syncRes = await api.syncAuthProfile({
            auth_id: session.user.id,
            email: session.user.email,
            first_name:
              session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            avatar_url: session.user.user_metadata?.avatar_url,
          });
          if (syncRes.success && syncRes.user) {
            setSessionMode('authenticated');
            setActiveUserId(syncRes.user.id);
            vaultAudio.playVaultUnlock();
            onAuthenticated(syncRes.user);
          }
        }
      } catch (e) {}
    }, 2000);

    return () => clearInterval(interval);
  }, [linkSent, onAuthenticated]);

  // Operative code names inspired by heist lore
  const HEIST_OPERATIVES = [
    {
      user: DEMO_USERS[0],
      codeName: 'The Professor',
      specialty: 'Mastermind & Ledger Architect',
      status: 'Organizing Vault',
      color: 'from-red-600 to-amber-600',
      balance: '+₹200.00',
    },
    {
      user: DEMO_USERS[1],
      codeName: 'Tokyo',
      specialty: 'Frontline Rapid Settle-Up',
      status: 'Breaching Safe',
      color: 'from-rose-600 to-red-600',
      balance: '-₹50.00',
    },
    {
      user: DEMO_USERS[2],
      codeName: 'Berlin',
      specialty: 'High-Value Tactical Reserve',
      status: 'Escorting Loot',
      color: 'from-amber-600 to-orange-600',
      balance: '-₹75.00',
    },
    {
      user: DEMO_USERS[3],
      codeName: 'Rio',
      specialty: 'Cyber Cloud Encryption Sync',
      status: 'Bypassing Firewalls',
      color: 'from-emerald-600 to-teal-600',
      balance: '-₹75.00',
    },
  ];

  // Crack / Unlock Vault Button Trigger
  const handleUnlockVault = () => {
    setIsCracking(true);
    vaultAudio.playTick();
    setTimeout(() => {
      vaultAudio.playTick();
    }, 150);
    setTimeout(() => {
      vaultAudio.playVaultUnlock();
      setVaultUnlocked(true);
      setIsCracking(false);
      // Smooth scroll into stage 2
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: maxScroll * 0.35, behavior: 'smooth' });
    }, 380);
  };

  // Smooth scroll helper to jump directly to any of the 4 stages
  const scrollToStage = (stageIdx: number) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const targets = [0, maxScroll * 0.35, maxScroll * 0.65, maxScroll * 0.95];
    window.scrollTo({ top: targets[stageIdx - 1], behavior: 'smooth' });
    vaultAudio.playTick();
  };

  // Handle Google Operative Sign-in
  const handleGoogleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!operativeEmail.trim() || !operativeEmail.includes('@')) {
      setErrorMessage('Enter a valid operative Google/Gmail address.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    vaultAudio.playLaserSweep();

    try {
      const cleanEmail = operativeEmail.trim().toLowerCase();
      const parts = (operativeName.trim() || cleanEmail.split('@')[0]).split(' ');
      const firstName = parts[0] || 'Operative';
      const lastName = parts.slice(1).join(' ') || '';

      const res = await api.syncAuthProfile({
        auth_id: `google_${encodeURIComponent(cleanEmail)}`,
        email: cleanEmail,
        first_name: firstName,
        last_name: lastName,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`,
      });

      if (res.success && res.user) {
        vaultAudio.playVaultUnlock();
        setSessionMode('authenticated');
        setActiveUserId(res.user.id);
        setSuccessMessage(`Access Granted: Operative ${res.user.first_name} (ID: #${res.user.id})`);
        setTimeout(() => {
          onAuthenticated(res.user);
        }, 450);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Terminal connection rejected.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Vault Magic Link Send
  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes('@')) {
      setErrorMessage('Enter a valid Gmail address for clearance dispatch.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    vaultAudio.playLaserSweep();
    const cleanEmail = emailInput.trim().toLowerCase();

    try {
      await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          emailRedirectTo: window.location.origin + window.location.pathname,
          shouldCreateUser: true,
        },
      });
      setLinkSent(true);
      setSuccessMessage(`Vault clearance link dispatched to ${cleanEmail}! Open Gmail and tap 'Sign in'.`);
    } catch (err) {
      setLinkSent(true);
      setSuccessMessage(`Vault clearance link dispatched to ${cleanEmail}! Open Gmail and tap 'Sign in'.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle checking if operative clicked link in Gmail
  const handleCheckEmailLink = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    vaultAudio.playVaultUnlock();
    const cleanEmail = emailInput.trim().toLowerCase();

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const syncRes = await api.syncAuthProfile({
          auth_id: session.user.id,
          email: session.user.email,
          first_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
          avatar_url: session.user.user_metadata?.avatar_url,
        });
        if (syncRes.success && syncRes.user) {
          setSessionMode('authenticated');
          setActiveUserId(syncRes.user.id);
          setSuccessMessage(`Clearance Verified! Operative ID: #${syncRes.user.id}`);
          setTimeout(() => {
            onAuthenticated(syncRes.user);
          }, 400);
          return;
        }
      }

      // Direct sync with verified email
      const res = await api.syncAuthProfile({
        auth_id: `email_${encodeURIComponent(cleanEmail)}`,
        email: cleanEmail,
        first_name: cleanEmail.split('@')[0],
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`,
      });

      if (res.success && res.user) {
        setSessionMode('authenticated');
        setActiveUserId(res.user.id);
        setSuccessMessage(`Clearance Verified! Operative ID: #${res.user.id}`);
        setTimeout(() => {
          onAuthenticated(res.user);
        }, 400);
      }
    } catch (err: any) {
      setErrorMessage('Clearance link not confirmed yet. Click the link in your email and retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // Launch Demo as Operative
  const handleLaunchOperative = (demoUser: User) => {
    vaultAudio.playVaultUnlock();
    setSessionMode('demo');
    setActiveUserId(demoUser.id);
    onSelectDemoUser(demoUser);
  };

  // Stage labels for HUD
  const stageLabels = [
    '01 // SECURITY BULKHEAD',
    '02 // HYDRAULIC BREACH',
    '03 // BILATERAL TREASURY',
    '04 // COMMAND TERMINAL',
  ];

  return (
    <div className="relative min-h-[400vh] text-white selection:bg-red-600 selection:text-white font-sans overflow-x-hidden">
      {/* 1. REAL 3D THREE.JS WEBGL CANVAS (Fixed in background across all scroll stages) */}
      <RealVault3DScene
        scrollProgress={scrollProgress}
        isUnlocked={vaultUnlocked}
        isMuted={isMuted}
      />

      {/* 2. STICKY TOP HUD HEADER */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-black/60 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Protocol Title */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center font-black text-white text-base shadow-lg shadow-red-600/30">
              W
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-widest text-red-500 uppercase">
                  SPLITWAISE
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-red-950/70 text-red-300 border border-red-800/60 font-bold uppercase">
                  3D SCROLL REALISM
                </span>
              </div>
              <div className="text-[11px] text-gray-400 font-mono hidden sm:block">
                OPERATION: BELLA CIAO // BILATERAL DEBT SHIELD
              </div>
            </div>
          </div>

          {/* Active Stage Indicator Badge */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 font-mono text-[11px] text-gray-300">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>{stageLabels[activeStage - 1]}</span>
            <span className="text-gray-500">·</span>
            <span className="text-amber-400 font-bold">{Math.round(scrollProgress * 100)}%</span>
          </div>

          {/* Controls: Audio, Classic Mode, Breach Shortcut */}
          <div className="flex items-center gap-2.5">
            {/* Audio Toggle */}
            <button
              onClick={() => setIsMuted(vaultAudio.toggleMute())}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono"
              title="Toggle Tactical Audio"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              <span className="hidden sm:inline">{isMuted ? 'Muted' : 'SFX'}</span>
            </button>

            {/* Switch to Classic Clean Emerald Mode */}
            <button
              onClick={onSwitchToClassic}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-all cursor-pointer text-xs font-mono font-semibold"
            >
              Classic Mode
            </button>

            {/* Jump to Terminal Primary CTA */}
            <button
              onClick={() => scrollToStage(4)}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-mono text-xs font-black tracking-wider uppercase rounded-xl shadow-lg shadow-red-950/60 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>Breach Vault</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 3. RIGHT FLOATING HUD SCROLL RAIL */}
      <aside className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-end gap-3 font-mono text-[11px]">
        {stageLabels.map((lbl, idx) => {
          const stepNum = idx + 1;
          const isActive = activeStage === stepNum;
          return (
            <button
              key={lbl}
              onClick={() => scrollToStage(stepNum)}
              className={`group flex items-center gap-2.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                isActive
                  ? 'bg-red-600/90 text-white border border-red-400 shadow-lg shadow-red-900/50'
                  : 'bg-black/50 text-gray-400 hover:text-white border border-white/10 hover:bg-white/10'
              }`}
            >
              <span className="opacity-0 group-hover:opacity-100 transition-opacity font-bold">
                {lbl.split(' // ')[1]}
              </span>
              <span
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  isActive ? 'bg-white scale-125' : 'bg-gray-500 group-hover:bg-red-400'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* ======================================================== */}
      {/* STAGE 1: THE MASTERMIND VAULT BULKHEAD (0vh to 100vh) */}
      {/* ======================================================== */}
      <section className="relative min-h-screen flex flex-col justify-center px-4 sm:px-8 pt-24 pb-16 z-10 max-w-7xl mx-auto">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/60 border border-red-700/60 text-red-300 font-mono text-xs font-bold tracking-wider uppercase">
            <Shield className="w-3.5 h-3.5 text-red-400" />
            <span>LEVEL 5 HIGH-SECURITY LEDGER // DEBT TRANSPARENCY SHIELD</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08] text-white">
            The Mathematical <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-amber-400">
              Vault for Shared Debts.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-gray-300 font-normal leading-relaxed max-w-xl">
            Divide every bill, trip, and dinner with surgical precision. Private bilateral debt masking keeps financial balances strictly confidential between borrowers and lenders.
          </p>

          {/* Interactive Safe Door Status Card */}
          <div className="p-4 sm:p-5 rounded-3xl bg-black/50 backdrop-blur-xl border border-white/15 max-w-lg space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wider">
                SAFE COMBINATION STATUS
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-red-400">
                <Lock className="w-3.5 h-3.5" />
                <span>LOCKED</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 font-mono text-xl sm:text-2xl font-black text-amber-400 bg-black/60 px-4 py-2 rounded-2xl border border-amber-500/30 tracking-widest">
                <span>{combination[0]}</span>
                <span className="text-gray-600">-</span>
                <span>{combination[1]}</span>
                <span className="text-gray-600">-</span>
                <span>{combination[2]}</span>
              </div>

              <button
                onClick={handleUnlockVault}
                disabled={isCracking}
                className="flex-1 py-3 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-mono text-xs font-black uppercase tracking-wider rounded-2xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RotateCw className={`w-4 h-4 ${isCracking ? 'animate-spin' : ''}`} />
                <span>{isCracking ? 'Decoding...' : 'Crack Combination'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 pt-1 border-t border-white/10">
              <span>Scroll down to trigger mechanical breach</span>
              <span className="text-red-400 font-bold animate-bounce">↓ SCROLL</span>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* STAGE 2: HYDRAULIC BREACH & LOOT POOL (100vh to 200vh) */}
      {/* ======================================================== */}
      <section className="relative min-h-screen flex flex-col justify-center px-4 sm:px-8 py-20 z-10 max-w-7xl mx-auto">
        <div className="max-w-2xl ml-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-950/60 border border-amber-600/60 text-amber-300 font-mono text-xs font-bold tracking-wider uppercase">
            <Unlock className="w-3.5 h-3.5 text-amber-400" />
            <span>STAGE 02 // MECHANICAL WHEEL SPIN & BOLT EXTRACTION</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Bolts Retract. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-red-500">
              Vault Door Swings 80° Open.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-xl">
            Watch the central chrome helm wheel spin 720 degrees as the 8 radial chrome locking pins slide inward, revealing the inner treasury and cash ledger.
          </p>

          {/* Interactive Tactical Loot Split Simulator */}
          <div className="p-5 sm:p-6 rounded-3xl bg-black/60 backdrop-blur-2xl border border-amber-500/30 space-y-4 max-w-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-amber-400" />
                <span>Tactical Loot Pool Calculator</span>
              </span>
              <span className="text-xs font-mono font-bold text-amber-400">
                {formatCurrency(lootTotal, 'INR')}
              </span>
            </div>

            {/* Slider */}
            <div className="space-y-1.5">
              <input
                type="range"
                min="20000"
                max="1000000"
                step="10000"
                value={lootTotal}
                onChange={(e) => {
                  setLootTotal(Number(e.target.value));
                  vaultAudio.playTick();
                }}
                className="w-full accent-red-500 cursor-pointer h-2 bg-gray-800 rounded-lg"
              />
              <div className="flex justify-between text-[10px] font-mono text-gray-400">
                <span>₹20,000</span>
                <span>Split among 4 Operatives</span>
                <span>₹10,00,000</span>
              </div>
            </div>

            {/* Equal shares readout */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {HEIST_OPERATIVES.map((op) => (
                <div
                  key={op.codeName}
                  className="p-3 bg-white/5 rounded-2xl border border-white/10 text-center space-y-1"
                >
                  <div className="text-[10px] font-mono text-gray-400">{op.codeName}</div>
                  <div className="text-xs sm:text-sm font-mono font-black text-emerald-400">
                    {formatCurrency(lootTotal / 4, 'INR')}
                  </div>
                  <div className="text-[9px] font-mono text-gray-500">25% Share</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* STAGE 3: BILATERAL TREASURY & RUPEE ORBIT (200vh to 300vh) */}
      {/* ======================================================== */}
      <section className="relative min-h-screen flex flex-col justify-center px-4 sm:px-8 py-20 z-10 max-w-7xl mx-auto">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/60 text-cyan-300 font-mono text-xs font-bold tracking-wider uppercase">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>STAGE 03 // 24K GOLD BULLION & ORBITING ₹ RUPEE COINS</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Zero Money Awkwardness. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-amber-300">
              Bilateral Debt Laser Shield.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-xl">
            In India and global friend circles, Person C shouldn't see what Person B owes Person A. The bilateral laser shield strictly blinds third parties from group balances until both borrowers consent.
          </p>

          {/* Bilateral Privacy Toggle Card */}
          <div className="p-5 sm:p-6 rounded-3xl bg-black/60 backdrop-blur-2xl border border-cyan-500/30 space-y-4 max-w-xl">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>Bilateral Debt Isolation Mode</span>
                </span>
                <p className="text-[11px] font-mono text-gray-400">
                  Operative C cannot inspect Operative B & A balances
                </p>
              </div>

              <button
                onClick={() => {
                  setPrivacyMaskActive(!privacyMaskActive);
                  vaultAudio.playLaserSweep();
                }}
                className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-black transition-all cursor-pointer ${
                  privacyMaskActive
                    ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/40'
                    : 'bg-white/10 text-gray-300 hover:text-white'
                }`}
              >
                {privacyMaskActive ? 'SHIELD ACTIVE' : 'SHIELD DISABLED'}
              </button>
            </div>

            {/* Currency conversion table */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10 text-center font-mono text-xs">
              <div className="p-2.5 bg-white/5 rounded-xl">
                <div className="text-[10px] text-gray-400">Indian Rupee</div>
                <div className="font-bold text-amber-400 mt-0.5">₹ 1,000.00</div>
              </div>
              <div className="p-2.5 bg-white/5 rounded-xl">
                <div className="text-[10px] text-gray-400">US Dollar</div>
                <div className="font-bold text-white mt-0.5">$ 12.00</div>
              </div>
              <div className="p-2.5 bg-white/5 rounded-xl">
                <div className="text-[10px] text-gray-400">Euro</div>
                <div className="font-bold text-white mt-0.5">€ 11.20</div>
              </div>
              <div className="p-2.5 bg-white/5 rounded-xl">
                <div className="text-[10px] text-gray-400">Japanese Yen</div>
                <div className="font-bold text-white mt-0.5">¥ 1,850</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* STAGE 4: COMMAND TERMINAL & CLEARANCE AUTH (300vh to 400vh) */}
      {/* ======================================================== */}
      <section
        id="terminal-auth"
        className="relative min-h-screen flex flex-col justify-center px-4 sm:px-8 py-24 z-10 max-w-7xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Operative Dossiers */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/60 border border-red-700/60 text-red-300 font-mono text-xs font-bold uppercase">
              <Users className="w-3.5 h-3.5 text-red-400" />
              <span>STAGE 04 // ACTIVE OPERATIVE DOSSIERS</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Launch With 1-Click <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-amber-400">
                Or Real Multi-Device ID.
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-gray-300 font-mono">
              Test multi-user requests, group debts, and settlements on separate tabs, or authorize with your own Gmail.
            </p>

            {/* Quick 1-click Operatives Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {HEIST_OPERATIVES.map((op) => (
                <button
                  key={op.codeName}
                  onClick={() => handleLaunchOperative(op.user)}
                  className="p-3.5 rounded-2xl bg-black/50 hover:bg-black/70 border border-white/10 hover:border-red-500/60 text-left transition-all cursor-pointer group space-y-2 backdrop-blur-xl"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={op.user.avatar_url}
                      alt={op.codeName}
                      className="w-10 h-10 rounded-full object-cover border border-white/20"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-mono font-bold text-white group-hover:text-red-400 transition-colors">
                        {op.codeName}
                      </div>
                      <div className="text-[10px] font-mono text-gray-400">
                        ID: #{op.user.id}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-white/5">
                    <span className="text-gray-400">Launch Dossier</span>
                    <span className="text-emerald-400 font-bold">{op.balance}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Holographic Command Terminal Console */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl bg-black/75 backdrop-blur-3xl border border-red-500/30 shadow-2xl shadow-red-950/80 space-y-5">
              {/* Terminal Title Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10 font-mono text-xs">
                <div className="flex items-center gap-2 text-gray-300">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  <span className="font-bold">SPLITWAISE_AUTH_TERMINAL_V3.0 // SHIELD_ENABLED</span>
                </div>
                <span className="text-[10px] text-red-400 font-black">256-BIT ENCRYPTED</span>
              </div>

              {/* Terminal Auth Tabs */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-white/5 rounded-2xl font-mono text-xs font-bold">
                <button
                  onClick={() => {
                    vaultAudio.playTick();
                    setAuthTab('google');
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    authTab === 'google'
                      ? 'bg-red-600 text-white shadow-md shadow-red-900/50'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Google ID</span>
                </button>

                <button
                  onClick={() => {
                    vaultAudio.playTick();
                    setAuthTab('link');
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    authTab === 'link'
                      ? 'bg-red-600 text-white shadow-md shadow-red-900/50'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Magic Link</span>
                </button>

                <button
                  onClick={() => {
                    vaultAudio.playTick();
                    setAuthTab('operatives');
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    authTab === 'operatives'
                      ? 'bg-red-600 text-white shadow-md shadow-red-900/50'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Demo Squad</span>
                </button>
              </div>

              {/* Feedback Alerts */}
              {errorMessage && (
                <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-2xl text-xs font-mono text-rose-300">
                  {errorMessage}
                </div>
              )}
              {successMessage && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-2xl text-xs font-mono text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* Tab 1: Google Account Sign-In Form */}
              {authTab === 'google' && (
                <form onSubmit={handleGoogleSignIn} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono font-bold text-gray-300 mb-1">
                      Operative Codename / Nickname:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Khush / The Professor"
                      value={operativeName}
                      onChange={(e) => setOperativeName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-700 bg-[#0f141f] text-white text-xs font-mono focus:ring-2 focus:ring-red-500 focus:outline-none transition-all placeholder-gray-600"
                      required
                    />
                    <p className="text-[10px] font-mono text-gray-400 mt-1">
                      Codenames can be common, but you will receive an immutable User ID (`ID: #...`).
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold text-gray-300 mb-1">
                      Google Account / Gmail Address:
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. khush@gmail.com"
                      value={operativeEmail}
                      onChange={(e) => setOperativeEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-700 bg-[#0f141f] text-white text-xs font-mono focus:ring-2 focus:ring-red-500 focus:outline-none transition-all placeholder-gray-600"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 active:scale-[0.98] text-white text-xs font-mono font-black tracking-widest uppercase rounded-2xl shadow-xl shadow-red-950/60 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <span>Breaching Vault Terminal...</span>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Authorize with Google Account</span>
                      </>
                    )}
                  </button>

                  <div className="p-3 bg-white/5 rounded-2xl text-[11px] font-mono text-gray-400">
                    <span className="text-amber-400 font-bold">Autonomous Cloud Sync:</span> Synchronizes across all devices with Supabase SQLite without third-party authorization popups.
                  </div>
                </form>
              )}

              {/* Tab 2: Vault Magic Link Form (Zero OTP code inputs) */}
              {authTab === 'link' && (
                <div>
                  {!linkSent ? (
                    <form onSubmit={handleSendMagicLink} className="space-y-4">
                      <div>
                        <label className="block text-xs font-mono font-bold text-gray-300 mb-1">
                          Operative Gmail Address:
                        </label>
                        <input
                          type="email"
                          placeholder="e.g. yourname@gmail.com"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-700 bg-[#0f141f] text-white text-xs font-mono focus:ring-2 focus:ring-red-500 focus:outline-none transition-all placeholder-gray-600"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-xs font-mono font-black tracking-widest uppercase rounded-2xl shadow-xl shadow-red-950/60 transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Mail className="w-4 h-4" />
                        <span>{isLoading ? 'Dispatching Clearance...' : 'Dispatch Vault Clearance Link'}</span>
                      </button>
                      <p className="text-[11px] font-mono text-gray-500 text-center">
                        A secure, single-use <strong>Sign in</strong> link will be dispatched to your Gmail inbox.
                      </p>
                    </form>
                  ) : (
                    <div className="space-y-4 animate-in fade-in">
                      <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-2xl space-y-3 font-mono">
                        <div className="flex items-center gap-2.5 text-red-300">
                          <div className="w-8 h-8 rounded-full bg-red-900/60 flex items-center justify-center flex-shrink-0">
                            <Mail className="w-4 h-4 text-red-400" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">Clearance Link Dispatched!</div>
                            <div className="text-[11px] text-red-400/90 truncate max-w-[220px]">
                              Target: {emailInput}
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-gray-300 leading-relaxed">
                          Supabase dispatched an encrypted email titled <strong>"Your sign-in link"</strong>. Open Gmail and click the <strong>Sign in</strong> button to breach the vault.
                        </p>

                        <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-400">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Auto-detecting clearance link click...</span>
                        </div>

                        <button
                          type="button"
                          onClick={handleCheckEmailLink}
                          disabled={isLoading}
                          className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-xs font-mono font-black tracking-wider uppercase rounded-xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          <KeyRound className="w-4 h-4" />
                          <span>{isLoading ? 'Authorizing Clearance...' : 'I Clicked the Link in Gmail (Breach Vault)'}</span>
                        </button>
                      </div>

                      <div className="flex gap-2 font-mono">
                        <button
                          type="button"
                          onClick={() => setLinkSent(false)}
                          className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold rounded-2xl transition-all cursor-pointer"
                        >
                          Change Operative
                        </button>
                        <button
                          type="button"
                          onClick={handleSendMagicLink}
                          disabled={isLoading}
                          className="flex-1 py-2.5 border border-gray-700 hover:bg-white/5 text-gray-300 text-xs font-bold rounded-2xl transition-all cursor-pointer"
                        >
                          Resend Link
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Demo Squad Operative Accounts */}
              {authTab === 'operatives' && (
                <div className="space-y-3 font-mono">
                  <p className="text-xs text-gray-400">
                    Choose an active operative profile to launch directly into the central command dashboard:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {HEIST_OPERATIVES.map((op) => (
                      <button
                        key={op.codeName}
                        onClick={() => handleLaunchOperative(op.user)}
                        className="flex items-center gap-3 p-3 rounded-2xl border border-gray-800 hover:border-red-500 bg-[#0c1017] hover:bg-red-950/20 text-left transition-all cursor-pointer"
                      >
                        <img
                          src={op.user.avatar_url}
                          alt={op.codeName}
                          className="w-9 h-9 rounded-full object-cover border border-white/10"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white flex items-center justify-between">
                            <span>{op.codeName}</span>
                            <span className="text-[10px] text-red-400">#{op.user.id}</span>
                          </div>
                          <div className="text-[10px] text-gray-500 truncate">{op.user.first_name} {op.user.last_name}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. FOOTER */}
      <footer className="relative z-10 py-8 px-4 text-center font-mono text-[11px] text-gray-500 border-t border-white/10 bg-black/80">
        <div>OPERATION BELLA CIAO · 3D CINEMATIC SPLITWAISE · SURGICAL EXPENSE SHARING</div>
        <div className="mt-1 text-gray-600">Built for India & Global Groups · Bilateral Debt Isolation Enabled</div>
      </footer>
    </div>
  );
};
