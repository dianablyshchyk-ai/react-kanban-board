import { KanbanColumn } from './KanbanColumn';
import { useTasks } from '../context/TasksContext';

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

  const todoTasks = tasks.filter((t) => t.status === 'todo');
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress');
  const doneTasks = tasks.filter((t) => t.status === 'done');

  return (
    <div className="board-grid">
      <KanbanColumn
        title="До виконання"
        status="todo"
        tasks={todoTasks}
        onStatusChange={changeStatus}
        onDelete={deleteTask}
      />
      <KanbanColumn
        title="У роботі"
        status="in-progress"
        tasks={inProgressTasks}
        onStatusChange={changeStatus}
        onDelete={deleteTask}
      />
      <KanbanColumn
        title="Виконано"
        status="done"
        tasks={doneTasks}
        onStatusChange={changeStatus}
        onDelete={deleteTask}
      />
    </div>
  );
}