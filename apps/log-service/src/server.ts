import { createApp } from './app.js';
import { env } from './config/env.js';

const { app, logger, producer } = createApp();

async function startServer() {
  try {
    await producer.connect();
    
    const server = app.listen(env.PORT, () => {
      logger.info(`Log Ingestion Service running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Gracefully shutting down Log Service...`);
      await producer.disconnect();
      server.close(() => {
        logger.info('HTTP server closed. Exiting process.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (err) {
    logger.error('Failed to start Log Ingestion Service', { error: err });
    process.exit(1);
  }
}

startServer();
