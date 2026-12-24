import type { z } from 'zod';
import type {
  ExtractedJobSchema,
  JobRecordSchema,
  StructuredJobSchema,
} from '../schemas/job.schema.js';

export type ExtractedJob = z.infer<typeof ExtractedJobSchema>;
export type StructuredJob = z.infer<typeof StructuredJobSchema>;
export type JobRecord = z.infer<typeof JobRecordSchema>;
