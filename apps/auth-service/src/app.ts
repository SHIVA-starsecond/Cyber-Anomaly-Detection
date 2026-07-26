import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { createErrorHandlerMiddleware } from '@cyber/common';
import { createAuthRouter } from './presentation/routes/auth.routes.js';
import { createContainer } from './container.js';

export function createApp() {
  const container = createContainer();
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'healthy', service: 'auth-service' });
  });

  app.use('/api/v1/auth', createAuthRouter(container.authController));

  // Global Error Handler
  app.use(createErrorHandlerMiddleware(container.logger));

  return { app, logger: container.logger };
}
