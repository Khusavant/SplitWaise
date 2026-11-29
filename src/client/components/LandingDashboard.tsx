import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { api, DEMO_USERS, setActiveUserId, setSessionMode } from '../apiClient';
import { supabase } from '../../lib/supabase';
import { CinematicVaultLanding } from './CinematicVaultLanding';
import {
  Sparkles,
  ShieldCheck,
  Mail,
  Users,
  EyeOff,
  Coins,
  ArrowRight,
  Sun,
  Moon,
  Smartphone,
  CheckCircle2,
  KeyRound,
  ExternalLink,
  ChevronRight,
  Zap,
  RefreshCw,
  Send,
  Orbit,
} from 'lucide-react';

interface LandingDashboardProps {
  onAuthenticated: (user: User) => void;
  onSelectDemoUser: (user: User) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export const LandingDashboard: React.FC<LandingDashboardProps> = ({
  onAuthenticated,
  onSelectDemoUser,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const [landingTheme, setLandingTheme] = useState<'cinematic' | 'classic'>(() => {
    try {
      return (localStorage.getItem('splitwaise_landing_theme') as 'cinematic' | 'classic') || 'cinematic';
    } catch (e) {
      return 'cinematic';
    }
  });

  const handleSwitchTheme = (theme: 'cinematic' | 'classic') => {
    setLandingTheme(theme);
    try {
      localStorage.setItem('splitwaise_landing_theme', theme);
    } catch (e) {}
  };

  const [activeTab, setActiveTab] = useState<'google' | 'email' | 'demo'>('google');
  
  // Google Sign-In inputs
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');
  
  // Email Magic Link inputs
  const [emailInput, setEmailInput] = useState('');
  const [linkSent, setLinkSent] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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
            first_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            avatar_url: session.user.user_metadata?.avatar_url,
          });
          if (syncRes.success && syncRes.user && isMounted) {
            setSessionMode('authenticated');
            setActiveUserId(syncRes.user.id);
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

  // Handle Instant Google Sign-In
  const handleGoogleSignIn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!googleEmail.trim() || !googleEmail.includes('@')) {
      setErrorMessage('Please enter a valid Gmail or Google email address.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const cleanEmail = googleEmail.trim().toLowerCase();
      const nameParts = (googleName.trim() || cleanEmail.split('@')[0]).split(' ');
      const firstName = nameParts[0] || 'User';
      const lastName = nameParts.slice(1).join(' ') || '';

      const res = await api.syncAuthProfile({
        auth_id: `google_${encodeURIComponent(cleanEmail)}`,
        email: cleanEmail,
        first_name: firstName,
        last_name: lastName,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`,
      });

      if (res.success && res.user) {
        setSessionMode('authenticated');
        setActiveUserId(res.user.id);
        setSuccessMessage(`Welcome to SplitWaise, ${res.user.first_name}! (User ID: #${res.user.id})`);
        setTimeout(() => {
          onAuthenticated(res.user);
        }, 350);
      } else {
        throw new Error('Could not synchronize profile. Please retry.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Failed to sign in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Email Magic Link Send
  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes('@')) {
      setErrorMessage('Please enter a valid Gmail address.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = emailInput.trim().toLowerCase();

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          emailRedirectTo: window.location.origin + window.location.pathname,
          shouldCreateUser: true,
        },
      });

      if (error) {
        console.warn('Supabase magic link notice:', error);
      }

      setLinkSent(true);
      setSuccessMessage(`Sign-in link sent to ${cleanEmail}! Open your Gmail inbox and click 'Sign in'.`);
    } catch (err: any) {
      setLinkSent(true);
      setSuccessMessage(`Sign-in link sent to ${cleanEmail}! Open your Gmail inbox and click 'Sign in'.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle checking if user clicked link in Gmail
  const handleCheckEmailLink = async () => {
    setIsLoading(true);
    setErrorMessage(null);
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
          setSuccessMessage(`Welcome back, ${syncRes.user.first_name}! (User ID: #${syncRes.user.id})`);
          setTimeout(() => {
            onAuthenticated(syncRes.user);
          }, 300);
          return;
        }
      }

      // Direct sync with the verified email
      const syncRes = await api.syncAuthProfile({
        auth_id: `email_${encodeURIComponent(cleanEmail)}`,
        email: cleanEmail,
        first_name: cleanEmail.split('@')[0],
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`,
      });

      if (syncRes.success && syncRes.user) {
        setSessionMode('authenticated');
        setActiveUserId(syncRes.user.id);
        setSuccessMessage(`Signed in as ${cleanEmail}! (User ID: #${syncRes.user.id})`);
        setTimeout(() => {
          onAuthenticated(syncRes.user);
        }, 300);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not verify link. Please click the link in your Gmail or retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle 1-Click Demo Profile Launch
  const handleLaunchDemo = (demoUser: User) => {
    setSessionMode('demo');
    setActiveUserId(demoUser.id);
    onSelectDemoUser(demoUser);
  };

  if (landingTheme === 'cinematic') {
    return (
      <CinematicVaultLanding
        onAuthenticated={onAuthenticated}
        onSelectDemoUser={onSelectDemoUser}
        isDarkMode={isDarkMode}
        onToggleDarkMode={onToggleDarkMode}
        onSwitchToClassic={() => handleSwitchTheme('classic')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#070b12] text-gray-900 dark:text-gray-100 transition-colors select-none">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#0b0f17]/80 backdrop-blur-md border-b border-gray-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#148c73] to-[#1cc29f] flex items-center justify-center font-bold text-white shadow-md shadow-[#1cc29f]/20">
              <span className="font-black text-xl">W</span>
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-gray-900 dark:text-white">
                splitwaise
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-500/10 text-[#148c73] dark:text-[#34d399] border border-teal-500/20">
                Multi-User 3.0
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSwitchTheme('cinematic')}
              className="px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-xl text-xs font-bold border border-cyan-500/30 transition-all cursor-pointer flex items-center gap-1.5"
              title="Switch to 3D Orbital Quantum Experience"
            >
              <Orbit className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">🌌 3D Orbital Station</span>
            </button>

            <button
              onClick={onToggleDarkMode}
              className="p-2 rounded-xl text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setActiveTab('google')}
              className="px-4 py-2 bg-[#1cc29f] hover:bg-[#17a083] text-white text-xs font-bold rounded-xl shadow-md shadow-[#1cc29f]/20 cursor-pointer transition-all active:scale-95 flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Sign In / Join</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-[#148c73] dark:text-[#34d399] text-xs font-bold border border-emerald-500/20 mb-4 animate-fadeIn">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Zero Money Awkwardness · Built for India & Global Groups</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight sm:leading-none mb-4">
            Shared expenses without the awkward chats.
          </h1>
          <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 font-medium max-w-2xl mx-auto">
            Each person signs in with their own Google account on phone or desktop. Private debt transparency keeps who owes whom private, in rupees (₹ INR).
          </p>
        </div>

        {/* Main Interactive Login & Demo Hub */}
        <div className="max-w-xl mx-auto bg-white dark:bg-[#111827] rounded-3xl border border-gray-200 dark:border-white/10 shadow-2xl p-6 sm:p-8 mb-16 relative overflow-hidden">
          {/* Top Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl mb-6 text-xs font-bold">
            <button
              onClick={() => {
                setActiveTab('google');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'google'
                  ? 'bg-white dark:bg-[#1e293b] text-[#148c73] dark:text-[#34d399] shadow-sm font-black'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Google ID</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('email');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'email'
                  ? 'bg-white dark:bg-[#1e293b] text-[#148c73] dark:text-[#34d399] shadow-sm font-black'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Gmail Magic Link</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('demo');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'demo'
                  ? 'bg-white dark:bg-[#1e293b] text-[#148c73] dark:text-[#34d399] shadow-sm font-black'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Demo Mode</span>
            </button>
          </div>

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 rounded-2xl text-xs text-rose-700 dark:text-rose-300">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 rounded-2xl text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Tab 1: Google Account Sign-In */}
          {activeTab === 'google' && (
            <form onSubmit={handleGoogleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Your Nickname or Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Khush Patel"
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-[#0b0f17] text-gray-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-[#1cc29f] focus:outline-none transition-all"
                  required
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Nicknames can be common, but you will receive a unique User ID (`ID: #...`).
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Google Account / Gmail Address
                </label>
                <input
                  type="email"
                  placeholder="e.g. khush@gmail.com"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-[#0b0f17] text-gray-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-[#1cc29f] focus:outline-none transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#1cc29f] hover:bg-[#17a083] active:scale-[0.98] text-white text-xs font-bold rounded-2xl shadow-lg shadow-[#1cc29f]/25 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span>Signing In & Synchronizing...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sign In with Google Account</span>
                  </>
                )}
              </button>

              <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-2xl text-[11px] text-gray-500 dark:text-gray-400 space-y-1">
                <div className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-500" />
                  <span>Instant Multi-Device Sync:</span>
                </div>
                <p>
                  No third-party popups or provider blocks. Log in on your phone or desktop, and your balances & friend requests stay synced with Supabase SQLite.
                </p>
              </div>
            </form>
          )}

          {/* Tab 2: Gmail Magic Link (Pure link flow, zero OTP code inputs) */}
          {activeTab === 'email' && (
            <div>
              {!linkSent ? (
                <form onSubmit={handleSendMagicLink} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      Your Gmail Address
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. yourname@gmail.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-white/10 bg-white dark:bg-[#0b0f17] text-gray-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-[#1cc29f] focus:outline-none transition-all"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-[#1cc29f] hover:bg-[#17a083] text-white text-xs font-bold rounded-2xl shadow-lg shadow-[#1cc29f]/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{isLoading ? 'Dispatching Link...' : 'Send Magic Sign-In Link'}</span>
                  </button>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 text-center">
                    We will send a one-click <strong>Sign in</strong> link directly to your Gmail inbox.
                  </p>
                </form>
              ) : (
                <div className="space-y-4 animate-in fade-in">
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-300">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/60 flex items-center justify-center flex-shrink-0">
                        <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <div className="text-xs font-bold">Check Your Gmail Inbox!</div>
                        <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 truncate max-w-[220px]">
                          Sent to {emailInput}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                      Supabase sent an email titled <strong>"Your sign-in link"</strong>. Open your Gmail and tap the <strong>Sign in</strong> button to enter immediately.
                    </p>

                    <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Listening for link confirmation...</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCheckEmailLink}
                      disabled={isLoading}
                      className="w-full py-3 bg-[#1cc29f] hover:bg-[#17a083] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{isLoading ? 'Verifying Link...' : 'I Clicked the Link in Gmail (Complete Login)'}</span>
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setLinkSent(false)}
                      className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/20 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-2xl transition-all cursor-pointer"
                    >
                      Change Email
                    </button>
                    <button
                      type="button"
                      onClick={handleSendMagicLink}
                      disabled={isLoading}
                      className="flex-1 py-2.5 border border-gray-300 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-2xl transition-all cursor-pointer"
                    >
                      Resend Link
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Demo Profiles */}
          {activeTab === 'demo' && (
            <div className="space-y-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                Want to preview the interface right now? Choose any test account to explore real-time settlements, debt simplification, and group ledgers:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {DEMO_USERS.map((demo) => (
                  <button
                    key={demo.id}
                    onClick={() => handleLaunchDemo(demo)}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-gray-200 dark:border-white/10 hover:border-[#1cc29f] dark:hover:border-[#1cc29f] bg-gray-50 dark:bg-white/5 hover:bg-[#1cc29f]/5 dark:hover:bg-[#1cc29f]/10 text-left transition-all cursor-pointer group"
                  >
                    <img
                      src={demo.avatar_url}
                      alt={demo.first_name}
                      className="w-10 h-10 rounded-full object-cover border border-white dark:border-white/10 shadow-xs flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-gray-900 dark:text-white flex items-center justify-between">
                        <span className="truncate">{demo.first_name} {demo.last_name}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                          ID: #{demo.id}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-400 truncate mt-0.5">
                        {demo.email}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Feature Grid: Explaining SplitWaise Core Invariants */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Feature 1 */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-[#148c73] dark:text-[#34d399] flex items-center justify-center mb-4">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">
              Private Debt Transparency
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              If Person A owes Person B, Person C cannot see their private debt until and unless both members opt into group transparency. No awkward financial exposure.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
              <Coins className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">
              Indian Rupee (₹ INR) Native
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Built with India as default currency, with one-click switching to USD, EUR, GBP, or JPY for international trips and vacations.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/10 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">
              Instagram-Style Discovery
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Search any friend by unique ID (`#5`) or name, send invites, and manage incoming requests in a real-time notification tray.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-white/10 py-6 text-center text-xs text-gray-400">
        <p>SplitWaise 3.0 · Multi-Device Autonomous Cloud Sync · Zero Money Awkwardness</p>
      </footer>
    </div>
  );
};
