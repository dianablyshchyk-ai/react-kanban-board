import { useEffect, useState } from 'react';
import './App.css';
import { AddTaskForm } from './components/AddTaskForm';
import { Header } from './components/Header';
import { KanbanColumn } from './components/KanbanColumn';
import type { Task, TaskStatus } from './types/task';

const STORAGE_KEY = 'kanban_tasks_v1';

const INITIAL_TASKS: Task[] = [
  {
    id: 1,
    title: 'Налаштувати репозиторій та Vercel',
    assignee: 'Діана',
    status: 'done',
  },
  {
    id: 2,
    title: 'Зверстати колонки канбан-дошки',
    assignee: 'Діана',
    status: 'in-progress',
  },
  {
    id: 3,
    title: 'Підключити DummyJSON API для завдань',
    assignee: 'Олексій',
    status: 'todo',
  },
  {
    id: 4,
    title: 'Додати валідацію форми через Zod',
    assignee: 'Марія',
    status: 'todo',
  },
];

export function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved) as Task[];
      } catch {
        return INITIAL_TASKS;
      }
    }
    return INITIAL_TASKS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    const activeCount = tasks.filter((t) => t.status !== 'done').length;
    document.title = `Канбан (${activeCount} активних)`;
  }, [tasks]);

  const handleAddTask = (
    title: string,
    assignee: string,
    status: TaskStatus
  ) => {
    const nextId =
      tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;

    const newTask: Task = {
      id: nextId,
      title,
      assignee,
      status,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleStatusChange = (id: number, newStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status: newStatus } : task
      )
    );
  };

  const handleDeleteTask = (id: number) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const todoTasks = tasks.filter((t) => t.status === 'todo');
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress');
  const doneTasks = tasks.filter((t) => t.status === 'done');

  return (
    <div className="app-container">
      <Header totalTasks={tasks.length} doneTasks={doneTasks.length} />
      <main>
        <AddTaskForm onAddTask={handleAddTask} />
        <div className="board-grid">
          <KanbanColumn
            title="До виконання"
            status="todo"
            tasks={todoTasks}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteTask}
          />
          <KanbanColumn
            title="У роботі"
            status="in-progress"
            tasks={inProgressTasks}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteTask}
          />
          <KanbanColumn
            title="Виконано"
            status="done"
            tasks={doneTasks}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteTask}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
