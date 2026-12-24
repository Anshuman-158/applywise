import type { ExtractedJob } from '@applywise/shared';
import {
  cleanDomText,
  queryDescriptionText,
  queryFirstText,
  type JobExtractorAdapter,
} from './adapter.interface';

export const indeedAdapter: JobExtractorAdapter = {
  platform: 'indeed',

  matches(url: URL): boolean {
    return (url.hostname === 'indeed.com' || url.hostname.endsWith('.indeed.com'));
  },

  extract(doc: Document, url: URL): ExtractedJob | null {
    const title = queryFirstText(doc, [
      '[data-testid="jobsearch-JobInfoHeader-title"] span',
      '[data-testid="jobsearch-JobInfoHeader-title"]',
      'h1.jobsearch-JobInfoHeader-title',
      'h2.jobTitle',
    ]);

    const company = queryFirstText(doc, [
      '[data-testid="inlineHeader-companyName"] a',
      '[data-testid="inlineHeader-companyName"]',
      '[data-company-name="true"]',
      '.jobsearch-CompanyInfoWithoutHeaderImage div',
    ]);

    const location =
      queryFirstText(doc, [
        '[data-testid="inlineHeader-companyLocation"] div',
        '[data-testid="inlineHeader-companyLocation"]',
        '[data-testid="job-location"]',
      ]) || 'Not specified';

    const description = queryDescriptionText(doc, [
      '#jobDescriptionText',
      '.jobsearch-jobDescriptionText',
    ]);

    if (!title || !description) {
      return null;
    }

    return {
      title: cleanDomText(title),
      company: cleanDomText(company) || 'Unknown Company',
      location: cleanDomText(location),
      description,
      url: url.href,
      platform: 'indeed',
      extractedAt: new Date().toISOString(),
    };
  },
};
