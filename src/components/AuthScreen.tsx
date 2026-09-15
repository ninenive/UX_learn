'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LearnStore } from '@/lib/store';
import { 
  GraduationCap, 
  Mail, 
  User, 
  AlertCircle,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function AuthScreen() {
  const router = useRouter();

  // Step state: 'email' (Step 1) | 'new_user_name' (Step 2 only for new emails)
  const [step, setStep] = useState<'email' | 'new_user_name'>('email');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 1: Upfront Email Submission
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    // Check if email already exists in system
    const isExistingUser = LearnStore.isEmailRegistered(cleanEmail);

    if (isExistingUser) {
      // EXISTING USER: Directly log in and navigate to their account dashboard / admin
      const profile = LearnStore.loginWithEmail(cleanEmail);
      setLoading(false);

      if (LearnStore.isAdmin(profile)) {
        router.push('/admin');
      } else {
        router.push(profile.experience_level ? '/dashboard' : '/onboarding');
      }
    } else {
      // NEW USER: Transition to step 2 to collect their name
      setLoading(false);
      setStep('new_user_name');
    }
  };

  // Step 2: New User Account Creation with Name
  const handleNewUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();

    if (!cleanName) {
      setErrorMsg('Please enter your full name to create your account.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    // Register user and log them in
    LearnStore.registerEmail(cleanEmail);
    const profile = LearnStore.loginWithEmail(cleanEmail, cleanName);
    setLoading(false);

    if (LearnStore.isAdmin(profile)) {
      router.push('/admin');
    } else {
      router.push('/onboarding');
    }
  };

  const handleBackToEmail = () => {
    setStep('email');
    setErrorMsg(null);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 bg-[#0A0A0A]">
      <div className="max-w-sm w-full p-8 rounded-2xl bg-[#141414] border border-[#262626] space-y-6 text-[#F2F2F2] shadow-2xl">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#1F1F1F] border border-[#333333] mx-auto flex items-center justify-center text-[#F2F2F2]">
            <GraduationCap className="w-6 h-6 stroke-[1.75]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#F2F2F2]">LearnYouX</h1>
          <p className="text-xs text-[#8A8A8A]">
            {step === 'email' 
              ? 'Enter your email to sign in or get started' 
              : 'Welcome! Tell us your name to create your account'}
          </p>
        </div>

        {/* Inline Error Alerts */}
        {errorMsg && (
          <div className="p-3 rounded-lg bg-[#221515] border border-[#442222] text-[#E08080] text-xs flex items-start gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-snug">{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: Upfront Email Input */}
        {step === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-4 pt-1">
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
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-[#2B2B2B] text-xs text-[#F2F2F2] placeholder-[#8A8A8A] focus:border-[#E8B923] focus:ring-1 focus:ring-[#E8B923] outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email}
              className="w-full py-2.5 rounded-xl bg-[#E8B923] hover:bg-[#D4A71B] text-[#0A0A0A] font-bold text-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" />
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: New User Name Collection */}
        {step === 'new_user_name' && (
          <form onSubmit={handleNewUserSubmit} className="space-y-4 pt-1 animate-in fade-in">
            
            {/* Email info with Change button */}
            <div className="flex items-center justify-between text-xs pb-2 border-b border-[#262626]">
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

            {/* Name Input */}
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
                  placeholder="e.g. Deepesh Sharma"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-[#2B2B2B] text-xs text-[#F2F2F2] placeholder-[#8A8A8A] focus:border-[#E8B923] focus:ring-1 focus:ring-[#E8B923] outline-none transition"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !fullName.trim()}
              className="w-full py-2.5 rounded-xl bg-[#E8B923] hover:bg-[#D4A71B] text-[#0A0A0A] font-bold text-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" />
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Create Account & Continue</span>
                </>
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
