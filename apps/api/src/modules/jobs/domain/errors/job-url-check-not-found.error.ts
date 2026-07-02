import { DomainError } from './domain.error';

export class JobUrlCheckNotFoundError extends DomainError {
  constructor(checkId: string) {
    super(`Job URL check ${checkId} was not found`);
  }
}
