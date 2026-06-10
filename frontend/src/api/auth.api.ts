import { api } from './client';
import type { AuthResponse, User, AuthTokens } from '@/types';

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>('/api/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/api/auth/login', data),

  me: () => api.get<{ user: User }>('/api/auth/me'),

  refresh: (refreshToken: string) =>
    api.post<{ tokens: AuthTokens }>('/api/auth/refresh', { refreshToken }),

  logout: (refreshToken: string) =>
    api.post('/api/auth/logout', { refreshToken }),
};
