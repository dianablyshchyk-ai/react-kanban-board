import { useState, type FormEvent } from 'react';
import type { Task, TaskPriority, TaskStatus } from '../types/task';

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

interface TaskDetailsInfoProps {
  task: Task;
  taskNumber: number;
  onUpdate: (updatedTask: Task) => void;
}

export function TaskDetailsInfo({
  task,
  taskNumber,
  onUpdate,
}: TaskDetailsInfoProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editAssignee, setEditAssignee] = useState('');
  const [editStatus, setEditStatus] = useState<TaskStatus>('todo');
  const [editPriority, setEditPriority] = useState<TaskPriority>('medium');
  const [editDueDate, setEditDueDate] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const currentPriority: TaskPriority = task.priority ?? 'medium';

  function startEditing() {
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
    if (!editTitle.trim()) return;

    const updatedTask: Task = {
      ...task,
      title: editTitle.trim(),
      assignee: editAssignee.trim() || 'Не призначено',
      status: editStatus,
      priority: editPriority,
      dueDate: editDueDate || undefined,
      description: editDescription.trim() || undefined,
    };

    onUpdate(updatedTask);
    setIsEditing(false);
  }

  return (
    <>
      <div className="task-details-header">
        <div className="details-badges">
          <span className="task-id">Завдання #{taskNumber}</span>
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
                onChange={(e) => setEditStatus(e.target.value as TaskStatus)}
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
                Опис ще не додано. Натисніть «Редагувати», щоб додати деталі або
                ТЗ.
              </p>
            )}
          </div>
        </>
      )}
    </>
  );
}
