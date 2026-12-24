import {
  MATCH_WEIGHTS,
  type ScoreBreakdown,
  type StructuredJob,
  type StructuredResume,
} from '@applywise/shared';

const SKILL_ALIASES: Record<string, string> = {
  js: 'javascript',
  'javascript es6': 'javascript',
  ts: 'typescript',
  'react.js': 'react',
  reactjs: 'react',
  'next.js': 'nextjs',
  'node.js': 'nodejs',
  node: 'nodejs',
  'express.js': 'express',
  expressjs: 'express',
  postgres: 'postgresql',
  mongo: 'mongodb',
  k8s: 'kubernetes',
  'amazon web services': 'aws',
  'google cloud platform': 'gcp',
  'google cloud': 'gcp',
  'tailwind css': 'tailwindcss',
  tailwind: 'tailwindcss',
  py: 'python',
  'c#': 'csharp',
  'c++': 'cpp',
  'rest api': 'rest',
  'restful apis': 'rest',
  'ci/cd': 'cicd',
};

export function normalizeSkill(skill: string): string {
  const cleaned = skill
    .toLowerCase()
    .trim()
    .replace(/[()]/g, '')
    .replace(/\s+/g, ' ');
  return SKILL_ALIASES[cleaned] ?? cleaned;
}

function buildCandidateCorpus(resume: StructuredResume, rawResumeText?: string): {
  skillSet: Set<string>;
  searchableText: string;
} {
  const allResumeSkills = [
    ...resume.skills,
    ...resume.toolsAndFrameworks,
    ...resume.certifications,
  ].map(normalizeSkill);

  const skillSet = new Set(allResumeSkills);

  const textParts = [
    resume.summary,
    ...resume.skills,
    ...resume.toolsAndFrameworks,
    ...resume.certifications,
    ...resume.education.map((e) => `${e.degree} ${e.institution}`),
    ...resume.experience.flatMap((exp) => [exp.title, exp.company, ...exp.highlights]),
    rawResumeText ?? '',
  ];

  const searchableText = textParts.join(' ').toLowerCase();
  return { skillSet, searchableText };
}

function hasSkillMatch(
  targetSkill: string,
  corpus: { skillSet: Set<string>; searchableText: string },
): boolean {
  const normalized = normalizeSkill(targetSkill);
  if (corpus.skillSet.has(normalized)) {
    return true;
  }

  for (const candidateSkill of corpus.skillSet) {
    if (
      candidateSkill.length >= 3 &&
      normalized.length >= 3 &&
      (candidateSkill.includes(normalized) || normalized.includes(candidateSkill))
    ) {
      return true;
    }
  }

  // Fallback check against full resume text using safe word boundaries for alphanumeric terms
  const rawLower = targetSkill.toLowerCase().trim();
  const escaped = rawLower.replace(/[.*+?^${}()|[\]\\]/g, '\\  const escaped = rawLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');');
  const pattern = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
  return pattern.test(corpus.searchableText);
}

