import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import { TasksProvider } from './context/TasksContext';
import { BoardPage } from './pages/BoardPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TaskDetailsPage } from './pages/TaskDetailsPage';

export function App() {
  return (
    <TasksProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<BoardPage />} />
          <Route path="/task/:id" element={<TaskDetailsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </TasksProvider>
  );
}

export default App;
