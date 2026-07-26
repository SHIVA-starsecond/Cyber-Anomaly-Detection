import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import { BaseEvent } from './types.js';
import { ILogger } from '../logger/logger.js';

export abstract class BaseKafkaConsumer<T extends BaseEvent> {
  abstract topic: T['topic'];
  abstract groupId: string;
  abstract onMessage(data: T['data'], key: string | null): Promise<void>;

  protected consumer!: Consumer;

  constructor(protected kafka: Kafka, protected logger: ILogger) {}

  async listen(): Promise<void> {
    this.consumer = this.kafka.consumer({ groupId: this.groupId });
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: this.topic, fromBeginning: false });

    this.logger.info(`Kafka Consumer listening on topic: ${this.topic} (Group: ${this.groupId})`);

    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }: EachMessagePayload) => {
        const rawValue = message.value ? message.value.toString() : '';
        const key = message.key ? message.key.toString() : null;

        this.logger.debug(`Received message on topic: ${topic} [Partition: ${partition}]`, { key });

        try {
          const parsedData: T['data'] = JSON.parse(rawValue);
          await this.onMessage(parsedData, key);
        } catch (err) {
          this.logger.error(`Error processing Kafka message on topic ${topic}`, {
            error: err,
            rawValue,
          });
        }
      },
    });
  }

  async disconnect(): Promise<void> {
    await this.consumer.disconnect();
    this.logger.info(`Kafka Consumer disconnected for topic: ${this.topic}`);
  }
}
