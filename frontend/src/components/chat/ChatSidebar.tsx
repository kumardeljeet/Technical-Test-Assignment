import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useConversations } from '@/hooks/useConversations';
import { useUsers } from '@/hooks/useUsers';
import { useLogout } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { useSocketStore } from '@/store/socketStore';
import { ConversationList } from './ConversationList';
import { CreateGroupModal } from './CreateGroupModal';

export function ChatSidebar() {
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const activeId = useChatStore((s) => s.activeConversationId);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const isConnected = useSocketStore((s) => s.isConnected);
  const logout = useLogout();

  const { data: conversations = [], isLoading } = useConversations();
  const { data: users = [] } = useUsers();

  const handleSelect = (id: string) => {
    setActiveConversation(id);
    navigate(`/chat/${id}`);
  };

  const handleCreated = (id: string) => {
    setActiveConversation(id);
    navigate(`/chat/${id}`);
  };

  return (
    <>
      <aside className="flex h-full w-full flex-col border-r border-border bg-surface-raised md:w-80 lg:w-96">
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold">Messages</h1>
            <p className="text-xs text-text-muted">
              {user?.name} · {isConnected ? 'Connected' : 'Reconnecting...'}
            </p>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent-hover"
              title="New conversation"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => logout.mutate()}
              className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover"
              title="Sign out"
            >
              Out
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          </div>
        ) : (
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            onSelect={handleSelect}
          />
        )}
      </aside>

      {showModal && (
        <CreateGroupModal
          users={users}
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
        />
      )}
    </>
  );
}
