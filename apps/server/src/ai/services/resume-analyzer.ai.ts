import { StructuredResumeSchema, type StructuredResume } from '@applywise/shared';
import {
  buildResumeAnalyzerPrompt,
  RESUME_ANALYZER_SYSTEM_PROMPT,
} from '../prompts/resume-analyzer.prompt.js';
import { getAIProvider } from '../providers/index.js';

export async function analyzeResumeText(cleanedText: string): Promise<StructuredResume> {
  const provider = getAIProvider();
  return provider.generateStructured({
    systemPrompt: RESUME_ANALYZER_SYSTEM_PROMPT,
    userPrompt: buildResumeAnalyzerPrompt(cleanedText),
    schema: StructuredResumeSchema,
    temperature: 0.1,
  });
}
