import type { ApplicationStatus } from '@applywise/shared';
import type { NextFunction, Request, Response } from 'express';
import { applicationsService } from './applications.service.js';

export class ApplicationsController {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = req.query.status as ApplicationStatus | undefined;
      const items = await applicationsService.listApplications(
        req.user!.accessToken,
        req.user!.id,
        status,
      );
      res.json({ success: true, data: items });
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const item = await applicationsService.getApplicationById(
        req.user!.accessToken,
        req.user!.id,
        String(req.params.id),
      );
      res.json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const item = await applicationsService.saveApplication(
        req.user!.accessToken,
        req.user!.id,
        req.body,
      );
      res.status(201).json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const item = await applicationsService.updateApplication(
        req.user!.accessToken,
        req.user!.id,
        String(req.params.id),
        req.body,
      );
      res.json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await applicationsService.deleteApplication(
        req.user!.accessToken,
        req.user!.id,
        String(req.params.id),
      );
      res.json({ success: true, data: { deleted: true } });
    } catch (err) {
      next(err);
    }
  }
}

export const applicationsController = new ApplicationsController();
