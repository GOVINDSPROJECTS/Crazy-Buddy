const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || null;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || null;
const MONGODB_URI = process.env.MONGODB_URI || null;

const SMTP_HOST = process.env.SMTP_HOST || null;
const SMTP_PORT = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : null;
const SMTP_USER = process.env.SMTP_USER || null;
const SMTP_PASS = process.env.SMTP_PASS || null;
const MAIL_FROM = process.env.MAIL_FROM || null;
const APP_BASE_URL = process.env.APP_BASE_URL || '';
const SENTRY_DSN = process.env.SENTRY_DSN || null;

module.exports = { PORT, JWT_SECRET, REFRESH_TOKEN_SECRET, MONGODB_URI, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, APP_BASE_URL, SENTRY_DSN };
