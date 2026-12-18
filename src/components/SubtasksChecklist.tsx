import { useState, type FormEvent } from 'react';
import type { Subtask, Task } from '../types/task';

interface SubtasksChecklistProps {
  task: Task;
  onUpdate: (updatedTask: Task) => void;
}

export function SubtasksChecklist({ task, onUpdate }: SubtasksChecklistProps) {
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const subtasks = task.subtasks ?? [];
  const completedCount = subtasks.filter((s) => s.completed).length;
  const progressPercent =
    subtasks.length > 0
      ? Math.round((completedCount / subtasks.length) * 100)
      : 0;

  function handleAddSubtask(e: FormEvent) {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const newItem: Subtask = {
      id: Date.now(),
      title: newSubtaskTitle.trim(),
      completed: false,
    };

    onUpdate({
      ...task,
      subtasks: [...subtasks, newItem],
    });
    setNewSubtaskTitle('');
  }

  function handleToggleSubtask(subtaskId: number) {
    const updatedSubtasks = subtasks.map((item) =>
      item.id === subtaskId ? { ...item, completed: !item.completed } : item
    );

    onUpdate({
      ...task,
      subtasks: updatedSubtasks,
    });
  }

  function handleDeleteSubtask(subtaskId: number) {
    const updatedSubtasks = subtasks.filter((item) => item.id !== subtaskId);

    onUpdate({
      ...task,
      subtasks: updatedSubtasks,
    });
  }

  return (
    <div className="details-section">
      <div className="subtasks-header">
        <h2 className="section-heading">Чек-лист підзавдань</h2>
        {subtasks.length > 0 && (
          <span className="progress-label">
            {completedCount} з {subtasks.length} виконано ({progressPercent}%)
          </span>
        )}
      </div>

      {subtasks.length > 0 && (
        <div
          className="progress-bar-track"
          role="progressbar"
          aria-label="Прогрес виконання підзавдань"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="progress-bar-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      <form className="subtask-add-form" onSubmit={handleAddSubtask}>
        <input
          type="text"
          placeholder="Новий крок (напр. Зробити верстку)..."
          value={newSubtaskTitle}
          onChange={(e) => setNewSubtaskTitle(e.target.value)}
        />
        <button type="submit">Додати крок</button>
      </form>

      {subtasks.length > 0 ? (
        <ul className="subtask-list">
          {subtasks.map((sub) => (
            <li
              key={sub.id}
              className={`subtask-item ${sub.completed ? 'is-completed' : ''}`}
            >
              <label className="subtask-checkbox-label">
                <input
                  type="checkbox"
                  checked={sub.completed}
                  onChange={() => handleToggleSubtask(sub.id)}
                />
                <span>{sub.title}</span>
              </label>
              <button
                type="button"
                className="delete-btn"
                onClick={() => handleDeleteSubtask(sub.id)}
                aria-label={`Видалити підзавдання ${sub.title}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-hint">
          Підзавдань поки немає — розбийте задачу на маленькі кроки вище.
        </p>
      )}
    </div>
  );
}
