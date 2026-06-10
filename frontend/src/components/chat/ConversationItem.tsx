import type { ConversationWithDetails } from '@/types';
import { getConversationTitle, formatMessageTime, getInitials } from '@/utils/storage';
import { OnlineIndicator } from './OnlineIndicator';
import { UnreadBadge } from './UnreadBadge';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';

interface ConversationItemProps {
  conversation: ConversationWithDetails;
  isActive: boolean;
  onClick: () => void;
}

export function ConversationItem({ conversation, isActive, onClick }: ConversationItemProps) {
  const currentUser = useAuthStore((s) => s.user);
  const onlineUsers = useChatStore((s) => s.onlineUsers);

  if (!currentUser) return null;

  const title = getConversationTitle(conversation, currentUser.id);
  const otherParticipant = conversation.participants.find((p) => p.userId !== currentUser.id);
  const isOnline = otherParticipant ? onlineUsers.has(otherParticipant.userId) : false;
  const unread = conversation.participants.find((p) => p.userId === currentUser.id)?.unreadCount ?? 0;
  const preview = conversation.lastMessage?.content;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
        isActive ? 'bg-surface-hover' : 'hover:bg-surface-hover/60'
      }`}
    >
      <div className="relative shrink-0">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/20 text-sm font-semibold text-accent">
          {getInitials(title)}
        </div>
        {!conversation.isGroup && (
          <span className="absolute -bottom-0.5 -right-0.5">
            <OnlineIndicator isOnline={isOnline} />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-medium">{title}</span>
          {conversation.lastMessage && (
            <span className="shrink-0 text-xs text-text-muted">
              {formatMessageTime(conversation.lastMessage.createdAt)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm text-text-muted">{preview ?? 'No messages yet'}</p>
          <UnreadBadge count={unread} />
        </div>
      </div>
    </button>
  );
}
