const { Resend } = require('resend');
const nodemailer = require('nodemailer');

let cachedResend = null;
let cachedTransport = null;

function getResendClient() {
  if (cachedResend) {
    return cachedResend;
  }

  if (process.env.RESEND_API_KEY) {
    cachedResend = new Resend(process.env.RESEND_API_KEY);
    return cachedResend;
  }

  return null;
}

function getMailerTransport() {
  if (cachedTransport) {
    return cachedTransport;
  }

  if (process.env.SMTP_URL) {
    cachedTransport = nodemailer.createTransport(process.env.SMTP_URL);
    return cachedTransport;
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    cachedTransport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    return cachedTransport;
  }

  return null;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSignupOtpTemplate({ name, otp }) {
  const safeName = escapeHtml(name || 'there');
  const safeOtp = escapeHtml(otp);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Rummage verification code</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1f2937;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;padding:24px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td style="padding:32px 32px 16px 32px;">
              <h1 style="margin:0;font-size:22px;font-weight:700;color:#111827;">Rummage</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 8px 32px;">
              <p style="margin:0 0 12px 0;font-size:16px;line-height:1.6;">Hi ${safeName},</p>
              <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#4b5563;">Use the verification code below to finish creating your Rummage account. This code expires in 10 minutes.</p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:0 32px 24px 32px;">
              <div style="display:inline-block;background-color:#111827;color:#ffffff;font-size:32px;font-weight:700;letter-spacing:8px;padding:16px 28px;border-radius:12px;">${safeOtp}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 32px 32px;">
              <p style="margin:0;font-size:13px;line-height:1.6;color:#9ca3af;">If you did not request this code, you can safely ignore this email.</p>
            </td>
          </tr>
        </table>
        <p style="margin:16px 0 0 0;font-size:12px;color:#9ca3af;">&copy; 2026 Rummage Inc. All rights reserved.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

const DEFAULT_FROM = 'Rummage <onboarding@resend.dev>';

// Accepts either "email@example.com" or "Name <email@example.com>" formats.
function resolveFromAddress() {
  const configured = (process.env.EMAIL_FROM || '').trim();
  if (!configured) {
    return DEFAULT_FROM;
  }

  const plainEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const namedEmail = /^.+<[^\s@]+@[^\s@]+\.[^\s@]+>$/;
  if (plainEmail.test(configured) || namedEmail.test(configured)) {
    return configured;
  }

  // EMAIL_FROM is set but not a valid address (e.g. just a brand name).
  // Use it as the display name with the default verified sender so email still sends.
  console.warn(
    `EMAIL_FROM ("${configured}") is not a valid email address. Falling back to default sender. ` +
      'Set EMAIL_FROM to "Name <you@yourdomain.com>" using a domain verified in Resend.'
  );
  return `${configured} <onboarding@resend.dev>`;
}

async function sendSignupOtpEmail(toEmail, otp, displayName = '') {
  const fromAddress = resolveFromAddress();
  const html = renderSignupOtpTemplate({ name: displayName, otp });
  const text = `Hi${displayName ? ` ${displayName}` : ''}, your Rummage verification code is ${otp}. It expires in 10 minutes.`;
  const subject = 'Your Rummage verification code';

  // Prefer Resend when configured (works reliably on serverless / Vercel).
  const resend = getResendClient();
  if (resend) {
    const { error } = await resend.emails.send({
      from: fromAddress,
      to: toEmail,
      subject,
      text,
      html
    });

    if (error) {
      console.error('Resend email error:', error);
      throw new Error('Failed to send verification email.');
    }

    return { delivered: true, provider: 'resend' };
  }

  // Fallback to SMTP transport if provided.
  const transport = getMailerTransport();
  if (transport) {
    await transport.sendMail({
      from: process.env.SMTP_USER || fromAddress,
      to: toEmail,
      subject,
      text,
      html
    });

    return { delivered: true, provider: 'smtp' };
  }

  // No email provider configured.
  console.warn(`[OTP fallback] Email transport not configured. OTP for ${toEmail}: ${otp}`);
  return { delivered: false, fallback: true };
}

async function sendResendOtpEmail(toEmail, otp, displayName = '') {
  return sendSignupOtpEmail(toEmail, otp, displayName);
}

module.exports = {
  sendSignupOtpEmail,
  sendResendOtpEmail
};
