'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LearnStore } from '@/lib/store';
import { ExperienceLevel } from '@/lib/types';
import { 
  Sparkles, 
  Compass, 
  Code2, 
  Cpu, 
  ArrowRight, 
  CheckCircle2, 
  GraduationCap 
} from 'lucide-react';

interface TierOption {
  level: ExperienceLevel;
  title: string;
  tag: string;
  badgeColor: string;
  icon: React.ReactNode;
  description: string;
  focusAreas: string[];
}

const TIERS: TierOption[] = [
  {
    level: 'beginner',
    title: 'Beginner Practitioner',
    tag: 'Fundamentals & Syntax',
    badgeColor: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/40',
    icon: <Compass className="w-6 h-6 text-emerald-400" />,
    description:
      'New to modern fullstack systems and multimodal UX. Focus on fundamentals, mental models, core syntax, and essential component lifecycles.',
    focusAreas: ['Core Mental Models', 'Basic Component Boundaries', 'Fundamental CSS & Tokens'],
  },
  {
    level: 'intermediate',
    title: 'Intermediate Engineer',
    tag: 'Patterns & Optimization',
    badgeColor: 'border-blue-500/40 text-blue-400 bg-blue-950/40',
    icon: <Code2 className="w-6 h-6 text-blue-400" />,
    description:
      'Some practical fullstack experience. Focus on trade-offs, architecture patterns, Suspense streaming, structured Gemini schemas, and performance tuning.',
    focusAreas: ['Suspense Hydration & Streaming', 'Structured AI Schemas', 'Reactive State Telemetry'],
  },
  {
    level: 'advanced',
    title: 'Advanced Architect',
    tag: 'Internals & Distributed Systems',
    badgeColor: 'border-purple-500/40 text-purple-400 bg-purple-950/40',
    icon: <Cpu className="w-6 h-6 text-purple-400" />,
    description:
      'Senior practitioner or tech lead. Focus on internal compiler implementations, database lock contention, zero-cost edge runtime limits, and edge cases.',
    focusAreas: ['Server Action Concurrency', 'Zero-Cost Infrastructure Scaling', 'Distributed RLS Policies'],
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<ExperienceLevel>('intermediate');
  const [isSaving, setIsSaving] = useState(false);

  const handleConfirm = async () => {
    setIsSaving(true);
    LearnStore.updateProfile({ experience_level: selectedLevel });
    
    // Optional PATCH to server
    try {
      await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ experience_level: selectedLevel }),
      });
    } catch {
      // Offline / demo fallback
    }

    router.push('/dashboard');
  };

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-10">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-xs font-semibold text-indigo-300">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Personalize Your Adaptive Curriculum</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white tracking-tight">
          Select Your Experience Tier
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
          LearnAdaptive dynamically tailors prerequisite paths and AI checkpoint micro-quizzes according to your selected competency baseline.
        </p>
      </div>

      {/* 3 Tier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TIERS.map((tier) => {
          const isSelected = selectedLevel === tier.level;

          return (
            <div
              key={tier.level}
              onClick={() => setSelectedLevel(tier.level)}
              className={`relative cursor-pointer rounded-3xl p-6 sm:p-7 border transition-all duration-300 flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#151930] border-indigo-500 ring-2 ring-indigo-500/50 shadow-2xl shadow-indigo-950/60 scale-[1.02]'
                  : 'glass-card border-white/10 hover:border-white/20 hover:bg-[#111425]'
              }`}
            >
              {/* Top Accent & Icon */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                    {tier.icon}
                  </div>
                  {isSelected ? (
                    <div className="w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-white/20" />
                  )}
                </div>

                <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${tier.badgeColor}`}>
                  {tier.tag}
                </span>

                <h3 className="text-lg font-bold text-white tracking-tight mt-3 mb-2">
                  {tier.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-6">
                  {tier.description}
                </p>
              </div>

              {/* Focus points */}
              <div className="pt-4 border-t border-white/5 space-y-2">
                <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                  Target Competencies:
                </span>
                <ul className="space-y-1.5">
                  {tier.focusAreas.map((area, idx) => (
                    <li key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation Action */}
      <div className="flex justify-center pt-4">
        <button
          onClick={handleConfirm}
          disabled={isSaving}
          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-primary-500 to-cyan-500 hover:opacity-95 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-2 transition transform hover:scale-105 active:scale-95 disabled:opacity-50"
        >
          <span>Confirm & Enter Adaptive Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
