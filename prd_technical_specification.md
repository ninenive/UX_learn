# Product Requirement Document (PRD) & Technical Specification
## System Name: Adaptive Multimodal Learning & Assessment Platform (LearnAdaptive)

---

## 1. Executive Summary & Objective

### 1.1 Product Vision
**LearnAdaptive** is an adaptive, multimodal learning management tool designed to ingest unstructured multi-format source materials—specifically PDF textbooks, presentation slide decks (PDF/PPTX), and video streams (YouTube, Vimeo, MP4)—and deliver structured, competency-gated curricula. 

The platform personalizes learning paths based on the learner's self-selected experience level (`beginner`, `intermediate`, `advanced`). To ensure active engagement and verifiable retention, the platform programmatically parses content and leverages a large language model (Gemini 2.5 Flash) to generate and inject interactive checkpoint micro-quizzes directly inside video playback and document reading interfaces. Subsequent lessons and modules remain locked until learners attain an $80\%$ passing threshold.

### 1.2 Zero-Cost Operational Constraint
The entire platform architecture is strictly designed to operate within **100% free-tier** infrastructure limits for development and small-scale deployment without requiring paid API commitments:
* **Frontend & Hosting:** Next.js (App Router, React 19, TypeScript) hosted on Vercel's hobby tier.
* **Backend, Authentication & Database:** Supabase free tier (PostgreSQL, Supabase Auth for Google OAuth, Row Level Security, 500 MB DB storage, 1 GB file storage).
* **LLM Intelligence:** Google AI Studio (Gemini 2.5 Flash free tier API with native JSON schema outputs).
* **Media & Documents:** `react-player` (client-side video stream rendering for YouTube/Vimeo/direct MP4) and `react-pdf` / `pdfjs-dist` (client-side parsing and rendering).

---

## 2. User Personas & Core Journeys

### 2.1 Personas
1. **The Learner:** Signs in with Google, self-identifies skill proficiency, navigates domain sub-groups, studies multimodal media, completes synchronized checkpoint assessments, and tracks progress towards mastery certificates.
2. **The Content Admin / Instructor:** Uploads lecture slides, textbook excerpts, or video links; triggers automated LLM quiz generation; inspects and edits questions; configures module prerequisites; and publishes tracks.

### 2.2 End-to-End Learner Journey
```text
┌─────────────────────────┐
│ Google OAuth 2.0 Login  │
└───────────┬─────────────┘
            ▼
┌──────────────────────────────────────────────┐
│ First Login Check:                           │
│ Is profiles.experience_level defined?        │
│ ├─ NO  ──> Force redirect to /onboarding     │
│ └─ YES ──> Route to /dashboard               │
└───────────┬──────────────────────────────────┘
            ▼
┌──────────────────────────────────────────────┐
│ Adaptive Catalog (/dashboard):               │
│ - Filter modules based on selected level     │
│ - Display completion % and module locks      │
└───────────┬──────────────────────────────────┘
            ▼
┌──────────────────────────────────────────────┐
│ Interactive Workspace (/modules/[id]):       │
│ - Video Player or PDF Document Viewer        │
│ - Telemetry polling (playback/page number)   │
└───────────┬──────────────────────────────────┘
            ▼
┌──────────────────────────────────────────────┐
│ Checkpoint Trigger Hit (Timestamp or Page):   │
│ - Freeze media playback or scroll state      │
│ - Display Modal with 4-choice question       │
│ - Immediate remediation on submission        │
└───────────┬──────────────────────────────────┘
            ▼
┌──────────────────────────────────────────────┐
│ Module Gating Logic:                         │
│ - If First-Attempt Score >= 80%:             │
│     * Mark user_module_progress = completed  │
│     * Unlock next sequential module          │
│ - If Score < 80%:                            │
│     * Mark user_module_progress = review     │
│     * Direct user to re-read/re-watch        │
└──────────────────────────────────────────────┘
```

---

## 3. System Architecture & Tech Stack

