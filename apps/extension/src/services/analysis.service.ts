import type {
  AnalyzeJobRequest,
  CoverLetterResponse,
  GenerateCoverLetterRequest,
  MatchAnalysisResult,
  OptimizationSuggestions,
  OptimizeResumeRequest,
} from '@applywise/shared';
import { apiRequest } from './api.client';

export const analysisService = {
  analyzeMatch(input: AnalyzeJobRequest): Promise<MatchAnalysisResult> {
    return apiRequest<MatchAnalysisResult>('/analysis/match', {
      method: 'POST',
      body: input,
    });
  },

  optimizeResume(input: OptimizeResumeRequest): Promise<OptimizationSuggestions> {
    return apiRequest<OptimizationSuggestions>('/analysis/optimize', {
      method: 'POST',
      body: input,
    });
  },

  generateCoverLetter(input: GenerateCoverLetterRequest): Promise<CoverLetterResponse> {
    return apiRequest<CoverLetterResponse>('/analysis/cover-letter', {
      method: 'POST',
      body: input,
    });
  },
};
