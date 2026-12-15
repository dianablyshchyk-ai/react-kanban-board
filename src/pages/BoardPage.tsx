import { useEffect, useState } from 'react';
import { fetchInitialTasks } from '../api/tasksApi';
import { AddTaskForm } from '../components/AddTaskForm';
import { Header } from '../components/Header';
import { KanbanColumn } from '../components/KanbanColumn';
import type { Task, TaskStatus } from '../types/task';

const STORAGE_KEY = 'kanban_tasks_v2';

export function BoardPage() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved) as Task[];
      } catch {
        return [];
      }
    }
    return [];
  });

  const [isLoading, setIsLoading] = useState<boolean>(tasks.length === 0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading) {
      return;
    }

    const controller = new AbortController();

    async function loadTasks() {
      try {
        setError(null);
        const apiTasks = await fetchInitialTasks(controller.signal);
        setTasks(apiTasks);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(
            err instanceof Error
              ? err.message
              : 'Сталася помилка під час завантаження завдань'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadTasks();

    return () => {
      controller.abort();
    };
  }, [isLoading]);

  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }
    const activeCount = tasks.filter((t) => t.status !== 'done').length;
    document.title = `Канбан (${activeCount} активних)`;
  }, [tasks]);

  const handleAddTask = (
    title: string,
    assignee: string,
    status: TaskStatus
  ) => {
    const nextId =
      tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;

    const newTask: Task = {
      id: nextId,
      title,
      assignee,
      status,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleStatusChange = (id: number, newStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status: newStatus } : task
      )
    );
  };

  const handleDeleteTask = (id: number) => {
    setTasks((prev) => {
      const updated = prev.filter((task) => task.id !== id);
      if (updated.length === 0) {
        localStorage.removeItem(STORAGE_KEY);
      }
      return updated;
    });
  };

  const handleReloadFromApi = async () => {
    localStorage.removeItem(STORAGE_KEY);
    setTasks([]);
    setIsLoading(true);
    setError(null);
    try {
      const apiTasks = await fetchInitialTasks();
      setTasks(apiTasks);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Не вдалося оновити дані з сервера'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const todoTasks = tasks.filter((t) => t.status === 'todo');
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress');
  const doneTasks = tasks.filter((t) => t.status === 'done');

  return (
    <div className="app-container">
      <Header totalTasks={tasks.length} doneTasks={doneTasks.length} />
      <main>
        <AddTaskForm onAddTask={handleAddTask} />

        {isLoading && (
          <div className="state-box" role="status">
            Завантаження завдань із DummyJSON API...
          </div>
        )}

        {error && (
          <div className="state-box state-error" role="alert">
            <p>{error}</p>
            <button
              type="button"
              className="secondary-btn"
              onClick={handleReloadFromApi}
            >
              Спробувати ще раз
            </button>
          </div>
        )}

        {!isLoading && !error && tasks.length === 0 && (
          <div className="state-box">
            <p>Список завдань порожній.</p>
            <button
              type="button"
              className="secondary-btn"
              onClick={handleReloadFromApi}
            >
              Завантажити початкові задачі з API
            </button>
          </div>
        )}

        {!isLoading && !error && tasks.length > 0 && (
          <div className="board-grid">
            <KanbanColumn
              title="До виконання"
              status="todo"
              tasks={todoTasks}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteTask}
            />
            <KanbanColumn
              title="У роботі"
              status="in-progress"
              tasks={inProgressTasks}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteTask}
            />
            <KanbanColumn
              title="Виконано"
              status="done"
              tasks={doneTasks}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteTask}
            />
          </div>
        )}
      </main>
    </div>
  );
}
