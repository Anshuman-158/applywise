import { z } from 'zod';
import { COVER_LETTER_TONES } from '../constants/application.js';
import { ExtractedJobSchema, StructuredJobSchema } from './job.schema.js';

export const CategoryBreakdownItemSchema = z.object({
  score: z.number().min(0),
  maxScore: z.number().positive(),
  percentage: z.number().min(0).max(100),
  reason: z.string(),
});

export const ScoreBreakdownSchema = z.object({
  requiredSkills: CategoryBreakdownItemSchema,
  preferredSkills: CategoryBreakdownItemSchema,
  experience: CategoryBreakdownItemSchema,
  qualificationsAndKeywords: CategoryBreakdownItemSchema,
});

export const SkillGapItemSchema = z.object({
  skill: z.string().min(1),
  category: z.enum(['required', 'preferred', 'keyword']),
  importance: z.enum(['high', 'medium', 'low']),
  recommendation: z.string(),
});

export const SkillGapReportSchema = z.object({
  matchedRequiredSkills: z.array(z.string()),
  matchedPreferredSkills: z.array(z.string()),
  missingRequiredSkills: z.array(z.string()),
  missingPreferredSkills: z.array(z.string()),
  missingAtsKeywords: z.array(z.string()),
  gaps: z.array(SkillGapItemSchema),
  summary: z.string(),
});

export const BulletSuggestionSchema = z.object({
  section: z.string(),
  originalText: z.string(),
  suggestedText: z.string(),
  rationale: z.string(),
  targetedKeywords: z.array(z.string()),
});

export const OptimizationSuggestionsSchema = z.object({
  summarySuggestion: z.string().nullable(),
  bulletSuggestions: z.array(BulletSuggestionSchema),
  generalTips: z.array(z.string()),
});

export const MatchAnalysisResultSchema = z.object({
  jobId: z.string().uuid(),
  resumeId: z.string().uuid(),
  totalScore: z.number().min(0).max(100),
  breakdown: ScoreBreakdownSchema,
  structuredJob: StructuredJobSchema,
  skillGaps: SkillGapReportSchema,
});

export const AnalyzeJobRequestSchema = z.object({
  resumeId: z.string().uuid(),
  job: ExtractedJobSchema,
});

export const OptimizeResumeRequestSchema = z.object({
  resumeId: z.string().uuid(),
  jobId: z.string().uuid(),
});

export const GenerateCoverLetterRequestSchema = z.object({
  resumeId: z.string().uuid(),
  jobId: z.string().uuid(),
  tone: z.enum(COVER_LETTER_TONES).default('professional'),
  customNotes: z.string().max(1000).optional(),
});

export const CoverLetterResponseSchema = z.object({
  coverLetter: z.string().min(1),
  tone: z.enum(COVER_LETTER_TONES),
  storagePath: z.string().nullable().optional(),
});
