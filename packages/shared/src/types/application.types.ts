import type { z } from 'zod';
import type {
  ApplicationRecordSchema,
  CreateApplicationSchema,
  UpdateApplicationSchema,
} from '../schemas/application.schema.js';

export type CreateApplicationInput = z.input<typeof CreateApplicationSchema>;
export type UpdateApplicationInput = z.input<typeof UpdateApplicationSchema>;
export type ApplicationRecord = z.infer<typeof ApplicationRecordSchema>;
