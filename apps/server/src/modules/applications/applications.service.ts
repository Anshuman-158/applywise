import type {
  ApplicationRecord,
  ApplicationStatus,
  CreateApplicationInput,
  UpdateApplicationInput,
} from '@applywise/shared';
import { NotFoundError } from '../../core/errors/app-error.js';
import { jobsService, type JobsService } from '../jobs/jobs.service.js';
import {
  applicationsRepository,
  type ApplicationsRepository,
} from './applications.repository.js';

export class ApplicationsService {
  constructor(
    private readonly repo: ApplicationsRepository = applicationsRepository,
    private readonly jobs: JobsService = jobsService,
  ) {}

  async listApplications(
    accessToken: string,
    userId: string,
    status?: ApplicationStatus,
  ): Promise<ApplicationRecord[]> {
    return this.repo.listByUser(accessToken, userId, status);
  }

  async getApplicationById(
    accessToken: string,
    userId: string,
    applicationId: string,
  ): Promise<ApplicationRecord> {
    const app = await this.repo.findById(accessToken, userId, applicationId);
    if (!app) {
      throw new NotFoundError('Application not found');
    }
    return app;
  }

  async saveApplication(
    accessToken: string,
    userId: string,
    input: CreateApplicationInput,
  ): Promise<ApplicationRecord> {
    // Ensure referenced job belongs to the user
    await this.jobs.getJobById(accessToken, userId, input.jobId);
    return this.repo.upsert(accessToken, userId, input);
  }

  async updateApplication(
    accessToken: string,
    userId: string,
    applicationId: string,
    input: UpdateApplicationInput,
  ): Promise<ApplicationRecord> {
    const updated = await this.repo.update(accessToken, userId, applicationId, input);
    if (!updated) {
      throw new NotFoundError('Application not found');
    }
    return updated;
  }

  async deleteApplication(
    accessToken: string,
    userId: string,
    applicationId: string,
  ): Promise<void> {
    const deleted = await this.repo.delete(accessToken, userId, applicationId);
    if (!deleted) {
      throw new NotFoundError('Application not found');
    }
  }
}

export const applicationsService = new ApplicationsService();
