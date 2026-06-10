export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  name: string | null;
  isGroup: boolean;
  createdBy: string | null;
  createdAt: string;
}

export interface Participant {
  id: string;
  userId: string;
  conversationId: string;
  unreadCount: number;
  user?: User;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  sender?: User;
  readReceipts?: { userId: string }[];
}

export interface ConversationWithDetails extends Conversation {
  participants: Participant[];
  lastMessage?: Message;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface ClientToServerEvents {
  send_message: (payload: { conversationId: string; content: string }) => void;
  mark_read: (payload: { conversationId: string; messageId: string }) => void;
  join_conversation: (conversationId: string) => void;
}

export interface ServerToClientEvents {
  receive_message: (message: Message) => void;
  message_read: (payload: { conversationId: string; messageId: string; userId: string }) => void;
  user_online: (payload: { userId: string }) => void;
  user_offline: (payload: { userId: string; lastSeen: string }) => void;
}
