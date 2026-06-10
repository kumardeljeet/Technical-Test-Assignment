import { prisma } from '../../config/database.js';

const userSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class ConversationsRepository {
  async create(data: {
    name: string | null;
    isGroup: boolean;
    createdBy: string;
    participantIds: string[];
  }) {
    const allParticipantIds = [...new Set([data.createdBy, ...data.participantIds])];

    return prisma.conversation.create({
      data: {
        name: data.name,
        isGroup: data.isGroup,
        createdBy: data.createdBy,
        participants: {
          create: allParticipantIds.map((userId) => ({ userId })),
        },
      },
      include: {
        participants: { include: { user: { select: userSelect } } },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          include: { sender: { select: userSelect } },
        },
      },
    });
  }

  async findExistingDirectChat(userId1: string, userId2: string) {
    return prisma.conversation.findFirst({
      where: {
        isGroup: false,
        AND: [
          { participants: { some: { userId: userId1 } } },
          { participants: { some: { userId: userId2 } } },
        ],
      },
      include: {
        participants: { include: { user: { select: userSelect } } },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          include: { sender: { select: userSelect } },
        },
      },
    });
  }

  async findByUserId(userId: string) {
    return prisma.conversation.findMany({
      where: { participants: { some: { userId } } },
      include: {
        participants: { include: { user: { select: userSelect } } },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          include: { sender: { select: userSelect } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, userId: string) {
    return prisma.conversation.findFirst({
      where: {
        id,
        participants: { some: { userId } },
      },
      include: {
        participants: { include: { user: { select: userSelect } } },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          include: { sender: { select: userSelect } },
        },
      },
    });
  }

  async isParticipant(conversationId: string, userId: string): Promise<boolean> {
    const count = await prisma.participant.count({
      where: { conversationId, userId },
    });
    return count > 0;
  }
}

export const conversationsRepository = new ConversationsRepository();
