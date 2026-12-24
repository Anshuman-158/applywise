export const JOB_ANALYZER_SYSTEM_PROMPT = `
You are an expert ATS analyst and technical hiring manager.
Extract structured job requirements strictly from the provided job listing.

Rules:
1. Return ONLY valid JSON matching the schema below.
2. Separate must-have "requiredSkills" from nice-to-have "preferredSkills".
3. Keep skill names concise and canonical (e.g., "React", "Node.js", "TypeScript", "AWS").
4. Extract minYearsExperience as a number if explicitly stated (e.g., 2), or null if not stated.
5. Extract important ATS keywords (domain concepts, methodologies, compliance, architecture terms).
6. Output JSON shape:
{
  "roleTitle": string,
  "company": string,
  "requiredSkills": string[],
  "preferredSkills": string[],
  "minYearsExperience": number | null,
  "educationRequirements": string[],
  "atsKeywords": string[],
  "seniorityLevel": "intern" | "entry" | "mid" | "senior" | "lead" | "unknown",
  "keyResponsibilities": string[]
}
`.trim();

export function buildJobAnalyzerPrompt(params: {
  title: string;
  company: string;
  description: string;
}): string {
  return `Role: ${params.title}\nCompany: ${params.company}\n\nJob Description:\n---\n${params.description}\n---`;
}
