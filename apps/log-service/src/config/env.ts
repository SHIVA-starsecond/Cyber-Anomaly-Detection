import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('4002').transform((val) => parseInt(val, 10)),
  KAFKA_BROKERS: z.string().default('localhost:9092').transform((val) => val.split(',')),
  KAFKA_CLIENT_ID: z.string().default('log-service'),
  KAFKA_TELEMETRY_TOPIC: z.string().default('telemetry.raw'),
  JWT_SECRET: z.string().default('supersecretkey12345'),
});

export const env = envSchema.parse(process.env);
