import { z } from 'zod';
import { APPLICATION_STATUSES } from '../constants/application.js';
import { SUPPORTED_PLATFORMS } from '../constants/platforms.js';
import {
  OptimizationSuggestionsSchema,
  ScoreBreakdownSchema,
  SkillGapReportSchema,
} from './analysis.schema.js';
import { StructuredJobSchema } from './job.schema.js';

export const CreateApplicationSchema = z.object({
  jobId: z.string().uuid(),
  resumeId: z.string().uuid().nullable().optional(),
  status: z.enum(APPLICATION_STATUSES).optional().default('saved'),
  matchScore: z.number().min(0).max(100).nullable().optional(),
  scoreBreakdown: ScoreBreakdownSchema.nullable().optional(),
  skillGaps: SkillGapReportSchema.nullable().optional(),
  optimizations: OptimizationSuggestionsSchema.nullable().optional(),
  coverLetter: z.string().max(15000).nullable().optional(),
  deadline: z.string().nullable().optional(),
  notes: z.string().max(5000).optional().default(''),
});

export const UpdateApplicationSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  coverLetter: z.string().max(15000).nullable().optional(),
  optimizations: OptimizationSuggestionsSchema.nullable().optional(),
  deadline: z.string().nullable().optional(),
  notes: z.string().max(5000).optional(),
});

export const ApplicationRecordSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  jobId: z.string().uuid(),
  resumeId: z.string().uuid().nullable(),
  jobUrl: z.string().url(),
  platform: z.enum(SUPPORTED_PLATFORMS),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  jdText: z.string(),
  structuredJob: StructuredJobSchema.nullable(),
  status: z.enum(APPLICATION_STATUSES),
  matchScore: z.number().nullable(),
  scoreBreakdown: ScoreBreakdownSchema.nullable(),
  skillGaps: SkillGapReportSchema.nullable(),
  optimizations: OptimizationSuggestionsSchema.nullable(),
  coverLetter: z.string().nullable(),
  deadline: z.string().nullable(),
  notes: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
