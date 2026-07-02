import { Inject, Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { AppConfig } from '../../../../config/app-config.type';
import { DELAY, type Delay } from '../../application/ports/delay.port';
import type { JobProcessor } from '../../application/ports/job-processor.port';
import { JOBS_REPOSITORY, type JobsRepository } from '../../application/ports/jobs-repository.port';
import { URL_CHECKER, type UrlChecker } from '../../application/ports/url-checker.port';
import type { Job, JobSnapshot } from '../../domain/entities/job.entity';
import type { JobUrlCheck } from '../../domain/entities/job-url-check.entity';
import { JobStatus } from '../../domain/enums/job-status.enum';
import { UrlCheckCancelledError } from '../http/url-checker-errors';
import { JobRuntimeRegistry } from './job-runtime-registry';

@Injectable()
export class JobProcessorService implements JobProcessor, OnApplicationShutdown {
  private readonly logger = new Logger(JobProcessorService.name);
  private readonly activeJobs = new Set<string>();
  private readonly concurrency: number;
  private readonly resultDelayMaxMs: number;

  constructor(
    @Inject(JOBS_REPOSITORY)
    private readonly jobsRepository: JobsRepository,
    @Inject(URL_CHECKER)
    private readonly urlChecker: UrlChecker,
    @Inject(DELAY)
    private readonly delay: Delay,
    @Inject(JobRuntimeRegistry)
    private readonly runtimeRegistry: JobRuntimeRegistry,
    @Inject(ConfigService)
    configService: ConfigService,
  ) {
    const config = configService.getOrThrow<AppConfig>('app');
    this.concurrency = config.jobUrlConcurrency;
    this.resultDelayMaxMs = config.jobResultDelayMaxMs;
  }

  process(jobId: string): void {
    if (this.activeJobs.has(jobId)) {
      return;
    }

    this.activeJobs.add(jobId);

    void this.processJob(jobId).finally(() => {
      this.activeJobs.delete(jobId);
    });
  }

  cancel(jobId: string): void {
    this.runtimeRegistry.abortJob(jobId);
  }

  onApplicationShutdown(): void {
    for (const jobId of this.activeJobs) {
      this.runtimeRegistry.abortJob(jobId);
    }
  }

  private async processJob(jobId: string): Promise<void> {
    const job = await this.jobsRepository.findById(jobId);

    if (!job) {
      this.logger.warn(`Job ${jobId} disappeared before processing`);
      return;
    }

    try {
      job.start();
      await this.jobsRepository.save(job);
      await this.runChecks(job);
      await this.jobsRepository.save(job);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown processor error';
      job.fail(message);
      await this.jobsRepository.save(job);
      this.logger.error(`Job ${job.id} failed: ${message}`);
    }
  }

  private async runChecks(job: Job): Promise<void> {
    const pendingChecks = [...job.pendingChecks()];
    let cursor = 0;

    const workerCount = Math.min(this.concurrency, pendingChecks.length);
    const workers = Array.from({ length: workerCount }, async () => {
      while (cursor < pendingChecks.length) {
        if (job.isCancelled) {
          return;
        }

        const check = pendingChecks[cursor];
        cursor += 1;

        if (check) {
          await this.processCheck(job, check);
        }
      }
    });

    await Promise.all(workers);
  }

  private async processCheck(job: Job, check: JobUrlCheck): Promise<void> {
    if (job.status === JobStatus.Cancelled) {
      return;
    }

    const controller = this.runtimeRegistry.register(job.id);

    try {
      job.markCheckStarted(check.id, new Date());
      await this.jobsRepository.save(job);

      const result = await this.urlChecker.head(check.url, controller.signal);
      const delayMs = this.delay.randomDelayMs(this.resultDelayMaxMs);
      await this.delay.wait(delayMs, controller.signal);

      if (job.isCancelled || controller.signal.aborted) {
        job.markCheckCancelled(check.id, new Date());
        return;
      }

      job.markCheckSucceeded(check.id, result.httpStatus, new Date());
    } catch (error: unknown) {
      if (job.isCancelled || controller.signal.aborted || error instanceof UrlCheckCancelledError) {
        job.markCheckCancelled(check.id, new Date());
        return;
      }

      job.markCheckFailed(check.id, this.extractErrorMessage(error), new Date());
    } finally {
      this.runtimeRegistry.release(job.id, controller);
      await this.jobsRepository.save(job);
      this.logProgress(job.toSnapshot());
    }
  }

  private extractErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'URL check failed';
  }

  private logProgress(snapshot: JobSnapshot): void {
    if (snapshot.status === JobStatus.Completed || snapshot.status === JobStatus.Cancelled) {
      this.logger.log(
        `Job ${snapshot.id} finished with status ${snapshot.status}: ` +
          `${snapshot.stats.success} successful, ${snapshot.stats.error} failed`,
      );
    }
  }
}
