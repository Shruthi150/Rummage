require('dotenv').config();
const nodemailer = require('nodemailer');

async function testMail() {
  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  try {
    const info = await transport.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.SMTP_USER,
      subject: 'Test email from Rummage',
      text: 'If you get this, Gmail SMTP is working!'
    });
    console.log('Success! Email sent. ID:', info.messageId);
  } catch (err) {
    console.error('SMTP Error:', err);
  }
}

testMail();
