import type { NextFunction, Request, Response } from 'express';
import { chatService } from './chat.service.js';

export class ChatController {
  async history(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const messages = await chatService.getHistory(
        req.user!.accessToken,
        req.user!.id,
        String(req.params.jobId),
      );
      res.json({ success: true, data: messages });
    } catch (err) {
      next(err);
    }
  }

  async send(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await chatService.sendMessage(
        req.user!.accessToken,
        req.user!.id,
        req.body,
      );
      res.status(201).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  async clear(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await chatService.clearHistory(
        req.user!.accessToken,
        req.user!.id,
        String(req.params.jobId),
      );
      res.json({ success: true, data: { cleared: true } });
    } catch (err) {
      next(err);
    }
  }
}

export const chatController = new ChatController();
