import { memo, useMemo } from 'react';

import type { JobDetails, JobStats, UrlCheckDetails } from '../../../shared/api';
import {
  formatDateTime,
  formatDuration,
  formatOptionalNumber,
  getErrorMessage,
  shortId,
} from '../../../shared/lib';
import {
  Button,
  EmptyState,
  ErrorText,
  LoadingState,
  Panel,
  ProgressBar,
} from '../../../shared/ui';
import {
  CANCELLABLE_JOB_STATUSES,
  getProcessedUrlCount,
  getProgressPercent,
  useCancelJobMutation,
  useJobDetailsQuery,
  useJobsUiStore,
} from '../model';
import { JobStatusBadge, UrlCheckStatusBadge } from './JobStatusBadge';

export function JobDetailsPanel() {
  const selectedJobId = useJobsUiStore((state) => state.selectedJobId);
  const jobDetailsQuery = useJobDetailsQuery(selectedJobId);

  if (!selectedJobId) {
    return (
      <EmptyState
        description="Создайте новое задание или выберите существующее после подключения списка."
        title="Задание не выбрано"
      />
    );
  }

  if (jobDetailsQuery.isLoading) {
    return <LoadingState label="Загружаем детали задания" lines={4} />;
  }

  if (jobDetailsQuery.error) {
    return <ErrorText>{getErrorMessage(jobDetailsQuery.error)}</ErrorText>;
  }

  if (!jobDetailsQuery.data) {
    return <EmptyState title="Задание не найдено" />;
  }

  return <JobDetailsView isRefreshing={jobDetailsQuery.isFetching} job={jobDetailsQuery.data} />;
}

const JobDetailsView = memo(function JobDetailsView({
  job,
  isRefreshing,
}: {
  job: JobDetails;
  isRefreshing: boolean;
}) {
  const cancelJob = useCancelJobMutation();
  const processedCount = useMemo(() => getProcessedUrlCount(job.stats), [job.stats]);
  const progressPercent = useMemo(
    () => getProgressPercent(processedCount, job.stats.total),
    [processedCount, job.stats.total],
  );
  const canCancel = CANCELLABLE_JOB_STATUSES.has(job.status);

  return (
    <Panel
      actions={
        <>
          <JobStatusBadge status={job.status} />
          {canCancel ? (
            <Button
              disabled={cancelJob.isPending}
              onClick={() => cancelJob.mutate(job.id)}
              variant="danger"
            >
              {cancelJob.isPending ? 'Отменяем...' : 'Отменить задание'}
            </Button>
          ) : null}
        </>
      }
      subtitle={`Создано ${formatDateTime(job.createdAt)}`}
      title={`Задание ${shortId(job.id)}`}
    >
      <div className="job-details">
        <div className="job-details__progress">
          <ProgressBar label="Прогресс проверки URL" max={job.stats.total} value={processedCount} />
          <div className="job-details__progress-line">
            <strong>
              {processedCount} из {job.stats.total}
            </strong>
            <span>{progressPercent}% обработано</span>
          </div>
        </div>

        <JobStatsGrid stats={job.stats} />

        {isRefreshing ? (
          <p className="job-details__refreshing">Обновляем статус задания...</p>
        ) : null}

        {cancelJob.error ? <ErrorText compact>{getErrorMessage(cancelJob.error)}</ErrorText> : null}

        <UrlChecksTable checks={job.checks} />
      </div>
    </Panel>
  );
});

const JobStatsGrid = memo(function JobStatsGrid({ stats }: { stats: JobStats }) {
  return (
    <dl className="job-stats">
      <StatItem label="Всего" value={stats.total} />
      <StatItem label="Успешно" value={stats.success} />
      <StatItem label="С ошибкой" value={stats.error} />
      <StatItem label="В работе" value={stats.inProgress} />
      <StatItem label="Ожидают" value={stats.pending} />
      <StatItem label="Отменено" value={stats.cancelled} />
    </dl>
  );
});

const StatItem = memo(function StatItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="job-stats__item">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
});

const UrlChecksTable = memo(function UrlChecksTable({ checks }: { checks: UrlCheckDetails[] }) {
  return (
    <div className="url-checks">
      <div className="url-checks__header">
        <span>URL</span>
        <span>Статус</span>
        <span>HTTP</span>
        <span>Длительность</span>
      </div>

      {checks.map((check) => (
        <UrlCheckRow check={check} key={check.id} />
      ))}
    </div>
  );
});

const UrlCheckRow = memo(function UrlCheckRow({ check }: { check: UrlCheckDetails }) {
  return (
    <div className="url-checks__row">
      <div className="url-checks__url" title={check.url}>
        {check.url}
      </div>

      <UrlCheckStatusBadge status={check.status} />

      <div className="url-checks__http">{formatOptionalNumber(check.httpStatus)}</div>

      <div className="url-checks__duration">{formatDuration(check.durationMs)}</div>

      {check.errorMessage ? <div className="url-checks__error">{check.errorMessage}</div> : null}
    </div>
  );
});
