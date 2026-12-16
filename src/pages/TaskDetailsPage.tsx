import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchTaskById } from '../api/tasksApi';
import type { Subtask, Task, TaskPriority, TaskStatus } from '../types/task';

const STORAGE_KEY = 'kanban_tasks_v2';

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'До виконання',
  'in-progress': 'У роботі',
  done: 'Виконано',
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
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

function saveTaskToLocalStorage(updatedTask: Task): void {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const tasks = JSON.parse(saved) as Task[];
    const exists = tasks.some((t) => t.id === updatedTask.id);
    const nextTasks = exists
      ? tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
      : [updatedTask, ...tasks];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks));
  } catch {
    // Ігноруємо помилку парсингу сховища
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

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editAssignee, setEditAssignee] = useState('');
  const [editStatus, setEditStatus] = useState<TaskStatus>('todo');
  const [editPriority, setEditPriority] = useState<TaskPriority>('medium');
  const [editDueDate, setEditDueDate] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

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

  function startEditing() {
    if (!task) return;
    setEditTitle(task.title);
    setEditAssignee(task.assignee);
    setEditStatus(task.status);
    setEditPriority(task.priority ?? 'medium');
    setEditDueDate(task.dueDate ?? '');
    setEditDescription(task.description ?? '');
    setIsEditing(true);
  }

  function handleSaveDetails(e: FormEvent) {
    e.preventDefault();
    if (!task || !editTitle.trim()) return;

    const updatedTask: Task = {
      ...task,
      title: editTitle.trim(),
      assignee: editAssignee.trim() || 'Не призначено',
      status: editStatus,
      priority: editPriority,
      dueDate: editDueDate || undefined,
      description: editDescription.trim() || undefined,
    };

    setTask(updatedTask);
    saveTaskToLocalStorage(updatedTask);
    setIsEditing(false);
  }

  function handleAddSubtask(e: FormEvent) {
    e.preventDefault();
    if (!task || !newSubtaskTitle.trim()) return;

    const currentSubtasks = task.subtasks ?? [];
    const newItem: Subtask = {
      id: Date.now(),
      title: newSubtaskTitle.trim(),
      completed: false,
    };

    const updatedTask: Task = {
      ...task,
      subtasks: [...currentSubtasks, newItem],
    };

    setTask(updatedTask);
    saveTaskToLocalStorage(updatedTask);
    setNewSubtaskTitle('');
  }

  function handleToggleSubtask(subtaskId: number) {
    if (!task) return;
    const updatedSubtasks = (task.subtasks ?? []).map((item) =>
      item.id === subtaskId ? { ...item, completed: !item.completed } : item
    );

    const updatedTask: Task = {
      ...task,
      subtasks: updatedSubtasks,
    };

    setTask(updatedTask);
    saveTaskToLocalStorage(updatedTask);
  }

  function handleDeleteSubtask(subtaskId: number) {
    if (!task) return;
    const updatedSubtasks = (task.subtasks ?? []).filter(
      (item) => item.id !== subtaskId
    );

    const updatedTask: Task = {
      ...task,
      subtasks: updatedSubtasks,
    };

    setTask(updatedTask);
    saveTaskToLocalStorage(updatedTask);
  }

  const subtasks = task?.subtasks ?? [];
  const completedCount = subtasks.filter((s) => s.completed).length;
  const progressPercent =
    subtasks.length > 0
      ? Math.round((completedCount / subtasks.length) * 100)
      : 0;
  const currentPriority: TaskPriority = task?.priority ?? 'medium';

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
            <div className="details-badges">
              <span className="task-id">Завдання #{task.id}</span>
              <span className={`status-badge status-${task.status}`}>
                {STATUS_LABELS[task.status]}
              </span>
              <span className={`priority-badge priority-${currentPriority}`}>
                Пріоритет: {PRIORITY_LABELS[currentPriority]}
              </span>
            </div>

            {!isEditing && (
              <button
                type="button"
                className="edit-details-btn"
                onClick={startEditing}
              >
                Редагувати
              </button>
            )}
          </div>

          {isEditing ? (
            <form className="edit-details-form" onSubmit={handleSaveDetails}>
              <div className="form-group">
                <label htmlFor="edit-title">Назва завдання</label>
                <input
                  id="edit-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="edit-assignee">Виконавець</label>
                  <input
                    id="edit-assignee"
                    type="text"
                    value={editAssignee}
                    onChange={(e) => setEditAssignee(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-status">Етап (статус)</label>
                  <select
                    id="edit-status"
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as TaskStatus)
                    }
                  >
                    <option value="todo">До виконання</option>
                    <option value="in-progress">У роботі</option>
                    <option value="done">Виконано</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="edit-priority">Пріоритет</label>
                  <select
                    id="edit-priority"
                    value={editPriority}
                    onChange={(e) =>
                      setEditPriority(e.target.value as TaskPriority)
                    }
                  >
                    <option value="low">Низький</option>
                    <option value="medium">Середній</option>
                    <option value="high">Високий</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-due-date">Дедлайн (необов’язково)</label>
                  <input
                    id="edit-due-date"
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="edit-description">
                  Повний опис / ТЗ (необов’язково)
                </label>
                <textarea
                  id="edit-description"
                  rows={4}
                  placeholder="Додайте технічне завдання, посилання або нотатки..."
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
              </div>

              <div className="edit-form-actions">
                <button type="submit" className="secondary-btn">
                  Зберегти зміни
                </button>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => setIsEditing(false)}
                >
                  Скасувати
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="task-details-title">{task.title}</h1>

              <div className="task-details-meta">
                <p>
                  <strong>Виконавець:</strong> {task.assignee}
                </p>
                <p>
                  <strong>Поточний етап:</strong> {STATUS_LABELS[task.status]}
                </p>
                {task.dueDate && (
                  <p>
                    <strong>Дедлайн:</strong> {task.dueDate}
                  </p>
                )}
              </div>

              <div className="details-section">
                <h2 className="section-heading">Опис завдання</h2>
                {task.description ? (
                  <p className="task-description-text">{task.description}</p>
                ) : (
                  <p className="empty-hint">
                    Опис ще не додано. Натисніть «Редагувати», щоб додати деталі
                    або ТЗ.
                  </p>
                )}
              </div>
            </>
          )}

          <div className="details-section">
            <div className="subtasks-header">
              <h2 className="section-heading">Чек-лист підзавдань</h2>
              {subtasks.length > 0 && (
                <span className="progress-label">
                  {completedCount} з {subtasks.length} виконано (
                  {progressPercent}
                  %)
                </span>
              )}
            </div>

            {subtasks.length > 0 && (
              <div
                className="progress-bar-track"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="progress-bar-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}

            <form className="subtask-add-form" onSubmit={handleAddSubtask}>
              <input
                type="text"
                placeholder="Новий крок (напр. Зробити верстку)..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
              />
              <button type="submit">Додати крок</button>
            </form>

            {subtasks.length > 0 ? (
              <ul className="subtask-list">
                {subtasks.map((sub) => (
                  <li
                    key={sub.id}
                    className={`subtask-item ${sub.completed ? 'is-completed' : ''}`}
                  >
                    <label className="subtask-checkbox-label">
                      <input
                        type="checkbox"
                        checked={sub.completed}
                        onChange={() => handleToggleSubtask(sub.id)}
                      />
                      <span>{sub.title}</span>
                    </label>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDeleteSubtask(sub.id)}
                      aria-label={`Видалити підзавдання ${sub.title}`}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-hint">
                Підзавдань поки немає — розбийте задачу на маленькі кроки вище.
              </p>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
