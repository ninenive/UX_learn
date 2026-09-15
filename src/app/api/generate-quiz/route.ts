import { NextRequest, NextResponse } from 'next/server';
import { generateQuizFromContent } from '@/lib/gemini';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(req: NextRequest) {
  try {
    const { lessonId, contentType, rawContentText, targetDifficulty } = await req.json();

    if (!rawContentText) {
      return NextResponse.json(
        { error: 'Missing required parameter: rawContentText.' },
        { status: 400 }
      );
    }

    // Generate questions using Gemini 2.5 Flash / Smart LLM Schema
    const questions = await generateQuizFromContent({
      rawContentText,
      contentType: contentType || 'video',
      targetDifficulty: targetDifficulty || 'intermediate',
    });

    // If Supabase Admin client is configured and lessonId is present, persist to database
    const supabase = createAdminClient();
    if (supabase && lessonId) {
      const dbPayload = questions.map((q) => ({
        lesson_id: lessonId,
        trigger_type: q.trigger_type,
        trigger_value: q.trigger_value,
        question: q.question,
        options: q.options,
        correct_answer_index: q.correct_answer_index,
        explanation: q.explanation,
      }));

      const { data, error: dbError } = await supabase
        .from('checkpoint_questions')
        .insert(dbPayload)
        .select();

      if (!dbError && data) {
        return NextResponse.json({ success: true, count: data.length, questions: data });
      }
    }

    return NextResponse.json({ success: true, count: questions.length, questions });
  } catch (err: any) {
    console.error('Quiz generation route error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
