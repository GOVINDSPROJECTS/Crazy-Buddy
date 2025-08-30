import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from '../config';
import { getToken } from '../storage/token';

type Events = {
  'dm:recv': (payload: any) => void;
  'dm:sent': (payload: any) => void;
};

let socket: Socket<Events, any> | null = null;

export async function getSocket() {
  if (socket && socket.connected) return socket;
  const token = await getToken();
  socket = io(API_BASE_URL, { transports: ['websocket'], auth: { token } });
  return socket;
}

export async function sendDmSocket(payload: { toUserId: string; ciphertext: string; nonce: string; contentType?: 'text'|'image'|'file'; mediaUrl?: string }) {
  const s = await getSocket();
  s.emit('dm:send', payload);
}

export function onDmRecv(handler: (p: any) => void) {
  getSocket().then((s) => s.on('dm:recv', handler));
}

export function offDmRecv(handler: (p: any) => void) {
  socket?.off('dm:recv', handler);
}
