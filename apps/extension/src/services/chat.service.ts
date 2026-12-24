import type { ChatMessage, ChatResponse, SendChatRequest } from '@applywise/shared';
import { apiRequest } from './api.client';

export const chatService = {
  getHistory(jobId: string): Promise<ChatMessage[]> {
    return apiRequest<ChatMessage[]>(`/chat/${jobId}`);
  },

  sendMessage(input: SendChatRequest): Promise<ChatResponse> {
    return apiRequest<ChatResponse>('/chat', {
      method: 'POST',
      body: input,
    });
  },

  clearHistory(jobId: string): Promise<{ cleared: boolean }> {
    return apiRequest<{ cleared: boolean }>(`/chat/${jobId}`, {
      method: 'DELETE',
    });
  },
};
