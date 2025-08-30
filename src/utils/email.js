const nodemailer = require('nodemailer');
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = require('../config/env');

let transporter = null;
if (SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({ host: SMTP_HOST, port: SMTP_PORT, secure: SMTP_PORT === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
}

async function sendMail(to, subject, html) {
  if (!transporter || !MAIL_FROM) {
    console.log('EMAIL DEV MODE:', { to, subject });
    console.log(html);
    return { dev: true };
  }
  return transporter.sendMail({ from: MAIL_FROM, to, subject, html });
}

module.exports = { sendMail };
