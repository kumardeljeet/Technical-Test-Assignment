import { prisma } from '../../config/database.js';

const userSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class UsersRepository {
  async findAll(excludeUserId?: string) {
    return prisma.user.findMany({
      where: excludeUserId ? { id: { not: excludeUserId } } : undefined,
      select: userSelect,
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
  }
}

export const usersRepository = new UsersRepository();
