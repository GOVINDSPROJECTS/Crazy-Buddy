import nacl from 'tweetnacl';
import * as b64 from 'base64-js';
import { saveKeys, getKeys } from '../storage/keys';

function toB64(u8: Uint8Array) { return b64.fromByteArray(u8); }
function fromB64(s: string) { return b64.toByteArray(s); }

export async function generateIdentity() {
  const kp = nacl.box.keyPair();
  const pub = toB64(kp.publicKey);
  const sec = toB64(kp.secretKey);
  await saveKeys(pub, sec);
  return { pub, sec };
}

export async function getIdentity() {
  const { pub, sec } = await getKeys();
  if (!pub || !sec) return null;
  return { pub, sec } as { pub: string; sec: string };
}

export function encryptFor(peerPubB64: string, mySecB64: string, plaintext: string) {
  const nonce = nacl.randomBytes(24);
  const peerPub = fromB64(peerPubB64);
  const mySec = fromB64(mySecB64);
  const msg = new TextEncoder().encode(plaintext);
  const ct = nacl.box(msg, nonce, peerPub, mySec);
  return { ciphertext: toB64(ct), nonce: toB64(nonce) };
}

export function decryptFrom(peerPubB64: string, mySecB64: string, ciphertextB64: string, nonceB64: string) {
  const peerPub = fromB64(peerPubB64);
  const mySec = fromB64(mySecB64);
  const nonce = fromB64(nonceB64);
  const ct = fromB64(ciphertextB64);
  const msg = nacl.box.open(ct, nonce, peerPub, mySec);
  if (!msg) return null;
  return new TextDecoder().decode(msg);
}
