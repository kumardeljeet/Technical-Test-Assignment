import { prisma } from '../../config/database.js';

const userSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class MessagesRepository {
  async create(conversationId: string, senderId: string, content: string) {
    return prisma.$transaction(async (tx) => {
      const message = await tx.message.create({
        data: { conversationId, senderId, content },
        include: { sender: { select: userSelect } },
      });

      await tx.participant.updateMany({
        where: {
          conversationId,
          userId: { not: senderId },
        },
        data: { unreadCount: { increment: 1 } },
      });

      return message;
    });
  }

  async findByConversation(conversationId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { conversationId },
        include: {
          sender: { select: userSelect },
          readReceipts: { select: { userId: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.message.count({ where: { conversationId } }),
    ]);

    return {
      data: messages.reverse(),
      total,
    };
  }

  async markAsRead(conversationId: string, userId: string, messageId: string) {
    return prisma.$transaction(async (tx) => {
      const target = await tx.message.findFirst({
        where: { id: messageId, conversationId },
        select: { id: true, createdAt: true },
      });

      if (!target) return null;

      // Mark every message from other senders up to (and including) the read
      // point as read, so per-message receipts stay consistent when a user
      // catches up on several messages at once.
      const unread = await tx.message.findMany({
        where: {
          conversationId,
          senderId: { not: userId },
          createdAt: { lte: target.createdAt },
          readReceipts: { none: { userId } },
        },
        select: { id: true },
      });

      if (unread.length > 0) {
        await tx.readReceipt.createMany({
          data: unread.map((m) => ({ messageId: m.id, userId })),
          skipDuplicates: true,
        });
      }

      await tx.participant.update({
        where: {
          userId_conversationId: { userId, conversationId },
        },
        data: { unreadCount: 0 },
      });

      return target;
    });
  }
}

export const messagesRepository = new MessagesRepository();
