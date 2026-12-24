import type {
  ApplicationRecord,
  ApplicationStatus,
  CreateApplicationInput,
  UpdateApplicationInput,
} from '@applywise/shared';
import { apiRequest } from './api.client';

export const applicationService = {
  list(status?: ApplicationStatus): Promise<ApplicationRecord[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest<ApplicationRecord[]>(`/applications${query}`);
  },

  save(input: CreateApplicationInput): Promise<ApplicationRecord> {
    return apiRequest<ApplicationRecord>('/applications', {
      method: 'POST',
      body: input,
    });
  },

  update(applicationId: string, input: UpdateApplicationInput): Promise<ApplicationRecord> {
    return apiRequest<ApplicationRecord>(`/applications/${applicationId}`, {
      method: 'PATCH',
      body: input,
    });
  },

  remove(applicationId: string): Promise<{ deleted: boolean }> {
    return apiRequest<{ deleted: boolean }>(`/applications/${applicationId}`, {
      method: 'DELETE',
    });
  },
};
