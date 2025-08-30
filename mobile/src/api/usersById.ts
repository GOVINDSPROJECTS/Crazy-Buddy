import { api } from './client';
import type { User } from '../types';

export async function getUserById(id: string) {
  const { data } = await api.get(`/api/users/${id}`);
  return data as { user: User & { publicKey?: string } };
}
