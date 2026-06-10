import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/hooks/queryKeys';
import type { ConversationWithDetails, Message, PaginatedResponse } from '@/types';
import { appendMessageToCache } from './messagePages';

export { appendMessageToCache, flattenMessagePages } from './messagePages';

export function updateConversationOnMessage(
  queryClient: QueryClient,
  message: Message,
  currentUserId: string,
  activeConversationId: string | null,
): void {
  queryClient.setQueryData<ConversationWithDetails[]>(queryKeys.conversations, (old) => {
    if (!old) return old;

    const isOwnMessage = message.senderId === currentUserId;
    const isActiveChat = activeConversationId === message.conversationId;

    return [...old]
      .map((conversation) => {
        if (conversation.id !== message.conversationId) return conversation;

        return {
          ...conversation,
          lastMessage: message,
          participants: conversation.participants.map((participant) => {
            if (participant.userId !== currentUserId) return participant;

            if (isOwnMessage || isActiveChat) return participant;

            return { ...participant, unreadCount: participant.unreadCount + 1 };
          }),
        };
      })
      .sort((a, b) => {
        const aTime = a.lastMessage?.createdAt ?? a.createdAt;
        const bTime = b.lastMessage?.createdAt ?? b.createdAt;
        return new Date(bTime).getTime() - new Date(aTime).getTime();
      });
  });
}

export function updateConversationOnRead(
  queryClient: QueryClient,
  conversationId: string,
  userId: string,
): void {
  queryClient.setQueryData<ConversationWithDetails[]>(queryKeys.conversations, (old) => {
    if (!old) return old;

    return old.map((conversation) => {
      if (conversation.id !== conversationId) return conversation;

      return {
        ...conversation,
        participants: conversation.participants.map((participant) =>
          participant.userId === userId ? { ...participant, unreadCount: 0 } : participant,
        ),
      };
    });
  });
}

export function applyReadReceiptToMessages(
  queryClient: QueryClient,
  conversationId: string,
  userId: string,
  messageId: string,
): void {
  queryClient.setQueryData<InfiniteData<PaginatedResponse<Message>>>(
    queryKeys.messages(conversationId),
    (old) => {
      if (!old?.pages.length) return old;

      // The reader marked everything up to `messageId` as read; mirror that by
      // adding their receipt to all messages from other senders up to that point.
      let cutoff: number | undefined;
      for (const page of old.pages) {
        const marker = page.data.find((m) => m.id === messageId);
        if (marker) {
          cutoff = new Date(marker.createdAt).getTime();
          break;
        }
      }

      const pages = old.pages.map((page) => ({
        ...page,
        data: page.data.map((message) => {
          if (message.senderId === userId) return message;
          if (cutoff !== undefined && new Date(message.createdAt).getTime() > cutoff) return message;
          if (message.readReceipts?.some((r) => r.userId === userId)) return message;
          return { ...message, readReceipts: [...(message.readReceipts ?? []), { userId }] };
        }),
      }));

      return { ...old, pages };
    },
  );
}

export function applyIncomingMessage(
  queryClient: QueryClient,
  message: Message,
  currentUserId: string,
  activeConversationId: string | null,
): void {
  appendMessageToCache(queryClient, message);
  updateConversationOnMessage(queryClient, message, currentUserId, activeConversationId);
}
