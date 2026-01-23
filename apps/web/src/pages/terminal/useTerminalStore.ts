import { create } from 'zustand';

type AppMode = 'WEALTH' | 'DEBT' | 'TAX' | 'RETIREMENT';

interface TerminalState {
  activeApp: AppMode;
  isSidebarOpen: boolean;
  isAIOpen: boolean;
  globalInflation: number;
  setActiveApp: (app: AppMode) => void;
  toggleSidebar: () => void;
  toggleAI: () => void;
  setGlobalInflation: (val: number) => void;
}

export const useTerminalStore = create<TerminalState>((set) => ({
  activeApp: 'WEALTH',
  isSidebarOpen: true,
  isAIOpen: true,
  globalInflation: 6.0,
  setActiveApp: (app) => set({ activeApp: app }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  toggleAI: () => set((state) => ({ isAIOpen: !state.isAIOpen })),
  setGlobalInflation: (val) => set({ globalInflation: val }),
}));
