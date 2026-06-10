import { create } from 'zustand';

interface ChatState {
  activeConversationId: string | null;
  onlineUsers: Set<string>;
  setActiveConversation: (id: string | null) => void;
  setUserOnline: (userId: string) => void;
  setUserOffline: (userId: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  activeConversationId: null,
  onlineUsers: new Set(),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  setUserOnline: (userId) =>
    set((state) => {
      const onlineUsers = new Set(state.onlineUsers);
      onlineUsers.add(userId);
      return { onlineUsers };
    }),

  setUserOffline: (userId) =>
    set((state) => {
      const onlineUsers = new Set(state.onlineUsers);
      onlineUsers.delete(userId);
      return { onlineUsers };
    }),
}));
