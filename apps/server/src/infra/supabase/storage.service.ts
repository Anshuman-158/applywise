import { ExternalServiceError } from '../../core/errors/app-error.js';
import { getAdminSupabaseClient } from './supabase.client.js';

const RESUMES_BUCKET = 'resumes';
const GENERATED_DOCS_BUCKET = 'generated-docs';

export class StorageService {
  async uploadResumeFile(params: {
    userId: string;
    resumeId: string;
    extension: string;
    buffer: Buffer;
    mimeType: string;
  }): Promise<string> {
    const ext = params.extension.startsWith('.') ? params.extension : `.${params.extension}`;
    const storagePath = `${params.userId}/${params.resumeId}${ext}`;

    const supabase = getAdminSupabaseClient();
    const { error } = await supabase.storage
      .from(RESUMES_BUCKET)
      .upload(storagePath, params.buffer, {
        contentType: params.mimeType,
        upsert: false,
      });

    if (error) {
      throw new ExternalServiceError(`Failed to upload resume to storage: ${error.message}`);
    }

    return storagePath;
  }

  async deleteResumeFile(storagePath: string): Promise<void> {
    const supabase = getAdminSupabaseClient();
    const { error } = await supabase.storage.from(RESUMES_BUCKET).remove([storagePath]);
    if (error) {
      throw new ExternalServiceError(`Failed to delete resume file: ${error.message}`);
    }
  }

  async uploadGeneratedDoc(params: {
    userId: string;
    jobId: string;
    fileName: string;
    content: string;
    contentType?: string;
  }): Promise<string> {
    const storagePath = `${params.userId}/${params.jobId}/${params.fileName}`;
    const supabase = getAdminSupabaseClient();

    const { error } = await supabase.storage
      .from(GENERATED_DOCS_BUCKET)
      .upload(storagePath, Buffer.from(params.content, 'utf-8'), {
        contentType: params.contentType ?? 'text/plain; charset=utf-8',
        upsert: true,
      });

    if (error) {
      throw new ExternalServiceError(`Failed to save generated document: ${error.message}`);
    }

    return storagePath;
  }
}

export const storageService = new StorageService();
