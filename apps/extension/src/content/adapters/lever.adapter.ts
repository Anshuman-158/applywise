import type { ExtractedJob } from '@applywise/shared';
import {
  cleanDomText,
  queryDescriptionText,
  queryFirstText,
  type JobExtractorAdapter,
} from './adapter.interface';

export const leverAdapter: JobExtractorAdapter = {
  platform: 'lever',

  matches(url: URL): boolean {
    return (url.hostname === 'lever.co' || url.hostname.endsWith('.lever.co'));
  },

  extract(doc: Document, url: URL): ExtractedJob | null {
    const title = queryFirstText(doc, [
      '.posting-headline h2',
      'h1',
    ]);

    const pathCompany = url.pathname.split('/').filter(Boolean)[0] ?? '';
    const metaSite =
      doc.querySelector('meta[property="og:site_name"]')?.getAttribute('content') ?? '';
    const company = cleanDomText(metaSite || pathCompany);

    const location =
      queryFirstText(doc, [
        '.posting-categories .location',
        '.posting-category.location',
      ]) || 'Not specified';

    const description = queryDescriptionText(doc, [
      '[data-qa="job-description"]',
      '.posting-page .content',
      '.section-wrapper.page-full-width',
    ]);

    if (!title || !description) {
      return null;
    }

    return {
      title: cleanDomText(title),
      company: company || 'Unknown Company',
      location: cleanDomText(location),
      description,
      url: url.href,
      platform: 'lever',
      extractedAt: new Date().toISOString(),
    };
  },
};
