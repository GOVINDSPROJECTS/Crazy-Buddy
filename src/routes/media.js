const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.post('/upload-b64', authRequired, async (req, res) => {
  try {
    const { dataB64, filename, contentType } = req.body || {};
    if (!dataB64 || !filename) return res.status(400).json({ error: 'invalid_input' });
    const dir = path.join(__dirname, '..', '..', 'uploads');
    fs.mkdirSync(dir, { recursive: true });
    const safe = `${Date.now()}_${Math.random().toString(36).slice(2)}_${filename.replace(/[^a-zA-Z0-9_.-]/g,'')}`;
    const filePath = path.join(dir, safe);
    fs.writeFileSync(filePath, Buffer.from(dataB64, 'base64'));
    const url = `/uploads/${safe}`;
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
  const url = `/uploads/${req.file.filename}`;
  res.json({ url });
});

module.exports = router;
