import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { UrlChecker, UrlHeadResult } from '../../application/ports/url-checker.port';
import type { AppConfig } from '../../../../config/app-config.type';
import { UrlCheckCancelledError, UrlCheckFailedError } from './url-checker-errors';

@Injectable()
export class FetchUrlChecker implements UrlChecker {
  private readonly timeoutMs: number;

  constructor(@Inject(ConfigService) configService: ConfigService) {
    this.timeoutMs = configService.getOrThrow<AppConfig>('app').httpHeadTimeoutMs;
  }

  async head(url: string, signal: AbortSignal): Promise<UrlHeadResult> {
    const timeoutSignal = AbortSignal.timeout(this.timeoutMs);
    const combinedSignal = AbortSignal.any([signal, timeoutSignal]);

    try {
      const response = await fetch(url, {
        method: 'HEAD',
        signal: combinedSignal,
        redirect: 'manual',
      });

      return {
        httpStatus: response.status,
      };
    } catch (error: unknown) {
      if (signal.aborted) {
        throw new UrlCheckCancelledError();
      }

      if (timeoutSignal.aborted) {
        throw new UrlCheckFailedError(`HEAD request timed out after ${this.timeoutMs} ms`);
      }

      throw new UrlCheckFailedError(this.extractErrorMessage(error));
    }
  }

  private extractErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'HEAD request failed';
  }
}
