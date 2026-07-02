import { request } from './http-client';
import type {
  CreateJobRequest,
  CreateJobResponse,
  JobDetails,
  JobListItem,
} from './jobs-contracts';

const JOBS_ENDPOINT = '/api/jobs';

export const jobsApi = {
  createJob(urls: string[]): Promise<CreateJobResponse> {
    return request<CreateJobResponse>(JOBS_ENDPOINT, {
      method: 'POST',
      body: {
        urls,
      } satisfies CreateJobRequest,
    });
  },

  listJobs(): Promise<JobListItem[]> {
    return request<JobListItem[]>(JOBS_ENDPOINT);
  },

  getJob(jobId: string): Promise<JobDetails> {
    return request<JobDetails>(`${JOBS_ENDPOINT}/${jobId}`);
  },

  cancelJob(jobId: string): Promise<JobDetails> {
    return request<JobDetails>(`${JOBS_ENDPOINT}/${jobId}`, {
      method: 'DELETE',
    });
  },
};
