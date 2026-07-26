import { BaseKafkaConsumer, BaseEvent, ILogger } from '@cyber/common';
import { Kafka } from 'kafkajs';
import { notificationQueue, AlertNotificationJobData } from '../../jobs/notification-queue.js';

export interface AlertDetectedEventData extends AlertNotificationJobData {}

export interface AlertEvent extends BaseEvent {
  topic: string;
  data: AlertDetectedEventData;
}

export class AlertConsumer extends BaseKafkaConsumer<AlertEvent> {
  topic: string;
  groupId: string;

  constructor(kafka: Kafka, logger: ILogger, topicName: string, groupId: string) {
    super(kafka, logger);
    this.topic = topicName;
    this.groupId = groupId;
  }

  async onMessage(data: AlertDetectedEventData, _key: string | null): Promise<void> {
    await notificationQueue.add(`notify:${data.alertId}`, data);
    this.logger.info(`Enqueued alert ${data.alertId} into BullMQ notification queue`);
  }
}
