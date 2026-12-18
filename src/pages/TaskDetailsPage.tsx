import { Link, useParams } from 'react-router-dom';
import { SubtasksChecklist } from '../components/SubtasksChecklist';
import { TaskDetailsInfo } from '../components/TaskDetailsInfo';
import { useTasks } from '../context/TasksContext';
import type { Task } from '../types/task';

export function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const taskId = Number(id);
  const { tasks, isLoading, updateTask, getTaskNumber } = useTasks();

  const task = Number.isNaN(taskId)
    ? null
    : (tasks.find((t) => t.id === taskId) ?? null);

  function handleUpdateTask(updatedTask: Task) {
    updateTask(updatedTask);
  }

  return (
    <div className="app-container">
      <div className="details-nav">
        <Link to="/" className="back-link">
          ← Повернутися до дошки
        </Link>
      </div>

      {isLoading && (
        <div className="state-box" role="status">
          Завантаження деталей завдання...
        </div>
      )}

      {!isLoading && !task && (
        <div className="state-box state-error" role="alert">
          <p>
            {Number.isNaN(taskId)
              ? 'Некоректний ідентифікатор завдання'
              : `Завдання #${taskId} не знайдено на дошці або його було видалено.`}
          </p>
          <Link to="/" className="secondary-btn">
            На головну
          </Link>
        </div>
      )}

      {!isLoading && task && (
        <article className="task-details-card">
          <TaskDetailsInfo
            task={task}
            taskNumber={getTaskNumber(task.id)}
            onUpdate={handleUpdateTask}
          />
          <SubtasksChecklist task={task} onUpdate={handleUpdateTask} />
        </article>
      )}
    </div>
  );
}
