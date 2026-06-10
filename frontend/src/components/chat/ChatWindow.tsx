import { useMemo, useEffect } from 'react';
import type { ConversationWithDetails } from '@/types';
import { getConversationTitle } from '@/utils/storage';
import { flattenMessagePages } from '@/utils/chatCache';
import { OnlineIndicator } from './OnlineIndicator';
import { GroupMembers } from './GroupMembers';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { useMessages } from '@/hooks/useMessages';
import { useMarkRead } from '@/hooks/useSendMessage';
import { useJoinConversation } from '@/socket/useSocketConnection';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';

interface ChatWindowProps {
  conversation: ConversationWithDetails | null;
}

export function ChatWindow({ conversation }: ChatWindowProps) {
  const currentUser = useAuthStore((s) => s.user);
  const onlineUsers = useChatStore((s) => s.onlineUsers);
  const conversationId = conversation?.id ?? null;

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useMessages(conversationId);
  const markRead = useMarkRead();

  useJoinConversation(conversationId);

  const messages = useMemo(() => flattenMessagePages(data?.pages), [data?.pages]);

  useEffect(() => {
    if (!conversation || !currentUser || messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];
    if (lastMessage.senderId !== currentUser.id) {
      markRead.mutate({ conversationId: conversation.id, messageId: lastMessage.id });
    }
  }, [conversation?.id, messages.length]);

  if (!conversation || !currentUser) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-surface text-text-muted">
        <div className="mb-3 text-4xl opacity-30">💬</div>
        <p className="text-sm">Select a conversation to start messaging</p>
      </div>
    );
  }

  const title = getConversationTitle(conversation, currentUser.id);
  const other = conversation.participants.find((p) => p.userId !== currentUser.id);
  const isOnline = other ? onlineUsers.has(other.userId) : false;
  const otherUserIds = conversation.participants
    .filter((p) => p.userId !== currentUser.id)
    .map((p) => p.userId);

  return (
    <div className="flex flex-1 flex-col bg-surface">
      <header className="flex items-center gap-3 border-b border-border px-5 py-4">
        {!conversation.isGroup && <OnlineIndicator isOnline={isOnline} size="md" />}
        <div>
          <h2 className="font-semibold">{title}</h2>
          {!conversation.isGroup && (
            <p className="text-xs text-text-muted">{isOnline ? 'Online' : 'Offline'}</p>
          )}
        </div>
      </header>

      {conversation.isGroup && <GroupMembers participants={conversation.participants} />}

      <MessageList
        conversationId={conversation.id}
        messages={messages}
        otherUserIds={otherUserIds}
        onLoadMore={() => fetchNextPage()}
        hasMore={hasNextPage}
        isLoadingMore={isFetchingNextPage}
        isInitialLoading={isLoading}
      />

      <MessageInput conversationId={conversation.id} />
    </div>
  );
}
