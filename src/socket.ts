import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { logger } from './config/logger';
import { AuthUtil } from './utils/auth';
import { SocketEvents } from './types';

export class WebSocketServer {
  private io: Server;

  constructor(httpServer: HttpServer) {
    this.io = new Server(httpServer, {
      cors: {
        origin: process.env.SOCKET_IO_CORS_ORIGIN || '*',
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    this.setupMiddleware();
    this.setupEventHandlers();
  }

  private setupMiddleware() {
    // Authentication middleware
    this.io.use((socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

        if (!token) {
          return next(new Error('Authentication required'));
        }

        const payload = AuthUtil.verifyAccessToken(token);
        socket.data.user = payload;
        next();
      } catch (error) {
        logger.error('Socket authentication error:', error);
        next(new Error('Invalid token'));
      }
    });
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket: Socket) => {
      const userId = socket.data.user?.id;
      const username = socket.data.user?.username;

      logger.info(`User connected: ${username} (${userId})`);

      // Join user-specific room
      socket.join(`user:${userId}`);

      // Subscribe to activity feed
      socket.on('activity:subscribe', () => {
        socket.join('activity:global');
        logger.debug(`User ${username} subscribed to activity feed`);
      });

      // Unsubscribe from activity feed
      socket.on('activity:unsubscribe', () => {
        socket.leave('activity:global');
        logger.debug(`User ${username} unsubscribed from activity feed`);
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        logger.info(`User disconnected: ${username} (${userId})`);
      });
    });
  }

  // Emit activity to all connected users
  emitActivity(activity: any) {
    this.io.to('activity:global').emit('activity:new', activity);
  }

  // Emit grouped activity
  emitGroupedActivity(groupedActivity: any) {
    this.io.to('activity:global').emit('activity:grouped', groupedActivity);
  }

  // Emit post liked event to specific user
  emitPostLiked(authorId: string, data: { postId: string; userId: string; likeCount: number }) {
    this.io.to(`user:${authorId}`).emit('post:liked', data);
  }

  // Emit post deleted event
  emitPostDeleted(postId: string) {
    this.io.to('activity:global').emit('post:deleted', { postId });
  }

  // Emit user followed event
  emitUserFollowed(followingId: string, data: { followerId: string; followingId: string }) {
    this.io.to(`user:${followingId}`).emit('user:followed', data);
  }

  // Get IO instance for external use
  getIO(): Server {
    return this.io;
  }
}
