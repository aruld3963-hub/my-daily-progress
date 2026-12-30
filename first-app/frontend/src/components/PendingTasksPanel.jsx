import React from 'react';
import { AlertCircle, Check, CircleDashed, Clock, PartyPopper } from 'lucide-react';
import { formatReminderTime } from '../utils/dateUtils';

export default function PendingTasksPanel({ pendingTasks, totalTasks, onMarkDone }) {
  return (
    <aside className="card pending-card" aria-label="Pending tasks">
      <div className="section-header" style={{ marginBottom: 12 }}>
        <h2 className="section-title">
          <CircleDashed size={19} color="#d97706" />
          <span>Pending Tasks</span>
          <span className={`count-pill ${pendingTasks.length > 0 ? 'warning' : 'success'}`}>
            {pendingTasks.length}
          </span>
        </h2>
      </div>

      {totalTasks === 0 ? (
        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          No tasks created yet. Add your first daily activity to track pending items here.
        </p>
      ) : pendingTasks.length === 0 ? (
        <div className="all-done-state">
          <div className="all-done-icon">
            <PartyPopper size={24} />
          </div>
          <h3>Zero pending tasks!</h3>
          <p>You crushed every single goal for today. Take a well-earned break!</p>
        </div>
      ) : (
        <div className="pending-list">
          {pendingTasks.map((task) => {
            const isSnoozed =
              task.snoozedUntil && new Date(task.snoozedUntil) > new Date();
            const isOverdue = task.overdue && !isSnoozed;

            return (
              <div
                key={task.id}
                className={`pending-item ${isOverdue ? 'overdue' : ''}`}
              >
                <div>
                  <div className="pending-item-title">{task.title}</div>
                  <div className="pending-item-meta">
                    {isOverdue ? (
                      <>
                        <AlertCircle size={12} />
                        <span>Overdue &bull; {formatReminderTime(task.reminderTime)}</span>
                      </>
                    ) : task.reminderTime ? (
                      <>
                        <Clock size={12} />
                        <span>Due at {formatReminderTime(task.reminderTime)}</span>
                      </>
                    ) : (
                      <span>{task.category} &bull; Anytime today</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onMarkDone(task)}
                  aria-label={`Complete ${task.title}`}
                >
                  <Check size={14} />
                  <span>Done</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}
