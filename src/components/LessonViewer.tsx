'use client';

import React, { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Lesson, CheckpointQuestion, UserModuleProgress } from '@/lib/types';
import CheckpointModal from './CheckpointModal';
import confetti from 'canvas-confetti';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle, 
  Award, 
  ChevronRight, 
  FileText, 
  Video, 
  ArrowLeft,
  Sparkles,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

// Dynamic import of ReactPlayer to prevent SSR hydration mismatch
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false }) as any;

interface LessonViewerProps {
  moduleTitle: string;
  moduleId: string;
  lesson: Lesson;
  questions: CheckpointQuestion[];
  onComplete: (passed: boolean, score: number) => void;
  onBackToDashboard: () => void;
}

export default function LessonViewer({
  moduleTitle,
  moduleId,
  lesson,
  questions,
  onComplete,
  onBackToDashboard,
}: LessonViewerProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playedSeconds, setPlayedSeconds] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [activeQuestion, setActiveQuestion] = useState<CheckpointQuestion | null>(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [answeredQuestionIds, setAnsweredQuestionIds] = useState<Set<string>>(new Set());
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [finalScore, setFinalScore] = useState<number>(0);

  const playerRef = useRef<any>(null);

  // Monitor Video Playback Telemetry
  const handleProgress = (state: { playedSeconds: number }) => {
    if (!isPlaying || isFinished) return;
    const currentSec = Math.floor(state.playedSeconds);
    setPlayedSeconds(currentSec);

    // Check for trigger
    const targetQIndex = questions.findIndex(
      (q) =>
        q.trigger_type === 'timestamp_seconds' &&
        Math.abs(q.trigger_value - currentSec) <= 1 &&
        !answeredQuestionIds.has(q.id)
    );

    if (targetQIndex !== -1) {
      const q = questions[targetQIndex];
      setIsPlaying(false);
      setActiveQuestion(q);
      setActiveQuestionIndex(targetQIndex);
    }
  };

  // Monitor PDF / Document Page Trigger
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    if (isFinished) return;

    const targetQIndex = questions.findIndex(
      (q) =>
        q.trigger_type === 'page_number' &&
        q.trigger_value === newPage &&
        !answeredQuestionIds.has(q.id)
    );

    if (targetQIndex !== -1) {
      const q = questions[targetQIndex];
      setActiveQuestion(q);
      setActiveQuestionIndex(targetQIndex);
    }
  };

  const handleAnswerSubmit = (selectedOption: number, isCorrect: boolean) => {
    if (isCorrect) {
      setCorrectAnswersCount((prev) => prev + 1);
    }
  };

  const handleResume = () => {
    if (activeQuestion) {
      const updatedSet = new Set(answeredQuestionIds).add(activeQuestion.id);
      setAnsweredQuestionIds(updatedSet);

      // Check if all questions are completed
      if (updatedSet.size >= questions.length && questions.length > 0) {
        finishModule(correctAnswersCount);
      }
    }

    setActiveQuestion(null);
    setIsPlaying(true);
  };

  const finishModule = (finalCorrect: number) => {
    const total = questions.length || 1;
    const scorePct = Math.round((finalCorrect / total) * 100);
    setFinalScore(scorePct);
    setIsFinished(true);
    setIsPlaying(false);

    const isPassed = scorePct >= 80;
    if (isPassed) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#22d3ee', '#10b981', '#fbbf24'],
      });
    }

    onComplete(isPassed, scorePct);
  };

  const restartLesson = () => {
    setAnsweredQuestionIds(new Set());
    setCorrectAnswersCount(0);
    setIsFinished(false);
    setFinalScore(0);
    setPlayedSeconds(0);
    setCurrentPage(1);
    if (playerRef.current) {
      playerRef.current.seekTo(0);
    }
    setIsPlaying(true);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToDashboard}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold text-indigo-400">Current Module</span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400 capitalize flex items-center gap-1">
                {lesson.content_type === 'video' ? <Video className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                {lesson.content_type}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">{moduleTitle}</h1>
          </div>
        </div>

        {/* Checkpoint indicators */}
        <div className="flex items-center gap-2 bg-[#0d1020] px-3 py-1.5 rounded-xl border border-white/10">
          <span className="text-xs font-semibold text-slate-400">Checkpoints:</span>
          <div className="flex items-center gap-1.5">
            {questions.map((q, idx) => {
              const isAnswered = answeredQuestionIds.has(q.id);
              return (
                <div
                  key={q.id}
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                    isAnswered
                      ? 'bg-emerald-500 text-black ring-2 ring-emerald-500/30'
                      : 'bg-white/10 text-slate-400 border border-white/20'
                  }`}
                  title={`Checkpoint ${idx + 1} (${q.trigger_value} ${q.trigger_type === 'timestamp_seconds' ? 'sec' : 'pg'})`}
                >
                  {idx + 1}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div className="relative rounded-2xl overflow-hidden glass-panel border border-white/15 shadow-2xl">
        
        {/* VIDEO MODE */}
        {lesson.content_type === 'video' && (
          <div className="aspect-video w-full bg-black relative flex items-center justify-center">
            <ReactPlayer
              ref={playerRef}
              url={lesson.source_url}
              playing={isPlaying}
              controls={true}
              width="100%"
              height="100%"
              onProgress={handleProgress}
              onDuration={(d: number) => setDuration(d)}
            />

            {/* Visual Checkpoint markers along timeline */}
            {duration > 0 && (
              <div className="absolute bottom-12 left-4 right-4 h-1.5 pointer-events-none">
                {questions.map((q) => {
                  const leftPct = (q.trigger_value / duration) * 100;
                  return (
                    <div
                      key={q.id}
                      style={{ left: `${Math.min(98, Math.max(2, leftPct))}%` }}
                      className="absolute -top-1.5 w-4 h-4 -ml-2 rounded-full bg-indigo-500 border-2 border-white shadow-lg animate-pulse"
                      title={`Checkpoint at ${q.trigger_value}s`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* PDF / SLIDES MODE */}
        {lesson.content_type !== 'video' && (
          <div className="p-6 sm:p-8 bg-[#0b0e1b] min-h-[550px] flex flex-col justify-between">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span className="font-semibold">{lesson.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-xs font-semibold"
                >
                  Prev Page
                </button>
                <span className="text-xs font-bold text-indigo-300 px-2">Page {currentPage} / 3</span>
                <button
                  disabled={currentPage >= 3}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-xs font-semibold"
                >
                  Next Page
                </button>
              </div>
            </div>

            {/* Reading Content */}
            <div className="bg-[#12162c] p-6 rounded-xl border border-white/10 prose prose-invert max-w-none text-slate-300 leading-relaxed space-y-4">
              <h3 className="text-lg font-bold text-white">Section {currentPage}: {lesson.title}</h3>
              <p>{lesson.extracted_text || 'Structured multimodal lecture notes and documentation.'}</p>
              <div className="p-4 rounded-lg bg-indigo-950/30 border border-indigo-800/40 text-xs text-indigo-300">
                💡 <strong>Checkpoint Rule:</strong> As you navigate through the pages, synchronized retention checkpoints will verify key concepts before continuing.
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition flex items-center gap-1.5"
              >
                <span>Continue Reading</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* SCRIPT & LECTURE SUMMARY TABS */}
        <div className="p-6 bg-[#0c0f1e] border-t border-white/10">
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Curriculum Breakdown & Transcript Excerpts
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {lesson.extracted_text}
          </p>
        </div>

      </div>

      {/* ACTIVE CHECKPOINT MODAL OVERLAY */}
      {activeQuestion && (
        <CheckpointModal
          question={activeQuestion}
          currentIndex={activeQuestionIndex}
          totalQuestions={questions.length}
          onAnswerSubmit={handleAnswerSubmit}
          onResume={handleResume}
        />
      )}

      {/* MODULE COMPLETION & REMEDIATION SUMMARY CARD */}
      {isFinished && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#101428] border border-white/20 rounded-3xl max-w-lg w-full p-8 shadow-2xl text-center space-y-6 relative overflow-hidden">
            
            {/* Header Status Badge */}
            <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center shadow-xl mb-2"
              style={{
                backgroundColor: finalScore >= 80 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                border: `2px solid ${finalScore >= 80 ? '#10b981' : '#f43f5e'}`
              }}
            >
              {finalScore >= 80 ? (
                <Award className="w-10 h-10 text-emerald-400 animate-bounce" />
              ) : (
                <AlertTriangle className="w-10 h-10 text-rose-400" />
              )}
            </div>

            <div>
              <span className={`text-xs uppercase font-bold px-3 py-1 rounded-full border ${
                finalScore >= 80
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : 'bg-rose-950 text-rose-300 border-rose-800'
              }`}>
                {finalScore >= 80 ? 'Mastery Competency Passed' : 'Remediation Review Required'}
              </span>

              <h2 className="text-2xl font-bold text-white mt-3">
                {finalScore >= 80 ? 'Module Completed Successfully!' : '80% Threshold Not Reached'}
              </h2>
              <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto">
                {finalScore >= 80
                  ? `Outstanding! You achieved ${finalScore}% on first-attempt checkpoints. Subsequent sequential modules are now unlocked!`
                  : `You scored ${finalScore}%. LearnAdaptive requires an 80% passing threshold to unlock subsequent modules. Review the material and re-test.`}
              </p>
            </div>

            {/* Score Metric Card */}
            <div className="grid grid-cols-2 gap-4 bg-[#161b34] p-4 rounded-2xl border border-white/10">
              <div className="text-center">
                <div className="text-2xl font-extrabold text-white">{finalScore}%</div>
                <div className="text-[11px] text-slate-400 font-medium">Final Score</div>
              </div>
              <div className="text-center border-l border-white/10">
                <div className="text-2xl font-extrabold text-indigo-300">
                  {correctAnswersCount} / {questions.length}
                </div>
                <div className="text-[11px] text-slate-400 font-medium">Correct Checkpoints</div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-3 justify-center pt-2">
              <button
                onClick={restartLesson}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Re-attempt Module</span>
              </button>

              <button
                onClick={onBackToDashboard}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2"
              >
                <span>Return to Dashboard</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
