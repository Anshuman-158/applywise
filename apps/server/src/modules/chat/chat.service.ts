import type { ChatMessage, ChatResponse, SendChatRequest } from '@applywise/shared';
import { generateCareerChatReply } from '../../ai/services/career-chat.ai.js';
import { jobsService, type JobsService } from '../jobs/jobs.service.js';
import { resumeService, type ResumeService } from '../resume/resume.service.js';
import { chatRepository, type ChatRepository } from './chat.repository.js';

export class ChatService {
  constructor(
    private readonly repo: ChatRepository = chatRepository,
    private readonly resumes: ResumeService = resumeService,
    private readonly jobs: JobsService = jobsService,
  ) {}

  async getHistory(
    accessToken: string,
    userId: string,
    jobId: string,
  ): Promise<ChatMessage[]> {
    await this.jobs.getJobById(accessToken, userId, jobId);
    return this.repo.listByJob(accessToken, userId, jobId);
  }

  async sendMessage(
    accessToken: string,
    userId: string,
    input: SendChatRequest,
  ): Promise<ChatResponse> {
    const [resume, jobRecord, priorMessages] = await Promise.all([
      this.resumes.getResumeById(accessToken, userId, input.resumeId),
      this.jobs.getJobById(accessToken, userId, input.jobId),
      this.repo.listByJob(accessToken, userId, input.jobId, 20),
    ]);

    const reply = await generateCareerChatReply({
      resume: resume.structuredData,
      job: jobRecord.structuredJob,
      jdText: jobRecord.jdText,
      history: priorMessages.map((m) => ({ role: m.role, content: m.content })),
      userMessage: input.message,
    });

    const userMessage = await this.repo.createMessage(accessToken, {
      userId,
      jobId: jobRecord.id,
      resumeId: resume.id,
      role: 'user',
      content: input.message,
    });

    const assistantMessage = await this.repo.createMessage(accessToken, {
      userId,
      jobId: jobRecord.id,
      resumeId: resume.id,
      role: 'assistant',
      content: reply,
    });

    return { userMessage, assistantMessage };
  }

  async clearHistory(accessToken: string, userId: string, jobId: string): Promise<void> {
    await this.jobs.getJobById(accessToken, userId, jobId);
    await this.repo.clearByJob(accessToken, userId, jobId);
  }
}

export const chatService = new ChatService();
