import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import jwt from 'jsonwebtoken';

export class SocketService {
  private static io: SocketIOServer;

  static init(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.io.use((socket, next) => {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey123') as any;
        (socket as any).userId = decoded.userId;
        next();
      } catch (err) {
        next(new Error('Authentication error'));
      }
    });

    this.io.on('connection', (socket: Socket) => {
      const userId = (socket as any).userId;
      console.log(`[SocketService] User connected: ${userId} (${socket.id})`);

      socket.on('join-session', (sessionId: string) => {
        socket.join(`session:${sessionId}`);
        console.log(`[SocketService] User ${userId} joined session: ${sessionId}`);
      });

      socket.on('typing', (data: { sessionId: string; typing: boolean }) => {
        socket.to(`session:${data.sessionId}`).emit('user-typing', {
          userId,
          typing: data.typing
        });
      });

      socket.on('disconnect', () => {
        console.log(`[SocketService] User disconnected: ${userId}`);
      });
    });

    return this.io;
  }

  static emitToSession(sessionId: string, event: string, data: any) {
    if (this.io) {
      this.io.to(`session:${sessionId}`).emit(event, data);
    }
  }

  static emitToUser(userId: string, event: string, data: any) {
    // In a real multi-node app, we'd use Redis adapter
    if (this.io) {
      this.io.to(`user:${userId}`).emit(event, data);
    }
  }
}
