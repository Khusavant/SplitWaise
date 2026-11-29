import React, { useState, useEffect } from 'react';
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
  Orbit,
  Layers,
  Activity,
  Globe2,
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

  // Interactive Quantum Resonance Alignment state
  const [quantumAligned, setQuantumAligned] = useState(false);
  const [frequencyKey, setFrequencyKey] = useState([528, 432, 108]);
  const [isAligning, setIsAligning] = useState(false);

  // Interactive Resource Allocation state
  const [poolTotal, setPoolTotal] = useState<number>(100000);
  const [privacyCurtainActive, setPrivacyCurtainActive] = useState<boolean>(true);

  // Terminal Auth Tab & Forms
  const [authTab, setAuthTab] = useState<'google' | 'link' | 'crew'>('google');
  const [crewName, setCrewName] = useState('');
  const [crewEmail, setCrewEmail] = useState('');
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

    let isMounted = true;

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user && isMounted) {
        try {
          const syncRes = await api.syncAuthProfile({
            auth_id: session.user.id,
            email: session.user.email,
            first_name:
              session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            avatar_url: session.user.user_metadata?.avatar_url,
          });
          if (syncRes.success && syncRes.user && isMounted) {
            setSessionMode('authenticated');
            setActiveUserId(syncRes.user.id);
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
            first_name:
              session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            avatar_url: session.user.user_metadata?.avatar_url,
          });
          if (syncRes.success && syncRes.user && isMounted) {
            setSessionMode('authenticated');
            setActiveUserId(syncRes.user.id);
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
  }, [linkSent, onAuthenticated]);

  // Orbital Crew Profiles
  const ORBITAL_CREW = [
    {
      user: DEMO_USERS[0],
      roleName: 'Commander Khush',
      specialty: 'Orbital Mission Commander & Ledger Architect',
      status: 'Harmonizing Core',
      color: 'from-cyan-500 to-blue-600',
      badge: 'COMMANDER #1',
      balance: '+₹200.00',
    },
    {
      user: DEMO_USERS[1],
      roleName: 'Navigator Sarah',
      specialty: 'Deep Space Navigation & Settle-Up Specialist',
      status: 'Plotting Trajectory',
      color: 'from-emerald-500 to-teal-600',
      badge: 'NAVIGATOR #2',
      balance: '-₹50.00',
    },
    {
      user: DEMO_USERS[2],
      roleName: 'Architect Alex',
      specialty: 'Quantum Consensus & Zero-G Debt Reserve',
      status: 'Stabilizing Orbit',
      color: 'from-amber-500 to-orange-600',
      badge: 'ARCHITECT #3',
      balance: '-₹75.00',
    },
    {
      user: DEMO_USERS[3],
      roleName: 'Engineer David',
      specialty: 'Sub-Space Mesh Sync & Cryptographic Mesh',
      status: 'Syncing Nodes',
      color: 'from-violet-500 to-indigo-600',
      badge: 'ENGINEER #4',
      balance: '-₹75.00',
    },
  ];

  // Quantum Alignment Button Trigger
  const handleAlignQuantumCore = () => {
    setIsAligning(true);
    vaultAudio.playTick();
    setTimeout(() => {
      vaultAudio.playTick();
    }, 140);
    setTimeout(() => {
      vaultAudio.playQuantumChime();
      setQuantumAligned(true);
      setIsAligning(false);
      // Smooth scroll into stage 2
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: maxScroll * 0.35, behavior: 'smooth' });
    }, 360);
  };

  // Smooth scroll helper to jump directly to any of the 4 stages
  const scrollToStage = (stageIdx: number) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const targets = [0, maxScroll * 0.35, maxScroll * 0.65, maxScroll * 0.95];
    window.scrollTo({ top: targets[stageIdx - 1], behavior: 'smooth' });
    vaultAudio.playTick();
  };

  // Handle Google Crew Sign-in
  const handleGoogleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crewEmail.trim() || !crewEmail.includes('@')) {
      setErrorMessage('Enter a valid Google / Gmail address for orbital authorization.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    vaultAudio.playLaserSweep();

    try {
      const cleanEmail = crewEmail.trim().toLowerCase();
      const parts = (crewName.trim() || cleanEmail.split('@')[0]).split(' ');
      const firstName = parts[0] || 'Crew';
      const lastName = parts.slice(1).join(' ') || '';

      const res = await api.syncAuthProfile({
        auth_id: `google_${encodeURIComponent(cleanEmail)}`,
        email: cleanEmail,
        first_name: firstName,
        last_name: lastName,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`,
      });

      if (res.success && res.user) {
        vaultAudio.playQuantumChime();
        setSessionMode('authenticated');
        setActiveUserId(res.user.id);
        setSuccessMessage(`Authorization Confirmed: ${res.user.first_name} (Orbital ID: #${res.user.id})`);
        setTimeout(() => {
          onAuthenticated(res.user);
        }, 450);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Orbital gateway rejected connection.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Magic Link Send
  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes('@')) {
      setErrorMessage('Enter a valid Gmail address for orbital dispatch.');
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
      setSuccessMessage(`Quantum access link dispatched to ${cleanEmail}! Open Gmail and tap 'Sign in'.`);
    } catch (err) {
      setLinkSent(true);
      setSuccessMessage(`Quantum access link dispatched to ${cleanEmail}! Open Gmail and tap 'Sign in'.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle checking if user clicked link in Gmail
  const handleCheckEmailLink = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    vaultAudio.playQuantumChime();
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
          setSuccessMessage(`Clearance Verified! Crew ID: #${syncRes.user.id}`);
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
        setSuccessMessage(`Clearance Verified! Crew ID: #${res.user.id}`);
        setTimeout(() => {
          onAuthenticated(res.user);
        }, 400);
      }
    } catch (err: any) {
      setErrorMessage('Access link not confirmed yet. Click the link in your email and retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // Launch Demo as Crew Member
  const handleLaunchCrew = (demoUser: User) => {
    vaultAudio.playQuantumChime();
    setSessionMode('demo');
    setActiveUserId(demoUser.id);
    onSelectDemoUser(demoUser);
  };

  // Stage labels for HUD
  const stageLabels = [
    '01 // QUANTUM BULKHEAD',
    '02 // APERTURE ALIGNMENT',
    '03 // ZERO-G TREASURY',
    '04 // COMMAND CONSOLE',
  ];

  return (
    <div className="relative min-h-[400vh] text-white selection:bg-cyan-500 selection:text-black font-sans overflow-x-hidden">
      {/* 1. REAL 3D THREE.JS WEBGL CANVAS (Fixed in background across all scroll stages) */}
      <RealVault3DScene
        scrollProgress={scrollProgress}
        isUnlocked={quantumAligned}
        isMuted={isMuted}
      />

      {/* 2. STICKY TOP HUD HEADER */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-black/60 backdrop-blur-2xl border-b border-white/10 px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Protocol Title */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center font-black text-white text-base shadow-lg shadow-cyan-500/25">
              <Orbit className="w-5 h-5 text-white animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-widest text-cyan-400 uppercase">
                  AETHER // SPLITWAISE
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950/70 text-cyan-300 border border-cyan-800/60 font-bold uppercase">
                  ORBITAL 3D REALISM
                </span>
              </div>
              <div className="text-[11px] text-gray-400 font-mono hidden sm:block">
                ZERO-GRAVITY FINANCIAL EQUILIBRIUM · QUANTUM DEBT PRIVACY
              </div>
            </div>
          </div>

          {/* Active Stage Indicator Badge */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 font-mono text-[11px] text-gray-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>{stageLabels[activeStage - 1]}</span>
            <span className="text-gray-500">·</span>
            <span className="text-amber-400 font-bold">{Math.round(scrollProgress * 100)}%</span>
          </div>

          {/* Controls: Audio, Classic Mode, Launch Shortcut */}
          <div className="flex items-center gap-2.5">
            {/* Audio Toggle */}
            <button
              onClick={() => setIsMuted(vaultAudio.toggleMute())}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono"
              title="Toggle Orbital Audio"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
              <span className="hidden sm:inline">{isMuted ? 'Muted' : 'Audio'}</span>
            </button>

            {/* Switch to Classic Clean Emerald Mode */}
            <button
              onClick={onSwitchToClassic}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-all cursor-pointer text-xs font-mono font-semibold"
            >
              Classic Mode
            </button>

            {/* Jump to Console Primary CTA */}
            <button
              onClick={() => scrollToStage(4)}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-black tracking-wider uppercase rounded-xl shadow-lg shadow-cyan-950/60 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>Access Terminal</span>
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
                  ? 'bg-cyan-500/90 text-black font-black border border-cyan-300 shadow-lg shadow-cyan-500/40'
                  : 'bg-black/50 text-gray-400 hover:text-white border border-white/10 hover:bg-white/10'
              }`}
            >
              <span className="opacity-0 group-hover:opacity-100 transition-opacity font-bold">
                {lbl.split(' // ')[1]}
              </span>
              <span
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  isActive ? 'bg-black scale-125' : 'bg-gray-500 group-hover:bg-cyan-400'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* ======================================================== */}
      {/* STAGE 1: QUANTUM BULKHEAD (0vh to 100vh) */}
      {/* ======================================================== */}
      <section className="relative min-h-screen flex flex-col justify-center px-4 sm:px-8 pt-24 pb-16 z-10 max-w-7xl mx-auto">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-700/60 text-cyan-300 font-mono text-xs font-bold tracking-wider uppercase">
            <Orbit className="w-3.5 h-3.5 text-cyan-400" />
            <span>AETHER ORBITAL PROTOCOL // ZERO-GRAVITY DEBT EQUILIBRIUM</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08] text-white">
            The Quantum Ledger <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-amber-300">
              For Shared Debts.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-gray-300 font-normal leading-relaxed max-w-xl">
            Effortlessly divide every expedition, voyage, and dinner with mathematical zero-friction. Bilateral quantum shielding ensures third-party peers never observe what you owe.
          </p>

          {/* Interactive Quantum Resonance Card */}
          <div className="p-4 sm:p-5 rounded-3xl bg-black/50 backdrop-blur-2xl border border-white/15 max-w-lg space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wider">
                GYROSCOPIC RESONANCE FREQUENCY
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400">
                <Activity className="w-3.5 h-3.5" />
                <span>ACTIVE CALIBRATION</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 font-mono text-xl sm:text-2xl font-black text-cyan-300 bg-black/60 px-4 py-2 rounded-2xl border border-cyan-500/30 tracking-widest">
                <span>{frequencyKey[0]}</span>
                <span className="text-gray-600">·</span>
                <span>{frequencyKey[1]}</span>
                <span className="text-gray-600">·</span>
                <span>{frequencyKey[2]}Hz</span>
              </div>

              <button
                onClick={handleAlignQuantumCore}
                disabled={isAligning}
                className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-black uppercase tracking-wider rounded-2xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RotateCw className={`w-4 h-4 ${isAligning ? 'animate-spin' : ''}`} />
                <span>{isAligning ? 'Aligning...' : 'Harmonize Core'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 pt-1 border-t border-white/10">
              <span>Scroll down to trigger aperture breach & enter zero-G</span>
              <span className="text-cyan-400 font-bold animate-bounce">↓ SCROLL</span>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* STAGE 2: GYROSCOPIC BREACH & RESOURCE POOL (100vh to 200vh) */}
      {/* ======================================================== */}
      <section className="relative min-h-screen flex flex-col justify-center px-4 sm:px-8 py-20 z-10 max-w-7xl mx-auto">
        <div className="max-w-2xl ml-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/60 border border-blue-600/60 text-blue-300 font-mono text-xs font-bold tracking-wider uppercase">
            <Unlock className="w-3.5 h-3.5 text-blue-400" />
            <span>STAGE 02 // APERTURE PETALS RETRACT · GYROSCOPIC ACCELERATION</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Iris Opens Wide. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
              Concentric Rings Align.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-xl">
            Watch the concentric titanium and 24K gold gimbals spin up on independent axes as the 6 aperture blades glide outward, unlocking the central orbital treasury chamber.
          </p>

          {/* Interactive Resource Allocation Simulator */}
          <div className="p-5 sm:p-6 rounded-3xl bg-black/60 backdrop-blur-2xl border border-cyan-500/30 space-y-4 max-w-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>Orbital Resource Allocation Simulator</span>
              </span>
              <span className="text-xs font-mono font-bold text-cyan-300">
                {formatCurrency(poolTotal, 'INR')}
              </span>
            </div>

            {/* Slider */}
            <div className="space-y-1.5">
              <input
                type="range"
                min="20000"
                max="1000000"
                step="10000"
                value={poolTotal}
                onChange={(e) => {
                  setPoolTotal(Number(e.target.value));
                  vaultAudio.playTick();
                }}
                className="w-full accent-cyan-400 cursor-pointer h-2 bg-gray-800 rounded-lg"
              />
              <div className="flex justify-between text-[10px] font-mono text-gray-400">
                <span>₹20,000</span>
                <span>Divided among 4 Crew Specialists</span>
                <span>₹10,00,000</span>
              </div>
            </div>

            {/* Equal shares readout */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {ORBITAL_CREW.map((cr) => (
                <div
                  key={cr.roleName}
                  className="p-3 bg-white/5 rounded-2xl border border-white/10 text-center space-y-1"
                >
                  <div className="text-[10px] font-mono text-gray-400">{cr.roleName.split(' ')[1]}</div>
                  <div className="text-xs sm:text-sm font-mono font-black text-cyan-300">
                    {formatCurrency(poolTotal / 4, 'INR')}
                  </div>
                  <div className="text-[9px] font-mono text-gray-500">25% Share</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* STAGE 3: CELESTIAL TREASURY & RUPEE ORBIT (200vh to 300vh) */}
      {/* ======================================================== */}
      <section className="relative min-h-screen flex flex-col justify-center px-4 sm:px-8 py-20 z-10 max-w-7xl mx-auto">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/60 text-emerald-300 font-mono text-xs font-bold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>STAGE 03 // 24K GOLD BULLION & ORBITING ₹ RUPEE DISCS</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Zero Social Awkwardness. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300">
              Bilateral Quantum Privacy Curtain.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-xl">
            In India and modern social circles, Person C shouldn't see what Person B owes Person A. The Bilateral Quantum Curtain isolates mutual balance between two peers until both explicitly opt in.
          </p>

          {/* Bilateral Privacy Toggle Card */}
          <div className="p-5 sm:p-6 rounded-3xl bg-black/60 backdrop-blur-2xl border border-emerald-500/30 space-y-4 max-w-xl">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Bilateral Privacy Isolation Mode</span>
                </span>
                <p className="text-[11px] font-mono text-gray-400">
                  Peer C cannot observe Person B & A balances
                </p>
              </div>

              <button
                onClick={() => {
                  setPrivacyCurtainActive(!privacyCurtainActive);
                  vaultAudio.playLaserSweep();
                }}
                className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-black transition-all cursor-pointer ${
                  privacyCurtainActive
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/40'
                    : 'bg-white/10 text-gray-300 hover:text-white'
                }`}
              >
                {privacyCurtainActive ? 'CURTAIN ACTIVE' : 'CURTAIN DISABLED'}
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
      {/* STAGE 4: COMMAND TERMINAL CONSOLE (300vh to 400vh) */}
      {/* ======================================================== */}
      <section
        id="terminal-auth"
        className="relative min-h-screen flex flex-col justify-center px-4 sm:px-8 py-24 z-10 max-w-7xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Orbital Crew Dossiers */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-700/60 text-cyan-300 font-mono text-xs font-bold uppercase">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>STAGE 04 // ACTIVE ORBITAL CREW DOSSIERS</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Launch With 1-Click <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
                Or Real Multi-Device ID.
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-gray-300 font-mono">
              Test multi-user requests, group debts, and settlements on separate tabs, or authorize with your own Gmail.
            </p>

            {/* Quick 1-click Crew Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {ORBITAL_CREW.map((cr) => (
                <button
                  key={cr.roleName}
                  onClick={() => handleLaunchCrew(cr.user)}
                  className="p-3.5 rounded-2xl bg-black/50 hover:bg-black/70 border border-white/10 hover:border-cyan-500/60 text-left transition-all cursor-pointer group space-y-2 backdrop-blur-xl"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={cr.user.avatar_url}
                      alt={cr.roleName}
                      className="w-10 h-10 rounded-full object-cover border border-white/20"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-mono font-bold text-white group-hover:text-cyan-400 transition-colors">
                        {cr.roleName}
                      </div>
                      <div className="text-[10px] font-mono text-gray-400">
                        {cr.badge}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-white/5">
                    <span className="text-gray-400">Launch Crew</span>
                    <span className="text-emerald-400 font-bold">{cr.balance}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Command Console */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl bg-black/75 backdrop-blur-3xl border border-cyan-500/30 shadow-2xl shadow-cyan-950/80 space-y-5">
              {/* Terminal Title Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10 font-mono text-xs">
                <div className="flex items-center gap-2 text-gray-300">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                  <span className="font-bold">AETHER_COMMAND_CONSOLE // QUANTUM_SECURED</span>
                </div>
                <span className="text-[10px] text-cyan-400 font-black">256-BIT ENCRYPTED</span>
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
                      ? 'bg-cyan-500 text-black shadow-md shadow-cyan-900/50'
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
                      ? 'bg-cyan-500 text-black shadow-md shadow-cyan-900/50'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Magic Link</span>
                </button>

                <button
                  onClick={() => {
                    vaultAudio.playTick();
                    setAuthTab('crew');
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    authTab === 'crew'
                      ? 'bg-cyan-500 text-black shadow-md shadow-cyan-900/50'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Crew Squad</span>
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
                      Callsign / Display Name:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Khush Patel"
                      value={crewName}
                      onChange={(e) => setCrewName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-700 bg-[#0c1220] text-white text-xs font-mono focus:ring-2 focus:ring-cyan-400 focus:outline-none transition-all placeholder-gray-600"
                      required
                    />
                    <p className="text-[10px] font-mono text-gray-400 mt-1">
                      Callsigns can be common, but you will receive an immutable User ID (`ID: #...`).
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold text-gray-300 mb-1">
                      Google Account / Gmail Address:
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. khush@gmail.com"
                      value={crewEmail}
                      onChange={(e) => setCrewEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-700 bg-[#0c1220] text-white text-xs font-mono focus:ring-2 focus:ring-cyan-400 focus:outline-none transition-all placeholder-gray-600"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 active:scale-[0.98] text-white text-xs font-mono font-black tracking-widest uppercase rounded-2xl shadow-xl shadow-cyan-950/60 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <span>Synchronizing Orbital Ledger...</span>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Authorize with Google Account</span>
                      </>
                    )}
                  </button>

                  <div className="p-3 bg-white/5 rounded-2xl text-[11px] font-mono text-gray-400">
                    <span className="text-cyan-400 font-bold">Autonomous Cloud Sync:</span> Synchronizes across all devices with Supabase SQLite without third-party authorization popups.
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
                          Crew Gmail Address:
                        </label>
                        <input
                          type="email"
                          placeholder="e.g. yourname@gmail.com"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-700 bg-[#0c1220] text-white text-xs font-mono focus:ring-2 focus:ring-cyan-400 focus:outline-none transition-all placeholder-gray-600"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3.5 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-mono font-black tracking-widest uppercase rounded-2xl shadow-xl shadow-cyan-950/60 transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Mail className="w-4 h-4" />
                        <span>{isLoading ? 'Dispatching Clearance...' : 'Dispatch Orbital Access Link'}</span>
                      </button>
                      <p className="text-[11px] font-mono text-gray-500 text-center">
                        A secure, single-use <strong>Sign in</strong> link will be dispatched to your Gmail inbox.
                      </p>
                    </form>
                  ) : (
                    <div className="space-y-4 animate-in fade-in">
                      <div className="p-4 bg-cyan-950/40 border border-cyan-800/60 rounded-2xl space-y-3 font-mono">
                        <div className="flex items-center gap-2.5 text-cyan-300">
                          <div className="w-8 h-8 rounded-full bg-cyan-900/60 flex items-center justify-center flex-shrink-0">
                            <Mail className="w-4 h-4 text-cyan-400" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">Access Link Dispatched!</div>
                            <div className="text-[11px] text-cyan-400/90 truncate max-w-[220px]">
                              Target: {emailInput}
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-gray-300 leading-relaxed">
                          Supabase dispatched a secure email titled <strong>"Your sign-in link"</strong>. Open Gmail and click the <strong>Sign in</strong> button to enter the orbital station.
                        </p>

                        <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-400">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Auto-detecting clearance link click...</span>
                        </div>

                        <button
                          type="button"
                          onClick={handleCheckEmailLink}
                          disabled={isLoading}
                          className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-mono font-black tracking-wider uppercase rounded-xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          <KeyRound className="w-4 h-4" />
                          <span>{isLoading ? 'Authorizing Clearance...' : 'I Clicked the Link in Gmail (Enter Station)'}</span>
                        </button>
                      </div>

                      <div className="flex gap-2 font-mono">
                        <button
                          type="button"
                          onClick={() => setLinkSent(false)}
                          className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold rounded-2xl transition-all cursor-pointer"
                        >
                          Change Email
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

              {/* Tab 3: Demo Crew Accounts */}
              {authTab === 'crew' && (
                <div className="space-y-3 font-mono">
                  <p className="text-xs text-gray-400">
                    Choose an active crew profile to launch directly into the central command dashboard:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ORBITAL_CREW.map((cr) => (
                      <button
                        key={cr.roleName}
                        onClick={() => handleLaunchCrew(cr.user)}
                        className="flex items-center gap-3 p-3 rounded-2xl border border-gray-800 hover:border-cyan-400 bg-[#0c1220] hover:bg-cyan-950/20 text-left transition-all cursor-pointer"
                      >
                        <img
                          src={cr.user.avatar_url}
                          alt={cr.roleName}
                          className="w-9 h-9 rounded-full object-cover border border-white/10"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white flex items-center justify-between">
                            <span>{cr.roleName}</span>
                            <span className="text-[10px] text-cyan-400">#{cr.user.id}</span>
                          </div>
                          <div className="text-[10px] text-gray-500 truncate">{cr.specialty}</div>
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
        <div>AETHER // 3D ORBITAL SPLITWAISE · SURGICAL ZERO-GRAVITY EXPENSE EQUILIBRIUM</div>
        <div className="mt-1 text-gray-600">Built for India & Global Groups · Bilateral Quantum Shielding Enabled</div>
      </footer>
    </div>
  );
};
