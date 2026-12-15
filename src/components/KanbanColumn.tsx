import type { Task, TaskStatus } from '../types/task';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  onStatusChange: (id: number, newStatus: TaskStatus) => void;
  onDelete: (id: number) => void;
}

export function KanbanColumn({
  title,
  tasks,
  onStatusChange,
  onDelete,
}: KanbanColumnProps) {
  return (
    <section className="kanban-column">
      <div className="column-header">
        <h2>{title}</h2>
        <span className="column-count">{tasks.length}</span>
      </div>
      <div className="column-list">
        {tasks.length === 0 ? (
          <p className="empty-column">Немає завдань</p>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusChange={onStatusChange}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </section>
  );
}
