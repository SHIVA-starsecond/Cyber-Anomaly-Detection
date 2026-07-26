import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import proxy from 'express-http-proxy';
import rateLimit from 'express-rate-limit';
import { Logger, createErrorHandlerMiddleware } from '@cyber/common';
import { env } from './config/env.js';

export function createApp() {
  const logger = new Logger('gateway');
  const app = express();

  app.use(helmet());
  app.use(cors());

  // Global Rate Limiter
  const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      errors: [{ message: 'Too many requests from this IP, please try again later.' }],
    },
  });

  app.use(limiter);

  // Health Check
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'healthy', service: 'gateway' });
  });

  // Microservice Proxy Routing Matrix
  app.use('/api/v1/auth', proxy(env.AUTH_SERVICE_URL, {
    proxyReqPathResolver: (req) => `/api/v1/auth${req.url}`,
  }));

  app.use('/api/v1/logs', proxy(env.LOG_SERVICE_URL, {
    proxyReqPathResolver: (req) => `/api/v1/logs${req.url}`,
  }));

  app.use('/api/v1/alerts', proxy(env.ALERT_SERVICE_URL, {
    proxyReqPathResolver: (req) => `/api/v1/alerts${req.url}`,
  }));

  app.use('/api/v1/dashboard', proxy(env.DASHBOARD_SERVICE_URL, {
    proxyReqPathResolver: (req) => `/api/v1/dashboard${req.url}`,
  }));

  // Global Error Handler
  app.use(createErrorHandlerMiddleware(logger));

  return { app, logger };
}
