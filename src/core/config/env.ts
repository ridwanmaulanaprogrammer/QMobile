import { z } from 'zod';

const envSchema = z.object({
  appEnv: z.enum(['development', 'staging', 'production']).default('development'),
  apiUrl: z
    .url()
    .default('http://localhost:9000')
    .transform((value) => value.replace(/\/+$/, '')),
});

export const env = envSchema.parse({
  appEnv: process.env.EXPO_PUBLIC_APP_ENV,
  apiUrl: process.env.EXPO_PUBLIC_API_URL,
});
