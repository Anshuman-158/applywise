import { Router } from 'express';
import {
  CreateResumeFromTextSchema,
  UpdateResumeSchema,
} from '@applywise/shared';
import { z } from 'zod';
import { requireAuth } from '../../core/middleware/auth.middleware.js';
import { aiRateLimiter } from '../../core/middleware/rate-limit.middleware.js';
import { resumeUploadMiddleware } from '../../core/middleware/upload.middleware.js';
import { validateRequest } from '../../core/middleware/validate.middleware.js';
import { resumeController } from './resume.controller.js';

const IdParamsSchema = z.object({ id: z.string().uuid() });

export const resumeRouter = Router();

resumeRouter.use(requireAuth);

resumeRouter.get('/', (req, res, next) => resumeController.list(req, res, next));
resumeRouter.get('/:id', validateRequest(IdParamsSchema, 'params'), (req, res, next) =>
  resumeController.getById(req, res, next),
);
resumeRouter.post(
  '/upload',
  aiRateLimiter,
  resumeUploadMiddleware,
  (req, res, next) => resumeController.uploadFile(req, res, next),
);
resumeRouter.post(
  '/text',
  aiRateLimiter,
  validateRequest(CreateResumeFromTextSchema),
  (req, res, next) => resumeController.createFromText(req, res, next),
);
resumeRouter.patch(
  '/:id',
  validateRequest(IdParamsSchema, 'params'),
  validateRequest(UpdateResumeSchema),
  (req, res, next) => resumeController.update(req, res, next),
);
resumeRouter.delete('/:id', validateRequest(IdParamsSchema, 'params'), (req, res, next) =>
  resumeController.remove(req, res, next),
);
