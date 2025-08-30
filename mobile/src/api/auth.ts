import { api } from './client';

type RegisterBody = { email: string; name: string; password: string };

export async function register(body: RegisterBody) {
  const { data } = await api.post('/api/auth/register', body);
  return data;
}

export async function login(body: { email: string; password: string }) {
  const { data } = await api.post('/api/auth/login', body);
  return data;
}
