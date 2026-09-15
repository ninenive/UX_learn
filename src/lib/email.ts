import { Resend } from 'resend';
import nodemailer from 'nodemailer';

interface SendOtpEmailParams {
  to: string;
  otp: string;
  isNewUser?: boolean;
}

export async function sendOtpEmail({ to, otp, isNewUser }: SendOtpEmailParams): Promise<{
  success: boolean;
  method: 'resend' | 'smtp' | 'local_fallback';
  message: string;
}> {
  const cleanEmail = to.trim().toLowerCase();

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your LearnYouX Verification Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0a0a0a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f2f2f2;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #0a0a0a; padding: 40px 15px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 440px; background-color: #141414; border: 1px solid #262626; border-radius: 16px; padding: 32px; text-align: center;">
          <!-- Brand -->
          <tr>
            <td align="center" style="padding-bottom: 20px;">
              <div style="display: inline-block; width: 44px; height: 44px; background-color: #1f1f1f; border: 1px solid #333333; border-radius: 12px; line-height: 44px; font-size: 22px; text-align: center;">
                🎓
              </div>
              <h1 style="margin: 12px 0 0 0; font-size: 20px; font-weight: 700; color: #f2f2f2; letter-spacing: -0.5px;">LearnYouX</h1>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #8a8a8a;">
                ${isNewUser ? 'Welcome! Complete your account registration' : 'Your one-time sign-in code'}
              </p>
            </td>
          </tr>

          <!-- OTP Box -->
          <tr>
            <td align="center" style="padding: 16px 0 24px 0;">
              <div style="background-color: #0a0a0a; border: 1px solid #333333; border-radius: 12px; padding: 18px 24px; display: inline-block; width: 85%;">
                <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #e8b923;">
                  ${otp}
                </span>
              </div>
            </td>
          </tr>

          <!-- Instructions -->
          <tr>
            <td style="padding-bottom: 24px; text-align: center;">
              <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #c4c4c4;">
                Enter this 6-digit code on the verification screen to ${isNewUser ? 'create your account' : 'sign in'}.
              </p>
              <p style="margin: 8px 0 0 0; font-size: 11px; color: #8a8a8a;">
                This code is valid for 10 minutes. If you did not request this email, please ignore it.
              </p>
            </td>
          </tr>

          <!-- Divider & Footer -->
          <tr>
            <td style="border-top: 1px solid #262626; padding-top: 16px; text-align: center;">
              <p style="margin: 0; font-size: 11px; color: #666666;">
                © ${new Date().getFullYear()} LearnYouX • Adaptive Multimodal Learning Platform
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  // 1. Check for Resend API Key
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey && resendApiKey.startsWith('re_')) {
    try {
      const resend = new Resend(resendApiKey);
      const fromEmail = process.env.RESEND_FROM_EMAIL || 'LearnYouX <onboarding@resend.dev>';

      const data = await resend.emails.send({
        from: fromEmail,
        to: cleanEmail,
        subject: `[LearnYouX] ${otp} is your verification code`,
        html: htmlContent,
      });

      if (data.error) {
        console.error('Resend email error:', data.error);
        return {
          success: false,
          method: 'resend',
          message: data.error.message || 'Failed to send via Resend',
        };
      }

      console.log(`[Resend] OTP successfully dispatched to ${cleanEmail} (ID: ${data.data?.id})`);
      return {
        success: true,
        method: 'resend',
        message: `OTP delivered to ${cleanEmail}`,
      };
    } catch (err: any) {
      console.error('Resend exception:', err);
    }
  }

  // 2. Check for SMTP / Nodemailer
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpPort = Number(process.env.SMTP_PORT || 587);

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || `"LearnYouX" <${smtpUser}>`,
        to: cleanEmail,
        subject: `[LearnYouX] ${otp} is your verification code`,
        html: htmlContent,
      });

      console.log(`[SMTP] OTP successfully dispatched to ${cleanEmail}`);
      return {
        success: true,
        method: 'smtp',
        message: `OTP delivered to ${cleanEmail}`,
      };
    } catch (err: any) {
      console.error('SMTP exception:', err);
    }
  }

  // 3. Fallback: Local Development Mode (Console Output)
  console.log(`\n========================================`);
  console.log(`[LOCAL DEV OTP] Email: ${cleanEmail}`);
  console.log(`[LOCAL DEV OTP] Code:  ${otp}`);
  console.log(`========================================\n`);

  return {
    success: true,
    method: 'local_fallback',
    message: `Verification code generated for ${cleanEmail}`,
  };
}
