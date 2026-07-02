import { create } from 'zustand';

interface AppUiState {
  isNavigationCollapsed: boolean;
  setIsNavigationCollapsed: (isNavigationCollapsed: boolean) => void;
}

export const useAppUiStore = create<AppUiState>((set) => ({
  isNavigationCollapsed: false,
  setIsNavigationCollapsed: (isNavigationCollapsed) => set({ isNavigationCollapsed }),
}));
