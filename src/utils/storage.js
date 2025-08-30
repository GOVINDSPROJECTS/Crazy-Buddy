const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const BUCKET = process.env.AWS_S3_BUCKET || null;
const S3_REGION = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || null;
let s3 = null;
if (BUCKET && S3_REGION && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  s3 = new S3Client({ region: S3_REGION });
}

async function saveBuffer(contentType, buffer, filename) {
  if (s3 && BUCKET) {
    const key = `uploads/${Date.now()}_${Math.random().toString(36).slice(2)}_${filename}`;
    await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: buffer, ContentType: contentType || 'application/octet-stream', ACL: 'public-read' }));
    const base = process.env.AWS_S3_PUBLIC_BASE || `https://${BUCKET}.s3.${S3_REGION}.amazonaws.com`;
    return `${base}/${key}`;
  }
  const dir = path.join(__dirname, '..', '..', 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  const safe = `${Date.now()}_${Math.random().toString(36).slice(2)}_${filename.replace(/[^a-zA-Z0-9_.-]/g,'')}`;
  const filePath = path.join(dir, safe);
  fs.writeFileSync(filePath, buffer);
  return `/uploads/${safe}`;
}

module.exports = { saveBuffer };
