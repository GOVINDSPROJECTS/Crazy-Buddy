const express = require('express');
const { z } = require('zod');
const { authRequired } = require('../middleware/auth');
const { DeviceToken } = require('../models/DeviceToken');
const { authLimiter } = require('../middleware/ratelimit');

const router = express.Router();

router.post('/register', authRequired, authLimiter, async (req, res) => {
  const body = z.object({ token: z.string().min(10), platform: z.enum(['ios','android']), deviceId: z.string().optional() }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: 'invalid_input' });
  await DeviceToken.updateOne({ user: req.user.id, token: body.data.token }, { $set: { platform: body.data.platform, deviceId: body.data.deviceId, enabled: true, lastSeenAt: new Date() } }, { upsert: true });
  res.json({ ok: true });
});

router.post('/unregister', authRequired, async (req, res) => {
  const body = z.object({ token: z.string().min(10) }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: 'invalid_input' });
  await DeviceToken.updateOne({ user: req.user.id, token: body.data.token }, { $set: { enabled: false } });
  res.json({ ok: true });
});

module.exports = router;
