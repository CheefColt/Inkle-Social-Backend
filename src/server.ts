import http from 'http';
import { createApp } from './app';
import { WebSocketServer } from './socket';
import { config } from './config';
import { logger } from './config/logger';
import prisma from './config/database';
import { redisClient } from './config/redis';

async function startServer() {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('Database connected successfully');

    // Create Express app
    const app = createApp();

    // Create HTTP server
    const server = http.createServer(app);

    // Initialize WebSocket server
    const wsServer = new WebSocketServer(server);
    logger.info('WebSocket server initialized');

    // Make WebSocket server globally accessible (for emitting events from services)
    (global as any).wsServer = wsServer;

    // Graceful shutdown
    const gracefulShutdown = async () => {
      logger.info('Shutting down gracefully...');

      server.close(async () => {
        logger.info('HTTP server closed');

        // Disconnect database
        await prisma.$disconnect();
        logger.info('Database disconnected');

        // Disconnect Redis
        await redisClient.disconnect();
        logger.info('Redis disconnected');

        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

    // Handle uncaught errors
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught exception:', error);
      gracefulShutdown();
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled rejection at:', promise, 'reason:', reason);
      gracefulShutdown();
    });

    // Start server
    server.listen(config.port, () => {
      logger.info(`
        ╔═══════════════════════════════════════╗
        ║   Inkle Social API Server Running    ║
        ╠═══════════════════════════════════════╣
        ║  Environment: ${config.env.padEnd(24)}║
        ║  Port:        ${config.port.toString().padEnd(24)}║
        ║  API Prefix:  ${config.apiPrefix.padEnd(24)}║
        ║  WebSocket:   Enabled                 ║
        ╚═══════════════════════════════════════╝
      `);

      logger.info(`Server URL: http://localhost:${config.port}`);
      logger.info(`API Base URL: http://localhost:${config.port}${config.apiPrefix}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();
