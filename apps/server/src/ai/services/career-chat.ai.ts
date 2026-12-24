import type { StructuredJob, StructuredResume } from '@applywise/shared';
import { buildCareerChatSystemPrompt } from '../prompts/career-chat.prompt.js';
import { getAIProvider, type AIChatTurn } from '../providers/index.js';

export async function generateCareerChatReply(params: {
  resume: StructuredResume;
  job: StructuredJob;
  jdText: string;
  history: AIChatTurn[];
  userMessage: string;
}): Promise<string> {
  const provider = getAIProvider();
  return provider.chat({
    systemPrompt: buildCareerChatSystemPrompt({
      resume: params.resume,
      job: params.job,
      jdText: params.jdText,
    }),
    history: params.history,
    userMessage: params.userMessage,
    temperature: 0.4,
  });
}
