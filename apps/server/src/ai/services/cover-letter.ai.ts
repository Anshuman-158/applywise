import type { CoverLetterTone, StructuredJob, StructuredResume } from '@applywise/shared';
import {
  buildCoverLetterPrompt,
  COVER_LETTER_SYSTEM_PROMPT,
} from '../prompts/cover-letter.prompt.js';
import { getAIProvider } from '../providers/index.js';

export async function generateCoverLetterDraft(params: {
  resume: StructuredResume;
  job: StructuredJob;
  jdText: string;
  tone: CoverLetterTone;
  customNotes?: string;
}): Promise<string> {
  const provider = getAIProvider();
  return provider.generateText({
    systemPrompt: COVER_LETTER_SYSTEM_PROMPT,
    userPrompt: buildCoverLetterPrompt(params),
    temperature: 0.45,
  });
}
