import type { Message } from '@/types';
import { formatMessageTime } from '@/utils/storage';

interface MessageItemProps {
  message: Message;
  isOwn: boolean;
  isRead?: boolean;
}

export function MessageItem({ message, isOwn, isRead = false }: MessageItemProps) {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2 ${
          isOwn
            ? 'rounded-br-md bg-accent text-white'
            : 'rounded-bl-md bg-surface-hover text-text'
        }`}
      >
        {!isOwn && message.sender && (
          <p className="mb-0.5 text-xs font-medium text-accent">{message.sender.name}</p>
        )}
        <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
        <p
          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
            isOwn ? 'text-white/70' : 'text-text-muted'
          }`}
        >
          {formatMessageTime(message.createdAt)}
          {isOwn && (
            <span
              className={`tracking-[-0.15em] ${isRead ? 'text-sky-300' : 'text-white/70'}`}
              title={isRead ? 'Read' : 'Sent'}
              aria-label={isRead ? 'Read' : 'Sent'}
            >
              {isRead ? '✓✓' : '✓'}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
