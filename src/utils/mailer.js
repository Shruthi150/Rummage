const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

let cachedTransport = null;
let cachedTemplate = null;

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

function loadSignupOtpTemplate() {
  if (cachedTemplate) {
    return cachedTemplate;
  }

  const templatePath = path.join(__dirname, '..', 'templates', 'signup-otp-email.html');
  cachedTemplate = fs.readFileSync(templatePath, 'utf8');
  return cachedTemplate;
}

function renderSignupOtpTemplate({ name, otp }) {
  return loadSignupOtpTemplate()
    .replace(/{{name}}/g, String(name || 'there'))
    .replace(/{{otp}}/g, String(otp));
}

async function sendSignupOtpEmail(toEmail, otp, displayName = '') {
  const transport = getMailerTransport();
  const fromAddress = process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@rummage.app';
  const html = renderSignupOtpTemplate({ name: displayName, otp });
  const text = `Hi${displayName ? ` ${displayName}` : ''}, your Rummage verification code is ${otp}. It expires in 10 minutes.`;

  if (!transport) {
    console.warn(`[OTP fallback] Email transport not configured. OTP for ${toEmail}: ${otp}`);
    return { delivered: false, fallback: true };
  }

  await transport.sendMail({
    from: fromAddress,
    to: toEmail,
    subject: 'Your Rummage verification code',
    text,
    html
  });

  return { delivered: true };
}

async function sendResendOtpEmail(toEmail, otp, displayName = '') {
  return sendSignupOtpEmail(toEmail, otp, displayName);
}

module.exports = {
  sendSignupOtpEmail,
  sendResendOtpEmail
};