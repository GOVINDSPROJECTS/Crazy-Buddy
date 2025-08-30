const express = require('express');
const Sentry = require('@sentry/node');
const path = require('path');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const selftestRoutes = require('./routes/selftest');
const { isDbConnected } = require('./db/connect');
const { SENTRY_DSN } = require('./config/env');

const app = express();

if (SENTRY_DSN) {
  Sentry.init({ dsn: SENTRY_DSN, tracesSampleRate: 0.2 });
  app.use(Sentry.Handlers.requestHandler());
}

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', db: isDbConnected() ? 'connected' : 'disconnected', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/password', require('./routes/password'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/groups', require('./routes/groups'));
app.use('/api/users', require('./routes/users'));
app.use('/api/media', require('./routes/media'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/devices', require('./routes/devices'));
app.use('/api/selftest', selftestRoutes);

if (SENTRY_DSN) {
  app.use(Sentry.Handlers.errorHandler());
}

app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

module.exports = { app };
