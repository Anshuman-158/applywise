import { z } from 'zod';

export const ChatRoleSchema = z.enum(['user', 'assistant']);

export const ChatMessageSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  jobId: z.string().uuid(),
  resumeId: z.string().uuid().nullable(),
  role: ChatRoleSchema,
  content: z.string().min(1),
  createdAt: z.string(),
});

export const SendChatRequestSchema = z.object({
  jobId: z.string().uuid(),
  resumeId: z.string().uuid(),
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000),
});

export const ChatResponseSchema = z.object({
  userMessage: ChatMessageSchema,
  assistantMessage: ChatMessageSchema,
});
