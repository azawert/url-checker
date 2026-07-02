import { Inject, Injectable } from '@nestjs/common';

import type { JobSnapshot } from '../../domain/entities/job.entity';
import { JobNotFoundError } from '../../domain/errors/job-not-found.error';
import { JOBS_REPOSITORY, type JobsRepository } from '../ports/jobs-repository.port';
import { JOB_PROCESSOR, type JobProcessor } from '../ports/job-processor.port';

@Injectable()
export class CancelJobUseCase {
  constructor(
    @Inject(JOBS_REPOSITORY)
    private readonly jobsRepository: JobsRepository,
    @Inject(JOB_PROCESSOR)
    private readonly jobProcessor: JobProcessor,
  ) {}

  async execute(jobId: string): Promise<JobSnapshot> {
    const job = await this.jobsRepository.findById(jobId);

    if (!job) {
      throw new JobNotFoundError(jobId);
    }

    job.cancel(new Date());
    this.jobProcessor.cancel(job.id);
    await this.jobsRepository.save(job);

    return job.toSnapshot();
  }
}
