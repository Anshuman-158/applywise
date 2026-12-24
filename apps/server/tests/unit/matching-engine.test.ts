import { describe, expect, it } from 'vitest';
import { calculateDeterministicMatch, normalizeSkill } from '../../src/ai/services/matching-engine.js';
import { sampleStructuredJob, sampleStructuredResume } from '../fixtures/sample-data.js';

describe('Matching Engine (Deterministic Scoring)', () => {
  it('normalizes common skill aliases accurately', () => {
    expect(normalizeSkill('React.js')).toBe('react');
    expect(normalizeSkill('Postgres')).toBe('postgresql');
    expect(normalizeSkill('k8s')).toBe('kubernetes');
  });

  it('matches aliases and calculates transparent weighted breakdown', () => {
    const result = calculateDeterministicMatch({
      resume: sampleStructuredResume,
      job: sampleStructuredJob,
      rawResumeText: 'Experience with REST APIs and Computer Science degree.',
    });

    // Required: TypeScript, React, Node.js, PostgreSQL matched (4/5); GraphQL missing
    expect(result.matchedRequiredSkills).toEqual([
      'TypeScript',
      'React',
      'Node.js',
      'PostgreSQL',
    ]);
    expect(result.missingRequiredSkills).toEqual(['GraphQL']);

    // Preferred: Docker matched (1/2); Kubernetes missing
    expect(result.matchedPreferredSkills).toEqual(['Docker']);
    expect(result.missingPreferredSkills).toEqual(['Kubernetes']);

    // Breakdown bounds
    expect(result.breakdown.requiredSkills.score).toBe(36); // 4/5 * 45
    expect(result.breakdown.preferredSkills.score).toBe(7.5); // 1/2 * 15
    expect(result.breakdown.experience.score).toBe(25); // 3 >= 3 yrs & mid === mid
    expect(result.totalScore).toBeGreaterThanOrEqual(70);
    expect(result.totalScore).toBeLessThanOrEqual(100);
  });

  it('matches technical skill names as whole tokens', () => {
    const result = calculateDeterministicMatch({
      resume: sampleStructuredResume,
      job: {
        ...sampleStructuredJob,
        requiredSkills: ['Java', 'C', 'C++', 'C#', 'Node.js', 'CI/CD'],
        preferredSkills: [],
        atsKeywords: [],
        educationRequirements: [],
      },
      rawResumeText: 'JavaScript, C++, C#, Node.js and CI/CD experience.',
    });

    expect(result.matchedRequiredSkills).toEqual(['C++', 'C#', 'Node.js', 'CI/CD']);
    expect(result.missingRequiredSkills).toEqual(['Java', 'C']);
  });

  it('produces identical scores on repeated runs for the same inputs', () => {
    const first = calculateDeterministicMatch({
      resume: sampleStructuredResume,
      job: sampleStructuredJob,
    });
    const second = calculateDeterministicMatch({
      resume: sampleStructuredResume,
      job: sampleStructuredJob,
    });
    expect(first).toEqual(second);
  });
});
