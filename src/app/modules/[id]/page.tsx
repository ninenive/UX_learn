'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { LearnStore } from '@/lib/store';
import { Module, Lesson, CheckpointQuestion } from '@/lib/types';
import LessonViewer from '@/components/LessonViewer';
import { ArrowLeft, Lock, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function ModulePage() {
  const params = useParams();
  const router = useRouter();
  const moduleId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [moduleData, setModuleData] = useState<Module | null>(null);
  const [lessonData, setLessonData] = useState<Lesson | null>(null);
  const [questionsData, setQuestionsData] = useState<CheckpointQuestion[]>([]);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    if (!moduleId) return;

    const modules = LearnStore.getModules();
    const lessons = LearnStore.getLessons();
    const questions = LearnStore.getQuestions();
    const progressList = LearnStore.getAllProgress();
    const progressMap = new Map(progressList.map((p) => [p.module_id, p]));

    const targetModule = modules.find((m) => m.id === moduleId);
    if (targetModule) {
      // Check lock condition
      let locked = false;
      if (targetModule.prerequisite_module_id) {
        const prereqProgress = progressMap.get(targetModule.prerequisite_module_id);
        if (!prereqProgress || prereqProgress.status !== 'completed' || prereqProgress.score < 80) {
          locked = true;
        }
      }

      const targetLesson = lessons.find((l) => l.module_id === targetModule.id);
      const targetQuestions = targetLesson
        ? questions.filter((q) => q.lesson_id === targetLesson.id)
        : [];

      setModuleData(targetModule);
      setLessonData(targetLesson || null);
      setQuestionsData(targetQuestions);
      setIsLocked(locked);
    }

    setLoading(false);
  }, [moduleId]);

  const handleModuleComplete = async (passed: boolean, score: number) => {
    if (!moduleData) return;
    LearnStore.updateModuleScore(moduleData.id, score);

    // Sync attempt to remote API endpoint if available
    try {
      await fetch('/api/quiz/record-attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moduleId: moduleData.id,
          score,
          isCorrect: passed,
        }),
      });
    } catch {
      // Offline fallback handled by LearnStore
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        <p className="text-xs text-slate-400">Loading multimodal workspace...</p>
      </div>
    );
  }

  if (!moduleData || !lessonData) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4 glass-card p-8 rounded-3xl border border-white/10">
        <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Module Not Found</h2>
        <p className="text-xs text-slate-400">
          The requested curriculum module could not be found or has not been published yet.
        </p>
        <Link
          href="/dashboard"
          className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4 glass-card p-8 rounded-3xl border border-rose-900/40">
        <div className="w-14 h-14 rounded-full bg-rose-950/60 border border-rose-800 mx-auto flex items-center justify-center text-rose-400">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Competency Locked</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          This module is gated. You must achieve at least an <strong>80% passing score</strong> on the preceding prerequisite module before this lesson unlocks.
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard"
            className="inline-block px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition"
          >
            Back to Curriculum
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4">
      <LessonViewer
        moduleTitle={moduleData.title}
        moduleId={moduleData.id}
        lesson={lessonData}
        questions={questionsData}
        onComplete={handleModuleComplete}
        onBackToDashboard={() => router.push('/dashboard')}
      />
    </div>
  );
}
