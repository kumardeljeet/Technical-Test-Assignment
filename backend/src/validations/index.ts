import Joi from 'joi';

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(8).max(128).required(),
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().required(),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

export const createConversationSchema = Joi.object({
  isGroup: Joi.boolean().default(false),
  name: Joi.when('isGroup', {
    is: true,
    then: Joi.string().trim().min(2).max(100).required(),
    otherwise: Joi.string().trim().max(100).optional().allow(null, ''),
  }),
  participantIds: Joi.array().items(Joi.string()).min(1).required(),
});

export const sendMessageSchema = Joi.object({
  content: Joi.string().trim().min(1).max(5000).required(),
});

export const markReadSchema = Joi.object({
  messageId: Joi.string().required(),
});

export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

export const idParamSchema = Joi.object({
  id: Joi.string().required(),
});

export const conversationIdParamSchema = Joi.object({
  conversationId: Joi.string().required(),
});
