export interface CreateConversationInput {
  isGroup: boolean;
  name?: string | null;
  participantIds: string[];
}
