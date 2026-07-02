import { DomainError } from './domain.error';

export class InvalidJobInputError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}
