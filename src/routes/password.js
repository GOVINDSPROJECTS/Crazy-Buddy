const express = require('express');
const { z } = require('zod');
const { User } = require('../models/User');
const { PasswordResetToken } = require('../models/PasswordResetToken');
const { hashToken, randomId } = require('../utils/jwt');
const { sendMail } = require('../utils/email');
const { APP_BASE_URL } = require('../config/env');
const { forgotLimiter } = require('../middleware/ratelimit');

const router = express.Router();

const emailSchema = z.object({ email: z.string().email() });
const resetSchema = z.object({ token: z.string().min(20), password: z.string().min(8).max(128) });

router.post('/forgot', forgotLimiter, async (req, res) => {
  const parsed = emailSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input' });
  const user = await User.findOne({ email: parsed.data.email });
  if (!user) return res.json({ ok: true });
  const token = randomId(32);
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30);
  await PasswordResetToken.create({ user: user._id, tokenHash, expiresAt });
  const link = `${APP_BASE_URL}/reset-password?token=${token}`;
  await sendMail(user.email, 'Password reset', `<p>Reset your password: <a href="${link}">${link}</a></p>`);
  res.json({ ok: true, token });
});

router.post('/reset', async (req, res) => {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input' });
  const tokenHash = hashToken(parsed.data.token);
  const rec = await PasswordResetToken.findOne({ tokenHash });
  if (!rec || rec.usedAt || rec.expiresAt < new Date()) return res.status(400).json({ error: 'invalid_or_expired' });
  const user = await User.findById(rec.user);
  if (!user) return res.status(404).json({ error: 'user_not_found' });
  await user.setPassword(parsed.data.password);
  await user.save();
  rec.usedAt = new Date();
  await rec.save();
  res.json({ ok: true });
});

module.exports = router;
