export const jobsQueryKeys = {
  all: ['jobs'] as const,
  list: () => [...jobsQueryKeys.all, 'list'] as const,
  details: () => [...jobsQueryKeys.all, 'details'] as const,
  detail: (jobId: string) => [...jobsQueryKeys.details(), jobId] as const,
};
