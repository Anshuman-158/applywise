export const MATCH_WEIGHTS = {
  requiredSkills: 45,
  preferredSkills: 15,
  experience: 25,
  qualificationsAndKeywords: 15,
} as const;

export const TOTAL_MATCH_WEIGHT =
  MATCH_WEIGHTS.requiredSkills +
  MATCH_WEIGHTS.preferredSkills +
  MATCH_WEIGHTS.experience +
  MATCH_WEIGHTS.qualificationsAndKeywords;
