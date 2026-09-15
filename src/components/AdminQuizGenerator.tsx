'use client';

import React, { useState } from 'react';
import { LearnStore } from '@/lib/store';
import { GeneratedQuestionItem, ExperienceLevel, ContentType } from '@/lib/types';
import { Sparkles, Plus, Trash2, CheckCircle2, ArrowRight, Video, FileText, Loader2, Save } from 'lucide-react';

export default function AdminQuizGenerator({ onPublished }: { onPublished?: () => void }) {
  const tracks = LearnStore.getTracks();
  const subGroups = LearnStore.getSubGroups();

  const [selectedSubGroup, setSelectedSubGroup] = useState<string>(subGroups[0]?.id || '');
  const [moduleTitle, setModuleTitle] = useState<string>('State Synchronization & Micro-Telemetries');
  const [moduleDescription, setModuleDescription] = useState<string>(
    'Architecting decoupled reactive state machines with immediate retry telemetry in Next.js.'
  );
  const [difficulty, setDifficulty] = useState<ExperienceLevel>('intermediate');
  const [lessonTitle, setLessonTitle] = useState<string>('Telemetric State Handlers');
  const [contentType, setContentType] = useState<ContentType>('video');
  const [sourceUrl, setSourceUrl] = useState<string>('https://www.youtube.com/watch?v=R5p1sB8Z578');
  const [rawContentText, setRawContentText] = useState<string>(
    `Reactive telemetry tracks user interaction events in micro-intervals. When users interact with multimodal video players, standard DOM polling causes CPU thrashing. By offloading timestamp calculation to specialized requestAnimationFrame workers or throttled progress emitters, playback latency is maintained at 60 FPS. If network drops occur, optimistic state rollbacks prevent corrupted progress logs.`
  );

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestionItem[]>([]);
  const [publishSuccess, setPublishSuccess] = useState<boolean>(false);

  const handleGenerateQuiz = async () => {
    setIsGenerating(true);
    setPublishSuccess(false);
    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawContentText,
          contentType,
          targetDifficulty: difficulty,
        }),
      });

      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        setGeneratedQuestions(data.questions);
      } else if (data.fallbackQuestions) {
        setGeneratedQuestions(data.fallbackQuestions);
      }
    } catch (err) {
      console.error('Quiz generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateQuestion = (index: number, partial: Partial<GeneratedQuestionItem>) => {
    const updated = [...generatedQuestions];
    updated[index] = { ...updated[index], ...partial };
    setGeneratedQuestions(updated);
  };

  const handleUpdateOption = (qIndex: number, optIndex: number, text: string) => {
    const updated = [...generatedQuestions];
    const newOptions = [...updated[qIndex].options];
    newOptions[optIndex] = text;
    updated[qIndex].options = newOptions;
    setGeneratedQuestions(updated);
  };

  const handleRemoveQuestion = (index: number) => {
    setGeneratedQuestions(generatedQuestions.filter((_, i) => i !== index));
  };

  const handleAddBlankQuestion = () => {
    setGeneratedQuestions([
      ...generatedQuestions,
      {
        trigger_type: contentType === 'video' ? 'timestamp_seconds' : 'page_number',
        trigger_value: 30,
        question: 'New custom checkpoint question',
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correct_answer_index: 0,
        explanation: 'Detailed explanation for this checkpoint question.',
      },
    ]);
  };

  const handlePublish = () => {
    if (!selectedSubGroup || !moduleTitle || !lessonTitle || generatedQuestions.length === 0) {
      alert('Please ensure module details and at least 1 checkpoint question are present.');
      return;
    }

    LearnStore.addModuleWithLesson({
      subGroupId: selectedSubGroup,
      moduleTitle,
      moduleDescription,
      difficulty,
      lessonTitle,
      contentType,
      sourceUrl,
      extractedText: rawContentText,
      questions: generatedQuestions,
    });

    setPublishSuccess(true);
    if (onPublished) onPublished();
  };

  return (
    <div className="space-y-8">
      
      {/* SECTION 1: INGESTION INPUTS */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6">
        <div>
          <span className="text-xs uppercase font-bold text-cyan-400 bg-cyan-950/60 px-3 py-1 rounded-full border border-cyan-800/60">
            Step 1: Ingestion & Curriculum Taxonomy
          </span>
          <h2 className="text-xl font-bold text-white mt-2">Multimodal Asset Ingestion</h2>
          <p className="text-xs text-slate-400">
            Ingest unstructured lecture texts, video streams, or slide decks to automatically generate competency checkpoints.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Curriculum Sub-Group</label>
            <select
              value={selectedSubGroup}
              onChange={(e) => setSelectedSubGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#121526] border border-white/10 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {subGroups.map((sg) => (
                <option key={sg.id} value={sg.id}>
                  {sg.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Difficulty Tier</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as ExperienceLevel)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#121526] border border-white/10 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Module Title</label>
            <input
              type="text"
              value={moduleTitle}
              onChange={(e) => setModuleTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#121526] border border-white/10 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g. Next.js Server Components"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Lesson Title</label>
            <input
              type="text"
              value={lessonTitle}
              onChange={(e) => setLessonTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#121526] border border-white/10 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g. RSC Mental Model"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Media Format</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setContentType('video')}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  contentType === 'video'
                    ? 'bg-indigo-600/30 border-indigo-500 text-white'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <Video className="w-3.5 h-3.5 text-indigo-400" />
                <span>Video Stream</span>
              </button>

              <button
                type="button"
                onClick={() => setContentType('pdf')}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  contentType === 'pdf'
                    ? 'bg-cyan-600/30 border-cyan-500 text-white'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                <span>PDF Document</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Source URL (YouTube / Vimeo / MP4 / PDF)
            </label>
            <input
              type="text"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#121526] border border-white/10 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="https://..."
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Raw Content / Lecture Subtitles & Transcript (Extracted Text)
          </label>
          <textarea
            rows={4}
            value={rawContentText}
            onChange={(e) => setRawContentText(e.target.value)}
            className="w-full p-3.5 rounded-xl bg-[#121526] border border-white/10 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none leading-relaxed"
            placeholder="Paste textbook excerpts or video transcripts..."
          />
        </div>

        <div>
          <button
            type="button"
            disabled={isGenerating || !rawContentText}
            onClick={handleGenerateQuiz}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition transform active:scale-95 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Checkpoints with Gemini 2.5 Flash...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-200" />
                <span>Auto-Generate Checkpoints with Gemini 2.5 Flash</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* SECTION 2: CHECKPOINT INSPECTION & TUNING */}
      {generatedQuestions.length > 0 && (
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase font-bold text-indigo-400 bg-indigo-950/60 px-3 py-1 rounded-full border border-indigo-800/60">
                Step 2: Review & Calibrate Checkpoints
              </span>
              <h2 className="text-xl font-bold text-white mt-2">
                Generated Checkpoint Micro-Quizzes ({generatedQuestions.length})
              </h2>
            </div>

            <button
              onClick={handleAddBlankQuestion}
              className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-white/10"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Checkpoint</span>
            </button>
          </div>

          <div className="space-y-6">
            {generatedQuestions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="bg-[#121526] p-5 rounded-2xl border border-white/10 space-y-4 relative"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 text-xs font-bold flex items-center justify-center">
                      {qIdx + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-slate-400 font-semibold">
                        Trigger ({q.trigger_type === 'timestamp_seconds' ? 'Seconds' : 'Page'}):
                      </label>
                      <input
                        type="number"
                        value={q.trigger_value}
                        onChange={(e) =>
                          handleUpdateQuestion(qIdx, { trigger_value: Number(e.target.value) })
                        }
                        className="w-20 px-2 py-1 bg-black/40 border border-white/10 rounded-lg text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveQuestion(qIdx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition"
                    title="Delete Question"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                    Question Stem
                  </label>
                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) => handleUpdateQuestion(qIdx, { question: e.target.value })}
                    className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-xl text-xs text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] text-slate-400 font-semibold">
                    Options (Select radio button for Correct Option)
                  </label>
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-answer-${qIdx}`}
                        checked={q.correct_answer_index === oIdx}
                        onChange={() => handleUpdateQuestion(qIdx, { correct_answer_index: oIdx })}
                        className="accent-emerald-500 w-4 h-4"
                        title="Mark as correct"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => handleUpdateOption(qIdx, oIdx, e.target.value)}
                        className={`flex-1 px-3 py-1.5 bg-black/20 border rounded-lg text-xs ${
                          q.correct_answer_index === oIdx
                            ? 'border-emerald-500/60 text-emerald-200'
                            : 'border-white/10 text-slate-300'
                        }`}
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                    Remediation Explanation
                  </label>
                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) => handleUpdateQuestion(qIdx, { explanation: e.target.value })}
                    className="w-full px-3 py-1.5 bg-black/30 border border-white/10 rounded-lg text-xs text-slate-300"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* PUBLISH ACTION */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            {publishSuccess ? (
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold bg-emerald-950/40 px-3 py-1.5 rounded-lg border border-emerald-800">
                <CheckCircle2 className="w-4 h-4" />
                <span>Module & Checkpoints Published into Curriculum!</span>
              </div>
            ) : (
              <div className="text-xs text-slate-400">
                Ready to commit module to active curriculum
              </div>
            )}

            <button
              type="button"
              onClick={handlePublish}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition transform active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>Publish Module to Curriculum</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
