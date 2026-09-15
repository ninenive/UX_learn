'use client';

import React, { useState } from 'react';
import { CheckpointQuestion } from '@/lib/types';
import { CheckCircle2, XCircle, HelpCircle, ArrowRight, Sparkles, BookOpen } from 'lucide-react';

interface CheckpointModalProps {
  question: CheckpointQuestion;
  currentIndex: number;
  totalQuestions: number;
  onAnswerSubmit: (selectedOption: number, isCorrect: boolean) => void;
  onResume: () => void;
}

export default function CheckpointModal({
  question,
  currentIndex,
  totalQuestions,
  onAnswerSubmit,
  onResume,
}: CheckpointModalProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleSubmit = () => {
    if (selectedOption === null) return;
    const isCorrect = selectedOption === question.correct_answer_index;
    setIsSubmitted(true);
    onAnswerSubmit(selectedOption, isCorrect);
  };

  const isCorrect = selectedOption === question.correct_answer_index;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#111425] border border-white/15 rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl shadow-indigo-950/50 text-slate-100 relative overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />

        {/* Header Tags */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-bold text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/60 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            Checkpoint Micro-Quiz
          </span>
          <span className="text-xs font-semibold text-slate-400">
            Checkpoint {currentIndex + 1} of {totalQuestions}
          </span>
        </div>

        {/* Question Text */}
        <h3 className="text-lg sm:text-xl font-bold text-white leading-relaxed mb-6">
          {question.question}
        </h3>

        {/* Options List */}
        <div className="space-y-3 mb-6">
          {question.options.map((optionText, idx) => {
            let containerClass = "border-white/10 bg-[#161a2e] hover:bg-[#1f243d] hover:border-indigo-500/40 text-slate-200";
            
            if (isSubmitted) {
              if (idx === question.correct_answer_index) {
                containerClass = "border-emerald-500 bg-emerald-950/60 text-emerald-200 shadow-md shadow-emerald-950/40 ring-1 ring-emerald-500/50";
              } else if (idx === selectedOption) {
                containerClass = "border-rose-500 bg-rose-950/60 text-rose-200 shadow-md shadow-rose-950/40 ring-1 ring-rose-500/50";
              } else {
                containerClass = "border-white/5 bg-[#121524] text-slate-500 opacity-60";
              }
            } else if (selectedOption === idx) {
              containerClass = "border-indigo-500 bg-indigo-950/50 text-white ring-1 ring-indigo-500/60 shadow-md shadow-indigo-950/50";
            }

            return (
              <button
                key={idx}
                disabled={isSubmitted}
                onClick={() => setSelectedOption(idx)}
                className={`w-full text-left p-4 rounded-xl border transition-all text-sm font-medium flex items-start gap-3.5 ${containerClass}`}
              >
                <div className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold transition-colors ${
                  isSubmitted && idx === question.correct_answer_index
                    ? 'bg-emerald-500 text-black'
                    : isSubmitted && idx === selectedOption
                    ? 'bg-rose-500 text-white'
                    : selectedOption === idx
                    ? 'bg-indigo-500 text-white'
                    : 'bg-white/10 text-slate-400'
                }`}>
                  {String.fromCharCode(65 + idx)}
                </div>
                <span className="flex-1 leading-snug">{optionText}</span>
                {isSubmitted && idx === question.correct_answer_index && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                )}
                {isSubmitted && idx === selectedOption && idx !== question.correct_answer_index && (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Explanation Banner */}
        {isSubmitted && (
          <div className={`p-4 rounded-xl border mb-6 text-xs leading-relaxed animate-in fade-in duration-150 ${
            isCorrect 
              ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-200' 
              : 'bg-amber-950/40 border-amber-800/50 text-amber-200'
          }`}>
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <HelpCircle className="w-4 h-4" />
              <span>{isCorrect ? 'Correct Insight!' : 'Conceptual Remediation:'}</span>
            </div>
            <p className="text-slate-300">{question.explanation}</p>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <div className="text-xs text-slate-400">
            {!isSubmitted ? 'Select an answer to verify retention' : 'Feedback logged for mastery score'}
          </div>

          {!isSubmitted ? (
            <button
              disabled={selectedOption === null}
              onClick={handleSubmit}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 disabled:opacity-40 disabled:cursor-not-allowed transition transform active:scale-95"
            >
              Submit Answer
            </button>
          ) : (
            <button
              onClick={onResume}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-sm font-semibold shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition transform active:scale-95"
            >
              <span>Resume Learning</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
