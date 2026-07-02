export const JOB_PROCESSOR = Symbol('JOB_PROCESSOR');

export interface JobProcessor {
  process(jobId: string): void;
  cancel(jobId: string): void;
}
