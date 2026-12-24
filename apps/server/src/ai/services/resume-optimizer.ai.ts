import {
  OptimizationSuggestionsSchema,
  type OptimizationSuggestions,
  type SkillGapReport,
  type StructuredJob,
  type StructuredResume,
} from '@applywise/shared';
import {
  buildResumeOptimizerPrompt,
  RESUME_OPTIMIZER_SYSTEM_PROMPT,
} from '../prompts/resume-optimizer.prompt.js';
import { getAIProvider } from '../providers/index.js';

export async function generateResumeOptimizations(params: {
  resume: StructuredResume;
  rawResumeText: string;
  job: StructuredJob;
  skillGaps: SkillGapReport;
}): Promise<OptimizationSuggestions> {
  const provider = getAIProvider();
  return provider.generateStructured({
    systemPrompt: RESUME_OPTIMIZER_SYSTEM_PROMPT,
    userPrompt: buildResumeOptimizerPrompt(params),
    schema: OptimizationSuggestionsSchema,
    temperature: 0.2,
  });
}
