import type {
  AnalyzeJobRequest,
  CoverLetterResponse,
  GenerateCoverLetterRequest,
  MatchAnalysisResult,
  OptimizationSuggestions,
  OptimizeResumeRequest,
} from '@applywise/shared';
import { generateCoverLetterDraft } from '../../ai/services/cover-letter.ai.js';
import { calculateDeterministicMatch } from '../../ai/services/matching-engine.js';
import { generateResumeOptimizations } from '../../ai/services/resume-optimizer.ai.js';
import { generateSkillGapReport } from '../../ai/services/skill-gap.ai.js';
import { logger } from '../../core/logger/logger.js';
import { storageService } from '../../infra/supabase/storage.service.js';
import { jobsService, type JobsService } from '../jobs/jobs.service.js';
import { resumeService, type ResumeService } from '../resume/resume.service.js';
import { analysisRepository, type AnalysisRepository } from './analysis.repository.js';

export class AnalysisService {
  constructor(
    private readonly resumes: ResumeService = resumeService,
    private readonly jobs: JobsService = jobsService,
    private readonly repo: AnalysisRepository = analysisRepository,
  ) {}

  async analyzeMatch(params: {
    accessToken: string;
    userId: string;
    input: AnalyzeJobRequest;
  }): Promise<MatchAnalysisResult> {
    const resume = await this.resumes.getResumeById(
      params.accessToken,
      params.userId,
      params.input.resumeId,
    );

    const jobRecord = await this.jobs.ingestAndAnalyzeJob(
      params.accessToken,
      params.userId,
      {
        ...params.input.job,
        location: params.input.job.location ?? 'Not specified',
      },
    );

    const match = calculateDeterministicMatch({
      resume: resume.structuredData,
      job: jobRecord.structuredJob,
      rawResumeText: resume.rawText,
    });

    const skillGaps = await generateSkillGapReport({
      resume: resume.structuredData,
      job: jobRecord.structuredJob,
      match,
    });

    await this.repo.syncApplicationAnalysis({
      accessToken: params.accessToken,
      userId: params.userId,
      jobId: jobRecord.id,
      resumeId: resume.id,
      matchScore: match.totalScore,
      scoreBreakdown: match.breakdown,
      skillGaps,
    });

    return {
      jobId: jobRecord.id,
      resumeId: resume.id,
      totalScore: match.totalScore,
      breakdown: match.breakdown,
      structuredJob: jobRecord.structuredJob,
      skillGaps,
    };
  }

  async optimizeResumeForJob(params: {
    accessToken: string;
    userId: string;
    input: OptimizeResumeRequest;
  }): Promise<OptimizationSuggestions> {
    const [resume, jobRecord] = await Promise.all([
      this.resumes.getResumeById(params.accessToken, params.userId, params.input.resumeId),
      this.jobs.getJobById(params.accessToken, params.userId, params.input.jobId),
    ]);

    const match = calculateDeterministicMatch({
      resume: resume.structuredData,
      job: jobRecord.structuredJob,
      rawResumeText: resume.rawText,
    });

    const skillGaps = await generateSkillGapReport({
      resume: resume.structuredData,
      job: jobRecord.structuredJob,
      match,
    });

    const optimizations = await generateResumeOptimizations({
      resume: resume.structuredData,
      rawResumeText: resume.rawText,
      job: jobRecord.structuredJob,
      skillGaps,
    });

    await this.repo.syncApplicationAnalysis({
      accessToken: params.accessToken,
      userId: params.userId,
      jobId: jobRecord.id,
      resumeId: resume.id,
      optimizations,
    });

    return optimizations;
  }

  async generateCoverLetter(params: {
    accessToken: string;
    userId: string;
    input: GenerateCoverLetterRequest;
  }): Promise<CoverLetterResponse> {
    const [resume, jobRecord] = await Promise.all([
      this.resumes.getResumeById(params.accessToken, params.userId, params.input.resumeId),
      this.jobs.getJobById(params.accessToken, params.userId, params.input.jobId),
    ]);

    const tone = params.input.tone ?? 'professional';
    const coverLetter = await generateCoverLetterDraft({
      resume: resume.structuredData,
      job: jobRecord.structuredJob,
      jdText: jobRecord.jdText,
      tone,
      customNotes: params.input.customNotes,
    });

    let storagePath: string | null = null;
    try {
      storagePath = await storageService.uploadGeneratedDoc({
        userId: params.userId,
        jobId: jobRecord.id,
        fileName: `cover-letter-${tone}.txt`,
        content: coverLetter,
      });
    } catch (err) {
      // Storage archival should not block returning the generated draft to the user
      logger.warn({ err, jobId: jobRecord.id }, 'Failed to archive cover letter to storage');
    }

    await this.repo.syncApplicationAnalysis({
      accessToken: params.accessToken,
      userId: params.userId,
      jobId: jobRecord.id,
      resumeId: resume.id,
      coverLetter,
    });

    return {
      coverLetter,
      tone,
      storagePath,
    };
  }
}

export const analysisService = new AnalysisService();
