import type { JobRecord } from '@applywise/shared';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setAIProvider, type AIProvider } from '../../src/ai/providers/index.js';
import { createApp } from '../../src/app.js';
import { getAdminSupabaseClient } from '../../src/infra/supabase/supabase.client.js';
import { jobsRepository } from '../../src/modules/jobs/jobs.repository.js';
import { resumeRepository } from '../../src/modules/resume/resume.repository.js';
import {
  sampleExtractedJob,
  sampleResumeRecord,
  sampleStructuredJob,
} from '../fixtures/sample-data.js';

vi.mock('../../src/infra/supabase/supabase.client.js', () => ({
  getAdminSupabaseClient: vi.fn(),
  createUserSupabaseClient: vi.fn(),
}));

describe('ApplyWise API v1 Integration Tests', () => {
  const app = createApp();

  beforeEach(() => {
    vi.mocked(getAdminSupabaseClient).mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: {
            user: {
              id: sampleResumeRecord.userId,
              email: 'candidate@example.com',
            },
          },
          error: null,
        }),
      },
    } as never);

    const mockProvider: AIProvider = {
      name: 'mock-ai',
      generateStructured: vi.fn().mockImplementation(async ({ systemPrompt }) => {
        if (systemPrompt.includes('ATS analyst')) {
          return sampleStructuredJob;
        }
        return {
          gaps: [
            {
              skill: 'GraphQL',
              category: 'required',
              importance: 'high',
              recommendation: 'Highlight your REST API schema design experience and learn GraphQL basics.',
            },
          ],
          summary: 'Strong core match; GraphQL is the primary gap.',
        };
      }),
      generateText: vi.fn().mockResolvedValue('Dear Hiring Team, ...'),
      chat: vi.fn().mockResolvedValue('Prepare to discuss PostgreSQL indexing.'),
    };
    setAIProvider(mockProvider);
  });

  afterEach(() => {
    setAIProvider(null);
    vi.restoreAllMocks();
  });

  it('GET /api/v1/health returns 200 with service metadata', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.version).toBe('v1');
    expect(res.body.data.status).toBe('ok');
  });

  it('rejects unauthenticated requests with 401 UNAUTHORIZED', async () => {
    const res = await request(app).get('/api/v1/resumes');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 400 VALIDATION_ERROR on invalid /api/v1/analysis/match body', async () => {
    const res = await request(app)
      .post('/api/v1/analysis/match')
      .set('Authorization', 'Bearer valid-test-jwt')
      .send({ resumeId: 'not-a-uuid' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/v1/analysis/match computes deterministic match and skill gaps', async () => {
    const fakeJobRecord: JobRecord = {
      id: '33333333-3333-4333-8333-333333333333',
      userId: sampleResumeRecord.userId,
      jobUrl: sampleExtractedJob.url,
      platform: sampleExtractedJob.platform,
      title: sampleExtractedJob.title,
      company: sampleExtractedJob.company,
      location: sampleExtractedJob.location,
      jdText: sampleExtractedJob.description,
      structuredJob: sampleStructuredJob,
      createdAt: '2026-12-05T12:00:00.000Z',
      updatedAt: '2026-12-05T12:00:00.000Z',
    };

    vi.spyOn(resumeRepository, 'findById').mockResolvedValue(sampleResumeRecord);
    vi.spyOn(jobsRepository, 'findByUrl').mockResolvedValue(fakeJobRecord);

    // Mock application analysis sync
    const analysisRepoModule = await import('../../src/modules/analysis/analysis.repository.js');
    vi.spyOn(analysisRepoModule.analysisRepository, 'syncApplicationAnalysis').mockResolvedValue();

    const res = await request(app)
      .post('/api/v1/analysis/match')
      .set('Authorization', 'Bearer valid-test-jwt')
      .send({
        resumeId: sampleResumeRecord.id,
        job: sampleExtractedJob,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalScore).toBeGreaterThan(60);
    expect(res.body.data.breakdown.requiredSkills.maxScore).toBe(45);
    expect(res.body.data.skillGaps.missingRequiredSkills).toContain('GraphQL');
  });

  it('returns 404 NOT_FOUND for unknown endpoints', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
