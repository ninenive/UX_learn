import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { experience_level } = body;

    const supabase = await createClient();

    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { error } = await supabase
          .from('profiles')
          .update({ experience_level, updated_at: new Date().toISOString() })
          .eq('id', user.id);

        if (error) throw error;
      }
    }

    return NextResponse.json({ success: true, experience_level });
  } catch (err: any) {
    console.error('Profile update error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
