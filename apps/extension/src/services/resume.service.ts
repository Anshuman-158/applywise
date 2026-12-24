import type {
  CreateResumeFromTextInput,
  ResumeRecord,
  UpdateResumeInput,
} from '@applywise/shared';
import { apiRequest } from './api.client';

export const resumeService = {
  list(): Promise<ResumeRecord[]> {
    return apiRequest<ResumeRecord[]>('/resumes');
  },

  uploadFile(file: File, title?: string, isDefault?: boolean): Promise<ResumeRecord> {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    if (isDefault !== undefined) formData.append('isDefault', String(isDefault));
    return apiRequest<ResumeRecord>('/resumes/upload', {
      method: 'POST',
      formData,
    });
  },

  createFromText(input: CreateResumeFromTextInput): Promise<ResumeRecord> {
    return apiRequest<ResumeRecord>('/resumes/text', {
      method: 'POST',
      body: input,
    });
  },

  update(resumeId: string, input: UpdateResumeInput): Promise<ResumeRecord> {
    return apiRequest<ResumeRecord>(`/resumes/${resumeId}`, {
      method: 'PATCH',
      body: input,
    });
  },

  remove(resumeId: string): Promise<{ deleted: boolean }> {
    return apiRequest<{ deleted: boolean }>(`/resumes/${resumeId}`, {
      method: 'DELETE',
    });
  },
};
