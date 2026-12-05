import type { AuthUser } from '../types';
import { request } from './api';

export const authService = {
  login: (username: string, password: string) =>
    request<{ token: string; user: AuthUser }>('/auth/login', { method: 'POST', body: { username, password } }),
  me: () => request<{ user: AuthUser }>('/auth/me', { auth: true }),
};
