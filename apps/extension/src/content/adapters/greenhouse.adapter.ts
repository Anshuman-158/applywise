import type { ExtractedJob } from '@applywise/shared';
import {
  cleanDomText,
  queryDescriptionText,
  queryFirstText,
  type JobExtractorAdapter,
} from './adapter.interface';

export const greenhouseAdapter: JobExtractorAdapter = {
  platform: 'greenhouse',

  matches(url: URL): boolean {
    return (url.hostname === 'greenhouse.io' || url.hostname.endsWith('.greenhouse.io'));
  },

  extract(doc: Document, url: URL): ExtractedJob | null {
    const title = queryFirstText(doc, [
      '.job__title h1',
      'h1.app-title',
      'h1',
    ]);

    const companyFromMeta =
      doc.querySelector('meta[property="og:site_name"]')?.getAttribute('content') ?? '';
    const companyFromTitle = queryFirstText(doc, ['.company-name']);
    const company = cleanDomText(companyFromTitle || companyFromMeta.replace(/^at\s+/i, ''));

    const location =
      queryFirstText(doc, ['.job__location', '.location']) || 'Not specified';

    const description = queryDescriptionText(doc, [
      '.job__description',
      '#content',
      'main',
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
      platform: 'greenhouse',
      extractedAt: new Date().toISOString(),
    };
  },
};
