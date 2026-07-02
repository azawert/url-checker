import type { JobStatus, UrlCheckStatus } from '../../../shared/api';

export const TERMINAL_JOB_STATUSES: ReadonlySet<JobStatus> = new Set([
  'completed',
  'cancelled',
  'failed',
]);

export const CANCELLABLE_JOB_STATUSES: ReadonlySet<JobStatus> = new Set(['pending', 'in_progress']);

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  pending: 'Ожидает',
  in_progress: 'В работе',
  completed: 'Завершено',
  cancelled: 'Отменено',
  failed: 'Ошибка',
};

export const URL_CHECK_STATUS_LABELS: Record<UrlCheckStatus, string> = {
  pending: 'Ожидает',
  in_progress: 'В работе',
  success: 'Успешно',
  error: 'Ошибка',
  cancelled: 'Отменено',
};

export const JOB_STATUS_TONES = {
  pending: 'warning',
  in_progress: 'info',
  completed: 'success',
  cancelled: 'neutral',
  failed: 'danger',
} as const satisfies Record<
  JobStatus,
  'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
>;

export const URL_CHECK_STATUS_TONES = {
  pending: 'warning',
  in_progress: 'info',
  success: 'success',
  error: 'danger',
  cancelled: 'neutral',
} as const satisfies Record<
  UrlCheckStatus,
  'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
>;
