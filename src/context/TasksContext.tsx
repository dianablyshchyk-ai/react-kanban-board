import { useEffect, type ReactNode } from 'react';
import { useTasksStore } from '../store/useTasksStore';

export function TasksProvider({ children }: { children: ReactNode }) {
  const loadInitialTasks = useTasksStore((state) => state.loadInitialTasks);

  useEffect(() => {
    const controller = new AbortController();
    loadInitialTasks(controller.signal);
    return () => controller.abort();
  }, [loadInitialTasks]);

  return <>{children}</>;
}

// Власний хук(поверх Zustand store)
// eslint-disable-next-line react-refresh/only-export-components
export function useTasks() {
  return useTasksStore();
}
