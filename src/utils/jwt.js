const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');

function signToken(payload, expiresIn = '7d') {
  if (!JWT_SECRET) throw new Error('JWT_SECRET not configured');
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

function verifyToken(token) {
  if (!JWT_SECRET) throw new Error('JWT_SECRET not configured');
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { signToken, verifyToken };
