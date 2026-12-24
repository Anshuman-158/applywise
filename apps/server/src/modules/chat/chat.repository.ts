import type { ChatMessage, ChatRole } from '@applywise/shared';
import { ExternalServiceError } from '../../core/errors/app-error.js';
import { createUserSupabaseClient } from '../../infra/supabase/supabase.client.js';

interface ChatMessageRow {
  id: string;
  user_id: string;
  job_id: string;
  resume_id: string | null;
  role: ChatRole;
  content: string;
  created_at: string;
}

function mapRowToChatMessage(row: ChatMessageRow): ChatMessage {
  return {
    id: row.id,
    userId: row.user_id,
    jobId: row.job_id,
    resumeId: row.resume_id,
    role: row.role,
    content: row.content,
    createdAt: row.created_at,
  };
}

export class ChatRepository {
  async listByJob(
    accessToken: string,
    userId: string,
    jobId: string,
    limit = 40,
  ): Promise<ChatMessage[]> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('chat_messages')
      .select('*')
      .eq('user_id', userId)
      .eq('job_id', jobId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new ExternalServiceError(`Failed to fetch chat history: ${error.message}`);
    }
    return ((data ?? []) as ChatMessageRow[]).reverse().map(mapRowToChatMessage);
  }

  async createMessage(
    accessToken: string,
    params: {
      userId: string;
      jobId: string;
      resumeId: string | null;
      role: ChatRole;
      content: string;
    },
  ): Promise<ChatMessage> {
    const db = createUserSupabaseClient(accessToken);
    const { data, error } = await db
      .from('chat_messages')
      .insert({
        user_id: params.userId,
        job_id: params.jobId,
        resume_id: params.resumeId,
        role: params.role,
        content: params.content,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new ExternalServiceError(
        `Failed to save chat message: ${error?.message ?? 'Unknown error'}`,
      );
    }
    return mapRowToChatMessage(data as ChatMessageRow);
  }

  async clearByJob(accessToken: string, userId: string, jobId: string): Promise<void> {
    const db = createUserSupabaseClient(accessToken);
    const { error } = await db
      .from('chat_messages')
      .delete()
      .eq('user_id', userId)
      .eq('job_id', jobId);

    if (error) {
      throw new ExternalServiceError(`Failed to clear chat history: ${error.message}`);
    }
  }
}

export const chatRepository = new ChatRepository();
