export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SafeUser extends Omit<User, never> {}

export interface Conversation {
  id: string;
  name: string | null;
  isGroup: boolean;
  createdBy: string | null;
  createdAt: Date;
}

export interface Participant {
  id: string;
  userId: string;
  conversationId: string;
  unreadCount: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: Date;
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

export interface JwtPayload {
  userId: string;
  email: string;
}

export interface ConversationWithDetails extends Conversation {
  participants: (Participant & { user: SafeUser })[];
  lastMessage?: Message & { sender: SafeUser };
}

export interface ClientToServerEvents {
  send_message: (payload: { conversationId: string; content: string }) => void;
  mark_read: (payload: { conversationId: string; messageId: string }) => void;
  join_conversation: (conversationId: string) => void;
}

export interface ServerToClientEvents {
  receive_message: (message: Message & { sender: SafeUser }) => void;
  message_read: (payload: { conversationId: string; messageId: string; userId: string }) => void;
  user_online: (payload: { userId: string }) => void;
  user_offline: (payload: { userId: string; lastSeen: string }) => void;
}
