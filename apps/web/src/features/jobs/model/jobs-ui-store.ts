import { create } from 'zustand';

interface JobsUiState {
  selectedJobId: string | null;
  createFormText: string;
  autoSelectCreatedJob: boolean;
  setSelectedJobId: (selectedJobId: string | null) => void;
  setCreateFormText: (createFormText: string) => void;
  setAutoSelectCreatedJob: (autoSelectCreatedJob: boolean) => void;
}

export const useJobsUiStore = create<JobsUiState>((set) => ({
  selectedJobId: null,
  createFormText: '',
  autoSelectCreatedJob: true,
  setSelectedJobId: (selectedJobId) => set({ selectedJobId }),
  setCreateFormText: (createFormText) => set({ createFormText }),
  setAutoSelectCreatedJob: (autoSelectCreatedJob) => set({ autoSelectCreatedJob }),
}));
