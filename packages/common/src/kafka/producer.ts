import { Kafka, Producer, RecordMetadata } from 'kafkajs';
import { BaseEvent } from './types.js';
import { ILogger } from '../logger/logger.js';

export abstract class BaseKafkaProducer<T extends BaseEvent> {
  abstract topic: T['topic'];
  protected producer: Producer;

  constructor(kafka: Kafka, protected logger: ILogger) {
    this.producer = kafka.producer({
      allowAutoTopicCreation: true,
      transactionTimeout: 30000,
    });
  }

  async connect(): Promise<void> {
    try {
      await this.producer.connect();
      this.logger.info(`Kafka Producer connected successfully for topic: ${this.topic}`);
    } catch (err) {
      this.logger.error(`Kafka Producer failed to connect to topic: ${this.topic}`, { error: err });
      throw err;
    }
  }

  async disconnect(): Promise<void> {
    await this.producer.disconnect();
    this.logger.info(`Kafka Producer disconnected for topic: ${this.topic}`);
  }

  async publish(data: T['data'], key?: string): Promise<RecordMetadata[]> {
    try {
      const record = await this.producer.send({
        topic: this.topic,
        messages: [
          {
            key: key || null,
            value: JSON.stringify(data),
          },
        ],
      });
      this.logger.debug(`Published message to Kafka topic ${this.topic}`, { key, data });
      return record;
    } catch (err) {
      this.logger.error(`Failed to publish message to Kafka topic ${this.topic}`, { error: err, data });
      throw err;
    }
  }
}
