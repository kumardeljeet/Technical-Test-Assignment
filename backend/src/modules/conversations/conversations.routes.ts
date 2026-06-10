import { Router } from 'express';
import { conversationsController } from './conversations.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validateBody, validateParams } from '../../utils/validate.js';
import { createConversationSchema, idParamSchema } from '../../validations/index.js';

const router = Router();

router.use(authenticate);

router.post('/', validateBody(createConversationSchema), conversationsController.create);
router.get('/', conversationsController.list);
router.get('/:id', validateParams(idParamSchema), conversationsController.getById);

export default router;
