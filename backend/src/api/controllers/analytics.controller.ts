import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from '../../services/analytics.service';
import { GamificationService } from '../../services/gamification.service';

export class AnalyticsController {
  static async getLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const leaderboard = await GamificationService.getLeaderboard();
      res.status(200).json(leaderboard);
    } catch (error) {
      next(error);
    }
  }

  static async getUserProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const progress = await GamificationService.getUserProgress(req.user!.userId);
      res.status(200).json(progress);
    } catch (error) {
      next(error);
    }
  }
  static async getStudentAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const analytics = await AnalyticsService.getStudentAnalytics(req.user!.userId);
      res.status(200).json(analytics);
    } catch (error) {
      next(error);
    }
  }

  static async getAdminAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const analytics = await AnalyticsService.getAdminAnalytics();
      res.status(200).json(analytics);
    } catch (error) {
      next(error);
    }
  }

  static async getAllStudents(req: Request, res: Response, next: NextFunction) {
    try {
      const students = await AnalyticsService.getAllStudents();
      res.status(200).json(students);
    } catch (error) {
      next(error);
    }
  }

  static async getAllSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const sessions = await AnalyticsService.getAllSessions();
      res.status(200).json(sessions);
    } catch (error) {
      next(error);
    }
  }
}
