import type { NextFunction, Request, Response } from 'express';
import { ValidationError } from '../../core/errors/app-error.js';
import { resumeService } from './resume.service.js';

export class ResumeController {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const resumes = await resumeService.listResumes(req.user!.accessToken, req.user!.id);
      res.json({ success: true, data: resumes });
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const resume = await resumeService.getResumeById(
        req.user!.accessToken,
        req.user!.id,
        String(req.params.id),
      );
      res.json({ success: true, data: resume });
    } catch (err) {
      next(err);
    }
  }

  async uploadFile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new ValidationError('Please attach a PDF or DOCX resume file');
      }
      const title = typeof req.body?.title === 'string' ? req.body.title : undefined;
      const isDefault =
        req.body?.isDefault === 'true' || req.body?.isDefault === true ? true : undefined;

      const resume = await resumeService.uploadResumeFile({
        accessToken: req.user!.accessToken,
        userId: req.user!.id,
        file: req.file,
        title,
        isDefault,
      });
      res.status(201).json({ success: true, data: resume });
    } catch (err) {
      next(err);
    }
  }

  async createFromText(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const resume = await resumeService.createResumeFromText({
        accessToken: req.user!.accessToken,
        userId: req.user!.id,
        input: req.body,
      });
      res.status(201).json({ success: true, data: resume });
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const resume = await resumeService.updateResume({
        accessToken: req.user!.accessToken,
        userId: req.user!.id,
        resumeId: String(req.params.id),
        input: req.body,
      });
      res.json({ success: true, data: resume });
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await resumeService.deleteResume(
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

export const resumeController = new ResumeController();
