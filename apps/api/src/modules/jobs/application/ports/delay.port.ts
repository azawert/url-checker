export const DELAY = Symbol('DELAY');

export interface Delay {
  wait(ms: number, signal: AbortSignal): Promise<void>;
  randomDelayMs(maxDelayMs: number): number;
}
