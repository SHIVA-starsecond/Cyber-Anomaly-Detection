import { Queue } from 'bullmq';
import { env } from '../config/env.js';

export interface AlertNotificationJobData {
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

export const notificationQueue = new Queue<AlertNotificationJobData>('alert-notifications', {
  connection: {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: true,
  },
});
