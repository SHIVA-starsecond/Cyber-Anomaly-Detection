import { Kafka } from 'kafkajs';
import { Logger, JwtService } from '@cyber/common';
import { env } from './config/env.js';
import { TelemetryProducer } from './infrastructure/kafka/telemetry-producer.js';
import { IngestTelemetryUseCase } from './application/use-cases/ingest-telemetry.use-case.js';
import { LogController } from './presentation/controllers/log.controller.js';

export function createContainer() {
  const logger = new Logger('log-service');
  const jwtService = new JwtService();

  const kafka = new Kafka({
    clientId: env.KAFKA_CLIENT_ID,
    brokers: env.KAFKA_BROKERS,
  });

  const producer = new TelemetryProducer(kafka, logger, env.KAFKA_TELEMETRY_TOPIC);
  const ingestUseCase = new IngestTelemetryUseCase(producer);
  const logController = new LogController(ingestUseCase);

  return {
    logger,
    jwtService,
    producer,
    logController,
  };
}
