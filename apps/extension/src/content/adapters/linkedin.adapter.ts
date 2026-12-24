import type { ExtractedJob } from '@applywise/shared';
import {
  cleanDomText,
  queryDescriptionText,
  queryFirstText,
  type JobExtractorAdapter,
} from './adapter.interface';

export const linkedInAdapter: JobExtractorAdapter = {
  platform: 'linkedin',

  matches(url: URL): boolean {
    return (url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com')) && url.pathname.includes('/jobs');
  },

  extract(doc: Document, url: URL): ExtractedJob | null {
    const title = queryFirstText(doc, [
      '.job-details-jobs-unified-top-card__job-title h1',
      '.job-details-jobs-unified-top-card__job-title',
      '.jobs-unified-top-card__job-title',
      'h1.topcard__title',
      'h1',
    ]);

    const company = queryFirstText(doc, [
      '.job-details-jobs-unified-top-card__company-name a',
      '.job-details-jobs-unified-top-card__company-name',
      '.jobs-unified-top-card__company-name a',
      '.topcard__org-name-link',
    ]);

    const location =
      queryFirstText(doc, [
        '.job-details-jobs-unified-top-card__primary-description-container .tvm__text',
        '.job-details-jobs-unified-top-card__bullet',
        '.jobs-unified-top-card__bullet',
        '.topcard__flavor--bullet',
      ]) || 'Not specified';

    const description = queryDescriptionText(doc, [
      '.jobs-description__content .jobs-box__html-content',
      '.jobs-description-content__text',
      '#job-details',
      '.show-more-less-html__markup',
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
      platform: 'linkedin',
      extractedAt: new Date().toISOString(),
    };
  },
};
