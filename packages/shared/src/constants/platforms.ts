export const SUPPORTED_PLATFORMS = [
  'linkedin',
  'indeed',
  'greenhouse',
  'lever',
  'manual',
] as const;

export type SupportedPlatform = (typeof SUPPORTED_PLATFORMS)[number];

export const PLATFORM_LABELS: Record<SupportedPlatform, string> = {
  linkedin: 'LinkedIn',
  indeed: 'Indeed',
  greenhouse: 'Greenhouse',
  lever: 'Lever',
  manual: 'Manual Entry',
};
