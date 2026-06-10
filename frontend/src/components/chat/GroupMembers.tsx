import type { Participant } from '@/types';
import { OnlineIndicator } from './OnlineIndicator';
import { useChatStore } from '@/store/chatStore';

interface GroupMembersProps {
  participants: Participant[];
}

export function GroupMembers({ participants }: GroupMembersProps) {
  const onlineUsers = useChatStore((s) => s.onlineUsers);

  return (
    <div className="border-b border-border px-4 py-2">
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-text-muted">Members</p>
      <div className="flex flex-wrap gap-2">
        {participants.map((p) => (
          <span
            key={p.id}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface-hover px-3 py-1 text-xs"
          >
            <OnlineIndicator isOnline={onlineUsers.has(p.userId)} size="md" />
            {p.user?.name ?? 'Unknown'}
          </span>
        ))}
      </div>
    </div>
  );
}
