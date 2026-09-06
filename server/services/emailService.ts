import nodemailer, { type Transporter } from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

let transporterInstance: Transporter | null = null;

/**
 * Lazy initialize the nodemailer transport if SMTP environment variables are defined.
 */
function getTransporter(): Transporter | null {
  if (transporterInstance) return transporterInstance;

  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    try {
      transporterInstance = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
      console.log(`[Email Service] Configured SMTP transporter connected to ${host}:${port}`);
      return transporterInstance;
    } catch (err) {
      console.error('[Email Service] Failed to initialize SMTP transporter:', err);
      return null;
    }
  }

  return null;
}

/**
 * Dispatch an email via configured SMTP transport or simulated preview logger
 */
export async function sendEmail(options: SendEmailOptions): Promise<{ success: boolean; mode: 'smtp' | 'simulated'; messageId?: string }> {
  const from = process.env.SMTP_FROM || '"Capacity Connect" <noreply@capacityconnect.org>';
  const transporter = getTransporter();

  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        text: options.text || options.html.replace(/<[^>]+>/g, ''),
        html: options.html,
      });
      console.log(`[Email Service] Email successfully sent to ${options.to}. MessageId: ${info.messageId}`);
      return { success: true, mode: 'smtp', messageId: info.messageId };
    } catch (err: any) {
      console.error(`[Email Service] Error sending email via SMTP to ${options.to}:`, err.message);
      // Fallback to simulated delivery log so flow is never broken
    }
  }

  // Simulated email dispatch (useful in sandbox, previews, and before SMTP is configured)
  console.log('=======================================================');
  console.log(`[SIMULATED EMAIL DISPATCH]`);
  console.log(`To: ${options.to}`);
  console.log(`Subject: ${options.subject}`);
  console.log(`Body (Plain Text):`);
  console.log(options.text || options.html.replace(/<[^>]+>/g, ' ').slice(0, 300));
  console.log('=======================================================');

  return { success: true, mode: 'simulated' };
}

/**
 * Generate and dispatch a password reset email
 */
export async function sendPasswordResetEmail(
  toEmail: string,
  fullName: string,
  resetUrl: string,
  token: string
): Promise<{ success: boolean; mode: 'smtp' | 'simulated' }> {
  const subject = 'Password Reset Request - Capacity Connect';

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0c0d12; color: #ffffff; margin: 0; padding: 24px; }
    .card { max-width: 540px; margin: 0 auto; background: #151720; border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; padding: 32px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    .badge { display: inline-block; padding: 4px 12px; background: rgba(59, 130, 246, 0.2); border: 1px solid rgba(59, 130, 246, 0.4); border-radius: 9999px; color: #60a5fa; font-size: 11px; font-weight: 600; text-transform: uppercase; margin-bottom: 16px; }
    h1 { font-size: 22px; font-weight: 700; color: #ffffff; margin-top: 0; margin-bottom: 12px; }
    p { font-size: 14px; line-height: 1.6; color: #a1a1aa; margin: 12px 0; }
    .btn { display: inline-block; background-color: #3b82f6; color: #ffffff !important; font-weight: 600; font-size: 14px; text-decoration: none; padding: 12px 28px; border-radius: 10px; margin: 20px 0; }
    .token-box { background: rgba(255,255,255,0.05); border: 1px dashed rgba(255,255,255,0.2); padding: 12px; border-radius: 8px; font-family: monospace; font-size: 12px; color: #e4e4e7; word-break: break-all; margin: 16px 0; }
    .footer { font-size: 12px; color: #71717a; border-top: 1px solid rgba(255,255,255,0.08); margin-top: 24px; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Capacity Connect Security</div>
    <h1>Password Reset Request</h1>
    <p>Hello ${fullName || 'there'},</p>
    <p>We received a request to reset your password for your <strong>Capacity Connect</strong> account (<code>${toEmail}</code>).</p>
    <p>Click the button below to choose a new password. This reset link is valid for <strong>1 hour</strong>.</p>
    <div style="text-align: center;">
      <a href="${resetUrl}" class="btn" target="_blank">Reset Password</a>
    </div>
    <p>If the button above does not work, copy and paste this link into your web browser:</p>
    <div class="token-box">${resetUrl}</div>
    <p><strong>Reset Code:</strong> <code>${token}</code></p>
    <div class="footer">
      <p>If you did not request a password reset, please disregard this email. Your password will remain unchanged.</p>
      <p>&copy; ${new Date().getFullYear()} Capacity Connect. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `;

  const text = `
Capacity Connect - Password Reset Request

Hello ${fullName || 'there'},

We received a request to reset your password for your Capacity Connect account (${toEmail}).

Please use the link below to set a new password (valid for 1 hour):
${resetUrl}

Or enter your reset token directly on the site:
${token}

If you did not request this, you can safely ignore this email.
  `.trim();

  return await sendEmail({
    to: toEmail,
    subject,
    html,
    text,
  });
}
