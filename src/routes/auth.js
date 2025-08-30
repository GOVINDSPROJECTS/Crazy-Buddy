const express = require('express');
const { z } = require('zod');
const { User } = require('../models/User');
const { RefreshToken } = require('../models/RefreshToken');
const { signToken, signRefreshToken, verifyRefreshToken, hashToken, randomId } = require('../utils/jwt');
const { isDbConnected } = require('../db/connect');
const { authRequired } = require('../middleware/auth');
const { authLimiter, loginLimiter } = require('../middleware/ratelimit');

const router = express.Router();

const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  password: z.string().min(8).max(128)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128)
});

async function issueTokens(user, meta = {}) {
  const accessToken = signToken({ sub: user._id.toString(), email: user.email, role: user.role }, '15m');
  const family = randomId(16);
  const refreshToken = signRefreshToken({ sub: user._id.toString(), fam: family }, '30d');
  const rtHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
  await RefreshToken.create({ user: user._id, tokenHash: rtHash, family, expiresAt, userAgent: meta.ua, ip: meta.ip });
  return { accessToken, refreshToken };
}

router.post('/register', authLimiter, async (req, res) => {
  if (!isDbConnected()) return res.status(503).json({ error: 'database_unavailable' });
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input', details: parsed.error.flatten() });
  const { email, name, password } = parsed.data;
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ error: 'email_in_use' });
  const user = await User.createWithPassword({ email, name, password });
  const { accessToken, refreshToken } = await issueTokens(user, { ua: req.headers['user-agent'], ip: req.ip });
  res.status(201).json({ token: accessToken, refreshToken, user: { id: user._id, email: user.email, name: user.name, role: user.role } });
});

router.post('/login', loginLimiter, async (req, res) => {
  if (!isDbConnected()) return res.status(503).json({ error: 'database_unavailable' });
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input', details: parsed.error.flatten() });
  const { email, password } = parsed.data;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'invalid_credentials' });
  const ok = await user.checkPassword(password);
  if (!ok) return res.status(401).json({ error: 'invalid_credentials' });
  const { accessToken, refreshToken } = await issueTokens(user, { ua: req.headers['user-agent'], ip: req.ip });
  res.json({ token: accessToken, refreshToken, user: { id: user._id, email: user.email, name: user.name, role: user.role } });
});

router.post('/token/refresh', async (req, res) => {
  const body = z.object({ refreshToken: z.string().min(20) }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: 'invalid_input' });
  let payload;
  try { payload = verifyRefreshToken(body.data.refreshToken); } catch { return res.status(401).json({ error: 'invalid_refresh' }); }
  const rtHash = hashToken(body.data.refreshToken);
  const rec = await RefreshToken.findOne({ tokenHash: rtHash });
  if (!rec || rec.revokedAt || rec.expiresAt < new Date()) return res.status(401).json({ error: 'refresh_revoked' });
  const user = await User.findById(rec.user);
  if (!user) return res.status(401).json({ error: 'invalid_user' });
  rec.revokedAt = new Date();
  await rec.save();
  const accessToken = signToken({ sub: user._id.toString(), email: user.email, role: user.role }, '15m');
  const newRefresh = signRefreshToken({ sub: user._id.toString(), fam: rec.family }, '30d');
  await RefreshToken.create({ user: user._id, tokenHash: hashToken(newRefresh), family: rec.family, expiresAt: new Date(Date.now() + 1000*60*60*24*30) });
  res.json({ token: accessToken, refreshToken: newRefresh });
});

router.post('/logout', async (req, res) => {
  const body = z.object({ refreshToken: z.string().min(20) }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: 'invalid_input' });
  const rtHash = hashToken(body.data.refreshToken);
  await RefreshToken.updateOne({ tokenHash: rtHash }, { $set: { revokedAt: new Date() } });
  res.json({ ok: true });
});

router.get('/me', authRequired, async (req, res) => {
  const user = await User.findById(req.user.id).select('_id email name role createdAt updatedAt');
  res.json({ user });
});

module.exports = router;
