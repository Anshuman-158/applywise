import type { NextFunction, Request, Response } from 'express';
import { jobsService } from './jobs.service.js';

export class JobsController {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const jobs = await jobsService.listJobs(req.user!.accessToken, req.user!.id);
      res.json({ success: true, data: jobs });
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const job = await jobsService.getJobById(
        req.user!.accessToken,
        req.user!.id,
        String(req.params.id),
      );
      res.json({ success: true, data: job });
    } catch (err) {
      next(err);
    }
  }

  async ingest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const job = await jobsService.ingestAndAnalyzeJob(
        req.user!.accessToken,
        req.user!.id,
        req.body,
      );
      res.status(201).json({ success: true, data: job });
    } catch (err) {
      next(err);
    }
  }
}

export const jobsController = new JobsController();
