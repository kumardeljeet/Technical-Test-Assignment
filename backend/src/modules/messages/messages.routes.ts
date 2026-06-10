import { Router } from 'express';
import { messagesController } from './messages.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validateBody, validateParams, validateQuery } from '../../utils/validate.js';
import {
  conversationIdParamSchema,
  paginationSchema,
  sendMessageSchema,
  markReadSchema,
} from '../../validations/index.js';

const router = Router();

router.use(authenticate);

router.get(
  '/:conversationId',
  validateParams(conversationIdParamSchema),
  validateQuery(paginationSchema),
  messagesController.getMessages,
);

router.post(
  '/:conversationId',
  validateParams(conversationIdParamSchema),
  validateBody(sendMessageSchema),
  messagesController.sendMessage,
);

router.post(
  '/:conversationId/read',
  validateParams(conversationIdParamSchema),
  validateBody(markReadSchema),
  messagesController.markRead,
);

export default router;
