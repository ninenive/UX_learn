import Link from 'next/link';
import { 
  Sparkles, 
  GraduationCap, 
  Play, 
  FileText, 
  CheckCircle2, 
  Lock, 
  Award, 
  Zap, 
  ArrowRight, 
  BrainCircuit, 
  ShieldCheck, 
  Layers
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-20 py-8">
      
      {/* HERO SECTION */}
      <section className="relative text-center max-w-4xl mx-auto space-y-6 pt-8">
        
        {/* Ambient Top Glow */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-indigo-300">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Multimodal Ingestion & Adaptive Competency Gating</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold font-heading text-white tracking-tight leading-[1.1]">
          Learn Faster with <br />
          <span className="text-gradient">AI-Synchronized Checkpoints</span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Ingest video streams, presentation decks, and technical textbooks. Experience active video pauses, real-time micro-assessments powered by Gemini 2.5 Flash, and an enforced <span className="text-emerald-400 font-semibold">80% mastery gate</span>.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/onboarding"
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-primary-500 to-cyan-500 hover:opacity-95 text-white font-bold text-sm shadow-xl shadow-indigo-500/25 flex items-center justify-center gap-2 transition transform hover:scale-105 active:scale-95"
          >
            <span>Start Adaptive Learning</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-semibold text-sm transition flex items-center justify-center gap-2"
          >
            <span>Explore Curriculum Tracks</span>
          </Link>
        </div>

        {/* Feature Pill Row */}
        <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>80% Mastery Gating</span>
          </div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-cyan-400" />
            <span>Gemini 2.5 Flash Structured JSON</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>100% Free-Tier Architecture</span>
          </div>
        </div>
      </section>

      {/* CORE 3-PILLAR CARDS */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1 */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-4 relative overflow-hidden group">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
            <Play className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-tight">Synchronized Telemetry</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Video playback and document readers pause automatically at high-cognitive moments, prompting quick 4-option check-ins without losing context.
          </p>
        </div>

        {/* Card 2 */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-4 relative overflow-hidden group">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-tight">Gemini 2.5 Flash Generation</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Instant psychometric quiz generation from raw transcripts and PDFs with deterministic schema enforcement and tailored distractors.
          </p>
        </div>

        {/* Card 3 */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-4 relative overflow-hidden group">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-tight">Strict Competency Gating</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Subsequent lessons and advanced modules stay locked until you achieve $\ge 80\%$ on first-attempt assessments, guaranteeing true retention.
          </p>
        </div>

      </section>

      {/* ADAPTIVE ARCHITECTURE PREVIEW */}
      <section className="glass-panel p-8 sm:p-12 rounded-3xl border border-white/15 relative overflow-hidden">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-xs font-bold text-indigo-300 uppercase tracking-wider">
            Curriculum Structure
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Tracks, Sub-Groups & Adaptive Difficulty Tiers
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Whether you are on the <strong>Beginner</strong>, <strong>Intermediate</strong>, or <strong>Advanced</strong> track, LearnAdaptive filters modules tailored to your level while maintaining progressive unlock chains.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
              <span className="text-xs font-bold text-indigo-400">Full-Stack & React 19</span>
              <p className="text-[11px] text-slate-400">Server Components, Suspense Streaming, Optimistic UI & Supabase RLS.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
              <span className="text-xs font-bold text-cyan-400">Multimodal UX & AI</span>
              <p className="text-[11px] text-slate-400">Interactive Glassmorphic Systems, Gemini JSON Schemas & Telemetry.</p>
            </div>
          </div>

          <div className="pt-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/30"
            >
              <span>Explore Active Curricula</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
