import { api } from './client';
import type { Message } from '../types';

export async function getGroupHistory(groupId: string, before?: string, limit = 50): Promise<{ items: Message[] }> {
  const { data } = await api.get(`/api/messages/group/${groupId}`, { params: { before, limit } });
  return data;
}

export async function sendGroup(body: { groupId: string; ciphertext: string; nonce: string; contentType?: 'text'|'image'|'file'; mediaUrl?: string; mediaNonce?: string }) {
  const { data } = await api.post('/api/messages/group', body);
  return data as { id: string; groupId: string; createdAt: string };
}
