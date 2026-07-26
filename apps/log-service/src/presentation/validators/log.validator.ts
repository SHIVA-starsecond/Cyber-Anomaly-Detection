import { z } from 'zod';

export const loginLogSchema = z.object({
  body: z.object({
    userId: z.string().uuid('Invalid userId format'),
    deviceId: z.string().min(1, 'deviceId is required'),
    ipAddress: z.string().ip('Invalid IP address'),
    userAgent: z.string().min(1, 'userAgent is required'),
    isSuccess: z.boolean(),
    failureReason: z.string().optional(),
    geoCountry: z.string().optional(),
  }),
});

export const commandLogSchema = z.object({
  body: z.object({
    userId: z.string().uuid('Invalid userId format'),
    deviceId: z.string().min(1, 'deviceId is required'),
    sessionId: z.string().min(1, 'sessionId is required'),
    command: z.string().min(1, 'command is required'),
    executablePath: z.string().optional(),
    arguments: z.array(z.string()).optional(),
  }),
});
