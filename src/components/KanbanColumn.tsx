import type { ReactNode } from 'react';

interface KanbanColumnProps {
  children: ReactNode;
}

interface KanbanColumnHeaderProps {
  title: string;
  count: number;
}

interface KanbanColumnListProps {
  children: ReactNode;
}

interface KanbanColumnEmptyProps {
  message?: string;
}

export function KanbanColumn({ children }: KanbanColumnProps) {
  return <section className="kanban-column">{children}</section>;
}

KanbanColumn.Header = function KanbanColumnHeader({
  title,
  count,
}: KanbanColumnHeaderProps) {
  return (
    <div className="column-header">
      <h2>{title}</h2>
      <span className="column-count">{count}</span>
    </div>
  );
};

KanbanColumn.List = function KanbanColumnList({
  children,
}: KanbanColumnListProps) {
  return <div className="column-list">{children}</div>;
};

KanbanColumn.Empty = function KanbanColumnEmpty({
  message = 'Немає завдань',
}: KanbanColumnEmptyProps) {
  return <p className="empty-column">{message}</p>;
};
