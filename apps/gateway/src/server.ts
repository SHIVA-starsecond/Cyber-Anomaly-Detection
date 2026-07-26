import { createApp } from './app.js';
import { env } from './config/env.js';

const { app, logger } = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`API Gateway listening on port ${env.PORT} in ${env.NODE_ENV} mode`);
});

const gracefulShutdown = (signal: string) => {
  logger.info(`Received ${signal}. Shutting down API Gateway...`);
  server.close(() => {
    logger.info('Gateway server closed. Exiting process.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