```text
               ┌────────────────────────────────────────────┐
               │         Client Browser (Next.js 14+)       │
               │  - Tailwind CSS + shadcn/ui components    │
               │  - react-player (YouTube / Vimeo / MP4)   │
               │  - react-pdf / pdfjs-dist                 │
               └──────────────┬──────────────────┬──────────┘
                              │                  │
                    Server-Side / Client SQL     │ Next.js Route Handlers
                    via Supabase JS SDK          │ (/api/generate-quiz)
                              │                  │
                              ▼                  ▼
     ┌───────────────────────────────────┐    ┌───────────────────────────────┐
     │         Supabase Cloud            │    │       Google AI Studio        │
     │  - PostgreSQL 15+                 │    │  - Gemini 2.5 Flash API       │
     │  - GoTrue (Google OAuth 2.0)      │    │  - JSON Structured Output     │
     │  - Row Level Security (RLS)       │    │  - Temperature 0.2 (low bias) │
     │  - Supabase Storage (PDF buckets) │    └───────────────────────────────┘
     └───────────────────────────────────┘
```

| Layer | Technology | Cost / Free Tier Allocation |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router, TypeScript) | Open-source |
| **Hosting** | Vercel | Free Hobby tier (100 GB bandwidth) |
| **Auth & Database** | Supabase PostgreSQL | Free tier (500 MB DB, 50,000 MAU) |
| **File Storage** | Supabase Storage / Cloudflare R2 | 1 GB free on Supabase; 10 GB free on R2 |
| **LLM Inference** | Gemini 2.5 Flash API | Free tier (15 RPM, 1M context window) |
| **Styling** | Tailwind CSS + Lucide Icons + shadcn/ui | Open-source |
| **Media Delivery** | `react-player` & `pdfjs-dist` | In-browser client-side rendering |

---

## 4. Comprehensive Database Schema (PostgreSQL DDL)

Copy and execute the following SQL script directly within the **Supabase SQL Editor**:

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 1. PROFILES (Extends Supabase auth.users)
-- ==============================================================================
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    experience_level TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Automatic trigger to populate public.profiles when auth.users signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- 2. CURRICULUM TAXONOMY (Tracks, Sub-Groups, Modules, Lessons)
-- ==============================================================================
CREATE TABLE public.tracks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    order_index INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE public.sub_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    track_id UUID NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    order_index INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE public.modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sub_group_id UUID NOT NULL REFERENCES public.sub_groups(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    prerequisite_module_id UUID REFERENCES public.modules(id) ON DELETE SET NULL,
    order_index INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(sub_group_id, slug)
);

CREATE TABLE public.lessons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content_type TEXT NOT NULL CHECK (content_type IN ('video', 'pdf', 'slides')),
    source_url TEXT NOT NULL, -- Direct MP4, YouTube link, or Supabase Storage public URL
    extracted_text TEXT,      -- Text content used for LLM generation
    order_index INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- 3. CHECKPOINT QUESTIONS & QUIZZES
-- ==============================================================================
CREATE TABLE public.checkpoint_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    trigger_type TEXT NOT NULL CHECK (trigger_type IN ('timestamp_seconds', 'page_number', 'end_of_lesson')),
    trigger_value INT NOT NULL DEFAULT 0, -- Seconds for video, page number for PDF/slides
    question TEXT NOT NULL,
    options JSONB NOT NULL,               -- Array of strings: ["Option A", "Option B", "Option C", "Option D"]
    correct_answer_index INT NOT NULL CHECK (correct_answer_index BETWEEN 0 AND 3),
    explanation TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- 4. USER TELEMETRY, ATTEMPTS & PROGRESSION GATING
-- ==============================================================================
CREATE TABLE public.user_module_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('not_started', 'in_progress', 'completed', 'needs_review')) DEFAULT 'not_started',
    score NUMERIC(5,2) DEFAULT 0.00 NOT NULL,
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, module_id)
);

CREATE TABLE public.user_quiz_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.checkpoint_questions(id) ON DELETE CASCADE,
    selected_option INT NOT NULL CHECK (selected_option BETWEEN 0 AND 3),
    is_correct BOOLEAN NOT NULL,
    attempt_number INT DEFAULT 1 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==============================================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sub_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkpoint_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_module_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_quiz_attempts ENABLE ROW LEVEL SECURITY;

-- Catalog is publicly readable
CREATE POLICY "Public tracks are viewable by everyone" ON public.tracks FOR SELECT USING (true);
CREATE POLICY "Public sub_groups are viewable by everyone" ON public.sub_groups FOR SELECT USING (true);
CREATE POLICY "Public modules are viewable by everyone" ON public.modules FOR SELECT USING (true);
CREATE POLICY "Public lessons are viewable by everyone" ON public.lessons FOR SELECT USING (true);
CREATE POLICY "Public questions are viewable by everyone" ON public.checkpoint_questions FOR SELECT USING (true);

