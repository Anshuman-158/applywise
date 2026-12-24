import { Router } from 'express';
import { ExtractedJobSchema } from '@applywise/shared';
import { z } from 'zod';
import { requireAuth } from '../../core/middleware/auth.middleware.js';
import { aiRateLimiter } from '../../core/middleware/rate-limit.middleware.js';
import { validateRequest } from '../../core/middleware/validate.middleware.js';
import { jobsController } from './jobs.controller.js';

const IdParamsSchema = z.object({ id: z.string().uuid() });

export const jobsRouter = Router();

jobsRouter.use(requireAuth);

jobsRouter.get('/', (req, res, next) => jobsController.list(req, res, next));
jobsRouter.get('/:id', validateRequest(IdParamsSchema, 'params'), (req, res, next) =>
  jobsController.getById(req, res, next),
);
jobsRouter.post(
  '/ingest',
  aiRateLimiter,
  validateRequest(ExtractedJobSchema),
  (req, res, next) => jobsController.ingest(req, res, next),
);
