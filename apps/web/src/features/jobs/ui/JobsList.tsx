import { memo } from 'react';

import type { JobListItem } from '../../../shared/api';
import { formatDateTime, getErrorMessage, shortId } from '../../../shared/lib';
import { EmptyState, ErrorText, LoadingState, Panel } from '../../../shared/ui';
import { getProcessedUrlCount, useJobsListQuery, useJobsUiStore } from '../model';
import { JobStatusBadge } from './JobStatusBadge';

export function JobsList() {
  const jobsListQuery = useJobsListQuery();

  if (jobsListQuery.isLoading) {
    return (
      <Panel title="Последние задания">
        <LoadingState label="Загружаем список заданий" lines={4} />
      </Panel>
    );
  }

  if (jobsListQuery.error) {
    return (
      <Panel title="Последние задания">
        <ErrorText>{getErrorMessage(jobsListQuery.error)}</ErrorText>
      </Panel>
    );
  }

  const jobs = jobsListQuery.data ?? [];

  return (
    <Panel
      subtitle={jobsListQuery.isFetching ? 'Обновляем список...' : undefined}
      title="Последние задания"
    >
      {jobs.length > 0 ? (
        <div className="jobs-list">
          {jobs.map((job) => (
            <JobsListItem job={job} key={job.id} />
          ))}
        </div>
      ) : (
        <EmptyState
          description="Создайте первое задание через форму выше"
          title="Заданий пока нет"
        />
      )}
    </Panel>
  );
}

const JobsListItem = memo(function JobsListItem({ job }: { job: JobListItem }) {
  const selectedJobId = useJobsUiStore((state) => state.selectedJobId);
  const setSelectedJobId = useJobsUiStore((state) => state.setSelectedJobId);
  const processedCount = getProcessedUrlCount(job.stats);
  const isSelected = selectedJobId === job.id;

  return (
    <button
      aria-pressed={isSelected}
      className={isSelected ? 'jobs-list__item jobs-list__item--selected' : 'jobs-list__item'}
      onClick={() => setSelectedJobId(job.id)}
      type="button"
    >
      <span className="jobs-list__main">
        <span className="jobs-list__id">#{shortId(job.id)}</span>
        <span className="jobs-list__date">{formatDateTime(job.createdAt)}</span>
      </span>

      <span className="jobs-list__status">
        <JobStatusBadge status={job.status} />
      </span>

      <span className="jobs-list__stats">
        <strong>
          {processedCount} из {job.stats.total}
        </strong>
        <span>
          Успешно {job.stats.success}, ошибок {job.stats.error}
        </span>
      </span>
    </button>
  );
});
