const express = require('express');
const { z } = require('zod');
const { authRequired } = require('../middleware/auth');
const { Group } = require('../models/Group');

const router = express.Router();

router.get('/', authRequired, async (req, res) => {
  const groups = await Group.find({ members: req.user.id }).select('_id name creator members');
  res.json({ items: groups });
});

router.post('/', authRequired, async (req, res) => {
  const schema = z.object({ name: z.string().min(1), members: z.array(z.string()).min(1), keyEnvelopes: z.array(z.object({ user: z.string(), encKey: z.string().min(10), encKeyNonce: z.string().min(10) })) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input' });
  const group = await Group.create({ name: parsed.data.name, creator: req.user.id, members: [req.user.id, ...parsed.data.members], keyEnvelopes: parsed.data.keyEnvelopes });
  res.status(201).json({ group });
});

router.get('/:id', authRequired, async (req, res) => {
  const group = await Group.findById(req.params.id);
  if (!group) return res.status(404).json({ error: 'not_found' });
  if (!group.members.map(String).includes(req.user.id)) return res.status(403).json({ error: 'forbidden' });
  res.json({ group });
});

module.exports = router;
