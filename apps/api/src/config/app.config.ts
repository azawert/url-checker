import { registerAs } from '@nestjs/config';

import type { AppConfig } from './app-config.type';

export const appConfig = registerAs('app', (): AppConfig => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  httpHeadTimeoutMs: Number(process.env.HTTP_HEAD_TIMEOUT_MS ?? 5_000),
  jobUrlConcurrency: Number(process.env.JOB_URL_CONCURRENCY ?? 5),
  jobResultDelayMaxMs: Number(process.env.JOB_RESULT_DELAY_MAX_MS ?? 10_000),
  maxUrlsPerJob: Number(process.env.MAX_URLS_PER_JOB ?? 100),
}));
