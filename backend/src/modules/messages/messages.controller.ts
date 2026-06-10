import type { Request, Response, NextFunction } from 'express';
import { messagesService } from './messages.service.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';

export class MessagesController {
  getMessages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const result = await messagesService.getMessages(
        req.params.conversationId as string,
        req.user!.userId,
        page,
        limit,
      );
      sendPaginated(res, result);
    } catch (err) {
      next(err);
    }
  };

  sendMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const message = await messagesService.send(
        req.params.conversationId as string,
        req.user!.userId,
        req.body.content,
      );
      sendSuccess(res, { message }, 201);
    } catch (err) {
      next(err);
    }
  };

  markRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await messagesService.markRead(
        req.params.conversationId as string,
        req.user!.userId,
        req.body.messageId,
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  };
}

export const messagesController = new MessagesController();
