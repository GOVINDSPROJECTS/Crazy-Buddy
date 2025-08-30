const { DeviceToken } = require('../models/DeviceToken');
const { SENTRY_DSN } = require('../config/env');
const FCM_SERVER_KEY = process.env.FCM_SERVER_KEY || null;

async function sendFCM(tokens, notification, data = {}) {
  if (!tokens || tokens.length === 0) return { skipped: true };
  if (!FCM_SERVER_KEY) {
    console.log('PUSH DEV MODE (no FCM_SERVER_KEY). Would send to', tokens, notification, data);
    return { dev: true };
  }
  const res = await fetch('https://fcm.googleapis.com/fcm/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `key=${FCM_SERVER_KEY}`
    },
    body: JSON.stringify({ registration_ids: tokens, notification, data, priority: 'high' })
  });
  const json = await res.json().catch(() => ({}));
  return json;
}

async function notifyUser(userId, notification, data = {}) {
  const devices = await DeviceToken.find({ user: userId, enabled: true }).select('token');
  const tokens = devices.map(d => d.token);
  return sendFCM(tokens, notification, data);
}

async function notifyUsers(userIds = [], notification, data = {}) {
  const devices = await DeviceToken.find({ user: { $in: userIds }, enabled: true }).select('token');
  const tokens = devices.map(d => d.token);
  return sendFCM(tokens, notification, data);
}

module.exports = { notifyUser, notifyUsers, sendFCM };
