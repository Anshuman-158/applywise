import type {
  OptimizationSuggestions,
  ScoreBreakdown,
  SkillGapReport,
} from '@applywise/shared';
import { ExternalServiceError } from '../../core/errors/app-error.js';
import { createUserSupabaseClient } from '../../infra/supabase/supabase.client.js';

export class AnalysisRepository {
  /**
   * If the user has already saved an application for this job, keep its cached
   * analysis artifacts synchronized.
   */
  async syncApplicationAnalysis(params: {
    accessToken: string;
    userId: string;
    jobId: string;
    resumeId: string;
    matchScore?: number;
    scoreBreakdown?: ScoreBreakdown;
    skillGaps?: SkillGapReport;
    optimizations?: OptimizationSuggestions;
    coverLetter?: string;
  }): Promise<void> {
    const db = createUserSupabaseClient(params.accessToken);
    const patch: Record<string, unknown> = { resume_id: params.resumeId };

    if (params.matchScore !== undefined) patch.match_score = params.matchScore;
    if (params.scoreBreakdown !== undefined) patch.score_breakdown = params.scoreBreakdown;
    if (params.skillGaps !== undefined) patch.skill_gaps = params.skillGaps;
    if (params.optimizations !== undefined) patch.optimizations = params.optimizations;
    if (params.coverLetter !== undefined) patch.cover_letter = params.coverLetter;

    const { error } = await db
      .from('applications')
      .update(patch)
      .eq('user_id', params.userId)
      .eq('job_id', params.jobId);

    if (error) {
      throw new ExternalServiceError(`Failed to sync application analysis: ${error.message}`);
    }
  }
}

export const analysisRepository = new AnalysisRepository();
