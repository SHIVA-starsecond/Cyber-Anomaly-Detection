import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  KAFKA_BROKERS: z.string().default('localhost:9092').transform((val) => val.split(',')),
  KAFKA_CLIENT_ID: z.string().default('notification-service'),
  KAFKA_ALERT_TOPIC: z.string().default('alert.detected'),
  KAFKA_GROUP_ID: z.string().default('notification-dispatcher-group'),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().default('6379').transform((val) => parseInt(val, 10)),
});

export const env = envSchema.parse(process.env);
