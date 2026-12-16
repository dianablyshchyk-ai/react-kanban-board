import { createContext, useCallback, useContext, useEffect, useReducer, type ReactNode,} from 'react';
import { createTaskApi, fetchInitialTasks } from '../api/tasksApi';
import type { Task, TaskStatus } from '../types/task';

const STORAGE_KEY = 'kanban_tasks_v2';

interface TasksState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
}

type TasksAction =
  | { type: 'LOAD_START' }
  | { type: 'LOAD_SUCCESS'; payload: Task[] }
  | { type: 'LOAD_ERROR'; payload: string }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: number };

function tasksReducer(state: TasksState, action: TasksAction): TasksState {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, isLoading: true, error: null };
    case 'LOAD_SUCCESS':
      return { tasks: action.payload, isLoading: false, error: null };
    case 'LOAD_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'ADD_TASK':
      return { ...state, tasks: [action.payload, ...state.tasks] };
    case 'UPDATE_TASK': {
      const exists = state.tasks.some((t) => t.id === action.payload.id);
      const nextTasks = exists ? state.tasks.map((t) => t.id === action.payload.id ? action.payload : t): [action.payload, ...state.tasks];
      return { ...state, tasks: nextTasks };
    }
    case 'DELETE_TASK':
      return {...state,tasks: state.tasks.filter((t) => t.id !== action.payload),};
    default:
      return state;
  }
}

function getInitialState(): TasksState {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved) as Task[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { tasks: parsed, isLoading: false, error: null };
      }
    } catch {
      // Ігноруємо пошкоджені дані в localStorage
    }
  }
  return { tasks: [], isLoading: true, error: null };
}

interface TasksContextValue {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  getTaskNumber: (id: number) => number;
  addTask: (title: string, assignee: string, status: TaskStatus) => Promise<void>;
  updateTask: (updatedTask: Task) => void;
  changeStatus: (id: number, newStatus: TaskStatus) => void;
  deleteTask: (id: number) => void;
  reloadFromApi: () => Promise<void>;
}

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    tasksReducer,
    undefined,
    getInitialState
  );

  useEffect(() => {
    if (state.tasks.length > 0 || !state.isLoading) {
      return;
    }

    const controller = new AbortController();

    async function loadTasks() {
      try {
        const apiTasks = await fetchInitialTasks(controller.signal);
        dispatch({ type: 'LOAD_SUCCESS', payload: apiTasks });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          dispatch({
            type: 'LOAD_ERROR',
            payload:
              err instanceof Error ? err.message : 'Сталася помилка під час завантаження завдань',
          });
        }
      }
    }

    loadTasks();

    return () => { controller.abort(); };
  }, [state.isLoading, state.tasks.length]);

  useEffect(() => {
    if (!state.isLoading) {
      if (state.tasks.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    const activeCount = state.tasks.filter((t) => t.status !== 'done').length;
    document.title = `Канбан (${activeCount} активних)`;
  }, [state.tasks, state.isLoading]);

  const getTaskNumber = useCallback(
    (id: number) => {
      const index = state.tasks.findIndex((t) => t.id === id);
      if (index === -1) return 1;
      const customCount = state.tasks.filter((t) => t.id >= 255).length;
      if (index < customCount) {
        return state.tasks.length - index;
      }
      return index - customCount + 1;
    },
    [state.tasks]
  );

  const addTask = useCallback(
    async (title: string, assignee: string, status: TaskStatus) => {
      const created = await createTaskApi(title, assignee, status);
      const idAlreadyExists = state.tasks.some((t) => t.id === created.id);
      const uniqueId = idAlreadyExists ? Math.max(...state.tasks.map((t) => t.id), created.id) + 1 : created.id;

      dispatch({
        type: 'ADD_TASK',
        payload: { ...created, id: uniqueId },
      });
    },
    [state.tasks]
  );

  const updateTask = useCallback((updatedTask: Task) => {
    dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
  }, []);

  const changeStatus = useCallback(
    (id: number, newStatus: TaskStatus) => {
      const target = state.tasks.find((t) => t.id === id);
      if (!target) return;
      dispatch({
        type: 'UPDATE_TASK',
        payload: { ...target, status: newStatus },
      });
    },
    [state.tasks]
  );

  const deleteTask = useCallback((id: number) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  }, []);

  const reloadFromApi = useCallback(async () => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: 'LOAD_START' });
    try {
      const apiTasks = await fetchInitialTasks();
      dispatch({ type: 'LOAD_SUCCESS', payload: apiTasks });
    } catch (err) {
      dispatch({
        type: 'LOAD_ERROR',
        payload:
        err instanceof Error ? err.message : 'Не вдалося оновити дані з сервера',
      });
    }
  }, []);

  return (
    <TasksContext.Provider
      value={{
        tasks: state.tasks,
        isLoading: state.isLoading,
        error: state.error,
        getTaskNumber,
        addTask,
        updateTask,
        changeStatus,
        deleteTask,
        reloadFromApi,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

// Власний хук
// eslint-disable-next-line react-refresh/only-export-components
export function useTasks(): TasksContextValue {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasks має використовуватися всередині TasksProvider');
  }
  return context;
}