import { useTasks } from '../context/TasksContext';

export function Header() {
  const { tasks } = useTasks();
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === 'done').length;

  return (
    <header className="header">
      <div>
        <h1>Канбан-дошка завдань</h1>
        <p className="subtitle">Керування робочими задачами команди</p>
      </div>
      <div className="stats-badge">
        Виконано: <strong>{doneTasks}</strong> з <strong>{totalTasks}</strong>
      </div>
    </header>
  );
}
