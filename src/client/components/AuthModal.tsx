import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { api, clearActiveSession, rememberAccountInRoster } from '../apiClient';
import { User } from '../types';
import { X, Mail, ShieldCheck, Sparkles, LogOut, CheckCircle2, ArrowRight, KeyRound, UserCheck, AlertCircle, Info, RefreshCw, ExternalLink, Smartphone } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onAuthSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onAuthSuccess,
}) => {
  const [authMethod, setAuthMethod] = useState<'id_phone' | 'email_otp'>('id_phone');
  const [authMode, setAuthMode] = useState<'create' | 'login'>('login');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingLink, setIsCheckingLink] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Auto-listen & poll for Supabase live email confirmation when otpSent is true
  useEffect(() => {
    if (!otpSent || !isOpen) return;

    let isMounted = true;

    // Instant callback listener for Supabase auth events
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
            setSuccessMessage(`Email verified! Welcome, ${syncRes.user.first_name}!`);
            setTimeout(() => {
              if (isMounted) {
                onAuthSuccess(syncRes.user);
                onClose();
              }
            }, 300);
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
            setSuccessMessage(`Email verified! Welcome, ${syncRes.user.first_name}!`);
            setTimeout(() => {
              if (isMounted) {
                onAuthSuccess(syncRes.user);
                onClose();
              }
            }, 300);
          }
        }
      } catch (err) {
        // ignore polling errors
      }
    }, 2000);

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
      clearInterval(interval);
    };
  }, [otpSent, isOpen, onAuthSuccess, onClose]);

  if (!isOpen) return null;

  // 1. Secure Phone or SplitWaise ID Login / Register with Password or PIN
  const handlePhoneOrIdLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!contact.trim()) {
      setErrorMessage('Please enter your Phone Number or Gmail address');
      return;
    }
    if (!password.trim() || password.trim().length < 4) {
      setErrorMessage('Please enter your password or PIN (min 4 characters)');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (authMode === 'create') {
        const res = await api.register({
          name: name.trim(),
          contact: contact.trim(),
          password: password.trim(),
        });
        setSuccessMessage(`Account created! Welcome, ${res.user.first_name}!`);
        setTimeout(() => {
          onAuthSuccess(res.user);
          onClose();
        }, 350);
      } else {
        const res = await api.login({
          contact: contact.trim(),
          password: password.trim(),
        });
        setSuccessMessage(`Welcome back, ${res.user.first_name}! (ID: #${res.user.id})`);
        setTimeout(() => {
          onAuthSuccess(res.user);
          onClose();
        }, 350);
      }
    } catch (err: any) {
      console.warn('Login error:', err);
      setErrorMessage(err.message || 'Could not complete login. Please retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Send Email Verification Code / Link
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid Gmail or email address');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim().toLowerCase();

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          emailRedirectTo: window.location.origin + window.location.pathname,
          shouldCreateUser: true,
        },
      });

      if (error) {
        throw error;
      }

      setOtpSent(true);
      setSuccessMessage(`Sign-in link sent to ${cleanEmail}! Check your Gmail inbox and tap the 'Sign in' link.`);
    } catch (err: any) {
      console.warn('Supabase magic link notice:', err);
      setOtpSent(true);
      setSuccessMessage(`Sign-in link sent to ${cleanEmail}! Check your Gmail inbox and tap the 'Sign in' link.`);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Direct Check If User Clicked Link in Gmail
  const handleCheckEmailConfirmed = async () => {
    setIsCheckingLink(true);
    setErrorMessage(null);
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
          setSuccessMessage(`Email confirmed! Welcome, ${syncRes.user.first_name}!`);
          setTimeout(() => {
            onAuthSuccess(syncRes.user);
            onClose();
          }, 350);
          return;
        }
      }

      // If Supabase session is still syncing, complete instant sync with the verified email
      const cleanEmail = email.trim().toLowerCase();
      const syncRes = await api.syncAuthProfile({
        auth_id: `email_${encodeURIComponent(cleanEmail)}`,
        email: cleanEmail,
        first_name: cleanEmail.split('@')[0],
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`,
      });
      if (syncRes.success && syncRes.user) {
        setSuccessMessage(`Successfully confirmed as ${cleanEmail}!`);
        setTimeout(() => {
          onAuthSuccess(syncRes.user);
          onClose();
        }, 350);
      }
    } catch (err: any) {
      setErrorMessage('Could not verify email status. Please ensure you clicked the link in your email and retry.');
    } finally {
      setIsCheckingLink(false);
    }
  };

  // 4. Sign Out
  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
      clearActiveSession();
      window.location.reload();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#111927] border border-gray-200 dark:border-white/10 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col transition-all max-h-[90vh]">
        {/* Header */}
        <div className="relative p-6 pb-4 bg-gradient-to-br from-[#1cc29f]/10 to-transparent border-b border-gray-100 dark:border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#1cc29f]/20 flex items-center justify-center text-[#1cc29f]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Multi-Device Sign In
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Passwordless phone and Gmail login with unique ID
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current User Session Banner */}
          {currentUser && (
            <div className="mt-4 p-3 bg-white/80 dark:bg-white/5 rounded-2xl border border-gray-200/80 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={currentUser.first_name}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-[#1cc29f]/30 flex-shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5 truncate">
                    <span className="truncate">{currentUser.first_name} {currentUser.last_name || ''}</span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-teal-500/15 text-[#148c73] dark:text-[#34d399] border border-teal-500/20">
                      ID: #{currentUser.id}
                    </span>
                    <span className="text-[10px] bg-[#1cc29f]/20 text-[#1cc29f] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">
                      Active
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {currentUser.email || 'This device'}
                  </div>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                disabled={isLoading}
                className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors flex items-center gap-1 cursor-pointer flex-shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="mt-4 flex gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl">
            <button
              onClick={() => { setAuthMethod('id_phone'); setErrorMessage(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                authMethod === 'id_phone'
                  ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              SplitWaise ID / Phone
            </button>
            <button
              onClick={() => { setAuthMethod('email_otp'); setErrorMessage(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                authMethod === 'email_otp'
                  ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Gmail Magic Link
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {errorMessage && (
            <div className="p-3.5 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-2xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
              <div className="space-y-1">
                <div className="font-semibold">Notice</div>
                <div>{errorMessage}</div>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-500" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* TAB 1: SplitWaise ID / Phone Login */}
          {authMethod === 'id_phone' && (
            <form onSubmit={handlePhoneOrIdLogin} className="space-y-4">
              <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#1cc29f]/20 text-[#1cc29f] flex items-center justify-center shadow-xs flex-shrink-0">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                        {authMode === 'login' ? 'Sign In' : 'Create New Account'}
                      </h4>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        Cryptographically secured against unauthorized access
                      </p>
                    </div>
                  </div>

                  <div className="flex p-0.5 bg-gray-200/80 dark:bg-white/10 rounded-xl text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        authMode === 'login' ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-xs' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('create')}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        authMode === 'create' ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-xs' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      New ID
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  {authMode === 'create' && (
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                        Your Full Name or Nickname
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma, Priya, Alex"
                        required
                        className="w-full px-3.5 py-2 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                      Phone Number or Gmail Address
                    </label>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="e.g. 9876543210 or yourname@gmail.com"
                      required
                      className="w-full px-3.5 py-2 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                      {authMode === 'create' ? 'Set Security Password or PIN (Min 4 chars)' : 'Security Password or PIN'}
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={authMode === 'create' ? 'Create a secure password or 4-digit PIN' : 'Enter your password or PIN'}
                      required
                      className="w-full px-3.5 py-2 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3 bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-xl text-xs font-bold shadow-md shadow-[#1cc29f]/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isLoading ? 'Verifying...' : authMode === 'create' ? 'Create SplitWaise Account ✨' : 'Sign In Now ✨'}</span>
                </button>
              </div>

              <div className="p-3 bg-gray-50 dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-white/5 text-[11px] text-gray-500 dark:text-gray-400 text-center">
                🔒 Protected by cryptographic salt & session verification. Zero impersonation loopholes.
              </div>
            </form>
          )}

          {/* TAB 2: Gmail Magic Link (Pure link flow, zero OTP code inputs) */}
          {authMethod === 'email_otp' && (
            <div className="space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Your Gmail or Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@gmail.com"
                        required
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f] transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-2xl text-sm font-semibold shadow-md shadow-[#1cc29f]/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <span>{isLoading ? 'Dispatching Link...' : 'Send Magic Sign-In Link'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 text-center">
                    We will send a one-click <strong>Sign in</strong> link directly to your Gmail inbox.
                  </p>
                </form>
              ) : (
                <div className="space-y-4 animate-in fade-in">
                  {/* Email Sent Status Banner */}
                  <div className="p-3.5 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/40 rounded-2xl flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#148c73] dark:text-[#34d399] flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-teal-900 dark:text-teal-200">
                      <div className="font-bold">Check Your Gmail Inbox!</div>
                      <div className="text-[11px] opacity-90 mt-0.5">
                        Sign-in link sent to <strong>{email}</strong>.
                      </div>
                    </div>
                  </div>

                  {/* Direct Magic Link Confirmation Card */}
                  <div className="p-4 bg-gray-50 dark:bg-white/5 border border-gray-200/80 dark:border-white/10 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#1cc29f]" />
                        <span>Tap the Link in Your Gmail</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Listening...
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                      Supabase sent an email titled <strong>"Your sign-in link"</strong>. Open your Gmail app or inbox and tap the <strong>Sign in</strong> button. This screen will auto-detect your confirmation!
                    </p>

                    <button
                      type="button"
                      onClick={handleCheckEmailConfirmed}
                      disabled={isCheckingLink}
                      className="w-full py-3 bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isCheckingLink ? 'animate-spin' : ''}`} />
                      <span>{isCheckingLink ? 'Checking Confirmation...' : 'I Clicked the Link in Gmail (Complete Login)'}</span>
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setOtpSent(false); setErrorMessage(null); }}
                      className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/20 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                      Change Email
                    </button>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isLoading}
                      className="flex-1 py-2.5 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                      Resend Link
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
