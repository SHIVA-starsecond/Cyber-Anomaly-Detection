import { Kafka } from 'kafkajs';
import Redis from 'ioredis';
import { Logger } from '@cyber/common';
import { env } from './config/env.js';
import { RedisFeatureStore } from './infrastructure/redis/redis-feature-store.js';
import { FeatureProducer } from './infrastructure/kafka/feature-producer.js';
import { TelemetryConsumer } from './infrastructure/kafka/telemetry-consumer.js';

const logger = new Logger('feature-service');

async function start() {
  try {
    const redis = new Redis({
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      lazyConnect: true,
    });
    await redis.connect();
    logger.info('Connected to Redis Feature Store');

    const featureStore = new RedisFeatureStore(redis);

    const kafka = new Kafka({
      clientId: env.KAFKA_CLIENT_ID,
      brokers: env.KAFKA_BROKERS,
    });

    const featureProducer = new FeatureProducer(kafka, logger, env.KAFKA_FEATURE_TOPIC);
    await featureProducer.connect();

    const telemetryConsumer = new TelemetryConsumer(
      kafka,
      logger,
      env.KAFKA_TELEMETRY_TOPIC,
      env.KAFKA_GROUP_ID,
      featureStore,
      featureProducer
    );

    await telemetryConsumer.listen();

    const gracefulShutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Shutting down Feature Service...`);
      await telemetryConsumer.disconnect();
      await featureProducer.disconnect();
      await redis.quit();
      process.exit(0);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (err) {
    logger.error('Failed to start Feature Service', { error: err });
    process.exit(1);
  }
}

start();
