const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { JWT_SECRET, REFRESH_TOKEN_SECRET } = require('../config/env');

function signToken(payload, expiresIn = '15m') {
  if (!JWT_SECRET) throw new Error('JWT_SECRET not configured');
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

function verifyToken(token) {
  if (!JWT_SECRET) throw new Error('JWT_SECRET not configured');
  return jwt.verify(token, JWT_SECRET);
}

function signRefreshToken(payload, expiresIn = '30d') {
  if (!REFRESH_TOKEN_SECRET) throw new Error('REFRESH_TOKEN_SECRET not configured');
  return jwt.sign(payload, REFRESH_TOKEN_SECRET, { expiresIn });
}

function verifyRefreshToken(token) {
  if (!REFRESH_TOKEN_SECRET) throw new Error('REFRESH_TOKEN_SECRET not configured');
  return jwt.verify(token, REFRESH_TOKEN_SECRET);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function randomId(bytes = 24) {
  return crypto.randomBytes(bytes).toString('hex');
}

module.exports = { signToken, verifyToken, signRefreshToken, verifyRefreshToken, hashToken, randomId };
