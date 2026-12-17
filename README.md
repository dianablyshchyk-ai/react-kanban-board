# Канбан-дошка завдань (React Kanban Board)

Вебзастосунок для візуального керування робочими завданнями команди за методологією Канбан. Дозволяє створювати нові завдання через валідовану форму, призначати виконавців, фільтрувати та сортувати картки, переміщувати їх між колонками («До виконання», «У роботі», «Виконано») та керувати деталями і підзавданнями на окремому маршруті.

**Поточний реалізований рівень:** C (спільний стан через `Context + useReducer`, власний хук `useTasks`, форма на `React Hook Form + Zod`, маршрутизація React Router, доступність WCAG 2.1 AA).

**Адреса застосунку на Vercel:**(https://react-kanban-board-lime.vercel.app/)

## Локальний запуск

1. Клонувати репозиторій та перейти в директорію проєкту:
   ```bash
   git clone [https://github.com/dianablyshchyk-ai/react-kanban-board.git](https://github.com/dianablyshchyk-ai/react-kanban-board.git)
   cd react-kanban-board
   ```

2. Встановити залежності:
   ```bash
   npm install
   ```

3. Запустити режим розробки:
   ```bash
   npm run dev
   ```

## Архітектура та потік даних (Mermaid)

```mermaid
flowchart TD
  API[("DummyJSON API (/todos)")]
  Ctx[("TasksContext (useReducer + localStorage): tasks, isLoading, error")]
  Hook["useTasks() (власний хук)"]

  API -- "GET /todos, POST /todos/add" --> Ctx
  Ctx --> Hook

  Hook -- "tasks, changeStatus, deleteTask, reloadFromApi" --> BoardPage["BoardPage (локальний стан: search, filter, sort)"]
  Hook -- "addTask" --> TaskForm["TaskForm (React Hook Form + Zod)"]
  Hook -- "tasks, updateTask, getTaskNumber" --> DetailsPage["TaskDetailsPage (/task/:id)"]
  Hook -- "getTaskNumber" --> TaskCard

  BoardPage -- "props: tasks, onStatusChange, onDelete" --> KanbanColumn
  KanbanColumn -- "props: task, onStatusChange, onDelete" --> TaskCard

  TaskForm -- "addTask -> dispatch ADD_TASK" --> Ctx
  TaskCard -- "onStatusChange / onDelete -> dispatch UPDATE / DELETE" --> Ctx
  DetailsPage -- "updateTask -> dispatch UPDATE_TASK" --> Ctx
```

## Перевірка доступності (axe DevTools)

Проведено автоматичне тестування доступності за стандартом **WCAG 2.1 AA** (розширення **axe DevTools**, `axe-core 4.14.1`) та перевірку навігації з клавіатури:

- **Головна сторінка (`/`):** `0 issues` (`Critical: 0`, `Serious: 0`, `Moderate: 0`, `Minor: 0`)
- **Сторінка деталей завдання (`/task/:id`):** `0 issues` (`Critical: 0`, `Serious: 0`, `Moderate: 0`, `Minor: 0`)
- **Навігація з клавіатури:** усі елементи форми, посилання на картки, випадаючі списки статусів, чекбокси підзавдань та кнопки мають видимий фокус-індикатор, коректні `label` та ARIA-атрибути (`aria-invalid`, `aria-describedby`, `aria-label`).