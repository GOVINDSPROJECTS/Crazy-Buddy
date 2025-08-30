const { Server } = require('socket.io');
const { verifyToken } = require('../utils/jwt');
const { Message } = require('../models/Message');

function createSocket(server) {
  const io = new Server(server, { cors: { origin: '*'} });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
    if (!token) return next(new Error('unauthorized'));
    try {
      const payload = verifyToken(token);
      socket.user = { id: payload.sub, email: payload.email };
      next();
    } catch (e) { next(new Error('unauthorized')); }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id;
    socket.join(`u:${userId}`);

    socket.on('dm:send', async (payload) => {
      const { toUserId, ciphertext, nonce, contentType = 'text', mediaUrl } = payload || {};
      if (!toUserId || !ciphertext || !nonce) return;
      const msg = await Message.create({ chatType: 'dm', chatId: toUserId, sender: userId, contentType, ciphertext, nonce, mediaUrl });
      io.to(`u:${toUserId}`).emit('dm:recv', { id: msg._id, from: userId, ciphertext, nonce, contentType, mediaUrl, createdAt: msg.createdAt });
      io.to(`u:${userId}`).emit('dm:sent', { id: msg._id, to: toUserId, createdAt: msg.createdAt });
    });
  });

  return io;
}

module.exports = { createSocket };
