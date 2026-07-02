import prisma from '../lib/prisma';
import { AppError } from '../middleware/error.middleware';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  progress: number;
  total: number;
  unlocked: boolean;
}

export class GamificationService {
  static async getUserProgress(userId: string) {
    let progress = await prisma.userProgress.findUnique({
      where: { userId },
    });

    if (!progress) {
      progress = await prisma.userProgress.create({
        data: {
          userId,
          xp: 0,
          level: 1,
          streak: 0,
          badges: [],
          achievements: [],
        },
      });
    }

    return progress;
  }

  static async addXP(userId: string, amount: number) {
    const progress = await this.getUserProgress(userId);
    const newXP = progress.xp + amount;
    const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;

    const updatedProgress = await prisma.userProgress.update({
      where: { userId },
      data: {
        xp: newXP,
        level: newLevel,
      },
    });

    // Check for level up achievements or badges
    if (newLevel > progress.level) {
      // Logic for level up notification/badge could go here
    }

    return updatedProgress;
  }

  static async updateStreak(userId: string) {
    const progress = await this.getUserProgress(userId);
    const now = new Date();
    const lastActivity = new Date(progress.lastActivityAt);
    
    const diffInDays = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 3600 * 24));

    let newStreak = progress.streak;
    if (diffInDays === 1) {
      newStreak += 1;
    } else if (diffInDays > 1) {
      newStreak = 1;
    } else if (progress.streak === 0) {
      newStreak = 1;
    }

    return prisma.userProgress.update({
      where: { userId },
      data: {
        streak: newStreak,
        lastActivityAt: now,
      },
    });
  }

  static async awardBadge(userId: string, badge: Omit<Badge, 'earnedAt'>) {
    const progress = await this.getUserProgress(userId);
    const currentBadges = (progress.badges as any as Badge[]) || [];
    
    if (currentBadges.find(b => b.id === badge.id)) return progress;

    const newBadge: Badge = { ...badge, earnedAt: new Date() };
    
    return prisma.userProgress.update({
      where: { userId },
      data: {
        badges: [...currentBadges, newBadge] as any,
      },
    });
  }

  static async getLeaderboard(limit = 10) {
    return prisma.userProgress.findMany({
      take: limit,
      orderBy: { xp: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            avatar: true,
          }
        }
      }
    });
  }
}
