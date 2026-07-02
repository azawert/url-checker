import { Injectable } from '@nestjs/common';

import type { JobsRepository } from '../../application/ports/jobs-repository.port';
import type { Job } from '../../domain/entities/job.entity';

@Injectable()
export class InMemoryJobsRepository implements JobsRepository {
  private readonly jobs = new Map<string, Job>();

  save(job: Job): Promise<void> {
    this.jobs.set(job.id, job);
    return Promise.resolve();
  }

  findById(jobId: string): Promise<Job | null> {
    return Promise.resolve(this.jobs.get(jobId) ?? null);
  }

  list(): Promise<Job[]> {
    return Promise.resolve(Array.from(this.jobs.values()));
  }
}
