import type {
  ExtractedJob,
  OptimizationSuggestions,
  ResumeRecord,
  StructuredJob,
  StructuredResume,
} from '@applywise/shared';

export const sampleStructuredResume: StructuredResume = {
  summary: 'Full-stack TypeScript engineer experienced with React, Node.js, and PostgreSQL.',
  totalYearsExperience: 3,
  skills: ['TypeScript', 'React.js', 'Node.js', 'Postgres', 'Tailwind CSS'],
  toolsAndFrameworks: ['Express', 'Vite', 'Docker', 'Git'],
  experience: [
    {
      title: 'Software Engineer',
      company: 'FinTech Labs',
      duration: '2023 - Present',
      highlights: [
        'Built responsive React dashboards and Node.js REST APIs serving 50k monthly users.',
        'Reduced PostgreSQL query latency by 35% through indexing and query tuning.',
      ],
    },
  ],
  education: [
    {
      degree: 'B.S. Computer Science',
      institution: 'State University',
      year: '2023',
    },
  ],
  certifications: ['AWS Certified Cloud Practitioner'],
  seniorityLevel: 'mid',
};

export const sampleStructuredJob: StructuredJob = {
  roleTitle: 'Full-Stack Software Engineer',
  company: 'CloudScale',
  requiredSkills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'GraphQL'],
  preferredSkills: ['Docker', 'Kubernetes'],
  minYearsExperience: 3,
  educationRequirements: ['Computer Science'],
  atsKeywords: ['REST APIs', 'CI/CD', 'Microservices'],
  seniorityLevel: 'mid',
  keyResponsibilities: [
    'Design and maintain full-stack TypeScript web applications.',
    'Optimize PostgreSQL database performance.',
  ],
};

export const sampleExtractedJob: ExtractedJob = {
  title: 'Full-Stack Software Engineer',
  company: 'CloudScale',
  location: 'San Francisco, CA (Hybrid)',
  description:
    'CloudScale is hiring a Full-Stack Software Engineer with 3+ years of experience in TypeScript, React, Node.js, PostgreSQL, and GraphQL. Nice to have: Docker and Kubernetes.',
  url: 'https://www.linkedin.com/jobs/view/99887766',
  platform: 'linkedin',
  extractedAt: '2026-12-05T12:00:00.000Z',
};

export const sampleResumeRecord: ResumeRecord = {
  id: '11111111-1111-4111-8111-111111111111',
  userId: '22222222-2222-4222-8222-222222222222',
  title: 'Primary Full-Stack Resume',
  fileName: 'resume.pdf',
  mimeType: 'application/pdf',
  fileSize: 102400,
  storagePath: '22222222-2222-4222-8222-222222222222/11111111-1111-4111-8111-111111111111.pdf',
  rawText:
    'Software Engineer at FinTech Labs. Built React dashboards, Node.js REST APIs, and PostgreSQL databases with Docker.',
  structuredData: sampleStructuredResume,
  isDefault: true,
  createdAt: '2026-12-05T10:00:00.000Z',
  updatedAt: '2026-12-05T10:00:00.000Z',
};

export const sampleOptimizations: OptimizationSuggestions = {
  summarySuggestion:
    'Full-stack TypeScript engineer with 3 years building React, Node.js, and PostgreSQL applications.',
  bulletSuggestions: [
    {
      section: 'Experience - FinTech Labs',
      originalText: 'Built responsive React dashboards and Node.js REST APIs serving 50k monthly users.',
      suggestedText:
        'Architected responsive React and TypeScript dashboards backed by Node.js REST APIs for 50k monthly active users.',
      rationale: 'Explicitly highlights TypeScript and REST APIs aligned with the JD.',
      targetedKeywords: ['TypeScript', 'REST APIs'],
    },
  ],
  generalTips: ['Keep quantified impact metrics prominent at the top of each role.'],
};
