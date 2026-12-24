export const API_VERSION = 'v1' as const;
export const API_PREFIX = `/api/${API_VERSION}` as const;

export const API_ROUTES = {
  HEALTH: `${API_PREFIX}/health`,
  RESUMES: `${API_PREFIX}/resumes`,
  JOBS: `${API_PREFIX}/jobs`,
  ANALYSIS: `${API_PREFIX}/analysis`,
  APPLICATIONS: `${API_PREFIX}/applications`,
  CHAT: `${API_PREFIX}/chat`,
} as const;
