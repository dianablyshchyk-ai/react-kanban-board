import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="app-container">
      <div className="state-box not-found-box">
        <h1 className="not-found-code">404</h1>
        <h2>Сторінку не знайдено</h2>
        <p>Схоже, ви перейшли за неіснуючою адресою.</p>
        <Link to="/" className="secondary-btn">
          Повернутися на Канбан-дошку
        </Link>
      </div>
    </div>
  );
}
