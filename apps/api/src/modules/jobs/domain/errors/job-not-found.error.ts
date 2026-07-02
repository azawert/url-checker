import { DomainError } from './domain.error';

export class JobNotFoundError extends DomainError {
  constructor(jobId: string) {
    super(`Job ${jobId} was not found`);
  }
}
