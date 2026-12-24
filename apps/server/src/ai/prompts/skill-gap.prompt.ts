import type { StructuredJob, StructuredResume } from '@applywise/shared';

export const SKILL_GAP_SYSTEM_PROMPT = `
You are a senior career strategist.
Given a candidate's structured resume and a deterministic diff of missing required skills, missing preferred skills, and missing ATS keywords, produce actionable skill-gap recommendations.

Rules:
1. Return ONLY valid JSON matching the schema below.
2. Focus on practical, honest next steps (e.g., framing adjacent experience, quick project proof, or learning priority).
3. Never tell the candidate to lie or claim skills they do not have.
4. Output JSON shape:
{
  "gaps": [
    {
      "skill": string,
      "category": "required" | "preferred" | "keyword",
      "importance": "high" | "medium" | "low",
      "recommendation": string
    }
  ],
  "summary": string
}
`.trim();

export function buildSkillGapPrompt(params: {
  resume: StructuredResume;
  job: StructuredJob;
  missingRequired: string[];
  missingPreferred: string[];
  missingKeywords: string[];
}): string {
  return JSON.stringify(
    {
      candidateSkills: [...params.resume.skills, ...params.resume.toolsAndFrameworks],
      candidateExperienceYears: params.resume.totalYearsExperience,
      targetRole: params.job.roleTitle,
      missingRequiredSkills: params.missingRequired,
      missingPreferredSkills: params.missingPreferred,
      missingAtsKeywords: params.missingKeywords,
    },
    null,
    2,
  );
}
