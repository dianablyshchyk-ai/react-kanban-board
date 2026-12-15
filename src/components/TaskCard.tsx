import { Link } from 'react-router-dom';
import type { Task, TaskStatus } from '../types/task';

interface TaskCardProps {
  task: Task;
  onStatusChange: (id: number, newStatus: TaskStatus) => void;
  onDelete: (id: number) => void;
}

export function TaskCard({ task, onStatusChange, onDelete }: TaskCardProps) {
  return (
    <article className="task-card">
      <div className="task-card-header">
        <span className="task-id">#{task.id}</span>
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
