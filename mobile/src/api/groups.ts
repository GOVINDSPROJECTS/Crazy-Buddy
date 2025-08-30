import { api } from './client';

export async function listGroups() { const { data } = await api.get('/api/groups'); return data as { items: any[] }; }
export async function getGroup(id: string) { const { data } = await api.get(`/api/groups/${id}`); return data as { group: any }; }
export async function createGroup(body: { name: string; members: string[]; keyEnvelopes: { user: string; encKey: string }[] }) { const { data } = await api.post('/api/groups', body); return data as { group: any }; }
