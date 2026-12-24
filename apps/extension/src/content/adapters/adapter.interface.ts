import type { ExtractedJob, SupportedPlatform } from '@applywise/shared';

export interface JobExtractorAdapter {
  readonly platform: SupportedPlatform;
  matches(url: URL): boolean;
  extract(doc: Document, url: URL): ExtractedJob | null;
}

export function cleanDomText(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function queryFirstText(doc: Document, selectors: string[]): string {
  for (const selector of selectors) {
    const el = doc.querySelector(selector);
    const text = cleanDomText(el?.textContent);
    if (text) return text;
  }
  return '';
}

export function queryDescriptionText(doc: Document, selectors: string[]): string {
  for (const selector of selectors) {
    const el = doc.querySelector(selector);
    if (!el) continue;
    const raw = (el as HTMLElement).innerText || el.textContent || '';
    const cleaned = cleanDomText(raw);
    if (cleaned.length >= 30) {
      return cleaned;
    }
  }
  return '';
}
