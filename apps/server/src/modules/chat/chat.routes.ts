import { Router } from 'express';
import { SendChatRequestSchema } from '@applywise/shared';
import { z } from 'zod';
import { requireAuth } from '../../core/middleware/auth.middleware.js';
import { aiRateLimiter } from '../../core/middleware/rate-limit.middleware.js';
import { validateRequest } from '../../core/middleware/validate.middleware.js';
import { chatController } from './chat.controller.js';

const JobIdParamsSchema = z.object({ jobId: z.string().uuid() });

export const chatRouter = Router();

chatRouter.use(requireAuth);

chatRouter.get(
  '/:jobId',
  validateRequest(JobIdParamsSchema, 'params'),
  (req, res, next) => chatController.history(req, res, next),
);

chatRouter.post(
  '/',
  aiRateLimiter,
  validateRequest(SendChatRequestSchema),
  (req, res, next) => chatController.send(req, res, next),
);

chatRouter.delete(
  '/:jobId',
  validateRequest(JobIdParamsSchema, 'params'),
  (req, res, next) => chatController.clear(req, res, next),
);
