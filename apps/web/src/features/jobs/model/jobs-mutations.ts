import { useMutation, useQueryClient } from '@tanstack/react-query';

import { jobsApi } from '../../../shared/api';
import type { JobDetails } from '../../../shared/api';
import { jobsQueryKeys } from './jobs-query-keys';
import { useJobsUiStore } from './jobs-ui-store';

export function useCreateJobMutation() {
  const queryClient = useQueryClient();
  const autoSelectCreatedJob = useJobsUiStore((state) => state.autoSelectCreatedJob);
  const setSelectedJobId = useJobsUiStore((state) => state.setSelectedJobId);

  return useMutation({
    mutationFn: (urls: string[]) => jobsApi.createJob(urls),
    onSuccess: async ({ jobId }) => {
      if (autoSelectCreatedJob) {
        setSelectedJobId(jobId);
      }

      await queryClient.invalidateQueries({
        queryKey: jobsQueryKeys.list(),
      });
    },
  });
}

export function useCancelJobMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobId: string) => jobsApi.cancelJob(jobId),
    onSuccess: async (job) => {
      queryClient.setQueryData<JobDetails>(jobsQueryKeys.detail(job.id), job);

      await queryClient.invalidateQueries({
        queryKey: jobsQueryKeys.list(),
      });
    },
  });
}
