import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('4003').transform((val) => parseInt(val, 10)),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  PYTHON_ML_SERVICE_URL: z.string().default('http://localhost:8000'),
  KAFKA_BROKERS: z.string().default('localhost:9092').transform((val) => val.split(',')),
  KAFKA_CLIENT_ID: z.string().default('alert-service'),
  KAFKA_FEATURE_TOPIC: z.string().default('feature.vector'),
  KAFKA_ALERT_TOPIC: z.string().default('alert.detected'),
  KAFKA_GROUP_ID: z.string().default('alert-engine-group'),
  JWT_SECRET: z.string().default('supersecretkey12345'),
});

export const env = envSchema.parse(process.env);
