import { Inject, Injectable } from '@nestjs/common';

import type { JobSnapshot } from '../../domain/entities/job.entity';
import { JOBS_REPOSITORY, type JobsRepository } from '../ports/jobs-repository.port';

@Injectable()
export class ListJobsUseCase {
  constructor(
    @Inject(JOBS_REPOSITORY)
    private readonly jobsRepository: JobsRepository,
  ) {}

  async execute(): Promise<JobSnapshot[]> {
    const jobs = await this.jobsRepository.list();
    return jobs
      .map((job) => job.toSnapshot())
      .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());
  }
}
