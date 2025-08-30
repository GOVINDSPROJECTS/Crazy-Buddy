import { api } from './client';
import type { Message } from '../types';

export async function getDmHistory(peerId: string, before?: string, limit = 50): Promise<{ items: Message[] }> {
  const { data } = await api.get(`/api/messages/dm/${peerId}`, { params: { before, limit } });
  return data;
}

export async function sendDm(body: { peerId: string; ciphertext: string; nonce: string; contentType?: 'text'|'image'|'file'; mediaUrl?: string }) {
  const { data } = await api.post('/api/messages/dm', body);
  return data as { id: string; chatId: string; createdAt: string };
}
