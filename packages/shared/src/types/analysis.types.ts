import type { z } from 'zod';
import type {
  AnalyzeJobRequestSchema,
  BulletSuggestionSchema,
  CategoryBreakdownItemSchema,
  CoverLetterResponseSchema,
  GenerateCoverLetterRequestSchema,
  MatchAnalysisResultSchema,
  OptimizationSuggestionsSchema,
  OptimizeResumeRequestSchema,
  ScoreBreakdownSchema,
  SkillGapItemSchema,
  SkillGapReportSchema,
} from '../schemas/analysis.schema.js';

export type CategoryBreakdownItem = z.infer<typeof CategoryBreakdownItemSchema>;
export type ScoreBreakdown = z.infer<typeof ScoreBreakdownSchema>;
export type SkillGapItem = z.infer<typeof SkillGapItemSchema>;
export type SkillGapReport = z.infer<typeof SkillGapReportSchema>;
export type BulletSuggestion = z.infer<typeof BulletSuggestionSchema>;
export type OptimizationSuggestions = z.infer<typeof OptimizationSuggestionsSchema>;
export type MatchAnalysisResult = z.infer<typeof MatchAnalysisResultSchema>;
export type AnalyzeJobRequest = z.input<typeof AnalyzeJobRequestSchema>;
export type OptimizeResumeRequest = z.input<typeof OptimizeResumeRequestSchema>;
export type GenerateCoverLetterRequest = z.input<typeof GenerateCoverLetterRequestSchema>;
export type CoverLetterResponse = z.infer<typeof CoverLetterResponseSchema>;
