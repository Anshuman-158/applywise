import { env } from '../../config/env.js';
import type { AIProvider } from './ai-provider.interface.js';
import { GeminiProvider } from './gemini.provider.js';

let activeProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (activeProvider) {
    return activeProvider;
  }

  switch (env.AI_PROVIDER) {
    case 'gemini':
    default:
      activeProvider = new GeminiProvider();
      return activeProvider;
  }
}

export function setAIProvider(provider: AIProvider | null): void {
  activeProvider = provider;
}

export type { AIProvider, AIChatTurn } from './ai-provider.interface.js';
