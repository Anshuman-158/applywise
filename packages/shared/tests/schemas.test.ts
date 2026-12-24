import { describe, expect, it } from 'vitest';
import {
  AnalyzeJobRequestSchema,
  ExtensionMessageSchema,
  ExtractedJobSchema,
  TOTAL_MATCH_WEIGHT,
} from '../src/index.js';

describe('@applywise/shared contracts and schemas', () => {
  it('ensures deterministic match weights sum to 100', () => {
    expect(TOTAL_MATCH_WEIGHT).toBe(100);
  });

  it('validates a complete ExtractedJob payload', () => {
    const parsed = ExtractedJobSchema.safeParse({
      title: 'Software Engineer Intern',
      company: 'Acme Corp',
      location: 'Remote',
      description: 'We are looking for a TypeScript and React developer with Node.js skills.',
      url: 'https://www.linkedin.com/jobs/view/123456',
      platform: 'linkedin',
      extractedAt: new Date().toISOString(),
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects non-HTTP job URLs', () => {
    const base = {
      title: 'Software Engineer',
      company: 'Acme',
      description: 'We need a developer with strong TypeScript and React experience.',
      platform: 'linkedin' as const,
      extractedAt: new Date().toISOString(),
    };
    expect(ExtractedJobSchema.safeParse({ ...base, url: 'javascript:alert(1)' }).success).toBe(false);
    expect(ExtractedJobSchema.safeParse({ ...base, url: 'ftp://example.com/job' }).success).toBe(false);
  });

  it('rejects short job descriptions', () => {
    const parsed = AnalyzeJobRequestSchema.safeParse({
      resumeId: '11111111-1111-4111-8111-111111111111',
      job: {
        title: 'Dev',
        company: 'Acme',
        location: 'Remote',
        description: 'Too short',
        url: 'https://www.linkedin.com/jobs/view/123',
        platform: 'linkedin',
        extractedAt: new Date().toISOString(),
      },
    });
    expect(parsed.success).toBe(false);
  });

  it('validates discriminated extension messaging contracts', () => {
    const parsed = ExtensionMessageSchema.safeParse({ type: 'GET_ACTIVE_JOB' });
    expect(parsed.success).toBe(true);
  });
});
