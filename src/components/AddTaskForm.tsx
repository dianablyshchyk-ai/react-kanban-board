import { useState, type FormEvent } from 'react';
import type { TaskStatus } from '../types/task';

interface AddTaskFormProps {
  onAddTask: (title: string, assignee: string, status: TaskStatus) => void;
}

export function AddTaskForm({ onAddTask }: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onAddTask(trimmedTitle, assignee.trim() || 'Не призначено', status);
    setTitle('');
    setAssignee('');
    setStatus('todo');
  };

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Назва нового завдання..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="Виконавець (напр. Олена)"
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
      />
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as TaskStatus)}
      >
        <option value="todo">До виконання</option>
        <option value="in-progress">У роботі</option>
        <option value="done">Виконано</option>
      </select>
      <button type="submit">Додати</button>
    </form>
  );
}