-- User Profiles: Read and update only own profile
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- User Progress: Read and write only own progress records
CREATE POLICY "Users can manage own module progress" ON public.user_module_progress
    FOR ALL USING (auth.uid() = user_id);

-- User Attempts: Read and insert only own attempts
CREATE POLICY "Users can log their own quiz attempts" ON public.user_quiz_attempts
    FOR ALL USING (auth.uid() = user_id);
```

---

## 5. Automated LLM Quiz Generation Pipeline

### 5.1 System Prompt & Schema Specification
The generation endpoint extracts text representations of learning assets (PDF text, slide transcriptions, or video subtitle transcripts) and sends them to Gemini 2.5 Flash with a strict JSON schema enforcement to ensure deterministic output.

### 5.2 Next.js API Route Handler (`/app/api/generate-quiz/route.ts`)
Install prerequisites: `npm install @google/genai @supabase/supabase-js`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

// Initialize the Google Gen AI SDK
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
});

// Initialize Supabase Admin for inserting parsed questions
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

export async function POST(req: NextRequest) {
  try {
    const { lessonId, contentType, rawContentText, targetDifficulty } = await req.json();

    if (!lessonId || !rawContentText) {
      return NextResponse.json(
        { error: "Missing required parameters: lessonId and rawContentText." },
        { status: 400 }
      );
    }

    const systemInstruction = `
You are a psychometric curriculum designer creating checkpoints for an e-learning platform.
Analyze the provided study material and generate interleaved checkpoint questions.
Difficulty level: ${targetDifficulty || "intermediate"}.

Rules:
1. Formulate 3 to 5 multi-choice questions covering key conceptual leaps.
2. Each question must have exactly 4 options. Distractors must reflect plausible misconceptions.
3. For videos, distribute trigger_value across natural timestamps (e.g., 90, 240, 480 seconds).
4. For PDFs or presentations, distribute trigger_value across sequential page numbers (e.g., page 2, 5, 8).
5. Output MUST conform strictly to the specified JSON schema without any markdown formatting.
`;

    // Define JSON schema with the Google Gen AI SDK
    const quizResponseSchema = {
      type: Type.OBJECT,
      properties: {
        quiz_items: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              trigger_type: {
                type: Type.STRING,
                enum: ["timestamp_seconds", "page_number", "end_of_lesson"],
              },
              trigger_value: {
                type: Type.INTEGER,
                description: "Seconds in video or page number in reading material",
              },
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                minItems: 4,
                maxItems: 4,
              },
              correct_answer_index: {
                type: Type.INTEGER,
                description: "Zero-based index of correct option (0-3)",
              },
              explanation: {
                type: Type.STRING,
                description: "Clear breakdown of why the answer is correct",
              },
            },
            required: [
              "trigger_type",
              "trigger_value",
              "question",
              "options",
              "correct_answer_index",
              "explanation",
            ],
          },
        },
      },
      required: ["quiz_items"],
    };

    // Invoke Gemini 2.5 Flash
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: `Content Source Text:\n${rawContentText}` }],
        },
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: quizResponseSchema,
      },
    });

    const outputText = response.text();
    if (!outputText) {
      throw new Error("No response returned from Gemini.");
    }

    const parsedData = JSON.parse(outputText);
    const questions = parsedData.quiz_items;

    // Persist questions to Supabase
    const dbPayload = questions.map((q: any) => ({
      lesson_id: lessonId,
      trigger_type: q.trigger_type,
      trigger_value: q.trigger_value,
      question: q.question,
      options: q.options,
      correct_answer_index: q.correct_answer_index,
      explanation: q.explanation,
    }));

    const { data, error: dbError } = await supabase
      .from("checkpoint_questions")
      .insert(dbPayload)
      .select();

    if (dbError) throw dbError;

    return NextResponse.json({ success: true, count: data.length, questions: data });
  } catch (err: any) {
    console.error("Quiz generation error:", err);
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
```

---

## 6. Frontend Specifications & Key Components

