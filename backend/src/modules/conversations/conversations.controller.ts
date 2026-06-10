import type { Request, Response, NextFunction } from 'express';
import { conversationsService } from './conversations.service.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';

export class ConversationsController {
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const conversation = await conversationsService.create(req.user!.userId, req.body);
      sendCreated(res, { conversation });
    } catch (err) {
      next(err);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const conversations = await conversationsService.list(req.user!.userId);
      sendSuccess(res, { conversations });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const conversation = await conversationsService.getById(
        req.params.id as string,
        req.user!.userId,
      );
      sendSuccess(res, { conversation });
    } catch (err) {
      next(err);
    }
  };
}

export const conversationsController = new ConversationsController();
