import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { useTasks } from '../context/TasksContext';
import type { TaskStatus } from '../types/task';

const COLUMNS: { title: string; status: TaskStatus }[] = [
  { title: 'До виконання', status: 'todo' },
  { title: 'У роботі', status: 'in-progress' },
  { title: 'Виконано', status: 'done' },
];

export function KanbanBoard() {
  const { tasks, isLoading, error, changeStatus, deleteTask, reloadFromApi } =
    useTasks();

  if (isLoading) {
    return (
      <div className="state-box" role="status">
        Завантаження завдань із DummyJSON API...
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box state-error" role="alert">
        <p>{error}</p>
        <button
          type="button"
          className="secondary-btn"
          onClick={reloadFromApi}
        >
          Спробувати ще раз
        </button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="state-box">
        <p>Список завдань порожній.</p>
        <button
          type="button"
          className="secondary-btn"
          onClick={reloadFromApi}
        >
          Завантажити початкові задачі з API
        </button>
      </div>
    );
  }

  return (
    <div className="board-grid">
      {COLUMNS.map(({ title, status }) => {
        const columnTasks = tasks.filter((t) => t.status === status);

        return (
          <KanbanColumn key={status}>
            <KanbanColumn.Header title={title} count={columnTasks.length} />
            <KanbanColumn.List>
              {columnTasks.length === 0 ? (
                <KanbanColumn.Empty />
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={changeStatus}
                    onDelete={deleteTask}
                  />
                ))
              )}
            </KanbanColumn.List>
          </KanbanColumn>
        );
      })}
    </div>
  );
}