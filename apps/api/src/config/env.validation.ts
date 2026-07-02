import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  HTTP_HEAD_TIMEOUT_MS: z.coerce.number().int().min(100).max(60_000).default(5_000),
  JOB_URL_CONCURRENCY: z.coerce.number().int().min(1).max(20).default(5),
  JOB_RESULT_DELAY_MAX_MS: z.coerce.number().int().min(0).max(60_000).default(10_000),
  MAX_URLS_PER_JOB: z.coerce.number().int().min(1).max(1_000).default(100),
});

export type EnvVariables = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): EnvVariables {
  return envSchema.parse(config);
}
