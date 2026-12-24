import { Router } from 'express';
import {
  APPLICATION_STATUSES,
  CreateApplicationSchema,
  UpdateApplicationSchema,
} from '@applywise/shared';
import { z } from 'zod';
import { requireAuth } from '../../core/middleware/auth.middleware.js';
import { validateRequest } from '../../core/middleware/validate.middleware.js';
import { applicationsController } from './applications.controller.js';

const IdParamsSchema = z.object({ id: z.string().uuid() });
const ListQuerySchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
});

export const applicationsRouter = Router();

applicationsRouter.use(requireAuth);

applicationsRouter.get(
  '/',
  validateRequest(ListQuerySchema, 'query'),
  (req, res, next) => applicationsController.list(req, res, next),
);

applicationsRouter.get(
  '/:id',
  validateRequest(IdParamsSchema, 'params'),
  (req, res, next) => applicationsController.getById(req, res, next),
);

applicationsRouter.post(
  '/',
  validateRequest(CreateApplicationSchema),
  (req, res, next) => applicationsController.create(req, res, next),
);

applicationsRouter.patch(
  '/:id',
  validateRequest(IdParamsSchema, 'params'),
  validateRequest(UpdateApplicationSchema),
  (req, res, next) => applicationsController.update(req, res, next),
);

applicationsRouter.delete(
  '/:id',
  validateRequest(IdParamsSchema, 'params'),
  (req, res, next) => applicationsController.remove(req, res, next),
);
