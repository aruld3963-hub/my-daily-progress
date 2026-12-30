import React from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  Check,
  CheckCircle2,
  Clock,
  Pencil,
  Trash2,
} from 'lucide-react';
import { formatDateTimeTime, formatReminderTime } from '../utils/dateUtils';

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const isSnoozed =
    !task.completed && task.snoozedUntil && new Date(task.snoozedUntil) > new Date();

  const cardClass = [
    'task-card',
    task.completed ? 'completed' : '',
    task.overdue && !isSnoozed ? 'overdue' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={cardClass}>
      <button
        type="button"
        className={`task-checkbox ${task.completed ? 'checked' : ''}`}
        onClick={() => onToggle(task)}
        aria-label={
          task.completed ? `Mark "${task.title}" as incomplete` : `Mark "${task.title}" as completed`
        }
        aria-pressed={task.completed}
      >
        {task.completed && <Check size={15} strokeWidth={3} />}
      </button>

      <div className="task-body">
        <div className="task-top-row">
          <h3 className="task-title">{task.title}</h3>
          <div className="task-actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => onEdit(task)}
              title="Edit task"
              aria-label={`Edit ${task.title}`}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              className="btn-ghost danger"
              onClick={() => onDelete(task)}
              title="Delete task"
              aria-label={`Delete ${task.title}`}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {task.description && <p className="task-description">{task.description}</p>}

        <div className="task-meta">
          <span className="badge badge-category">{task.category}</span>

          {task.reminderTime ? (
            <span className="badge badge-time">
              {task.reminderEnabled ? <Bell size={12} /> : <BellOff size={12} />}
              <span>{formatReminderTime(task.reminderTime)}</span>
            </span>
          ) : (
            <span className="badge badge-time">
              <BellOff size={12} />
              <span>No reminder</span>
            </span>
          )}

          {task.completed && (
            <span className="badge badge-done">
              <CheckCircle2 size={12} />
              <span>
                Done{task.completedAt ? ` at ${formatDateTimeTime(task.completedAt)}` : ''}
              </span>
            </span>
          )}

          {!task.completed && isSnoozed && (
            <span className="badge badge-snoozed">
              <Clock size={12} />
              <span>Snoozed until {formatDateTimeTime(task.snoozedUntil)}</span>
            </span>
          )}

          {!task.completed && task.overdue && !isSnoozed && (
            <span className="badge badge-overdue">
              <AlertCircle size={12} />
              <span>Overdue</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
