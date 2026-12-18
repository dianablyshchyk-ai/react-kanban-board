import { Link } from 'react-router-dom';
import { useTasks } from '../context/TasksContext';
import type { Task, TaskPriority, TaskStatus } from '../types/task';

interface TaskCardProps {
  task: Task;
  onStatusChange: (id: number, newStatus: TaskStatus) => void;
  onDelete: (id: number) => void;
}

const PRIORITY_BADGE_TEXT: Record<TaskPriority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
};

export function TaskCard({ task, onStatusChange, onDelete }: TaskCardProps) {
  const { getTaskNumber } = useTasks();
  const subtasks = task.subtasks ?? [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  return (
    <article className="task-card">
      <div className="task-card-header">
        <span className="task-id">#{getTaskNumber(task.id)}</span>
        <button
          type="button"
          className="delete-btn"
          onClick={() => onDelete(task.id)}
          aria-label={`Видалити завдання ${task.title}`}
        >
          ✕
        </button>
      </div>

      <h3 className="task-title">
        <Link to={`/task/${task.id}`} className="task-link">
          {task.title}
        </Link>
      </h3>

      <p className="task-assignee">Виконавець: {task.assignee}</p>

      {(task.priority ||
        task.dueDate ||
        task.description ||
        subtasks.length > 0) && (
        <div className="card-meta-badges">
          {task.priority && (
            <span className={`mini-badge priority-${task.priority}`}>
              {PRIORITY_BADGE_TEXT[task.priority]}
            </span>
          )}
          {task.dueDate && (
            <span className="mini-badge meta-neutral">{task.dueDate}</span>
          )}
          {task.description && (
            <span className="mini-badge meta-neutral" title="Є опис завдання">
              Опис
            </span>
          )}
          {subtasks.length > 0 && (
            <span className="mini-badge meta-neutral">
              Кроки: {completedSubtasks}/{subtasks.length}
            </span>
          )}
        </div>
      )}

      <div className="task-actions">
        <label htmlFor={`status-${task.id}`} className="sr-only">
          Статус
        </label>
        <select
          id={`status-${task.id}`}
          value={task.status}
          onChange={(e) =>
            onStatusChange(task.id, e.target.value as TaskStatus)
          }
        >
          <option value="todo">До виконання</option>
          <option value="in-progress">У роботі</option>
          <option value="done">Виконано</option>
        </select>
      </div>
    </article>
  );
}
