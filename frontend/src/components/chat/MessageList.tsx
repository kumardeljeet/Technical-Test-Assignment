import { useEffect, useLayoutEffect, useRef } from 'react';
import type { Message } from '@/types';
import { MessageItem } from './MessageItem';
import { useAuthStore } from '@/store/authStore';

interface MessageListProps {
  conversationId: string;
  messages: Message[];
  otherUserIds: string[];
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  isInitialLoading?: boolean;
}

export function MessageList({
  conversationId,
  messages,
  otherUserIds,
  onLoadMore,
  hasMore,
  isLoadingMore,
  isInitialLoading,
}: MessageListProps) {
  const currentUser = useAuthStore((s) => s.user);
  const containerRef = useRef<HTMLDivElement>(null);
  const topSentinelRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isNearBottomRef = useRef(true);
  const scrollHeightBeforeLoadRef = useRef(0);
  const didInitialScrollRef = useRef(false);
  const activeConversationRef = useRef(conversationId);

  const isReadByOthers = (message: Message) =>
    otherUserIds.length > 0 &&
    otherUserIds.every((id) => message.readReceipts?.some((r) => r.userId === id));

  // Reset scroll state when switching conversations.
  useEffect(() => {
    if (activeConversationRef.current !== conversationId) {
      activeConversationRef.current = conversationId;
      didInitialScrollRef.current = false;
      isNearBottomRef.current = true;
    }
  }, [conversationId]);

  // Intersection observer: load older messages when the top sentinel is visible.
  useEffect(() => {
    const root = containerRef.current;
    const sentinel = topSentinelRef.current;
    if (!root || !sentinel || !hasMore || !onLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingMore) {
          scrollHeightBeforeLoadRef.current = root.scrollHeight;
          onLoadMore();
        }
      },
      { root, threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, onLoadMore, messages.length]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  // Keep scroll position stable when older messages are prepended at the top.
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || isInitialLoading) return;

    if (isLoadingMore && scrollHeightBeforeLoadRef.current === 0) {
      scrollHeightBeforeLoadRef.current = el.scrollHeight;
      return;
    }

    if (!isLoadingMore && scrollHeightBeforeLoadRef.current > 0) {
      const addedHeight = el.scrollHeight - scrollHeightBeforeLoadRef.current;
      el.scrollTop += addedHeight;
      scrollHeightBeforeLoadRef.current = 0;
      return;
    }

    if (!didInitialScrollRef.current && messages.length > 0) {
      el.scrollTop = el.scrollHeight;
      didInitialScrollRef.current = true;
      return;
    }

    if (isNearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isLoadingMore, isInitialLoading]);

  if (isInitialLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-text-muted">
        Send a message to start the conversation
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-4"
    >
      <div ref={topSentinelRef} className="h-px shrink-0" aria-hidden />

      {isLoadingMore && (
        <div className="mb-4 shrink-0 text-center text-xs text-text-muted">
          Loading older messages...
        </div>
      )}

      {!hasMore && messages.length > 0 && (
        <div className="mb-4 shrink-0 text-center text-xs text-text-muted">Beginning of conversation</div>
      )}

      <div className="mt-auto space-y-3">
        {messages.map((message) => {
          const isOwn = message.senderId === currentUser?.id;
          return (
            <MessageItem
              key={message.id}
              message={message}
              isOwn={isOwn}
              isRead={isOwn && isReadByOthers(message)}
            />
          );
        })}
      </div>

      <div ref={bottomRef} className="h-px shrink-0" aria-hidden />
    </div>
  );
}
