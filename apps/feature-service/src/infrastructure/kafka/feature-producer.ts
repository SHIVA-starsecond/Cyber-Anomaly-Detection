import { BaseKafkaProducer, BaseEvent, ILogger } from '@cyber/common';
import { Kafka } from 'kafkajs';
import { FeatureVector } from '../../domain/feature-extractor.js';

export interface FeatureVectorEvent extends BaseEvent {
  topic: string;
  data: FeatureVector;
}

export class FeatureProducer extends BaseKafkaProducer<FeatureVectorEvent> {
  topic: string;

  constructor(kafka: Kafka, logger: ILogger, topicName: string) {
    super(kafka, logger);
    this.topic = topicName;
  }
}
