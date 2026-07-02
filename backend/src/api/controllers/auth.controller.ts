
import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../services/auth.service';
import jwt from 'jsonwebtoken';
import { AppError } from '../../middleware/error.middleware';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey123';

export class AuthController {
  static async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.signup(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.login(req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async me(req: Request, res: Response, next: NextFunction) {
    try {
      res.status(200).json({ user: req.user });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req.user as { userId: string }).userId;
      const result = await AuthService.updateProfile(userId, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async socialCallback(req: Request, res: Response, next: NextFunction) {
    console.log('Social Callback Hit');
    try {
        const user = (req.user as any);
       if (!user) {
         console.error('No user in req.user');
         return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=Authentication failed`);
       }

       console.log('User authenticated:', user.id);
       
       // Generate JWT - Use same format as AuthService
       const token = jwt.sign(
         { userId: user.id, role: user.role },
         JWT_SECRET,
         { expiresIn: '30d' }
       );
       
       // Check if user has a password (Access Key)
       // If no password, redirect to setup-key page
       if (!user.password) {
           console.log('New social user detected, redirecting to setup-key');
           return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/setup-key?token=${token}`);
       }

       console.log('Redirecting to login with token');
       res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?token=${token}`);
    } catch (error) {
       console.error('Social Callback Error:', error);
       next(error);
    }
  }

  static async setAccessKey(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req.user as { userId: string }).userId;
      const { password } = req.body;
      
      if (!password) {
        throw new AppError(400, 'Access key is required');
      }

      const result = await AuthService.setAccessKey(userId, password);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

