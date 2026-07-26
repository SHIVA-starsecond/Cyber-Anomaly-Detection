import { BaseKafkaProducer, BaseEvent, ILogger } from '@cyber/common';
import { Kafka } from 'kafkajs';

export interface AlertDetectedPayload {
  alertId: string;
  organizationId?: string;
  userId: string;
  deviceId?: string;
  riskScore: number;
  severity: string;
  attackCategory: string;
  explanation: unknown;
  timestamp: string;
}

export interface AlertDetectedEvent extends BaseEvent {
  topic: string;
  data: AlertDetectedPayload;
}

export class AlertProducer extends BaseKafkaProducer<AlertDetectedEvent> {
  topic: string;

  constructor(kafka: Kafka, logger: ILogger, topicName: string) {
    super(kafka, logger);
    this.topic = topicName;
  }
}
