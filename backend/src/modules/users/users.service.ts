import { NotFoundError } from '../../utils/errors.js';
import { usersRepository } from './users.repository.js';
import type { SafeUser } from '../../types/index.js';

export class UsersService {
  async listUsers(currentUserId: string): Promise<SafeUser[]> {
    return usersRepository.findAll(currentUserId);
  }

  async getUserById(id: string): Promise<SafeUser> {
    const user = await usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }
}

export const usersService = new UsersService();
