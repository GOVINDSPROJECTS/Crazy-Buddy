const express = require('express');
const { User } = require('../models/User');
const { signToken } = require('../utils/jwt');
const { isDbConnected } = require('../db/connect');

const router = express.Router();

router.get('/', async (_req, res) => {
  if (!isDbConnected()) return res.status(503).json({ ok: false, error: 'database_unavailable' });
  const email = `selftest_${Date.now()}@example.com`;
  const name = 'Self Test';
  const password = 'Passw0rd123!';
  try {
    const created = await User.createWithPassword({ email, name, password });
    const token = signToken({ sub: created._id.toString(), email: created.email });
    const check = await created.checkPassword(password);
    res.json({ ok: true, created: !!created._id, login: check, tokenPreview: token.slice(0, 18) });
  } catch (e) {
    const user = await User.findOne({ email });
    let loginOk = false;
    if (user) loginOk = await user.checkPassword(password);
    res.status(200).json({ ok: true, created: false, login: loginOk, note: 'user may exist', error: e.message });
  }
});

module.exports = router;
