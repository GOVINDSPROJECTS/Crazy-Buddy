const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    chatType: { type: String, enum: ['dm', 'group'], required: true, index: true },
    chatId: { type: String, required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    contentType: { type: String, enum: ['text', 'image', 'file'], default: 'text' },
    ciphertext: { type: String, required: true },
    nonce: { type: String, required: true },
    mediaUrl: { type: String },
    mediaNonce: { type: String },
    meta: { type: Object, default: {} }
  },
  { timestamps: true }
);

messageSchema.index({ chatId: 1, createdAt: -1 });

const Message = mongoose.model('Message', messageSchema);
module.exports = { Message };
