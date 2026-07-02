import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

import { DomainError } from '../../modules/jobs/domain/errors/domain.error';
import { InvalidJobInputError } from '../../modules/jobs/domain/errors/invalid-job-input.error';
import { JobNotFoundError } from '../../modules/jobs/domain/errors/job-not-found.error';

interface ErrorResponseBody {
  statusCode: number;
  error: string;
  message: string;
  requestId?: string;
}

@Catch()
export class DomainErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const requestId = response.getHeader('x-request-id');
    const statusCode = this.resolveStatusCode(exception);
    const message = this.resolveMessage(exception);

    response.status(statusCode).json({
      statusCode,
      error: HttpStatus[statusCode] ?? 'Error',
      message,
      requestId: typeof requestId === 'string' ? requestId : undefined,
    } satisfies ErrorResponseBody);
  }

  private resolveStatusCode(exception: unknown): number {
    if (exception instanceof HttpException) {
      return exception.getStatus();
    }

    if (exception instanceof JobNotFoundError) {
      return HttpStatus.NOT_FOUND;
    }

    if (exception instanceof InvalidJobInputError) {
      return HttpStatus.BAD_REQUEST;
    }

    if (exception instanceof DomainError) {
      return HttpStatus.CONFLICT;
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private resolveMessage(exception: unknown): string {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === 'string') {
        return response;
      }
      if (typeof response === 'object' && response !== null && 'message' in response) {
        const message = response.message;
        return Array.isArray(message) ? message.join(', ') : String(message);
      }
      return exception.message;
    }

    if (exception instanceof Error) {
      return exception.message;
    }

    return 'Unexpected server error';
  }
}
