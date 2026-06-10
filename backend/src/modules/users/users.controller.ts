import type { Request, Response, NextFunction } from 'express';
import { usersService } from './users.service.js';
import { sendSuccess } from '../../utils/response.js';

export class UsersController {
  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = await usersService.listUsers(req.user!.userId);
      sendSuccess(res, { users });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await usersService.getUserById(req.params.id as string);
      sendSuccess(res, { user });
    } catch (err) {
      next(err);
    }
  };
}

export const usersController = new UsersController();
