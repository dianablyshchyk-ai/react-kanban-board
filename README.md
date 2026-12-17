# Канбан-дошка завдань (React Kanban Board)

Вебзастосунок для візуального керування робочими завданнями команди за методологією Канбан. Дозволяє створювати нові завдання через валідовану форму, призначати виконавців, переміщувати картки між колонками («До виконання», «У роботі», «Виконано») та керувати деталями і підзавданнями на окремому маршруті.

**Поточний реалізований рівень:** B (спільний стан на `Zustand`, патерни `State Colocation` і `Compound Components`, власний хук `useTasks`, форма на `React Hook Form + Zod`, маршрутизація React Router, доступність WCAG 2.1 AA).

**Адреса застосунку на Vercel:** [https://react-kanban-board-lime.vercel.app/](https://react-kanban-board-lime.vercel.app/)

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
  Store[("useTasksStore (Zustand + localStorage): tasks, isLoading, error")]
  Hook["useTasks() (власний хук-адаптер)"]

  API -- "GET /todos, POST /todos/add" --> Store
  Store --> Hook

  BoardPage["BoardPage (лише дерево компонентів, без бізнес-логіки)"]
  BoardPage --> Header["Header (State Colocation: статистика)"]
  BoardPage --> AddTaskForm["AddTaskForm (React Hook Form + Zod)"]
  BoardPage --> KanbanBoard["KanbanBoard (State Colocation: логіка дошки)"]

  Hook -- "tasks" --> Header
  Hook -- "addTask" --> AddTaskForm
  Hook -- "tasks, isLoading, error, reloadFromApi, changeStatus, deleteTask" --> KanbanBoard
  Hook -- "tasks, updateTask, getTaskNumber" --> DetailsPage["TaskDetailsPage (/task/:id)"]
  Hook -- "getTaskNumber" --> TaskCard

  KanbanBoard --> KanbanColumn["KanbanColumn (Compound Components)"]
  KanbanColumn --> HeaderSub["KanbanColumn.Header"]
  KanbanColumn --> ListSub["KanbanColumn.List"]
  ListSub --> EmptySub["KanbanColumn.Empty"]
  ListSub --> TaskCard

  AddTaskForm -- "addTask" --> Store
  TaskCard -- "onStatusChange / onDelete" --> Store
  DetailsPage -- "updateTask" --> Store
```

## Спільний стан клієнта (Zustand)

Усі спільні клієнтські дані та екшени (`tasks`, `isLoading`, `error`, `addTask`, `updateTask`, `changeStatus`, `deleteTask`, `reloadFromApi`, `getTaskNumber`) перенесено зі зв'язки `Context + useReducer` у централізований стор **`useTasksStore`** (`src/store/useTasksStore.ts`) на базі **Zustand**.

- **Серверний шар ізольовано:** усі HTTP-запити (`GET /todos`, `POST /todos/add`, `GET /todos/:id`) залишилися у модулі `src/api/tasksApi.ts`.
- **Синхронізація:** стан автоматично зберігається у `localStorage` та оновлює кількість активних завдань у заголовку вкладки браузера (`document.title`).

## Обґрунтування патернів проєктування React

### 1. Compound Components (для `KanbanColumn`)
Компонент колонки (`src/components/KanbanColumn.tsx`) реалізовано через складені підкомпоненти:
- `<KanbanColumn>` — коренева обгортка-контейнер;
- `<KanbanColumn.Header title="..." count={...} />` — заголовок і лічильник карток;
- `<KanbanColumn.List>` — контейнер списку завдань;
- `<KanbanColumn.Empty />` — стан порожньої колонки.

**Чим це краще за простий підхід:**
У простій реалізації `KanbanColumn` приймав 5 пропсів (`title`, `status`, `tasks`, `onStatusChange`, `onDelete`) і всередині жорстко рендерив `TaskCard`. Це створювало *prop drilling* та обмежувало гнучкість: щоб змінити порядок блоків, додати фільтр у шапку чи відобразити інший контент у колонці, доводилося б постійно розширювати інтерфейс пропсів новими прапорцями. З **Compound Components** розмітка стає декларативною та гнучкою — структура колонки легко збирається в `KanbanBoard` без передачі зайвих пропсів.

### 2. State Colocation (Колокація стану на `BoardPage`)
Коренева сторінка `BoardPage` не містить бізнес-логіки та не підписана на глобальний стан — вона лише будує дерево компонентів (`Header`, `AddTaskForm`, `KanbanBoard`). Кожен компонент (`Header` для статистики, `KanbanBoard` для списку та станів завантаження/помилки) сам звертається до стору `useTasksStore`.

**Чим це краще за простий підхід:**
Коли весь стан збирається в `BoardPage`, зміна однієї картки змушує перемальовувати всю сторінку. Колокація стану ізолює відповідальність, робить файли меншими та спрощує підтримку.

## Перевірка доступності (axe DevTools)

Проведено автоматичне тестування доступності за стандартом **WCAG 2.1 AA** (розширення **axe DevTools**, `axe-core 4.14.1`) та перевірку навігації з клавіатури:

- **Головна сторінка (`/`):** `0 issues` (`Critical: 0`, `Serious: 0`, `Moderate: 0`, `Minor: 0`)
- **Сторінка деталей завдання (`/task/:id`):** `0 issues` (`Critical: 0`, `Serious: 0`, `Moderate: 0`, `Minor: 0`)
- **Навігація з клавіатури:** усі елементи форми, посилання на картки, випадаючі списки статусів, чекбокси підзавдань та кнопки мають видимий фокус-індикатор, коректні `label` та ARIA-атрибути (`aria-invalid`, `aria-describedby`, `aria-label`).