import { Worker, Job } from 'bullmq';
import { env } from '../config/env.js';
import { AlertNotificationJobData } from './notification-queue.js';
import { ILogger } from '@cyber/common';

export function createNotificationWorker(logger: ILogger): Worker<AlertNotificationJobData> {
  const worker = new Worker<AlertNotificationJobData>(
    'alert-notifications',
    async (job: Job<AlertNotificationJobData>) => {
      const { alertId, userId, riskScore, severity, attackCategory } = job.data;

      logger.info(`🚨 Executing Multi-Channel Notification for Alert ${alertId}`, {
        userId,
        riskScore,
        severity,
        attackCategory,
      });

      // Simulate Slack / Email Webhook Dispatch
      // In production, axios.post(SLACK_WEBHOOK_URL, payload) is invoked
    },
    {
      connection: {
        host: env.REDIS_HOST,
        port: env.REDIS_PORT,
      },
    }
  );

  worker.on('failed', (job, err) => {
    logger.error(`Notification job failed for alert ${job?.data.alertId}`, { error: err });
  });

  return worker;
}
