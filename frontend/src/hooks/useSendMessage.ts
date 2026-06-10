import { useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesApi } from '@/api/messages.api';
import { queryKeys } from './queryKeys';
import { useSocketStore } from '@/store/socketStore';
import { applyIncomingMessage, updateConversationOnRead } from '@/utils/chatCache';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';

export function useSendMessage() {
  const queryClient = useQueryClient();
  const socket = useSocketStore((s) => s.socket);

  return useMutation({
    mutationFn: ({ conversationId, content }: { conversationId: string; content: string }) => {
      if (socket?.connected) {
        socket.emit('send_message', { conversationId, content });
        return Promise.resolve(null);
      }
      return messagesApi.send(conversationId, content).then((r) => r.data.message);
    },
    onSuccess: (message, variables) => {
      if (socket?.connected) return;

      if (message) {
        const currentUserId = useAuthStore.getState().user?.id;
        if (!currentUserId) return;

        applyIncomingMessage(
          queryClient,
          message,
          currentUserId,
          useChatStore.getState().activeConversationId,
        );
        return;
      }

      queryClient.invalidateQueries({ queryKey: queryKeys.messages(variables.conversationId) });
    },
  });
}

export function useMarkRead() {
  const socket = useSocketStore((s) => s.socket);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ conversationId, messageId }: { conversationId: string; messageId: string }) => {
      if (socket?.connected) {
        socket.emit('mark_read', { conversationId, messageId });
        return Promise.resolve(null);
      }
      return messagesApi.markRead(conversationId, messageId);
    },
    onSuccess: (_data, variables) => {
      const currentUserId = useAuthStore.getState().user?.id;
      if (!currentUserId) return;

      updateConversationOnRead(queryClient, variables.conversationId, currentUserId);
    },
  });
}
