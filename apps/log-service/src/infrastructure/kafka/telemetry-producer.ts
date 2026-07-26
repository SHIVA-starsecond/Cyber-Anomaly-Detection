import { BaseKafkaProducer, BaseEvent, ILogger } from '@cyber/common';
import { Kafka } from 'kafkajs';

export interface TelemetryRawEvent extends BaseEvent {
  topic: string;
  data: {
    eventType: 'LOGIN' | 'COMMAND';
    organizationId?: string;
    userId: string;
    deviceId: string;
    timestamp: string;
    payload: Record<string, unknown>;
  };
}

export class TelemetryProducer extends BaseKafkaProducer<TelemetryRawEvent> {
  topic: string;

  constructor(kafka: Kafka, logger: ILogger, topicName: string) {
    super(kafka, logger);
    this.topic = topicName;
  }
}
