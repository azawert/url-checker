import type { JobStats } from '../../../shared/api';
import { EMPTY_PROGRESS_VALUE, PROGRESS_PERCENT_MULTIPLIER } from './jobs.constants';

export function getProcessedUrlCount(stats: JobStats): number {
  return stats.success + stats.error + stats.cancelled;
}

export function getProgressPercent(processedCount: number, totalCount: number): number {
  if (totalCount <= EMPTY_PROGRESS_VALUE) {
    return EMPTY_PROGRESS_VALUE;
  }

  const percent = Math.round((processedCount / totalCount) * PROGRESS_PERCENT_MULTIPLIER);
  return Math.min(Math.max(percent, EMPTY_PROGRESS_VALUE), PROGRESS_PERCENT_MULTIPLIER);
}
