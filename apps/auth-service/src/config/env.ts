import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.number().default(4001),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(8, 'JWT_SECRET must be at least 8 chars'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRES_DAYS: z.string().default('7').transform((val) => parseInt(val, 10)),
});

export type EnvConfig = z.infer<typeof envSchema>;

const parsedEnv = envSchema.parse({
  ...process.env,
  PORT: 4001,
});

export const env: EnvConfig = parsedEnv;