### 6.1 Onboarding Experience Flow (`/app/onboarding/page.tsx`)
* When a user signs in, verify if `profiles.experience_level` is set.
* If null, display 3 interactive choice cards:
  * **Beginner:** "New to the domain. Focus on fundamentals, core syntax, and essential concepts."
  * **Intermediate:** "Some practical experience. Focus on trade-offs, architecture patterns, and optimizations."
  * **Advanced:** "Senior practitioner. Focus on internal implementations, performance bottlenecks, and edge cases."
* On selection, submit a PATCH request to `/api/profile` updating the database, then route to `/dashboard`.

### 6.2 Adaptive Dashboard (`/app/dashboard/page.tsx`)
* Retrieve learner's `experience_level`.
* Fetch Tracks and Sub-Groups.
* Query `modules` where `difficulty = experience_level` OR prerequisites have been fulfilled in `user_module_progress`.
* Render progress indicators ($0-100\%$) and disable click access on locked modules.

### 6.3 Multimodal Lesson Viewer & Interleaved Modal Component (`/components/LessonViewer.tsx`)
```tsx
"use client";

import React, { useState, useRef } from "react";
import ReactPlayer from "react-player";

interface CheckpointQuestion {
  id: string;
  trigger_type: "timestamp_seconds" | "page_number" | "end_of_lesson";
  trigger_value: number;
  question: string;
  options: string[];
  correct_answer_index: number;
  explanation: string;
}

interface LessonViewerProps {
  lessonId: string;
  contentType: "video" | "pdf";
  sourceUrl: string;
  questions: CheckpointQuestion[];
  onModuleComplete: (passed: boolean, score: number) => void;
}

export default function LessonViewer({
  contentType,
  sourceUrl,
  questions,
  onModuleComplete,
}: LessonViewerProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [activeQuestion, setActiveQuestion] = useState<CheckpointQuestion | null>(null);
  const [answeredIds, setAnsweredIds] = useState<Set<string>>(new Set());
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [scoreTracker, setScoreTracker] = useState<{ total: number; correct: number }>({
    total: questions.length,
    correct: 0,
  });

  const playerRef = useRef<ReactPlayer>(null);

  // Monitor video playback and pause precisely on checkpoint triggers
  const handleProgress = (state: { playedSeconds: number }) => {
    if (!isPlaying) return;

    const currentSec = Math.floor(state.playedSeconds);
    const trigger = questions.find(
      (q) =>
        q.trigger_type === "timestamp_seconds" &&
        Math.abs(q.trigger_value - currentSec) <= 1 &&
        !answeredIds.has(q.id)
    );

    if (trigger) {
      setIsPlaying(false);
      setActiveQuestion(trigger);
    }
  };

  const handleAnswerSubmit = async () => {
    if (selectedOption === null || !activeQuestion) return;

    const isCorrect = selectedOption === activeQuestion.correct_answer_index;
    setIsSubmitted(true);

    if (isCorrect) {
      setScoreTracker((prev) => ({ ...prev, correct: prev.correct + 1 }));
    }

    // Record user answer telemetry
    await fetch("/api/quiz/record-attempt", {
      method: "POST",
      body: JSON.stringify({
        questionId: activeQuestion.id,
        selectedOption,
        isCorrect,
      }),
    });
  };

  const handleResumePlayback = () => {
    if (activeQuestion) {
      setAnsweredIds((prev) => new Set(prev).add(activeQuestion.id));
    }
    setActiveQuestion(null);
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsPlaying(true);

    // If all questions are cleared, compute grade
    if (answeredIds.size + 1 >= questions.length) {
      const finalPercentage = ((scoreTracker.correct + (isSubmitted && selectedOption === activeQuestion?.correct_answer_index ? 1 : 0)) / scoreTracker.total) * 100;
      onModuleComplete(finalPercentage >= 80, finalPercentage);
    }
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto rounded-xl overflow-hidden shadow-2xl bg-neutral-900 border border-neutral-800">
      {contentType === "video" ? (
        <div className="aspect-video w-full relative">
          <ReactPlayer
            ref={playerRef}
            url={sourceUrl}
            playing={isPlaying}
            controls={true}
            width="100%"
            height="100%"
            onProgress={handleProgress}
          />
        </div>
      ) : (
        <div className="p-8 text-neutral-300 text-center">
          {/* PDF Viewer using react-pdf or iframe fallback */}
          <iframe src={`${sourceUrl}#toolbar=0`} className="w-full h-[600px] border-none rounded-lg" />
        </div>
      )}

      {/* Synchronized Checkpoint Question Overlay */}
      {activeQuestion && (
        <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-neutral-950 border border-neutral-700 rounded-2xl max-w-lg w-full p-6 shadow-xl text-neutral-100">
            <span className="text-xs uppercase tracking-wider font-semibold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800">
              Checkpoint Assessment
            </span>
            <h3 className="text-lg font-bold mt-3">{activeQuestion.question}</h3>

            <div className="space-y-2 mt-4">
              {activeQuestion.options.map((opt, idx) => {
                let btnStyle = "border-neutral-700 bg-neutral-900 hover:bg-neutral-800";
                if (isSubmitted) {
                  if (idx === activeQuestion.correct_answer_index) {
                    btnStyle = "border-emerald-500 bg-emerald-950/60 text-emerald-300";
                  } else if (idx === selectedOption) {
                    btnStyle = "border-rose-500 bg-rose-950/60 text-rose-300";
                  }
                } else if (selectedOption === idx) {
                  btnStyle = "border-blue-500 bg-blue-950/40 text-white";
                }

                return (
                  <button
                    key={idx}
                    disabled={isSubmitted}
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full text-left p-3 rounded-lg border transition-all text-sm flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {isSubmitted && (
              <div className="mt-4 p-3 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-300">
                <span className="font-bold text-white">Explanation: </span>
                {activeQuestion.explanation}
              </div>
            )}

            <div className="mt-6 flex justify-end">
              {!isSubmitted ? (
                <button
                  disabled={selectedOption === null}
                  onClick={handleAnswerSubmit}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-sm font-semibold transition"
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  onClick={handleResumePlayback}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold transition"
                >
                  Resume Learning
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

---

## 7. Mastery Progression & Gating Math

Module completion is calculated via:

$$\text{Final Mastery Score} = \left( \frac{\sum \text{First-Attempt Correct Questions}}{\text{Total Checkpoint Questions}} \right) \times 100$$

### Unlocking Logic:
1. When a user completes all checkpoint questions in module $M_k$, calculate $\text{Final Score}$.
2. If $\text{Final Score} \ge 80\%$:
   * Set `user_module_progress.status = 'completed'`
   * Set `user_module_progress.score = Final Score`
   * Enable access to module $M_{k+1}$ where `prerequisite_module_id = M_k.id`.
3. If $\text{Final Score} < 80\%$:
   * Set `user_module_progress.status = 'needs_review'`
   * Keep module $M_{k+1}$ locked.
   * Highlight failed checkpoints and allow user to review source sections before re-attempting.

---

## 8. Step-by-Step AI Agent Execution Plan

When feeding this PRD to an AI coding agent (e.g., Cursor, Claude Code, Aider), follow this precise execution order:

### Step 1: Project Initialization & Dependencies
```bash
npx create-next-app@latest learn-adaptive --typescript --tailwind --eslint --app --src-dir=false
cd learn-adaptive
npm install @supabase/supabase-js @supabase/ssr @google/genai react-player react-pdf pdfjs-dist lucide-react clsx tailwind-merge
```

### Step 2: Environment Variables Configuration (`.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GEMINI_API_KEY=your-google-ai-studio-gemini-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Step 3: Database & Auth Setup
* Copy Section 4 DDL into Supabase SQL editor and execute.
* Enable **Google Provider** in Supabase Console under **Authentication -> Providers**. Add callback URI: `http://localhost:3000/auth/callback`.

### Step 4: Core Routing Implementation
1. `/auth/callback/route.ts`: Exchange code for session.
2. `/onboarding/page.tsx`: Experience tier selection form (`beginner`, `intermediate`, `advanced`).
3. `/dashboard/page.tsx`: Group modules by difficulty, displaying progression locks.
4. `/modules/[id]/page.tsx`: Render `LessonViewer` with checkpoints loaded from `checkpoint_questions`.
5. `/api/generate-quiz/route.ts`: Insert the Gemini 2.5 Flash route from Section 5.2.
6. `/api/quiz/record-attempt/route.ts`: Log telemetry to `user_quiz_attempts` and update `user_module_progress`.