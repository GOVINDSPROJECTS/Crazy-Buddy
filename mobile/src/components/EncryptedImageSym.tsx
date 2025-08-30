import React, { useEffect, useState } from 'react';
import { Image } from 'react-native';
import { decSymB64 } from '../crypto/e2ee';

export default function EncryptedImageSym({ url, nonce, keyB64, width = 180, height = 180 }: { url: string; nonce: string; keyB64: string; width?: number; height?: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => { (async () => {
    try {
      const res = await fetch(url);
      const ab = await res.arrayBuffer();
      const b64 = Buffer.from(ab).toString('base64');
      const decB64 = decSymB64(keyB64, b64, nonce);
      if (decB64) setSrc(`data:image/jpeg;base64,${decB64}`);
    } catch {}
  })(); }, [url, nonce, keyB64]);
  if (!src) return null;
  return <Image source={{ uri: src }} style={{ width, height, borderRadius: 8 }} />;
}
