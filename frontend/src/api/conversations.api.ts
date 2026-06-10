import { api } from './client';
import type { ConversationWithDetails } from '@/types';

export const conversationsApi = {
  list: () => api.get<{ conversations: ConversationWithDetails[] }>('/api/conversations'),

  create: (data: { isGroup: boolean; name?: string; participantIds: string[] }) =>
    api.post<{ conversation: ConversationWithDetails }>('/api/conversations', data),
};
