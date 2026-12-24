import {
  StructuredJobSchema,
  type ExtractedJob,
  type JobRecord,
  type StructuredJob,
} from '@applywise/shared';
import { ExternalServiceError } from '../../core/errors/app-error.js';
import { createUserSupabaseClient } from '../../infra/supabase/supabase.client.js';

interface JobRow {
  id: string;
  user_id: string;
  job_url: string;
  platform: JobRecord['platform'];
  title: string;
  company: string;
  location: string;
  jd_text: string;
  structured_job: unknown;
  created_at: string;
  updated_at: string;
}

function mapRowToJob(row: JobRow): JobRecord {
  const parsed = StructuredJobSchema.safeParse(row.structured_job);
  return {
    id: row.id,
    userId: row.user_id,
    jobUrl: row.job_url,
    platform: row.platform,
    title: row.title,
    company: row.company,
    location: row.location,
    jdText: row.jd_text,
    structuredJob: parsed.success
      ? parsed.data
      : StructuredJobSchema.parse({ roleTitle: row.title, company: row.company }),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class JobsRepository {
  async findByUrl(
    accessToken: string,
    userId: string,
    jobUrl: string,
  ): Promise<JobRecord | null> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('jobs')
      .select('*')
      .eq('user_id', userId)
      .eq('job_url', jobUrl)
      .maybeSingle();

    if (error) {
      throw new ExternalServiceError(`Failed to query job: ${error.message}`);
    }
    return data ? mapRowToJob(data as JobRow) : null;
  }

  async findById(accessToken: string, userId: string, jobId: string): Promise<JobRecord | null> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw new ExternalServiceError(`Failed to fetch job: ${error.message}`);
    }
    return data ? mapRowToJob(data as JobRow) : null;
  }

  async listByUser(accessToken: string, userId: string): Promise<JobRecord[]> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('jobs')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(50);

    if (error) {
      throw new ExternalServiceError(`Failed to list jobs: ${error.message}`);
    }
    return ((data ?? []) as JobRow[]).map(mapRowToJob);
  }

  async upsert(
    accessToken: string,
    userId: string,
    job: ExtractedJob,
    structuredJob: StructuredJob,
  ): Promise<JobRecord> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('jobs')
      .upsert(
        {
          user_id: userId,
          job_url: job.url,
          platform: job.platform,
          title: job.title,
          company: job.company,
          location: job.location ?? 'Not specified',
          jd_text: job.description,
          structured_job: structuredJob,
        },
        { onConflict: 'user_id,job_url' },
      )
      .select('*')
      .single();

    if (error || !data) {
      throw new ExternalServiceError(`Failed to save job: ${error?.message ?? 'Unknown error'}`);
    }
    return mapRowToJob(data as JobRow);
  }
}

export const jobsRepository = new JobsRepository();
