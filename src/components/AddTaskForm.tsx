import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useTasks } from '../context/TasksContext';

const addTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Назва завдання має містити щонайменше 3 символи')
    .max(120, 'Назва занадто довга (максимум 120 символів)'),
  assignee: z
    .string()
    .trim()
    .max(40, 'Ім’я виконавця занадто довге (максимум 40 символів)'),
  status: z.enum(['todo', 'in-progress', 'done']),
});

type AddTaskFormValues = z.infer<typeof addTaskSchema>;

export function AddTaskForm() {
  const { addTask } = useTasks();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddTaskFormValues>({
    resolver: zodResolver(addTaskSchema),
    defaultValues: {
      title: '',
      assignee: '',
      status: 'todo',
    },
  });

  const onSubmit = async (data: AddTaskFormValues) => {
    try {
      setSubmitError(null);
      await addTask(data.title, data.assignee || 'Не призначено', data.status);
      reset();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Не вдалося додати завдання'
      );
    }
  };

  return (
    <form className="add-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="form-field-wrap field-title">
        <label htmlFor="new-task-title" className="sr-only">
          Назва нового завдання
        </label>
        <input
          id="new-task-title"
          type="text"
          placeholder="Назва нового завдання..."
          aria-invalid={Boolean(errors.title)}
          {...register('title')}
        />
        {errors.title && (
          <span className="field-error" role="alert">
            {errors.title.message}
          </span>
        )}
      </div>

      <div className="form-field-wrap field-assignee">
        <label htmlFor="new-task-assignee" className="sr-only">
          Виконавець
        </label>
        <input
          id="new-task-assignee"
          type="text"
          placeholder="Виконавець (напр. Олена)"
          aria-invalid={Boolean(errors.assignee)}
          {...register('assignee')}
        />
        {errors.assignee && (
          <span className="field-error" role="alert">
            {errors.assignee.message}
          </span>
        )}
      </div>

      <div className="form-field-wrap">
        <label htmlFor="new-task-status" className="sr-only">
          Початковий етап
        </label>
        <select id="new-task-status" {...register('status')}>
          <option value="todo">До виконання</option>
          <option value="in-progress">У роботі</option>
          <option value="done">Виконано</option>
        </select>
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Додавання...' : 'Додати'}
      </button>

      {submitError && (
        <p className="field-error form-submit-error" role="alert">
          {submitError}
        </p>
      )}
    </form>
  );
}
