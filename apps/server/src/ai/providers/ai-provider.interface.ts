import type { ZodType, ZodTypeDef } from 'zod';

export interface AIChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface StructuredGenerationRequest<T> {
  systemPrompt: string;
  userPrompt: string;
  schema: ZodType<T, ZodTypeDef, unknown>;
  temperature?: number;
}

export interface TextGenerationRequest {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
}

export interface ChatGenerationRequest {
  systemPrompt: string;
  history: AIChatTurn[];
  userMessage: string;
  temperature?: number;
}

export interface AIProvider {
  readonly name: string;
  generateStructured<T>(request: StructuredGenerationRequest<T>): Promise<T>;
  generateText(request: TextGenerationRequest): Promise<string>;
  chat(request: ChatGenerationRequest): Promise<string>;
}
