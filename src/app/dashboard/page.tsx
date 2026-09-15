'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { LearnStore } from '@/lib/store';
import { Track, ExperienceLevel, Profile } from '@/lib/types';
import ModuleCard from '@/components/ModuleCard';
import { 
  Sparkles, 
  LayoutDashboard, 
  Filter, 
  Award, 
  CheckCircle2, 
  Lock, 
  Flame, 
  Layers, 
  BookOpen, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [curriculum, setCurriculum] = useState<any[]>([]);
  const [activeTrackId, setActiveTrackId] = useState<string>('');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');

  const loadData = () => {
    const prof = LearnStore.getProfile();
    setProfile(prof);
    const curr = LearnStore.getCurriculumForUser();
    setCurriculum(curr);
    if (curr.length > 0 && !activeTrackId) {
      setActiveTrackId(curr[0].id);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('learnadaptive_storage_updated', loadData);
    return () => window.removeEventListener('learnadaptive_storage_updated', loadData);
  }, []);

  const activeTrack = curriculum.find((t) => t.id === activeTrackId) || curriculum[0];

  // Stats calculation
  const allModules = curriculum.flatMap((t) => t.sub_groups.flatMap((sg: any) => sg.modules));
  const completedModules = allModules.filter(
    (m: any) => m.progress?.status === 'completed' && m.progress?.score >= 80
  );
  const totalModulesCount = allModules.length || 1;
  const overallPercentage = Math.round((completedModules.length / totalModulesCount) * 100);

  return (
    <div className="space-y-10 py-4">
      
      {/* TOP STATS BANNER */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold text-indigo-400 bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-800/60">
                Adaptive Mastery Catalog
              </span>
              {profile?.experience_level && (
                <span className="text-xs font-semibold text-slate-400 capitalize">
                  • {profile.experience_level} Tier
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {profile?.full_name || 'Learner'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Complete synchronized checkpoint micro-quizzes with an $\ge 80\%$ score to clear competency gates and unlock progressive curriculum modules.
            </p>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="bg-[#121528] p-3.5 sm:p-4 rounded-2xl border border-white/5 text-center min-w-[90px]">
              <div className="flex items-center justify-center text-indigo-400 mb-1">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-white">
                {completedModules.length}/{allModules.length}
              </div>
              <div className="text-[10px] text-slate-400 font-medium">Completed</div>
            </div>

            <div className="bg-[#121528] p-3.5 sm:p-4 rounded-2xl border border-white/5 text-center min-w-[90px]">
              <div className="flex items-center justify-center text-cyan-400 mb-1">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-white">{overallPercentage}%</div>
              <div className="text-[10px] text-slate-400 font-medium">Track Mastery</div>
            </div>

            <div className="bg-[#121528] p-3.5 sm:p-4 rounded-2xl border border-white/5 text-center min-w-[90px]">
              <div className="flex items-center justify-center text-emerald-400 mb-1">
                <Award className="w-4 h-4" />
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-emerald-400">80%</div>
              <div className="text-[10px] text-slate-400 font-medium">Pass Gate</div>
            </div>
          </div>
        </div>
      </div>

      {/* TRACK SWITCHER TABS & DIFFICULTY FILTER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        
        {/* Track Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {curriculum.map((track) => {
            const isActive = track.id === activeTrackId;
            return (
              <button
                key={track.id}
                onClick={() => setActiveTrackId(track.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/5'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{track.title}</span>
              </button>
            );
          })}
        </div>

        {/* Difficulty Filter */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#121528] border border-white/10 text-xs text-white outline-none cursor-pointer"
          >
            <option value="all">All Difficulties</option>
            <option value="beginner">Beginner Only</option>
            <option value="intermediate">Intermediate Only</option>
            <option value="advanced">Advanced Only</option>
          </select>
        </div>

      </div>

      {/* ACTIVE TRACK SUBGROUPS & MODULES */}
      {activeTrack && (
        <div className="space-y-10">
          
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-white tracking-tight">{activeTrack.title}</h2>
            <p className="text-xs text-slate-400 max-w-2xl">{activeTrack.description}</p>
          </div>

          {activeTrack.sub_groups.map((subgroup: any) => {
            // Apply difficulty filtering if selected
            const visibleModules = subgroup.modules.filter((mod: any) => {
              if (filterDifficulty === 'all') return true;
              return mod.difficulty === filterDifficulty;
            });

            if (visibleModules.length === 0) return null;

            return (
              <div key={subgroup.id} className="space-y-4">
                
                <div className="flex items-center gap-2 pb-1 border-b border-white/5">
                  <div className="w-2 h-2 rounded-full bg-cyan-400" />
                  <h3 className="text-base font-bold text-white tracking-tight">{subgroup.title}</h3>
                  <span className="text-xs text-slate-500">({visibleModules.length} Modules)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleModules.map((module: any) => {
                    // Find prerequisite module title for locked tooltip
                    const prereqModule = allModules.find(
                      (m: any) => m.id === module.prerequisite_module_id
                    );

                    return (
                      <ModuleCard
                        key={module.id}
                        module={module}
                        prerequisiteTitle={prereqModule?.title}
                      />
                    );
                  })}
                </div>

              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}
