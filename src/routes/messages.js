const express = require('express');
const { z } = require('zod');
const { authRequired } = require('../middleware/auth');
const { Message } = require('../models/Message');
const { dmConversationId, getIO } = require('../realtime/socket');
const { notifyUser } = require('../utils/push');

const router = express.Router();

router.get('/dm/:peerId', authRequired, async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || '50', 10), 100);
  const cursor = req.query.before ? new Date(req.query.before) : null;
  const chatId = dmConversationId(req.user.id, req.params.peerId);
  const q = { chatType: 'dm', chatId };
  if (cursor) q.createdAt = { $lt: cursor };
  const items = await Message.find(q).sort({ createdAt: -1 }).limit(limit);
  res.json({ items: items.map(m => ({ id: m._id, from: m.sender, ciphertext: m.ciphertext, nonce: m.nonce, contentType: m.contentType, mediaUrl: m.mediaUrl, mediaNonce: m.mediaNonce, createdAt: m.createdAt })) });
});

router.post('/dm', authRequired, async (req, res) => {
  const schema = z.object({ peerId: z.string(), ciphertext: z.string().min(1), nonce: z.string().min(8), contentType: z.enum(['text','image','file']).optional(), mediaUrl: z.string().url().optional(), mediaNonce: z.string().optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input' });
  const { peerId, ciphertext, nonce, contentType = 'text', mediaUrl, mediaNonce } = parsed.data;
  const chatId = dmConversationId(req.user.id, peerId);
  const msg = await Message.create({ chatType: 'dm', chatId, sender: req.user.id, contentType, ciphertext, nonce, mediaUrl, mediaNonce });
  const io = getIO();
  if (io) {
    io.to(`u:${peerId}`).emit('dm:recv', { id: msg._id, chatId, from: req.user.id, ciphertext, nonce, contentType, mediaUrl, mediaNonce, createdAt: msg.createdAt });
  }
  notifyUser(peerId, { title: 'New message', body: 'You have a new message' }, { chatId, from: String(req.user.id) }).catch(() => {});
  res.status(201).json({ id: msg._id, chatId, createdAt: msg.createdAt });
});

// Group history
router.get('/group/:groupId', authRequired, async (req, res) => {
  const groupId = req.params.groupId;
  const limit = Math.min(parseInt(req.query.limit || '50', 10), 100);
  const cursor = req.query.before ? new Date(req.query.before) : null;
  const q = { chatType: 'group', chatId: String(groupId) };
  if (cursor) q.createdAt = { $lt: cursor };
  const items = await Message.find(q).sort({ createdAt: -1 }).limit(limit);
  res.json({ items: items.map(m => ({ id: m._id, from: m.sender, ciphertext: m.ciphertext, nonce: m.nonce, contentType: m.contentType, mediaUrl: m.mediaUrl, mediaNonce: m.mediaNonce, createdAt: m.createdAt })) });
});

// Group send
router.post('/group', authRequired, async (req, res) => {
  const schema = z.object({ groupId: z.string(), ciphertext: z.string().min(1), nonce: z.string().min(8), contentType: z.enum(['text','image','file']).optional(), mediaUrl: z.string().url().optional(), mediaNonce: z.string().optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_input' });
  const { groupId, ciphertext, nonce, contentType = 'text', mediaUrl, mediaNonce } = parsed.data;
  const msg = await Message.create({ chatType: 'group', chatId: String(groupId), sender: req.user.id, contentType, ciphertext, nonce, mediaUrl, mediaNonce });
  const io = getIO();
  if (io) io.to(`g:${groupId}`).emit('group:recv', { id: msg._id, groupId, from: req.user.id, ciphertext, nonce, contentType, mediaUrl, mediaNonce, createdAt: msg.createdAt });
  res.status(201).json({ id: msg._id, groupId, createdAt: msg.createdAt });
});

module.exports = router;
