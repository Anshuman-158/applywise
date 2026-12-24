import type { z } from 'zod';
import type {
  ChatMessageSchema,
  ChatResponseSchema,
  ChatRoleSchema,
  SendChatRequestSchema,
} from '../schemas/chat.schema.js';

export type ChatRole = z.infer<typeof ChatRoleSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type SendChatRequest = z.infer<typeof SendChatRequestSchema>;
export type ChatResponse = z.infer<typeof ChatResponseSchema>;
