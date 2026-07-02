import type { Job } from '../../domain/entities/job.entity';

export const JOBS_REPOSITORY = Symbol('JOBS_REPOSITORY');

export interface JobsRepository {
  save(job: Job): Promise<void>;
  findById(jobId: string): Promise<Job | null>;
  list(): Promise<Job[]>;
}
