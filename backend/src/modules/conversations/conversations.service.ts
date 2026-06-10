import { ForbiddenError, NotFoundError, ValidationError } from '../../utils/errors.js';
import { conversationsRepository } from './conversations.repository.js';
import type { CreateConversationInput } from './conversations.types.js';
import type { ConversationWithDetails } from '../../types/index.js';

function mapConversation(conv: Awaited<ReturnType<ConversationsRepository['findById']>>): ConversationWithDetails | null {
  if (!conv) return null;

  const lastMessage = conv.messages[0];
  return {
    id: conv.id,
    name: conv.name,
    isGroup: conv.isGroup,
    createdBy: conv.createdBy,
    createdAt: conv.createdAt,
    participants: conv.participants,
    lastMessage: lastMessage
      ? { ...lastMessage, sender: lastMessage.sender }
      : undefined,
  };
}

type ConversationsRepository = typeof conversationsRepository;

export class ConversationsService {
  async create(userId: string, input: CreateConversationInput): Promise<ConversationWithDetails> {
    if (!input.isGroup && input.participantIds.length !== 1) {
      throw new ValidationError('Direct chats require exactly one other participant');
    }

    if (input.isGroup && input.participantIds.length < 1) {
      throw new ValidationError('Group chats need at least one other participant');
    }

    if (input.participantIds.includes(userId)) {
      throw new ValidationError('You cannot add yourself as a participant');
    }

    if (!input.isGroup) {
      const existing = await conversationsRepository.findExistingDirectChat(
        userId,
        input.participantIds[0],
      );
      if (existing) {
        return mapConversation(existing)!;
      }
    }

    const conversation = await conversationsRepository.create({
      name: input.isGroup ? input.name ?? null : null,
      isGroup: input.isGroup,
      createdBy: userId,
      participantIds: input.participantIds,
    });

    return mapConversation(conversation)!;
  }

  async list(userId: string): Promise<ConversationWithDetails[]> {
    const conversations = await conversationsRepository.findByUserId(userId);
    return conversations
      .map((c) => mapConversation(c)!)
      .sort((a, b) => {
        const aTime = a.lastMessage?.createdAt ?? a.createdAt;
        const bTime = b.lastMessage?.createdAt ?? b.createdAt;
        return bTime.getTime() - aTime.getTime();
      });
  }

  async getById(id: string, userId: string): Promise<ConversationWithDetails> {
    const conversation = await conversationsRepository.findById(id, userId);
    if (!conversation) {
      throw new NotFoundError('Conversation not found');
    }
    return mapConversation(conversation)!;
  }

  async assertParticipant(conversationId: string, userId: string): Promise<void> {
    const isMember = await conversationsRepository.isParticipant(conversationId, userId);
    if (!isMember) {
      throw new ForbiddenError('Not a member of this conversation');
    }
  }
}

export const conversationsService = new ConversationsService();
