const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
    keyEnvelopes: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        encKey: { type: String, required: true },
        encKeyNonce: { type: String, required: true }
      }
    ]
  },
  { timestamps: true }
);

const Group = mongoose.model('Group', groupSchema);
module.exports = { Group };
