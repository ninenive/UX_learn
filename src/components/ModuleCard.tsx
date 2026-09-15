'use client';

import React from 'react';
import Link from 'next/link';
import { Module, UserModuleProgress } from '@/lib/types';
import { Lock, Unlock, PlayCircle, CheckCircle2, Clock, BookOpen, AlertCircle, Video, FileText } from 'lucide-react';

interface ModuleCardProps {
  module: Module;
  prerequisiteTitle?: string | null;
}

export default function ModuleCard({ module, prerequisiteTitle }: ModuleCardProps) {
  const isLocked = module.is_locked;
  const progress = module.progress;
  const score = progress?.score || 0;
  const isCompleted = progress?.status === 'completed' && score >= 80;
  const isReview = progress?.status === 'needs_review';
  const lesson = module.lessons?.[0];

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'beginner':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'intermediate':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'advanced':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div
      className={`relative rounded-2xl border transition-all duration-300 p-5 flex flex-col justify-between overflow-hidden ${
        isLocked
          ? 'bg-[#0e111f]/60 border-white/5 opacity-65 select-none'
          : 'glass-panel-hover glass-card border-white/10'
      }`}
    >
      {/* Top Banner with difficulty, status and locks */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${getDifficultyBadge(
                module.difficulty
              )}`}
            >
              {module.difficulty}
            </span>

            {lesson && (
              <span className="text-[10px] uppercase font-semibold text-slate-400 bg-white/5 px-2 py-0.5 rounded-md flex items-center gap-1 border border-white/5">
                {lesson.content_type === 'video' ? (
                  <Video className="w-3 h-3 text-indigo-400" />
                ) : (
                  <FileText className="w-3 h-3 text-cyan-400" />
                )}
                {lesson.content_type}
              </span>
            )}
          </div>

          <div>
            {isLocked ? (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-rose-400/90 bg-rose-950/40 px-2 py-0.5 rounded-md border border-rose-900/50">
                <Lock className="w-3 h-3" />
                Locked
              </span>
            ) : isCompleted ? (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-900/50">
                <CheckCircle2 className="w-3 h-3" />
                {score}% Mastery
              </span>
            ) : isReview ? (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded-md border border-amber-900/50">
                <AlertCircle className="w-3 h-3" />
                Review ({score}%)
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                <Unlock className="w-3 h-3 text-indigo-400" />
                Available
              </span>
            )}
          </div>
        </div>

        {/* Module Title & Description */}
        <h3 className="text-base font-bold text-white tracking-tight leading-snug mb-1.5 group-hover:text-indigo-300 transition-colors">
          {module.title}
        </h3>
        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
          {module.description}
        </p>
      </div>

      {/* Footer Area: Prerequisite Alert OR Action Button */}
      <div className="pt-3 border-t border-white/5 space-y-3">
        {isLocked && prerequisiteTitle && (
          <div className="text-[11px] text-rose-300/80 bg-rose-950/20 p-2 rounded-lg border border-rose-900/30 flex items-start gap-1.5">
            <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            <span>
              Pass <strong>{prerequisiteTitle}</strong> with $\ge 80\%$ score to unlock.
            </span>
          </div>
        )}

        {/* Progress Bar if started */}
        {progress && !isLocked && (
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-medium text-slate-400">
              <span>Competency Score</span>
              <span className={score >= 80 ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                {score}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  score >= 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-amber-500 to-orange-400'
                }`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        )}

        {/* Action Button */}
        <div>
          {isLocked ? (
            <button
              disabled
              className="w-full py-2 px-3 rounded-xl bg-white/5 text-slate-500 text-xs font-semibold cursor-not-allowed flex items-center justify-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Competency Gated</span>
            </button>
          ) : (
            <Link
              href={`/modules/${module.id}`}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                isCompleted
                  ? 'bg-white/10 hover:bg-white/15 text-slate-200'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30'
              }`}
            >
              <PlayCircle className="w-4 h-4" />
              <span>{isCompleted ? 'Review Lesson' : 'Launch Interactive Lesson'}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
