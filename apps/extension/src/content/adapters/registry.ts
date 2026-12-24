import type { JobExtractorAdapter } from './adapter.interface';
import { greenhouseAdapter } from './greenhouse.adapter';
import { indeedAdapter } from './indeed.adapter';
import { leverAdapter } from './lever.adapter';
import { linkedInAdapter } from './linkedin.adapter';

const ADAPTERS: JobExtractorAdapter[] = [
  linkedInAdapter,
  indeedAdapter,
  greenhouseAdapter,
  leverAdapter,
];

export function resolveAdapterForUrl(url: URL): JobExtractorAdapter | null {
  return ADAPTERS.find((adapter) => adapter.matches(url)) ?? null;
}
