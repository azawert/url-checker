import { Inject, Injectable } from '@nestjs/common';

import type { JobSnapshot } from '../../domain/entities/job.entity';
import { JobNotFoundError } from '../../domain/errors/job-not-found.error';
import { JOBS_REPOSITORY, type JobsRepository } from '../ports/jobs-repository.port';

@Injectable()
export class GetJobUseCase {
  constructor(
    @Inject(JOBS_REPOSITORY)
    private readonly jobsRepository: JobsRepository,
  ) {}

  async execute(jobId: string): Promise<JobSnapshot> {
    const job = await this.jobsRepository.findById(jobId);

    if (!job) {
      throw new JobNotFoundError(jobId);
    }

    return job.toSnapshot();
  }
}
