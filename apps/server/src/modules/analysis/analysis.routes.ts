import { Router } from 'express';
import {
  AnalyzeJobRequestSchema,
  GenerateCoverLetterRequestSchema,
  OptimizeResumeRequestSchema,
} from '@applywise/shared';
import { requireAuth } from '../../core/middleware/auth.middleware.js';
import { aiRateLimiter } from '../../core/middleware/rate-limit.middleware.js';
import { validateRequest } from '../../core/middleware/validate.middleware.js';
import { analysisController } from './analysis.controller.js';

export const analysisRouter = Router();

analysisRouter.use(requireAuth, aiRateLimiter);

analysisRouter.post(
  '/match',
  validateRequest(AnalyzeJobRequestSchema),
  (req, res, next) => analysisController.match(req, res, next),
);

analysisRouter.post(
  '/optimize',
  validateRequest(OptimizeResumeRequestSchema),
  (req, res, next) => analysisController.optimize(req, res, next),
);

analysisRouter.post(
  '/cover-letter',
  validateRequest(GenerateCoverLetterRequestSchema),
  (req, res, next) => analysisController.coverLetter(req, res, next),
);
