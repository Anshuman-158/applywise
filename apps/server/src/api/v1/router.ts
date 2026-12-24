import { API_VERSION } from '@applywise/shared';
import { Router } from 'express';
import { env } from '../../config/env.js';
import { analysisRouter } from '../../modules/analysis/analysis.routes.js';
import { applicationsRouter } from '../../modules/applications/applications.routes.js';
import { chatRouter } from '../../modules/chat/chat.routes.js';
import { jobsRouter } from '../../modules/jobs/jobs.routes.js';
import { resumeRouter } from '../../modules/resume/resume.routes.js';

export const v1Router = Router();

v1Router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      version: API_VERSION,
      aiProvider: env.AI_PROVIDER,
      timestamp: new Date().toISOString(),
    },
  });
});

v1Router.use('/resumes', resumeRouter);
v1Router.use('/jobs', jobsRouter);
v1Router.use('/analysis', analysisRouter);
v1Router.use('/applications', applicationsRouter);
v1Router.use('/chat', chatRouter);
