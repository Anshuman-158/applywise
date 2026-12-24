import type { NextFunction, Request, Response } from 'express';
import { analysisService } from './analysis.service.js';

export class AnalysisController {
  async match(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await analysisService.analyzeMatch({
        accessToken: req.user!.accessToken,
        userId: req.user!.id,
        input: req.body,
      });
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  async optimize(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await analysisService.optimizeResumeForJob({
        accessToken: req.user!.accessToken,
        userId: req.user!.id,
        input: req.body,
      });
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  async coverLetter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await analysisService.generateCoverLetter({
        accessToken: req.user!.accessToken,
        userId: req.user!.id,
        input: req.body,
      });
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }
}

export const analysisController = new AnalysisController();
