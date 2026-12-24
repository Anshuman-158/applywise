import crypto from 'node:crypto';
import path from 'node:path';
import type {
  CreateResumeFromTextInput,
  ResumeRecord,
  UpdateResumeInput,
} from '@applywise/shared';
import { analyzeResumeText } from '../../ai/services/resume-analyzer.ai.js';
import { NotFoundError } from '../../core/errors/app-error.js';
import { logger } from '../../core/logger/logger.js';
import { storageService } from '../../infra/supabase/storage.service.js';
import { cleanAndNormalizeText, extractResumeText } from './resume.parser.js';
import { resumeRepository, type ResumeRepository } from './resume.repository.js';

export class ResumeService {
  constructor(private readonly repo: ResumeRepository = resumeRepository) {}

  async listResumes(accessToken: string, userId: string): Promise<ResumeRecord[]> {
    return this.repo.listByUser(accessToken, userId);
  }

  async getResumeById(
    accessToken: string,
    userId: string,
    resumeId: string,
  ): Promise<ResumeRecord> {
    const resume = await this.repo.findById(accessToken, userId, resumeId);
    if (!resume) {
      throw new NotFoundError('Resume not found');
    }
    return resume;
  }

  async uploadResumeFile(params: {
    accessToken: string;
    userId: string;
    file: Express.Multer.File;
    title?: string;
    isDefault?: boolean;
  }): Promise<ResumeRecord> {
    const { accessToken, userId, file } = params;
    const resumeId = crypto.randomUUID();
    const fallbackTitle = path.basename(file.originalname, path.extname(file.originalname));
    const title = params.title?.trim() || fallbackTitle || 'Uploaded Resume';

    // 1. Extract & normalize text first so invalid files fail before touching storage
    const { cleanedText, extension } = await extractResumeText({
      buffer: file.buffer,
      originalName: file.originalname,
      mimeType: file.mimetype,
    });

    // 2. Upload original file to private Supabase Storage
    const storagePath = await storageService.uploadResumeFile({
      userId,
      resumeId,
      extension,
      buffer: file.buffer,
      mimeType: file.mimetype,
    });

    try {
      // 3. Structured AI analysis (stored once so job matching is fast later)
      const structuredData = await analyzeResumeText(cleanedText);

      // 4. Determine default flag
      const existing = await this.repo.listByUser(accessToken, userId);
      const shouldBeDefault = params.isDefault ?? existing.length === 0;
      // The database trigger switches the default atomically when this row is inserted.

      // 5. Persist record
      return await this.repo.create(accessToken, {
        id: resumeId,
        userId,
        title,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
        storagePath,
        rawText: cleanedText,
        structuredData,
        isDefault: shouldBeDefault,
      });
    } catch (err) {
      // Roll back uploaded file if AI analysis or DB save fails
      storageService.deleteResumeFile(storagePath).catch((cleanupErr) => {
        logger.warn({ cleanupErr, storagePath }, 'Failed to rollback resume storage object');
      });
      throw err;
    }
  }

  async createResumeFromText(params: {
    accessToken: string;
    userId: string;
    input: CreateResumeFromTextInput;
  }): Promise<ResumeRecord> {
    const cleanedText = cleanAndNormalizeText(params.input.rawText);
    const structuredData = await analyzeResumeText(cleanedText);

    const existing = await this.repo.listByUser(params.accessToken, params.userId);
    const shouldBeDefault = params.input.isDefault || existing.length === 0;
    // The database trigger switches the default atomically when this row is inserted.
    return this.repo.create(params.accessToken, {
      userId: params.userId,
      title: params.input.title,
      fileName: null,
      mimeType: 'text/plain',
      fileSize: Buffer.byteLength(cleanedText, 'utf-8'),
      storagePath: null,
      rawText: cleanedText,
      structuredData,
      isDefault: shouldBeDefault,
    });
  }

  async updateResume(params: {
    accessToken: string;
    userId: string;
    resumeId: string;
    input: UpdateResumeInput;
  }): Promise<ResumeRecord> {
    const existing = await this.getResumeById(
      params.accessToken,
      params.userId,
      params.resumeId,
    );

    const patch: Partial<{
      title: string;
      raw_text: string;
      structured_data: ResumeRecord['structuredData'];
      is_default: boolean;
    }> = {};

    if (params.input.title !== undefined) {
      patch.title = params.input.title;
    }

    if (params.input.rawText !== undefined) {
      const cleaned = cleanAndNormalizeText(params.input.rawText);
      if (cleaned !== existing.rawText) {
        patch.raw_text = cleaned;
        patch.structured_data = await analyzeResumeText(cleaned);
      }
    }

    if (params.input.isDefault === true) {
      // The database trigger clears the previous default in the same transaction.
      patch.is_default = true;
    } else if (params.input.isDefault === false) {
      patch.is_default = false;
    }

    const updated = await this.repo.update(
      params.accessToken,
      params.userId,
      params.resumeId,
      patch,
    );

    if (!updated) {
      throw new NotFoundError('Resume not found');
    }
    return updated;
  }

  async deleteResume(
    accessToken: string,
    userId: string,
    resumeId: string,
  ): Promise<void> {
    const existing = await this.getResumeById(accessToken, userId, resumeId);
    const deleted = await this.repo.delete(accessToken, userId, resumeId);
    if (!deleted) {
      throw new NotFoundError('Resume not found');
    }

    if (existing.storagePath) {
      try {
        await storageService.deleteResumeFile(existing.storagePath);
      } catch (cleanupErr) {
        logger.warn(
          { cleanupErr, storagePath: existing.storagePath },
          'Resume record deleted but storage cleanup failed',
        );
      }
    }
  }
}

export const resumeService = new ResumeService();
