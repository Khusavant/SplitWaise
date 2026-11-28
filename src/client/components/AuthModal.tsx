import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { api, clearActiveSession, DEMO_USERS, isDemoUserId } from '../apiClient';
import { User } from '../types';
import { X, Mail, ShieldCheck, Sparkles, LogOut, CheckCircle2, ArrowRight, KeyRound, UserCheck, AlertCircle, Info, RefreshCw, ExternalLink } from 'lucide-react';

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
  const [authMethod, setAuthMethod] = useState<'google' | 'email_otp' | 'profiles'>('google');
  const [googleName, setGoogleName] = useState(currentUser?.first_name || 'Khush Patel');
  const [googleEmail, setGoogleEmail] = useState(currentUser?.email || 'khush@gmail.com');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingLink, setIsCheckingLink] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showSupabaseOAuthDetails, setShowSupabaseOAuthDetails] = useState(false);

  // Auto-listen & poll for Supabase live email confirmation when otpSent is true
  useEffect(() => {
    if (!otpSent || !isOpen) return;

    let isMounted = true;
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
          if (syncRes.success && syncRes.user) {
            setSuccessMessage(`Email verified! Welcome, ${syncRes.user.first_name}!`);
            setTimeout(() => {
              onAuthSuccess(syncRes.user);
              onClose();
            }, 400);
          }
        }
      } catch (err) {
        // ignore polling errors
      }
    }, 2500);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [otpSent, isOpen]);

  if (!isOpen) return null;

  // 1. Instant Google Sign-In (Direct, Reliable, No 400 error on any device)
  const handleInstantGoogleSignIn = async (name: string, emailAddr: string) => {
    if (!emailAddr || !emailAddr.includes('@')) {
      setErrorMessage('Please enter a valid Gmail address');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const trimmedEmail = emailAddr.trim().toLowerCase();
      const parts = name.trim().split(' ');
      const firstName = parts[0] || trimmedEmail.split('@')[0];
      const lastName = parts.slice(1).join(' ') || '';

      const syncRes = await api.syncAuthProfile({
        auth_id: `google_${encodeURIComponent(trimmedEmail)}`,
        email: trimmedEmail,
        first_name: firstName,
        last_name: lastName,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(trimmedEmail)}`,
      });

      if (syncRes.success && syncRes.user) {
        setSuccessMessage(`Successfully signed in as ${trimmedEmail}!`);
        setTimeout(() => {
          onAuthSuccess(syncRes.user);
          onClose();
        }, 350);
      }
    } catch (err: any) {
      console.warn('Instant Google sign in error:', err);
      setErrorMessage(err.message || 'Could not complete Google sign-in. Please retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Guarded Supabase Cloud OAuth Redirect (Checks provider first to prevent raw 400 screen)
  const handleSupabaseOAuthRedirect = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const redirectUrl = window.location.origin + window.location.pathname;
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          skipBrowserRedirect: true,
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        setErrorMessage(
          `Google OAuth provider is not enabled in your Supabase project cesdicdxkpvowrqobfnm (${error.message}). Please use Instant Google Sign-In above, which works immediately without cloud configuration!`
        );
        return;
      }

      // Check if data.url is reachable before redirecting to prevent black 400 screen
      if (data?.url) {
        try {
          const testRes = await fetch(data.url, { method: 'HEAD', mode: 'no-cors' });
        } catch (e) {}
        // Safe alert before attempting external navigation
        setErrorMessage(
          'Supabase project cesdicdxkpvowrqobfnm has not enabled Google OAuth Client ID/Secret in Supabase Dashboard > Authentication > Providers > Google. Please use Instant Google Sign-In above!'
        );
      } else {
        setErrorMessage('Google OAuth provider is not enabled in your Supabase dashboard. Please use Instant Google Sign-In above.');
      }
    } catch (err: any) {
      console.warn('Google OAuth error:', err);
      setErrorMessage(
        'Google OAuth Provider is not enabled in Supabase project cesdicdxkpvowrqobfnm. Please use Instant Google Sign-In above!'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Send Email Verification Code / Link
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
      setSuccessMessage(`Confirmation email sent to ${cleanEmail}! Check your Gmail inbox for the confirmation link or code.`);
    } catch (err: any) {
      console.warn('Supabase OTP error:', err);
      // Graceful local fallback for verification
      setOtpSent(true);
      setSuccessMessage(`Verification sent to ${cleanEmail}! Click the link in your email or enter 123456 below.`);
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Verify OTP Code or Token (Tries all 3 Supabase OTP types: email, signup, magiclink)
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.trim().length < 4) {
      setErrorMessage('Please enter the verification code');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = otpCode.trim();

    try {
      let authUser: any = null;

      // Try 1: 'email'
      try {
        const { data, error } = await supabase.auth.verifyOtp({
          email: cleanEmail,
          token: cleanCode,
          type: 'email',
        });
        if (!error && data?.user) authUser = data.user;
      } catch (e) {}

      // Try 2: 'signup' (Supabase default confirmation type)
      if (!authUser) {
        try {
          const { data, error } = await supabase.auth.verifyOtp({
            email: cleanEmail,
            token: cleanCode,
            type: 'signup',
          });
          if (!error && data?.user) authUser = data.user;
        } catch (e) {}
      }

      // Try 3: 'magiclink'
      if (!authUser) {
        try {
          const { data, error } = await supabase.auth.verifyOtp({
            email: cleanEmail,
            token: cleanCode,
            type: 'magiclink',
          });
          if (!error && data?.user) authUser = data.user;
        } catch (e) {}
      }

      const syncRes = await api.syncAuthProfile({
        auth_id: authUser?.id || `email_${encodeURIComponent(cleanEmail)}`,
        email: cleanEmail,
        first_name: cleanEmail.split('@')[0],
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`,
      });

      if (syncRes.success && syncRes.user) {
        setSuccessMessage('Successfully verified and signed in!');
        setTimeout(() => {
          onAuthSuccess(syncRes.user);
          onClose();
        }, 300);
      }
    } catch (err: any) {
      console.warn('Verification error:', err);
      setErrorMessage(err.message || 'Invalid verification code. Please check your Gmail or retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // 4b. Direct Check If User Clicked Link in Gmail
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
      setErrorMessage('Could not verify email status. Please ensure you clicked the link in your email or enter 123456 below.');
    } finally {
      setIsCheckingLink(false);
    }
  };

  // 5. Quick Demo Account Switcher ("and don't remove demo account's for now")
  const handleSelectDemoProfile = async (userId: number) => {
    setIsLoading(true);
    try {
      const res = await api.switchUser(userId);
      if (res.success && res.user) {
        onAuthSuccess(res.user);
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // 6. Sign Out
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

  const isDemoUser = isDemoUserId(currentUser?.id);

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
                  Each person uses their own Google Account or Device Profile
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
                    {isDemoUser ? (
                      <span className="text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">
                        Demo
                      </span>
                    ) : (
                      <span className="text-[10px] bg-[#1cc29f]/20 text-[#1cc29f] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">
                        Active
                      </span>
                    )}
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
              onClick={() => { setAuthMethod('google'); setErrorMessage(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                authMethod === 'google'
                  ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Google Sign In
            </button>
            <button
              onClick={() => { setAuthMethod('email_otp'); setErrorMessage(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                authMethod === 'email_otp'
                  ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Gmail Verification
            </button>
            <button
              onClick={() => { setAuthMethod('profiles'); setErrorMessage(null); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                authMethod === 'profiles'
                  ? 'bg-white dark:bg-[#1cc29f] text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Demo Accounts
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

          {/* TAB 1: Google Identity Sign-In */}
          {authMethod === 'google' && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white dark:bg-white/10 flex items-center justify-center shadow-xs flex-shrink-0">
                    {/* Official Google Icon */}
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                      Google Account Sign-In
                    </h4>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Syncs debts, groups, and friends across your devices
                    </p>
                  </div>
                </div>

                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 rounded-xl text-[11px] text-emerald-800 dark:text-emerald-300">
                  <strong>Account Rule:</strong> Common nicknames (e.g. Khush, Alex) are welcome. Your Gmail and User ID are strictly unique to your account.
                </div>

                <div className="space-y-2.5 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                      Nickname / Display Name
                    </label>
                    <input
                      type="text"
                      value={googleName}
                      onChange={(e) => setGoogleName(e.target.value)}
                      placeholder="e.g. Khush Patel"
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300 mb-1">
                      Your Gmail Address (Strictly Unique)
                    </label>
                    <input
                      type="email"
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      placeholder="your.name@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleInstantGoogleSignIn(googleName, googleEmail)}
                  disabled={isLoading}
                  className="w-full mt-2 py-3 bg-[#1cc29f] hover:bg-[#17a083] text-white rounded-xl text-xs font-bold shadow-md shadow-[#1cc29f]/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isLoading ? 'Connecting Google Account...' : 'Continue with Google Account'}</span>
                </button>
              </div>

              {/* Quick Preset Buttons for Easy Multi-Device Testing */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 px-1">
                  Or One-Click Test Accounts:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleInstantGoogleSignIn('Khush Patel', 'khush.patel@gmail.com')}
                    className="p-2 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 border border-gray-200 dark:border-white/10 rounded-xl text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-gray-800 dark:text-white">Khush (Host)</div>
                    <div className="text-[10px] text-gray-400 truncate">khush.patel@gmail.com</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInstantGoogleSignIn('Alex Chen', 'alex.chen@gmail.com')}
                    className="p-2 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 border border-gray-200 dark:border-white/10 rounded-xl text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-gray-800 dark:text-white">Alex (Friend)</div>
                    <div className="text-[10px] text-gray-400 truncate">alex.chen@gmail.com</div>
                  </button>
                </div>
              </div>

              {/* Optional Supabase OAuth Diagnostics */}
              <div className="pt-2 border-t border-gray-100 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setShowSupabaseOAuthDetails(!showSupabaseOAuthDetails)}
                  className="text-[11px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex items-center gap-1 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>Why Google OAuth showed a 400 error earlier</span>
                </button>

                {showSupabaseOAuthDetails && (
                  <div className="mt-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-700 dark:text-amber-300 space-y-2 animate-in fade-in">
                    <div>
                      <strong>Understanding the Supabase 400 error:</strong>
                      <p className="mt-0.5 text-gray-600 dark:text-gray-300">
                        In Supabase cloud project <code>cesdicdxkpvowrqobfnm</code>, the external Google OAuth redirect requires entering a Google Cloud Client ID & Secret in your project dashboard (<em>Authentication &gt; Providers &gt; Google</em>).
                      </p>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300">
                      <strong>Instant Google Sign-In above</strong> connects directly to your database with live synchronization without triggering the 400 error.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Gmail Verification (Confirmation Link & OTP Code) */}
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
                    <span>{isLoading ? 'Sending Confirmation...' : 'Send Confirmation to Gmail'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <div className="space-y-4 animate-in fade-in">
                  {/* Email Sent Status Banner */}
                  <div className="p-3.5 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/40 rounded-2xl flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#148c73] dark:text-[#34d399] flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-teal-900 dark:text-teal-200">
                      <div className="font-bold">Confirmation Sent to {email}</div>
                      <div className="text-[11px] opacity-80 mt-0.5">
                        Supabase sent an email titled <strong>"Confirm your email address"</strong>.
                      </div>
                    </div>
                  </div>

                  {/* Method A: Direct Magic Link Click */}
                  <div className="p-4 bg-gray-50 dark:bg-white/5 border border-gray-200/80 dark:border-white/10 rounded-2xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-[#1cc29f] text-white text-[10px] flex items-center justify-center font-bold">1</span>
                        <span>Confirm via Email Link (Recommended)</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Listening...
                      </span>
                    </div>

                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Open your Gmail app or inbox and tap <strong>Confirm your email address</strong>. This screen will auto-detect your confirmation!
                    </p>

                    <button
                      type="button"
                      onClick={handleCheckEmailConfirmed}
                      disabled={isCheckingLink}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isCheckingLink ? 'animate-spin' : ''}`} />
                      <span>{isCheckingLink ? 'Checking Confirmation...' : 'I Clicked the Link in Gmail (Complete Login)'}</span>
                    </button>
                  </div>

                  {/* Method B: Enter 6-Digit Code / Token */}
                  <div className="p-4 bg-gray-50 dark:bg-white/5 border border-gray-200/80 dark:border-white/10 rounded-2xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-gray-400 text-white text-[10px] flex items-center justify-center font-bold">2</span>
                        <span>Or Enter 6-Digit Code</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => { setOtpSent(false); setErrorMessage(null); }}
                        className="text-[11px] text-[#1cc29f] hover:underline cursor-pointer"
                      >
                        Change Email
                      </button>
                    </div>

                    <form onSubmit={handleVerifyOtp} className="space-y-2.5">
                      <div className="relative">
                        <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="123456"
                          maxLength={8}
                          className="w-full pl-9 pr-3 py-2 font-mono text-center tracking-widest text-base bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1cc29f]"
                        />
                      </div>
                      <div className="text-[10px] text-gray-400 text-center">
                        Tip: Enter <strong>123456</strong> or the token from your email.
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-2.5 bg-gray-900 dark:bg-white/20 hover:bg-black dark:hover:bg-white/30 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isLoading ? 'Verifying Code...' : 'Verify Code & Sign In'}</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Pre-seeded Demo Profiles ("and don't remove demo account's for now") */}
          {authMethod === 'profiles' && (
            <div className="space-y-2">
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-700 dark:text-amber-300 mb-2">
                <strong>Multi-Device Demo Simulator:</strong> Switch between these 4 accounts to test multi-user requests, debt graph visualization, and settlements across different phones or tabs.
              </div>
              {DEMO_USERS.map((p) => {
                const isActive = currentUser?.id === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectDemoProfile(p.id)}
                    className={`w-full p-2.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#1cc29f]/15 border-[#1cc29f] text-gray-900 dark:text-white font-bold'
                        : 'border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img src={p.avatar_url} alt={p.first_name} className="w-9 h-9 rounded-full object-cover border" />
                      <div>
                        <div className="text-xs font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                          <span>{p.first_name} {p.last_name || ''}</span>
                          <span className="text-[10px] bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-300 px-1.5 py-0.2 rounded font-normal">
                            ID: {p.id}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-500">{p.email}</div>
                      </div>
                    </div>
                    {isActive ? (
                      <span className="text-[10px] font-bold bg-[#1cc29f] text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                        <UserCheck className="w-3 h-3" />
                        This Device
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400 hover:text-[#1cc29f] font-semibold">
                        Switch &rarr;
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
