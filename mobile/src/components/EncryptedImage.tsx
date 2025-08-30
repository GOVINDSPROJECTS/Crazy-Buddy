import React, { useEffect, useState } from 'react';
import { Image } from 'react-native';
import { decryptFrom } from '../crypto/e2ee';

export default function EncryptedImage({ url, nonce, peerPub, mySec, width = 180, height = 180 }: { url: string; nonce: string; peerPub: string; mySec: string; width?: number; height?: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => { (async () => {
    try {
      const res = await fetch(url);
      const ab = await res.arrayBuffer();
      const b64 = Buffer.from(ab).toString('base64');
      const dec = decryptFrom(peerPub, mySec, b64, nonce);
      if (dec) {
        const dataUrl = `data:image/jpeg;base64,${dec}`;
        setSrc(dataUrl);
      }
    } catch {}
  })(); }, [url, nonce, peerPub, mySec]);
  if (!src) return null;
  return <Image source={{ uri: src }} style={{ width, height, borderRadius: 8 }} />;
}
