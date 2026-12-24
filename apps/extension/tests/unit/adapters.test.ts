import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { indeedAdapter } from '../../src/content/adapters/indeed.adapter';
import { linkedInAdapter } from '../../src/content/adapters/linkedin.adapter';
import { resolveAdapterForUrl } from '../../src/content/adapters/registry';

function loadFixture(name: string): Document {
  const html = fs.readFileSync(path.resolve(__dirname, '../fixtures', name), 'utf-8');
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Platform Job Extraction Adapters', () => {
  it('resolves the correct adapter by URL', () => {
    expect(resolveAdapterForUrl(new URL('https://www.linkedin.com/jobs/view/123'))?.platform).toBe(
      'linkedin',
    );
    expect(resolveAdapterForUrl(new URL('https://in.indeed.com/viewjob?jk=abc'))?.platform).toBe(
      'indeed',
    );
    expect(
      resolveAdapterForUrl(new URL('https://boards.greenhouse.io/stripe/jobs/123'))?.platform,
    ).toBe('greenhouse');
    expect(resolveAdapterForUrl(new URL('https://jobs.lever.co/openai/123'))?.platform).toBe(
      'lever',
    );
    expect(resolveAdapterForUrl(new URL('https://news.ycombinator.com'))).toBeNull();
    expect(resolveAdapterForUrl(new URL('https://linkedin.com.evil.example/jobs/view/1'))).toBeNull();
    expect(resolveAdapterForUrl(new URL('https://indeed.com.evil.example/viewjob'))).toBeNull();
    expect(resolveAdapterForUrl(new URL('https://greenhouse.io.evil.example/job/1'))).toBeNull();
    expect(resolveAdapterForUrl(new URL('https://lever.co.evil.example/job/1'))).toBeNull();
  });

  it('extracts LinkedIn job details cleanly from DOM fixture', () => {
    const doc = loadFixture('linkedin-job.html');
    const url = new URL('https://www.linkedin.com/jobs/view/123456');
    const job = linkedInAdapter.extract(doc, url);

    expect(job).not.toBeNull();
    expect(job?.title).toBe('Senior Frontend Engineer');
    expect(job?.company).toBe('Acme Tech');
    expect(job?.location).toBe('Bengaluru, India');
    expect(job?.description).toContain('React, TypeScript, Tailwind CSS');
    expect(job?.platform).toBe('linkedin');
  });

  it('extracts Indeed job details cleanly from DOM fixture', () => {
    const doc = loadFixture('indeed-job.html');
    const url = new URL('https://www.indeed.com/viewjob?jk=98765');
    const job = indeedAdapter.extract(doc, url);

    expect(job).not.toBeNull();
    expect(job?.title).toBe('Backend Engineer Intern');
    expect(job?.company).toBe('CloudWorks');
    expect(job?.location).toBe('Remote');
    expect(job?.description).toContain('Node.js, Express, and PostgreSQL');
    expect(job?.platform).toBe('indeed');
  });
});
