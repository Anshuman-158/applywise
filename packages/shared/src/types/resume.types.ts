import type { z } from 'zod';
import type {
  CreateResumeFromTextSchema,
  ResumeEducationItemSchema,
  ResumeExperienceItemSchema,
  ResumeRecordSchema,
  StructuredResumeSchema,
  UpdateResumeSchema,
} from '../schemas/resume.schema.js';

export type ResumeExperienceItem = z.infer<typeof ResumeExperienceItemSchema>;
export type ResumeEducationItem = z.infer<typeof ResumeEducationItemSchema>;
export type StructuredResume = z.infer<typeof StructuredResumeSchema>;
export type ResumeRecord = z.infer<typeof ResumeRecordSchema>;
export type CreateResumeFromTextInput = z.input<typeof CreateResumeFromTextSchema>;
export type UpdateResumeInput = z.input<typeof UpdateResumeSchema>;
