import { NotFoundError } from '../../utils/errors.js';
import { messagesRepository } from './messages.repository.js';
import { conversationsService } from '../conversations/conversations.service.js';
import type { PaginatedResponse, SafeUser } from '../../types/index.js';
import type { Message } from '@prisma/client';

export type MessageWithSender = Message & { sender: SafeUser };

export class MessagesService {
  async send(
    conversationId: string,
    senderId: string,
    content: string,
  ): Promise<MessageWithSender> {
    await conversationsService.assertParticipant(conversationId, senderId);
    return messagesRepository.create(conversationId, senderId, content);
  }

  async getMessages(
    conversationId: string,
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedResponse<MessageWithSender>> {
    await conversationsService.assertParticipant(conversationId, userId);

    const { data, total } = await messagesRepository.findByConversation(
      conversationId,
      page,
      limit,
    );

    const skip = (page - 1) * limit;
    const hasMore = skip + data.length < total;

    return { data, page, limit, hasMore };
  }

  async markRead(
    conversationId: string,
    userId: string,
    messageId: string,
  ): Promise<{ conversationId: string; messageId: string; userId: string }> {
    await conversationsService.assertParticipant(conversationId, userId);

    const message = await messagesRepository.markAsRead(conversationId, userId, messageId);
    if (!message) {
      throw new NotFoundError('Message not found');
    }

    return { conversationId, messageId, userId };
  }
}

export const messagesService = new MessagesService();
