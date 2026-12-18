import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchTaskById } from '../api/tasksApi';
import { SubtasksChecklist } from '../components/SubtasksChecklist';
import { TaskDetailsInfo } from '../components/TaskDetailsInfo';
import { useTasks } from '../context/TasksContext';
import type { Task } from '../types/task';

export function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const taskId = Number(id);
  const { tasks, updateTask, getTaskNumber } = useTasks();

  const existingTask = Number.isNaN(taskId) ? null : (tasks.find((t) => t.id === taskId) ?? null);

  const [fetchedTask, setFetchedTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(
    Number.isNaN(taskId) ? 'Некоректний ідентифікатор завдання' : null
  );

  const task = existingTask ?? fetchedTask;

  useEffect(() => {
    if (existingTask || Number.isNaN(taskId)) {
      return;
    }

    const controller = new AbortController();

    async function loadTask() {
      try {
        setIsLoading(true);
        setError(null);
        const apiTask = await fetchTaskById(taskId, controller.signal);
        setFetchedTask(apiTask);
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
  }, [taskId, existingTask]);

  function handleUpdateTask(updatedTask: Task) {
    updateTask(updatedTask);
    setFetchedTask(updatedTask);
  }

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
          <TaskDetailsInfo
            task={task}
            taskNumber={getTaskNumber(task.id)}
            onUpdate={handleUpdateTask}
          />
          <SubtasksChecklist task={task} onUpdate={handleUpdateTask} />
        </article>
      )}
    </div>
  );
}