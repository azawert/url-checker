export interface AppConfig {
  nodeEnv: string;
  port: number;
  httpHeadTimeoutMs: number;
  jobUrlConcurrency: number;
  jobResultDelayMaxMs: number;
  maxUrlsPerJob: number;
}
