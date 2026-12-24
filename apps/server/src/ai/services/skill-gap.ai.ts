import {
  SkillGapItemSchema,
  type SkillGapReport,
  type StructuredJob,
  type StructuredResume,
} from '@applywise/shared';
import { z } from 'zod';
import { buildSkillGapPrompt, SKILL_GAP_SYSTEM_PROMPT } from '../prompts/skill-gap.prompt.js';
import { getAIProvider } from '../providers/index.js';
import type { DeterministicMatchOutput } from './matching-engine.js';

const AISkillGapAdviceSchema = z.object({
  gaps: z.array(SkillGapItemSchema).default([]),
  summary: z.string().default(''),
});

export async function generateSkillGapReport(params: {
  resume: StructuredResume;
  job: StructuredJob;
  match: DeterministicMatchOutput;
}): Promise<SkillGapReport> {
  const { resume, job, match } = params;

  const hasAnyMissing =
    match.missingRequiredSkills.length > 0 ||
    match.missingPreferredSkills.length > 0 ||
    match.missingAtsKeywords.length > 0;

  if (!hasAnyMissing) {
    return {
      matchedRequiredSkills: match.matchedRequiredSkills,
      matchedPreferredSkills: match.matchedPreferredSkills,
      missingRequiredSkills: [],
      missingPreferredSkills: [],
      missingAtsKeywords: [],
      gaps: [],
      summary: 'Strong coverage across all extracted required skills, preferred skills, and ATS keywords.',
    };
  }

  const provider = getAIProvider();
  const advice = await provider.generateStructured({
    systemPrompt: SKILL_GAP_SYSTEM_PROMPT,
    userPrompt: buildSkillGapPrompt({
      resume,
      job,
      missingRequired: match.missingRequiredSkills,
      missingPreferred: match.missingPreferredSkills,
      missingKeywords: match.missingAtsKeywords,
    }),
    schema: AISkillGapAdviceSchema,
    temperature: 0.2,
  });

  return {
    matchedRequiredSkills: match.matchedRequiredSkills,
    matchedPreferredSkills: match.matchedPreferredSkills,
    missingRequiredSkills: match.missingRequiredSkills,
    missingPreferredSkills: match.missingPreferredSkills,
    missingAtsKeywords: match.missingAtsKeywords,
    gaps: advice.gaps,
    summary: advice.summary,
  };
}
