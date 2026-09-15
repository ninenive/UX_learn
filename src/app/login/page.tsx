'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { LearnStore } from '@/lib/store';
import { 
  GraduationCap, 
  ArrowRight, 
  Mail, 
  KeyRound, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  RefreshCw,
  Sparkles
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'create' | 'login'>('create');
  
  // Create Account State
  const [googleLoading, setGoogleLoading] = useState(false);

  // Log In (Email + OTP) State
  const [email, setEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Cooldown countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Flow 1: Create Account with Google
  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    setErrorMsg(null);

    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setErrorMsg(error.message);
        setGoogleLoading(false);
      }
    } else {
      // Offline / Demo registration fallback
      const randomDemoEmail = `user_${Math.floor(1000 + Math.random() * 9000)}@learnadaptive.dev`;
      LearnStore.registerEmail(randomDemoEmail);
      LearnStore.loginWithEmail(randomDemoEmail, 'New Learner');
      router.push('/onboarding');
    }
  };

  // Flow 2: Step 1 - Send OTP to registered email
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    // Check if email is registered
    const isRegistered = LearnStore.isEmailRegistered(cleanEmail);
    if (!isRegistered) {
      setLoading(false);
      setErrorMsg('No account found with this email. Please switch to Create Account to sign up with Google.');
      return;
    }

    // Attempt Supabase OTP if active
    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        console.warn('Supabase OTP notice:', error.message);
      }
    }

    // Local OTP Dispatch
    const res = LearnStore.sendOtp(cleanEmail);
    setLoading(false);

    if (res.success) {
      setOtpSent(true);
      setResendCooldown(30);
      setInfoMsg(res.otp ? `${res.message} (Test Code: ${res.otp})` : res.message);
    } else {
      setErrorMsg(res.message);
    }
  };

  // Flow 2: Step 2 - Verify OTP & Sign In
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.length < 6) {
      setErrorMsg('Please enter the full 6-digit verification code.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    // Verify with Supabase if active
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: otpCode,
        type: 'email',
      });
      if (!error && data?.user) {
        LearnStore.loginWithEmail(cleanEmail);
        router.push(LearnStore.isAdmin(cleanEmail) ? '/admin' : '/dashboard');
        return;
      }
    }

    // Verify with LearnStore
    const verification = LearnStore.verifyOtp(cleanEmail, otpCode);
    setLoading(false);

    if (verification.success && verification.profile) {
      if (LearnStore.isAdmin(verification.profile)) {
        router.push('/admin');
      } else {
        router.push(verification.profile.experience_level ? '/dashboard' : '/onboarding');
      }
    } else {
      setErrorMsg(verification.message);
    }
  };

  const handleResendOtp = () => {
    if (resendCooldown > 0) return;
    setErrorMsg(null);
    const cleanEmail = email.trim().toLowerCase();
    const res = LearnStore.sendOtp(cleanEmail);
    if (res.success) {
      setResendCooldown(30);
      setInfoMsg(res.otp ? `New code sent: ${res.otp}` : res.message);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-10">
      <div className="glass-panel max-w-md w-full p-8 sm:p-10 rounded-3xl border border-white/10 shadow-2xl space-y-6 relative overflow-hidden">
        
        {/* Ambient Top Glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 mx-auto flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">LearnAdaptive</h1>
          <p className="text-xs text-slate-400">Adaptive Multimodal Learning & Assessment Platform</p>
        </div>

        {/* TWO-FLOW TAB TOGGLE */}
        <div className="flex rounded-2xl bg-[#0c0e1c] p-1 border border-white/10">
          <button
            type="button"
            onClick={() => {
              setActiveTab('create');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'create'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Account
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('login');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'login'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Log In
          </button>
        </div>

        {/* ERROR / NOTIFICATION BANNER */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs flex items-start gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-snug">{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-800/60 text-cyan-200 text-xs flex items-center gap-2 animate-in fade-in">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="leading-snug">{infoMsg}</span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* FLOW 1: CREATE ACCOUNT (Google OAuth Only) */}
        {/* ========================================================================= */}
        {activeTab === 'create' && (
          <div className="space-y-6 pt-2 animate-in fade-in duration-150">
            <p className="text-xs text-slate-300 text-center leading-relaxed">
              Create your account with Google to access personalized competency tracks and AI micro-assessments.
            </p>

            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={googleLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-xl shadow-white/5 transition flex items-center justify-center gap-3 transform active:scale-95 disabled:opacity-50"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Sign up with Google</span>
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* FLOW 2: LOG IN (Email + OTP, No Passwords) */}
        {/* ========================================================================= */}
        {activeTab === 'login' && (
          <div className="space-y-4 pt-2 animate-in fade-in duration-150">
            
            {!otpSent ? (
              /* STEP 1: Enter Registered Email */
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Registered Account Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#121528] border border-white/10 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !email}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition transform active:scale-95 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  <span>Send OTP</span>
                </button>
              </form>
            ) : (
              /* STEP 2: Enter 6-Digit OTP */
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Code sent to:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-indigo-300 font-semibold font-mono">{email}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode('');
                        setErrorMsg(null);
                        setInfoMsg(null);
                      }}
                      className="text-[10px] text-slate-400 hover:text-white underline ml-1"
                    >
                      Change
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Enter 6-Digit Verification Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={6}
                      required
                      autoFocus
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#121528] border border-white/10 text-center font-mono text-sm tracking-widest text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || otpCode.length < 6}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition transform active:scale-95 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>Verify & Sign In</span>
                </button>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    disabled={resendCooldown > 0}
                    onClick={handleResendOtp}
                    className="text-xs text-indigo-400 hover:text-indigo-300 disabled:text-slate-500 font-semibold transition"
                  >
                    {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                  </button>
                </div>
              </form>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
