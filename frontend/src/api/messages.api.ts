import { api } from './client';
import type { Message, PaginatedResponse } from '@/types';

export const messagesApi = {
  getMessages: (conversationId: string, page = 1, limit = 20) =>
    api.get<PaginatedResponse<Message>>(`/api/messages/${conversationId}`, {
      params: { page, limit },
    }),

  send: (conversationId: string, content: string) =>
    api.post<{ message: Message }>(`/api/messages/${conversationId}`, { content }),

  markRead: (conversationId: string, messageId: string) =>
    api.post(`/api/messages/${conversationId}/read`, { messageId }),
};
