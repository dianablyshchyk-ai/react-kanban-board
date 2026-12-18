import { AddTaskForm } from '../components/AddTaskForm';
import { Header } from '../components/Header';
import { KanbanBoard } from '../components/KanbanBoard';

export function BoardPage() {
  return (
    <div className="app-container">
      <Header />
      <main>
        <AddTaskForm />
        <KanbanBoard />
      </main>
    </div>
  );
}
