import { z } from 'zod';

export const ResumeExperienceItemSchema = z.object({
  title: z.string().min(1),
  company: z.string().min(1),
  duration: z.string().default(''),
  highlights: z.array(z.string()).default([]),
});

export const ResumeEducationItemSchema = z.object({
  degree: z.string().min(1),
  institution: z.string().min(1),
  year: z.string().optional().default(''),
});

export const StructuredResumeSchema = z.object({
  summary: z.string().default(''),
  totalYearsExperience: z.number().min(0).max(60).default(0),
  skills: z.array(z.string()).default([]),
  toolsAndFrameworks: z.array(z.string()).default([]),
  experience: z.array(ResumeExperienceItemSchema).default([]),
  education: z.array(ResumeEducationItemSchema).default([]),
  certifications: z.array(z.string()).default([]),
  seniorityLevel: z
    .enum(['intern', 'entry', 'mid', 'senior', 'lead', 'unknown'])
    .default('unknown'),
});

export const ResumeRecordSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1),
  fileName: z.string().nullable(),
  mimeType: z.string().nullable(),
  fileSize: z.number().int().nullable(),
  storagePath: z.string().nullable(),
  rawText: z.string().min(1),
  structuredData: StructuredResumeSchema,
  isDefault: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CreateResumeFromTextSchema = z.object({
  title: z.string().trim().min(1, 'Resume title is required').max(120),
  rawText: z.string().trim().min(50, 'Resume text must be at least 50 characters').max(50000),
  isDefault: z.boolean().optional().default(false),
});

export const UpdateResumeSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  rawText: z.string().trim().min(50).max(50000).optional(),
  isDefault: z.boolean().optional(),
});
