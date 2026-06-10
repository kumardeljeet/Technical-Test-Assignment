export const queryKeys = {
  profile: ['profile'] as const,
  users: ['users'] as const,
  conversations: ['conversations'] as const,
  messages: (conversationId: string) => ['messages', conversationId] as const,
};
