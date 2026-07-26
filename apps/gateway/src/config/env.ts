import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('4000').transform((val) => parseInt(val, 10)),
  AUTH_SERVICE_URL: z.string().default('http://localhost:4001'),
  LOG_SERVICE_URL: z.string().default('http://localhost:4002'),
  ALERT_SERVICE_URL: z.string().default('http://localhost:4003'),
  DASHBOARD_SERVICE_URL: z.string().default('http://localhost:4004'),
  RATE_LIMIT_WINDOW_MS: z.string().default('900000').transform((val) => parseInt(val, 10)),
  RATE_LIMIT_MAX: z.string().default('100').transform((val) => parseInt(val, 10)),
});

export const env = envSchema.parse(process.env);
