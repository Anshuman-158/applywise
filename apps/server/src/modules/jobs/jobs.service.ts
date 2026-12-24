import type { ExtractedJob, JobRecord } from '@applywise/shared';
import { analyzeJobDescription } from '../../ai/services/job-analyzer.ai.js';
import { NotFoundError } from '../../core/errors/app-error.js';
import { jobsRepository, type JobsRepository } from './jobs.repository.js';

export class JobsService {
  constructor(private readonly repo: JobsRepository = jobsRepository) {}

  async listJobs(accessToken: string, userId: string): Promise<JobRecord[]> {
    return this.repo.listByUser(accessToken, userId);
  }

  async getJobById(accessToken: string, userId: string, jobId: string): Promise<JobRecord> {
    const job = await this.repo.findById(accessToken, userId, jobId);
    if (!job) {
      throw new NotFoundError('Job record not found');
    }
    return job;
  }

  /**
   * Reuses cached structured job analysis if the same URL & JD text were already analyzed.
   */
  async ingestAndAnalyzeJob(
    accessToken: string,
    userId: string,
    extracted: ExtractedJob,
  ): Promise<JobRecord> {
    const existing = await this.repo.findByUrl(accessToken, userId, extracted.url);
    if (existing && existing.jdText === extracted.description) {
      const location = extracted.location ?? 'Not specified';
      if (
        existing.title === extracted.title &&
        existing.company === extracted.company &&
        existing.location === location
      ) {
        return existing;
      }
      // Refresh changed listing metadata without repeating the AI analysis.
      return this.repo.upsert(accessToken, userId, extracted, existing.structuredJob);
    }

    const structuredJob = await analyzeJobDescription({
      title: extracted.title,
      company: extracted.company,
      description: extracted.description,
    });

    return this.repo.upsert(accessToken, userId, extracted, structuredJob);
  }
}

export const jobsService = new JobsService();
