import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  KAFKA_BROKERS: z.string().default('localhost:9092').transform((val) => val.split(',')),
  KAFKA_CLIENT_ID: z.string().default('feature-service'),
  KAFKA_TELEMETRY_TOPIC: z.string().default('telemetry.raw'),
  KAFKA_FEATURE_TOPIC: z.string().default('feature.vector'),
  KAFKA_GROUP_ID: z.string().default('feature-engineering-group'),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().default('6379').transform((val) => parseInt(val, 10)),
});

export const env = envSchema.parse(process.env);
