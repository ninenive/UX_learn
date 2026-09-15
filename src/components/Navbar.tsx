'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LearnStore } from '@/lib/store';
import { createClient } from '@/lib/supabase/client';
import { Profile, ExperienceLevel, ADMIN_EMAIL } from '@/lib/types';
import { 
  Sparkles, 
  GraduationCap, 
  LayoutDashboard, 
  Settings, 
  Award, 
  Flame, 
  BookOpen,
  ChevronDown,
  Layers,
  LogOut,
  LogIn,
  User,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState({ completed: 0, total: 6, avgScore: 0 });
  const [showLevelMenu, setShowLevelMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);

  const refreshData = () => {
    const p = LearnStore.getProfile();
    setProfile(p);
    const progressList = LearnStore.getAllProgress();
    const completedList = progressList.filter((pr) => pr.status === 'completed' && pr.score >= 80);
    const avg = completedList.length > 0 
      ? Math.round(completedList.reduce((acc, curr) => acc + curr.score, 0) / completedList.length) 
      : 0;
    setStats({
      completed: completedList.length,
      total: 6,
      avgScore: avg,
    });
  };

  useEffect(() => {
    refreshData();
    window.addEventListener('learnadaptive_storage_updated', refreshData);
    
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('learnadaptive_storage_updated', refreshData);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLevelChange = (newLevel: ExperienceLevel) => {
    LearnStore.updateProfile({ experience_level: newLevel });
    setShowLevelMenu(false);
  };

  const handleLogout = async () => {
    setShowProfileMenu(false);
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    LearnStore.logout();
    router.push('/login');
  };

  const handleSwitchToAdmin = () => {
    LearnStore.loginAsAdmin();
    setShowProfileMenu(false);
    refreshData();
    router.push('/admin');
  };

  const isAdmin = LearnStore.isAdmin(profile);

  const getLevelBadgeColor = (lvl?: ExperienceLevel | null) => {
    switch (lvl) {
      case 'beginner':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'intermediate':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'advanced':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
  };

  // Hide header completely on root default landing page and login page
  if (pathname === '/' || pathname === '/login') {
    return null;
  }

  const isLoggedIn = LearnStore.isLoggedIn();

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#090b14]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-6">
            <Link href="/dashboard" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-primary-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-300">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-bold text-lg text-white tracking-tight flex items-center gap-1.5">
                  LearnYouX
                  <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    2.5 AI
                  </span>
                </span>
                <span className="text-[11px] text-slate-400 -mt-0.5">Multimodal Competency Platform</span>
              </div>
            </Link>

            {/* Main Nav Links */}
            <div className="hidden md:flex items-center space-x-1 pl-4 border-l border-white/10">
              <Link
                href="/dashboard"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                  pathname === '/dashboard'
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Curriculum</span>
              </Link>

              <Link
                href="/admin"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                  pathname === '/admin'
                    ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>AI Ingestion Studio</span>
                {isAdmin && (
                  <span className="text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                    Admin
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Right Side: Level Picker, Stats & Profile Menu or Sign In */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {!isLoggedIn ? (
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl bg-[#E8B923] hover:bg-[#D4A71B] text-[#0A0A0A] font-bold text-xs transition"
              >
                Sign In
              </Link>
            ) : (
              <>
                {/* Quick Level Switcher */}
                <div className="relative">
                  <button
                    onClick={() => setShowLevelMenu(!showLevelMenu)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition ${getLevelBadgeColor(
                      profile?.experience_level
                    )}`}
                  >
                    <span>{profile?.experience_level || 'Set Level'}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                  </button>

                  {showLevelMenu && (
                    <div className="absolute right-0 mt-2 w-48 rounded-xl bg-[#111425] border border-white/10 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-white/5">
                        Experience Tier
                      </div>
                      {(['beginner', 'intermediate', 'advanced'] as ExperienceLevel[]).map((lvl) => (
                        <button
                          key={lvl}
                          onClick={() => handleLevelChange(lvl)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs capitalize flex items-center justify-between transition ${
                            profile?.experience_level === lvl
                              ? 'bg-indigo-600/20 text-indigo-300 font-bold'
                              : 'text-slate-300 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span>{lvl}</span>
                          {profile?.experience_level === lvl && (
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Stats Pill */}
                <div className="hidden lg:flex items-center space-x-3 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300">
                  <div className="flex items-center space-x-1 text-amber-400">
                    <Flame className="w-3.5 h-3.5" />
                    <span className="font-bold">{stats.completed}</span>
                    <span className="text-slate-400">Passed</span>
                  </div>
                  <div className="w-px h-3.5 bg-white/10" />
                  <div className="flex items-center space-x-1 text-cyan-400">
                    <Award className="w-3.5 h-3.5" />
                    <span className="font-bold">{stats.avgScore}%</span>
                    <span className="text-slate-400">Mastery</span>
                  </div>
                </div>

                {/* USER PROFILE DROPDOWN MENU */}
                <div className="relative" ref={profileMenuRef}>
                  <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center space-x-2 p-1 rounded-full hover:ring-2 hover:ring-indigo-500/50 transition focus:outline-none"
                    title="User Profile Menu"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold border border-white/20 overflow-hidden shadow-md">
                      {profile?.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        profile?.full_name?.charAt(0) || 'U'
                      )}
                    </div>
                  </button>

                  {/* Dropdown Card */}
                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#111425] border border-white/15 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 text-slate-200">
                      
                      {/* User Summary Header */}
                      <div className="p-3 border-b border-white/10 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white truncate max-w-[150px]">
                            {profile?.full_name || 'Learner'}
                          </span>
                          {isAdmin ? (
                            <span className="text-[9px] uppercase font-extrabold px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                              Admin
                            </span>
                          ) : (
                            <span className="text-[9px] uppercase font-semibold px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                              Learner
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate font-mono">
                          {profile?.email || 'learner@learnadaptive.dev'}
                        </div>
                      </div>

                      {/* Navigation Links */}
                      <div className="py-1.5 space-y-0.5">
                        <Link
                          href="/profile"
                          onClick={() => setShowProfileMenu(false)}
                          className="w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 flex items-center gap-2.5 transition"
                        >
                          <User className="w-4 h-4 text-indigo-400" />
                          <span>My Profile & Stats</span>
                        </Link>

                        <Link
                          href="/onboarding"
                          onClick={() => setShowProfileMenu(false)}
                          className="w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 flex items-center gap-2.5 transition"
                        >
                          <Settings className="w-4 h-4 text-cyan-400" />
                          <span>Experience Baseline</span>
                        </Link>

                        {isAdmin ? (
                          <Link
                            href="/admin"
                            onClick={() => setShowProfileMenu(false)}
                            className="w-full px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 flex items-center gap-2.5 transition"
                          >
                            <Sparkles className="w-4 h-4 text-cyan-400" />
                            <span>AI Ingestion Studio</span>
                          </Link>
                        ) : (
                          <button
                            onClick={handleSwitchToAdmin}
                            className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-cyan-300 hover:bg-cyan-950/40 flex items-center gap-2.5 transition"
                          >
                            <ShieldCheck className="w-4 h-4 text-cyan-400" />
                            <span>Switch to Admin</span>
                          </button>
                        )}
                      </div>

                      {/* Log Out Button */}
                      <div className="pt-1.5 border-t border-white/10">
                        <button
                          onClick={handleLogout}
                          className="w-full px-3 py-2 rounded-xl text-xs font-bold text-rose-300 hover:text-rose-200 hover:bg-rose-950/40 flex items-center gap-2.5 transition"
                        >
                          <LogOut className="w-4 h-4 text-rose-400" />
                          <span>Log Out</span>
                        </button>
                      </div>

                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
