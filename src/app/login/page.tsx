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
  Loader2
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
      setErrorMsg('No account found with this email. Switch to Create Account to sign up.');
      return;
    }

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

    const res = LearnStore.sendOtp(cleanEmail);
    setLoading(false);

    if (res.success) {
      setOtpSent(true);
      setResendCooldown(30);
      setInfoMsg(res.otp ? `Code sent to ${cleanEmail} (Test Code: ${res.otp})` : `Code sent to ${cleanEmail}`);
    } else {
      setErrorMsg(res.message);
    }
  };

  // Flow 2: Step 2 - Verify OTP & Sign In
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.length < 6) {
      setErrorMsg('Enter the 6-digit verification code.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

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
      setInfoMsg(res.otp ? `New code sent: ${res.otp}` : `New code sent.`);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 bg-[#0A0A0A]">
      <div className="max-w-sm w-full p-8 rounded-2xl bg-[#141414] border border-[#262626] space-y-6 text-[#F2F2F2]">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#1F1F1F] border border-[#333333] mx-auto flex items-center justify-center text-[#F2F2F2]">
            <GraduationCap className="w-6 h-6 stroke-[1.75]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#F2F2F2]">LearnAdaptive</h1>
        </div>

        {/* Tab Selector */}
        <div className="flex rounded-xl bg-[#0A0A0A] p-1 border border-[#262626]">
          <button
            type="button"
            onClick={() => {
              setActiveTab('create');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'create'
                ? 'bg-[#E8B923] text-[#0A0A0A]'
                : 'text-[#8A8A8A] hover:text-[#C4C4C4]'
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
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'login'
                ? 'bg-[#E8B923] text-[#0A0A0A]'
                : 'text-[#8A8A8A] hover:text-[#C4C4C4]'
            }`}
          >
            Log In
          </button>
        </div>

        {/* Inline Feedback Alerts */}
        {errorMsg && (
          <div className="p-3 rounded-lg bg-[#221515] border border-[#442222] text-[#E08080] text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-snug">{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="p-3 rounded-lg bg-[#1A1E14] border border-[#2E3B20] text-[#A8D880] text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-snug">{infoMsg}</span>
          </div>
        )}

        {/* Flow 1: Create Account */}
        {activeTab === 'create' && (
          <div className="space-y-4 pt-1">
            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={googleLoading}
              className="w-full py-3 px-4 rounded-xl bg-[#E8B923] hover:bg-[#D4A71B] text-[#0A0A0A] font-bold text-xs transition flex items-center justify-center gap-2.5 disabled:opacity-50"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#0A0A0A"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#0A0A0A"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#0A0A0A"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#0A0A0A"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Sign up with Google</span>
            </button>
          </div>
        )}

        {/* Flow 2: Log In */}
        {activeTab === 'login' && (
          <div className="space-y-4 pt-1">
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs text-[#C4C4C4] mb-1.5 font-medium">
                    Registered Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-[#2B2B2B] text-xs text-[#F2F2F2] placeholder-[#8A8A8A] focus:border-[#E8B923] focus:ring-1 focus:ring-[#E8B923] outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !email}
                  className="w-full py-2.5 rounded-xl bg-[#E8B923] hover:bg-[#D4A71B] text-[#0A0A0A] font-bold text-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" /> : null}
                  <span>Send OTP</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8A8A8A]">Sent to: {email}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpCode('');
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className="text-[#E8B923] hover:underline"
                  >
                    Change
                  </button>
                </div>

                <div>
                  <label className="block text-xs text-[#C4C4C4] mb-1.5 font-medium">
                    6-Digit Verification Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={6}
                      required
                      autoFocus
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-[#2B2B2B] text-center font-mono text-sm tracking-widest text-[#F2F2F2] placeholder-[#8A8A8A] focus:border-[#E8B923] focus:ring-1 focus:ring-[#E8B923] outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || otpCode.length < 6}
                  className="w-full py-2.5 rounded-xl bg-[#E8B923] hover:bg-[#D4A71B] text-[#0A0A0A] font-bold text-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" /> : null}
                  <span>Verify & Sign In</span>
                </button>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    disabled={resendCooldown > 0}
                    onClick={handleResendOtp}
                    className="text-xs text-[#8A8A8A] hover:text-[#F2F2F2] disabled:text-[#4A4A4A] transition"
                  >
                    {resendCooldown > 0 ? (
                      <span>Resend OTP in <span className="text-[#E8B923] font-mono">{resendCooldown}s</span></span>
                    ) : (
                      'Resend OTP'
                    )}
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
