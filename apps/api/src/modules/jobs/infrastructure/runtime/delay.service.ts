import { Injectable } from '@nestjs/common';
import { randomInt } from 'node:crypto';

import type { Delay } from '../../application/ports/delay.port';

@Injectable()
export class DelayService implements Delay {
  async wait(ms: number, signal: AbortSignal): Promise<void> {
    if (ms <= 0) {
      return;
    }

    if (signal.aborted) {
      throw new DOMException('Delay was cancelled', 'AbortError');
    }

    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        signal.removeEventListener('abort', abortListener);
        resolve();
      }, ms);

      const abortListener = (): void => {
        clearTimeout(timeout);
        reject(new DOMException('Delay was cancelled', 'AbortError'));
      };

      signal.addEventListener('abort', abortListener, { once: true });
    });
  }

  randomDelayMs(maxDelayMs: number): number {
    if (maxDelayMs <= 0) {
      return 0;
    }

    return randomInt(0, maxDelayMs + 1);
  }
}
