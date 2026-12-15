interface HeaderProps {
  totalTasks: number;
  doneTasks: number;
}

export function Header({ totalTasks, doneTasks }: HeaderProps) {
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
