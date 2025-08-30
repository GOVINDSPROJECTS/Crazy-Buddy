const express = require('express');
const { z } = require('zod');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authRequired } = require('../middleware/auth');
const { User } = require('../models/User');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(__dirname, '..', '..', 'uploads');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const name = `${Date.now()}_${Math.random().toString(36).slice(2)}${path.extname(file.originalname)}`;
    cb(null, name);
  }
});
const upload = multer({ storage });

router.get('/me', authRequired, async (req, res) => {
  const user = await User.findById(req.user.id).select('_id email username name avatarUrl publicKey role createdAt updatedAt');
  res.json({ user });
});

router.put('/me', authRequired, async (req, res) => {
  const schema = z.object({ username: z.string().min(3).max(30).regex(/^[a-z0-9_]+$/).optional(), name: z.string().min(1).max(100).optional(), publicKey: z.string().min(32).optional(), avatarUrl: z.string().url().optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input' });
  const set = parsed.data;
  if (set.username) {
    const exists = await User.findOne({ username: set.username, _id: { $ne: req.user.id } });
    if (exists) return res.status(409).json({ error: 'username_in_use' });
  }
  const user = await User.findByIdAndUpdate(req.user.id, { $set: set }, { new: true }).select('_id email username name avatarUrl publicKey role');
  res.json({ user });
});

router.post('/me/avatar', authRequired, upload.single('file'), async (req, res) => {
  const url = `/uploads/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user.id, { $set: { avatarUrl: url } }, { new: true }).select('_id avatarUrl');
  res.json({ url, user });
});

module.exports = router;
