import {
  OptimizationSuggestionsSchema,
  ScoreBreakdownSchema,
  SkillGapReportSchema,
  StructuredJobSchema,
  type ApplicationRecord,
  type ApplicationStatus,
  type CreateApplicationInput,
  type UpdateApplicationInput,
} from '@applywise/shared';
import { ExternalServiceError } from '../../core/errors/app-error.js';
import { createUserSupabaseClient } from '../../infra/supabase/supabase.client.js';

interface ApplicationJoinedRow {
  id: string;
  user_id: string;
  job_id: string;
  resume_id: string | null;
  status: ApplicationStatus;
  match_score: number | null;
  score_breakdown: unknown;
  skill_gaps: unknown;
  optimizations: unknown;
  cover_letter: string | null;
  deadline: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
  jobs: {
    job_url: string;
    platform: ApplicationRecord['platform'];
    title: string;
    company: string;
    location: string;
    jd_text: string;
    structured_job: unknown;
  };
}

function mapRowToApplication(row: ApplicationJoinedRow): ApplicationRecord {
  const structuredJob = StructuredJobSchema.safeParse(row.jobs?.structured_job);
  const scoreBreakdown = ScoreBreakdownSchema.safeParse(row.score_breakdown);
  const skillGaps = SkillGapReportSchema.safeParse(row.skill_gaps);
  const optimizations = OptimizationSuggestionsSchema.safeParse(row.optimizations);

  return {
    id: row.id,
    userId: row.user_id,
    jobId: row.job_id,
    resumeId: row.resume_id,
    jobUrl: row.jobs.job_url,
    platform: row.jobs.platform,
    title: row.jobs.title,
    company: row.jobs.company,
    location: row.jobs.location,
    jdText: row.jobs.jd_text,
    structuredJob: structuredJob.success ? structuredJob.data : null,
    status: row.status,
    matchScore: row.match_score,
    scoreBreakdown: scoreBreakdown.success ? scoreBreakdown.data : null,
    skillGaps: skillGaps.success ? skillGaps.data : null,
    optimizations: optimizations.success ? optimizations.data : null,
    coverLetter: row.cover_letter,
    deadline: row.deadline,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const APPLICATION_SELECT = `
  *,
  jobs!inner (
    job_url,
    platform,
    title,
    company,
    location,
    jd_text,
    structured_job
  )
`;

export class ApplicationsRepository {
  async listByUser(
    accessToken: string,
    userId: string,
    status?: ApplicationStatus,
  ): Promise<ApplicationRecord[]> {
    const db = createUserSupabaseClient(accessToken);
    let query = db
      .from('applications')
      .select(APPLICATION_SELECT)
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) {
      throw new ExternalServiceError(`Failed to fetch applications: ${error.message}`);
    }
    return ((data ?? []) as unknown as ApplicationJoinedRow[]).map(mapRowToApplication);
  }

  async findById(
    accessToken: string,
    userId: string,
    applicationId: string,
  ): Promise<ApplicationRecord | null> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('applications')
      .select(APPLICATION_SELECT)
      .eq('id', applicationId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw new ExternalServiceError(`Failed to fetch application: ${error.message}`);
    }
    return data ? mapRowToApplication(data as unknown as ApplicationJoinedRow) : null;
  }

  async upsert(
    accessToken: string,
    userId: string,
    input: CreateApplicationInput,
  ): Promise<ApplicationRecord> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('applications')
      .upsert(
        {
          user_id: userId,
          job_id: input.jobId,
          resume_id: input.resumeId ?? null,
          status: input.status ?? 'saved',
          match_score: input.matchScore ?? null,
          score_breakdown: input.scoreBreakdown ?? null,
          skill_gaps: input.skillGaps ?? null,
          optimizations: input.optimizations ?? null,
          cover_letter: input.coverLetter ?? null,
          deadline: input.deadline ?? null,
          notes: input.notes ?? '',
        },
        { onConflict: 'user_id,job_id' },
      )
      .select(APPLICATION_SELECT)
      .single();

    if (error || !data) {
      throw new ExternalServiceError(
        `Failed to save application: ${error?.message ?? 'Unknown error'}`,
      );
    }
    return mapRowToApplication(data as unknown as ApplicationJoinedRow);
  }

  async update(
    accessToken: string,
    userId: string,
    applicationId: string,
    input: UpdateApplicationInput,
  ): Promise<ApplicationRecord | null> {
    const db = createUserSupabaseClient(accessToken);
    const patch: Record<string, unknown> = {};

    if (input.status !== undefined) patch.status = input.status;
    if (input.coverLetter !== undefined) patch.cover_letter = input.coverLetter;
    if (input.optimizations !== undefined) patch.optimizations = input.optimizations;
    if (input.deadline !== undefined) patch.deadline = input.deadline;
    if (input.notes !== undefined) patch.notes = input.notes;

    const { data, error } = await db
      .from('applications')
      .update(patch)
      .eq('id', applicationId)
      .eq('user_id', userId)
      .select(APPLICATION_SELECT)
      .maybeSingle();

    if (error) {
      throw new ExternalServiceError(`Failed to update application: ${error.message}`);
    }
    return data ? mapRowToApplication(data as unknown as ApplicationJoinedRow) : null;
  }

  async delete(accessToken: string, userId: string, applicationId: string): Promise<boolean> {
    const db = createUserSupabaseClient(accessToken);
    const { error, count } = await db
      .from('applications')
      .delete({ count: 'exact' })
      .eq('id', applicationId)
      .eq('user_id', userId);

    if (error) {
      throw new ExternalServiceError(`Failed to delete application: ${error.message}`);
    }
    return (count ?? 0) > 0;
  }
}

export const applicationsRepository = new ApplicationsRepository();
