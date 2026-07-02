import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';
import { AppError } from '../middleware/error.middleware';
import { Role } from '@prisma/client';

export class AuthService {
  static async signup(data: Record<string, string>) {
    const { password, name, role } = data;
    const email = data.email.trim().toLowerCase();

    try {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        throw new AppError(400, 'User already exists');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          role: (role as Role) || Role.STUDENT,
        },
      });

      return this.generateAuthResponse(user);
    } catch (error) {
      if ((error as { code?: string }).code === 'P1001' || (error as Error).message?.includes('Authentication failed')) {
        throw new AppError(500, 'Database connection failed. Please check your credentials in backend/.env');
      }
      throw error;
    }
  }

  static async login(data: Record<string, string>) {
    const password = data.password;
    const email = data.email.trim().toLowerCase();

    try {
      console.log(`[Auth] Login attempt: ${email}`);
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !user.password) {
        console.warn(`[Auth] Login failed: User not found or no password (OAuth?): ${email}`);
        throw new AppError(401, 'Invalid credentials');
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        console.warn(`[Auth] Login failed: Password mismatch for ${email}`);
        throw new AppError(401, 'Invalid credentials');
      }

      return this.generateAuthResponse(user);
    } catch (error) {
      if ((error as { code?: string }).code === 'P1001' || (error as Error).message?.includes('Authentication failed')) {
        throw new AppError(500, 'Database connection failed. Please check your credentials in backend/.env');
      }
      throw error;
    }
  }

  static async updateProfile(userId: string, data: { name?: string; email?: string; phone?: string; avatar?: string }) {
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(data.name && { name: data.name }),
          ...(data.email && { email: data.email }),
          ...(data.avatar && { avatar: data.avatar }),
        },
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatar: user.avatar
        },
        message: "Profile updated successfully"
      };
    } catch {
      throw new AppError(500, 'Failed to update profile');
    }
  }

  static async setAccessKey(userId: string, password: string) {
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword },
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        message: 'Access key established successfully',
      };
    } catch (error) {
      throw new AppError(500, 'Failed to set access key');
    }
  }

  private static generateAuthResponse(user: { id: string; email: string; name: string | null; role: Role }) {


    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'supersecretjwtkey123',
      { expiresIn: '24h' }
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    };
  }
}
