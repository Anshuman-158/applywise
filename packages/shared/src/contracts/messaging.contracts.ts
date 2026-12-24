import { z } from 'zod';
import { SUPPORTED_PLATFORMS } from '../constants/platforms.js';
import { ExtractedJobSchema } from '../schemas/job.schema.js';

export const TabJobStateSchema = z.object({
  tabId: z.number().int().nonnegative(),
  url: z.string(),
  isSupportedPage: z.boolean(),
  platform: z.enum(SUPPORTED_PLATFORMS).nullable(),
  job: ExtractedJobSchema.nullable(),
  updatedAt: z.string(),
});

export type TabJobState = z.infer<typeof TabJobStateSchema>;

export const ExtensionMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('JOB_EXTRACTED'),
    payload: ExtractedJobSchema,
  }),
  z.object({
    type: z.literal('PAGE_NOT_JOB'),
    payload: z.object({
      url: z.string(),
      platform: z.enum(SUPPORTED_PLATFORMS).nullable(),
    }),
  }),
  z.object({
    type: z.literal('GET_ACTIVE_JOB'),
  }),
  z.object({
    type: z.literal('EXTRACT_ACTIVE_JOB'),
  }),
  z.object({
    type: z.literal('TRIGGER_EXTRACT_ON_TAB'),
  }),
  z.object({
    type: z.literal('ACTIVE_JOB_UPDATED'),
    payload: TabJobStateSchema.nullable(),
  }),
]);

export type ExtensionMessage = z.infer<typeof ExtensionMessageSchema>;

export type ExtensionActionResponse<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };
