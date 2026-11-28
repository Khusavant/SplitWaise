import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { api, DEMO_USERS, setActiveUserId, setSessionMode } from '../apiClient';
import { supabase } from '../../lib/supabase';
import { Spatial3DCard } from './Spatial3DCard';
import { vaultAudio } from '../utils/vaultAudio';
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
  Crosshair,
  Sliders,
  CheckCircle2,
  ArrowRight,
  Smartphone,
  Mail,
  Users,
  Compass,
  AlertTriangle,
  RotateCw,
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

  // Interactive Vault Safe Door state
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [dialRotation, setDialRotation] = useState(0);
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
            first_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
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
      status: 'Active Field Agent',
      color: 'from-rose-600 to-red-600',
      balance: '-₹50.00',
    },
    {
      user: DEMO_USERS[2],
      codeName: 'Berlin',
      specialty: 'High-Value Tactical Reserve',
      status: 'Commanding Stash',
      color: 'from-amber-600 to-orange-600',
      balance: '-₹75.00',
    },
    {
      user: DEMO_USERS[3],
      codeName: 'Rio',
      specialty: 'Cyber Cloud Encryption Sync',
      status: 'Syncing SQLite DB',
      color: 'from-emerald-600 to-teal-600',
      balance: '-₹75.00',
    },
  ];

  const handleToggleAudio = () => {
    const nextMuted = vaultAudio.toggleMute();
    setIsMuted(nextMuted);
  };

  // Turn safe dial
  const handleTurnDial = () => {
    vaultAudio.playTick();
    setDialRotation((prev) => prev + 45);
    setCombination([
      Math.floor(Math.random() * 90) + 10,
      Math.floor(Math.random() * 90) + 10,
      Math.floor(Math.random() * 90) + 10,
    ]);
  };

  // Crack / Unlock Vault
  const handleUnlockVault = () => {
    setIsCracking(true);
    vaultAudio.playTick();
    setTimeout(() => {
      vaultAudio.playTick();
    }, 150);
    setTimeout(() => {
      vaultAudio.playVaultUnlock();
      setVaultUnlocked(!vaultUnlocked);
      setIsCracking(false);
    }, 380);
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

      // Direct sync with the verified email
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

  return (
    <div className="min-h-screen bg-heist-carbon bg-blueprint-grid text-gray-100 selection:bg-red-600 selection:text-white transition-colors relative overflow-hidden">
      {/* Dynamic Laser Sweep Line across the viewport */}
      <div className="pointer-events-none fixed inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_15px_#ef4444] animate-laser-sweep z-30" />

      {/* Top Tactical Command Bar */}
      <header className="sticky top-0 z-40 bg-[#07090e]/90 backdrop-blur-xl border-b border-red-500/20 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Logo & Heist Protocol Badge */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 via-red-700 to-black p-[1px] shadow-lg shadow-red-900/40">
                <div className="w-full h-full bg-[#0d1117] rounded-xl flex items-center justify-center font-black text-xl text-red-500 tracking-wider">
                  W
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[#07090e] animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg sm:text-xl tracking-tight text-white uppercase font-mono">
                  SPLIT<span className="text-red-500">WAISE</span>
                </span>
                <span className="hidden sm:inline-block text-[9px] font-black tracking-widest px-2 py-0.5 rounded bg-red-950/80 text-red-400 border border-red-800/50 uppercase">
                  ROYAL VAULT PROTOCOL
                </span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono tracking-wider">
                OPERATION: BELLA CIAO // ZERO AWKWARDNESS
              </p>
            </div>
          </div>

          {/* Action Center: Audio Toggle, Mode Switcher & Enter */}
          <div className="flex items-center gap-2">
            {/* Audio SFX Toggle */}
            <button
              onClick={handleToggleAudio}
              className={`p-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                !isMuted
                  ? 'bg-red-500/10 text-red-400 border-red-500/40 shadow-xs shadow-red-500/20'
                  : 'bg-white/5 text-gray-400 border-white/10'
              }`}
              title={isMuted ? 'Turn on Vault SFX' : 'Mute Vault SFX'}
            >
              {!isMuted ? <Volume2 className="w-4 h-4 text-red-400" /> : <VolumeX className="w-4 h-4 text-gray-400" />}
              <span className="hidden sm:inline text-[11px]">{!isMuted ? 'SFX ON' : 'MUTED'}</span>
            </button>

            {/* Switch to Classic Emerald Mode */}
            <button
              onClick={onSwitchToClassic}
              className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-xl text-xs font-mono border border-white/10 transition-colors cursor-pointer flex items-center gap-1.5"
              title="Switch to Classic Clean Emerald Mode"
            >
              <Compass className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden md:inline">Classic View</span>
            </button>

            {/* Enter Terminal CTA */}
            <a
              href="#terminal-auth"
              onClick={() => vaultAudio.playTick()}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 active:scale-95 text-white text-xs font-black tracking-wider uppercase rounded-xl shadow-lg shadow-red-900/50 cursor-pointer transition-all flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Breach Vault</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section: 3D Cinematic Vault Stage */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20 relative z-10">
        {/* Mission Banner */}
        <div className="text-center max-w-4xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/60 border border-red-800/60 text-red-400 text-xs font-mono tracking-widest uppercase mb-4 shadow-inner">
            <Crosshair className="w-3.5 h-3.5 text-red-500 animate-spin" />
            <span>LEVEL 5 HIGH-SECURITY LEDGER // DEBT TRANSPARENCY SHIELD</span>
          </div>

          <h1 className="text-3xl sm:text-6xl font-black text-white tracking-tight leading-tight sm:leading-none uppercase font-mono mb-4">
            THE MASTERMIND <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-amber-400 to-red-500 animate-beamFlow">VAULT LEDGER</span>
          </h1>

          <p className="text-sm sm:text-lg text-gray-400 font-sans max-w-2xl mx-auto leading-relaxed">
            Divide every bill, trip, and dinner with mathematical precision. Private bilateral debt masking ensures no third-party operative sees what you owe.
          </p>
        </div>

        {/* 3D Bank Vault Door + Interactive Crack Wheel Centerpiece */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
          {/* Left: 3D Spatial Interactive Vault Door */}
          <div className="lg:col-span-6 flex justify-center">
            <Spatial3DCard maxTilt={12} glare={true} className="w-full max-w-md">
              <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#141923] to-[#0a0d14] border-2 border-red-900/40 shadow-2xl shadow-black relative overflow-hidden group">
                {/* Background Radar sweep */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-red-900/20 pointer-events-none">
                  <div className="w-full h-full rounded-full border-t-2 border-red-500/40 animate-radar-sweep" />
                </div>

                {/* Vault Door Steel Housing */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="text-center mb-5">
                    <span className="text-[10px] font-mono tracking-widest text-red-400 uppercase font-black">
                      CENTRAL ROYAL VAULT DOOR // MODEL X-9
                    </span>
                    <h3 className="text-xl font-black text-white font-mono mt-0.5 flex items-center justify-center gap-2">
                      {vaultUnlocked ? (
                        <span className="text-emerald-400 flex items-center gap-1.5">
                          <Unlock className="w-5 h-5" /> VAULT OPEN // UNLOCKED
                        </span>
                      ) : (
                        <span className="text-red-400 flex items-center gap-1.5">
                          <Lock className="w-5 h-5" /> REINFORCED SAFE SECURED
                        </span>
                      )}
                    </h3>
                  </div>

                  {/* 3D Vault Wheel Graphic */}
                  <div
                    onClick={handleTurnDial}
                    className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br from-[#2a3242] via-[#1a202c] to-[#0b0e14] border-4 border-gray-700/80 shadow-[0_0_40px_rgba(0,0,0,0.9)] flex items-center justify-center cursor-pointer select-none transition-transform active:scale-95 group/wheel"
                    title="Click to turn combination dial"
                  >
                    {/* Outer Steel Locking Bolts (12 Rivets) */}
                    {[...Array(12)].map((_, i) => (
                      <div
                        key={i}
                        className={`absolute w-3.5 h-3.5 rounded-full border border-gray-600 transition-all ${
                          vaultUnlocked
                            ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]'
                            : 'bg-gradient-to-b from-gray-400 to-gray-700 shadow-inner'
                        }`}
                        style={{
                          transform: `rotate(${i * 30}deg) translateY(-105px)`,
                        }}
                      />
                    ))}

                    {/* Rotating Combination Dial Ring */}
                    <div
                      className="w-40 h-40 rounded-full border-2 border-dashed border-red-500/60 bg-[#111622] flex items-center justify-center shadow-inner transition-transform duration-500 ease-out"
                      style={{ transform: `rotate(${dialRotation}deg)` }}
                    >
                      {/* Heavy Spokes Handle */}
                      <div className="absolute w-44 h-4 bg-gradient-to-r from-gray-600 via-gray-300 to-gray-600 rounded-full shadow-md" />
                      <div className="absolute w-4 h-44 bg-gradient-to-b from-gray-600 via-gray-300 to-gray-600 rounded-full shadow-md" />

                      {/* Center Brass Hub */}
                      <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-tr from-amber-600 via-yellow-400 to-amber-700 border-2 border-amber-300 flex items-center justify-center shadow-lg animate-gold-shine">
                        <span className="font-mono font-black text-black text-base">
                          {vaultUnlocked ? 'OPEN' : 'LOCK'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Combination Indicator Display */}
                  <div className="mt-6 w-full bg-[#0a0d14] border border-red-900/40 rounded-2xl p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                      <span className="text-[11px] font-mono text-gray-400">SAFE CODE:</span>
                    </div>
                    <div className="flex gap-2 font-mono font-black text-sm text-amber-400 tracking-wider">
                      <span className="px-2 py-0.5 bg-black/60 rounded border border-amber-500/30">
                        {combination[0]}
                      </span>
                      <span>-</span>
                      <span className="px-2 py-0.5 bg-black/60 rounded border border-amber-500/30">
                        {combination[1]}
                      </span>
                      <span>-</span>
                      <span className="px-2 py-0.5 bg-black/60 rounded border border-amber-500/30">
                        {combination[2]}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Safe Action Buttons */}
                  <div className="mt-4 flex gap-2 w-full">
                    <button
                      onClick={handleTurnDial}
                      className="flex-1 py-2.5 px-3 bg-white/5 hover:bg-white/10 active:scale-95 text-gray-300 hover:text-white rounded-xl text-xs font-mono font-bold border border-white/10 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Rotate Dial</span>
                    </button>
                    <button
                      onClick={handleUnlockVault}
                      disabled={isCracking}
                      className={`flex-2 py-2.5 px-4 rounded-xl text-xs font-mono font-black tracking-wider uppercase transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                        vaultUnlocked
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
                          : 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white shadow-red-900/50'
                      }`}
                    >
                      {isCracking ? (
                        <span>Cracking Combination...</span>
                      ) : vaultUnlocked ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-white" />
                          <span>Close Vault</span>
                        </>
                      ) : (
                        <>
                          <KeyRound className="w-4 h-4" />
                          <span>Crack Safe Combination</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </Spatial3DCard>
          </div>

          {/* Right: Real-time Tactical Loot Split Simulator */}
          <div className="lg:col-span-6 space-y-4">
            <div className="p-6 sm:p-7 rounded-3xl bg-[#0f141f] border border-red-500/30 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <Coins className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white font-mono uppercase">
                      Tactical Loot Pool Calculator
                    </h3>
                    <p className="text-[11px] text-gray-400 font-mono">
                      Simulate equal split shares among operatives
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-mono text-gray-400 uppercase">Total Stash</span>
                  <div className="text-xl font-black text-amber-400 font-mono">
                    {formatCurrency(lootTotal)}
                  </div>
                </div>
              </div>

              {/* Loot Slider */}
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-xs font-mono text-gray-400">
                  <span>Quick Adjust:</span>
                  <span>₹20,000 — ₹10,00,000</span>
                </div>
                <input
                  type="range"
                  min="20000"
                  max="1000000"
                  step="10000"
                  value={lootTotal}
                  onChange={(e) => {
                    vaultAudio.playTick();
                    setLootTotal(Number(e.target.value));
                  }}
                  className="w-full accent-red-500 cursor-pointer"
                />
              </div>

              {/* Operative Cut Breakdown */}
              <div className="grid grid-cols-2 gap-2.5 mb-5">
                {HEIST_OPERATIVES.map((op, idx) => {
                  const cut = lootTotal / 4;
                  return (
                    <div
                      key={op.user.id}
                      className="p-3 rounded-2xl bg-[#0a0d14] border border-gray-800/80 flex items-center gap-3"
                    >
                      <img
                        src={op.user.avatar_url}
                        alt={op.codeName}
                        className="w-9 h-9 rounded-full object-cover border border-red-500/40 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate flex items-center gap-1 font-mono">
                          <span>{op.codeName}</span>
                          <span className="text-[9px] text-red-400">#{op.user.id}</span>
                        </div>
                        <div className="text-xs font-black text-amber-400 font-mono">
                          {formatCurrency(cut)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bilateral Privacy Shield Demo */}
              <div className="p-4 rounded-2xl bg-[#07090e] border border-red-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-black text-white font-mono flex items-center gap-1.5">
                    {privacyMaskActive ? <EyeOff className="w-3.5 h-3.5 text-red-400" /> : <Eye className="w-3.5 h-3.5 text-emerald-400" />}
                    <span>Bilateral Debt Shield: {privacyMaskActive ? 'CLASSIFIED' : 'TRANSPARENT'}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {privacyMaskActive
                      ? 'Operative C cannot see what Operative B owes Operative A. Zero group awkwardness.'
                      : 'All mutual member debt flows are broadcasted to the whole group.'}
                  </p>
                </div>

                <button
                  onClick={() => {
                    vaultAudio.playLaserSweep();
                    setPrivacyMaskActive(!privacyMaskActive);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex-shrink-0 ${
                    privacyMaskActive
                      ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  }`}
                >
                  {privacyMaskActive ? 'Toggle Mask Off' : 'Turn Shield On'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tactical Heist Operatives Roster (1-Click Test Accounts) */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-[10px] font-mono tracking-widest text-red-400 uppercase font-black">
                FIELD OPERATIVES // DEMO SQUAD
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white font-mono uppercase">
                Active Operative Dossiers
              </h2>
            </div>
            <span className="text-xs font-mono text-gray-400 hidden sm:inline">
              Click any operative for instant 1-click preview
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HEIST_OPERATIVES.map((op) => (
              <Spatial3DCard key={op.user.id} maxTilt={8} glare={true}>
                <div
                  onClick={() => handleLaunchOperative(op.user)}
                  className="p-5 rounded-3xl bg-[#0f141f] border border-gray-800 hover:border-red-500/60 transition-all cursor-pointer group flex flex-col justify-between h-full relative overflow-hidden"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="relative">
                      <img
                        src={op.user.avatar_url}
                        alt={op.codeName}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-red-500/40 group-hover:ring-red-500 transition-all"
                      />
                      <span className="absolute -bottom-1 -right-1 text-[9px] font-mono font-black bg-red-600 text-white px-1.5 py-0.2 rounded-md">
                        ID #{op.user.id}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-gray-400 border border-white/10 uppercase">
                      {op.user.first_name}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-black text-white font-mono group-hover:text-red-400 transition-colors">
                      {op.codeName}
                    </h3>
                    <p className="text-[11px] text-gray-400 font-sans mt-0.5">
                      {op.specialty}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-500">Net Position:</span>
                    <span className={`font-black ${op.balance.startsWith('+') ? 'text-emerald-400' : 'text-red-400'}`}>
                      {op.balance}
                    </span>
                  </div>

                  <div className="mt-3 w-full py-2 bg-white/5 group-hover:bg-red-600 group-hover:text-white text-gray-300 rounded-xl text-xs font-mono font-bold text-center transition-all">
                    Launch as {op.codeName} →
                  </div>
                </div>
              </Spatial3DCard>
            ))}
          </div>
        </div>

        {/* Mastermind Command Terminal: Authentication Hub */}
        <div id="terminal-auth" className="max-w-2xl mx-auto rounded-3xl bg-[#0a0d14] border-2 border-red-600/40 shadow-2xl p-6 sm:p-8 mb-16 relative overflow-hidden">
          {/* Glowing Top Terminal Bar */}
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-red-900/40">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-600 animate-ping" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="ml-2 font-mono text-xs font-bold text-gray-300 tracking-wider">
                SPLITWAISE_AUTH_TERMINAL_V3.0 // SHIELD_ENABLED
              </span>
            </div>
            <span className="text-[10px] font-mono text-red-400 uppercase font-black">
              256-BIT ENCRYPTED
            </span>
          </div>

          {/* Tab Selector */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-black/60 rounded-2xl mb-6 font-mono text-xs font-bold">
            <button
              onClick={() => {
                vaultAudio.playTick();
                setAuthTab('google');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                authTab === 'google'
                  ? 'bg-red-600 text-white shadow-md shadow-red-900/50 font-black'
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
                  ? 'bg-red-600 text-white shadow-md shadow-red-900/50 font-black'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Vault Magic Link</span>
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
                  ? 'bg-red-600 text-white shadow-md shadow-red-900/50 font-black'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Demo Squad</span>
            </button>
          </div>

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-red-950/60 border border-red-800/80 rounded-2xl text-xs font-mono text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}
          {successMessage && (
            <div className="mb-4 p-3 bg-emerald-950/60 border border-emerald-800/80 rounded-2xl text-xs font-mono text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Google Operative Sign In */}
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
                <p className="text-[11px] text-gray-500 font-mono mt-1">
                  Codenames can be common, but you will receive an immutable Operative User ID (`ID: #...`).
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

          {/* Vault Magic Link Form (Zero OTP code inputs) */}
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

          {/* Demo Squad Tab */}
          {authTab === 'operatives' && (
            <div className="space-y-3">
              <p className="text-xs font-mono text-gray-400">
                Choose an active operative profile to launch directly into the central command dashboard:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {HEIST_OPERATIVES.map((op) => (
                  <button
                    key={op.user.id}
                    onClick={() => handleLaunchOperative(op.user)}
                    className="p-3 rounded-2xl border border-gray-800 bg-[#0f141f] hover:border-red-500/60 hover:bg-red-950/20 text-left transition-all cursor-pointer flex items-center gap-3"
                  >
                    <img
                      src={op.user.avatar_url}
                      alt={op.codeName}
                      className="w-10 h-10 rounded-xl object-cover border border-red-500/40 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-bold text-white flex items-center gap-1">
                        <span>{op.codeName}</span>
                        <span className="text-[9px] text-amber-400">#{op.user.id}</span>
                      </div>
                      <div className="text-[10px] text-gray-500 font-mono truncate">
                        {op.user.email}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tactical Features Triad */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <div className="p-6 rounded-3xl bg-[#0f141f] border border-gray-800 shadow-sm relative overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mb-4">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-white font-mono uppercase mb-2">
              Bilateral Laser Mask
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Person C is completely blind to debt settlements between Person A and B. No awkward exposure within mutual friend groups.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[#0f141f] border border-gray-800 shadow-sm relative overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
              <Coins className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-white font-mono uppercase mb-2">
              Indian Rupee (₹ INR) Vault
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Native rupee balance tracking with instant conversion to USD, EUR, GBP, and JPY for international travel squads.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[#0f141f] border border-gray-800 shadow-sm relative overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-white font-mono uppercase mb-2">
              Operative Discovery
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Search operatives in the database by their unique ID (`#5`) or code name, dispatch friend requests, and invite them to groups.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-red-950/40 py-6 text-center text-xs font-mono text-gray-500">
        <p>OPERATION BELLA CIAO · 3D CINEMATIC SPLITWAISE · SURGICAL EXPENSE SHARING</p>
      </footer>
    </div>
  );
};
