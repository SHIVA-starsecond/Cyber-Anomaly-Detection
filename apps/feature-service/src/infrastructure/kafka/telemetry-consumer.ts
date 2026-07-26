import { BaseKafkaConsumer, BaseEvent, ILogger } from '@cyber/common';
import { Kafka } from 'kafkajs';
import { RedisFeatureStore } from '../redis/redis-feature-store.js';
import { FeatureExtractor } from '../../domain/feature-extractor.js';
import { FeatureProducer } from './feature-producer.js';

export interface TelemetryRawEventData {
  eventType: 'LOGIN' | 'COMMAND';
  organizationId?: string;
  userId: string;
  deviceId: string;
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface TelemetryEvent extends BaseEvent {
  topic: string;
  data: TelemetryRawEventData;
}

export class TelemetryConsumer extends BaseKafkaConsumer<TelemetryEvent> {
  topic: string;
  groupId: string;

  constructor(
    kafka: Kafka,
    logger: ILogger,
    topicName: string,
    groupId: string,
    private redisStore: RedisFeatureStore,
    private featureProducer: FeatureProducer
  ) {
    super(kafka, logger);
    this.topic = topicName;
    this.groupId = groupId;
  }

  async onMessage(data: TelemetryRawEventData, _key: string | null): Promise<void> {
    const { eventType, organizationId, userId, deviceId, timestamp, payload } = data;
    let loginFailCount5m = await this.redisStore.getLoginFailures(userId);
    let commandFrequency1h = await this.redisStore.getCommandCount(userId);
    let rareCommandExecuted = false;
    let privilegeEscalationAttempt = false;

    if (eventType === 'LOGIN') {
      const isSuccess = payload.isSuccess as boolean;
      if (!isSuccess) {
        loginFailCount5m = await this.redisStore.incrementLoginFailures(userId);
      }
    } else if (eventType === 'COMMAND') {
      commandFrequency1h = await this.redisStore.incrementCommandCount(userId);
      const commandStr = (payload.command as string) || '';
      rareCommandExecuted = FeatureExtractor.isRareCommand(commandStr);
      privilegeEscalationAttempt = FeatureExtractor.isPrivilegeEscalation(commandStr);
    }

    const featureVector = {
      organizationId,
      userId,
      deviceId,
      loginFailCount5m,
      offHoursLogin: FeatureExtractor.isOffHours(timestamp),
      countryChangedRecently: false,
      commandFrequency1h,
      rareCommandExecuted,
      privilegeEscalationAttempt,
      timestamp,
    };

    await this.featureProducer.publish(featureVector, userId);
  }
}
