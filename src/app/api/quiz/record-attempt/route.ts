import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const { questionId, selectedOption, isCorrect, moduleId, score } = await req.json();

    const supabase = await createClient();

    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user && questionId !== undefined) {
        // Record Attempt
        await supabase.from('user_quiz_attempts').insert({
          user_id: user.id,
          question_id: questionId,
          selected_option: selectedOption,
          is_correct: isCorrect,
        });

        // Update module progress if moduleId and score are supplied
        if (moduleId && score !== undefined) {
          const status = score >= 80 ? 'completed' : 'needs_review';
          await supabase.from('user_module_progress').upsert({
            user_id: user.id,
            module_id: moduleId,
            status,
            score,
            completed_at: score >= 80 ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Record attempt error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
