import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_API_MODE: z.enum(['mock', 'api']).default('mock'),
  NEXT_PUBLIC_API_BASE_URL: z.string().url().default('http://localhost:4000'),
});

export type AppEnv = z.infer<typeof envSchema>;

export function parseEnv(raw: Record<string, string | undefined>): AppEnv {
  return envSchema.parse({
    NEXT_PUBLIC_API_MODE: raw.NEXT_PUBLIC_API_MODE,
    NEXT_PUBLIC_API_BASE_URL: raw.NEXT_PUBLIC_API_BASE_URL,
  });
}

export const env = parseEnv({
  NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
});
