import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { createErrorHandlerMiddleware } from '@cyber/common';
import { createLogRouter } from './presentation/routes/log.routes.js';
import { createContainer } from './container.js';

export function createApp() {
  const container = createContainer();
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'healthy', service: 'log-service' });
  });

  app.use('/api/v1/logs', createLogRouter(container.logController));

  app.use(createErrorHandlerMiddleware(container.logger));

  return { app, logger: container.logger, producer: container.producer };
}
