const { Server } = require('socket.io');
const { verifyToken } = require('../utils/jwt');
const { Message } = require('../models/Message');

let ioRef = null;

function dmConversationId(a, b) {
  const [x, y] = [String(a), String(b)].sort();
  return `dm:${x}:${y}`;
}

function createSocket(server) {
  const io = new Server(server, { cors: { origin: '*' } });
  ioRef = io;

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
    if (!token) return next(new Error('unauthorized'));
    try {
      const payload = verifyToken(token);
      socket.user = { id: payload.sub, email: payload.email };
      next();
    } catch (e) {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id;
    socket.join(`u:${userId}`);

    socket.on('dm:send', async (payload) => {
      const { toUserId, ciphertext, nonce, contentType = 'text', mediaUrl } = payload || {};
      if (!toUserId || !ciphertext || !nonce) return;
      const chatId = dmConversationId(userId, toUserId);
      const msg = await Message.create({ chatType: 'dm', chatId, sender: userId, contentType, ciphertext, nonce, mediaUrl });
      io.to(`u:${toUserId}`).emit('dm:recv', { id: msg._id, chatId, from: userId, ciphertext, nonce, contentType, mediaUrl, createdAt: msg.createdAt });
      io.to(`u:${userId}`).emit('dm:sent', { id: msg._id, chatId, to: toUserId, createdAt: msg.createdAt });
      try { const { notifyUser } = require('../utils/push'); notifyUser(toUserId, { title: 'New message', body: 'You have a new message' }, { chatId, from: String(userId) }); } catch (e) {}
    });
  });

  return io;
}

function getIO() { return ioRef; }

module.exports = { createSocket, getIO, dmConversationId };
