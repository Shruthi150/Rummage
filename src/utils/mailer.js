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

  try {
    await transport.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: 'Your Rummage verification code',
      text,
      html
    });

    return { delivered: true };
  } catch (err) {
    console.error('Error sending email via SMTP:', err);
    return { delivered: false, error: err };
  }
}

async function sendResendOtpEmail(toEmail, otp, displayName = '') {
  return sendSignupOtpEmail(toEmail, otp, displayName);
}

async function sendContactEmail(toEmail, sellerName, buyerName, buyerEmail, listingName, buyerPhone = null) {
  const transport = getMailerTransport();
  const fromAddress = process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@rummage.app';
  
  const templatePath = path.join(__dirname, '..', 'templates', 'contact-email.html');
  const templateHtml = fs.readFileSync(templatePath, 'utf8');

  let phoneSection = '';
  if (buyerPhone) {
    phoneSection = `
      <div style="margin-bottom:12px;">
        <span style="font-size:14px;color:#7a6f96;display:block;">Phone Number</span>
        <a href="tel:${buyerPhone}" style="font-size:16px;font-weight:700;color:#0d9488;text-decoration:none;">${buyerPhone}</a>
      </div>
    `;
  }

  const html = templateHtml
    .replace(/{{sellerName}}/g, sellerName)
    .replace(/{{buyerName}}/g, buyerName)
    .replace(/{{listingName}}/g, listingName)
    .replace(/{{buyerEmail}}/g, buyerEmail)
    .replace(/{{phoneSection}}/g, phoneSection);
  
  const text = `Hi ${sellerName},\n\nA user named ${buyerName} is interested in your listing: ${listingName}.\nThey have chosen to share their email address with you so you can coordinate!\nBuyer's Email: ${buyerEmail}\n${buyerPhone ? `Buyer's Phone: ${buyerPhone}\n` : ''}\nPlease reach out to them to complete the sale!\n\nThanks,\nThe Rummage Team`;

  if (!transport) {
    console.warn(`[Contact fallback] Email transport not configured. Contact email for ${toEmail}`);
    return { delivered: false, fallback: true };
  }

  try {
    await transport.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: `New interest in your listing: ${listingName}`,
      text,
      html
    });

    return { delivered: true };
  } catch (err) {
    console.error('Error sending contact email via SMTP:', err);
    return { delivered: false, error: err };
  }
}

async function sendSoldEmail(toEmail, buyerName, listingName) {
  const transport = getMailerTransport();
  const fromAddress = process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@rummage.app';
  
  const templatePath = path.join(__dirname, '..', 'templates', 'sold-email.html');
  const templateHtml = fs.readFileSync(templatePath, 'utf8');

  const html = templateHtml
    .replace(/{{buyerName}}/g, buyerName)
    .replace(/{{listingName}}/g, listingName);
  
  const text = `Hi ${buyerName},\n\nUnfortunately, the listing you were interested in (${listingName}) has been sold to someone else.\nBetter luck next time!\n\nThanks,\nThe Rummage Team`;

  if (!transport) {
    console.warn(`[Sold fallback] Email transport not configured. Sold email for ${toEmail}`);
    return { delivered: false, fallback: true };
  }

  try {
    await transport.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: `Update on listing: ${listingName}`,
      text,
      html
    });

    return { delivered: true };
  } catch (err) {
    console.error('Error sending sold email via SMTP:', err);
    return { delivered: false, error: err };
  }
}

async function sendReportEmail(listingId, listingName, reportedBy, reason) {
  const transport = getMailerTransport();
  const fromAddress = process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@rummage.app';
  const adminEmail = process.env.SMTP_USER || 'admin@rummage.app'; // sending back to our own env email

  const html = `
    <h2>New Listing Report 🚩</h2>
    <p><strong>Listing ID:</strong> ${listingId}</p>
    <p><strong>Listing Name:</strong> ${listingName}</p>
    <p><strong>Reported By:</strong> @${reportedBy}</p>
    <p><strong>Reason:</strong> ${reason}</p>
    <p>Please review this listing in the admin panel.</p>
  `;
  
  const text = `New Listing Report\nListing ID: ${listingId}\nListing Name: ${listingName}\nReported By: @${reportedBy}\nReason: ${reason}`;

  if (!transport) {
    console.warn(`[Report fallback] Email transport not configured. Report: ${listingName} by ${reportedBy}`);
    return { delivered: false, fallback: true };
  }

  try {
    await transport.sendMail({
      from: fromAddress,
      to: adminEmail,
      subject: `🚨 Listing Report: ${listingName}`,
      text,
      html
    });

    return { delivered: true };
  } catch (err) {
    console.error('Error sending report email via SMTP:', err);
    return { delivered: false, error: err };
  }
}

module.exports = {
  sendSignupOtpEmail,
  sendResendOtpEmail,
  sendContactEmail,
  sendSoldEmail,
  sendReportEmail
};