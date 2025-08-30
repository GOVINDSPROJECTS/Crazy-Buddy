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

module.exports = router;
