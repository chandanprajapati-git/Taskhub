import { useState } from 'react';

const statuses = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

function formatDate(value) {
  if (!value) return '';
  const datePart = String(value).slice(0, 10);
  const date = new Date(`${datePart}T12:00:00`);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

export default function TaskCard({ task, busy, onEdit, onDelete, onStatusChange }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dueDate = formatDate(task.dueDate);
  return (
    <article className={`task-card ${task.status === 'completed' ? 'task-card-completed' : ''}`}>
      <div className="task-card-topline">
        <span className={`priority-tag priority-${task.priority}`}><span aria-hidden="true">●</span>{task.priority}</span>
        <button className="task-icon-button" type="button" onClick={onEdit} disabled={busy} aria-label={`Edit ${task.title}`} title="Edit task">✎</button>
      </div>
      <h3>{task.title}</h3>
      {task.description && <p className="task-description">{task.description}</p>}
      <div className="task-card-meta">
        <label className="status-select-label" htmlFor={`status-${task._id}`}>Status</label>
        <select id={`status-${task._id}`} className={`task-status-select status-${task.status}`} value={task.status} onChange={(event) => onStatusChange(task._id, event.target.value)} disabled={busy}>
          {statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
        </select>
        {dueDate && <span className="task-due-date"><span aria-hidden="true">◷</span>Due {dueDate}</span>}
      </div>
      {confirmDelete ? (
        <div className="task-delete-confirm" role="group" aria-label={`Confirm deleting ${task.title}`}>
          <span>Delete this task?</span>
          <button type="button" className="text-action danger" onClick={() => onDelete(task._id)} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button>
          <button type="button" className="text-action" onClick={() => setConfirmDelete(false)} disabled={busy}>Cancel</button>
        </div>
      ) : (
        <button className="task-delete-link" type="button" onClick={() => setConfirmDelete(true)} disabled={busy}>Delete task</button>
      )}
    </article>
  );
}
