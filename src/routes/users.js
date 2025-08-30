const express = require('express');
const { authRequired } = require('../middleware/auth');
const { User } = require('../models/User');

const router = express.Router();

router.get('/search', authRequired, async (req, res) => {
  const q = (req.query.q || '').toString().trim();
  if (!q) return res.json({ items: [] });
  const rx = new RegExp(q.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
  const items = await User.find({ $or: [{ username: rx }, { email: rx }, { name: rx }] }).limit(20).select('_id username name email avatarUrl');
  res.json({ items });
});

router.get('/:id', authRequired, async (req, res) => {
  const user = await User.findById(req.params.id).select('_id username name email avatarUrl publicKey');
  if (!user) return res.status(404).json({ error: 'not_found' });
  res.json({ user });
});

module.exports = router;
