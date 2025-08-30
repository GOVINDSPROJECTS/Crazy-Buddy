const express = require('express');
const { z } = require('zod');
const { User } = require('../models/User');
const { signToken } = require('../utils/jwt');
const { isDbConnected } = require('../db/connect');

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

router.post('/register', async (req, res) => {
  if (!isDbConnected()) return res.status(503).json({ error: 'database_unavailable' });
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input', details: parsed.error.flatten() });
  const { email, name, password } = parsed.data;
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ error: 'email_in_use' });
  const user = await User.createWithPassword({ email, name, password });
  const token = signToken({ sub: user._id.toString(), email: user.email });
  res.status(201).json({ token, user: { id: user._id, email: user.email, name: user.name } });
});

router.post('/login', async (req, res) => {
  if (!isDbConnected()) return res.status(503).json({ error: 'database_unavailable' });
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input', details: parsed.error.flatten() });
  const { email, password } = parsed.data;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'invalid_credentials' });
  const ok = await user.checkPassword(password);
  if (!ok) return res.status(401).json({ error: 'invalid_credentials' });
  const token = signToken({ sub: user._id.toString(), email: user.email });
  res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
});

module.exports = router;
