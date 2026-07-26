import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { Kafka } from 'kafkajs';
import { PrismaClient } from '@prisma/client';
import { Logger, JwtService, createErrorHandlerMiddleware } from '@cyber/common';
import { env } from './config/env.js';
import { PythonMlClient } from './infrastructure/ml/python-ml-client.js';
import { AlertProducer } from './infrastructure/kafka/alert-producer.js';
import { FeatureVectorConsumer } from './infrastructure/kafka/feature-consumer.js';
import { AlertController } from './presentation/controllers/alert.controller.js';
import { createAlertRouter } from './presentation/routes/alert.routes.js';

const logger = new Logger('alert-service');
const jwtService = new JwtService();
const prisma = new PrismaClient({
  datasourceUrl: env.DATABASE_URL,
});

async function start() {
  try {
    const mlClient = new PythonMlClient(env.PYTHON_ML_SERVICE_URL, logger);
    const kafka = new Kafka({ clientId: env.KAFKA_CLIENT_ID, brokers: env.KAFKA_BROKERS });

    const alertProducer = new AlertProducer(kafka, logger, env.KAFKA_ALERT_TOPIC);
    await alertProducer.connect();

    const featureConsumer = new FeatureVectorConsumer(
      kafka,
      logger,
      env.KAFKA_FEATURE_TOPIC,
      env.KAFKA_GROUP_ID,
      mlClient,
      prisma,
      alertProducer
    );
    await featureConsumer.listen();

    const app = express();
    app.use(helmet());
    app.use(cors());
    app.use(express.json());

    app.get('/health', (_req, res) => {
      res.status(200).json({ status: 'healthy', service: 'alert-service' });
    });

    const alertController = new AlertController(prisma);
    app.use('/api/v1/alerts', createAlertRouter(alertController, jwtService, env.JWT_SECRET));

    app.use(createErrorHandlerMiddleware(logger));

    const server = app.listen(env.PORT, () => {
      logger.info(`Alert Service running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Shutting down Alert Service...`);
      await featureConsumer.disconnect();
      await alertProducer.disconnect();
      await prisma.$disconnect();
      server.close(() => {
        logger.info('HTTP server closed. Exiting process.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (err) {
    logger.error('Failed to start Alert Service', { error: err });
    process.exit(1);
  }
}

start();
