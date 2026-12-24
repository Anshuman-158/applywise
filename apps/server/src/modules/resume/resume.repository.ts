import {
  StructuredResumeSchema,
  type ResumeRecord,
  type StructuredResume,
} from '@applywise/shared';
import { ExternalServiceError } from '../../core/errors/app-error.js';
import { createUserSupabaseClient } from '../../infra/supabase/supabase.client.js';

interface ResumeRow {
  id: string;
  user_id: string;
  title: string;
  file_name: string | null;
  mime_type: string | null;
  file_size: number | null;
  storage_path: string | null;
  raw_text: string;
  structured_data: unknown;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

function mapRowToResume(row: ResumeRow): ResumeRecord {
  const parsedStructured = StructuredResumeSchema.safeParse(row.structured_data);
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    fileName: row.file_name,
    mimeType: row.mime_type,
    fileSize: row.file_size,
    storagePath: row.storage_path,
    rawText: row.raw_text,
    structuredData: parsedStructured.success
      ? parsedStructured.data
      : StructuredResumeSchema.parse({}),
    isDefault: row.is_default,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface CreateResumeRowInput {
  id?: string;
  userId: string;
  title: string;
  fileName: string | null;
  mimeType: string | null;
  fileSize: number | null;
  storagePath: string | null;
  rawText: string;
  structuredData: StructuredResume;
  isDefault: boolean;
}

export class ResumeRepository {
  async listByUser(accessToken: string, userId: string): Promise<ResumeRecord[]> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('resumes')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      throw new ExternalServiceError(`Failed to fetch resumes: ${error.message}`);
    }
    return ((data ?? []) as ResumeRow[]).map(mapRowToResume);
  }

  async findById(
    accessToken: string,
    userId: string,
    resumeId: string,
  ): Promise<ResumeRecord | null> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw new ExternalServiceError(`Failed to fetch resume: ${error.message}`);
    }
    return data ? mapRowToResume(data as ResumeRow) : null;
  }

  async clearDefaultFlag(accessToken: string, userId: string): Promise<void> {
    const db = createUserSupabaseClient(accessToken);
    const { error } = await db
      .from('resumes')
      .update({ is_default: false })
      .eq('user_id', userId)
      .eq('is_default', true);

    if (error) {
      throw new ExternalServiceError(`Failed to update default resume flag: ${error.message}`);
    }
  }

  async create(accessToken: string, input: CreateResumeRowInput): Promise<ResumeRecord> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('resumes')
      .insert({
        ...(input.id ? { id: input.id } : {}),
        user_id: input.userId,
        title: input.title,
        file_name: input.fileName,
        mime_type: input.mimeType,
        file_size: input.fileSize,
        storage_path: input.storagePath,
        raw_text: input.rawText,
        structured_data: input.structuredData,
        is_default: input.isDefault,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new ExternalServiceError(`Failed to save resume: ${error?.message ?? 'Unknown error'}`);
    }
    return mapRowToResume(data as ResumeRow);
  }

  async update(
    accessToken: string,
    userId: string,
    resumeId: string,
    patch: Partial<{
      title: string;
      raw_text: string;
      structured_data: StructuredResume;
      is_default: boolean;
    }>,
  ): Promise<ResumeRecord | null> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('resumes')
      .update(patch)
      .eq('id', resumeId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new ExternalServiceError(`Failed to update resume: ${error.message}`);
    }
    return data ? mapRowToResume(data as ResumeRow) : null;
  }

  async delete(accessToken: string, userId: string, resumeId: string): Promise<boolean> {
    const db = createUserSupabaseClient(accessToken);
    const { error, count } = await db
      .from('resumes')
      .delete({ count: 'exact' })
      .eq('id', resumeId)
      .eq('user_id', userId);

    if (error) {
      throw new ExternalServiceError(`Failed to delete resume: ${error.message}`);
    }
    return (count ?? 0) > 0;
  }
}

export const resumeRepository = new ResumeRepository();
