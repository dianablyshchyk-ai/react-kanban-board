import type { Task, TaskStatus } from '../types/task';

interface DummyTodo {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
}

interface DummyTodosResponse {
  todos: DummyTodo[];
}

interface DummyUser {
  id: number;
  firstName: string;
  lastName: string;
}

interface DummyUsersResponse {
  users: DummyUser[];
}

const BASE_URL = 'https://dummyjson.com';

export async function fetchInitialTasks(signal?: AbortSignal): Promise<Task[]> {
  const [todosRes, usersRes] = await Promise.all([
    fetch(`${BASE_URL}/todos?limit=12`, { signal }),
    fetch(`${BASE_URL}/users?limit=100`, { signal }),
  ]);

  if (!todosRes.ok || !usersRes.ok) {
    throw new Error('Не вдалося завантажити дані з DummyJSON API');
  }

  const todosData: DummyTodosResponse = await todosRes.json();
  const usersData: DummyUsersResponse = await usersRes.json();
  const usersMap = new Map<number, string>();
  usersData.users.forEach((user) => {
    usersMap.set(user.id, `${user.firstName} ${user.lastName}`);
  });

  return todosData.todos.map((item, index) => {
    let status: TaskStatus = 'todo';
    if (item.completed) {
      status = 'done';
    } else if (index % 3 === 1) {
      status = 'in-progress';
    }

    return {
      id: item.id,
      title: item.todo,
      assignee: usersMap.get(item.userId) ?? `Користувач #${item.userId}`,
      status,
    };
  });
}

export async function fetchTaskById(
  id: number,
  signal?: AbortSignal
): Promise<Task> {
  const todoRes = await fetch(`${BASE_URL}/todos/${id}`, { signal });

  if (!todoRes.ok) {
    throw new Error('Завдання не знайдено');
  }

  const todo: DummyTodo = await todoRes.json();

  let assignee = `Користувач #${todo.userId}`;
  try {
    const userRes = await fetch(`${BASE_URL}/users/${todo.userId}`, { signal });
    if (userRes.ok) {
      const user: DummyUser = await userRes.json();
      assignee = `${user.firstName} ${user.lastName}`;
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw err;
    }
  }

  return {
    id: todo.id,
    title: todo.todo,
    assignee,
    status: todo.completed ? 'done' : 'todo',
  };
}
export async function createTaskApi(
  title: string,
  assignee: string,
  status: TaskStatus
): Promise<Task> {
  const response = await fetch(`${BASE_URL}/todos/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      todo: title,
      completed: status === 'done',
      userId: 1,
    }),
  });

  if (!response.ok) {
    throw new Error('Не вдалося створити завдання на сервері');
  }

  const created: DummyTodo = await response.json();

  return {
    id: created.id,
    title: created.todo,
    assignee: assignee || 'Не призначено',
    status,
  };
}
