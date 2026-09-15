'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { LearnStore } from '@/lib/store';
import { 
  GraduationCap, 
  Mail, 
  User, 
  KeyRound, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  ArrowLeft
} from 'lucide-react';

export default function AuthScreen() {
  const router = useRouter();

  // Step state: 'email' (Step 1 upfront) | 'verify' (Step 2 OTP & optional name)
  const [step, setStep] = useState<'email' | 'verify'>('email');
  
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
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

  // Step 1: Upfront Email Submission -> Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    // Check if new user or existing
    const isRegistered = LearnStore.isEmailRegistered(cleanEmail);
    setIsNewUser(!isRegistered);

    // Supabase OTP trigger if client configured
    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          emailRedirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback`,
        },
      });
      if (error) {
        console.warn('Supabase OTP notice:', error.message);
      }
    }

    const res = LearnStore.sendOtp(cleanEmail);

    // Trigger email API route
    try {
      const apiResponse = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          otp: res.otp,
          isNewUser: !isRegistered,
        }),
      });
      const data = await apiResponse.json();
      setLoading(false);

      if (res.success) {
        setStep('verify');
        setResendCooldown(30);
        if (data.method === 'resend' || data.method === 'smtp') {
          setInfoMsg(`Verification code emailed to ${cleanEmail}. Check your inbox!`);
        } else {
          setInfoMsg(
            res.otp 
              ? `Verification code generated for ${cleanEmail} (Test Code: ${res.otp})` 
              : `Verification code sent to ${cleanEmail}`
          );
        }
      } else {
        setErrorMsg(res.message);
      }
    } catch {
      setLoading(false);
      if (res.success) {
        setStep('verify');
        setResendCooldown(30);
        setInfoMsg(`Verification code generated for ${cleanEmail} (Test Code: ${res.otp})`);
      }
    }
  };

  // Step 2: Verify OTP & Log In or Create Account
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (isNewUser && !fullName.trim()) {
      setErrorMsg('Please enter your full name to create your account.');
      return;
    }

    if (!otpCode || otpCode.length < 6) {
      setErrorMsg('Please enter the 6-digit verification code.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: otpCode,
        type: 'email',
      });
      if (!error && data?.user) {
        const prof = LearnStore.loginWithEmail(cleanEmail, fullName.trim() || undefined);
        if (LearnStore.isAdmin(prof)) {
          router.push('/admin');
        } else {
          router.push(prof.experience_level ? '/dashboard' : '/onboarding');
        }
        return;
      }
    }

    const verification = LearnStore.verifyOtp(cleanEmail, otpCode, fullName.trim() || undefined);
    setLoading(false);

    if (verification.success && verification.profile) {
      const profile = verification.profile;
      if (LearnStore.isAdmin(profile)) {
        router.push('/admin');
      } else if (profile.experience_level) {
        router.push('/dashboard');
      } else {
        router.push('/onboarding');
      }
    } else {
      setErrorMsg(verification.message);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setErrorMsg(null);
    const cleanEmail = email.trim().toLowerCase();
    const res = LearnStore.sendOtp(cleanEmail);
    if (res.success) {
      setResendCooldown(30);
      try {
        const apiResponse = await fetch('/api/auth/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: cleanEmail,
            otp: res.otp,
            isNewUser,
          }),
        });
        const data = await apiResponse.json();
        if (data.method === 'resend' || data.method === 'smtp') {
          setInfoMsg(`New code emailed to ${cleanEmail}. Check your inbox!`);
        } else {
          setInfoMsg(res.otp ? `New code generated: ${res.otp}` : `New code sent to ${cleanEmail}`);
        }
      } catch {
        setInfoMsg(res.otp ? `New code generated: ${res.otp}` : `New code sent to ${cleanEmail}`);
      }
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleBackToEmail = () => {
    setStep('email');
    setOtpCode('');
    setErrorMsg(null);
    setInfoMsg(null);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 bg-[#0A0A0A]">
      <div className="max-w-sm w-full p-8 rounded-2xl bg-[#141414] border border-[#262626] space-y-6 text-[#F2F2F2] shadow-xl">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#1F1F1F] border border-[#333333] mx-auto flex items-center justify-center text-[#F2F2F2]">
            <GraduationCap className="w-6 h-6 stroke-[1.75]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#F2F2F2]">LearnYouX</h1>
          <p className="text-xs text-[#8A8A8A]">
            {step === 'email' 
              ? 'Enter your email to continue' 
              : isNewUser 
                ? 'Complete your profile to create account' 
                : 'Enter verification code to sign in'}
          </p>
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

        {/* STEP 1: Upfront Email Input */}
        {step === 'email' && (
          <form onSubmit={handleSendOtp} className="space-y-4 pt-1">
            <div>
              <label className="block text-xs text-[#C4C4C4] mb-1.5 font-medium">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoFocus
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
        )}

        {/* STEP 2: Verification (Existing User OTP or New User Name + OTP) */}
        {step === 'verify' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4 pt-1">
            
            {/* Target Email Info & Back Action */}
            <div className="flex items-center justify-between text-xs pb-1 border-b border-[#262626]">
              <div className="flex items-center gap-1.5 text-[#8A8A8A] truncate max-w-[200px]">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{email}</span>
              </div>
              <button
                type="button"
                onClick={handleBackToEmail}
                className="text-[#E8B923] hover:underline flex items-center gap-1 text-[11px]"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Change</span>
              </button>
            </div>

            {/* If New User: Ask for Full Name */}
            {isNewUser && (
              <div>
                <label className="block text-xs text-[#C4C4C4] mb-1.5 font-medium">
                  Your Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    autoFocus
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Alex Morgan"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-[#2B2B2B] text-xs text-[#F2F2F2] placeholder-[#8A8A8A] focus:border-[#E8B923] focus:ring-1 focus:ring-[#E8B923] outline-none"
                  />
                </div>
              </div>
            )}

            {/* OTP Code Input */}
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
                  autoFocus={!isNewUser}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-[#2B2B2B] text-center font-mono text-sm tracking-widest text-[#F2F2F2] placeholder-[#8A8A8A] focus:border-[#E8B923] focus:ring-1 focus:ring-[#E8B923] outline-none"
                />
              </div>
            </div>

            {/* CTA Button */}
            <button
              type="submit"
              disabled={loading || otpCode.length < 6 || (isNewUser && !fullName.trim())}
              className="w-full py-2.5 rounded-xl bg-[#E8B923] hover:bg-[#D4A71B] text-[#0A0A0A] font-bold text-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" /> : null}
              <span>{isNewUser ? 'Create Account & Continue' : 'Verify & Sign In'}</span>
            </button>

            {/* Resend Cooldown Link */}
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
    </div>
  );
}
