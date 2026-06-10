import { Router } from 'express';
import { usersController } from './users.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validateParams } from '../../utils/validate.js';
import { idParamSchema } from '../../validations/index.js';

const router = Router();

router.use(authenticate);

router.get('/', usersController.list);
router.get('/:id', validateParams(idParamSchema), usersController.getById);

export default router;
