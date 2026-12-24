import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { ExternalServiceError } from '../../core/errors/app-error.js';
import { logger } from '../../core/logger/logger.js';
import type {
  AIProvider,
  ChatGenerationRequest,
  StructuredGenerationRequest,
  TextGenerationRequest,
} from './ai-provider.interface.js';

function stripJsonCodeFence(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

export class GeminiProvider implements AIProvider {
  public readonly name = 'gemini';
  private readonly client: GoogleGenAI;
  private readonly model: string;

  constructor(apiKey = env.GEMINI_API_KEY, model = env.GEMINI_MODEL) {
    this.client = new GoogleGenAI({ apiKey });
    this.model = model;
  }

  async generateStructured<T>(request: StructuredGenerationRequest<T>): Promise<T> {
    try {
      const response = await this.client.models.generateContent({
        model: this.model,
        contents: request.userPrompt,
        config: {
          systemInstruction: request.systemPrompt,
          responseMimeType: 'application/json',
          temperature: request.temperature ?? 0.1,
        },
      });

      const rawText = response.text;
      if (!rawText) {
        throw new ExternalServiceError('Gemini returned an empty structured response');
      }

      const cleaned = stripJsonCodeFence(rawText);
      const parsedJson: unknown = JSON.parse(cleaned);
      const validated = request.schema.safeParse(parsedJson);

      if (!validated.success) {
        logger.warn(
          { issues: validated.error.issues },
          'Gemini JSON failed schema validation',
        );
        throw new ExternalServiceError(
          'AI response did not match expected output schema',
          'AI_SCHEMA_MISMATCH',
        );
      }

      return validated.data;
    } catch (err) {
      if (err instanceof ExternalServiceError) {
        throw err;
      }
      logger.error({ err }, 'Gemini generateStructured failed');
      throw new ExternalServiceError('Failed to process structured AI request');
    }
  }

  async generateText(request: TextGenerationRequest): Promise<string> {
    try {
      const response = await this.client.models.generateContent({
        model: this.model,
        contents: request.userPrompt,
        config: {
          systemInstruction: request.systemPrompt,
          temperature: request.temperature ?? 0.4,
        },
      });

      const text = response.text?.trim();
      if (!text) {
        throw new ExternalServiceError('Gemini returned an empty text response');
      }
      return text;
    } catch (err) {
      if (err instanceof ExternalServiceError) {
        throw err;
      }
      logger.error({ err }, 'Gemini generateText failed');
      throw new ExternalServiceError('Failed to generate AI text response');
    }
  }

  async chat(request: ChatGenerationRequest): Promise<string> {
    try {
      const contents = [
        ...request.history.map((turn) => ({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: turn.content }],
        })),
        {
          role: 'user',
          parts: [{ text: request.userMessage }],
        },
      ];

      const response = await this.client.models.generateContent({
        model: this.model,
        contents,
        config: {
          systemInstruction: request.systemPrompt,
          temperature: request.temperature ?? 0.4,
        },
      });

      const text = response.text?.trim();
      if (!text) {
        throw new ExternalServiceError('Gemini returned an empty chat response');
      }
      return text;
    } catch (err) {
      if (err instanceof ExternalServiceError) {
        throw err;
      }
      logger.error({ err }, 'Gemini chat failed');
      throw new ExternalServiceError('Failed to generate AI chat response');
    }
  }
}
