import dotenv from 'dotenv';
dotenv.config();

// Polyfills for pdf-parse (it expects browser-like globals in some environments)
if (typeof (global as any).DOMMatrix === 'undefined') {
  (global as any).DOMMatrix = class {};
}
if (typeof (global as any).ImageData === 'undefined') {
  (global as any).ImageData = class {};
}
if (typeof (global as any).Path2D === 'undefined') {
  (global as any).Path2D = class {};
}

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import passport from './config/passport';
import authRoutes from './api/routes/auth.routes';
import questionRoutes from './api/routes/question.routes';
import sessionRoutes from './api/routes/session.routes';
import analyticsRoutes from './api/routes/analytics.routes';
import userRoutes from './api/routes/user.routes';
import resumeRoutes from './api/resume.routes';
import aiInterviewRoutes from './api/routes/ai-interview.routes';
import { errorHandler } from './middleware/error.middleware';
import { apiLimiter } from './middleware/rate-limiter.middleware';
import { logger } from './utils/logger';
import { SocketService } from './services/socket.service';

const app = express();
app.set('trust proxy', 1); // Trust first proxy (Vercel/Render)
const httpServer = createServer(app);
const PORT = process.env.PORT || 5001;

// CORS - must be first
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));

// Rate limiting
app.use('/api/', apiLimiter);


app.use(express.json());
app.use(passport.initialize());

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/interview', aiInterviewRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Smart Interview Simulator API is Live', status: 'ok', version: '1.0.0' });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// Initialize Socket.IO
SocketService.init(httpServer);

// Start server
httpServer.listen(PORT, () => {
  console.log(`[SIS-Backend] Server running on port ${PORT}`);
});

export default app;