function partitionSkills(
  targets: string[],
  corpus: { skillSet: Set<string>; searchableText: string },
): { matched: string[]; missing: string[] } {
  const matched: string[] = [];
  const missing: string[] = [];
  const seen = new Set<string>();

  for (const item of targets) {
    const key = normalizeSkill(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    if (hasSkillMatch(item, corpus)) {
      matched.push(item);
    } else {
      missing.push(item);
    }
  }

  return { matched, missing };
}

function scoreSeniorityAlignment(
  resumeLevel: StructuredResume['seniorityLevel'],
  jobLevel: StructuredJob['seniorityLevel'],
): number {
  const rank: Record<StructuredResume['seniorityLevel'], number> = {
    unknown: 1,
    intern: 0,
    entry: 1,
    mid: 2,
    senior: 3,
    lead: 4,
  };
  if (resumeLevel === 'unknown' || jobLevel === 'unknown') {
    return 0.75;
  }
  const diff = rank[resumeLevel] - rank[jobLevel];
  if (diff >= 0) return 1;
  if (diff === -1) return 0.7;
  return 0.4;
}

export interface DeterministicMatchOutput {
  totalScore: number;
  breakdown: ScoreBreakdown;
  matchedRequiredSkills: string[];
  missingRequiredSkills: string[];
  matchedPreferredSkills: string[];
  missingPreferredSkills: string[];
  matchedAtsKeywords: string[];
  missingAtsKeywords: string[];
}

export function calculateDeterministicMatch(params: {
  resume: StructuredResume;
  job: StructuredJob;
  rawResumeText?: string;
}): DeterministicMatchOutput {
  const { resume, job, rawResumeText } = params;
  const corpus = buildCandidateCorpus(resume, rawResumeText);

  // 1. Required Skills (45 points)
  const req = partitionSkills(job.requiredSkills, corpus);
  const reqRatio =
    req.matched.length + req.missing.length === 0
      ? 1
      : req.matched.length / (req.matched.length + req.missing.length);
  const reqScore = Math.round(reqRatio * MATCH_WEIGHTS.requiredSkills * 10) / 10;

  // 2. Preferred Skills (15 points)
  const pref = partitionSkills(job.preferredSkills, corpus);
  const prefRatio =
    pref.matched.length + pref.missing.length === 0
      ? 1
      : pref.matched.length / (pref.matched.length + pref.missing.length);
  const prefScore = Math.round(prefRatio * MATCH_WEIGHTS.preferredSkills * 10) / 10;

  // 3. Experience (25 points: years alignment + seniority alignment)
  let yearsRatio = 1;
  if (job.minYearsExperience !== null && job.minYearsExperience > 0) {
    yearsRatio = Math.min(1, resume.totalYearsExperience / job.minYearsExperience);
  }
  const seniorityRatio = scoreSeniorityAlignment(resume.seniorityLevel, job.seniorityLevel);
  const expRatio = yearsRatio * 0.7 + seniorityRatio * 0.3;
  const expScore = Math.round(expRatio * MATCH_WEIGHTS.experience * 10) / 10;

  // 4. Qualifications & ATS Keywords (15 points)
  const keywords = partitionSkills(job.atsKeywords, corpus);
  const keywordRatio =
    keywords.matched.length + keywords.missing.length === 0
      ? 1
      : keywords.matched.length / (keywords.matched.length + keywords.missing.length);

  const edu = partitionSkills(job.educationRequirements, corpus);
  const eduRatio =
    edu.matched.length + edu.missing.length === 0
      ? 1
      : edu.matched.length / (edu.matched.length + edu.missing.length);

  const qualRatio = keywordRatio * 0.7 + eduRatio * 0.3;
  const qualScore =
    Math.round(qualRatio * MATCH_WEIGHTS.qualificationsAndKeywords * 10) / 10;

  const totalScore = Math.min(
    100,
    Math.max(0, Math.round(reqScore + prefScore + expScore + qualScore)),
  );

  const breakdown: ScoreBreakdown = {
    requiredSkills: {
      score: reqScore,
      maxScore: MATCH_WEIGHTS.requiredSkills,
      percentage: Math.round(reqRatio * 100),
      reason:
        req.matched.length + req.missing.length === 0
          ? 'No explicit required skills listed in job description.'
          : `Matched ${req.matched.length} of ${req.matched.length + req.missing.length} required skills.`,
    },
    preferredSkills: {
      score: prefScore,
      maxScore: MATCH_WEIGHTS.preferredSkills,
      percentage: Math.round(prefRatio * 100),
      reason:
        pref.matched.length + pref.missing.length === 0
          ? 'No separate preferred skills listed.'
          : `Matched ${pref.matched.length} of ${pref.matched.length + pref.missing.length} preferred skills.`,
    },
    experience: {
      score: expScore,
      maxScore: MATCH_WEIGHTS.experience,
      percentage: Math.round(expRatio * 100),
      reason:
        job.minYearsExperience === null
          ? `Candidate has ${resume.totalYearsExperience} yrs experience (${resume.seniorityLevel} level vs ${job.seniorityLevel} role).`
          : `Candidate has ${resume.totalYearsExperience} yrs vs ${job.minYearsExperience}+ yrs requested.`,
    },
    qualificationsAndKeywords: {
      score: qualScore,
      maxScore: MATCH_WEIGHTS.qualificationsAndKeywords,
      percentage: Math.round(qualRatio * 100),
      reason: `Matched ${keywords.matched.length} of ${keywords.matched.length + keywords.missing.length} ATS keywords.`,
    },
  };

  return {
    totalScore,
    breakdown,
    matchedRequiredSkills: req.matched,
    missingRequiredSkills: req.missing,
    matchedPreferredSkills: pref.matched,
    missingPreferredSkills: pref.missing,
    matchedAtsKeywords: keywords.matched,
    missingAtsKeywords: keywords.missing,
  };
}
