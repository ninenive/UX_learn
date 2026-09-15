'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminQuizGenerator from '@/components/AdminQuizGenerator';
import { LearnStore } from '@/lib/store';
import { ADMIN_EMAIL, Profile } from '@/lib/types';
import { 
  Sparkles, 
  Layers, 
  RotateCcw, 
  CheckCircle2, 
  BookOpen, 
  Video, 
  FileText,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  Lock,
  ArrowRight,
  UserCheck
} from 'lucide-react';

export default function AdminStudioPage() {
  const [activeTab, setActiveTab] = useState<'generate' | 'curriculum'>('generate');
  const [refreshKey, setRefreshKey] = useState(0);
  const [profile, setProfile] = useState<Profile | null>(null);

  const refreshProfile = () => {
    const prof = LearnStore.getProfile();
    setProfile(prof);
  };

  useEffect(() => {
    refreshProfile();
    window.addEventListener('learnadaptive_storage_updated', refreshProfile);
    return () => window.removeEventListener('learnadaptive_storage_updated', refreshProfile);
  }, []);

  const isAdmin = LearnStore.isAdmin(profile);

  const tracks = LearnStore.getTracks();
  const modules = LearnStore.getModules();
  const lessons = LearnStore.getLessons();
  const questions = LearnStore.getQuestions();

  const handleResetData = () => {
    if (confirm('Reset curriculum state to default seed data?')) {
      LearnStore.resetToDefault();
      setRefreshKey((prev) => prev + 1);
    }
  };

  const handleQuickAdminLogin = () => {
    LearnStore.loginAsAdmin();
    refreshProfile();
  };

  // If user is not the designated admin, show access restriction gate
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-16 space-y-6">
        <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-rose-900/40 text-center space-y-6 relative overflow-hidden shadow-2xl">
          <div className="w-16 h-16 rounded-3xl bg-rose-950/60 border border-rose-800/80 mx-auto flex items-center justify-center text-rose-400 shadow-xl shadow-rose-950/50">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-wider font-bold text-rose-400 bg-rose-950/80 px-3 py-1 rounded-full border border-rose-800/60">
              Admin Ingestion Restricted
            </span>
            <h1 className="text-2xl font-extrabold text-white tracking-tight mt-2">
              Administrator Access Required
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
              Multimodal source ingestion, lecture text parsing, and Gemini 2.5 Flash curriculum generation are restricted exclusively to the platform administrator:
            </p>
            <div className="inline-block font-mono text-xs font-bold text-indigo-300 bg-indigo-950/60 px-3 py-1.5 rounded-xl border border-indigo-800/50 my-2">
              {ADMIN_EMAIL}
            </div>
            <p className="text-xs text-slate-400">
              Currently logged in as: <span className="text-slate-200 font-semibold">{profile?.email || 'Anonymous'}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={handleQuickAdminLogin}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition transform active:scale-95"
            >
              <UserCheck className="w-4 h-4" />
              <span>Switch to Admin ({ADMIN_EMAIL})</span>
            </button>

            <Link
              href="/login"
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <span>Go to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-8">
      
      {/* Header with Verified Admin Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 sm:p-8 rounded-3xl border border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold text-cyan-400 bg-cyan-950/60 px-2.5 py-0.5 rounded-full border border-cyan-800/60 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              Authorized Admin ({ADMIN_EMAIL})
            </span>
            <span className="text-xs text-slate-400">• Gemini 2.5 Flash Ingestion</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1.5">
            AI Content Ingestion & Curriculum Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed mt-1">
            Transform unstructured video streams, textbooks, and slide decks into competency-gated interactive learning modules.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleResetData}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition"
            title="Reset curriculum state to initial defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveTab('generate')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'generate'
              ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
              : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Ingestion & Quiz Generator</span>
        </button>

        <button
          onClick={() => setActiveTab('curriculum')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'curriculum'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Curriculum Inventory ({modules.length} Modules)</span>
        </button>
      </div>

      {/* CONTENT BASED ON ACTIVE TAB */}
      {activeTab === 'generate' ? (
        <AdminQuizGenerator
          onPublished={() => {
            setRefreshKey((prev) => prev + 1);
            setActiveTab('curriculum');
          }}
        />
      ) : (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {modules.map((mod) => {
              const lesson = lessons.find((l) => l.module_id === mod.id);
              const modQuestions = lesson
                ? questions.filter((q) => q.lesson_id === lesson.id)
                : [];

              return (
                <div
                  key={mod.id}
                  className="glass-card p-5 rounded-2xl border border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold text-indigo-400 bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-800">
                      {mod.difficulty}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {modQuestions.length} Checkpoints
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">{mod.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{mod.description}</p>

                  {lesson && (
                    <div className="text-[11px] text-slate-400 bg-black/30 p-2.5 rounded-xl border border-white/5 flex items-center gap-2">
                      {lesson.content_type === 'video' ? (
                        <Video className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      )}
                      <span className="truncate">{lesson.title}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
