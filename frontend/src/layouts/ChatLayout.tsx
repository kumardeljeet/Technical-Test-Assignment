import { useParams } from 'react-router';
import { useEffect } from 'react';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { useConversations } from '@/hooks/useConversations';
import { useChatStore } from '@/store/chatStore';

export function ChatLayout() {
  const { conversationId } = useParams();
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const { data: conversations = [] } = useConversations();

  useEffect(() => {
    setActiveConversation(conversationId ?? null);
  }, [conversationId, setActiveConversation]);

  const activeConversation = conversations.find((c) => c.id === conversationId) ?? null;

  return (
    <div className="flex h-full">
      <ChatSidebar />
      <main className="hidden flex-1 md:flex">
        <ChatWindow conversation={activeConversation} />
      </main>
      <div className="flex flex-1 md:hidden">
        {conversationId ? (
          <ChatWindow conversation={activeConversation} />
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-text-muted">
            Pick a chat from the list
          </div>
        )}
      </div>
    </div>
  );
}
