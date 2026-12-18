import { create } from 'zustand';
import { createTaskApi, fetchInitialTasks } from '../api/tasksApi';
import type { Task, TaskStatus } from '../types/task';

const STORAGE_KEY = 'kanban_tasks_v2';

function getInitialTasks(): { tasks: Task[]; isLoading: boolean } {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved) as Task[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { tasks: parsed, isLoading: false };
      }
    } catch {
      // Ігноруємо пошкоджені дані в localStorage
    }
  }
  return { tasks: [], isLoading: true };
}

function syncSideEffects(tasks: Task[], isLoading: boolean) {
  if (!isLoading) {
    if (tasks.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
  const activeCount = tasks.filter((t) => t.status !== 'done').length;
  document.title = `Канбан (${activeCount} активних)`;
}

interface TasksStoreState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  loadInitialTasks: (signal?: AbortSignal) => Promise<void>;
  getTaskNumber: (id: number) => number;
  addTask: (
    title: string,
    assignee: string,
    status: TaskStatus
  ) => Promise<void>;
  updateTask: (updatedTask: Task) => void;
  changeStatus: (id: number, newStatus: TaskStatus) => void;
  deleteTask: (id: number) => void;
  reloadFromApi: () => Promise<void>;
}

const initial = getInitialTasks();

export const useTasksStore = create<TasksStoreState>((set, get) => ({
  tasks: initial.tasks,
  isLoading: initial.isLoading,
  error: null,

  loadInitialTasks: async (signal?: AbortSignal) => {
    const { tasks, isLoading } = get();
    if (tasks.length > 0 || !isLoading) {
      syncSideEffects(tasks, isLoading);
      return;
    }

    try {
      const apiTasks = await fetchInitialTasks(signal);
      set({ tasks: apiTasks, isLoading: false, error: null });
      syncSideEffects(apiTasks, false);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        set({
          isLoading: false,
          error:
            err instanceof Error
              ? err.message
              : 'Сталася помилка під час завантаження завдань',
        });
      }
    }
  },

  getTaskNumber: (id: number) => {
    const { tasks } = get();
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return id;
    const customCount = tasks.filter((t) => t.id >= 255).length;
    if (index < customCount) {
      return tasks.length - index;
    }
    return index - customCount + 1;
  },

  addTask: async (title: string, assignee: string, status: TaskStatus) => {
    const created = await createTaskApi(title, assignee, status);
    const { tasks } = get();
    const idAlreadyExists = tasks.some((t) => t.id === created.id);
    const uniqueId = idAlreadyExists
      ? Math.max(...tasks.map((t) => t.id), created.id) + 1
      : created.id;

    const nextTasks = [{ ...created, id: uniqueId }, ...tasks];
    set({ tasks: nextTasks });
    syncSideEffects(nextTasks, false);
  },

  updateTask: (updatedTask: Task) => {
    const { tasks } = get();
    const exists = tasks.some((t) => t.id === updatedTask.id);
    const nextTasks = exists
      ? tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
      : [updatedTask, ...tasks];
    set({ tasks: nextTasks });
    syncSideEffects(nextTasks, false);
  },

  changeStatus: (id: number, newStatus: TaskStatus) => {
    const { tasks, updateTask } = get();
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    updateTask({ ...target, status: newStatus });
  },

  deleteTask: (id: number) => {
    const { tasks } = get();
    const nextTasks = tasks.filter((t) => t.id !== id);
    set({ tasks: nextTasks });
    syncSideEffects(nextTasks, false);
  },

  reloadFromApi: async () => {
    localStorage.removeItem(STORAGE_KEY);
    set({ isLoading: true, error: null });
    try {
      const apiTasks = await fetchInitialTasks();
      set({ tasks: apiTasks, isLoading: false, error: null });
      syncSideEffects(apiTasks, false);
    } catch (err) {
      set({
        isLoading: false,
        error:
          err instanceof Error
            ? err.message
            : 'Не вдалося оновити дані з сервера',
      });
    }
  },
}));
