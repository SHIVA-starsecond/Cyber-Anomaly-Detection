import { Kafka } from 'kafkajs';
import { Logger } from '@cyber/common';
import { env } from './config/env.js';
import { AlertConsumer } from './infrastructure/kafka/alert-consumer.js';
import { createNotificationWorker } from './jobs/notification-worker.js';

const logger = new Logger('notification-service');

async function start() {
  try {
    const worker = createNotificationWorker(logger);
    logger.info('BullMQ Notification Worker started');

    const kafka = new Kafka({ clientId: env.KAFKA_CLIENT_ID, brokers: env.KAFKA_BROKERS });
    const alertConsumer = new AlertConsumer(kafka, logger, env.KAFKA_ALERT_TOPIC, env.KAFKA_GROUP_ID);
    
    await alertConsumer.listen();

    const gracefulShutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Shutting down Notification Service...`);
      await alertConsumer.disconnect();
      await worker.close();
      process.exit(0);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (err) {
    logger.error('Failed to start Notification Service', { error: err });
    process.exit(1);
  }
}

start();
