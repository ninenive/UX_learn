'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LearnStore } from '@/lib/store';
import { createClient } from '@/lib/supabase/client';
import { Profile, ExperienceLevel, ADMIN_EMAIL } from '@/lib/types';
import { 
  User, 
  Mail, 
  Shield, 
  Award, 
  BookOpen, 
  LogOut, 
  KeyRound, 
  CheckCircle2, 
  Sparkles, 
  Layers, 
  Edit3, 
  Save, 
  UserCheck, 
  ArrowRight,
  TrendingUp,
  Flame,
  ShieldCheck
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('intermediate');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [stats, setStats] = useState({ completed: 0, total: 6, avgScore: 0, completedModules: [] as any[] });

  const loadProfile = () => {
    const p = LearnStore.getProfile();
    setProfile(p);
    setFullName(p?.full_name || '');
    setAvatarUrl(p?.avatar_url || '');
    setExperienceLevel(p?.experience_level || 'intermediate');

    const progressList = LearnStore.getAllProgress();
    const modules = LearnStore.getModules();
    const completed = progressList.filter((pr) => pr.status === 'completed' && pr.score >= 80);
    const avg = completed.length > 0 
      ? Math.round(completed.reduce((acc, curr) => acc + curr.score, 0) / completed.length) 
      : 0;

    const completedDetails = completed.map((c) => {
      const mod = modules.find((m) => m.id === c.module_id);
      return {
        ...c,
        title: mod?.title || 'Unknown Module',
        difficulty: mod?.difficulty || 'intermediate',
      };
    });

    setStats({
      completed: completed.length,
      total: modules.length,
      avgScore: avg,
      completedModules: completedDetails,
    });
  };

  useEffect(() => {
    loadProfile();
    window.addEventListener('learnadaptive_storage_updated', loadProfile);
    return () => window.removeEventListener('learnadaptive_storage_updated', loadProfile);
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    LearnStore.updateProfile({
      full_name: fullName,
      avatar_url: avatarUrl,
      experience_level: experienceLevel,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    LearnStore.logout();
    router.push('/login');
  };

  const handleSwitchToAdmin = () => {
    LearnStore.loginAsAdmin();
    loadProfile();
  };

  const handleSwitchToLearner = () => {
    LearnStore.loginWithEmail('alex.rivera@learnadaptive.dev', 'Alex Rivera');
    loadProfile();
  };

  const isAdmin = LearnStore.isAdmin(profile);

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      
      {/* Top Banner Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-600 via-primary-500 to-cyan-400 p-0.5 shadow-xl shadow-indigo-600/30 overflow-hidden">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover rounded-[22px]" />
                ) : (
                  <div className="w-full h-full rounded-[22px] bg-[#121528] flex items-center justify-center text-white text-2xl font-bold">
                    {fullName.charAt(0) || 'U'}
                  </div>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {fullName || 'Learner Account'}
                </h1>
                {isAdmin ? (
                  <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-cyan-400" />
                    Administrator
                  </span>
                ) : (
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                    Learner
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-400 flex items-center justify-center sm:justify-start gap-1.5 font-mono">
                <Mail className="w-3.5 h-3.5" />
                <span>{profile?.email || 'learner@learnadaptive.dev'}</span>
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="text-[11px] uppercase font-bold px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-indigo-300 capitalize">
                  {experienceLevel} Track
                </span>
                <span className="text-[11px] text-slate-500">•</span>
                <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  {stats.completed} Modules Mastered
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions (Sign Out / Switch) */}
          <div className="flex flex-col gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-950/70 border border-rose-800/60 text-rose-300 hover:text-rose-200 text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span>Log Out & Sign In</span>
            </button>

            {!isAdmin ? (
              <button
                onClick={handleSwitchToAdmin}
                className="px-4 py-2 rounded-xl bg-cyan-950/40 hover:bg-cyan-950/60 border border-cyan-800/50 text-cyan-300 text-[11px] font-semibold transition flex items-center justify-center gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Switch to Admin</span>
              </button>
            ) : (
              <button
                onClick={handleSwitchToLearner}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-[11px] font-semibold transition flex items-center justify-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Switch to Learner</span>
              </button>
            )}
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT 2 COLS: EDIT PROFILE FORM */}
        <div className="lg:col-span-2 glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6">
          <div>
            <span className="text-xs uppercase font-bold text-indigo-400 bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-800/60">
              Account Preferences
            </span>
            <h2 className="text-lg font-bold text-white mt-2">Personalize Profile & Baseline</h2>
            <p className="text-xs text-slate-400">Update your public display name, avatar, and experience tier.</p>
          </div>

          {savedSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-200 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Profile preferences successfully updated and saved!</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Display Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Alex Rivera"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#121528] border border-white/10 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Avatar Image URL</label>
              <input
                type="text"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#121528] border border-white/10 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Active Experience Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['beginner', 'intermediate', 'advanced'] as ExperienceLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setExperienceLevel(lvl)}
                    className={`py-2 px-3 rounded-xl border text-xs capitalize font-bold transition flex items-center justify-center gap-1.5 ${
                      experienceLevel === lvl
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{lvl}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <Link
                href="/login"
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Reset or Change Password</span>
              </Link>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition transform active:scale-95"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT COL: MASTERY STATS & RECENT COMPLETIONS */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6">
          <div>
            <span className="text-xs uppercase font-bold text-cyan-400 bg-cyan-950/60 px-2.5 py-0.5 rounded-full border border-cyan-800/60">
              Competency Record
            </span>
            <h3 className="text-lg font-bold text-white mt-2">Learning Analytics</h3>
          </div>

          <div className="space-y-3">
            <div className="bg-[#121528] p-4 rounded-2xl border border-white/5 flex items-center justify-between">
              <div>
                <div className="text-xl font-extrabold text-white">{stats.completed} / {stats.total}</div>
                <div className="text-[11px] text-slate-400">Modules Cleared ($\ge 80\%$)</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Award className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-[#121528] p-4 rounded-2xl border border-white/5 flex items-center justify-between">
              <div>
                <div className="text-xl font-extrabold text-cyan-400">{stats.avgScore}%</div>
                <div className="text-[11px] text-slate-400">Average First-Attempt Score</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Mastered Modules list */}
          <div className="space-y-2 pt-2 border-t border-white/5">
            <h4 className="text-xs font-bold text-slate-300">Mastered Curriculum Modules</h4>
            {stats.completedModules.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No modules completed yet. Launch a lesson from the dashboard to start earning competency points.</p>
            ) : (
              <div className="space-y-2">
                {stats.completedModules.map((cm, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-black/30 border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium truncate max-w-[150px]">{cm.title}</span>
                    <span className="text-emerald-400 font-bold font-mono">{cm.score}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
