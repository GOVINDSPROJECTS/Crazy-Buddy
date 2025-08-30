import { api } from './client';
import type { User } from '../types';

export async function searchUsers(q: string) {
  const { data } = await api.get('/api/users/search', { params: { q } });
  return data as { items: User[] };
}

export async function getMe() {
  const { data } = await api.get('/api/profile/me');
  return data as { user: User };
}
