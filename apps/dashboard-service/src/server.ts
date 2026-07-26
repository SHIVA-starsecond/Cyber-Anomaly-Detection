import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { Logger, JwtService, createErrorHandlerMiddleware } from '@cyber/common';
import { env } from './config/env.js';
import { DashboardController } from './presentation/controllers/dashboard.controller.js';
import { createDashboardRouter } from './presentation/routes/dashboard.routes.js';

const logger = new Logger('dashboard-service');
const jwtService = new JwtService();
const prisma = new PrismaClient({
  datasourceUrl: env.DATABASE_URL,
});

async function start() {
  try {
    const app = express();
    app.use(helmet());
    app.use(cors());
    app.use(express.json());

    app.get('/health', (_req, res) => {
      res.status(200).json({ status: 'healthy', service: 'dashboard-service' });
    });

    const dashboardController = new DashboardController(prisma);
    app.use('/api/v1/dashboard', createDashboardRouter(dashboardController, jwtService, env.JWT_SECRET));

    app.use(createErrorHandlerMiddleware(logger));

    const server = app.listen(env.PORT, () => {
      logger.info(`Dashboard Service running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Gracefully shutting down Dashboard Service...`);
      await prisma.$disconnect();
      server.close(() => {
        logger.info('HTTP server closed. Exiting process.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (err) {
    logger.error('Failed to start Dashboard Service', { error: err });
    process.exit(1);
  }
}

start();
