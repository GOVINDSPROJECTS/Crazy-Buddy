const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authRequired } = require('../middleware/auth');
const { saveBuffer } = require('../utils/storage');

const router = express.Router();

router.post('/upload-b64', authRequired, async (req, res) => {
  try {
    const { dataB64, filename, contentType } = req.body || {};
    if (!dataB64 || !filename) return res.status(400).json({ error: 'invalid_input' });
    const buffer = Buffer.from(dataB64, 'base64');
    const url = await saveBuffer(contentType, buffer, filename);
    res.json({ url, contentType });
  } catch (e) {
    res.status(500).json({ error: 'upload_failed' });
  }
});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(__dirname, '..', '..', 'uploads');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const name = `${Date.now()}_${Math.random().toString(36).slice(2)}${path.extname(file.originalname)}`;
    cb(null, name);
  }
});

const upload = multer({ storage });

router.post('/upload', authRequired, upload.single('file'), async (req, res) => {
  const buffer = fs.readFileSync(req.file.path);
  const url = await saveBuffer(req.file.mimetype, buffer, req.file.originalname);
  try { fs.unlinkSync(req.file.path); } catch {}
  res.json({ url });
});

module.exports = router;
