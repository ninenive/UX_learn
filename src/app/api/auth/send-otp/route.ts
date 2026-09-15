import { NextResponse } from 'next/server';
import { sendOtpEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp, isNewUser } = body;

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, message: 'Valid email address required.' },
        { status: 400 }
      );
    }

    if (!otp || typeof otp !== 'string' || otp.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Valid 6-digit OTP required.' },
        { status: 400 }
      );
    }

    const result = await sendOtpEmail({
      to: email,
      otp,
      isNewUser: Boolean(isNewUser),
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('API /api/auth/send-otp error:', err);
    return NextResponse.json(
      { success: false, message: err.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
