import { StructuredJobSchema, type StructuredJob } from '@applywise/shared';
import {
  buildJobAnalyzerPrompt,
  JOB_ANALYZER_SYSTEM_PROMPT,
} from '../prompts/job-analyzer.prompt.js';
import { getAIProvider } from '../providers/index.js';

export async function analyzeJobDescription(params: {
  title: string;
  company: string;
  description: string;
}): Promise<StructuredJob> {
  const provider = getAIProvider();
  return provider.generateStructured({
    systemPrompt: JOB_ANALYZER_SYSTEM_PROMPT,
    userPrompt: buildJobAnalyzerPrompt(params),
    schema: StructuredJobSchema,
    temperature: 0.1,
  });
}
