import { z } from 'zod';
import { SUPPORTED_PLATFORMS } from '../constants/platforms.js';

export const ExtractedJobSchema = z.object({
  title: z.string().trim().min(1, 'Job title is required').max(200),
  company: z.string().trim().min(1, 'Company name is required').max(160),
  location: z.string().trim().max(160).optional().default('Not specified'),
  description: z.string().trim().min(30, 'Job description is too short').max(40000),
  url: z.string().url('Valid job URL is required').refine((value) => { const protocol = new URL(value).protocol; return protocol === 'https:' || protocol === 'http:'; }, 'Job URL must use HTTP or HTTPS'),
  platform: z.enum(SUPPORTED_PLATFORMS),
  extractedAt: z.string(),
});

export const StructuredJobSchema = z.object({
  roleTitle: z.string().min(1),
  company: z.string().min(1),
  requiredSkills: z.array(z.string()).default([]),
  preferredSkills: z.array(z.string()).default([]),
  minYearsExperience: z.number().min(0).max(40).nullable().default(null),
  educationRequirements: z.array(z.string()).default([]),
  atsKeywords: z.array(z.string()).default([]),
  seniorityLevel: z
    .enum(['intern', 'entry', 'mid', 'senior', 'lead', 'unknown'])
    .default('unknown'),
  keyResponsibilities: z.array(z.string()).default([]),
});

export const JobRecordSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  jobUrl: z.string().url(),
  platform: z.enum(SUPPORTED_PLATFORMS),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  jdText: z.string(),
  structuredJob: StructuredJobSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});
