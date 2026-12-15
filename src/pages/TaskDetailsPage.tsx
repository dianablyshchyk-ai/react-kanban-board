import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchTaskById } from '../api/tasksApi';
import type { Task, TaskStatus } from '../types/task';

const STORAGE_KEY = 'kanban_tasks_v2';

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'До виконання',
  'in-progress': 'У роботі',
  done: 'Виконано',
};

function getLocalTask(id: number): Task | null {
  if (Number.isNaN(id)) return null;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return null;
  try {
    const tasks = JSON.parse(saved) as Task[];
    return tasks.find((t) => t.id === id) ?? null;
  } catch {
    return null;
  }
}

export function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const taskId = Number(id);
  const initialLocalTask = getLocalTask(taskId);

  const [task, setTask] = useState<Task | null>(initialLocalTask);
  const [isLoading, setIsLoading] = useState<boolean>(
    !initialLocalTask && !Number.isNaN(taskId)
  );
  const [error, setError] = useState<string | null>(
    Number.isNaN(taskId) ? 'Некоректний ідентифікатор завдання' : null
  );

  useEffect(() => {
    if (initialLocalTask || Number.isNaN(taskId)) {
      return;
    }

    const controller = new AbortController();

    async function loadTask() {
      try {
        setIsLoading(true);
        setError(null);
        const apiTask = await fetchTaskById(taskId, controller.signal);
        setTask(apiTask);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(
            err instanceof Error ? err.message : 'Не вдалося завантажити задачу'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadTask();

    return () => {
      controller.abort();
    };
  }, [taskId, initialLocalTask]);

  return (
    <div className="app-container">
      <div className="details-nav">
        <Link to="/" className="back-link">
          ← Повернутися до дошки
        </Link>
      </div>

      {isLoading && (
        <div className="state-box" role="status">
          Завантаження деталей завдання...
        </div>
      )}

      {error && (
        <div className="state-box state-error" role="alert">
          <p>{error}</p>
          <Link to="/" className="secondary-btn">
            На головну
          </Link>
        </div>
      )}

      {!isLoading && !error && task && (
        <article className="task-details-card">
          <div className="task-details-header">
            <span className="task-id">Завдання #{task.id}</span>
            <span className={`status-badge status-${task.status}`}>
              {STATUS_LABELS[task.status]}
            </span>
          </div>
          <h1 className="task-details-title">{task.title}</h1>
          <div className="task-details-meta">
            <p>
              <strong>Виконавець:</strong> {task.assignee}
            </p>
            <p>
              <strong>Поточний етап:</strong> {STATUS_LABELS[task.status]}
            </p>
          </div>
        </article>
      )}
    </div>
  );
}
