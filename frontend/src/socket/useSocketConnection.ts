import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocketStore } from '@/store/socketStore';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import type { Message } from '@/types';
import {
  applyIncomingMessage,
  applyReadReceiptToMessages,
  updateConversationOnRead,
} from '@/utils/chatCache';

export function useSocketConnection() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const connect = useSocketStore((s) => s.connect);
  const disconnect = useSocketStore((s) => s.disconnect);
  const socket = useSocketStore((s) => s.socket);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isAuthenticated) {
      connect();
    } else {
      disconnect();
    }
    return () => disconnect();
  }, [isAuthenticated, connect, disconnect]);

  useEffect(() => {
    if (!socket) return;

    const onMessage = (message: Message) => {
      const currentUserId = useAuthStore.getState().user?.id;
      if (!currentUserId) return;

      applyIncomingMessage(
        queryClient,
        message,
        currentUserId,
        useChatStore.getState().activeConversationId,
      );
    };

    const onMessageRead = ({
      conversationId,
      messageId,
      userId,
    }: {
      conversationId: string;
      messageId: string;
      userId: string;
    }) => {
      updateConversationOnRead(queryClient, conversationId, userId);
      applyReadReceiptToMessages(queryClient, conversationId, userId, messageId);
    };

    const onUserOnline = ({ userId }: { userId: string }) => {
      useChatStore.getState().setUserOnline(userId);
    };

    const onUserOffline = ({ userId }: { userId: string }) => {
      useChatStore.getState().setUserOffline(userId);
    };

    socket.on('receive_message', onMessage);
    socket.on('message_read', onMessageRead);
    socket.on('user_online', onUserOnline);
    socket.on('user_offline', onUserOffline);

    return () => {
      socket.off('receive_message', onMessage);
      socket.off('message_read', onMessageRead);
      socket.off('user_online', onUserOnline);
      socket.off('user_offline', onUserOffline);
    };
  }, [socket, queryClient]);
}

export function useJoinConversation(conversationId: string | null) {
  const socket = useSocketStore((s) => s.socket);

  useEffect(() => {
    if (socket?.connected && conversationId) {
      socket.emit('join_conversation', conversationId);
    }
  }, [socket, conversationId]);
}
