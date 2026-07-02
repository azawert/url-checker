import { useQuery } from '@tanstack/react-query';

import { jobsApi, type JobDetails, type JobListItem } from '../../../shared/api';
import { JOB_DETAILS_POLLING_INTERVAL_MS } from './jobs.constants';
import { jobsQueryKeys } from './jobs-query-keys';
import { TERMINAL_JOB_STATUSES } from './jobs-status';

export function useJobsListQuery() {
  return useQuery<JobListItem[]>({
    queryKey: jobsQueryKeys.list(),
    queryFn: () => jobsApi.listJobs(),
  });
}

export function useJobDetailsQuery(jobId: string | null) {
  return useQuery<JobDetails>({
    queryKey: jobId ? jobsQueryKeys.detail(jobId) : jobsQueryKeys.list(),
    queryFn: () => {
      if (!jobId) {
        throw new Error('Job id is required');
      }

      return jobsApi.getJob(jobId);
    },
    enabled: Boolean(jobId),
    refetchInterval: (query) => {
      const job = query.state.data;

      if (!job) {
        return JOB_DETAILS_POLLING_INTERVAL_MS;
      }

      return TERMINAL_JOB_STATUSES.has(job.status) ? false : JOB_DETAILS_POLLING_INTERVAL_MS;
    },
  });
}
