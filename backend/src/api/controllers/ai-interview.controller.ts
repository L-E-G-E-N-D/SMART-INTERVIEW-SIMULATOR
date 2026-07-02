import { Request, Response, NextFunction } from 'express';
import { AiInterviewerService } from '../../services/ai-interviewer.service';
import prisma from '../../lib/prisma';
import { AppError } from '../../middleware/error.middleware';

export class AiInterviewController {
  static async start(req: Request, res: Response, next: NextFunction) {
    try {
      const { role, difficulty } = req.body;
      if (!role || !difficulty) {
        return res.status(400).json({ message: 'Role and difficulty are required.' });
      }

      if (!req.user || !req.user.userId) {
        return res.status(401).json({ message: 'User not authenticated' });
      }

      const result = await AiInterviewerService.startSession(
        req.user.userId,
        role,
        difficulty
      );

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async answer(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionId, answer } = req.body;
      if (!sessionId || answer === undefined) {
        return res.status(400).json({ message: 'Session ID and answer are required.' });
      }

      if (!req.user || !req.user.userId) {
        return res.status(401).json({ message: 'User not authenticated' });
      }

      const result = await AiInterviewerService.submitAnswer(
        sessionId,
        req.user.userId,
        answer
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async end(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.body;
      if (!sessionId) {
        return res.status(400).json({ message: 'Session ID is required.' });
      }

      if (!req.user || !req.user.userId) {
        return res.status(401).json({ message: 'User not authenticated' });
      }

      const result = await AiInterviewerService.endSession(
        sessionId,
        req.user.userId
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      if (!sessionId) {
        return res.status(400).json({ message: 'Session ID is required.' });
      }

      if (!req.user || !req.user.userId) {
        return res.status(401).json({ message: 'User not authenticated' });
      }

      const result = await AiInterviewerService.getSession(
        sessionId as string,
        req.user.userId
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async history(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user || !req.user.userId) {
        return res.status(401).json({ message: 'User not authenticated' });
      }

      const result = await AiInterviewerService.getHistory(req.user.userId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
